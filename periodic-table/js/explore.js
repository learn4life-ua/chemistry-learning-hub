import { elements, byNumber, detailsByNumber, categoryLabels, trends } from './learning-data.js?v=20261226a';

import { phaseAt20 } from '../data/study-cards.js?v=20261226a';
const answers = {
  structure:'У 6-му періоді 32 елементи. Після Ba йдуть La та інші лантаноїди до Lu, далі Hf. Ряд винесено для компактності.',
  families:'Гідроген є неметалічним елементом. Хоча в його атомі є один електрон, він не належить до лужних металів.',
  blocks:'Гелій має конфігурацію 1s². Перший рівень заповнений, тому Гелій належить до благородних газів і до s-блоку.',
  trends:'Атом K більший. Він має чотири зайняті рівні, а Li має два.',
  compare:'Li має розподіл 2 · 1, Na має 2 · 8 · 1. Обидва мають по одному зовнішньому електрону. У Na на один зайнятий рівень більше.'
};
const sections = { structure: 'Групи й періоди', families: 'Родини елементів', blocks: 'Електронні блоки', trends: 'Закономірності', compare: 'Порівняння' };
const tasks = {
  structure: 'Виберіть 6-й період. Знайдіть лантаноїди й поясніть, чому нижній ряд теж підсвічений.',
  families: 'Виберіть лужні метали. Знайдіть Гідроген у 1-й групі й перевірте, чи він виділений.',
  blocks: 'Виберіть s-блок і знайдіть Гелій. Відкрийте його картку та поясніть за електронною конфігурацією, чому він належить до s-блоку, хоча стоїть у 18-й групі.',
  trends: 'Виберіть атомний радіус. Спрогнозуйте, у якого атома радіус більший: Li чи K. Звірте відповідь із виділеним прикладом.',
  compare: 'Порівняйте Li і Na. Що спільного в їхній будові зовнішнього рівня і в кого більше зайнятих рівнів?'
};
const series = [
  { first: 57, last: 71, period: 6, name: 'Лантаноїди' },
  { first: 89, last: 103, period: 7, name: 'Актиноїди' }
];
const familyNotes = {
  alkali: 'Лужні метали мають один електрон на зовнішньому рівні. Типовий ступінь окиснення +1. Гідроген до цієї родини не належить.',
  alkaline: 'Лужноземельні метали - елементи другої групи з двома електронами на зовнішньому рівні. Типовий ступінь окиснення +2.',
  transition: 'У центральній частині таблиці розташовані d-елементи. Для багатьох характерні кілька ступенів окиснення. Колір відтворює категорії цієї таблиці; d-блок і строгий термін «перехідний елемент» не цілком тотожні.',
  'post-transition': 'Метали, що в цій таблиці виділені в окрему категорію. Багато з них розташовані у p-блоці.',
  metalloid: 'Металоїди мають поєднання властивостей металів і неметалів. Межі цієї категорії в різних класифікаціях можуть відрізнятися.',
  nonmetal: 'До цієї категорії таблиці належать неметали, крім окремо позначених галогенів і благородних газів. Гідроген - неметал, хоча стоїть у першій групі.',
  halogen: 'Галогени - елементи 17-ї групи. Для відомих представників характерні сім електронів на зовнішньому рівні та ступінь окиснення −1 у багатьох сполуках.',
  noble: 'Благородні гази - 18-та група. Зовнішній рівень Гелію містить 2 електрони, а інших представників - 8. Деякі благородні гази утворюють сполуки.',
  lanthanide: 'Ряд La–Lu розташований у шостому періоді й винесений униз для компактності. У цій навчальній таблиці весь ряд умовно позначений як f-блок.',
  actinide: 'Ряд Ac–Lr розташований у сьомому періоді й винесений униз для компактності. У цій навчальній таблиці весь ряд умовно позначений як f-блок.'
};
const blockNotes = {
  s: 's-блок: групи 1–2 та Гелій. Гелій має конфігурацію 1s², хоча розташований у 18-й групі.',
  p: 'p-блок: групи 13–18, крім Гелію. Для його елементів заповнюється p-підрівень зовнішнього рівня.',
  d: 'd-блок: центральна частина таблиці, переважно групи 3–12. Будова й заповнення підрівнів мають винятки.',
  f: 'У цій таблиці ряди La–Lu та Ac–Lr умовно об’єднані у f-блок. Для окремих елементів рядів класифікація залежить від прийнятої схеми; їх не використовуємо в завданнях на визначення блоку.'
};

export function initExplore() {
  const root = document.querySelector('#exploreApp');
  if (!root) return;
  let mode = 'structure';
  const initialState = { axis: 'group', group: '1', period: '3', family: 'alkali', block: 's', trend: 'radius', first: '3', second: '11' };
  const state = { ...initialState };
  let compareNext = 'first';
  let inspected = null;
  let compareHint = '';
  root.innerHTML = `
    <div class="learning-tabs" role="group" aria-label="Напрями дослідження">${Object.entries(sections).map(([key, label]) => `<button type="button" data-explore-mode="${key}" aria-pressed="${key === mode}">${label}</button>`).join('')}</div>
    <div class="learning-card explore-controls" id="exploreControls"></div>
    <div class="explore-layout">
      <aside class="explore-side" aria-label="Пояснення дослідження">
        <div class="learning-card explore-insight">
          <div id="exploreInsight" aria-live="polite"></div>
          <div class="explore-task"><h3>Спробуйте</h3><p id="exploreTask"></p><details id="checkTask"><summary>Перевірте себе</summary><p></p></details></div>
        </div>
        <section class="learning-card explore-inspected" id="exploreInspected" aria-label="Дані вибраного елемента" hidden>
          <div id="exploreInspectedContent"></div>
          <button class="learning-button secondary" type="button" data-explore-close>Закрити картку</button>
        </section>
      </aside>
      <div class="learning-card explore-map">
        <p class="learning-caption" id="exploreMapCaption"></p>
        <div class="periodic-scroll" tabindex="0" role="region" aria-label="Таблиця дослідження з горизонтальним прокручуванням"><div class="explore-table" id="exploreTable"></div></div>
        <p class="learning-caption">На малому екрані гортайте таблицю вбік.</p>
      </div>
    </div>
    <div id="exploreComparison"></div>`;
  const controls = root.querySelector('#exploreControls');
  const table = root.querySelector('#exploreTable');
  const insight = root.querySelector('#exploreInsight');
  const comparison = root.querySelector('#exploreComparison');
  const task = root.querySelector('#exploreTask');
  const caption = root.querySelector('#exploreMapCaption');
  const inspectedCard = root.querySelector('#exploreInspected');
  const inspectedContent = root.querySelector('#exploreInspectedContent');
  const option = (value, label, selected) => `<option value="${value}"${String(value) === String(selected) ? ' selected' : ''}>${label}</option>`;
  function select(key, label, values) {
    return `<label class="learning-field">${label}<select data-explore-control="${key}">${values.map(([value, text]) => option(value, text, state[key])).join('')}</select></label>`;
  }
  function drawTable() {
    table.innerHTML = Array.from({length:18}, (_, i) => `<span class="explore-axis" style="grid-column:${i + 2};grid-row:1">${i + 1}</span>`).join('')
      + Array.from({length:7}, (_, i) => `<span class="explore-axis" style="grid-column:1;grid-row:${i + 2}">${i + 1}</span>`).join('')
      + '<span class="explore-series" style="grid-column:1 / span 4;grid-row:10">Лантаноїди</span><span class="explore-series" style="grid-column:1 / span 4;grid-row:11">Актиноїди</span>'
      + series.map(({ first, last, period, name }) => `<button type="button" class="explore-series-link" data-explore-series="${first}" style="grid-column:4;grid-row:${period + 1}" aria-label="${name}, елементи від ${first} до ${last}. Перейти до ряду нижче"><span>${first}–${last}</span><span aria-hidden="true">↓</span></button>`).join('')
      + elements.map(e => {
        const f = e.category === 'lanthanide' || e.category === 'actinide';
        const row = f ? (e.period === 6 ? 10 : 11) : e.period + 1;
        const col = f ? 5 + e.number - (e.period === 6 ? 57 : 89) : e.group + 1;
        return `<button type="button" class="explore-element cat-${e.category}" data-explore-element="${e.number}" style="grid-column:${col};grid-row:${row}" aria-label="${e.name}, ${e.symbol}, номер ${e.number}"><small>${e.number}</small><strong>${e.symbol}</strong></button>`;
      }).join('');
  }
  function matches(e) {
    if (mode === 'structure') return state.axis === 'period' ? e.period === Number(state.period) : e.group === Number(state.group) && e.block !== 'f';
    if (mode === 'families') return e.category === state.family;
    if (mode === 'blocks') return e.block === state.block;
    if (mode === 'trends') return trends[state.trend].example.includes(e.number);
    return [state.first, state.second].includes(String(e.number));
  }
  function describe() {
    const count = elements.filter(matches).length;
    if (mode === 'structure') {
      const period = state.axis === 'period';
      return `<p class="eyebrow">Виділено: ${count}</p><h2>${period ? `${state.period}-й період` : `${state.group}-а група`}</h2><p>${period ? 'Період - послідовність елементів за зростанням атомного номера. Лантаноїди й актиноїди винесено в окремі ряди, але вони залишаються частинами своїх періодів.' : 'Група - вертикальний стовпець. Елементи головних груп часто мають подібну будову зовнішнього рівня та хімічні властивості.'}</p><p class="learning-note">${period ? 'Кнопки 57–71 і 89–103 ведуть до винесених рядів 6-го й 7-го періодів.' : state.group === '3' ? 'У цій схемі в 3-й групі виділено Скандій та Ітрій. Лантаноїди й актиноїди показано окремими рядами.' : state.group === '1' ? 'Гідроген стоїть у 1-й групі, але є неметалом і не належить до лужних металів.' : 'Щоб зіставити групу з категорією елементів, відкрийте «Родини елементів».'}</p>`;
    }
    if (mode === 'families') return `<p class="eyebrow">Виділено: ${count}</p><h2>${categoryLabels[state.family]}</h2><p>${familyNotes[state.family]}</p>`;
    if (mode === 'blocks') return `<p class="eyebrow">Виділено: ${count}</p><h2>${state.block}-блок</h2><p>${blockNotes[state.block]}</p>`;
    if (mode === 'trends') {
      const t = trends[state.trend];
      return `<p class="eyebrow">Загальна тенденція</p><h2>${t.title}</h2><div class="trend-direction" aria-label="Напрямок зростання">${t.direction}</div><p>${t.text}</p><p><strong>На таблиці виділено приклад:</strong> ${t.exampleText}</p><p class="learning-note">${t.note}</p><a class="learning-source" href="https://openstax.org/books/chemistry-2e/pages/6-5-periodic-variations-in-element-properties" target="_blank" rel="noopener">Джерело: OpenStax (англійською) ↗</a>`;
    }
    return '<p class="eyebrow">Порівняйте дані</p><h2>Два елементи поруч</h2><p>Оберіть у списках два різні елементи або вкажіть, який із них замінить наступне натискання в таблиці.</p><p class="learning-note">Число на зовнішньому рівні не завжди дорівнює числу валентних електронів у перехідних елементів. Однакові дані підсвічено. Відсутні значення позначено словами.</p>';
  }
  function elementSummary(e) {
    const d = detailsByNumber.get(e.number) || {};
    const predicted = d.configurationPredicted ? ' (прогноз)' : '';
    return `<h2>${e.name} <span class="learning-symbol cat-${e.category}">${e.symbol}</span></h2>${predicted ? '<p class="learning-note">Хімічні властивості експериментально мало вивчені. Дані про електронну будову наведені за прогнозом.</p>' : ''}<dl class="learning-details"><div><dt>Атомний номер</dt><dd>${e.number}</dd></div><div><dt>${e.mass.startsWith('[')?'Масове число ізотопу':'Відносна атомна маса'}</dt><dd>${e.mass}</dd></div><div><dt>Заряд ядра</dt><dd>+${e.number}e</dd></div><div><dt>Протони / електрони атома</dt><dd>${e.number} / ${e.number}</dd></div><div><dt>Зовнішній рівень${predicted}</dt><dd>${d.shells.at(-1)} e⁻</dd></div><div><dt>Проста речовина (20 °C, 101,325 кПа)</dt><dd>${phaseAt20(e.number)||'Недостатньо даних'}</dd></div><div><dt>Група / період</dt><dd>${e.block === 'f' ? 'винесений ряд' : e.group} / ${e.period}</dd></div><div><dt>Категорія</dt><dd>${categoryLabels[e.category]}</dd></div><div><dt>Блок</dt><dd>${e.block}${e.block === 'f' ? ' (умовно для ряду)' : ''}</dd></div><div><dt>Електронна конфігурація${predicted}</dt><dd>${d.cfg || 'Недостатньо даних'}</dd></div><div><dt>Електрони за рівнями${predicted}</dt><dd>${d.shells?.join(' · ') || 'Недостатньо даних'}</dd></div><div><dt>Ступені окиснення (приклади)</dt><dd>${d.ox || 'Недостатньо даних'}</dd></div><div><dt>Електронегативність, шкала Полінга</dt><dd>${Number.isFinite(d.en) ? String(d.en).replace('.', ',') : 'Немає даних у таблиці'}</dd></div></dl>`;
  }
  function renderComparison() {
    comparison.innerHTML = mode === 'compare' ? `<div class="comparison-grid">${[state.first, state.second].map(n => `<article class="learning-card">${elementSummary(byNumber.get(Number(n)))}</article>`).join('')}</div>` : '';
    const [a,b] = comparison.querySelectorAll('dl');
    if (a && b) [...a.children].forEach((row,i)=>{
      if (row.textContent === b.children[i].textContent && !/даних|уточнюються/.test(row.textContent)) {
        row.classList.add('same-value');
        b.children[i].classList.add('same-value');
      }
    });
  }
  function update() {
    table.querySelectorAll('[data-explore-element]').forEach(button => {
      const e = byNumber.get(Number(button.dataset.exploreElement));
      const match = matches(e);
      const active = e.number === inspected;
      button.classList.toggle('is-muted', !match);
      button.classList.toggle('is-highlighted', match);
      button.classList.toggle('is-inspected', active);
      button.setAttribute('aria-label', `${e.name}, ${e.symbol}, номер ${e.number}${match ? ', виділено' : ''}${active ? ', картку відкрито' : ''}`);
    });
    const explanation = describe();
    if (insight.innerHTML !== explanation) insight.innerHTML = explanation;
    task.textContent = tasks[mode];
    const check = root.querySelector('#checkTask');
    check.open = false;
    check.querySelector('p').textContent = answers[mode];
    caption.textContent = mode === 'compare'
      ? 'Виділено два елементи для порівняння. ' + compareHint
      : mode === 'trends'
        ? 'Колір позначає категорію, рамка виділяє елементи прикладу. Натисніть клітинку, щоб відкрити картку.'
        : 'Колір позначає категорію, рамка виділяє елементи вибраної групи, періоду, категорії або блоку. Натисніть клітинку, щоб відкрити картку.';
    renderComparison();
  }
  function setInspected(number, focus = false) {
    inspected = number;
    inspectedCard.hidden = number === null;
    inspectedContent.innerHTML = number === null ? '' : elementSummary(byNumber.get(number));
    update();
    if (focus) {
      const heading = inspectedContent.querySelector('h2');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'nearest' });
    }
  }
  function syncCompareControls(message) {
    if (mode !== 'compare') return;
    for (const slot of ['first', 'second']) {
      const field = controls.querySelector(`[data-explore-control="${slot}"]`);
      const other = slot === 'first' ? 'second' : 'first';
      for (const option of field.options) option.disabled = option.value === state[other];
      field.value = state[slot];
      controls.querySelector(`[data-compare-target="${slot}"]`).setAttribute('aria-pressed', String(slot === compareNext));
    }
    const label = compareNext === 'first' ? 'перший' : 'другий';
    const symbol = byNumber.get(Number(state[compareNext])).symbol;
    compareHint = `${message ? message + ' ' : ''}Наступне натискання замінить ${label} елемент (${symbol}).`;
    controls.querySelector('#exploreCompareStatus').textContent = compareHint;
    caption.textContent = 'Виділено два елементи для порівняння. ' + compareHint;
  }
  function renderControls() {
    let html = '';
    if (mode === 'structure') {
      html = select('axis', 'Дослідити', [['group','Групу'],['period','Період']]);
      html += select(state.axis, state.axis === 'group' ? 'Номер групи' : 'Номер періоду', Array.from({length:state.axis === 'group' ? 18 : 7}, (_, i) => [i + 1, String(i + 1)]));
    }
    if (mode === 'families') html = select('family', 'Родина або категорія', Object.entries(categoryLabels));
    if (mode === 'blocks') html = select('block', 'Електронний блок', ['s','p','d','f'].map(b => [b, `${b}-блок`]));
    if (mode === 'trends') html = select('trend', 'Властивість', Object.entries(trends).map(([key, t]) => [key, t.title]));
    if (mode === 'compare') {
      const choices = elements.map(e => [e.number, `${e.symbol} - ${e.name}`]);
      html = select('first', 'Перший елемент', choices) + select('second', 'Другий елемент', choices);
    }
    controls.innerHTML = html + '<button class="learning-button secondary" type="button" data-explore-reset>Скинути вибір</button>';
    if (mode === 'compare') {
      controls.insertAdjacentHTML('beforeend', `<div class="explore-compare-target"><div class="learning-tabs" role="group" aria-label="Який елемент замінити натисканням у таблиці"><button type="button" data-compare-target="first">Змінити перший</button><button type="button" data-compare-target="second">Змінити другий</button></div><p id="exploreCompareStatus" role="status"></p></div>`);
      syncCompareControls();
    }
  }
  root.addEventListener('click', event => {
    const tab = event.target.closest('[data-explore-mode]');
    if (tab) {
      mode = tab.dataset.exploreMode;
      root.querySelectorAll('[data-explore-mode]').forEach(button => button.setAttribute('aria-pressed', String(button === tab)));
      renderControls(); setInspected(null); return;
    }
    if (event.target.closest('[data-explore-reset]')) {
      Object.assign(state, initialState);
      compareNext = 'first';
      renderControls(); setInspected(null);
      controls.querySelector('[data-explore-reset]').focus();
      return;
    }
    const seriesLink = event.target.closest('[data-explore-series]');
    if (seriesLink) {
      table.querySelector(`[data-explore-element="${seriesLink.dataset.exploreSeries}"]`)?.focus();
      return;
    }
    const target = event.target.closest('[data-compare-target]');
    if (target && mode === 'compare') {
      compareNext = target.dataset.compareTarget;
      syncCompareControls();
      return;
    }
    if (event.target.closest('[data-explore-close]')) {
      const cell = table.querySelector(`[data-explore-element="${inspected}"]`);
      setInspected(null);
      cell?.focus();
      return;
    }
    const cell = event.target.closest('[data-explore-element]');
    if (!cell) return;
    const number = cell.dataset.exploreElement;
    if (mode !== 'compare') {
      setInspected(Number(number), true);
      return;
    }
    const other = compareNext === 'first' ? 'second' : 'first';
    if (number === state[other]) {
      syncCompareControls('Цей елемент уже обрано для іншої картки. Виберіть інший.');
      return;
    }
    state[compareNext] = number;
    compareNext = other;
    syncCompareControls(); update();
  });
  root.addEventListener('change', event => {
    const key = event.target.dataset.exploreControl;
    if (!key) return;
    const value = event.target.value;
    if (mode === 'compare') {
      const other = key === 'first' ? 'second' : 'first';
      if (value === state[other]) {
        syncCompareControls('Для порівняння виберіть два різні елементи.');
        return;
      }
      state[key] = value;
      compareNext = other;
      syncCompareControls(); update(); return;
    }
    state[key] = value;
    if (key === 'axis') { renderControls(); controls.querySelector('[data-explore-control="axis"]').focus(); }
    update();
  });
  drawTable(); renderControls(); update();
}
