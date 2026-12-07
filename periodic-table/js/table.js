import { elements, categoryLabels, detailsByNumber, normalizeElement } from './learning-data.js?v=20261206';
import { phaseAt20, substanceExamples, studyExamples } from '../data/study-cards.js?v=1';

const table = document.querySelector('#periodicTable');
const panel = document.querySelector('#elementPanel');
const legend = document.querySelector('#legend');

const categoryOrder = [
  'alkali','alkaline','transition','post-transition','metalloid','nonmetal',
  'halogen','noble','lanthanide','actinide'
];

const metalCategories = new Set(['alkali','alkaline','transition','post-transition','lanthanide','actinide']);
const nonmetalCategories = new Set(['nonmetal','halogen','noble']);
let stopAtomAnimation = null;

function makeLabel(text, className, column, row, span = 1) {
  const node = document.createElement('div');
  node.className = className;
  node.textContent = text;
  node.style.gridColumn = `${column} / span ${span}`;
  node.style.gridRow = String(row);
  table.append(node);
}

function mainPosition(element) {
  if (element.category === 'lanthanide' || element.category === 'actinide') return null;
  return { column: element.group + 1, row: element.period + 1 };
}

function fBlockPosition(element) {
  if (element.category === 'lanthanide') return { column: 4 + (element.number - 57), row: 10 };
  if (element.category === 'actinide') return { column: 4 + (element.number - 89), row: 11 };
  return null;
}

function createElementButton(element, position) {
  const shown = normalizeElement(element);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `element cat-${shown.category}`;
  button.dataset.number = String(shown.number);
  button.dataset.name = shown.name.toLocaleLowerCase('uk');
  const detail = detailsByNumber.get(shown.number);
  button.dataset.alt = (detail?.alt || '').toLocaleLowerCase('uk');
  button.dataset.symbol = shown.symbol.toLocaleLowerCase('uk');
  button.dataset.category = shown.category;
  button.dataset.period = String(shown.period);
  button.dataset.group = String(shown.group);
  button.dataset.block = shown.block;
  button.style.gridColumn = String(position.column);
  button.style.gridRow = String(position.row);
  button.setAttribute('aria-label', `${shown.name}, ${shown.symbol}, порядковий номер ${shown.number}`);
  button.innerHTML = `
    <span class="element-number">${shown.number}</span>
    <span class="element-symbol">${shown.symbol}</span>
    <span class="element-name">${shown.name}</span>
    <span class="element-mass">${shown.mass}</span>
  `;
  button.addEventListener('click', () => selectElement(shown, button));
  table.append(button);
}

function createSeriesPlaceholder(text, period, category) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'series-jump';
  button.dataset.seriesCategory = category;
  const name = categoryLabels[category];
  button.style.gridColumn = '4';
  button.style.gridRow = String(period + 1);
  button.innerHTML = `<span>${text}</span><span aria-hidden="true">↓</span>`;
  button.setAttribute('aria-label', `${name}, елементи ${text}. Перейти до ряду нижче`);
  button.title = `${name} (${text}). Перейти до ряду нижче`;
  button.addEventListener('click', () => {
    const target = table.querySelector(`.element[data-category="${category}"]:not(.is-dimmed)`);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  table.append(button);
}

function renderLegend() {
  legend.innerHTML = '';
  categoryOrder.forEach(category => {
    const item = document.createElement('span');
    item.className = 'legend-item';
    item.innerHTML = `<span class="legend-dot cat-${category}"></span>${categoryLabels[category]}`;
    legend.append(item);
  });
}

function renderTable() {
  table.innerHTML = '';
  for (let group = 1; group <= 18; group += 1) makeLabel(String(group), 'group-label', group + 1, 1);
  for (let period = 1; period <= 7; period += 1) makeLabel(String(period), 'period-label', 1, period + 1);
  makeLabel('Лантаноїди', 'series-label', 1, 10, 3);
  makeLabel('Актиноїди', 'series-label', 1, 11, 3);
  createSeriesPlaceholder('57–71', 6, 'lanthanide');
  createSeriesPlaceholder('89–103', 7, 'actinide');
  elements.forEach(element => {
    const position = mainPosition(element) || fBlockPosition(element);
    if (position) createElementButton(element, position);
  });
}

function renderShells(shells = []) {
  if (!shells.length) return '<span class="detail-muted">Немає даних</span>';
  const chips = shells.map(value => `<span class="shell-chip">${value}</span>`).join('');
  const outer = shells[shells.length - 1];
  return `<span class="shell-chips">${chips}</span><span class="outer-electrons">(на зовн.: ${outer})</span>`;
}

function startAtomModel(element) {
  stopAtomAnimation?.();

  const canvas = panel.querySelector('#atomCanvas');
  const toggleButton = panel.querySelector('#atomToggle');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const shells = element.shells || [];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let running = !reduceMotion;
  let rotation = 0;
  let frameId = null;

  function draw() {
    const width = canvas.width;
    const height = canvas.height;
    const cx = width / 2;
    const cy = height / 2;
    ctx.clearRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 30);
    glow.addColorStop(0, 'rgba(56,189,248,.94)');
    glow.addColorStop(.48, 'rgba(99,102,241,.40)');
    glow.addColorStop(1, 'rgba(99,102,241,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 30, 0, Math.PI * 2);
    ctx.fill();

    const core = ctx.createRadialGradient(cx - 4, cy - 5, 1, cx, cy, 15);
    core.addColorStop(0, '#9ba8ff');
    core.addColorStop(1, '#4338ca');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.font = '700 11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(element.symbol, cx, cy);

    const maxRadius = 92;
    const step = shells.length ? (maxRadius - 26) / shells.length : 0;

    shells.forEach((count, idx) => {
      const radiusX = 26 + (idx + 1) * step;
      const radiusY = Math.max(12, radiusX * .36);
      const tilt = .24 + idx * .41;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);
      ctx.beginPath();
      ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(79,70,229,.27)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      const visibleElectrons = Math.min(count, 18);
      for (let j = 0; j < visibleElectrons; j += 1) {
        const angle = rotation * (1 + idx * .13) + (j * Math.PI * 2) / visibleElectrons;
        const ex = Math.cos(angle) * radiusX;
        const ey = Math.sin(angle) * radiusY;
        ctx.fillStyle = '#06b6d4';
        ctx.beginPath();
        ctx.arc(ex, ey, visibleElectrons > 12 ? 1.55 : 2.05, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    if (running) {
      rotation += .013;
      frameId = requestAnimationFrame(draw);
    }
  }

  function updateToggle() {
    if (!toggleButton) return;
    toggleButton.textContent = running ? 'Пауза' : 'Відтворити';
    toggleButton.setAttribute('aria-pressed', String(running));
  }

  toggleButton?.addEventListener('click', () => {
    running = !running;
    updateToggle();
    if (running) draw();
    else if (frameId) cancelAnimationFrame(frameId);
  });

  updateToggle();
  draw();

  stopAtomAnimation = () => {
    running = false;
    if (frameId) cancelAnimationFrame(frameId);
  };
}

function renderStudyNotes(element) {
  const { number } = element;
  const phase = phaseAt20(number);
  const substance = substanceExamples[number];
  const examples = studyExamples[number];
  const phaseLabel = phase || 'Не встановлено експериментально';
  return `
    <div class="element-study">
      <details class="study-note">
        <summary><span>Проста речовина</span><span class="study-phase">${phase || 'Стан не встановлено'}</span></summary>
        <div class="study-note-body">
          ${substance ? `<p><strong>Приклад:</strong> ${substance}</p>` : ''}
          <p><strong>Агрегатний стан:</strong> ${phaseLabel}. Умови: 20 °C і тиск 101,325 кПа.</p>
          ${phase ? '' : '<p>Теоретичний прогноз не подано як виміряне значення.</p>'}
        </div>
      </details>
      ${examples ? `
        <details class="study-note">
          <summary>Сполуки й поширення</summary>
          <div class="study-note-body">
            <p>Наведено ступені окиснення саме елемента ${element.symbol}:</p>
            <ul class="study-compounds">
            ${examples.compounds.map(([formula, name, oxidation]) => `
              <li><strong>${formula}</strong> — ${name}. <span class="study-oxidation">${element.symbol}: ${oxidation}</span></li>`).join('')}
            </ul>
            <p><strong>Де трапляється:</strong> ${examples.occurrence}</p>
          </div>
        </details>` : ''}
    </div>`;
}

function selectElement(element, button) {
  element = normalizeElement(element);
  const detail = detailsByNumber.get(element.number) || {};
  const enriched = {
    ...element,
    alt: detail.alt || element.name,
    config: detail.cfg || null,
    shells: detail.shells || [],
    oxidation: detail.ox || null,
    fact: detail.desc || null
  };
  table.querySelectorAll('.element.is-selected').forEach(node => node.classList.remove('is-selected'));
  button.classList.add('is-selected');

  const altLine = enriched.alt && enriched.alt !== enriched.name
    ? `<span class="detail-alt">${enriched.alt}</span>`
    : '';
  const config = enriched.config || 'Дані уточнюються';
  const oxidation = enriched.oxidation || 'Дані уточнюються';
  const predicted = detail.configurationPredicted;
  const massLabel = element.mass.startsWith('[') ? 'Масове число' : 'Відносна атомна маса';
  const fact = enriched.fact || 'Додаткові відомості про цей елемент уточнюються.';

  panel.innerHTML = `
    <div class="detail-head detail-head-rich">
      <div class="detail-symbol cat-${element.category}">${element.symbol}</div>
      <div class="detail-title-wrap">
        <p class="eyebrow">№ ${element.number}</p>
        <h3>${element.name}</h3>
        ${altLine}
        <span class="category-badge">${categoryLabels[element.category]}</span>
        <span class="atomic-mass">${massLabel}: <span class="atomic-mass-value">${element.mass}</span></span>
      </div>
    </div>

    ${predicted ? `<p class="learning-note">Перехідний метал за класифікацією. Хімічні властивості експериментально мало вивчені; електронна будова та модель оболонок наведені за прогнозом.</p>` : ''}
    <div class="detail-compact-list">
      <ul class="detail-summary-list" role="list">
        <li class="detail-row">
          <span class="detail-row-label"><span class="detail-bullet" aria-hidden="true"></span>Порядковий номер</span>
          <strong>${element.number}</strong>
        </li>
        <li class="detail-row">
          <span class="detail-row-label"><span class="detail-bullet" aria-hidden="true"></span>Група / період</span>
          <strong>${element.group} / ${element.period}</strong>
        </li>
        <li class="detail-row">
          <span class="detail-row-label"><span class="detail-bullet" aria-hidden="true"></span>Електронний блок</span>
          <strong>${element.block}</strong>
        </li>
      </ul>

      <div class="detail-stack">
        <span class="detail-stack-label">Електронна конфігурація${predicted ? ' (прогноз)' : ''}:</span>
        <code class="electron-config">${config}</code>
      </div>

      <div class="detail-stack">
        <span class="detail-stack-label">Розподіл за рівнями (e⁻)${predicted ? ' (прогноз)' : ''}:</span>
        <div class="shell-line">${renderShells(enriched.shells)}</div>
      </div>

      <div class="detail-stack oxidation-stack">
        <span class="detail-stack-label">Типові ступені окиснення:</span>
        <strong class="oxidation-value">${oxidation}</strong>
      </div>
    </div>

    ${renderStudyNotes(enriched)}

    <div class="fact-box">
      <div class="fact-title"><span>✣</span> Цікавий факт</div>
      <p>${fact}</p>
    </div>

    <div class="atom-model-wrap atom-model-compact">
      <canvas id="atomCanvas" width="270" height="142" aria-label="Динамічна модель електронних оболонок елемента ${element.name}"></canvas>
      <div class="atom-model-meta">
        <span>Динамічна модель електронних оболонок</span>
        <button id="atomToggle" class="atom-toggle" type="button">Пауза</button>
      </div>
    </div>
  `;

  startAtomModel(enriched);
}

function selectElementByNumber(number) {
  const element = elements.find(item => item.number === number);
  const button = table.querySelector(`.element[data-number="${number}"]`);
  if (!element || !button) return;
  selectElement(normalizeElement(element), button);
  button.focus({ preventScroll: true });
}

function renderEmptyState() {
  stopAtomAnimation?.();
  panel.innerHTML = `
    <div class="empty-state empty-state-start">
      <div class="starter-atom" aria-hidden="true">
        <span class="starter-orbit orbit-one"><i></i></span>
        <span class="starter-orbit orbit-two"><i></i></span>
        <span class="starter-orbit orbit-three"><i></i></span>
        <span class="starter-core">⚛</span>
      </div>
      <p class="starter-kicker">Почніть дослідження</p>
      <h3>Оберіть елемент</h3>
      <p>Натисніть на клітинку таблиці або спробуйте один із прикладів.</p>
      <div class="starter-picks" aria-label="Швидкий вибір елемента">
        <button type="button" data-quick-element="6"><strong>C</strong><span>Карбон</span></button>
        <button type="button" data-quick-element="8"><strong>O</strong><span>Оксиген</span></button>
        <button type="button" data-quick-element="26"><strong>Fe</strong><span>Ферум</span></button>
      </div>
      <small class="starter-hint">У картці елемента побачите електронну будову, ступені окиснення, цікавий факт і динамічну модель атома.</small>
    </div>
  `;

  panel.querySelectorAll('[data-quick-element]').forEach(button => {
    button.addEventListener('click', () => selectElementByNumber(Number(button.dataset.quickElement)));
  });
}

export function clearSelection() {
  table.querySelectorAll('.element').forEach(node => node.classList.remove('is-selected', 'is-match', 'is-dimmed'));
  renderEmptyState();
}

export function applyFilters({ query = '', type = 'all', group = '', period = '', block = '' } = {}) {
  const q = query.trim().toLocaleLowerCase('uk');
  const matchingCategories = new Set();
  const buttons = [...table.querySelectorAll('.element[data-number]')];

  buttons.forEach(button => {
    const category = button.dataset.category;
    const queryMatch = !q
      || button.dataset.name.includes(q)
      || button.dataset.alt.includes(q)
      || button.dataset.symbol === q
      || button.dataset.number === q;

    const typeMatch = type === 'all'
      || (type === 'metals' && metalCategories.has(category))
      || (type === 'nonmetals' && nonmetalCategories.has(category))
      || (type === 'metalloids' && category === 'metalloid');

    // The detached f-series use a placeholder group in the source data.
    // Match the main-table columns, consistently with Explore mode.
    const groupMatch = !group || (button.dataset.block !== 'f' && button.dataset.group === group);
    const periodMatch = !period || button.dataset.period === period;
    const blockMatch = !block || button.dataset.block === block;
    const match = queryMatch && typeMatch && groupMatch && periodMatch && blockMatch;

    if (match) matchingCategories.add(category);
    button.classList.toggle('is-match', match && (q || type !== 'all' || group || period || block));
    button.classList.toggle('is-dimmed', !match);
  });
  // Navigation is useful only when the destination row contains a match.
  table.querySelectorAll('[data-series-category]').forEach(button => {
    button.classList.toggle('is-hidden', !matchingCategories.has(button.dataset.seriesCategory));
  });
}

renderLegend();
renderTable();
renderEmptyState();
