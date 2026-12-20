(() => {
 const button = document.getElementById('copyEmail');
 const email = document.getElementById('feedbackEmail');
 const status = document.getElementById('copyStatus');
 button.addEventListener('click', async () => {
   try {
     await navigator.clipboard.writeText(email.textContent.trim());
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
