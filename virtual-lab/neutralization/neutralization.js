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
function sync(){
  [doseOne,doseFive,doseTen].forEach(b=>{b.disabled=busy||acidVolume+Number(b.dataset.dose)>maxAcidVolume;b.setAttribute('aria-pressed',String(selectedDose===Number(b.dataset.dose)));});
  predictionSelect.disabled=busy||!selectedDose;
  addSelected.disabled=busy||!selectedDose||!predictionSelect.value;
  saveJournal.disabled=busy||saved||new Set(trace.map(x=>x.medium)).size!==3;
  document.getElementById('nextAction').textContent='Наступна дія: '+(busy?'дочекайтеся додавання порції.':acidVolume===maxAcidVolume?'порівняйте спостереження або скиньте дослід.':!selectedDose?'оберіть доступну порцію HCl.':!predictionSelect.value?'спрогнозуйте результат після додавання обраної порції.':'додайте обрану порцію та спостерігайте.');
}
function renderEvidence(){
  const list=document.getElementById('neutralEvidence');
  list.replaceChildren();
  const add=(text)=>{const li=document.createElement('li');li.textContent=text;list.appendChild(li);};
  if(!evidence.length)add('Додайте першу порцію HCl.');
  evidence.forEach(x=>add(x));
}
function calculatePh(vAcidMl){const nOH=concentration*(initialBaseVolume/1000);const nH=concentration*(vAcidMl/1000);const totalVolumeL=(initialBaseVolume+vAcidMl)/1000;const diff=nOH-nH;if(Math.abs(diff)<1e-12)return 7.0;if(diff>0){const oh=diff/totalVolumeL;const pOH=-Math.log10(oh);return 14-pOH;}const h=Math.abs(diff)/totalVolumeL;return -Math.log10(h);}
function getMedium(ph){if(Math.abs(ph-7)<1e-9)return{key:'neutral',label:'нейтральне середовище'};if(ph<7)return{key:'acidic',label:'кисле середовище'};return{key:'basic',label:'лужне середовище'};}
function getIndicator(ph){if(ph>=10)return{key:'colored',text:'Фенолфталеїн: малинове забарвлення',color:'rgba(225,29,72,.35)'};if(ph>=8.2)return{key:'colored',text:'Фенолфталеїн: рожеве забарвлення',color:'rgba(244,114,182,.22)'};return{key:'colorless',text:'Фенолфталеїн: безбарвний',color:'rgba(148,163,184,.10)'};}
function getPredictionCode(ph){const medium=getMedium(ph);const indicator=getIndicator(ph);if(medium.key==='basic'&&indicator.key==='colored')return'basic-colored';if(medium.key==='neutral')return'neutral-colorless';return'acidic-colorless';}
function getRatioText(){if(acidVolume<initialBaseVolume-1e-9)return'NaOH у надлишку';if(Math.abs(acidVolume-initialBaseVolume)<1e-9)return'HCl і NaOH у співвідношенні 1 : 1';return'HCl у надлишку';}
function getObservation(){if(acidVolume===0)return'Початковий розчин лужний, фенолфталеїн має малинове забарвлення.';if(acidVolume<initialBaseVolume)return'HCl нейтралізує частину OH⁻, тому pH зменшується, але NaOH ще залишається в надлишку.';if(Math.abs(acidVolume-initialBaseVolume)<1e-9)return'Додано 25,0 мл HCl: кількості речовини HCl і NaOH рівні, pH ≈ 7, фенолфталеїн безбарвний.';return'HCl уже в надлишку, тому середовище кисле, а фенолфталеїн безбарвний.';}
function getChemistryExplanation(){if(acidVolume===0)return'У вихідному розчині NaOH є надлишок йонів OH⁻. Вони зумовлюють лужне середовище та малинове забарвлення фенолфталеїну.';if(acidVolume<initialBaseVolume)return'Йони H⁺, що надходять із HCl, реагують з OH⁻ за рівнянням H⁺ + OH⁻ → H₂O. Через зменшення концентрації OH⁻ pH падає. Поки OH⁻ у надлишку, середовище залишається лужним.';if(Math.abs(acidVolume-initialBaseVolume)<1e-9)return'За однакової концентрації розчинів 25,0 мл HCl нейтралізують 25,0 мл NaOH. Для сильної кислоти HCl і лугу NaOH за 25 °C це відповідає нейтральному середовищу з pH ≈ 7.';return'Після нейтралізації надлишок OH⁻ уже витрачений. Додаткові йони H⁺ залишаються в розчині, тому pH стає меншим за 7 і середовище стає кислим.';}
function animateDrop(){acidDrop.classList.remove('is-falling');void acidDrop.offsetWidth;acidDrop.classList.add('is-falling');}
function selectDose(amount){if(busy||acidVolume+amount>maxAcidVolume)return;selectedDose=amount;doseOne.classList.toggle('is-selected',amount===1);doseFive.classList.toggle('is-selected',amount===5);doseTen.classList.toggle('is-selected',amount===10);predictionSelect.disabled=false;predictionSelect.value='';doseChoiceText.textContent=`Обрано порцію: + ${amount.toFixed(1).replace('.0','')} мл HCl.`;predictionFeedback.removeAttribute('data-state');predictionFeedback.innerHTML='<strong>Тепер зробіть прогноз.</strong><span>Оцініть, яким буде середовище і що станеться з фенолфталеїном після додавання саме цієї порції.</span>';setActiveStep(1);sync();}
function explainPrediction(targetPh){const medium=getMedium(targetPh);const indicator=getIndicator(targetPh);return`Після цього кроку pH ≈ ${targetPh.toFixed(2).replace('.',',')}, ${medium.label}; ${indicator.text.toLowerCase()}.`;}
function checkPrediction(prediction,actualCode,targetPh){const correct=prediction===actualCode;const explanation=explainPrediction(targetPh);lastPrediction={correct,explanation};predictionResult.textContent=correct?'✓ Прогноз правильний':'✕ Прогноз не підтвердився';predictionResult.dataset.state=correct?'correct':'review';predictionFeedback.dataset.state=correct?'correct':'review';predictionFeedback.innerHTML=correct?`<strong>✓ Прогноз правильний.</strong><span>Ваш вибір: ${predictionLabels[prediction]}. ${explanation}</span>`:`<strong>✕ Прогноз не підтвердився.</strong><span>Ваш вибір: ${predictionLabels[prediction]}. ${explanation}</span>`;}
function render(){const ph=calculatePh(acidVolume);const medium=getMedium(ph);const indicator=getIndicator(ph);acidVolumeEl.textContent=`${acidVolume.toFixed(1).replace('.',',')} мл`;phDisplay.textContent=ph.toFixed(2).replace('.',',');mediumDisplay.textContent=medium.label;scaleMarker.style.left=`${Math.max(0,Math.min(100,(ph/14)*100))}%`;neutralLiquid.style.background=indicator.color;neutralLiquid.style.height=`${Math.min(142,96+acidVolume*.65)}px`;indicatorText.textContent=indicator.text;observationText.textContent=getObservation();chemistryExplanation.textContent=getChemistryExplanation();summaryState.textContent=medium.label.charAt(0).toUpperCase()+medium.label.slice(1);summaryPh.textContent=`pH = ${ph.toFixed(2).replace('.',',')}`;summaryRatio.textContent=getRatioText();summaryVolume.textContent=`Додано HCl: ${acidVolume.toFixed(1).replace('.',',')} мл`;remainingVolume.textContent=acidVolume===maxAcidVolume?'Межа моделі: 50,0 мл HCl.':'Порівняйте кількості речовини HCl і NaOH.';if(acidVolume===0)experimentStatus.textContent='Початковий стан';else if(Math.abs(acidVolume-initialBaseVolume)<1e-9)experimentStatus.textContent='Нейтралізація';else experimentStatus.textContent=acidVolume<initialBaseVolume?'NaOH у надлишку':'HCl у надлишку';}
function addDose(){if(busy||acidVolume+selectedDose>maxAcidVolume)return;if(!selectedDose){predictionFeedback.removeAttribute('data-state');predictionFeedback.innerHTML='<strong>Оберіть порцію HCl.</strong><span>Спочатку натисніть +1 мл, +5 мл або +10 мл.</span>';setActiveStep(0);return;}if(!predictionSelect.value){predictionFeedback.removeAttribute('data-state');predictionFeedback.innerHTML='<strong>Оберіть прогноз.</strong><span>Перед додаванням кислоти спрогнозуйте середовище і забарвлення фенолфталеїну.</span>';predictionSelect.focus();setActiveStep(1);return;}const previousVolume=acidVolume;const targetVolume=acidVolume+selectedDose;const targetPh=calculatePh(targetVolume);const actualCode=getPredictionCode(targetPh);const prediction=predictionSelect.value;busy=true;if(matchMedia('(max-width: 900px)').matches){document.querySelector('.neutral-stage').scrollIntoView({behavior:'instant',block:'start'});document.getElementById('stageTitle').focus({preventScroll:true});}animateDrop();setActiveStep(2);sync();timer=window.setTimeout(()=>{timer=null;busy=false;acidVolume=targetVolume;render();if(previousVolume<initialBaseVolume&&targetVolume>initialBaseVolume){chemistryExplanation.textContent+=' Цим кроком ви пройшли точку стехіометричного співвідношення 25,0 мл між двома вимірюваннями. Щоб побачити її окремо, використовуйте менші порції поблизу 25,0 мл.';}checkPrediction(prediction,actualCode,targetPh);setActiveStep(2);selectedDose=0;doseOne.classList.remove('is-selected');doseFive.classList.remove('is-selected');doseTen.classList.remove('is-selected');predictionSelect.value='';predictionSelect.disabled=true;doseChoiceText.textContent='Оберіть порцію для наступного кроку.';trace.push({volume:acidVolume, medium:getMedium(targetPh).key, prediction}); evidence.push(`${summaryVolume.textContent}; ${summaryPh.textContent}; ${getMedium(targetPh).label}; ${indicatorText.textContent.toLowerCase()}.`);renderEvidence();setActiveStep(3);sync();},window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:470);}
doseOne.addEventListener('click',()=>selectDose(1));doseFive.addEventListener('click',()=>selectDose(5));doseTen.addEventListener('click',()=>selectDose(10));addSelected.addEventListener('click',addDose);resetButton.addEventListener('click',()=>{if(!saved&&(studentConclusion.value.trim()||studentReason.value.trim())&&!window.confirm('Скинути цей дослід і незаписаний висновок?'))return;window.clearTimeout(timer);timer=null;busy=false;evidence=[];trace=[];saved=false;studentReason.value="";saveNote.textContent="Для запису порівняйте три стани та заповніть обидва поля.";acidDrop.classList.remove('is-falling');acidVolume=0;selectedDose=0;lastPrediction=null;doseOne.classList.remove('is-selected');doseFive.classList.remove('is-selected');doseTen.classList.remove('is-selected');predictionSelect.value='';predictionSelect.disabled=true;predictionResult.textContent='Прогноз ще не перевірено';predictionResult.removeAttribute('data-state');predictionFeedback.removeAttribute('data-state');predictionFeedback.innerHTML='<strong>Спочатку оберіть порцію HCl.</strong><span>Після цього спрогнозуйте середовище та забарвлення фенолфталеїну.</span>';doseChoiceText.textContent='Порцію ще не обрано.';studentConclusion.value='';document.getElementById('neutralReference').open=false;render();renderEvidence();setActiveStep(0);sync();});predictionSelect.addEventListener('change',()=>{if(predictionSelect.value){predictionFeedback.removeAttribute('data-state');predictionFeedback.innerHTML=`<strong>Прогноз зафіксовано.</strong><span>${predictionLabels[predictionSelect.value]}</span>`;setActiveStep(2);}else setActiveStep(1);sync();});render();renderEvidence();setActiveStep(0);sync();
saveJournal.addEventListener('click',()=>{if(saveJournal.disabled)return;const missing=[studentConclusion,studentReason].find(f=>!f.value.trim());if(missing){saveNote.textContent='Заповніть обидва поля власних результатів.';missing.focus();return;}try{if(labDraft.id!=='neutralization')throw Error('journal');const data=labDraft.read();data.rows=data.rows.filter(row=>row.some(v=>v.trim()));data.rows.push(['HCl + NaOH, по 0,1 моль/л. Прогнози: '+trace.map(x=>x.volume+' мл: '+predictionLabels[x.prediction]).join('; '),'HCl + NaOH → NaCl + H₂O',evidence.join('\n'),studentReason.value.trim(),studentConclusion.value.trim()]);labDraft.write(data);saved=true;saveNote.textContent='Запис додано до журналу «Кислота + луг».';sync();}catch{saveNote.textContent='Не вдалося зберегти запис. Скопіюйте результати вручну.';}});
