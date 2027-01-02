import { applyFilters, clearSelection } from './table.js?v=20261227a';
import { initExplore } from './explore.js?v=20261227a';
import { initTrainer } from './trainer.js?v=20261227a';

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
    const active = !state.family && button.dataset.value === state.type;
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
  const target=applyFilters(state);
  layout();
  if(target)centerCell(target);
  else if(!map.querySelector('.is-dimmed'))viewport.scrollLeft=0;
  updatePan();
}

function openView(view) {
  if(view!=='guide' && /^#(guide-|gd-index)/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);
  if (view !== 'table' && isWide()) closeWide();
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
  document.querySelector('#filterHelp').open=false;
  setZoom('fit');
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
const zoom=document.querySelector('#zoomTable');
const map=document.querySelector('#periodicTable');
const viewport=map.parentElement;
const nav=document.querySelector('#mapPan');
const slider=document.querySelector('#panRange');
const left=document.querySelector('#panLeft');
const right=document.querySelector('#panRight');
const fit=document.querySelector('#fitTable');
function updatePan(){
  const max=Math.max(0,viewport.scrollWidth-viewport.clientWidth);
  nav.hidden=max<2&&zoom.value==='fit';
  slider.max=String(max);
  slider.value=String(viewport.scrollLeft);
  slider.disabled=max<2;
  left.disabled=viewport.scrollLeft<1;
  right.disabled=viewport.scrollLeft>=max-1;
  fit.hidden=zoom.value==='fit';
}
function centerCell(target){
  if(!target||!viewport.clientWidth)return;
  const cell=target.getBoundingClientRect(),area=viewport.getBoundingClientRect();
  viewport.scrollLeft+=cell.left-area.left+(cell.width-viewport.clientWidth)/2;
}
function layout(){
  if(!shell.clientWidth)return;
  shell.style.setProperty('--tools-height',(document.querySelector('#tableTools').offsetHeight+10)+'px');
  const header=document.querySelector('.site-header');
  const sticky=!isWide()&&getComputedStyle(header).position==='sticky';
  shell.style.setProperty('--bar-top',(sticky?Math.ceil(header.getBoundingClientRect().height)+8:8)+'px');
  updatePan();
  if(isWide()&&zoom.value==='fit'){
    const space=shell.clientHeight-(viewport.getBoundingClientRect().top-shell.getBoundingClientRect().top+shell.scrollTop)-92;
    const h=Math.max(34,Math.min(96,Math.floor(space/9)));
    map.style.setProperty('--h',h+'px');
    shell.classList.toggle('compact-map',h<54);
  }else{
    map.style.removeProperty('--h');
    shell.classList.remove('compact-map');
  }
  updatePan();
}
function setZoom(value){
  zoom.value=value;
  shell.dataset.zoom=value;
  layout();
  viewport.scrollLeft=0;
  if(value!=='fit')centerCell(map.querySelector('.is-selected:not(.is-dimmed)')||map.querySelector('.is-match'));
  updatePan();
}
zoom.onchange=()=>setZoom(zoom.value);
fit.onclick=()=>setZoom('fit');
left.onclick=()=>viewport.scrollBy({left:-viewport.clientWidth*.75});
right.onclick=()=>viewport.scrollBy({left:viewport.clientWidth*.75});
slider.oninput=()=>{viewport.scrollLeft=Number(slider.value);};
viewport.addEventListener('scroll',updatePan,{passive:true});
const resize=new ResizeObserver(layout);
for(const node of [shell,viewport,document.querySelector('.site-header'),document.querySelector('#tableStatus'),document.querySelector('#tableTools')])resize.observe(node);
window.addEventListener('resize',layout);
document.addEventListener('fullscreenchange',()=>{
  shell.scrollTop=0;
  requestAnimationFrame(()=>{layout();centerCell(map.querySelector('.is-match'));});
});
document.querySelector('#filterChips').onclick=event=>{
  const key=event.target.closest('[data-remove]')?.dataset.remove;
  if(!key)return;
  state[key]=key==='type'?'all':'';
  searchInput.value=state.query;
  groupFilter.value=state.group;
  periodFilter.value=state.period;
  blockFilter.value=state.block;
  phaseSelector.value=state.phase;
  syncTypeButtons();
  refreshFilters();
};
const screenButton = document.querySelector('#fullTable');
function isWide(){
  return document.fullscreenElement===shell || shell.classList.contains('window-wide');
}
function syncScreen(){
  const active=isWide();
  screenButton.textContent=active?'Вийти з повного екрана':'На весь екран';
  screenButton.setAttribute('aria-pressed',String(active));
  shell.scrollTop=0;
  if(active)setZoom('fit');
  layout();
}
function closeWide(){
  if(document.fullscreenElement===shell)return document.exitFullscreen();
  shell.classList.remove('window-wide');
  document.documentElement.classList.remove('table-open');
  document.querySelector('.site-header').inert=false;
  syncScreen();
  screenButton.focus({preventScroll:true});
}
screenButton.onclick = async () => {
  if(isWide())return closeWide();
  if(shell.requestFullscreen && document.fullscreenEnabled){
    try { await shell.requestFullscreen(); return; } catch { /* Use the tab when native fullscreen is unavailable. */ }
  }
  document.documentElement.classList.add('table-open');
  document.querySelector('.site-header').inert=true;
  shell.classList.add('window-wide');
  syncScreen();
};
document.addEventListener('fullscreenchange',syncScreen);
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && shell.classList.contains('window-wide'))closeWide();
});

resetControls();
refreshFilters();
modeButtons.forEach(item => item.setAttribute('aria-pressed', String(item.classList.contains('is-active'))));
initExplore();
initTrainer();

function setupGuide(){
 const index=document.getElementById('gd-index'),mobile=matchMedia('(max-width:620px)'),guide=document.querySelector('[data-view-panel="guide"]');
 index.open=!mobile.matches;
 mobile.addEventListener('change',()=>index.open=!mobile.matches);
 function reveal(){
   const target=document.getElementById(location.hash.slice(1));
   if(!target||!guide.contains(target)||!target.matches('.guide-card,#gd-index'))return;
   if(guide.classList.contains('is-hidden'))openView('guide');
   if(target!==index&&mobile.matches)index.open=false;
   target.open=true;
   requestAnimationFrame(()=>{
     target.querySelector('summary').focus({preventScroll:true});
     target.scrollIntoView({block:'start',behavior:'instant'});
   });
 }
 guide.querySelectorAll('a[href^="#"]').forEach(link=>link.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();
   if(location.hash!==link.hash)history.pushState(null,'',link.hash);
   reveal();
 });
 guide.querySelectorAll('.guide-card').forEach(card=>{
   card.querySelector('summary').addEventListener('click',()=>{
     history.replaceState(null,'',card.open?location.pathname+location.search:'#'+card.id);
   });
   const btn=card.querySelector('.gd-check button'),answer=document.getElementById(btn.getAttribute('aria-controls'));
   function show(on){
     answer.hidden=!on;
     btn.setAttribute('aria-expanded',String(on));
     btn.textContent=on?'Сховати відповідь':'Показати відповідь';
   }
   btn.onclick=()=>show(answer.hidden);
   card.ontoggle=()=>{if(!card.open)show(false);};
 });
 window.addEventListener('hashchange',reveal);
 reveal();
}
setupGuide();


// Точний перехід із глобального пошуку за порядковим номером елемента.
const linkedNumber = new URLSearchParams(location.search).get('element');
if (linkedNumber && /^\d{1,3}$/.test(linkedNumber) && Number(linkedNumber) >= 1 && Number(linkedNumber) <= 118 && !location.hash) {
  const linkedElement = map.querySelector('.element[data-number="' + Number(linkedNumber) + '"]');
  if (linkedElement && searchInput) {
    state.query = String(Number(linkedNumber));
    searchInput.value = state.query;
    refreshFilters();
    linkedElement.click();
  }
}
