const initialBaseVolume = 25.0;
const concentration = 0.1;
const maxAcidVolume = 50.0;
let acidVolume = 0;
let selectedDose = 0;
let lastPrediction = null;
let timer = null;
let busy = false;
let evidence = [];
let trace = [];
let saved = false;
const studentEquation=document.getElementById('studentEquation');
const studentReason=document.getElementById("studentReason");
const saveJournal=document.getElementById("saveJournal");
const saveNote=document.getElementById("saveNote");

const predictionSelect = document.getElementById('predictionSelect');
const doseOne = document.getElementById('doseOne');
const doseFive = document.getElementById('doseFive');
const doseTen = document.getElementById('doseTen');
const addSelected = document.getElementById('addSelected');
const resetButton = document.getElementById('resetExperiment');
const acidVolumeEl = document.getElementById('acidVolume');
const remainingVolume = document.getElementById('remainingVolume');
const doseChoiceText = document.getElementById('doseChoiceText');
const phDisplay = document.getElementById('phDisplay');
const mediumDisplay = document.getElementById('mediumDisplay');
const scaleMarker = document.getElementById('scaleMarker');
const neutralLiquid = document.getElementById('neutralLiquid');
const indicatorText = document.getElementById('indicatorText');
const observationText = document.getElementById('observationText');
const chemistryExplanation = document.getElementById('chemistryExplanation');
const experimentStatus = document.getElementById('experimentStatus');
const predictionResult = document.getElementById('predictionResult');
const predictionFeedback = document.getElementById('predictionFeedback');
const summaryState = document.getElementById('summaryState');
const summaryPh = document.getElementById('summaryPh');
const summaryRatio = document.getElementById('summaryRatio');
const summaryVolume = document.getElementById('summaryVolume');
const acidDrop = document.getElementById('acidDrop');
const studentConclusion = document.getElementById('studentConclusion');
const stepItems = [...document.querySelectorAll('.neutral-steps span')];
const predictionLabels={
  'basic-colored':'Лужне середовище; фенолфталеїн залишиться рожево-малиновим',
  'neutral-colorless':'Нейтральне середовище; фенолфталеїн буде безбарвним',
  'acidic-colorless':'Кисле середовище; фенолфталеїн буде безбарвним'
};

function setActiveStep(index){stepItems.forEach((item,i)=>{item.classList.toggle('is-active',i===index);if(i===index)item.setAttribute('aria-current','step');else item.removeAttribute('aria-current');});}
const tap=document.getElementById('valveButton'), apparatus=document.querySelector('.titration');
tap.onclick=()=>addSelected.click();
apparatus.addEventListener('click',()=>{if(!tap.disabled)tap.click()});

const previousTrials=[],retryButton=document.getElementById('retryTrial'),historyBox=document.getElementById('trialHistory');
function updateSteps(){
  const states=new Set(trace.map(x=>x.medium));
  const missed=acidVolume>initialBaseVolume&&!states.has('neutral');
  reflectionGuide.setReady(states.size===3);
  const steps=document.getElementById('mediumSteps');
  const markup=['basic','neutral','acidic'].map((key,i)=>{
    const state=states.has(key)?'done':missed&&i===1?'missed':'pending';
    return '<span data-state="'+state+'">'+(state==='done'?'✓ ':state==='missed'?'Пропущено · ':'')+['Лужне','Нейтральне','Кисле'][i]+'</span>';
  }).join('');
  if(steps.innerHTML!==markup)steps.innerHTML=markup;
  document.getElementById('missNotice').hidden=!missed||busy;
  const next=document.getElementById('nextAction');
  if(missed&&!busy){
    next.textContent=saveNote.textContent='Пропущено нейтральне середовище. Натисніть «Повторити зі збереженням записів» біля колби.';
    tap.textContent='Пропущено 25 мл';
    for(const b of [tap,doseOne,doseFive,doseTen,addSelected,predictionSelect])b.disabled=true;
    apparatus.classList.remove('available');
  }else if(!busy&&!saved&&!selectedDose){
    if(states.size===3)next.textContent='Усі три стани зафіксовано. Порівняйте вимірювання й заповніть журнал.';
    else if(acidVolume===initialBaseVolume)next.textContent='Додайте ще 1 мл і порівняйте pH та колір з попереднім вимірюванням.';
  }
}
function sync(){
  document.getElementById('doseLabel').textContent=selectedDose?'Порція +'+selectedDose+' мл':'Додано '+acidVolume+' мл';

  [doseOne,doseFive,doseTen].forEach(b=>{b.disabled=saved||busy||acidVolume+Number(b.dataset.dose)>maxAcidVolume;b.setAttribute('aria-pressed',String(selectedDose===Number(b.dataset.dose)));});
  for(const f of [studentEquation,studentReason,studentConclusion]) f.readOnly=saved;
  predictionSelect.disabled=busy||!selectedDose;
  addSelected.disabled=busy||!selectedDose||!predictionSelect.value;
  document.getElementById('showMotion').disabled=busy;
  tap.disabled=addSelected.disabled||saved;
  apparatus.classList.toggle('available',!tap.disabled);
  tap.textContent=busy?'Додаємо '+selectedDose+' мл HCl…':saved?'Дослід записано':!selectedDose?'Оберіть порцію та прогноз':!predictionSelect.value?'Зробіть прогноз':'Відкрити кран · +'+selectedDose+' мл HCl';

  saveJournal.disabled=busy||saved||new Set(trace.map(x=>x.medium)).size!==3;
  document.getElementById('nextAction').textContent='Наступна дія: '+(saved?'відкрийте журнал або скиньте дослід.':busy?'дочекайтеся додавання порції.':acidVolume===maxAcidVolume?'порівняйте спостереження або скиньте дослід.':!selectedDose?'оберіть доступну порцію HCl.':!predictionSelect.value?'спрогнозуйте результат після додавання обраної порції.':'додайте обрану порцію та спостерігайте.');
  updateSteps();
}

function paintFlask(indicator,amount=acidVolume){
  const volume = initialBaseVolume + amount;
  // Approximate a truncated cone by integrating the horizontal cross-section.
  const radius = Math.cbrt(90**3 - volume / 100 * (90**3 - 22**3));
  const y = 261 - (90-radius)*1.68;
  document.getElementById('solution').setAttribute('transform','translate(0 '+y+')');
  neutralLiquid.style.transition=busy&&document.getElementById('showMotion').checked?'fill .35s,fill-opacity .35s':'none';
  document.getElementById('meniscus').setAttribute('rx',radius-2);
  neutralLiquid.setAttribute('fill',indicator.key==='colored'?'#e62078':'#91b9db');
  neutralLiquid.setAttribute('fill-opacity',indicator.key==='colored'?'.61':'.22');
  document.getElementById('meniscus').setAttribute('fill',indicator.key==='colored'?'#f97cb6':'#c5e2f8');
  document.getElementById('totalVolume').textContent=volume.toLocaleString('uk-UA',{maximumFractionDigits:1})+' мл';
  document.getElementById('acidDrop').style.setProperty('--stream',y-77);
}
function drawMeasurements(){
  const steps = [0,...trace.map(t=>t.volume)];
  const slider = document.getElementById('pointIndex');
  const i = Number(slider.value);
  const points = document.getElementById('points');
  points.replaceChildren();
  steps.forEach((volume,k)=>{
    const dot = document.createElementNS('http://www.w3.org/2000/svg','circle');
    dot.setAttribute('cx',32+volume*5.8);
    dot.setAttribute('cy',137-calculatePh(volume)*8.7);
    dot.setAttribute('r',i===k?5:3);
    dot.setAttribute('fill',i===k?'var(--primary)':'currentColor');
    points.append(dot);
  });
  const ph=calculatePh(steps[i]);
  const label='Додано '+steps[i]+' мл HCl · pH '+ph.toFixed(2).replace('.',',')+' · '+getMedium(ph).label;
  document.getElementById('readingHistory').textContent=label;
  slider.setAttribute('aria-valuetext',label);
}
document.getElementById('pointIndex').addEventListener('input',drawMeasurements);
function compareDose(x){
  const ph=calculatePh(x.volume);
  return x.prediction===getPredictionCode(ph);
}
function renderEvidence(){
  labComparison.display(trace.map((x,i)=>{
    const ok=compareDose(x);
    return ['Крок '+(i+1)+' · разом '+x.volume+' мл HCl','Прогноз: '+predictionLabels[x.prediction]+'\nВимірювання: '+explainPrediction(calculatePh(x.volume)),labComparison.verdict(ok),ok];
  }),'На якому кроці pH змінився найрізкіше? Зіставте свій прогноз із показами та поясніть розбіжності.');
  const slider=document.getElementById('pointIndex');
  document.getElementById('measurements').hidden=!trace.length;
  slider.max=trace.length;
  slider.value=trace.length;
  drawMeasurements();

  const list=document.getElementById('neutralEvidence');
  list.replaceChildren();
  const add=(text)=>{const li=document.createElement('li');li.textContent=text;list.appendChild(li);};
  if(!evidence.length)add('Додайте першу порцію HCl.');
  evidence.forEach(x=>add(x));
}
function calculatePh(vAcidMl){const nOH=concentration*(initialBaseVolume/1000);const nH=concentration*(vAcidMl/1000);const totalVolumeL=(initialBaseVolume+vAcidMl)/1000;const diff=nOH-nH;if(Math.abs(diff)<1e-12)return 7.0;if(diff>0){const oh=diff/totalVolumeL;const pOH=-Math.log10(oh);return 14-pOH;}const h=Math.abs(diff)/totalVolumeL;return -Math.log10(h);}
function getMedium(ph){if(Math.abs(ph-7)<1e-9)return{key:'neutral',label:'нейтральне середовище'};if(ph<7)return{key:'acidic',label:'кисле середовище'};return{key:'basic',label:'лужне середовище'};}
function getIndicator(ph){if(ph>=10)return{key:'colored',text:'Фенолфталеїн: малинове забарвлення',color:'rgba(225,29,72,.35)'};if(ph>=8.2)return{key:'colored',text:'Фенолфталеїн: рожеве забарвлення',color:'rgba(244,114,182,.22)'};return{key:'colorless',text:'Фенолфталеїн: безбарвний',color:'rgba(148,163,184,.10)'};}
function getPredictionCode(ph){const medium=getMedium(ph);const indicator=getIndicator(ph);if(medium.key==='basic')return indicator.key==='colored'?'basic-colored':'basic-colorless';if(medium.key==='neutral')return'neutral-colorless';return'acidic-colorless';}
function getRatioText(){
  const amount = volume => (volume*concentration).toFixed(1).replace('.',',');
  return 'HCl: '+amount(acidVolume)+' ммоль · NaOH: '+amount(initialBaseVolume)+' ммоль';
}
function getObservation(){
  return acidVolume===0 ? 'Зафіксуйте початковий колір і pH.' : 'Порівняйте колір і pH із попереднім вимірюванням.';
}
function measurementPrompt(){
  return acidVolume===initialBaseVolume ? 'Занотуйте об’єм і порівняйте його з початковим об’ємом лугу.' : '';
}
let transferFrame=0;
const delivery=document.getElementById('delivery'),contactRing=document.getElementById('contactRing');
const curl=document.getElementById('curl');
function stopTransfer(){
  curl.setAttribute('opacity',0);
  scaleMarker.style.visibility='';cancelAnimationFrame(transferFrame);delivery.replaceChildren();contactRing.setAttribute('opacity',0);
}
function deliver(done){
  stopTransfer();
  const still=!document.getElementById('showMotion').checked;
  phDisplay.textContent='…';mediumDisplay.textContent='вимірювання триває';
  scaleMarker.style.visibility='hidden';
  indicatorText.textContent='Спостерігайте за забарвленням фенолфталеїну.';
  observationText.textContent='Зверніть увагу на рівень рідини в колбі.';
  chemistryExplanation.textContent='';
  const count=selectedDose===1?2:selectedDose===5?4:6;
  const drops=Array.from({length:count},()=>{
    const dot=document.createElementNS('http://www.w3.org/2000/svg','ellipse');
    dot.setAttribute('cx',170);dot.setAttribute('rx',5);dot.setAttribute('ry',7);delivery.append(dot);return dot;
  });
  const start=performance.now(), duration=1100+count*335;
  let hits=-1;
  function frame(now){
    const ms=Math.max(0,now-start);
    const elapsed=still?(ms<850?640:ms<1400?1020:duration):ms;
    const n=Math.min(count,Math.max(0,Math.floor((elapsed-820)/335)+1));
    if(n!==hits){
      hits=n;
      const volume=acidVolume+selectedDose*n/count;
      paintFlask(getIndicator(calculatePh(volume)),volume);
      experimentStatus.textContent=n?'Змішування розчинів':'Кран відкрито';
    }
    const y=77+Number(acidDrop.style.getPropertyValue('--stream'));
    drops.forEach((dot,i)=>{
      const t=(elapsed-i*335-140)/680;
      dot.setAttribute('opacity',t>=0&&t<1?1:0);
      dot.setAttribute('cy',77+(y-77)*Math.min(1,Math.max(0,t)**2));
    });
    const ripple=(elapsed-820-(n-1)*335)/410;
    const u=Math.min(1,Math.max(0,ripple)),depth=(260-y)*u;
    curl.setAttribute('d','M170 1 C170 '+depth+' '+(132+20*u)+' '+depth+' '+(171+38*u)+' '+depth*.6);
    curl.setAttribute('stroke-width',2+u*7);
    curl.setAttribute('opacity',n?.45*Math.sin(Math.PI*u):0);
    contactRing.setAttribute('cy',y);contactRing.setAttribute('opacity',n?Math.max(0,1-ripple):0);
    contactRing.setAttribute('rx',Math.max(1,Math.min(42,42*ripple)));
    if(elapsed<duration)transferFrame=requestAnimationFrame(frame);
    else{stopTransfer();done()}
  }
  transferFrame=requestAnimationFrame(frame);
}
function selectDose(amount){if(busy||acidVolume+amount>maxAcidVolume)return;studyMode.begin();selectedDose=amount;doseOne.classList.toggle('is-selected',amount===1);doseFive.classList.toggle('is-selected',amount===5);doseTen.classList.toggle('is-selected',amount===10);predictionSelect.disabled=false;predictionSelect.value='';doseChoiceText.textContent=`Обрано порцію: + ${amount.toFixed(1).replace('.0','')} мл HCl.`;predictionFeedback.removeAttribute('data-state');predictionFeedback.innerHTML='<strong>Тепер зробіть прогноз.</strong><span>Оцініть, яким буде середовище і що станеться з фенолфталеїном після додавання саме цієї порції.</span>';setActiveStep(1);sync();}
function explainPrediction(targetPh){const medium=getMedium(targetPh);const indicator=getIndicator(targetPh);return`Після цього кроку pH ≈ ${targetPh.toFixed(2).replace('.',',')}, ${medium.label}; ${indicator.text.toLowerCase()}.`;}
function checkPrediction(prediction,actualCode,targetPh){const correct=prediction===actualCode;const explanation=explainPrediction(targetPh);lastPrediction={correct,explanation};predictionResult.textContent=correct?'Останній прогноз підтвердився':'Останній прогноз не підтвердився';predictionResult.dataset.state=correct?'correct':'review';predictionFeedback.dataset.state=correct?'correct':'review';predictionFeedback.innerHTML=correct?`<strong>Прогноз підтвердився.</strong><span>Ваш вибір: ${predictionLabels[prediction]}. ${explanation}</span>`:`<strong>Прогноз не підтвердився.</strong><span>Ваш вибір: ${predictionLabels[prediction]}. ${explanation}</span>`;}
function render(){const ph=calculatePh(acidVolume);const medium=getMedium(ph);const indicator=getIndicator(ph);acidVolumeEl.textContent=`${acidVolume.toFixed(1).replace('.',',')} мл`;phDisplay.textContent=ph.toFixed(2).replace('.',',');mediumDisplay.textContent=medium.label;scaleMarker.style.left=`${Math.max(0,Math.min(100,(ph/14)*100))}%`;paintFlask(indicator);indicatorText.textContent=indicator.text;observationText.textContent=getObservation();chemistryExplanation.textContent=measurementPrompt();summaryState.textContent=medium.label.charAt(0).toUpperCase()+medium.label.slice(1);summaryPh.textContent=`pH = ${ph.toFixed(2).replace('.',',')}`;summaryRatio.textContent=getRatioText();summaryVolume.textContent=`Додано HCl: ${acidVolume.toFixed(1).replace('.',',')} мл`;remainingVolume.textContent=acidVolume===maxAcidVolume?'Межа моделі: 50,0 мл HCl.':'Порівняйте кількості речовини HCl і NaOH.';experimentStatus.textContent=acidVolume===0?'Початковий стан':'Додано '+acidVolume+' мл HCl';}
function addDose(){if(busy||acidVolume+selectedDose>maxAcidVolume)return;if(!selectedDose){predictionFeedback.removeAttribute('data-state');predictionFeedback.innerHTML='<strong>Оберіть порцію HCl.</strong><span>Спочатку натисніть +1 мл, +5 мл або +10 мл.</span>';setActiveStep(0);return;}if(!predictionSelect.value){predictionFeedback.removeAttribute('data-state');predictionFeedback.innerHTML='<strong>Оберіть прогноз.</strong><span>Перед додаванням кислоти спрогнозуйте середовище і забарвлення фенолфталеїну.</span>';predictionSelect.focus();setActiveStep(1);return;}const previousVolume=acidVolume;const targetVolume=acidVolume+selectedDose;const targetPh=calculatePh(targetVolume);const actualCode=getPredictionCode(targetPh);const prediction=predictionSelect.value;busy=true;if(matchMedia('(max-width: 900px)').matches){document.querySelector('.neutral-stage').scrollIntoView({behavior:'instant',block:'start'});document.getElementById('stageTitle').focus({preventScroll:true});}apparatus.scrollIntoView({behavior:'instant',block:'center'});setActiveStep(2);sync();deliver(()=>{timer=null;busy=false;acidVolume=targetVolume;render();if(previousVolume<initialBaseVolume&&targetVolume>initialBaseVolume){chemistryExplanation.textContent+=' Цим кроком ви пройшли точку стехіометричного співвідношення 25,0 мл між двома вимірюваннями. Щоб побачити її окремо, використовуйте менші порції поблизу 25,0 мл.';}checkPrediction(prediction,actualCode,targetPh);setActiveStep(2);selectedDose=0;doseOne.classList.remove('is-selected');doseFive.classList.remove('is-selected');doseTen.classList.remove('is-selected');predictionSelect.value='';predictionSelect.disabled=true;doseChoiceText.textContent='Оберіть порцію для наступного кроку.';trace.push({volume:acidVolume, medium:getMedium(targetPh).key, prediction}); evidence.push(`${summaryVolume.textContent}; ${summaryPh.textContent}; ${getMedium(targetPh).label}; ${indicatorText.textContent.toLowerCase()}.`);renderEvidence();setActiveStep(3);sync();});}
doseOne.addEventListener('click',()=>selectDose(1));doseFive.addEventListener('click',()=>selectDose(5));doseTen.addEventListener('click',()=>selectDose(10));addSelected.addEventListener('click',addDose);resetButton.addEventListener('click',()=>restartTrial(false));retryButton.onclick=()=>restartTrial(true);function restartTrial(keep){if(!keep&&!saved&&(previousTrials.length||(studentEquation.value.trim()||studentConclusion.value.trim()||studentReason.value.trim()))&&!window.confirm('Скинути дослід і відкинути незбережені записи?'))return;
if(keep)previousTrials.push('Спроба '+(previousTrials.length+1)+' · пропущено 25 мл\n'+trace.map((x,i)=>predictionLabels[x.prediction]+' — '+labComparison.verdict(compareDose(x))+' · '+evidence[i]).join('\n'));
else {previousTrials.length=0;studyMode.reset();}
historyBox.hidden=!previousTrials.length;historyBox.open=false;historyBox.lastElementChild.textContent=previousTrials.join('\n\n');
stopTransfer();window.clearTimeout(timer);timer=null;busy=false;evidence=[];trace=[];saved=false;if(!keep){studentEquation.value="";studentReason.value="";}saveNote.textContent="Для запису порівняйте три стани та заповніть три поля.";acidDrop.classList.remove('is-falling');acidVolume=0;selectedDose=0;lastPrediction=null;doseOne.classList.remove('is-selected');doseFive.classList.remove('is-selected');doseTen.classList.remove('is-selected');predictionSelect.value='';predictionSelect.disabled=true;predictionResult.textContent='Прогноз ще не перевірено';predictionResult.removeAttribute('data-state');predictionFeedback.removeAttribute('data-state');predictionFeedback.innerHTML='<strong>Спочатку оберіть порцію HCl.</strong><span>Після цього спрогнозуйте середовище та забарвлення фенолфталеїну.</span>';doseChoiceText.textContent='Порцію ще не обрано.';if(!keep)studentConclusion.value='';reflectionGuide.reset();document.getElementById('neutralReference').open=false;render();renderEvidence();setActiveStep(0);sync();if(keep)doseOne.scrollIntoView({block:"center"});}predictionSelect.addEventListener('change',()=>{if(predictionSelect.value){predictionFeedback.removeAttribute('data-state');predictionFeedback.innerHTML=`<strong>Прогноз зафіксовано.</strong><span>${predictionLabels[predictionSelect.value]}</span>`;setActiveStep(2);}else setActiveStep(1);sync();});render();renderEvidence();setActiveStep(0);sync();
saveJournal.addEventListener('click',()=>{if(saveJournal.disabled)return;const missing=[studentEquation,studentConclusion,studentReason].find(f=>!f.value.trim());if(missing){saveNote.textContent='Заповніть три поля власних результатів.';missing.focus();return;}try{if(labDraft.id!=='neutralization')throw Error('journal');const data=labDraft.read();data.rows=data.rows.filter(row=>row.some(v=>v.trim()));data.rows.push(['HCl + NaOH, по 0,1 моль/л. Прогнози: '+trace.map(x=>x.volume+' мл: '+predictionLabels[x.prediction]+' — '+labComparison.verdict(compareDose(x)).toLowerCase()).join('; '),'Об’єми HCl (мл): '+trace.map(x=>x.volume).join(', ')+'\n'+studentEquation.value.trim(),[...previousTrials,'Поточна спроба',...evidence].join('\n'),studentReason.value.trim(),studentConclusion.value.trim()]);studyMode.stamp(data);labDraft.write(data);saved=true;saveNote.textContent='Запис додано до журналу «Кислота + луг».';sync();}catch{saveNote.textContent='Не вдалося зберегти запис. Скопіюйте результати вручну.';}});

window.addEventListener('beforeunload',event=>{
  if(!saved && [studentEquation,studentReason,studentConclusion].some(f=>f.value.trim())){
    event.preventDefault();
    event.returnValue=true;
  }
});
