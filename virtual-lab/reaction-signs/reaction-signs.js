'use strict';

const signsCases = {
  gas: {
    label: 'NaHCO₃ + HCl', prediction: 'gas',
    before: 'Початково у склянці прозорий розчин натрій гідрогенкарбонату.',
    seen: 'Після змішування з розчином кислоти в рідині з’являються бульбашки й підіймаються до поверхні.',
    main: 'Виділення газу', detail: 'Видимі бульбашки, але за самим виглядом визначити склад газу неможливо.',
    equation: 'NaHCO₃(водн.) + HCl(водн.) → NaCl(водн.) + H₂O(р.) + CO₂(г.)',
    ionic: 'HCO₃⁻ + H⁺ → H₂O + CO₂↑',
    why: 'За складом реагентів пояснюємо, що гідрогенкарбонат-іони реагують з йонами H⁺, а виділений газ - карбон(IV) оксид CO₂.'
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
    before: 'Початково сіра залізна пластинка занурена в блакитний водний розчин.',
    seen: 'На зануреній частині пластинки з’являється червоно-бурий шар; блакитне забарвлення розчину слабшає.',
    main: 'Зміна забарвлення і твердий шар на металі', detail: 'Розрізняйте шар на поверхні металу і осад, який утворився в об’ємі розчину.',
    equation: 'Fe(тв.) + CuSO₄(водн.) → FeSO₄(водн.) + Cu(тв.)',
    ionic: 'Fe + Cu²⁺ → Fe²⁺ + Cu',
    why: 'Атоми заліза віддають електрони йонам Cu²⁺. Залізо переходить у розчин у вигляді йонів Fe²⁺, а Cu виділяється на пластинці.'
  },
  energy: {
    label: 'Mg + O₂', prediction: 'energy',
    before: 'Початково видно сріблясту стрічку магнію. Рідини в цьому досліді немає.',
    seen: 'Під час реакції видно яскраве біле світіння, після нього залишається білий твердий продукт. Тепловий ефект у моделі позначено словами.',
    main: 'Яскраве світіння і білий твердий залишок', detail: 'Світло спостерігаємо, а виділення теплоти описуємо окремо. Температуру в цій моделі не вимірюємо.',
    equation: '2Mg(тв.) + O₂(г.) → 2MgO(тв.)',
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
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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
function syncPrediction() {
  run.disabled = !prediction.value || phase !== 'ready';
  prediction.disabled = phase !== 'ready';
  if (phase !== 'ready') return;
  showFeedback('', prediction.value ? 'Прогноз зафіксовано' : 'Прогноз ще не обрано',
    prediction.value ? signsLabels[prediction.value] : 'Оберіть зміну, яку очікуєте побачити.');
  show('nextAction', prediction.value ? 'Запустіть модель і порівняйте, що змінилося.' : 'Оберіть дослід і зробіть прогноз.');
  step(prediction.value ? 2 : 1);
}
function reset() {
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
  fields.forEach(field => { field.value = ''; field.readOnly = false; });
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
  if (phase !== 'ready' || !prediction.value) return;
  const item = signsCases[selected];
  const runRevision = ++revision;
  predictionAtRun = prediction.value;
  phase = scene.dataset.phase = 'running';
  show('experimentStatus','Модель активна');
  show('sceneLabel',selected === 'energy' ? 'Біле світіння · виділення теплоти' : 'Під час взаємодії');
  show('nextAction','Спостерігайте за змінами. Ще не робіть висновку про склад речовин.');
  syncPrediction();
  // On a narrow screen the control is above the model; bring the actual observation into view.
  if (matchMedia('(max-width: 980px)').matches)
    byId('stageTitle').scrollIntoView({behavior: reduced.matches ? 'instant' : 'smooth', block:'start'});
  timer = setTimeout(() => {
    if (runRevision !== revision) return;
    phase = scene.dataset.phase = 'observed';
    show('sceneLabel',selected === 'gas' ? 'Бульбашки · кадр спостереження' : 'Стан після взаємодії');
    show('observationTitle','Що спостерігали?');
    show('observationText',item.seen);
    show('experimentStatus','Спостереження завершено');
    show('nextAction','Запишіть власні спостереження й висновок, потім звірте зі зразком.');
    const correct = predictionAtRun === item.prediction;
    // A secondary change can also be real, e.g. blue precipitate adds a new color.
    const secondary = selected === 'precipitate' && predictionAtRun === 'color';
    const verdict = correct ? 'Прогноз підтвердився' : secondary ? 'Частково підтвердився' : 'Порівняйте з прогнозом';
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
  }, reduced.matches ? 0 : 1800);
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
      signsCases[selected].label + '\nПрогноз: ' + signsLabels[predictionAtRun],
      fields[2].value.trim(), fields[0].value.trim(), fields[1].value.trim(), fields[3].value.trim()
    ]);
    labDraft.write(data);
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
prediction.addEventListener('change', syncPrediction);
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
