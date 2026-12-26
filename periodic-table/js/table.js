import { bindSeries } from './series.js?v=20261226c';
import { elements, categoryLabels, detailsByNumber, fullConfiguration, particleCount, electronegativity, oxidationInCompounds, configurationNote } from './learning-data.js?v=20261226e';
import { phaseAt20, substanceExamples, studyExamples } from '../data/study-cards.js?v=20261226a';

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
  const shown = element;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `element cat-${shown.category}`;
  button.dataset.number = String(shown.number);
  button.dataset.name = shown.name.toLocaleLowerCase('uk');
  const detail = detailsByNumber.get(shown.number);
  button.dataset.alt = (detail?.alt || '').toLocaleLowerCase('uk');
  button.dataset.symbol = shown.symbol.toLocaleLowerCase('uk');
  button.dataset.category = shown.category;
  button.title = shown.name + ' · ' + categoryLabels[shown.category] + ' · ' + shown.mass;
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
    <span class="element-mass">${({1:'1,0080',64:'157,25',71:'174,97'})[shown.number] || shown.mass}</span>
  `;
  button.addEventListener('click', () => selectElement(shown, button));
  table.append(button);
}

function createSeriesPlaceholder(text, period, category) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'series-jump';
  button.dataset.seriesCategory = category;

  button.style.gridColumn = '4';
  button.style.gridRow = String(period + 1);
  button.innerHTML = `<span>${text}</span><span aria-hidden="true">↓</span>`;
  table.append(button);
}

function renderLegend() {
  legend.innerHTML = '';
  categoryOrder.forEach(category => {
    const item = document.createElement('button');
    item.type = 'button';
    item.dataset.family = category;
    item.setAttribute('aria-pressed','false');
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

    const maxRadius = 112;
    const step = shells.length ? (maxRadius - 26) / shells.length : 0;

    shells.forEach((count, idx) => {
      const radiusX = 26 + (idx + 1) * step;
      const radiusY = radiusX;
      const tilt = idx * .41;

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

      const visibleElectrons = count;
      for (let j = 0; j < visibleElectrons; j += 1) {
        const angle = rotation * (1 + idx * .13) + (j * Math.PI * 2) / visibleElectrons;
        const ex = Math.cos(angle) * radiusX;
        const ey = Math.sin(angle) * radiusY;
        ctx.fillStyle = idx === shells.length - 1 ? '#e97827' : '#168baf';
        ctx.beginPath();
        ctx.arc(ex, ey, visibleElectrons > 18 ? 2.45 : 3.15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    if (running) {
      rotation += .003;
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
  const substance = substanceExamples[number] || (phase ? element.alt + ' ' + element.symbol : '');
  const examples = studyExamples[number];
  const phaseLabel = phase || 'Бракує даних у таблиці';
  return `
    <div class="element-study">
      <details class="study-note">
        <summary><span>Проста речовина</span><span class="study-phase">${phase || 'Бракує даних'}</span></summary>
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
              <li><strong>${formula}</strong> - ${name}. <span class="study-oxidation">${element.symbol}: ${oxidation}</span></li>`).join('')}
            </ul>
            <p><strong>Де трапляється:</strong> ${examples.occurrence}</p>
          </div>
        </details>` : ''}
    </div>`;
}

function selectElement(element, button) {
  const detail = detailsByNumber.get(element.number) || {};
  const enriched = {
    ...element,
    alt: detail.alt || element.name,
    config: detail.cfg || null,
    shells: detail.shells || [],
    fact: detail.desc || null
  };
  table.querySelectorAll('.element.is-selected').forEach(node => node.classList.remove('is-selected'));
  button.classList.add('is-selected');
  panel.classList.toggle('outside-filter',button.classList.contains('is-dimmed'));

  const altLine = enriched.alt && enriched.alt !== enriched.name
    ? `<span class="detail-alt">Проста речовина: ${enriched.alt.toLowerCase()}</span>`
    : '';
  const config = enriched.config || 'Дані уточнюються';
  const oxidation = oxidationInCompounds(detail);
  const predicted = detail.configurationPredicted;
  const massLabel = element.mass.startsWith('[') ? 'Масове число' : 'Відносна атомна маса';
  const fact = enriched.fact || 'Додаткові відомості про цей елемент уточнюються.';

  panel.classList.remove('expanded');
  panel.innerHTML = `
    <button type="button" data-expand aria-expanded="false">Розгорнути картку</button>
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

    ${predicted ? `<p class="learning-note">${configurationNote(detail)}</p>` : ''}
    <div class="detail-compact-list">
      <ul class="detail-summary-list" role="list">
        <li class="detail-row">
          <span class="detail-row-label"><span class="detail-bullet" aria-hidden="true"></span>Порядковий номер</span>
          <strong>${element.number}</strong>
        </li>
        <li class="detail-row">
          <span class="detail-row-label"><span class="detail-bullet" aria-hidden="true"></span>${element.group ? 'Група / період' : 'Період'}</span>
          <strong>${element.group ? element.group + ' / ' : ''}${element.period}</strong>
        </li>
        <li class="detail-row">
          <span class="detail-row-label"><span class="detail-bullet" aria-hidden="true"></span>Електронний блок</span>
          <strong>${element.block === 'f' ? 'f (умовно)' : element.block}</strong>
        </li>
      </ul>

      <div class="detail-stack">
        <span class="detail-stack-label">Електронна конфігурація${predicted ? ' (прогноз)' : ''}:</span>
        <code class="electron-config">${config}</code>
        ${config.startsWith('[') ? '<details class="config-more"><summary>Повна конфігурація</summary><code class="electron-config">'+fullConfiguration(config)+'</code></details>' : ''}
        ${element.block === 'f' ? '<p class="model-caption">Винесений ряд належить до '+element.period+'-го періоду. У цій схемі весь ряд умовно об’єднано у f-блок.</p>' : ''}
      </div>

      <div class="detail-stack">
        <span class="detail-stack-label">Розподіл за рівнями (e⁻)${predicted ? ' (прогноз)' : ''}:</span>
        <div class="shell-line">${renderShells(enriched.shells)}</div>
      </div>

      <div class="detail-stack">
        <span class="detail-stack-label">Електронегативність за Полінгом</span>
        <strong class="oxidation-value">${electronegativity(detail)}</strong>
      </div>
      <div class="detail-stack oxidation-stack">
        <span class="detail-stack-label">Ступінь окиснення у простій речовині (правило)</span>
        <strong class="oxidation-value">0</strong>
      </div>
      <div class="detail-stack oxidation-stack">
        <span class="detail-stack-label">Ступені окиснення у сполуках (приклади)</span>
        <strong class="oxidation-value">${oxidation}</strong>
      </div>
    </div>

    ${renderStudyNotes(enriched)}

    <div class="fact-box">
      <div class="fact-title"><span>✣</span> Цікавий факт</div>
      <p>${fact}</p>
    </div>

    <div class="atom-model-wrap atom-model-compact">
      <canvas id="atomCanvas" width="250" height="250" aria-label="Динамічна модель електронних оболонок елемента ${element.name}, ${particleCount(element.number)}"></canvas>
      <div class="atom-model-meta">
        <span>Динамічна модель електронних оболонок</span>
        <button id="atomToggle" class="atom-toggle" type="button">Пауза</button>
      </div>
      <p class="model-caption">Помаранчевим позначено зовнішній зайнятий рівень. Кола схематично показують рівні, а не траєкторії електронів. Масштаб умовний.</p>
    </div>
  `;
  panel.scrollTop = 0;
  const expand = panel.querySelector('[data-expand]');
  expand.onclick = () => {
    const wide = panel.classList.toggle('expanded');
    expand.setAttribute('aria-expanded',String(wide));
    expand.textContent = wide ? 'Згорнути картку' : 'Розгорнути картку';
  };
  if (matchMedia('(max-width: 999px)').matches) panel.scrollIntoView({block:'start'});
  const back=document.createElement('button');
  back.className='back-map';
  back.type='button';
  back.textContent='↑ До таблиці';
  back.onclick=()=>{button.focus({preventScroll:true});button.scrollIntoView({block:'center',inline:'nearest'});};
  panel.prepend(back);
  startAtomModel(enriched);
}

function selectElementByNumber(number) {
  const element = elements.find(item => item.number === number);
  const button = table.querySelector(`.element[data-number="${number}"]`);
  if (!element || !button) return;
  selectElement(element, button);
  button.focus({ preventScroll: true });
}

function renderEmptyState() {
  panel.classList.remove('expanded','outside-filter');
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

export function applyFilters({ query='',type='all',group='',period='',block='',family='',phase='' }={}){
  const q=query.trim().toLocaleLowerCase('uk');
  const criteria={
    query:d=>d.name.includes(q)||d.alt.includes(q)||d.symbol===q||d.number===q,
    type:d=>type==='metals'?metalCategories.has(d.category):type==='nonmetals'?nonmetalCategories.has(d.category):d.category==='metalloid',
    group:d=>d.block!=='f'&&d.group===group,
    period:d=>d.period===period,
    block:d=>d.block===block,
    family:d=>d.category===family,
    phase:d=>(phaseAt20(Number(d.number))||'unknown')===phase
  };
  const labels={query:q&&`Пошук «${query.trim()}»`,type:({metals:'Метали',nonmetals:'Неметали',metalloids:'Металоїди'})[type],
    group:group&&`Група ${group}`,period:period&&`Період ${period}`,block:block&&`${block}-блок`,
    family:categoryLabels[family],phase:phase==='unknown'?'Бракує даних':phase};
  const keys=Object.keys(labels).filter(k=>labels[k]);
  const buttons=[...table.querySelectorAll('.element[data-number]')];
  const matches=buttons.filter(button=>{
    const match=keys.every(k=>criteria[k](button.dataset));
    button.classList.toggle('is-match',match&&keys.length>0);
    button.classList.toggle('is-dimmed',!match);
    return match;
  });
  for(const label of table.querySelectorAll('.group-label'))label.classList.toggle('axis-active',label.textContent===group);
  for(const label of table.querySelectorAll('.period-label'))label.classList.toggle('axis-active',label.textContent===period);
  const chips=document.querySelector('#filterChips');
  chips.replaceChildren();
  for(const key of keys){
    const chip=document.createElement('button');
    chip.type='button';
    chip.dataset.remove=key;
    chip.textContent=labels[key]+' ×';
    chip.setAttribute('aria-label','Зняти фільтр «'+labels[key]+'»');
    chips.append(chip);
  }
  const count=matches.length;
  document.querySelector('#matchCount').textContent=`Знайдено ${count} зі ${buttons.length}`;
  let message='';
  if(!count){
    const removable=keys.filter(skip=>buttons.some(b=>keys.every(k=>k===skip||criteria[k](b.dataset))));
    message='Збігів немає. ';
    if(group&&(block==='f'||['actinide','lanthanide'].includes(family)))message+='У цій таблиці винесеним рядам не присвоєно номер групи. Зніміть фільтр групи.';
    else if(group&&keys.includes('type')&&!buttons.some(b=>criteria.group(b.dataset)&&criteria.type(b.dataset)))message+=`У групі ${group} немає елементів типу «${labels.type}» за цією легендою. Змініть групу або тип.`;
    else if(removable.length)message+=`Щоб побачити елементи, зніміть одну з умов (${removable.map(k=>labels[k]).join(' або ')}).`;
    else message+='Жоден елемент не відповідає всім умовам. Зніміть кілька фільтрів або скиньте все.';
  }else if(keys.length){
    message=count<=10?'Збіги за всіма умовами · '+matches.map(b=>bySymbol(b)).join(', '):'Підсвічено елементи, що відповідають усім умовам.';
    if(group==='6'&&type==='metals'&&count===4)message+=' · Усі чотири елементи групи 6 є металами d-блоку.';
  }
  const info=document.querySelector('#filterInfo');
  info.textContent=message;
  info.classList.toggle('no-results',!count);
  legend.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.family===family)));
  panel.classList.toggle('outside-filter',!!table.querySelector('.is-selected.is-dimmed'));
  syncSeries();
  return keys.length?matches[0]:null;
  function bySymbol(b){return detailsByNumber.get(Number(b.dataset.number)).s;}
}

renderLegend();
renderTable();
const syncSeries = bindSeries(table);
renderEmptyState();
