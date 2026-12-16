const samples = {
  hcl:{name:'Розчин HCl',ph:1.5,medium:'acidic',mediumLabel:'Кисле середовище',note:'0,03 моль/л хлоридної кислоти.',liquid:'rgba(226,232,240,.18)',universal:['Червоний','#ef4444'],litmus:['Червоний','#dc2626'],methyl:['Червоний','#e11d48'],phenol:['Безбарвний','#f8fafc']},
  vinegar:{name:'Оцет',ph:3.0,medium:'acidic',mediumLabel:'Кисле середовище',note:'Розведений модельний розчин етанової (оцтової) кислоти; значення pH орієнтовне і залежить від складу.',liquid:'rgba(226,232,240,.18)',universal:['Оранжево-червоний','#f97316'],litmus:['Червоний','#ef4444'],methyl:['Червоний','#e11d48'],phenol:['Безбарвний','#f8fafc']},
  citric:{name:'Розчин лимонної кислоти',ph:4.0,medium:'acidic',mediumLabel:'Кисле середовище',note:'Безбарвний модельний розчин лимонної кислоти з pH близько 4; значення залежить від концентрації.',liquid:'rgba(226,232,240,.18)',universal:['Оранжевий','#f59e0b'],litmus:['Червоний','#dc2626'],methyl:['Оранжевий','#fb923c'],phenol:['Безбарвний','#f8fafc']},
  coffee:{name:'Чорна кава',ph:5.0,medium:'acidic',mediumLabel:'Кисле середовище',note:'Побутовий зразок; значення pH орієнтовне і залежить від сорту та способу приготування. Власний колір кави може маскувати забарвлення індикатора.',liquid:'rgba(82,43,25,.85)',universal:['Жовтий','#eab308'],litmus:['Червоний або червонувато-фіолетовий','#c026d3'],methyl:['Жовтий','#facc15'],phenol:['Безбарвний','#f8fafc']},
  water:{name:'Чиста вода',ph:7.0,medium:'neutral',mediumLabel:'Нейтральне середовище',note:'Модельне значення для чистої води за 25 °C.',liquid:'rgba(226,232,240,.18)',universal:['Зелений','#22c55e'],litmus:['Фіолетовий','#8b5cf6'],methyl:['Жовтий','#facc15'],phenol:['Безбарвний','#f8fafc']},
  soda:{name:'Розчин NaHCO₃',ph:8.3,medium:'basic',mediumLabel:'Лужне середовище',note:'Розчин натрій гідрогенкарбонату (0,1 моль/л) має слаболужне середовище внаслідок гідролізу гідрогенкарбонат-іонів. Значення pH орієнтовне.',liquid:'rgba(226,232,240,.18)',universal:['Синьо-зелений','#06b6d4'],litmus:['Синій або синьо-фіолетовий','#4f46e5'],methyl:['Жовтий','#facc15'],phenol:['Безбарвний або дуже блідо-рожевий','#fce7f3']},
  naoh:{name:'Розчин NaOH',ph:11.0,medium:'basic',mediumLabel:'Лужне середовище',note:'0,001 моль/л натрій гідроксиду; модельне значення за 25 °C.',liquid:'rgba(226,232,240,.18)',universal:['Фіолетовий','#7c3aed'],litmus:['Синій','#1d4ed8'],methyl:['Жовтий','#facc15'],phenol:['Малиновий','#e11d48']}
};


const $=id=>document.getElementById(id);
const keys=['universal','litmus','methyl','phenol'];
const labels={acidic:'Кисле середовище',neutral:'Нейтральне середовище',basic:'Лужне середовище',uncertain:'Недостатньо даних для висновку'};
const sampleButtons=[...document.querySelectorAll('.ph-sample')], reagentButtons=[...document.querySelectorAll('.ph-reagent')], steps=[...document.querySelectorAll('.ph-steps span')];
const fields=['studentIndicators','studentObservation','studentReason','studentConclusion'].map($);
let mode='known', sampleId='hcl', mysteryNumber=0, mysteryBag=[], generation=0, filled=false, busy=false, measured=false, saved=false, prediction='', answer='';
let pendingTimer, meterFrame;
const reducedMotion=()=>!$('showMotion').checked;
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

const tubeButtons=[...document.querySelectorAll('.tube-action')];
const portions=new Set();
const paperPalette=['#84142a','#ce2534','#ef4444','#f97316','#f59e0b','#eab308','#91ba30','#22c55e','#06b6d4','#2563eb','#504adc','#7c3aed','#6928ae','#542088','#401963'];
const paperNames=['винний','темно-червоний','червоний','оранжево-червоний','оранжевий','жовтий','жовто-зелений','зелений','синьо-зелений','синій','синьо-фіолетовий','фіолетовий','темно-фіолетовий','темно-фіолетовий','темно-фіолетовий'];
let estimate='', activeStrip=null, stripStage=0;
const isStrip=key=>key==='universal'||(key==='litmus'&&$('litmusForm').value==='paper');
const litmusLabel=()=>isStrip('litmus')?'Фіолетовий лакмусовий папір':'Розчин лакмусу';
const estimateLabel=()=>estimate==='uncertain'?'Не можу надійно визначити':'pH ≈ '+estimate;
const asPaper=b=>isStrip(b.dataset.indicator);
const estimateButtons=[];
for(let i=0;i<15;i++){
  const button=document.createElement('button');
  button.type='button';button.dataset.estimate=String(i);
  button.textContent=i;button.style.setProperty('--paper',paperPalette[i]);
  button.setAttribute('aria-label','pH '+i+', '+paperNames[i]);button.title=paperNames[i];
  $('paperScale').append(button);estimateButtons.push(button);
}
$('paperUnknown').dataset.estimate='uncertain';
estimateButtons.push($('paperUnknown'));
for(const b of estimateButtons)b.onclick=()=>{
  if(measured||busy||!tested.has('universal'))return;
  estimate=b.dataset.estimate;sync();
};
const litmusInput=$('litmusAnswer');
litmusInput.onchange=sync;
const tubesReady=()=>tested.size===4&&estimate!==''&&!!litmusInput.value;
const stripSteps=['Взяти смужку','Занурити','Вийняти'];
const bottleIcons=reagentButtons.map(b=>b.querySelector('svg').outerHTML);
function updateTools(){
  $('litmusReading').hidden=!tested.has('litmus');
  litmusInput.disabled=busy||measured||!tested.has('litmus');
  if(tested.has('litmus')){
    const coffee=sampleId==='coffee';
    $('litmusChip').style.background=coffee?'#70432b':sample().litmus[1];
    $('litmusObservation').textContent=litmusLabel()+' · '+(coffee?'колір маскується кавою':sample().litmus[0].toLowerCase());
  }
  $('litmusForm').disabled=busy||tested.has('litmus')||!!activeStrip;
  $('paperReading').hidden=!tested.has('universal');
  for(const b of estimateButtons){
    b.setAttribute('aria-pressed',String(estimate===b.dataset.estimate));
    b.disabled=busy||measured;
  }
  $('estimateNote').textContent=estimate?'Моя оцінка: '+estimateLabel():'Оберіть поділку або зазначте, що даних недостатньо.';
  reagentButtons.forEach((b,i)=>{
    const key=b.dataset.indicator, done=tested.has(key), paper=asPaper(b);
    const unit=b.closest('.ph-tube-unit');
    const action=paper?stripSteps[activeStrip===key?stripStage:0]:'Додати';
    const name=key==='universal'?'Універсальний папір':key==='litmus'?(paper?'Лакмусовий папір':'Розчин лакмусу'):b.querySelector('span').textContent;
    if(b.dataset.tool!==String(paper)){
      b.dataset.tool=String(paper);
      const ink=key==='litmus'?'#9671c8':'#ead58b';
      b.querySelector('svg').outerHTML=paper?'<svg viewBox="0 0 76 86" aria-hidden="true"><rect x="14" y="25" width="48" height="53" rx="6" fill="#b2c2d9" stroke="#6985a5"/><path d="M24 46V10H35V46M42 46V5H53V46" fill="'+ink+'" stroke="#817b86"/><rect x="14" y="37" width="48" height="41" rx="6" fill="#f4f7fc" stroke="#90a7c8"/><rect x="19" y="42" width="38" height="6" rx="2" fill="'+ink+'"/><text x="38" y="67" font-size="14" text-anchor="middle" fill="#39466a">'+(i?'Л':'pH')+'</text></svg>':bottleIcons[i];
      b.querySelector('span').textContent=name;
    }
    b.disabled=!filled||busy||done||!!activeStrip&&activeStrip!==key;
    b.querySelector('.ph-dose-label').textContent=done?(paper?'Вийнято':'Додано'):action;
    b.setAttribute('aria-label',name+' · '+b.querySelector('.ph-dose-label').textContent);
    const tube=tubeButtons[i];
    if(filled&&paper){
      tube.disabled=b.disabled;
      tube.setAttribute('aria-label',name+' · '+(done?'досліджено':action));
      tube.title=tube.getAttribute('aria-label');
    }
    unit.classList.toggle('strip-in-use',activeStrip===key);
  });
}
$('litmusForm').onchange=sync;
function handleStrip(button){
  if(button.disabled)return;
  const key=button.dataset.indicator, unit=button.closest('.ph-tube-unit');
  const tube=unit.querySelector('.tube-action'), svg=tube.querySelector('svg');
  const state=unit.querySelector('.ph-tube-state');
  revealTube(tube);
  const ink=key==='litmus'?'#9671c8':'#ead58b';
  const wet=sampleId==='coffee'?'#72472f':sample()[key][1];
  const color=sampleId==='coffee'?'Колір маскується кавою':sample()[key][0];
  if(!activeStrip){
    activeStrip=key;stripStage=1;
    svg.insertAdjacentHTML('beforeend','<g class="test-strip"><rect x="32" y="-36" width="12" height="46" rx="1" fill="'+ink+'" stroke="#756c61" stroke-width=".7"/><rect x="32.5" y="-7" width="11" height="16.5" fill="'+ink+'"/></g>');
    state.textContent='Смужка над пробіркою';say('Занурте смужку');sync();return;
  }
  const strip=svg.querySelector('.test-strip'), tip=strip.lastElementChild, handle=strip.firstElementChild;
  const dipping=stripStage===1;
  busy=true;sync();say(dipping?'Занурення смужки':'Виймаємо смужку');
  motion(1650,t=>{
    const f=dipping?Math.min(1,t/.7):1-t;
    const bottom=10+91*f;
    handle.setAttribute('height',bottom+36);
    tip.setAttribute('y',dipping?Math.max(85,bottom-16):bottom-16);
    tip.setAttribute('height',dipping?Math.max(0,bottom-85):16);
    if(dipping&&bottom>85){
      const amount=Math.min(1,(bottom-85)/16);
      tip.setAttribute('fill',wet);tip.setAttribute('opacity',amount*Math.min(1,(t-.56)/.4));
    }
  },()=>{
    busy=false;
    if(dipping){
      stripStage=2;state.textContent='Змочено нижній край';say('Вийміть смужку');
    }else{
      activeStrip=null;stripStage=0;tested.add(key);state.textContent=color;
      if(key==='universal'){
        $('paperSwatch').style.setProperty('--wet',wet);
        $('paperColor').textContent=color;
        say('Порівняйте зі шкалою');
      }else say('Лакмус досліджено');
    }
    sync();
    if(!dipping&&key==='litmus')$('litmusReading').scrollIntoView({behavior:'instant',block:'nearest'});
    if(!dipping&&key==='universal')$('paperReading').scrollIntoView({behavior:'instant',block:'nearest'});
  });
}
function compareReadings(){
  const s=sample(), coffee=sampleId==='coffee';
  const byLitmus=litmusInput.value===(coffee?'uncertain':s.medium);
  const agreed=coffee?answer==='uncertain':answer===s.medium;
  const near=coffee?estimate==='uncertain':estimate!=='uncertain'&&Math.abs(Number(estimate)-s.ph)<=.50001;
  const rows=[];
  if(mode==='known')rows.push(['Мій початковий прогноз',labels[prediction],labComparison.verdict(prediction===s.medium),prediction===s.medium]);
  rows.push(['Універсальний папір',estimateLabel(),coffee?(near?'Обмеження враховано':'Колір маскується'):near?'Узгоджується з показом':estimate==='uncertain'?'Оцінки немає':'Зіставте зі шкалою',near],
    ['Мій висновок за лакмусом',litmusInput.selectedOptions[0].textContent,coffee?(byLitmus?'Обмеження враховано':'Колір маскується'):labComparison.verdict(byLitmus),byLitmus],
    ['Мій висновок за індикаторами',labels[answer],coffee?(agreed?'Обмеження враховано':'Недостатньо даних'):labComparison.verdict(agreed),agreed],
    ['Показ pH-метра','pH '+formatPh(s.ph)+' · '+s.mediumLabel,'Вимірювання']);
  labComparison.display(rows,coffee?'Чому власний колір кави заважає оцінити pH за індикаторами? Чим допоміг прилад?':'Які спостереження допомогли вам зробити висновок? Поясніть, чому могли відрізнятися оцінка за папером і показ приладу.');
  return rows;
}

tubeButtons.forEach((button,i)=>{
  button.onclick=()=>filled?dose(reagentButtons[i]):fillPortions([i]);
});
const benchSteps=[
  ['Зразок',()=>mode==='unknown'||!!$('predictionSelect').value,()=>$('predictionSelect')],
  ['Пробірки',()=>filled,()=>$('fillTubes')],
  ['Папір · pH',()=>!!estimate,()=>tested.has('universal')?$('paperReading'):reagentButtons[0]],
  ['Лакмус',()=>!!litmusInput.value,()=>tested.has('litmus')?$('litmusReading'):reagentButtons[1]],
  ['Метилоранж',()=>tested.has('methyl'),()=>reagentButtons[2]],
  ['Фенолфталеїн',()=>tested.has('phenol'),()=>reagentButtons[3]],
  ['Висновок',()=>!!$('mediumAnswer').value,()=>$('mediumAnswer')],
  ['pH-метр',()=>measured,()=>document.querySelector('.ph-meter-section')]
];
function jumpBench(el){
  el.scrollIntoView({block:'center',behavior:'instant'});
  if(!el.matches('button,select'))el.tabIndex=-1;
  el.focus({preventScroll:true});
}
const waypoints=benchSteps.map(([name,done,target])=>{
  const b=document.createElement('button');b.type='button';
  b.onclick=()=>jumpBench(target());
  $('phSteps').append(b);return b;
});
function showProgress(){
  const current=activeStrip?activeStrip==='litmus'?3:2:benchSteps.findIndex(([,done])=>!done());
  waypoints.forEach((button,i)=>{
    const [name,done]=benchSteps[i], complete=done();
    button.textContent=(complete?'✓ ':i===current?'→ ':'')+name;
    button.dataset.state=complete?'done':i===current?'next':'pending';
    button.disabled=busy||complete||(!filled&&i!==current)||(activeStrip&&i!==current)||i===6&&!tubesReady()||i===7&&!$('mediumAnswer').value;
    if(i===current)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
  });
  const next=$('continueBench');
  next.hidden=busy||!filled;
  next.textContent=measured?'До порівняння результатів':current>=0?'Перейти · '+benchSteps[current][0]:'';
  next.onclick=()=>jumpBench(measured?$('resultPanel'):benchSteps[current][2]());
  $('benchPrompt').textContent=$('nextAction').textContent;
  $('phProbe').classList.toggle('ready-probe',!$('runExperiment').disabled);
  reagentButtons.forEach(b=>b.classList.toggle('available-reagent',!b.disabled));
}
$('phProbe').addEventListener('click',()=>{if(!$('runExperiment').disabled)measure()});
function sync(){
  $('showMotion').disabled=busy;
  const ready=mode!=='known'||!!$('predictionSelect').value;
  tubeButtons.forEach((b,i)=>{
    b.disabled=busy||!ready||portions.has(i);
    b.setAttribute('aria-label','Пробірка '+(i+1)+(portions.has(i)?' наповнена':' — додати зразок'));
    b.title=b.getAttribute('aria-label');
  });

  $('fillTubes').disabled=filled||busy||(mode==='known'&&!$('predictionSelect').value);
  $('predictionSelect').disabled=filled||busy||portions.size>0;
  $('fillTubes').textContent=filled?'Зразок розподілено':portions.size?'Наповнити решту пробірок':'Наповнити всі пробірки';
  reagentButtons.forEach(b=>{const done=tested.has(b.dataset.indicator);b.disabled=!filled||busy||done;b.querySelector('.ph-dose-label').textContent=done?'Додано':'Додати';b.classList.toggle('is-dosed',done);});
  updateTools();
  $('mediumAnswer').disabled=!tubesReady()||busy||measured;
  $('runExperiment').disabled=!tubesReady()||!$('mediumAnswer').value||busy||measured;
  $('runExperiment').textContent=measured?'pH виміряно':'Занурити електрод і виміряти pH';
  $('recordExperiment').disabled=!measured||saved;
  $('coffeeWarning').hidden=sampleId!=='coffee'||!filled;
  $('phResultLink').hidden=!measured;
  $('meterHint').textContent=measured?'Показ pH зафіксовано.':busy?'Виконується поточна дія.':tested.size!==4?'Спочатку додайте всі чотири індикатори.':!$('mediumAnswer').value?'Спочатку оберіть висновок за спостереженнями.':'Тепер можна виміряти pH вихідного розчину.';
  $('nextAction').textContent=busy?'Дочекайтеся завершення поточної дії.':saved?'Запис збережено. Оберіть інший зразок або повторіть дослід.':measured?'Перейдіть до результатів. Запишіть власні спостереження, пояснення та висновок у журнал.':!filled?(mode==='known'&&!$('predictionSelect').value?'Оберіть зразок і зробіть прогноз.':'Натисніть на кожну пробірку або оберіть автоматичне наповнення.'):tested.size<4?'Натисніть «Додати» під флаконом індикатора. Залишилося: '+(4-tested.size)+' з 4.':!$('mediumAnswer').value?'Оберіть характер середовища під пробірками.':'Натисніть «Занурити електрод і виміряти pH».';
  if(filled&&!busy&&!measured){
    const hint=activeStrip?stripSteps[stripStage]+' — натисніть на смужку або кнопку над нею.':tested.has('universal')&&!estimate?'Оцініть pH за універсальною смужкою на шкалі під пробірками.':tested.has('litmus')&&!litmusInput.value?'Оберіть свій висновок за лакмусом під пробірками.':tested.size<4?'Оберіть будь-який підсвічений індикатор. Досліджено '+tested.size+' з 4.':!$('mediumAnswer').value?'Зробіть висновок за індикаторами.':'Перевірте результат за допомогою pH-метра.';
    $('nextAction').textContent=hint;
    $('meterHint').textContent=hint;
    $('interpretationNote').textContent=hint;
  }
  showProgress();
}
function reset(){
  studyMode.reset();
  litmusInput.value='';estimate='';activeStrip=null;stripStage=0;
  document.querySelectorAll('.test-strip').forEach(s=>s.remove());
  labComparison.display([]);
  cancelMotion();portions.clear();
  tubeButtons.forEach(b=>{
    b.parentElement.classList.remove('working');
    for(const e of b.querySelectorAll('.tube-drop,.fill-flow,.dose-ring'))e.style.opacity='0';
    b.querySelector('.tube-liquid').setAttribute('y',85); b.querySelector('.tube-light').setAttribute('opacity',0); b.querySelector('.plume').setAttribute('opacity',0);
    b.querySelector('.tube-meniscus').setAttribute('cy',85);
  });
  filled=false;busy=false;measured=false;saved=false;prediction='';answer='';tested.clear();
  $('predictionSelect').value='';$('mediumAnswer').value='';$('phDisplay').textContent='--.--';$('sampleBadge').textContent=title();
  $('sourceLiquid').setAttribute('fill',sourceColor());$('sourceMeniscus').setAttribute('fill',sourceColor());$('phProbeMotion').setAttribute('transform','translate(0 0)');$('phCable').setAttribute('d','M160 106 C190 106 187 20 234 20 L234 42');$('probeStatus').textContent='Електрод над розчином';$('phRipple').setAttribute('opacity','0');
  $('resultPanel').hidden=true;$('resultReference').open=false;$('coffeeChoice').hidden=mode!=='known'||sampleId!=='coffee';$('coffeeSample').setAttribute('aria-pressed',String(mode==='known'&&sampleId==='coffee'));$('recordNote').textContent='';fields.forEach(f=>{f.value='';f.readOnly=false;});
  $('predictionFeedback').textContent='Оберіть прогноз, щоб розпочати дослід.';$('coffeeTaskState').textContent=sampleId==='coffee'?'Чорну каву обрано. Завершіть дослідження на лабораторному столі.':'';
  $('interpretationNote').textContent='Спочатку дослідіть усі чотири порції.';
  document.querySelectorAll('.ph-tube-unit').forEach(u=>{u.classList.remove('is-filling','is-dosing');u.querySelector('.tube-liquid').setAttribute('fill','transparent');u.querySelector('.tube-meniscus').setAttribute('fill','transparent');u.querySelector('.ph-tube-state').textContent='Порожня';});
  sampleButtons.forEach(b=>{const selected=b.dataset.sample===sampleId;b.classList.toggle('is-selected',selected);b.setAttribute('aria-pressed',String(selected));});
  reflectionGuide.reset();step(0);say('Підготуйте зразок');sync();progress();
}
function newUnknown(){
  if(!mysteryBag.length){mysteryBag=['hcl','vinegar','citric','water','soda','naoh'];for(let i=mysteryBag.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[mysteryBag[i],mysteryBag[k]]=[mysteryBag[k],mysteryBag[i]];}if(mysteryBag.at(-1)===sampleId)[mysteryBag[0],mysteryBag[mysteryBag.length-1]]=[mysteryBag.at(-1),mysteryBag[0]];}
  sampleId=mysteryBag.pop();mysteryNumber++;reset();
}
function setMode(next){if(next===mode||!canLeave())return;mode=next;$('knownMode').setAttribute('aria-pressed',String(mode==='known'));$('unknownMode').setAttribute('aria-pressed',String(mode==='unknown'));document.querySelector('.ph-samples').hidden=mode==='unknown';$('initialPrediction').hidden=mode==='unknown';$('unknownControls').hidden=mode==='known';$('coffeeTask').hidden=mode==='unknown';$('choiceTitle').textContent=mode==='known'?'Оберіть досліджуваний розчин':'Дослідіть невідомий розчин';if(mode==='unknown')newUnknown();else{sampleId='hcl';reset();}}
function motion(ms,paint,done){
  const rev=generation, start=performance.now(), still=reducedMotion();
  function frame(time){
    if(rev!==generation)return;
    const t=Math.max(0,Math.min(1,(time-start)/(still?850:ms)));
    paint(still?(t<.7 ? .46 : 1):t);
    if(t<1)meterFrame=requestAnimationFrame(frame);
    else done();
  }
  meterFrame=requestAnimationFrame(frame);
}
function revealTube(b){
  const box=b.getBoundingClientRect();
  if(box.top<95||box.bottom>innerHeight-10)b.scrollIntoView({block:'center',behavior:'instant'});
}
function fill(){
  if(!$('fillTubes').disabled)fillPortions(tubeButtons.map((_,i)=>i).filter(i=>!portions.has(i)));
}
function fillPortions(queue){
  if(busy||!queue.length)return;
  studyMode.begin();
  busy=true;prediction=$('predictionSelect').value;step(1);sync();
  function pour(){
    const i=queue.shift(), b=tubeButtons[i], unit=b.parentElement;
    revealTube(b);unit.classList.add('working');
    const liquid=b.querySelector('.tube-liquid'), surface=b.querySelector('.tube-meniscus'), flow=b.querySelector('.fill-flow');
    const state=unit.querySelector('.ph-tube-state');
    say('Наповнюємо пробірку '+(i+1));state.textContent='Додаємо зразок…';
    flow.setAttribute('stroke',sampleId==='coffee'?'#895235':'#579bd7');
    b.querySelector('.pipette-load').setAttribute('fill',flow.getAttribute('stroke'));
    motion(1450,t=>{
      const fraction=Math.max(0,Math.min(1,(t-.34)/.55)), y=136-51*fraction;
      const end=Math.min(y,10+126*Math.pow(Math.max(0,(t-.1)/.24),2));
      flow.setAttribute('d','M38 10V'+end);flow.style.opacity=t>.1&&t<.89?'.92':'0';
      liquid.setAttribute('y',y);
      const light=b.querySelector('.tube-light');
      light.setAttribute('y',y);light.setAttribute('opacity',fraction?'.74':'0');surface.setAttribute('cy',y);
      for(const e of [surface,liquid])e.setAttribute('fill',fraction?sourceColor():'transparent');
    },()=>{
      unit.classList.remove('working');portions.add(i);state.textContent='Зразок додано';
      if(queue.length){pour();return}
      busy=false;filled=portions.size===4;
      say(filled?'Оберіть індикатор':'Наповнено '+portions.size+' з 4');sync();
      if(filled&&innerWidth<=980)$('phSteps').scrollIntoView({behavior:'instant',block:'start'});
    });
  }
  pour();
}
function dose(button){
  if(button.disabled)return;
  if(asPaper(button))return handleStrip(button);
  const key=button.dataset.indicator,unit=button.closest('.ph-tube-unit'), b=unit.querySelector('.tube-action');
  const drop=b.querySelector('.tube-drop'),ring=b.querySelector('.dose-ring'),state=unit.querySelector('.ph-tube-state');
  b.querySelector('.pipette-load').setAttribute('fill',drop.getAttribute('fill'));
  busy=true;unit.classList.add('working');say('Додаємо індикатор…');sync();revealTube(b);
  const [name,color]=sample()[key], coffee=sampleId==='coffee', liquid=coffee?'#70432b':name==='Безбарвний'?'#dbeafe':color;
  const plume=b.querySelector('.plume');
  plume.setAttribute('fill',liquid);
  let mixed=false;
  motion(2300,t=>{
    const f=Math.min(1,Math.max(0,(t-.12)/.43));
    drop.style.opacity=t<.55?'1':'0';drop.setAttribute('cy',10+75*f*f);
    drop.setAttribute('r',Math.min(4.6,1+t*28));
    ring.style.opacity=t>.55&&t<.81?'1':'0';ring.setAttribute('rx',Math.max(1,Math.min(14,(t-.55)*56)));
    if(t>.55&&!reducedMotion()){
      const u=(t-.55)/.45, width=2+13*u, depth=85+50*Math.sin(u*1.57);
      const x=38+4*Math.sin(7*u);
      plume.setAttribute('d','M35 85 Q'+(27-width)+' '+depth+' '+x+' '+depth+' C'+(x+width*2)+' '+depth+' 36 96 41 85Z');
      plume.setAttribute('opacity',.85*Math.sin(Math.PI*u));
    }
    if(t>=.55&&!mixed){
      mixed=true;state.textContent='Змішування…';
      for(const node of b.querySelectorAll('.tube-liquid,.tube-meniscus')){
        node.style.transition=reducedMotion()?'none':'fill .7s ease-in-out .22s';node.setAttribute('fill',liquid);
      }
    }
  },()=>{
    plume.setAttribute('opacity',0);tested.add(key);busy=false;unit.classList.remove('working');
    state.textContent=coffee?'Колір не розрізняється':name;say('Індикатори: '+tested.size+' з 4');
    if(tested.size===4)$('interpretationNote').textContent='Оберіть середовище за спостереженнями. Після цього стане доступним вимірювання pH.';
    sync();if(tubesReady())jumpBench($('mediumAnswer'));
  });
}
function measure(){
  if($('runExperiment').disabled)return;document.querySelector('.ph-source').scrollIntoView({block:'center',behavior:'instant'});answer=$('mediumAnswer').value;busy=true;step(2);const g=++generation;sync();$('probeStatus').textContent='Занурюємо електрод…';$('phDisplay').textContent='…';say('Вимірюємо pH…');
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
  compareReadings();$('litmusTitle').textContent=litmusLabel();
  $('predictionResult').textContent=correct?(sampleId==='coffee'?'Обмеження методу визначено правильно':'Висновок за індикаторами підтвердився'):'Перегляньте висновок за індикаторами';$('predictionResult').dataset.state=correct?'correct':'review';$('interpretationNote').textContent='За індикаторами: '+labels[answer]+'. За pH-метром: '+s.mediumLabel+'.';
  if(mode==='known'){$('predictionFeedback').textContent=prediction===s.medium?'Початковий прогноз підтвердився.':'Початковий прогноз не підтвердився.';if(sampleId==='coffee'){coffeeDone=true;$('coffeeTaskState').textContent='Дослідження кави завершено.';}else knownDone.add(sampleId);}else{unknownDone++;if(correct)unknownCorrect++;}
  $('resultPanel').hidden=false;step(3);progress();sync();}
}
$('recordExperiment').onclick=()=>{if(!measured||saved)return;const missing=fields.find(f=>!f.value.trim());if(missing){$('recordNote').textContent='Заповніть усі поля власних результатів.';missing.focus();return;}try{if(labDraft.id!=='ph')throw Error('journal');const data=labDraft.read();data.rows=data.rows.filter(row=>row.some(v=>v.trim()));const summary=compareReadings();
const report=row=>row[0]+': '+row[1]+' — '+row[2].toLowerCase();
const [indicators,observation,reason,conclusion]=fields.map(f=>f.value.trim());
data.rows.push([title()+(mode==='known'?'\n'+report(summary[0]):'')+'\n'+report(summary.at(-2)),report(summary.at(-4))+'\n'+$('litmusObservation').textContent+'\n'+report(summary.at(-3))+'\nМої записи: '+indicators, 'Показ pH-метра: '+summary.at(-1)[1]+'\nМої спостереження: '+observation,reason,conclusion]);studyMode.stamp(data);labDraft.write(data);saved=true;fields.forEach(f=>f.readOnly=true);$('recordNote').textContent='Запис додано до журналу «Індикатори та pH».';sync();}catch{$('recordNote').textContent='Не вдалося зберегти запис. Скопіюйте результати вручну.';}};
sampleButtons.forEach(b=>b.onclick=()=>{if(mode==='known'&&sampleId!==b.dataset.sample&&canLeave()){sampleId=b.dataset.sample;reset();}});
reagentButtons.forEach(b=>b.onclick=()=>dose(b));
$('coffeeSample').onclick=()=>{if(mode==='known'&&sampleId!=='coffee'&&canLeave()){sampleId='coffee';reset();$('choiceTitle').focus();}};
$('knownMode').onclick=()=>setMode('known');$('unknownMode').onclick=()=>setMode('unknown');$('newUnknown').onclick=()=>{if(canLeave())newUnknown();};$('resetExperiment').onclick=()=>{if(canLeave())reset();};
$('predictionSelect').onchange=()=>{if($('predictionSelect').value)studyMode.begin();$('predictionFeedback').textContent=$('predictionSelect').value?'Прогноз зафіксовано. Розподіліть зразок.':'Оберіть прогноз.';sync();};
$('mediumAnswer').onchange=sync;$('fillTubes').onclick=fill;$('runExperiment').onclick=measure;reset();

window.addEventListener('beforeunload',event=>{
  if(journalFieldsChanged()){
    event.preventDefault();
    event.returnValue=true;
  }
});
