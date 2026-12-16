'use strict';

const signsCases = {
  gas: {
    label: 'NaHCO₃ + HCl', prediction: 'gas',
    before: 'Початково у склянці прозорий розчин натрій гідрогенкарбонату.',
    seen: 'Після змішування з розчином кислоти в рідині з’являються бульбашки й підіймаються до поверхні.',
    main: 'Виділення газу', detail: 'Видимі бульбашки, але за самим виглядом визначити склад газу неможливо.',
    equation: 'NaHCO₃(водн.) + HCl(водн.) → NaCl(водн.) + H₂O(р.) + CO₂(г.)',
    ionic: 'HCO₃⁻ + H⁺ → H₂O + CO₂↑',
    why: 'За складом реагентів пояснюємо, що гідрогенкарбонат-йони реагують з йонами H⁺, а виділений газ - карбон(IV) оксид CO₂.'
  },
  precipitate: {
    label: 'CuSO₄ + NaOH', prediction: 'precipitate',
    before: 'Початково у склянці прозорий блакитний розчин купрум(II) сульфату.',
    seen: 'Після змішування двох водних розчинів з’являються блакитні пластівці. Частина пластівців осідає.',
    main: 'Утворення осаду', detail: 'Ознака - поява твердої фази, а не тільки зміна кольору.',
    equation: 'CuSO₄(водн.) + 2NaOH(водн.) → Cu(OH)₂(тв.) + Na₂SO₄(водн.)',
    ionic: 'Cu²⁺ + 2OH⁻ → Cu(OH)₂↓',
    why: 'За достатніх концентрацій йони Cu²⁺ та OH⁻ утворюють купрум(II) гідроксид, практично нерозчинний у воді за умов досліду.'
  },
  color: {
    label: 'Fe + CuSO₄', prediction: 'color',
    before: 'Сіра залізна пластинка розташована над блакитним розчином купрум(II) сульфату.',
    seen: 'На зануреній частині пластинки з’являється червоно-бурий шар; блакитне забарвлення розчину слабшає.',
    main: 'Зміна забарвлення і твердий шар на металі', detail: 'Розрізняйте шар на поверхні металу і осад, який утворився в об’ємі розчину.',
    equation: 'Fe(тв.) + CuSO₄(водн.) → FeSO₄(водн.) + Cu(тв.)',
    ionic: 'Fe + Cu²⁺ → Fe²⁺ + Cu',
    why: 'Атоми заліза віддають електрони йонам Cu²⁺. Залізо переходить у розчин у вигляді йонів Fe²⁺, а Cu виділяється на пластинці.'
  },
  energy: {
    label: 'Mg + O₂', prediction: 'energy',
    before: 'Початково видно сріблясту стрічку магнію. Модель показує горіння після нагрівання стрічки до займання.',
    seen: 'Під час реакції видно яскраве біле світіння, після нього залишається білий твердий продукт. Тепловий ефект у моделі позначено словами.',
    main: 'Яскраве світіння і білий твердий залишок', detail: 'Світло спостерігаємо, а виділення теплоти описуємо окремо. Температуру в цій моделі не вимірюємо.',
    equation: '2Mg(тв.) + O₂(г.) → 2MgO(тв.)  (після нагрівання до займання)',
    ionic: '',
    why: 'У моделі магній реагує з киснем і утворює магній оксид MgO. Реакція екзотермічна й супроводжується інтенсивним світінням.'
  }
};

const signsLabels = {gas:'Виділення газу', precipitate:'Утворення осаду', color:'Зміна забарвлення розчину або поверхні', energy:'Яскраве світіння'};
const byId = id => document.getElementById(id);
const experiments = [...document.querySelectorAll('.signs-experiment')];
const progressSteps = [...document.querySelectorAll('.signs-steps span')];
const prediction = byId('predictionSelect');
const run = byId('runExperiment');
const feedback = byId('predictionFeedback');
const scene = byId('scene');
const result = byId('resultPanel');
const reference = byId('resultReference');
const record = byId('recordExperiment');
const fields = ['studentObservation','studentExplanation','studentEquation','studentConclusion'].map(byId);

let selected = 'gas', phase = 'ready', predictionAtRun = '', saved = false, timer = null, revision = 0;

function show(id, text) { byId(id).textContent = text; }
function step(index) {
  progressSteps.forEach((item, i) => {
    item.classList.toggle('is-active', i === index);
    if (i === index) item.setAttribute('aria-current', 'step'); else item.removeAttribute('aria-current');
  });
}
function showFeedback(state, text, detail) {
  if (state) feedback.dataset.state = state; else delete feedback.dataset.state;
  const title = document.createElement('strong');
  title.textContent = text;
  const span = document.createElement('span');
  span.textContent = detail;
  feedback.replaceChildren(title, span);
}
function allowDiscard() {
  return saved || !fields.some(field => field.value.trim()) ||
    window.confirm('Незбережені записи цього досліду буде втрачено. Продовжити?');
}
const sceneAction=byId('sceneAction');
const verbs={gas:'Додати краплю HCl',precipitate:'Додати краплю NaOH',color:'Занурити пластинку Fe',energy:'Почати нагрівання в моделі'};
byId('repeatScene').onclick=()=>{
  if(phase!=='observed')return;
  compareScene.hidden=byId('liftIron').hidden=true;
  scene.querySelector('.signs-case-color').classList.remove('raised');
  phase=scene.dataset.phase='ready';
  byId('resultReference').open=false;
  start();
};
function controls(){
  byId('repeatScene').hidden=phase!=='observed';
  byId('showMotion').disabled=!['ready','partial','observed'].includes(phase);
  const active=!!prediction.value && (phase==='ready'||phase==='partial');
  const label=phase==='partial'?'Додати другу краплю':verbs[selected];
  run.disabled=sceneAction.disabled=!active;
  run.textContent=label;
  sceneAction.textContent=!prediction.value?'Спочатку зробіть прогноз':phase==='observed'?'Дослід завершено':active?label:'Спостерігайте за змінами…';
  sceneAction.hidden=phase==='observed';
  scene.classList.toggle('can-act',active);
  show('pipetteName',selected==='gas'?'HCl':'NaOH');
}
scene.querySelector('svg').addEventListener('click',()=>sceneAction.click());
sceneAction.addEventListener('click',start);
function syncPrediction() {
  controls();
  prediction.disabled = phase !== 'ready';
  if (phase !== 'ready') return;
  showFeedback('', prediction.value ? 'Прогноз зафіксовано' : 'Прогноз ще не обрано',
    prediction.value ? signsLabels[prediction.value] : 'Оберіть зміну, яку очікуєте побачити.');
  show('nextAction', prediction.value ? 'Натисніть на обладнання в моделі або кнопку дії.' : 'Оберіть дослід і зробіть прогноз.');
  step(prediction.value ? 2 : 1);
}
const compareScene = byId('compareScene');
function setView(view) {
  const before=view==='ready';
  scene.dataset.phase=view;
  for(const button of compareScene.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.view===view));
  }
  scene.querySelector('.signs-case-color').classList.remove('raised');
  byId('liftIron').hidden=before||selected!=='color';
  byId('liftIron').textContent='Підняти пластинку й оглянути';
  show('sceneLabel',before?'Початковий стан':selected==='gas'?'Бульбашки · кадр спостереження':'Стан після взаємодії');
  show('observationTitle',before?'Що видно до початку?':'Що спостерігали?');
  show('observationText',before?signsCases[selected].before:signsCases[selected].seen);
}
byId('liftIron').onclick=()=>{
  const up=scene.querySelector('.signs-case-color').classList.toggle('raised');
  byId('liftIron').textContent=up?'Знову занурити пластинку':'Підняти пластинку й оглянути';
  show('sceneLabel',up?'Огляньте нижню частину пластинки':'Стан після взаємодії');
};
compareScene.addEventListener('click',event=>{
  if(phase==='observed' && event.target.dataset.view) setView(event.target.dataset.view);
});
function reset() {
  studyMode.reset();
  byId('liftIron').hidden=true;scene.querySelector('.signs-case-color').classList.remove('raised');
  compareScene.hidden=true;scene.classList.remove('again');
  clearTimeout(timer);
  timer = null;
  revision++;
  phase = 'ready';
  const item = signsCases[selected];
  scene.dataset.case = selected;
  scene.dataset.phase = phase;
  show('sceneLabel','Початковий стан');
  show('selectedExperiment','Обрано: ' + item.label);
  show('experimentStatus','Підготовка');
  show('observationTitle','Що видно до початку?');
  show('observationText',item.before);
  show('recordNote','');
  result.hidden = true;
  byId('resultLink').hidden = true;
  reference.open = false;
  prediction.value = '';
  predictionAtRun = '';
  saved = false;
  record.disabled = false;
  fields.forEach(field => { field.value = ''; field.readOnly = false; });reflectionGuide.reset();
  experiments.forEach(button => {
    const active = button.dataset.exp === selected;
    button.classList.toggle('is-selected',active);
    button.setAttribute('aria-checked',String(active));
    button.tabIndex = active ? 0 : -1;
  });
  syncPrediction();
}
function choose(button, focus = false) {
  if (button.dataset.exp !== selected && allowDiscard()) {
    selected = button.dataset.exp;
    reset();
  }
  if (focus) experiments.find(b => b.dataset.exp === selected).focus();
}
function start() {
  if (!['ready','partial'].includes(phase)||!prediction.value)return;
  studyMode.begin();
  const item = signsCases[selected];
  const runRevision = ++revision;
  predictionAtRun = prediction.value;
  const again=phase==='partial', drop=selected==='gas'||selected==='precipitate';
  scene.classList.toggle('again',again);
  scene.querySelector('svg').scrollIntoView({block:'center',behavior:'instant'});
  phase=scene.dataset.phase=drop?'adding':selected==='color'?'placing':'warming';
  syncPrediction();
  show('sceneLabel',drop?(again?'Друга крапля':'Перша крапля'):selected==='color'?'Занурення пластинки':'Нагрівання стрічки');
  show('experimentStatus','Виконуємо дію');
  show('nextAction','Простежте за зміною у посудині.');
  timer=setTimeout(()=>{
    if(runRevision!==revision)return;
    if(drop&&!again){
      phase=scene.dataset.phase='partial';
      show('experimentStatus','Додано одну краплю');
      show('sceneLabel','Після першої краплі');
      show('observationTitle','Що змінилося?');
      show('observationText','Порівняйте місце контакту розчинів з рештою рідини. Додайте ще одну краплю.');
      show('nextAction','Натисніть на піпетку, щоб додати другу краплю.');
      controls();return;
    }
    scene.classList.remove('again');
    phase = scene.dataset.phase = 'running';
    show('observationTitle','Спостерігайте за змінами');
    show('observationText',drop?'Порівняйте результат після першої та другої крапель.':selected==='color'?'Придивіться до зануреної частини пластинки.':'У моделі показано світіння після нагрівання.');
  show('experimentStatus','Модель активна');
  show('sceneLabel',selected === 'energy' ? 'Біле світіння · виділення теплоти' : 'Під час взаємодії');
  show('nextAction','Спостерігайте за змінами. Ще не робіть висновку про склад речовин.');
  syncPrediction();
  timer = setTimeout(() => {
    if (runRevision !== revision) return;
    phase = scene.dataset.phase = 'observed';
    controls();compareScene.hidden=false;
    setView('observed');
    show('experimentStatus','Спостереження завершено');
    show('nextAction','Запишіть власні спостереження й висновок, потім звірте зі зразком.');
    const correct = predictionAtRun === item.prediction;
    // A secondary change can also be real, e.g. blue precipitate adds a new color.
    const secondary = selected === 'precipitate' && predictionAtRun === 'color';
    const verdict = correct ? 'Прогноз підтвердився' : secondary ? 'Частково підтвердився' : 'Прогноз не підтвердився';
    labComparison.display([
      ['Мій прогноз',signsLabels[predictionAtRun],verdict,correct],
      ['Основна ознака',item.main,'Спостереження']
    ],'Що змінилося від початку досліду? Які спостереження обґрунтовують ваш висновок?');
    show('predictionResult',verdict);
    byId('predictionResult').dataset.state = correct ? 'correct' : 'review';
    showFeedback(correct ? 'correct' : 'review',verdict,
      'Ваш прогноз: ' + signsLabels[predictionAtRun] + '. ' + (secondary ?
        'Забарвлення справді змінилося, але визначальна ознака - поява твердої фази.' :
        'Порівняйте його з описом спостереження.'));
    show('resultSign',item.main);
    show('resultDetail',item.detail);
    show('resultEquation',item.equation);
    show('resultNote',item.ionic ? 'Скорочене йонне: ' + item.ionic : 'Модель розглядає реакцію з киснем.');
    show('resultExplanation',item.why);
    result.hidden = false;
    byId('resultLink').hidden = false;
    step(3);
  }, !byId('showMotion').checked ? 950 : 2550);
  },!byId('showMotion').checked?1000:drop?1300:1400);
}
function saveRecord() {
  if (phase !== 'observed' || saved) return;
  const missing = fields.find(field => !field.value.trim());
  if (missing) {
    show('recordNote','Заповніть чотири поля власними записами.');
    missing.focus();
    return;
  }
  try {
    if (labDraft.id !== 'reaction-signs') throw new Error('journal');
    const data = labDraft.read();
    data.rows = data.rows.filter(row => row.some(value => value.trim()));
    data.rows.push([
      signsCases[selected].label + '\nПрогноз: ' + signsLabels[predictionAtRun]+'\n'+byId('predictionResult').textContent+'\nОсновна ознака: '+signsCases[selected].main,
      fields[2].value.trim(), fields[0].value.trim(), fields[1].value.trim(), fields[3].value.trim()
    ]);
    studyMode.stamp(data);labDraft.write(data);
    saved = true;
    record.disabled = true;
    fields.forEach(field => { field.readOnly = true; });
    show('recordNote','Запис додано до журналу «Ознаки хімічних реакцій».');
  } catch {
    show('recordNote','Не вдалося зберегти запис. Скопіюйте власні записи, перш ніж закрити сторінку.');
  }
}
experiments.forEach((button, index) => {
  button.addEventListener('click', () => choose(button));
  button.addEventListener('keydown', event => {
    const directions = {ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1};
    const offset = directions[event.key];
    if (!offset && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    choose(experiments[event.key === 'Home' ? 0 : event.key === 'End' ? experiments.length - 1 :
      (index + offset + experiments.length) % experiments.length], true);
  });
});
prediction.addEventListener('change', () => { if(prediction.value)studyMode.begin(); syncPrediction(); });
run.addEventListener('click',start);
byId('resetExperiment').addEventListener('click', () => { if (allowDiscard()) reset(); });
record.addEventListener('click',saveRecord);
byId('resultLink').addEventListener('click', () => result.focus({preventScroll:true}));
['comparisonYes','comparisonNo'].forEach(id => byId(id).addEventListener('click', () => {
  const no = id === 'comparisonNo';
  byId('comparisonYes').setAttribute('aria-pressed',String(!no));
  byId('comparisonNo').setAttribute('aria-pressed',String(no));
  show('comparisonFeedback',no ?
    'Так. Під час кипіння H₂O переходить у газоподібний стан, а в реакції з кислотою утворюється нова речовина CO₂.' :
    'Перегляньте висновок: у воді бульбашки містять водяну пару. Чи змінює кипіння склад самої речовини?');
}));
reset();

window.addEventListener('beforeunload',event=>{
  if(!saved && fields.some(field=>field.value.trim())){
    event.preventDefault();
    event.returnValue=true;
  }
});
