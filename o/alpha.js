/* Alerta · прозрачность фона виджетов.
   Берёт уже посчитанный браузером фон элемента и уменьшает у его цветов альфу.
   Рамки (слои с background-clip: border-box) и цветные свечения не трогаем, текст тоже. */
(function () {
  const RE = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)|color\(srgb\s+([-\d.e+]+)\s+([-\d.e+]+)\s+([-\d.e+]+)(?:\s*\/\s*([\d.]+%?))?\s*\)/g;
  const al = s => s == null ? 1 : String(s).endsWith('%') ? parseFloat(s) / 100 : parseFloat(s);
  const r3 = x => Math.round(x * 1000) / 1000;
  function mul(str, k, onlyDark) {
    return str.replace(RE, (m, r, g, b, a, sr, sg, sb, sa) => {
      if (r !== undefined) {
        if (onlyDark && (+r > 70 || +g > 70 || +b > 70)) return m;
        return `rgba(${r}, ${g}, ${b}, ${r3(al(a) * k)})`;
      }
      if (onlyDark && (+sr > .28 || +sg > .28 || +sb > .28)) return m;
      return `color(srgb ${sr} ${sg} ${sb} / ${r3(al(sa) * k)})`;
    });
  }
  function layers(s) {
    const out = []; let d = 0, cur = '';
    for (const ch of String(s)) {
      if (ch === '(') d++;
      if (ch === ')') d--;
      if (ch === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
    }
    out.push(cur.trim());
    return out;
  }
  /* els — элементы с фоном, k — непрозрачность 0…1, opts.shadow — гасить ли тёмные тени */
  window.bgAlpha = function (els, k, opts) {
    opts = opts || {};
    const list = Array.from(els || []).filter(Boolean);
    list.forEach(el => { el.style.removeProperty('background-color'); el.style.removeProperty('background-image'); if (opts.shadow !== false) el.style.removeProperty('box-shadow'); });
    k = Number(k);
    if (!(k >= 0) || k >= 0.999) return;
    list.forEach(el => {
      const cs = getComputedStyle(el);
      const bc = cs.backgroundColor;
      if (bc && bc !== 'rgba(0, 0, 0, 0)' && bc !== 'transparent') el.style.setProperty('background-color', mul(bc, k), 'important');
      const bi = cs.backgroundImage;
      if (bi && bi !== 'none') {
        const clips = layers(cs.backgroundClip);
        const L = layers(bi).map((l, i) => clips.length > 1 && clips[i % clips.length] === 'border-box' ? l : mul(l, k));
        el.style.setProperty('background-image', L.join(', '), 'important');
      }
      if (opts.shadow !== false) {
        const sh = cs.boxShadow;
        if (sh && sh !== 'none') el.style.setProperty('box-shadow', mul(sh, k, true), 'important');
      }
    });
  };
})();
