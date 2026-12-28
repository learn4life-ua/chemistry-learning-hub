/* Chemistry Learning Hub accessibility panel, no external services. */
(() => {
  'use strict';
  if (document.querySelector('.chl-a11y-trigger') || !('HTMLDialogElement' in window) || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
  const root = document.documentElement;
  const key = 'learn4life-chemistry-a11y-v1';
  const scales = [100,120,140,160,180,200];
  const defaults = {scale:100, contrast:false, links:false, spacing:false, motion:false};
  const toggles = [
    ['contrast','Підвищена контрастність'],
    ['links','Підкреслення посилань'],
    ['spacing','Більші інтервали тексту'],
    ['motion','Зменшення руху інтерфейсу']
  ];
  function parse(raw) {
    try {
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object' || Array.isArray(data)) return {...defaults};
      return {scale:scales.includes(data.scale)?data.scale:100,
        contrast:data.contrast===true,links:data.links===true,spacing:data.spacing===true,motion:data.motion===true};
    } catch { return {...defaults}; }
  }
  let state = {...defaults};
  let persistent = true;
  try { state = parse(localStorage.getItem(key)); } catch { persistent=false; }
  const trigger = document.createElement('button');
  trigger.type = 'button'; trigger.className = 'chl-a11y-trigger'; trigger.setAttribute('aria-label','Налаштування доступності');
  trigger.setAttribute('aria-haspopup','dialog'); trigger.setAttribute('aria-controls','chl-a11y-panel');
  trigger.setAttribute('aria-expanded','false');
  trigger.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="6.5" r="1.3" fill="currentColor" stroke="none"/><path d="M6.8 9.6l5.2 1.7 5.2-1.7M12 11.5v3.1M12 14.6l-3 4.1m3-4.1 3 4.1"/></svg><span class="chl-a11y-label" aria-hidden="true">Доступність</span>';
  const dialog = document.createElement('dialog');
  dialog.id = 'chl-a11y-panel'; dialog.className = 'chl-a11y-dialog';
  dialog.setAttribute('aria-labelledby','chl-a11y-title'); dialog.setAttribute('aria-describedby','chl-a11y-desc');
  dialog.innerHTML = '<div class="chl-a11y-heading"><h2 id="chl-a11y-title">Доступність</h2><button type="button" class="chl-a11y-close" aria-label="Закрити налаштування доступності" autofocus>×</button></div><p id="chl-a11y-desc" class="chl-a11y-description">Налаштуйте відображення під свої потреби.</p><div class="chl-a11y-scale"><strong id="chl-a11y-scale-label">Розмір тексту</strong><div class="chl-a11y-scale-controls" role="group" aria-labelledby="chl-a11y-scale-label"><button type="button" class="chl-a11y-smaller" aria-label="Зменшити розмір тексту">−</button><output aria-live="polite" aria-atomic="true" class="chl-a11y-value">100%</output><button type="button" class="chl-a11y-bigger" aria-label="Збільшити розмір тексту">+</button></div></div><div class="chl-a11y-options"></div><button type="button" class="chl-a11y-reset">Скинути налаштування</button><p class="chl-a11y-privacy"></p><span class="chl-a11y-status" role="status"></span>';
  const options = dialog.querySelector('.chl-a11y-options');
  const buttons = new Map();
  for (const [id,label] of toggles) {
    const button=document.createElement('button'); button.type='button'; button.className='chl-a11y-option';
    const caption=document.createElement('span'); caption.textContent=label;
    const mark=document.createElement('span'); mark.setAttribute('aria-hidden','true');
    button.append(caption,mark); options.append(button); buttons.set(id,button);
    button.addEventListener('click',() => {state[id]=!state[id]; update(true);});
  }
  const smaller=dialog.querySelector('.chl-a11y-smaller');
  const bigger=dialog.querySelector('.chl-a11y-bigger');
  const value=dialog.querySelector('.chl-a11y-value');
  const privacy=dialog.querySelector('.chl-a11y-privacy');
  const status=dialog.querySelector('.chl-a11y-status');
  function update(save=false) {
    if (state.scale===100) {
      root.removeAttribute('data-chl-a11y-scale');
      root.style.removeProperty('--chl-a11y-scale');
    } else {
      root.setAttribute('data-chl-a11y-scale',String(state.scale));
      root.style.setProperty('--chl-a11y-scale',state.scale+'%');
    }
    for (const [id] of toggles) {
      if (state[id]) root.setAttribute('data-chl-a11y-'+id,'true');
      else root.removeAttribute('data-chl-a11y-'+id);
      buttons.get(id).setAttribute('aria-pressed',String(state[id]));
      buttons.get(id).lastElementChild.textContent=state[id]?'Увімкнено':'Вимкнено';
    }
    const scaleLabel=state.scale+'%';
    if(value.textContent!==scaleLabel) value.textContent=scaleLabel;
    smaller.setAttribute('aria-disabled',String(state.scale===scales[0]));
    bigger.setAttribute('aria-disabled',String(state.scale===scales[scales.length-1]));
    if (save) {
      try { localStorage.setItem(key,JSON.stringify(state)); persistent=true; }
      catch { persistent=false; }
    }
    privacy.textContent=persistent?'Налаштування зберігаються лише в цьому браузері. Дані не передаються.':'Збереження в браузері недоступне. Налаштування діють на цій сторінці.';
  }
  function changeScale(by) {
    const current=scales.indexOf(state.scale);
    const next=scales[current+by];
    if(!next) return;
    state.scale=next;update(true);
  }
  smaller.addEventListener('click',()=>changeScale(-1));
  bigger.addEventListener('click',()=>changeScale(1));
  dialog.querySelector('.chl-a11y-reset').addEventListener('click',()=>{
    state={...defaults}; update(true);
    status.textContent='Налаштування доступності скинуто.';
  });
  trigger.addEventListener('click',()=>{
    if (dialog.open) return;
    dialog.showModal(); root.classList.add('chl-a11y-open');
    trigger.setAttribute('aria-expanded','true');
  });
  dialog.querySelector('.chl-a11y-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{
    root.classList.remove('chl-a11y-open');
    trigger.setAttribute('aria-expanded','false'); trigger.focus();
  });
  window.addEventListener('storage',event=>{
    if(event.key===key || event.key===null){state=parse(event.newValue);update();}
  });
  const skip=document.querySelector('.presentation-skip, .skip-link');
  if (skip && skip.parentElement===document.body) skip.after(trigger); else document.body.prepend(trigger);
  document.body.append(dialog);
  root.classList.add('chl-a11y-ready');
  update();
})();