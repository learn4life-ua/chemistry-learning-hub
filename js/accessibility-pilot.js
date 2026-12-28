/* Chemistry Learning Hub accessibility panel, no external services. */
(() => {
  'use strict';
  if (document.querySelector('.chl-a11y-trigger') || !('HTMLDialogElement' in window) || typeof HTMLDialogElement.prototype.show !== 'function') return;
  const root = document.documentElement;
  const key = 'learn4life-chemistry-a11y-v1';
  const scales = [75,90,100,120,140,160,180,200];
  const defaults = {scale:100, contrast:false, links:false, spacing:false, motion:false};
  const toggles = [
    ['contrast','Підвищений контраст'],
    ['links','Підкреслення посилань'],
    ['spacing','Інтервали тексту'],
    ['motion','Менше руху інтерфейсу']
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
  trigger.title='Налаштування доступності';
  trigger.setAttribute('aria-haspopup','dialog'); trigger.setAttribute('aria-controls','chl-a11y-panel');
  trigger.setAttribute('aria-expanded','false');
  trigger.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="6.5" r="1.3" fill="currentColor" stroke="none"/><path d="M6.8 9.6l5.2 1.7 5.2-1.7M12 11.5v3.1M12 14.6l-3 4.1m3-4.1 3 4.1"/></svg>';
  const dialog = document.createElement('dialog');
  dialog.id = 'chl-a11y-panel'; dialog.className = 'chl-a11y-dialog';
  dialog.setAttribute('aria-labelledby','chl-a11y-title'); dialog.setAttribute('aria-describedby','chl-a11y-desc');
  dialog.setAttribute('aria-modal','false');
  dialog.innerHTML = '<div class="chl-a11y-heading"><h2 id="chl-a11y-title">Доступність</h2><button type="button" class="chl-a11y-close" aria-label="Закрити налаштування доступності" autofocus>×</button></div><p id="chl-a11y-desc" class="chl-a11y-description">Налаштуйте зручний вигляд.</p><div class="chl-a11y-scale"><strong id="chl-a11y-scale-label">Розмір тексту</strong><div class="chl-a11y-scale-controls" role="group" aria-labelledby="chl-a11y-scale-label"><button type="button" class="chl-a11y-smaller" aria-label="Зменшити розмір тексту">−</button><output aria-live="polite" aria-atomic="true" class="chl-a11y-value">100%</output><button type="button" class="chl-a11y-bigger" aria-label="Збільшити розмір тексту">+</button></div></div><div class="chl-a11y-options"></div><button type="button" class="chl-a11y-reset">Скинути налаштування</button><p class="chl-a11y-privacy"></p><span class="chl-a11y-status" role="status"></span>';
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
      root.style.removeProperty('--chl-a11y-factor');
    } else {
      root.setAttribute('data-chl-a11y-scale',String(state.scale));
      root.style.setProperty('--chl-a11y-scale',state.scale+'%');
      root.style.setProperty('--chl-a11y-factor',String(state.scale/100));
    }
    if (state.scale > 100) root.setAttribute('data-chl-a11y-enlarged','true');
    else root.removeAttribute('data-chl-a11y-enlarged');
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
    syncDock();
    privacy.textContent=persistent?'Налаштування лише в цьому браузері. Дані не передаються.':'Збереження в браузері недоступне. Налаштування діють на цій сторінці.';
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
  let restoreFocus = true;
  let dockCheckPending=false;
  let footerShift=0;
  function syncDock() {
    if(dockCheckPending) return;
    dockCheckPending=true;
    requestAnimationFrame(()=>{
      dockCheckPending=false;
      const arrow=document.querySelector('.hub-footer-up');
      const t=trigger.getBoundingClientRect();
      let shift=0, panelBottom=76;
      if(arrow && t.width>0){
        const r=arrow.getBoundingClientRect();
        const top=r.top-footerShift, bottom=r.bottom-footerShift;
        if(r.width>0 && top<innerHeight && bottom>0 && r.left<t.right && r.right>t.left){
          // Shift only during the short scroll interval in which the normal footer
          // arrow would otherwise cross the persistent accessibility button.
          shift=Math.min(0,t.top-12-bottom);
          panelBottom=Math.max(panelBottom,Math.ceil(innerHeight-(top+shift)+12));
        }
      }
      if(shift!==footerShift){footerShift=shift;root.style.setProperty('--chl-a11y-footer-shift',shift+'px');}
      const panelValue=panelBottom+'px';
      if(root.style.getPropertyValue('--chl-a11y-panel-bottom')!==panelValue) root.style.setProperty('--chl-a11y-panel-bottom',panelValue);
    });
  }
  function measurePanel() {
    if(dialog.open) root.style.setProperty('--chl-a11y-panel-height', Math.ceil(dialog.getBoundingClientRect().height)+'px');
  }
  const closePanel=(restore=true)=>{
    if(!dialog.open) return;
    restoreFocus=restore;
    dialog.close();
  };
  trigger.addEventListener('click',()=>{
    if (dialog.open) return closePanel(true);
    restoreFocus=true;
    dialog.show(); root.classList.add('chl-a11y-open');
    trigger.setAttribute('aria-expanded','true');
    dialog.querySelector('.chl-a11y-close').focus({preventScroll:true});
    measurePanel(); syncDock();
  });
  dialog.querySelector('.chl-a11y-close').addEventListener('click',()=>closePanel(true));
  dialog.addEventListener('close',()=>{
    root.classList.remove('chl-a11y-open');
    root.style.removeProperty('--chl-a11y-panel-height');
    trigger.setAttribute('aria-expanded','false');
    if(restoreFocus) trigger.focus({preventScroll:true});
  });
  // Non-modal: page controls and scrolling stay usable. Do not obscure a
  // focused control outside the panel, nor steal its focus on auto-collapse.
  let checkPending=false;
  function checkFocusedControl() {
    if(!dialog.open || checkPending) return;
    checkPending=true;
    requestAnimationFrame(()=>{
      checkPending=false;
      if(!dialog.open) return;
      const active=document.activeElement;
      if(!active || active===document.body || active===trigger || dialog.contains(active)) return;
      const a=active.getBoundingClientRect(), b=dialog.getBoundingClientRect();
      if(a.width>0 && a.height>0 && a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top) closePanel(false);
    });
  }
  document.addEventListener('focusin',checkFocusedControl);
  window.addEventListener('scroll',()=>{syncDock();checkFocusedControl();},{passive:true});
  window.addEventListener('resize',()=>{syncDock();measurePanel();checkFocusedControl();},{passive:true});
  if('ResizeObserver' in window) new ResizeObserver(measurePanel).observe(dialog);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && dialog.open && (dialog.contains(document.activeElement) || document.activeElement===trigger || !document.querySelector('dialog[open]:not(#chl-a11y-panel)'))){
      event.preventDefault(); closePanel(dialog.contains(document.activeElement)||document.activeElement===trigger);
    }
  });
  window.addEventListener('storage',event=>{
    if(event.key===key || event.key===null){state=parse(event.newValue);update();}
  });
  const skip=document.querySelector('.presentation-skip, .skip-link');
  if (skip && skip.parentElement===document.body) skip.after(trigger,dialog); else document.body.prepend(trigger,dialog);
  root.classList.add('chl-a11y-ready');
  update();
})();