(() => {
  const tablist = document.getElementById('nmt-tabs');
  if (!tablist) return;
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const preview = document.getElementById('nmt-reference-preview');
  const image = preview.querySelector('img');
  const buttons = [...panels[1].querySelectorAll('[data-reference-image]')];
  let active = 0;
  let testScroll = null;
  const header = document.querySelector('.site-header');
  function setStickyOffset() {
    const mode = header ? getComputedStyle(header).position : '';
    const offset = mode === 'sticky' || mode === 'fixed' ? header.getBoundingClientRect().height : 0;
    tablist.style.setProperty('--nmt-header-offset', offset + 'px');
  }
  setStickyOffset();
  window.addEventListener('resize', setStickyOffset);
  if (header && typeof ResizeObserver === 'function') new ResizeObserver(setStickyOffset).observe(header);

  function showReference(button) {
    if (button.getAttribute('aria-pressed') === 'true') return;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    image.alt = button.textContent.trim() + ' (таблиця УЦОЯО)';
    image.src = button.dataset.referenceImage;
    preview.scrollLeft = 0;
  }

  function select(index, focus = false) {
    if (active !== index) {
      const naturalTop = window.scrollY + tablist.previousElementSibling.getBoundingClientRect().bottom;
      if (active === 0) testScroll = window.scrollY;
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
        panels[i].hidden = i !== index;
      });
      active = index;
      if (index === 0 && testScroll !== null) {
        const top = testScroll;
        requestAnimationFrame(() => {
          if (active === 0) window.scrollTo({top, behavior: 'instant'});
        });
      }
      if (index === 1) {
        if (testScroll > naturalTop) window.scrollTo({top: Math.max(0, naturalTop), behavior: 'instant'});
        if (!image.getAttribute('src')) showReference(buttons[0]);
      }
    }
    if (focus) tabs[index].focus({preventScroll: true});
  }

  panels[0].setAttribute('role', 'tabpanel');
  panels[0].setAttribute('aria-labelledby', tabs[0].id);
  panels[0].tabIndex = 0;
  tablist.hidden = false;
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      select(next, true);
    });
  });
  buttons.forEach(button => button.addEventListener('click', () => showReference(button)));
})();
