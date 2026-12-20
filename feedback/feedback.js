(() => {
  const write = document.getElementById('writeEmail');
  const reveal = document.getElementById('revealEmail');
  const panel = document.getElementById('addressPanel');
  const copy = document.getElementById('copyEmail');
  const email = document.getElementById('feedbackEmail');
  const status = document.getElementById('copyStatus');
  // Build the address only on request; it is not present in HTML or initial DOM.
  const address = () => ['teacher', 'pm', '01'].join('.') + String.fromCharCode(64) + ['agrokoledg','poltava','ua'].join('.');
  reveal.addEventListener('click', () => {
    const show = panel.hidden;
    panel.hidden = !show;
    email.textContent = show ? address() : '';
    reveal.setAttribute('aria-expanded', String(show));
    reveal.textContent = show ? 'Приховати адресу' : 'Показати адресу';
    status.textContent = '';
  });
  write.addEventListener('click', () => {
    const subject = 'Відгук щодо Chemistry Learning Hub';
    const body = 'Розділ або посилання на сторінку:\n\nІдея / відгук / побажання:\n\n';
    location.href = 'mailto:' + address() + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address());
      status.textContent = 'Адресу скопійовано.';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(email);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Адресу виділено. Скопіюйте її вручну.';
    }
  });
})();
