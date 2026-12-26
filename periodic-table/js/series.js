// Series navigation is independent of element selection and learning filters.
export function bindSeries(table) {
  const notice = document.createElement('div');
  notice.className = 'series-notice';
  notice.setAttribute('role','status');
  table.parentElement.after(notice);
  const rows = ['lanthanide','actinide'].map((key,i) => {
    const name = i ? 'Актиноїди' : 'Лантаноїди';
    const first = i ? 89 : 57;
    const label = name + '. ' + (i+6) + '-й період';
    const button = table.querySelector('[data-series-category="'+key+'"],[data-explore-series="'+first+'"]');
    const cells = [...table.querySelectorAll('.cat-'+key)];
    button.classList.add('row-switch', 'row-'+key);
    button.title = label + '. Виділити весь ряд';
    button.setAttribute('aria-label', label + ', номери ' + first + '–' + (first+14) + '. Виділити ряд');
    button.setAttribute('aria-pressed','false');
    button.addEventListener('click', () => {
      const enabled = button.getAttribute('aria-pressed') !== 'true';
      clear();
      if (!enabled) return;
      button.setAttribute('aria-pressed','true');
      button.title = label + '. Зняти виділення ряду';
      cells.forEach(cell => cell.classList.add('row-mark'));
      notice.textContent = label + '. Обведено всі 15 елементів. Повторне натискання на стрілку зніме обведення.';
      cells[0].focus({preventScroll:true});
      cells[0].scrollIntoView({block:'nearest',inline:'nearest'});
    });
    return {button, cells, label};
  });
  function clear() {
    notice.textContent = '';
    for (const {button,cells,label} of rows) {
      button.setAttribute('aria-pressed','false');
      button.title = label + '. Виділити весь ряд';
      cells.forEach(cell => cell.classList.remove('row-mark'));
    }
  }
  return () => {
    clear();
    for (const {button,cells} of rows) {
      const active = cells.some(c => c.matches('.is-match,.is-highlighted'));
      const muted = cells.every(c => c.matches('.is-dimmed,.is-muted'));
      button.classList.toggle('row-muted',muted);
      button.classList.toggle('row-match',active);
    }
  };
}
