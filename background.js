// Decorative backdrop of Tamil letters, Tamil numerals and digits.
(() => {
  'use strict';
  const GROUPS = [
    'அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ ஃ க ங ச ஞ ட ண த ந ப ம ய ர ல வ ழ ள ற ன'.split(' '),
    '௧ ௨ ௩ ௪ ௫ ௬ ௭ ௮ ௯ ௰ ௱ ௲'.split(' '),
    '0 1 2 3 4 5 6 7 8 9'.split(' ')
  ];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const between = (min, max) => min + Math.random() * (max - min);

  const layer = document.getElementById('backdrop');
  const glyphs = document.createDocumentFragment();
  // Enough cells to cover a large screen; the overflow is clipped.
  for (let i = 0; i < 420; i++) {
    const span = document.createElement('span');
    span.textContent = pick(GROUPS[i % GROUPS.length]);
    span.style.cssText = `--x:${between(-18, 18)}px; --y:${between(-18, 18)}px;
      --r:${between(-25, 25)}deg; --size:${between(1.1, 2.6)}rem;
      --o:${between(0.45, 1)}; --delay:${between(-12, 0)}s`;
    glyphs.append(span);
  }
  layer.append(glyphs);
})();
