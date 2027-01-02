// Chaque page (Accueil, Agenda, Ma liste) vit dans la coque index.html.
// Ce fichier : 1) branche la page sur Firebase (connexion Google + synchro),
// 2) lui donne le même look que le reste, 3) parle avec la coque (barre du bas, bouton +).
(function () {
  var cfg = window.FIREBASE_CONFIG;
  var html = document.documentElement, page = html.dataset.page || '';
  var TAB = { home: 'home', cal: 'cal', liste: 'liste', an: 'an' }[page];
  var inShell = false;
  try { inShell = window.parent !== window && window.parent.document.documentElement.dataset.page === 'shell' } catch (e) {}
  // ouverte toute seule (ancien lien) : on passe par la coque
  if (TAB && !inShell && window.top === window) { location.replace('index.html#' + TAB); return }
  if (page === 'cal') html.setAttribute('data-theme', 'dark');

  // ---- un seul style partout : nuit + orange ----
  var css =
    'img.thm,img.bigph{display:none!important}' +
    '@keyframes popc{0%{transform:scale(.6)}60%{transform:scale(1.2)}100%{transform:scale(1)}}' +
    // Agenda
    'html[data-page=cal][lang]{--bg:var(--bg0);--card:var(--c2);--ink:#eef2ff;color-scheme:dark}' +
    'html[data-page=cal] #addBtn{display:none!important}' +
    'html[data-page=cal][lang]{--main:var(--a2)!important;--main2:color-mix(in srgb,var(--a2) 24%,var(--c2))!important;--mainink:var(--a3)!important;--onmain:#fff!important}' +
    'html[data-page=cal] .pin,html[data-page=cal] .day,html[data-page=cal] .wcol{box-shadow:0 6px 14px #0005,inset 0 1px 0 #ffffff0d}' +
    'html[data-page=cal] .day.out{background:transparent}' +
    'html[data-page=cal] .row.done .cb{animation:popc .35s ease}' +
    'html[data-page=cal] .row{transition:transform .2s}' +
    'html[data-page=cal] #setBtn{position:relative;overflow:hidden;text-indent:-999px;color:transparent!important}html[data-page=cal] #setBtn::before{content:"⚙";position:absolute;inset:0;display:grid;place-items:center;text-indent:0;font-size:20px;color:var(--ink)}' +
    'html[data-page=cal] .set .box>div:first-child{display:none}' +
    '@media(max-width:700px){' +
      'html[data-page=cal] header{padding:10px 12px 6px!important;gap:6px 8px!important}' +
      'html[data-page=cal] h1{font-size:22px!important}html[data-page=cal] #sync{display:none}' +
      'html[data-page=cal] .rb{width:38px!important;height:38px!important;font-size:17px!important}' +
      'html[data-page=cal] .pill{height:38px!important;padding:0 12px!important;font-size:14px}' +
      'html[data-page=cal] .nav{margin-left:auto}' +
      'html[data-page=cal] .seg{order:9;width:100%;margin:0!important;flex-wrap:nowrap!important}html[data-page=cal] .seg button{flex:1;height:34px!important;padding:0!important}' +
      'html[data-page=cal] #setBtn{order:8;margin-left:auto}' +
      'html[data-page=cal] .main{padding:0 8px 8px!important}' +
      'html[data-page=cal] .wd{margin-bottom:4px!important;gap:4px!important}html[data-page=cal] .wd div{text-align:center;padding:0!important}' +
      // vue Mois : le mois en haut, le jour choisi en dessous, tout sur un écran
      'html[data-page=cal] body[data-view=month]{display:flex;flex-direction:column;height:100dvh;overflow:hidden}' +
      'html[data-page=cal] body[data-view=month] .main{flex:1;min-height:0;grid-template-rows:auto minmax(0,1fr)}' +
      'html[data-page=cal] body[data-view=month] .panel{overflow:auto;min-height:0;border-radius:20px}' +
      'html[data-page=cal] body[data-view=month] .pin{min-height:0;padding:12px!important;animation:none}' +
      'html[data-page=cal] body[data-view=month] .ph h2{font-size:20px!important}' +
      'html[data-page=cal] body[data-view=month] .grid{grid-template-rows:repeat(6,minmax(0,44px));gap:4px!important}' +
      'html[data-page=cal] body[data-view=month] .day{min-height:0!important;padding:0!important;border-radius:11px!important;align-items:center;justify-content:center}' +
      'html[data-page=cal] body[data-view=month] .day .n{width:28px;height:28px;font-size:13px}' +
      'html[data-page=cal] body[data-view=month] .day{flex-direction:column!important;gap:2px!important}' +
      'html[data-page=cal] body[data-view=month] .day .dots{display:flex!important;justify-content:center;padding:0!important;gap:2px!important;height:5px}' +
      'html[data-page=cal] body[data-view=month] .day .dots i:nth-child(n+5){display:none}html[data-page=cal] body[data-view=month] .day .dots i{width:5px;height:5px}' +
      'html[data-page=cal] body[data-view=month] .day .ch,html[data-page=cal] body[data-view=month] .day .more{display:none!important}' +
      'html[data-page=cal] .day[hidden]{display:none!important}' +
      'html[data-page=cal] body.folded .grid{grid-template-rows:46px!important}html[data-page=cal] body.folded .day .n{width:32px;height:32px;font-size:15px}' +
      'html[data-page=cal] body[data-view=month] .inbox,html[data-page=cal] body[data-view=month] .note{display:none}' +
    '}' +
    // Ma liste
    'html[data-page=liste][lang]{--bg:var(--bg0);--card:var(--c2);--ink:#eef2ff;--acc:var(--a1);--accink:#ffffff;--cat:var(--a3);--red:#ff6b6b;--blue:#60a5fa;--teal:#34d399;--p1:#ff6b6b;--p2:#ffb020;--p3:#3ecf8e;--mc:#ff922b;color-scheme:dark}' +
    'html[data-page=liste] body{font-family:Outfit,system-ui,sans-serif!important}' +
    'html[data-page=liste] #bar{display:none!important}' +
    'html[data-page=liste] main{padding-bottom:40px!important}' +
    'html[data-page=liste] .stt div{background:linear-gradient(180deg,var(--c1),var(--c2))!important;color:#eef2ff!important;border:1px solid var(--line)!important}' +
    'html[data-page=liste] .stt .s1 b{color:#4ade80}html[data-page=liste] .stt .s2 b{color:#60a5fa}html[data-page=liste] .stt .s3 b{color:var(--a1)}' +
    'html[data-page=liste] .stt small{color:var(--mute)}' +
    'html[data-page=liste] .hrow,html[data-page=liste] .hrow.cc{background:linear-gradient(180deg,var(--c1),var(--c2))!important;color:#eef2ff!important;border:1px solid var(--line)!important;border-left:5px solid var(--cc,var(--a1))!important;box-shadow:0 6px 14px #0005}' +
    'html[data-page=liste] .hrow.cc small,html[data-page=liste] .hrow.cc .chv{color:var(--mute)!important;opacity:1!important}' +
    'html[data-page=liste] .hrow.cc .hi{background:color-mix(in srgb,var(--cc) 22%,transparent)!important;color:var(--cc)!important;border:0!important}' +
    'html[data-page=liste] .hrow.cc .bar{background:#ffffff14!important}html[data-page=liste] .hrow.cc .bar i{background:var(--cc)!important}' +
    'html[data-page=liste] .hrow.hl{background:linear-gradient(180deg,var(--a1),var(--a2))!important;border:0!important;color:#fff!important}' +
    'html[data-page=liste] .hrow.hl small,html[data-page=liste] .hrow.hl .chv{color:#ffe1d6!important}' +
    'html[data-page=liste] section,html[data-page=liste] section.ccs{background:var(--c2)!important;border:1px solid var(--line)!important;border-left:5px solid var(--cc,var(--a1))!important}' +
    'html[data-page=liste] section.ccs .head,html[data-page=liste] .head{background:var(--c1)!important;border-bottom:1px solid var(--line)!important}' +
    'html[data-page=liste] section.ccs .head .ht,html[data-page=liste] .head .ht,html[data-page=liste] section.ccs .head .more{color:#eef2ff!important}' +
    'html[data-page=liste] .ht span{color:var(--mute)!important}' +
    'html[data-page=liste] section.ccs .head .hadd{background:var(--cc)!important;color:var(--bg0)!important}' +
    'html[data-page=liste] section.ccs li.on .box{background:var(--cc)!important;border-color:var(--cc)!important}' +
    'html[data-page=liste] .box{border-color:var(--mute)!important}' +
    'html[data-page=liste] li.on .box{animation:popc .35s ease}' +
    'html[data-page=liste] .vcard{background:var(--c2)!important;border:1px solid var(--line)}' +
    'html[data-page=liste] #drawer{background:var(--c2)!important;color:#eef2ff!important}' +
    'html[data-page=liste] #drawer h2,html[data-page=liste] .dh{color:var(--a3)!important}' +
    'html[data-page=liste] .dr.on{background:var(--a1)!important;color:#fff!important}' +
    'html[data-page=liste] #lock{background:var(--bg0)!important}html[data-page=liste] #ldots i{border-color:var(--a1)!important}html[data-page=liste] #ldots i.f{background:var(--a1)!important}' +
    'html[data-page=liste] #pad button:active{background:var(--a1)!important}' +
    'html[data-page=liste] .chip[aria-pressed="true"],html[data-page=liste] .rbtn[aria-pressed="true"]{color:#fff!important}' +

    'html[data-page=liste] #hide,html[data-page=liste] #newcatb,html[data-page=liste] #shopb,html[data-page=liste] #bulkb,html[data-page=liste] #multib{display:none!important}' +
    'html[data-page=liste] .srow{display:flex!important;gap:8px!important;align-items:center}html[data-page=liste] .srow .sbox{flex:1!important;min-width:0}' +
    'html[data-page=liste] #storeb.storepill{width:auto!important;padding:0 14px!important;gap:6px;display:inline-flex!important;align-items:center;border-radius:14px!important;font-weight:700;font-size:14px;background:var(--a2)!important;color:#fff!important;border:0!important}' +
    'html[data-page=liste] #storeb.storepill svg{width:18px;height:18px}html[data-page=liste] #storeb[aria-pressed=true]{background:#fff!important;color:var(--bg0)!important}' +
    'html[data-page=liste] #moreb{font-size:22px!important;line-height:1}' +
    '#morepop{position:fixed;right:14px;z-index:60;background:#18203a;border:1px solid var(--line);border-radius:16px;padding:6px;box-shadow:0 14px 36px #000a;display:flex;flex-direction:column;min-width:230px}' +
    '#morepop[hidden]{display:none}#morepop button{display:flex;gap:10px;align-items:center;background:none;border:0;color:#fff;width:auto;height:auto;font:inherit;font-size:15px;padding:11px 12px;border-radius:10px;text-align:left;cursor:pointer}#morepop button:hover{background:#ffffff12}#morepop span{width:22px;text-align:center}' +
    'html[data-page=liste] .stt{display:flex!important;gap:14px!important;margin:4px 0 10px!important;grid-template-columns:none!important}' +
    'html[data-page=liste] .stt>div{background:none!important;border:0!important;padding:0!important;display:inline-flex!important;align-items:baseline;gap:5px;box-shadow:none!important;min-height:0!important}' +
    'html[data-page=liste] .stt b{font-size:16px!important}html[data-page=liste] .stt small{font-size:13px!important;color:var(--mute)!important;margin:0!important}' +
    'html[data-page=liste] .hrows{display:flex!important;flex-direction:column;gap:9px!important}' +
    'html[data-page=liste] .hrow,html[data-page=liste] .hrow.cc{border:2.5px solid var(--cc,var(--a1))!important;border-radius:16px!important;padding:8px 11px!important;gap:11px!important;background:color-mix(in srgb,var(--cc,var(--a1)) 13%,var(--bg0,#0b1020))!important;box-shadow:0 6px 16px color-mix(in srgb,var(--cc,var(--a1)) 22%,transparent)!important}' +
    'html[data-page=liste] .hrow .hi,html[data-page=liste] .hrow.cc .hi{width:44px!important;height:44px!important;border-radius:13px!important;font-size:24px!important;background:var(--cc,var(--a1))!important;color:#0b1020!important;font-weight:800;box-shadow:inset 0 -4px 0 #0003,0 4px 10px #0006!important}' +
    'html[data-page=liste] .hrow.hl{border:0!important;box-shadow:0 8px 18px color-mix(in srgb,var(--a2) 35%,transparent)!important}' +
    'html[data-page=liste] .hrow.hl .hi{background:#0000002a!important;color:#fff!important}' +
    'html[data-page=liste] .hrow b{font-size:16px!important}' +
    'html[data-page=liste] .hrow .bar{height:6px!important;margin-top:6px!important}' +
    'html[data-page=liste] .hrow.fin{opacity:.6}' +
    'html[data-page=liste] .allv,html[data-page=liste] .allv2{border-radius:16px!important}' +
    'html[data-page=liste] .allv{border-color:var(--a1)!important;color:var(--a3)!important}' +
    'html[data-page=liste] .hsort{grid-column:1/-1}' +
    'html[data-page=liste] .rbtn{background:var(--c1)!important;border-color:var(--line)!important;color:var(--ink)!important}' +
    'html[data-page=liste] .rbtn svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    'html[data-page=liste] .sbox{background:var(--c1)!important;border-color:var(--line)!important}' +
    'html[data-page=liste] h1{font-size:30px!important}' +
    // connexion
    '#login{position:fixed;inset:0;z-index:60;background:var(--bg0);color:#eef2ff;display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;text-align:center;font:16px Outfit,system-ui,sans-serif}' +
    '#login h2{margin:0;font-size:28px}#login p{margin:0;color:var(--mute);max-width:320px}' +
    '#login button{height:52px;padding:0 26px;border-radius:26px;border:0;background:#fff;color:#111;font-weight:700;font-size:16px}' +
    '#login small{color:#ff8a6b;min-height:20px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---- liens entre pages : on demande à la coque de changer d'onglet ----
  var MAP = { 'accueil.html': 'home', 'calendrier.html': 'cal', 'liste.html': 'liste', 'objectifs.html': 'an' };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || !inShell) return;
    var u = new URL(a.getAttribute('href'), location.href), t = MAP[u.pathname.split('/').pop()];
    if (!t || u.origin !== location.origin) return;
    e.preventDefault();
    window.parent.postMessage({ go: t, act: u.hash.slice(1) || null }, '*');
  }, true);

  // ---- actions envoyées par la coque (bouton +, menu Plus) ----
  function click(sel) { var b = document.querySelector(sel); if (b) b.click(); return !!b }
  function act(a) {
    if (!a) return;
    if (page === 'cal') {
      if (a.indexOf('add-') === 0) {
        click('#addBtn');
        var t = a.slice(4); if (t !== 'task') setTimeout(function () { click('[data-f="type"][data-v="' + t + '"]') }, 120);
      } else if (a === 'list') click('[data-view="list"]');
      else if (a === 'colors' || a === 'settings') { click('#setBtn'); scrollTo(0, 0) }
    } else if (page === 'liste') {
      if (a === 'add') click('#add'); else if (a === 'store') click('#storeb'); else if (a === 'menu') click('#menu');
    }
    if (a === 'logout' && window.firebase && firebase.apps.length) firebase.auth().signOut().then(function () { window.parent.postMessage({ reload: 1 }, '*') });
    if (page === 'an' && window.anAct) window.anAct(a);
    if (page === 'home' && window.homeAct) window.homeAct(a);
  }
  addEventListener('message', function (e) { if (e.source === window.parent && e.data && e.data.act) act(e.data.act) });
  addEventListener('load', function () { if (inShell) window.parent.postMessage({ ready: 1 }, '*') });


  if (page === 'liste') addEventListener('DOMContentLoaded', function () {
    var P = { newcatb: '<path d="M12 5v14M5 12h14"/>', shopb: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/>',
      storeb: '<path d="M4 9h16l-1-5H5z"/><path d="M5 9v11h14V9M9 20v-6h6v6"/>', bulkb: '<path d="m12 3 1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/><path d="M19 15l.8 1.8 1.7.7-1.7.7L19 20l-.8-1.8-1.7-.7 1.7-.7z"/>',
      multib: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>' };
    for (var id in P) { var b = document.getElementById(id); if (b) b.innerHTML = '<svg viewBox="0 0 24 24">' + P[id] + '</svg>' }
    // barre simplifiée : recherche + Magasin + ⋯
    var sr = document.querySelector('.srow'), st = document.getElementById('storeb');
    if (sr && st) {
      st.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/></svg><span>Magasin</span>'; st.classList.add('storepill');
      var mb = document.createElement('button'); mb.className = 'rbtn'; mb.id = 'moreb'; mb.setAttribute('aria-label', 'Plus d\'options'); mb.textContent = '⋯'; sr.appendChild(mb);
      var pop = document.createElement('div'); pop.id = 'morepop'; pop.hidden = true;
      var OPT = [['hide', '👁', 'Cacher / montrer les faits'], ['newcatb', '＋', 'Nouvelle catégorie'], ['shopb', '🏬', 'Filtrer par magasin'], ['multib', '✏️', 'Sélectionner plusieurs'], ['bulkb', '✨', 'Corriger la liste'], ['menu', '☰', 'Menu complet (sauvegarde…)']];
      pop.innerHTML = OPT.map(function (o) { return '<button data-t="' + o[0] + '"><span>' + o[1] + '</span>' + o[2] + '</button>' }).join('');
      document.body.appendChild(pop);
      mb.onclick = function (e) { e.stopPropagation(); var r = mb.getBoundingClientRect(); pop.style.top = (r.bottom + 6) + 'px'; pop.hidden = !pop.hidden };
      pop.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; pop.hidden = true; var t = document.getElementById(b.dataset.t); if (t) t.click() };
      document.addEventListener('click', function (e) { if (!pop.hidden && !e.target.closest('#morepop')) pop.hidden = true });
    }
    var qi = document.getElementById('q'); if (qi) qi.placeholder = 'Rechercher…';
    // astuce affichée une seule fois
    var hn = document.getElementById('hint'); try { if (hn) { if (localStorage.getItem('nicco-hint')) hn.hidden = true; else { localStorage.setItem('nicco-hint', '1'); setTimeout(function () { hn.hidden = true }, 8000) } } } catch (e) { }
    // message de synchro : seulement s'il y a un problème
    var sy = document.getElementById('sync'); if (sy) { var f = function () { sy.hidden = !/⚠/.test(sy.textContent) }; f(); new MutationObserver(f).observe(sy, { childList: true, characterData: true, subtree: true }) }
    var s = document.querySelector('.sbox span'); if (s) s.innerHTML = '<svg viewBox="0 0 24 24" style="width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  });

  // ---- Agenda : glisser une tâche vers la droite pour la cocher ----
  if (page === 'cal') {
    var sx = 0, sy = 0, row = null, dx = 0;
    document.addEventListener('touchstart', function (e) { var r = e.target.closest('.row'); if (!r || !r.querySelector('.cb') || e.target.closest('button.cb')) { row = null; return } row = r; sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0; r.style.transition = 'none' }, { passive: true });
    document.addEventListener('touchmove', function (e) { if (!row) return; var x = e.touches[0].clientX - sx, y = e.touches[0].clientY - sy; if (Math.abs(y) > Math.abs(x) && Math.abs(y) > 10) { row.style.transform = ''; row = null; return } dx = Math.max(0, Math.min(x, 120)); row.style.transform = 'translateX(' + dx + 'px)'; row.style.background = dx > 80 ? 'color-mix(in srgb,var(--a2) 20%,transparent)' : '' }, { passive: true });
    document.addEventListener('touchend', function () { if (!row) return; var r = row; row = null; r.style.transition = ''; r.style.transform = ''; r.style.background = ''; if (dx > 80) { var cb = r.querySelector('.cb'); if (cb) cb.click() } });
  }

  // ---- pas de config : tout reste sur l'appareil ----
  if (!cfg || !window.firebase) {
    window.claude = { use: function () { return Promise.resolve(null) } };
    return;
  }

  firebase.initializeApp(cfg);
  var auth = firebase.auth(), fs = firebase.firestore();
  try { fs.enablePersistence({ synchronizeTabs: true }).catch(function () {}) } catch (e) {}

  var askedLogin = false;
  var readyUser = new Promise(function (res) {
    auth.onAuthStateChanged(function (u) {
      if (u) { hideLogin(); res(u); if (askedLogin && inShell) window.parent.postMessage({ auth: 1 }, '*') }
      else { askedLogin = true; showLogin() }
    });
  });
  auth.getRedirectResult().catch(function (e) { msg(e) });

  var dbWrap = {
    doc: function (p) { return fs.doc(p) },
    collection: function (p) { return fs.collection(p) }
  };
  window.claude = {
    use: function (name) {
      if (name === 'user') return readyUser.then(function (u) { return { id: function () { return Promise.resolve(u.uid) } } });
      if (name === 'db') return readyUser.then(function () { return dbWrap });
      return Promise.resolve(null);
    }
  };

  function box() {
    var b = document.getElementById('login');
    if (b) return b;
    b = document.createElement('div');
    b.id = 'login';
    b.innerHTML = '<img src="icon2-192.png" alt="" style="width:84px;height:84px;border-radius:20px"><h2>Salut 👋</h2><p>Connecte-toi une fois avec Google pour retrouver ton agenda et ta liste sur ton PC et ton téléphone.</p><button id="gbtn">Se connecter avec Google</button><small id="gmsg"></small>';
    document.body.appendChild(b);
    b.querySelector('#gbtn').onclick = function () {
      var pr = new firebase.auth.GoogleAuthProvider();
      auth.signInWithPopup(pr).catch(function (e) {
        if (e && /popup/.test(e.code || '')) auth.signInWithRedirect(pr); else msg(e);
      });
    };
    return b;
  }
  function msg(e) { var m = document.getElementById('gmsg'); if (m && e) m.textContent = 'Connexion impossible (' + (e.code || e.message || 'erreur') + ')' }
  function showLogin() { var go = function () { box().style.display = 'flex' }; document.body ? go() : document.addEventListener('DOMContentLoaded', go) }
  function hideLogin() { var b = document.getElementById('login'); if (b) b.style.display = 'none' }
})();
