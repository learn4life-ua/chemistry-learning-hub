import { topics, makeRound, shuffle } from './learning-data.js?v=20261226j';

export function initTrainer() {
  const root = document.querySelector('#trainerApp');
  if (!root) return;
  let topic = 'mixed', limit = 20, round = [], index = 0, results = [], answered = false, assisted = false;
  function renderSolution(q){
    const w=q.work;
    if(w?.correction)return `<div class="trainer-correction"><strong>✓ Правильне твердження</strong><p>${w.correction}</p></div><p>${q.explanation}</p>`;
    if(!w?.steps)return `<p>${q.explanation}</p>`;
    return `<ol class="trainer-steps">${w.steps.map(step=>`<li>${step}</li>`).join('')}</ol>
      <div class="trainer-math">${w.formulas.map(line=>`<div>${line}</div>`).join('')}</div>
      <p><strong>Висновок</strong> · ${q.explanation}</p>`;
  }
  function describeLevel(){
    const notes={
      20:'Знадобляться атомні номери, групи, періоди й прості обчислення. У логічних задачах на ядро та йони є додаткові дані.',
      54:'Потрібно читати електронні конфігурації, розрізняти ізотопи, обчислювати кількість електронів у йонах і порівнювати властивості.',
      118:'Застосовуйте періодичні закономірності та пояснюйте винятки. У логічних задачах також знадобляться масові числа, властивості оксидів і будова йонів.'
    };
    const info=topic==='mixed'?'У серії є всі шість тем, зокрема два завдання на логічне мислення.':topic==='logic'?'У серії є всі вісім типів завдань. Визначайте елементи за ознаками, шукайте помилки, порівнюйте частинки, встановлюйте послідовності, досліджуйте будову ядра, властивості, особливі випадки й прості речовини.':'';
    root.querySelector('#trainerLevelNote').textContent=notes[limit];
    root.querySelector('#trainerTopicNote').textContent=info;
    root.querySelector('#trainerTopicNote').hidden=!info;
  }
  function setup(focus = false) {
    root.innerHTML = `<div class="trainer-intro"><p class="eyebrow">Крок за кроком</p><h2 tabindex="-1">Оберіть своє тренування</h2><p>10 завдань із поясненнями. Без таймера, оцінок і реєстрації - помилки допомагають навчатися.</p></div>
      <div class="trainer-settings"><label class="learning-field">Тема<select id="trainerTopic">${Object.entries(topics).map(([key, text]) => `<option value="${key}"${key === topic ? ' selected' : ''}>${text}</option>`).join('')}</select></label><label class="learning-field">Рівень і набір елементів<select id="trainerLevel"><option value="20"${limit === 20 ? ' selected' : ''}>Базовий · перші 20</option><option value="54"${limit === 54 ? ' selected' : ''}>Розширений · перші 54</option><option value="118"${limit === 118 ? ' selected' : ''}>Поглиблений · 118 елементів</option></select></label></div>
      <p class="learning-note" id="trainerLevelNote"></p><p class="trainer-description" id="trainerTopicNote"></p><button type="button" class="learning-button" data-trainer-action="start">Почати тренування →</button>`;
    describeLevel();
    if (focus) { root.querySelector('h2').focus({preventScroll:true}); reveal(root); }
  }
  function start(questions) {
    round = questions; index = 0; results = []; showQuestion();
  }
  function reveal(element) {
    const header=document.querySelector('.site-header');
    const pinned=header && ['sticky','fixed'].includes(getComputedStyle(header).position);
    element.style.scrollMarginTop=((pinned ? header.getBoundingClientRect().height : 0)+16)+'px';
    element.scrollIntoView({block:'start',behavior:'instant'});
  }
  function showQuestion() {
    answered = false; assisted = false;
    const q = round[index];
    root.innerHTML = `<div class="trainer-progress"><span>Завдання ${index + 1} із ${round.length}</span><span>${topics[q.topic]}</span></div><progress value="${index}" max="${round.length}" aria-label="Виконано завдань"></progress>
      <h2 class="trainer-question" tabindex="-1">${q.prompt}</h2><div class="trainer-options" role="group" aria-label="Варіанти відповіді">${q.options.map((text, i) => `<button type="button" class="trainer-option" data-answer="${i}"><span aria-hidden="true">${i + 1}</span><span class="option-body">${text}</span></button>`).join('')}</div>
      <div id="trainerFeedback" class="trainer-feedback" role="status" aria-live="polite"></div><div class="trainer-actions"><button type="button" class="learning-button secondary" data-trainer-action="hint">Підказка</button><button type="button" class="learning-button secondary" data-trainer-action="skip">Показати відповідь</button><button type="button" class="learning-button" data-trainer-action="next" hidden>${index + 1 === round.length ? 'Підсумок' : 'Далі →'}</button></div>`;
    root.querySelector('h2').focus({preventScroll:true});
    reveal(root.querySelector('.trainer-progress'));
  }
  function answer(choice) {
    if (answered) return;
    answered = true;
    const q = round[index];
    const correct = choice === q.answer;
    root.querySelector("progress").value = index + 1;
    results.push({ question: q, choice, correct, assisted });
    root.querySelectorAll('[data-answer]').forEach(button => {
      const value = q.options[Number(button.dataset.answer)];
      button.disabled = true;
      if(value !== q.answer && value !== choice) return;
      const right=value===q.answer;
      const status=right
        ? (q.kind==='mistake'?'✓ Хибне твердження':correct?'✓ Ваша відповідь правильна':'✓ Правильна відповідь')
        : (q.kind==='mistake'?'✕ Ваш вибір · твердження істинне':'✕ Ваша відповідь неправильна');
      button.classList.add(right?'is-correct':'is-incorrect');
      const tag=document.createElement('b');
      tag.className='answer-tag';
      tag.textContent=status;
      button.querySelector('.option-body').append(tag);
    });
    const feedback=root.querySelector('#trainerFeedback');
    feedback.dataset.state=choice===null?'view':correct?'right':'wrong';
    const title=choice===null?'Розбір завдання':correct?(assisted?'Правильно з підказкою':'Правильно!'):'Є помилка. Розберімося разом';
    feedback.innerHTML=`<strong>${title}</strong><p>${q.kind==='mistake'?'Хибне твердження':'Правильна відповідь'} · <strong>${q.answer}</strong></p>${renderSolution(q)}`;
    root.querySelector('[data-trainer-action="hint"]').hidden = true;
    root.querySelector('[data-trainer-action="skip"]').hidden = true;
    const next = root.querySelector('[data-trainer-action="next"]');
    next.hidden = false;
    next.focus({preventScroll:true});
    // Keep both answer markers in view, even on short screens.
    const options=root.querySelector('.trainer-options');
    const bounds=options.getBoundingClientRect();
    if(bounds.top<(document.querySelector('.site-header')?.getBoundingClientRect().bottom||0)+12 || feedback.getBoundingClientRect().bottom>window.innerHeight){
      reveal(options);
    }
  }
  function finish(){
    const independent=results.filter(r=>r.correct&&!r.assisted).length;
    const helped=results.filter(r=>r.correct&&r.assisted).length;
    const viewed=results.filter(r=>r.choice===null).length;
    const mistakes=results.filter(r=>!r.correct&&r.choice!==null).length;
    const review=results.filter(r=>!r.correct||r.assisted);
    const skills={
      symbol:'хімічні символи',name:'назви елементів',number:'атомний номер',simple:'назви простих речовин',
      cfg:'читання електронних конфігурацій',block:'електронні блоки',family:'категорії елементів',
      group:'номери груп',period:'номери періодів',shells:'розподіл електронів за рівнями',
      protons:'кількість протонів',electrons:'кількість електронів',charge:'заряд ядра',ion:'електрони в йонах',
      inverse:'зв’язок заряду йона з числом протонів',ox:'визначення ступенів окиснення',
      en:'електронегативність',radius:'атомні радіуси',orderEN:'зміни електронегативності',orderRadius:'зміни атомного радіуса',
      clues:'визначення елемента за ознаками',neutrons:'масове число й кількість нейтронів',iso:'кількість електронів у частинках',sequence:'упорядкування за кількістю електронів',mistake:'перевірка тверджень',exception:'винятки із закономірностей',predict:'прогнозування властивостей',allotropy:'алотропія'
    };
    const needs=[...new Set(review.map(r=>skills[r.question.kind]))];
    root.innerHTML=`<p class="eyebrow">Серію завершено</p><h2 tabindex="-1">Ваш результат · ${independent + helped} із ${round.length} правильно</h2>
      <div class="trainer-totals">
        <div data-state="right"><strong>${independent}</strong>✓ Самостійно</div>
        <div data-state="help"><strong>${helped}</strong>✓ З підказкою</div>
        <div data-state="wrong"><strong>${mistakes}</strong>✕ Помилки</div>
        <div data-state="view"><strong>${viewed}</strong>Без спроби</div>
      </div>
      ${review.length?`<h3>Що варто повторити</h3><p>${needs.join(' · ')}</p>
      <div class="trainer-review">${review.map(r=>`<details><summary><span class="review-tag" data-state="${r.choice===null?'view':r.correct?'help':'wrong'}">${r.choice===null?'Без спроби':r.correct?'✓ З підказкою':'✕ Помилка'}</span>${r.question.prompt}</summary>
        <p>${r.choice===null?'Відповідь переглянуто без спроби':r.correct?'Правильно з підказкою':'Неправильна відповідь'}${r.choice===null?'':` · ${r.choice}`}</p>
        <p>${r.question.kind==='mistake'?'Хибне твердження':'Правильна відповідь'} · <strong>${r.question.answer}</strong></p>${renderSolution(r.question)}</details>`).join('')}</div>`:
      '<p class="learning-note">Усі завдання виконано правильно й самостійно. Спробуйте іншу тему або рівень.</p>'}
      <div class="trainer-actions">${review.length?'<button type="button" class="learning-button" data-trainer-action="retry">Повторити ці завдання</button>':''}<button type="button" class="learning-button secondary" data-trainer-action="again">Ще 10 завдань</button><button type="button" class="learning-button secondary" data-trainer-action="setup">Змінити тему або рівень</button></div>`;
    root.querySelector('h2').focus({preventScroll:true}); reveal(root);
  }
  root.addEventListener('change', event => {
    if (event.target.id === 'trainerTopic') topic = event.target.value;
    if (event.target.id === 'trainerLevel') limit = Number(event.target.value);
    describeLevel();
  });
  root.addEventListener('click', event => {
    const option = event.target.closest('[data-answer]');
    if (option) { answer(round[index].options[Number(option.dataset.answer)]); return; }
    const action = event.target.closest('[data-trainer-action]')?.dataset.trainerAction;
    if (action === 'start' || action === 'again') start(makeRound(topic, limit));
    if (action === 'hint' && !answered) {
      assisted = true;
      root.querySelector('#trainerFeedback').textContent = round[index].hint;
      root.querySelector('[data-trainer-action="hint"]').disabled = true;
    }
    if (action === 'skip') answer(null);
    if (action === 'next' && answered) { index++; index < round.length ? showQuestion() : finish(); }
    if (action === 'retry') start(shuffle(results.filter(r => !r.correct || r.assisted).map(r => ({ ...r.question, options: shuffle(r.question.options) }))));
    if (action === 'setup') setup(true);
  });
  setup();
}
