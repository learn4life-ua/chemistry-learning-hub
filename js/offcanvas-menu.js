(() => {
  const script = document.currentScript;
  const root = new URL('../', script.src);
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = new URL('css/offcanvas-menu.css?v=20270102-search', root).href;
  document.head.append(stylesheet);
  const header = document.querySelector('.header-inner, .section-header-inner, .site-header .shell');
  const footerIdentity = document.querySelector('.hub-footer-identity');
  const feedbackUrl = new URL('feedback/', root);
  if (footerIdentity && ![...footerIdentity.querySelectorAll('a')].some(a => a.href.replace(/index\.html$/, '') === feedbackUrl.href)) {
    const link = document.createElement('a');
    link.href = feedbackUrl.href;
    link.textContent = 'Зворотний зв’язок';
    footerIdentity.append(link);
  }
  if (!header || document.getElementById('hubMenu')) return;
  const sections = [
    ['Почніть тут', [
      ['Головна', './', '⌂', '#7653ff'],
      ['Пошук матеріалів', 'search/', '⌕', '#7653ff'],
      ['Карта тем і вмінь', 'topic-map/', '≡', '#7653ff']
    ]],
    ['Практика й досліди', [
      ['Віртуальна лабораторія', 'virtual-lab/', '⚗', '#168d83'],
      ['Розчинність і йонні реакції', 'ionic-reactions/', '⇄', '#637f23'],
      ['Хімічні розрахунки', 'calculations/', 'Σ', '#3674cc'],
      ['Від формули до життя', 'formula-to-life/', '⚛', '#7653ff']
    ]],
    ['Тренування та квести', [
      ['Тренажери', 'trainers/', '◆', '#a5398e'],
      ['Хімічні головоломки', 'puzzles/', '◇', '#168d83'],
      ['Хімічні квести', 'https://learn4life-ua.github.io/chemistry-quest/', '◎', '#7653ff']
    ]],
    ['Довідка', [
      ['Періодична система', 'periodic-table/', '▦', '#3674cc'],
      ['Корисні ресурси', 'resources/', '▤', '#9a6422'],
      ['Академічна доброчесність', 'academic-integrity/', '✓', '#7653ff'],
      ['Зворотний зв’язок', 'feedback/', '✉', '#7653ff']
    ]]
  ];
  const pagePath = path => path.replace(/\/index\.html?$/, '/').replace(/\/+$/, '');
  const currentPath = pagePath(location.pathname);
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'hub-menu-trigger';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', 'hubMenu');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.innerHTML = '<span aria-hidden="true">☰</span><span>Меню</span>';
  const actions = header.querySelector('[class$="header-actions"], .header-actions');
  if (actions) actions.prepend(trigger);
  else {
    const controls = document.createElement('div');
    controls.className = 'header-actions';
    const theme = header.querySelector('.theme-toggle');
    header.append(controls);
    controls.append(trigger);
    if (theme) controls.append(theme);
  }
  const searchLink = document.createElement('a');
  searchLink.href = new URL('search/', root).href;
  searchLink.className = 'hub-search-trigger';
  searchLink.setAttribute('aria-label', 'Пошук матеріалів');
  searchLink.title = 'Пошук матеріалів';
  searchLink.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg>';
  if (currentPath === pagePath(new URL(searchLink.href).pathname)) searchLink.setAttribute('aria-current', 'page');
  trigger.parentElement.insertBefore(searchLink, trigger);
  // Глибокі посилання пошуку відкривають саме потрібний приклад.
  function revealCaseAnchor() {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (_) { return; }
    if (!id) return;
    const target = document.getElementById(id);
    const detail = target?.closest('details');
    if (!detail || !detail.matches('[class*="-case-accordion"],.guide-lesson')) return;
    detail.open = true;
    requestAnimationFrame(() => target.scrollIntoView({block:'start',behavior:'auto'}));
  }
  window.addEventListener('hashchange', revealCaseAnchor);
  revealCaseAnchor();
  const dialog = document.createElement('dialog');
  dialog.id = 'hubMenu';
  dialog.className = 'hub-menu-dialog';
  dialog.setAttribute('aria-labelledby', 'hubMenuTitle');
  dialog.innerHTML = '<div class="hub-menu-heading"><h2 id="hubMenuTitle">Меню</h2><button type="button" class="hub-menu-close" aria-label="Закрити меню" autofocus>×</button></div><nav class="hub-menu-links" aria-label="Розділи Chemistry Learning Hub"></nav>';
  const nav = dialog.querySelector('nav');
  for (const [groupIndex, [groupTitle, items]] of sections.entries()) {
    const group = document.createElement('section');
    group.className = 'hub-menu-group';
    const heading = document.createElement('h3');
    heading.className = 'hub-menu-group-title';
    heading.id = `hubMenuGroup-${groupIndex}`;
    heading.textContent = groupTitle;
    group.setAttribute('aria-labelledby', heading.id);
    group.append(heading);
    for (const [title, path, icon, color] of items) {
      const link = document.createElement('a');
      const url = new URL(path, root);
      const linkPath = pagePath(url.pathname);
      link.href = url.href;
      link.className = 'hub-menu-link';
      link.style.setProperty('--menu-accent', color);
      const mark = document.createElement('span');
      mark.className = 'hub-menu-icon';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = icon;
      const label = document.createElement('span');
      label.textContent = title;
      link.append(mark, label);
      if (location.origin === url.origin && (currentPath === linkPath || (path !== './' && currentPath.startsWith(linkPath + '/')))) {
        link.setAttribute('aria-current', 'page');
      }
      group.append(link);
    }
    nav.append(group);
  }
  document.body.append(dialog);
  const close = () => dialog.close();
  trigger.addEventListener('click', () => {
    dialog.showModal();
    trigger.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('hub-menu-open');
  });
  dialog.querySelector('button').addEventListener('click', close);
  dialog.addEventListener('click', (event) => {
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close();
    if (event.target.closest('a')) close();
  });
  dialog.addEventListener('close', () => {
    trigger.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('hub-menu-open');
    trigger.focus();
  });
})();

