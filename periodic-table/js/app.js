import { applyFilters, clearSelection } from './table.js?v=20261226e';
import { initExplore } from './explore.js?v=20261226e';
import { initTrainer } from './trainer.js?v=20261226j';

const modeButtons = [...document.querySelectorAll('.mode-button')];
const viewPanels = [...document.querySelectorAll('[data-view-panel]')];
const searchInput = document.querySelector('#elementSearch');
const clearButton = document.querySelector('#clearSelection');
const typeButtons = [...document.querySelectorAll('.filter-button[data-kind="type"]')];
const groupFilter = document.querySelector('#groupFilter');
const periodFilter = document.querySelector('#periodFilter');
const blockFilter = document.querySelector('#blockFilter');

for (let group = 1; group <= 18; group += 1) {
  const option = document.createElement('option');
  option.value = String(group);
  option.textContent = `${group} група`;
  groupFilter?.append(option);
}

const state = {
  query: '',
  type: 'all',
  group: '',
  period: '',
  block: '', family: '', phase: ''
};

function syncTypeButtons() {
  typeButtons.forEach(button => {
    const active = button.dataset.value === state.type;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function resetControls() {
  if (searchInput) searchInput.value = '';
  if (groupFilter) groupFilter.value = '';
  if (periodFilter) periodFilter.value = '';
  if (blockFilter) blockFilter.value = '';
  syncTypeButtons();
}

function refreshFilters() {
  applyFilters(state);
}

function openView(view) {
  if (document.fullscreenElement && view !== 'table') document.exitFullscreen();
  if (!viewPanels.some(panel => panel.dataset.viewPanel === view)) return;
  modeButtons.forEach(item => item.classList.toggle('is-active', item.dataset.view === view));
  modeButtons.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.view === view)));
  viewPanels.forEach(panel => panel.classList.toggle('is-hidden', panel.dataset.viewPanel !== view));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

modeButtons.forEach(button => {
  button.addEventListener('click', () => openView(button.dataset.view));
});

document.querySelectorAll('[data-open-view]').forEach(button => {
  button.addEventListener('click', () => openView(button.dataset.openView));
});

searchInput?.addEventListener('input', event => {
  state.query = event.target.value;
  refreshFilters();
});

typeButtons.forEach(button => {
  button.addEventListener('click', () => {
    state.family = '';
    state.type = button.dataset.value;
    syncTypeButtons();
    refreshFilters();
  });
});

groupFilter?.addEventListener('change', event => {
  state.group = event.target.value;
  refreshFilters();
});

periodFilter?.addEventListener('change', event => {
  state.period = event.target.value;
  refreshFilters();
});

blockFilter?.addEventListener('change', event => {
  state.block = event.target.value;
  refreshFilters();
});

clearButton?.addEventListener('click', () => {
  state.family = state.phase = '';
  phaseSelector.value = '';
  state.query = '';
  state.type = 'all';
  state.group = '';
  state.period = '';
  state.block = '';
  resetControls();
  clearSelection();
  refreshFilters();
});

const phaseSelector = document.querySelector('#phaseFilter');
phaseSelector.onchange = () => { state.phase = phaseSelector.value; refreshFilters(); };
document.querySelector('#legend').onclick = event => {
  const choice = event.target.closest('[data-family]');
  if (!choice) return;
  state.family = state.family === choice.dataset.family ? '' : choice.dataset.family;
  state.type = 'all';
  syncTypeButtons();
  refreshFilters();
  document.querySelector('#tableTools').scrollIntoView({block:'start'});
};
const shell = document.querySelector('[data-view-panel="table"]');
document.querySelector('#zoomTable').onchange = e => { shell.dataset.zoom = e.target.value; };
const screenButton = document.querySelector('#fullTable');
if (!shell.requestFullscreen) screenButton.hidden = true;
screenButton.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await shell.requestFullscreen();
  } catch { screenButton.hidden = true; }
};
document.addEventListener('fullscreenchange',()=>screenButton.textContent = document.fullscreenElement ? 'Вийти з повного екрана' : 'На весь екран');
document.querySelectorAll('.guide-nav a').forEach(a => a.onclick = () => { document.querySelector(a.hash).open = true; });
resetControls();
refreshFilters();
modeButtons.forEach(item => item.setAttribute('aria-pressed', String(item.classList.contains('is-active'))));
initExplore();
initTrainer();
