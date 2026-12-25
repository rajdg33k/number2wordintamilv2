(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const FIELDS = ['tamil', 'english', 'tamilNumerals', 'grouped'];
  const input = $('number');
  const traditional = $('traditional');

  function update() {
    const value = input.value.trim();
    let result = null;
    let message = '';
    let isError = false;

    if (value) {
      try {
        result = TamilNumbers.convert(value);
        if (traditional.checked) {
          if (result.digits.length <= TamilNumbers.MAX_TRADITIONAL_DIGITS) {
            result = TamilNumbers.convert(value, { system: 'traditional' });
          } else {
            message = 'Traditional names stop at 10 digits, so this one uses lakh and crore.';
          }
        }
      } catch (e) {
        message = e.message;
        isError = true;
      }
    }

    $('message').textContent = message;
    $('message').classList.toggle('error', isError);
    input.setAttribute('aria-invalid', isError);
    $('clear').hidden = !input.value;
    $('copyAll').disabled = !result;
    for (const f of FIELDS) $(f).textContent = result ? result[f] : '';
    for (const b of document.querySelectorAll('[data-copy]')) b.disabled = !result;
  }

  async function copy(button, text) {
    const label = button.dataset.label || (button.dataset.label = button.textContent);
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied ✓';
    } catch {
      button.textContent = 'Copy failed';
    }
    setTimeout(() => (button.textContent = label), 1500);
  }

  function showTheme() {
    const dark = Theme.mode() === 'dark';
    $('mode').textContent = dark ? '☀️ Light' : '🌙 Dark';
    $('mode').setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} mode`);
    $('color').value = Theme.color();
    for (const s of document.querySelectorAll('[data-color]')) {
      s.setAttribute('aria-pressed', s.dataset.color === Theme.color().toLowerCase());
    }
  }

  function clear() {
    input.value = '';
    update();
    input.focus();
  }

  input.addEventListener('input', update);
  input.addEventListener('keydown', (e) => { if (e.key === 'Escape') clear(); });
  traditional.addEventListener('change', update);
  $('clear').addEventListener('click', clear);
  $('mode').addEventListener('click', () => { Theme.toggleMode(); showTheme(); });
  $('color').addEventListener('input', (e) => { Theme.setColor(e.target.value); showTheme(); });

  document.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.color) { Theme.setColor(button.dataset.color); showTheme(); }
    if (button.classList.contains('chip')) { input.value = button.textContent; update(); }
    if (button.dataset.copy) copy(button, $(button.dataset.copy).textContent);
    if (button.id === 'copyAll') copy(button, FIELDS.map((f) => $(f).textContent).join('\n'));
  });

  showTheme();
  update();
})();
