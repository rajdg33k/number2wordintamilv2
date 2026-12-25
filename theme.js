// Loaded in <head> so the saved theme applies before the page is drawn.
const Theme = (() => {
  'use strict';
  const root = document.documentElement;
  const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch { /* storage blocked */ } };

  // Black or white text, whichever contrasts more with the chosen colour.
  function textOn(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000' : '#fff';
  }

  function setColor(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
    root.style.setProperty('--accent', hex);
    root.style.setProperty('--on-accent', textOn(hex));
    save('n2t-color', hex);
  }

  function setMode(mode) {
    root.dataset.mode = mode;
  }

  const prefersDark = matchMedia('(prefers-color-scheme: dark)');
  const savedMode = read('n2t-mode');
  setMode(savedMode || (prefersDark.matches ? 'dark' : 'light'));
  prefersDark.addEventListener('change', (e) => {
    if (!read('n2t-mode')) setMode(e.matches ? 'dark' : 'light');
  });
  const color = read('n2t-color') || '#b4432f';
  setColor(color);

  return {
    setColor,
    color: () => root.style.getPropertyValue('--accent'),
    mode: () => root.dataset.mode,
    toggleMode() {
      const next = root.dataset.mode === 'dark' ? 'light' : 'dark';
      setMode(next);
      save('n2t-mode', next);
    }
  };
})();
