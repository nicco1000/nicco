// Thème de toute l'appli : couleur du fond + couleur principale.
// Choisi dans « Plus › Thème », gardé sur l'appareil, appliqué à toutes les pages.
(function () {
  var BG = {
    nuit:     { n: 'Nuit bleue', bg0: '#0b1020', c1: '#18213b', c2: '#111a30', line: '#26335a', soft: '#1b2645', mute: '#8d97b5' },
    noir:     { n: 'Noir',       bg0: '#0a0a0b', c1: '#1b1b1f', c2: '#141416', line: '#2c2c31', soft: '#222226', mute: '#9a9aa2' },
    violet:   { n: 'Violet',     bg0: '#120b20', c1: '#241a3d', c2: '#1a1230', line: '#3a2a60', soft: '#2a1f48', mute: '#a79cc8' },
    foret:    { n: 'Forêt',      bg0: '#07130e', c1: '#15291f', c2: '#0f1f17', line: '#24432f', soft: '#1a3326', mute: '#93b3a0' },
    bordeaux: { n: 'Bordeaux',   bg0: '#16090d', c1: '#2b141b', c2: '#200f14', line: '#47222c', soft: '#35181f', mute: '#bc99a2' },
    ardoise:  { n: 'Ardoise',    bg0: '#101317', c1: '#1f252d', c2: '#171c22', line: '#2e3743', soft: '#252c35', mute: '#9aa6b5' }
  };
  var AC = {
    orange: { n: 'Orange', a1: '#ff7a45', a2: '#f2542d', a3: '#ff8a5c' },
    bleu:   { n: 'Bleu',   a1: '#4da3ff', a2: '#2f7de1', a3: '#7cbcff' },
    violet: { n: 'Violet', a1: '#a78bfa', a2: '#7c5cf0', a3: '#c4b5fd' },
    vert:   { n: 'Vert',   a1: '#34d399', a2: '#10a36b', a3: '#6ee7b7' },
    rose:   { n: 'Rose',   a1: '#ff5fa2', a2: '#e8447f', a3: '#ff9bc6' },
    or:     { n: 'Or',     a1: '#f5c451', a2: '#d4a73a', a3: '#ffd97a' }
  };
  var KEY = 'nicco-theme', cur = { bg: 'nuit', ac: 'orange' };
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && BG[s.bg] && AC[s.ac]) cur = s } catch (e) {}
  function apply(t) {
    var b = BG[t.bg] || BG.nuit, a = AC[t.ac] || AC.orange, r = document.documentElement.style;
    ['bg0', 'c1', 'c2', 'line', 'soft', 'mute'].forEach(function (k) { r.setProperty('--' + k, b[k]) });
    ['a1', 'a2', 'a3'].forEach(function (k) { r.setProperty('--' + k, a[k]) });
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = b.bg0;
  }
  apply(cur);
  function set(t) {
    cur = { bg: BG[t.bg] ? t.bg : cur.bg, ac: AC[t.ac] ? t.ac : cur.ac };
    try { localStorage.setItem(KEY, JSON.stringify(cur)) } catch (e) {}
    apply(cur);
  }
  addEventListener('storage', function (e) { if (e.key === KEY) try { var s = JSON.parse(e.newValue); if (s) { cur = s; apply(s) } } catch (x) {} });
  addEventListener('message', function (e) { if (e.data && e.data.theme) { cur = e.data.theme; apply(cur) } });
  window.NiccoTheme = { BG: BG, AC: AC, get: function () { return cur }, set: set };
})();
