// Branche les pages (Calendrier, Ma liste) sur Firebase : connexion Google + synchro.
// Les pages appellent claude.use("user") / claude.use("db") : ce fichier leur répond avec Firebase.
(function () {
  var cfg = window.FIREBASE_CONFIG;
  var page = document.documentElement.dataset.page || '';
  try { localStorage.setItem('app-last-page', page) } catch (e) {}

  // ---- barre du haut : passer d'une page à l'autre ----
  var css = document.createElement('style');
  css.textContent =
    '#appnav{position:fixed;top:0;left:0;right:0;z-index:40;display:flex;justify-content:center;gap:6px;padding:calc(env(safe-area-inset-top,0px) + 6px) 8px 6px;background:#15110e}' +
    '#appnav a{flex:1;max-width:200px;text-align:center;padding:9px 0;border-radius:12px;color:#cbb9ad;text-decoration:none;font:600 15px system-ui,sans-serif}' +
    '#appnav a.on{background:#f2542d;color:#fff}' +
    'body{padding-top:calc(env(safe-area-inset-top,0px) + 54px)!important}' +
    '.vtop{top:calc(env(safe-area-inset-top,0px) + 54px)!important}' +
    'img.thm,img.bigph{display:none!important}' +
    '#login{position:fixed;inset:0;z-index:60;background:#15110e;color:#f6eee8;display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;text-align:center;font:16px system-ui,sans-serif}' +
    '#login h2{margin:0;font-size:28px}#login p{margin:0;color:#a8968a;max-width:320px}' +
    '#login button{height:52px;padding:0 26px;border-radius:26px;border:0;background:#fff;color:#111;font-weight:700;font-size:16px}' +
    '#login small{color:#ff8a6b;min-height:20px}';
  document.head.appendChild(css);
  function nav() {
    var n = document.createElement('nav');
    n.id = 'appnav';
    n.innerHTML = '<a href="calendrier.html" class="' + (page === 'cal' ? 'on' : '') + '">📅 Calendrier</a><a href="liste.html" class="' + (page === 'liste' ? 'on' : '') + '">✅ Ma liste</a>';
    document.body.insertBefore(n, document.body.firstChild);
  }
  if (document.body) nav(); else document.addEventListener('DOMContentLoaded', nav);

  // ---- appli installable / hors connexion ----
  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}) });

  // ---- pas de config : tout reste sur l'appareil ----
  if (!cfg || !window.firebase) {
    window.claude = { use: function () { return Promise.resolve(null) } };
    return;
  }

  firebase.initializeApp(cfg);
  var auth = firebase.auth(), fs = firebase.firestore();
  try { fs.enablePersistence({ synchronizeTabs: true }).catch(function () {}) } catch (e) {}

  var readyUser = new Promise(function (res) {
    auth.onAuthStateChanged(function (u) {
      if (u) { hideLogin(); res(u) } else showLogin();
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
    b.innerHTML = '<h2>Salut 👋</h2><p>Connecte-toi une fois avec Google pour retrouver ton calendrier et ta liste sur ton PC et ton téléphone.</p><button id="gbtn">Se connecter avec Google</button><small id="gmsg"></small>';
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
