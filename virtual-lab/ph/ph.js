const samples = {
  hcl:{name:'Розчин HCl',ph:1.5,medium:'acidic',mediumLabel:'Кисле середовище',note:'0,03 моль/л хлоридної кислоти.',liquid:'rgba(226,232,240,.18)',universal:['Червоний','#ef4444'],litmus:['Червоний','#dc2626'],methyl:['Червоний','#e11d48'],phenol:['Безбарвний','#f8fafc']},
  vinegar:{name:'Оцет',ph:3.0,medium:'acidic',mediumLabel:'Кисле середовище',note:'Водний розчин етанової (оцтової) кислоти; значення pH орієнтовне і залежить від складу.',liquid:'rgba(226,232,240,.18)',universal:['Оранжево-червоний','#f97316'],litmus:['Червоний','#ef4444'],methyl:['Червоний','#e11d48'],phenol:['Безбарвний','#f8fafc']},
  citric:{name:'Розчин лимонної кислоти',ph:4.0,medium:'acidic',mediumLabel:'Кисле середовище',note:'Безбарвний модельний розчин лимонної кислоти з pH близько 4; значення залежить від концентрації.',liquid:'rgba(226,232,240,.18)',universal:['Оранжевий','#f59e0b'],litmus:['Червоний','#dc2626'],methyl:['Оранжевий','#fb923c'],phenol:['Безбарвний','#f8fafc']},
  coffee:{name:'Чорна кава',ph:5.0,medium:'acidic',mediumLabel:'Кисле середовище',note:'Побутовий зразок; значення pH орієнтовне і залежить від сорту та способу приготування. Власний колір кави може маскувати забарвлення індикатора.',liquid:'rgba(82,43,25,.85)',universal:['Жовтий','#eab308'],litmus:['Червоний або червонувато-фіолетовий','#c026d3'],methyl:['Жовтий','#facc15'],phenol:['Безбарвний','#f8fafc']},
  water:{name:'Чиста вода',ph:7.0,medium:'neutral',mediumLabel:'Нейтральне середовище',note:'Модельне значення для чистої води за 25 °C.',liquid:'rgba(226,232,240,.18)',universal:['Зелений','#22c55e'],litmus:['Фіолетовий','#8b5cf6'],methyl:['Жовтий','#facc15'],phenol:['Безбарвний','#f8fafc']},
  soda:{name:'Розчин NaHCO₃',ph:8.3,medium:'basic',mediumLabel:'Лужне середовище',note:'0,1 моль/л розчин натрій гідрогенкарбонату; значення pH орієнтовне.',liquid:'rgba(226,232,240,.18)',universal:['Синьо-зелений','#06b6d4'],litmus:['Синій або синьо-фіолетовий','#4f46e5'],methyl:['Жовтий','#facc15'],phenol:['Безбарвний або дуже блідо-рожевий','#fce7f3']},
  naoh:{name:'Розчин NaOH',ph:11.0,medium:'basic',mediumLabel:'Лужне середовище',note:'0,001 моль/л натрій гідроксиду; модельне значення за 25 °C.',liquid:'rgba(226,232,240,.18)',universal:['Фіолетовий','#7c3aed'],litmus:['Синій','#1d4ed8'],methyl:['Жовтий','#facc15'],phenol:['Малиновий','#e11d48']}
};


const $=id=>document.getElementById(id);
const keys=['universal','litmus','methyl','phenol'];
const labels={acidic:'Кисле середовище',neutral:'Нейтральне середовище',basic:'Лужне середовище',uncertain:'Недостатньо даних для висновку'};
const sampleButtons=[...document.querySelectorAll('.ph-sample')], reagentButtons=[...document.querySelectorAll('.ph-reagent')], steps=[...document.querySelectorAll('.ph-steps span')];
const fields=['studentIndicators','studentObservation','studentReason','studentConclusion'].map($);
let mode='known', sampleId='hcl', mysteryNumber=0, mysteryBag=[], generation=0, filled=false, busy=false, measured=false, saved=false, prediction='', answer='';
let pendingTimer, meterFrame;
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const journalFieldsChanged=()=>!saved&&fields.some(field=>field.value.trim());
const canLeave=()=>!journalFieldsChanged()||window.confirm('Ваші записи ще не додано до журналу. Відкинути їх?');
function cancelMotion(){generation++;clearTimeout(pendingTimer);cancelAnimationFrame(meterFrame);}
let tested=new Set(), knownDone=new Set(), unknownDone=0, unknownCorrect=0, coffeeDone=false;
const sample=()=>samples[sampleId];
const title=()=>mode==='known'?sample().name:'Невідомий зразок №'+mysteryNumber;
const formatPh=n=>n.toFixed(1).replace('.',',');
const step=n=>steps.forEach((s,i)=>{s.classList.toggle('is-active',i===n);if(i===n)s.setAttribute('aria-current','step');else s.removeAttribute('aria-current');});
const say=t=>$('experimentStatus').textContent=t;
function progress(){ $('phProgress').textContent=mode==='known'?'Досліджено '+knownDone.size+' з 6'+(coffeeDone?' · Кава: виконано':''):'Перевірено: '+unknownDone+' · Правильно: '+unknownCorrect; }
function sourceColor(){return sampleId==='coffee'?'#70432b':'#dbeafe';}
function sync(){
  $('fillTubes').disabled=filled||busy||(mode==='known'&&!$('predictionSelect').value);
  $('predictionSelect').disabled=filled;
  $('fillTubes').textContent=filled?'Зразок розподілено':'Розподілити зразок';
  reagentButtons.forEach(b=>{const done=tested.has(b.dataset.indicator);b.disabled=!filled||busy||done;b.querySelector('.ph-dose-label').textContent=done?'Додано':'Додати';b.classList.toggle('is-dosed',done);});
  $('mediumAnswer').disabled=tested.size!==4||busy||measured;
  $('runExperiment').disabled=tested.size!==4||!$('mediumAnswer').value||busy||measured;
  $('runExperiment').textContent=measured?'pH виміряно':'Занурити електрод і виміряти pH';
  $('recordExperiment').disabled=!measured||saved;
  $('coffeeWarning').hidden=sampleId!=='coffee'||!filled;
  $('phResultLink').hidden=!measured;
  $('meterHint').textContent=measured?'Показ pH зафіксовано.':busy?'Виконується поточна дія.':tested.size!==4?'Спочатку додайте всі чотири індикатори.':!$('mediumAnswer').value?'Спочатку оберіть висновок за спостереженнями.':'Тепер можна виміряти pH вихідного розчину.';
  $('nextAction').textContent=busy?'Дочекайтеся завершення поточної дії.':saved?'Запис збережено. Оберіть інший зразок або повторіть дослід.':measured?'Перейдіть до результатів. Запишіть власні спостереження, пояснення та висновок у журнал.':!filled?(mode==='known'&&!$('predictionSelect').value?'Оберіть зразок і зробіть прогноз.':'Натисніть «Розподілити зразок».'):tested.size<4?'Натисніть «Додати» під флаконом індикатора. Залишилося: '+(4-tested.size)+' з 4.':!$('mediumAnswer').value?'Оберіть характер середовища під пробірками.':'Натисніть «Занурити електрод і виміряти pH».';
}
function reset(){
  cancelMotion();filled=false;busy=false;measured=false;saved=false;prediction='';answer='';tested.clear();
  $('predictionSelect').value='';$('mediumAnswer').value='';$('phDisplay').textContent='--.--';$('sampleBadge').textContent=title();
  $('sourceLiquid').setAttribute('fill',sourceColor());$('sourceMeniscus').setAttribute('fill',sourceColor());$('phProbeMotion').setAttribute('transform','translate(0 0)');$('phCable').setAttribute('d','M160 106 C190 106 187 20 234 20 L234 42');$('probeStatus').textContent='Електрод над розчином';$('phRipple').setAttribute('opacity','0');
  $('resultPanel').hidden=true;$('resultReference').open=false;$('coffeeSample').setAttribute('aria-pressed',String(mode==='known'&&sampleId==='coffee'));$('recordNote').textContent='';fields.forEach(f=>{f.value='';f.readOnly=false;});
  $('predictionFeedback').textContent='Оберіть прогноз, щоб розпочати дослід.';$('coffeeTaskState').textContent=sampleId==='coffee'?'Чорну каву обрано. Завершіть дослідження на лабораторному столі.':'';
  $('interpretationNote').textContent='Спочатку дослідіть усі чотири порції.';
  document.querySelectorAll('.ph-tube-unit').forEach(u=>{u.classList.remove('is-filling','is-dosing');u.querySelector('.tube-liquid').setAttribute('fill','transparent');u.querySelector('.tube-meniscus').setAttribute('fill','transparent');u.querySelector('.ph-tube-state').textContent='Порожня';});
  sampleButtons.forEach(b=>{const selected=b.dataset.sample===sampleId;b.classList.toggle('is-selected',selected);b.setAttribute('aria-pressed',String(selected));});
  step(0);say('Підготуйте зразок');sync();progress();
}
function newUnknown(){
  if(!mysteryBag.length){mysteryBag=['hcl','vinegar','citric','water','soda','naoh'];for(let i=mysteryBag.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[mysteryBag[i],mysteryBag[k]]=[mysteryBag[k],mysteryBag[i]];}if(mysteryBag.at(-1)===sampleId)[mysteryBag[0],mysteryBag[mysteryBag.length-1]]=[mysteryBag.at(-1),mysteryBag[0]];}
  sampleId=mysteryBag.pop();mysteryNumber++;reset();
}
function setMode(next){if(next===mode||!canLeave())return;mode=next;$('knownMode').setAttribute('aria-pressed',String(mode==='known'));$('unknownMode').setAttribute('aria-pressed',String(mode==='unknown'));document.querySelector('.ph-samples').hidden=mode==='unknown';$('initialPrediction').hidden=mode==='unknown';$('unknownControls').hidden=mode==='known';$('coffeeTask').hidden=mode==='unknown';$('choiceTitle').textContent=mode==='known'?'Оберіть досліджуваний розчин':'Дослідіть невідомий розчин';if(mode==='unknown')newUnknown();else{sampleId='hcl';reset();}}
function fill(){
  if($('fillTubes').disabled)return;
  prediction=$('predictionSelect').value;filled=true;busy=true;const g=++generation;step(1);say('Розподіляємо зразок…');sync();
  document.querySelectorAll('.ph-tube-unit').forEach(u=>{u.classList.add('is-filling');u.querySelector('.tube-liquid').setAttribute('fill',sourceColor());u.querySelector('.tube-meniscus').setAttribute('fill',sourceColor());});
  pendingTimer=setTimeout(()=>{if(g!==generation)return;busy=false;document.querySelectorAll('.ph-tube-unit').forEach(u=>{u.classList.remove('is-filling');u.querySelector('.ph-tube-state').textContent='Зразок додано';});say('Оберіть індикатор');sync();if(matchMedia('(max-width: 980px)').matches&&document.activeElement===document.body)reagentButtons[0].focus();},reducedMotion()?0:500);
}
function dose(button){
  if(button.disabled)return;const key=button.dataset.indicator, unit=button.closest('.ph-tube-unit'), g=generation;busy=true;unit.classList.add('is-dosing');say('Додаємо індикатор…');sync();
  pendingTimer=setTimeout(()=>{if(g!==generation)return;tested.add(key);busy=false;unit.classList.remove('is-dosing');const [name,color]=sample()[key];const isCoffee=sampleId==='coffee';const liquid=isCoffee?'#70432b':name==='Безбарвний'?'#dbeafe':color;unit.querySelector('.tube-liquid').setAttribute('fill',liquid);unit.querySelector('.tube-meniscus').setAttribute('fill',liquid);unit.querySelector('.ph-tube-state').textContent=isCoffee?'Колір не розрізняється':name;say('Індикатори: '+tested.size+' з 4');if(tested.size===4){$('interpretationNote').textContent='Оберіть середовище за спостереженнями. Після цього стане доступним вимірювання pH.';}sync();if(tested.size===4)$('mediumAnswer').focus({preventScroll:true});},reducedMotion()?0:650);
}
function measure(){
  if($('runExperiment').disabled)return;answer=$('mediumAnswer').value;busy=true;step(2);const g=++generation;sync();$('probeStatus').textContent='Занурюємо електрод…';$('phDisplay').textContent='…';say('Вимірюємо pH…');
  const reduced=reducedMotion(), started=performance.now(), duration=reduced?0:620;
  function lower(now){
    if(g!==generation)return;
    const t=duration?Math.min(1,Math.max(0,(now-started)/duration)):1;
    const y=76*(1-Math.pow(1-t,3));
    $('phProbeMotion').setAttribute('transform','translate(0 '+y+')');
    $('phCable').setAttribute('d','M160 106 C190 106 187 '+(20+y*.4)+' 234 '+(20+y)+' L234 '+(42+y));
    if(!reduced&&y>=42)$('phRipple').setAttribute('opacity',String(Math.max(0,.48-(t-.21)*.56)));
    if(t<1){meterFrame=requestAnimationFrame(lower);return;}
    $('phRipple').setAttribute('opacity','0');
    $('probeStatus').textContent='Електрод занурено. Показ стабілізується…';
    pendingTimer=setTimeout(finish,reduced?0:480);
  }
  meterFrame=requestAnimationFrame(lower);
  function finish(){if(g!==generation)return;busy=false;measured=true;const s=sample(),correct=sampleId==='coffee'?answer==='uncertain':answer===s.medium;$('phDisplay').textContent=formatPh(s.ph);$('probeStatus').textContent='Вимірювання завершено. Електрод у розчині.';say('Вимірювання завершено');$('resultPh').textContent='pH ≈ '+formatPh(s.ph);$('resultMedium').textContent=s.mediumLabel;$('resultSample').textContent=title();$('resultNote').textContent=mode==='known'?s.note:'Завдання - визначити середовище, а не встановити речовину за одним показником.';
  const ids={universal:'universal',litmus:'litmus',methyl:'methyl',phenol:'phenol'};for(const key of keys){$(ids[key]+'Text').textContent=s[key][0];$(ids[key]+'Patch').style.background=s[key][1];}
  $('referenceNote').textContent=sampleId==='coffee'?'Наведено еталонні кольори для прозорого розчину з таким самим pH, а не фактично видимі кольори кави.':'Порівняйте власні записи з модельними результатами.';
  $('resultExplanation').textContent=(sampleId==='coffee'?'Колір кави маскує індикатори, тому за ними в цій моделі неможливо надійно визначити середовище. Висновок уточнюємо за pH-метром. ':'')+'За 25 °C pH '+(s.ph<7?'менший за 7':s.ph>7?'більший за 7':'дорівнює 7')+', тому середовище '+(s.medium==='acidic'?'кисле':s.medium==='basic'?'лужне':'нейтральне')+'. Індикатори мають різні інтервали переходу забарвлення.';
  $('predictionResult').textContent=correct?(sampleId==='coffee'?'Обмеження методу визначено правильно':'Висновок підтвердився'):'Перегляньте висновок';$('predictionResult').dataset.state=correct?'correct':'review';$('interpretationNote').textContent='За індикаторами: '+labels[answer]+'. За pH-метром: '+s.mediumLabel+'.';
  if(mode==='known'){$('predictionFeedback').textContent=prediction===s.medium?'Початковий прогноз підтвердився.':'Початковий прогноз не підтвердився.';if(sampleId==='coffee'){coffeeDone=true;$('coffeeTaskState').textContent='Дослідження кави завершено.';}else knownDone.add(sampleId);}else{unknownDone++;if(correct)unknownCorrect++;}
  $('resultPanel').hidden=false;step(3);progress();sync();}
}
$('recordExperiment').onclick=()=>{if(!measured||saved)return;const missing=fields.find(f=>!f.value.trim());if(missing){$('recordNote').textContent='Заповніть усі поля власних результатів.';missing.focus();return;}try{if(labDraft.id!=='ph')throw Error('journal');const data=labDraft.read();data.rows=data.rows.filter(row=>row.some(v=>v.trim()));data.rows.push([title()+(prediction?'\nПрогноз: '+labels[prediction]:'')+'\nВисновок за індикаторами: '+labels[answer],...fields.map(f=>f.value.trim())]);labDraft.write(data);saved=true;fields.forEach(f=>f.readOnly=true);$('recordNote').textContent='Запис додано до журналу «Індикатори та pH».';sync();}catch{$('recordNote').textContent='Не вдалося зберегти запис. Скопіюйте результати вручну.';}};
sampleButtons.forEach(b=>b.onclick=()=>{if(mode==='known'&&sampleId!==b.dataset.sample&&canLeave()){sampleId=b.dataset.sample;reset();}});
reagentButtons.forEach(b=>b.onclick=()=>dose(b));
$('coffeeSample').onclick=()=>{if(mode==='known'&&sampleId!=='coffee'&&canLeave()){sampleId='coffee';reset();$('choiceTitle').focus();}};
$('knownMode').onclick=()=>setMode('known');$('unknownMode').onclick=()=>setMode('unknown');$('newUnknown').onclick=()=>{if(canLeave())newUnknown();};$('resetExperiment').onclick=()=>{if(canLeave())reset();};
$('predictionSelect').onchange=()=>{$('predictionFeedback').textContent=$('predictionSelect').value?'Прогноз зафіксовано. Розподіліть зразок.':'Оберіть прогноз.';sync();};
$('mediumAnswer').onchange=sync;$('fillTubes').onclick=fill;$('runExperiment').onclick=measure;reset();
