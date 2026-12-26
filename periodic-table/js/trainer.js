import { topics, makeRound, shuffle } from './learning-data.js?v=20261226f';

export function initTrainer() {
  const root = document.querySelector('#trainerApp');
  if (!root) return;
  let topic = 'mixed', limit = 20, round = [], index = 0, results = [], answered = false, assisted = false;
  function setup(focus = false) {
    root.innerHTML = `<div class="trainer-intro"><p class="eyebrow">Крок за кроком</p><h2 tabindex="-1">Оберіть своє тренування</h2><p>10 завдань із поясненнями. Без таймера, оцінок і реєстрації - помилки допомагають навчатися.</p></div>
      <div class="trainer-settings"><label class="learning-field">Тема<select id="trainerTopic">${Object.entries(topics).map(([key, text]) => `<option value="${key}"${key === topic ? ' selected' : ''}>${text}</option>`).join('')}</select></label><label class="learning-field">Рівень і набір елементів<select id="trainerLevel"><option value="20"${limit === 20 ? ' selected' : ''}>Базовий · перші 20</option><option value="54"${limit === 54 ? ' selected' : ''}>Розширений · перші 54</option><option value="118"${limit === 118 ? ' selected' : ''}>Поглиблений · 118 елементів</option></select></label></div>
      <p class="learning-note">Змішана серія містить по два завдання з кожної теми. На базовому рівні розпізнаєте елементи й виконуєте прості обчислення. На розширеному визначаєте положення елемента за атомним номером і блок за конфігурацією. На поглибленому також розв’язуєте зворотні задачі про йони й упорядковуєте елементи за властивостями.</p><button type="button" class="learning-button" data-trainer-action="start">Почати тренування →</button>`;
    if (focus) root.querySelector('h2').focus();
  }
  function start(questions) {
    round = questions; index = 0; results = []; showQuestion();
  }
  function showQuestion() {
    answered = false; assisted = false;
    const q = round[index];
    root.innerHTML = `<div class="trainer-progress"><span>Завдання ${index + 1} із ${round.length}</span><span>${topics[q.topic]}</span></div><progress value="${index}" max="${round.length}" aria-label="Виконано завдань"></progress>
      <h2 class="trainer-question" tabindex="-1">${q.prompt}</h2><div class="trainer-options" role="group" aria-label="Варіанти відповіді">${q.options.map((text, i) => `<button type="button" class="trainer-option" data-answer="${i}"><span aria-hidden="true">${i + 1}</span>${text}</button>`).join('')}</div>
      <div id="trainerFeedback" class="trainer-feedback" role="status" aria-live="polite"></div><div class="trainer-actions"><button type="button" class="learning-button secondary" data-trainer-action="hint">Підказка</button><button type="button" class="learning-button secondary" data-trainer-action="skip">Показати відповідь</button><button type="button" class="learning-button" data-trainer-action="next" hidden>${index + 1 === round.length ? 'Підсумок' : 'Далі →'}</button></div>`;
    root.querySelector('h2').focus();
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
      if (value === q.answer) { button.classList.add('is-correct'); button.insertAdjacentHTML('beforeend', '<b aria-label="Правильна відповідь"> ✓</b>'); }
      else if (value === choice) { button.classList.add('is-incorrect'); button.insertAdjacentHTML('beforeend', '<b aria-label="Неправильна відповідь"> ✕</b>'); }
    });
    root.querySelector('#trainerFeedback').innerHTML = `<strong>${choice === null ? 'Розберімо відповідь' : correct ? 'Правильно!' : 'Розберімося разом'}</strong><p>Правильна відповідь <strong>${q.answer}</strong></p><p>${q.explanation}</p>${assisted && correct ? '<small>Відповідь із підказкою - окремо від самостійних відповідей.</small>' : ''}`;
    root.querySelector('[data-trainer-action="hint"]').hidden = true;
    root.querySelector('[data-trainer-action="skip"]').hidden = true;
    const next = root.querySelector('[data-trainer-action="next"]');
    next.hidden = false; next.focus();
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
      en:'електронегативність',radius:'атомні радіуси',orderEN:'зміни електронегативності',orderRadius:'зміни атомного радіуса'
    };
    const needs=[...new Set(review.map(r=>skills[r.question.kind]))];
    root.innerHTML=`<p class="eyebrow">Серію завершено</p><h2 tabindex="-1">Ваш результат</h2>
      <div class="trainer-score"><strong>${independent} / ${round.length}</strong><span>правильно без підказки</span></div>
      <ul><li>Правильно з підказкою · ${helped}</li><li>Неправильні відповіді · ${mistakes}</li><li>Переглянуті відповіді без спроби · ${viewed}</li></ul>
      ${review.length?`<h3>Що варто повторити</h3><p>${needs.join(' · ')}</p>
      <div class="trainer-review">${review.map(r=>`<details><summary>${r.question.prompt}</summary>
        <p>${r.choice===null?'Відповідь переглянуто без спроби':r.correct?'Правильно з підказкою':'Неправильна відповідь'}${r.choice===null?'':` · ${r.choice}`}</p>
        <p>Правильна відповідь <strong>${r.question.answer}</strong></p><p>${r.question.explanation}</p></details>`).join('')}</div>`:
      '<p class="learning-note">Усі завдання виконано правильно й самостійно. Спробуйте іншу тему або рівень.</p>'}
      <div class="trainer-actions">${review.length?'<button type="button" class="learning-button" data-trainer-action="retry">Повторити ці завдання</button>':''}<button type="button" class="learning-button secondary" data-trainer-action="again">Ще 10 завдань</button><button type="button" class="learning-button secondary" data-trainer-action="setup">Змінити тему або рівень</button></div>`;
    root.querySelector('h2').focus();
  }
  root.addEventListener('change', event => {
    if (event.target.id === 'trainerTopic') topic = event.target.value;
    if (event.target.id === 'trainerLevel') limit = Number(event.target.value);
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
