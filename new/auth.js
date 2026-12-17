/* ميعادك — تسجيل الدخول بجوجل (حقيقي عبر Firebase Authentication).
   لو الإعدادات في auth-config.js فاضية، مفيش أي تسجيل ومفيش أي وهم: الدالة configured() بترجع false
   والواجهة بتقول للمستخدم إن التسجيل لسه مش مفعّل.
   الإعدادات لما تتوفر: signInWithPopup على الديسكتوب و signInWithRedirect على iOS. */
(function () {
  var CFG = window.MIADAK_AUTH || null;
  var SDK = 'https://www.gstatic.com/firebasejs/10.12.5/';
  var booting = null, auth = null, A = null, user = null, subs = [];
  var appRef = null, db = null, D = null, notifBooting = null, notifSubs = [];
  /* تشخيص مؤقت: بنسجّل كل خطوة في تسجيل الدخول عشان نعرف فين بيقف بالظبط.
     بيتعرض على الشاشة لما اللينك يبقى فيه ?dev=1، وفي الكونسول دايمًا. */
  var LOG = [];
  function log(step, extra) {
    var e = { t: new Date().toISOString().slice(11, 19), step: step, extra: extra == null ? '' : String(extra) };
    LOG.push(e); if (LOG.length > 40) LOG.shift();
    try { console.log('[miadak-auth]', e.t, step, e.extra) } catch (x) {}
    try { window.dispatchEvent(new CustomEvent('miadak-auth-log', { detail: LOG.slice() })) } catch (x) {}
  }
  function paintDev() {
    if (!/[?&]dev=1/.test(location.search)) return;
    var box = document.getElementById('miadak-auth-dev');
    if (!box) {
      box = document.createElement('div'); box.id = 'miadak-auth-dev';
      box.style.cssText = 'position:fixed;bottom:8px;right:8px;left:8px;max-height:38vh;overflow:auto;z-index:99999;background:#04231f;color:#9fe8dc;font:11px/1.5 ui-monospace,monospace;direction:ltr;text-align:left;padding:8px 10px;border-radius:10px;border:1px solid #14b8a6;white-space:pre-wrap';
      document.body.appendChild(box);
    }
    box.textContent = 'auth dev\n' + LOG.map(function (e) { return e.t + ' ' + e.step + (e.extra ? ' :: ' + e.extra : '') }).join('\n');
  }
  window.addEventListener('miadak-auth-log', paintDev);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paintDev); else setTimeout(paintDev, 0);

  function configured() {
    return !!(CFG && CFG.apiKey && CFG.authDomain && CFG.projectId && CFG.appId);
  }
  function emit() {
    for (var i = 0; i < subs.length; i++) { try { subs[i](user) } catch (e) {} }
  }
  function withTimeout(p, ms, code) {
    return new Promise(function (resolve, reject) {
      var t = setTimeout(function () { reject({ code: code }) }, ms);
      Promise.resolve(p).then(function (v) { clearTimeout(t); resolve(v) }, function (e) { clearTimeout(t); reject(e) });
    });
  }
  /* سفاري على آيفون/آيباد (وكل متصفح ويب كيت على iOS) بيحجب النوافذ المنبثقة في معظم الحالات،
     فالمسار الرسمي هناك هو signInWithRedirect. */
  function isSafariLike() {
    var ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    if (/^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(ua)) return true;
    if (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) return true;
    return false;
  }
  function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  /* جوه WebView (تطبيق ميعادك أو متصفح داخلي زي فيسبوك/إنستجرام) جوجل بترفض تسجيل الدخول
     برمز 403 disallowed_useragent، فبنفتح الدخول في متصفح النظام لو التطبيق بيسمح،
     ولو مش بيسمح بنقول للمستخدم يفتح الموقع في المتصفح. */
  function isWebView() {
    var ua = navigator.userAgent || '';
    if (/\bwv\b/.test(ua)) return true;
    if (/Android/.test(ua) && /Version\/[\d.]+/.test(ua) && /Chrome\//.test(ua)) return true;
    if (/FBAN|FBAV|Instagram|Line\/|Twitter/.test(ua)) return true;
    if (window.MiadakApp && window.MiadakApp.isApp) return true;
    return false;
  }
  function appBridge() {
    var b = window.MiadakApp;
    return (b && typeof b.openExternal === 'function') ? b : null;
  }
  function siteUrl() {
    try { return location.origin + '/?signin=1' } catch (e) { return 'https://atebba-misr-eg.github.io/?signin=1' }
  }
  function load() {
    if (booting) return booting;
    log('sdk:load:start');
    booting = withTimeout(Promise.all([
      import(SDK + 'firebase-app.js'),
      import(SDK + 'firebase-auth.js')
    ]), 12000, 'miadak/sdk-timeout').then(function (m) {
      var appMod = m[0], authMod = m[1];
      var app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(CFG);
      appRef = app;
      auth = authMod.getAuth(app);
      A = authMod;
      return authMod.setPersistence(auth, authMod.browserLocalPersistence).catch(function () {});
    }).then(function () {
      log('sdk:load:ok');
      return withTimeout(A.getRedirectResult(auth).then(function (r) {
        log('redirect:result', r && r.user ? ('user=' + r.user.email) : 'none');
        return r;
      }).catch(function (e) {
        log('redirect:error', (e && (e.code || e.message)) || String(e));
        return null;
      }), 6000, 'miadak/redirect-timeout');
    }).then(function () {
      A.onAuthStateChanged(auth, function (u) {
        user = u ? { uid: u.uid, name: u.displayName || '', email: u.email || '', photo: u.photoURL || '' } : null;
        emit();
      });
      var cu = auth.currentUser;
      user = cu ? { uid: cu.uid, name: cu.displayName || '', email: cu.email || '', photo: cu.photoURL || '' } : null;
      return user;
    }).catch(function (e) { booting = null; throw e });
    return booting;
  }
  function signIn() {
    log('signin:start');
    if (!configured()) return Promise.reject({ code: 'miadak/not-configured' });
    if (isWebView()) {
      var bridge = appBridge();
      if (bridge) {
        try {
          bridge.openExternal(siteUrl());
          return Promise.reject({ code: 'miadak/handoff' });
        } catch (e) {}
      }
      return Promise.reject({ code: 'miadak/webview' });
    }
    /* لو الـSDK متحمّل خلاص (بنحمّله مع تحميل الصفحة) بنبدأ النافذة فورًا جوه دوسة المستخدم،
       لأن سفاري بيرفض النوافذ لو اتعملت بعد await. */
    if (auth && A) return doSignIn();
    return load().then(doSignIn);
  }
  function isStandaloneApp() {
    try { return (window.navigator.standalone === true) || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) } catch (e) { return false }
  }
  function popupOrRedirect(provider) {
    return new Promise(function (resolve, reject) {
      var settled = false;
      var t = setTimeout(function () {
        if (settled) return; settled = true;
        log('popup:hang', 'fallback->redirect');
        try { A.signInWithRedirect(auth, provider); resolve(null) } catch (e) { reject(e) }
      }, 4000);
      A.signInWithPopup(auth, provider).then(function (r) {
        if (settled) return; settled = true; clearTimeout(t); resolve(r);
      }, function (e) {
        if (settled) return; settled = true; clearTimeout(t); reject(e);
      });
    });
  }
  function doSignIn() {
    var provider = new A.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    log('provider:ready', 'safari=' + isSafariLike() + ' ios=' + isIOS() + ' standalone=' + isStandaloneApp());
    /* آيفون/سفاري: النافذة المنبثقة بتعلّق (مش بترجع نجاح ولا خطأ)، فبنروح على redirect مباشرة. */
    if (isIOS() || isSafariLike()) {
      log('redirect:start');
      return A.signInWithRedirect(auth, provider).then(function () { log('redirect:handed-off'); return null })
        .catch(function (e) { log('redirect:error', (e && (e.code || e.message)) || String(e)); throw e });
    }
    return popupOrRedirect(provider).catch(function (e) {
      var c = (e && (e.code || e.message)) || '';
      log('popup:error', c);
      if (c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment' || c === 'auth/web-storage-unsupported') {
        log('redirect:start');
        return A.signInWithRedirect(auth, provider).then(function () { log('redirect:handed-off'); return null });
      }
      throw e;
    }).then(function (r) {
      if (!r || !r.user) return user;
      user = { uid: r.user.uid, name: r.user.displayName || '', email: r.user.email || '', photo: r.user.photoURL || '' };
      log('signin:ok', user.email);
      return user;
    });
  }
  function signOut() {
    if (!configured() || !auth) { user = null; emit(); return Promise.resolve() }
    return A.signOut(auth).then(function () { user = null; emit() });
  }
  function message(e) {
    var c = (e && (e.code || e.message)) || '';
    if (c === 'miadak/not-configured') return 'تسجيل الدخول بجوجل لسه مش مفعّل على النسخة التجريبية.';
    if (c === 'miadak/sdk-timeout') return 'مقدرناش نحمّل تسجيل الدخول من الإنترنت. اتأكد من الاتصال وجرّب تاني.';
    if (c === 'miadak/redirect-timeout') return 'تسجيل الدخول واخد وقت أطول من المتوقع. جرّب تاني.';
    if (c === 'miadak/timeout') return 'تسجيل الدخول واخد وقت أطول من المتوقع. جرّب تاني أو افتح الموقع في كروم.';
    if (c === 'miadak/webview') return 'جوجل بتمنع تسجيل الدخول جوه التطبيق. افتح ميعادك في المتصفح (كروم أو سفاري) وسجّل الدخول من هناك.';
    if (c === 'miadak/handoff') return 'فتحنا صفحة الدخول في المتصفح. كمّل الدخول بجوجل هناك وارجع للتطبيق.';
    if (c === 'auth/unauthorized-domain') return 'النطاق ده مش مسجّل في إعدادات تسجيل الدخول، فجوجل رفض الطلب.';
    if (c === 'auth/operation-not-allowed') return 'تسجيل جوجل مش مفعّل على مشروع ميعادك.';
    if (c === 'auth/web-storage-unsupported' || c === 'auth/operation-not-supported-in-this-environment') return 'المتصفح الداخلي ده مش بيدعم تسجيل الدخول. افتح ميعادك في كروم أو سفاري.';
    if (c === 'auth/api-key-not-valid' || c === 'auth/invalid-api-key') return 'إعدادات تسجيل الدخول غير صحيحة.';
    if (c === 'auth/popup-blocked') return 'المتصفح منع نافذة تسجيل الدخول. جرّب تاني واسمح بالنوافذ.';
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request' || c === 'auth/user-cancelled') return 'قفلت نافذة تسجيل الدخول قبل ما تكمّل.';
    if (c === 'auth/network-request-failed') return 'النت قطع أثناء تسجيل الدخول. جرّب تاني.';
    if (c === 'auth/too-many-requests') return 'محاولات كتير في وقت قصير. استنى شوية وجرّب تاني.';
    return 'تعذّر تسجيل الدخول. جرّب تاني.';
  }

  /* ===== إشعارات المستخدم على Realtime Database: users/{uid}/notifications ===== */
  function loadDb() {
    if (notifBooting) return notifBooting;
    notifBooting = load().then(function () {
      return import(SDK + 'firebase-database.js');
    }).then(function (m) {
      D = m; db = m.getDatabase(appRef);
    }).catch(function (e) { notifBooting = null; throw e });
    return notifBooting;
  }
  function notifPath() {
    if (!user || !user.uid) return null;
    return 'users/' + user.uid + '/notifications';
  }
  function normNotifs(snap) {
    var out = [], v = snap || {};
    Object.keys(v).forEach(function (k) {
      var n = v[k] || {};
      if (!n || (!n.title && !n.body)) return;
      var ts = Number(n.ts) || 0;
      out.push({ id: k, title: String(n.title || ''), body: String(n.body || ''), url: String(n.url || ''), ts: ts, read: !!n.read });
    });
    out.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0) });
    return out;
  }
  function notifList() {
    var path = notifPath();
    if (!path) return Promise.resolve([]);
    return loadDb().then(function () {
      return D.get(D.ref(db, path));
    }).then(function (snap) { return normNotifs(snap.val()) }).catch(function () { return [] });
  }
  function notifWatch(cb) {
    var path = notifPath();
    if (!path) return function () {};
    var stop = null, dead = false;
    loadDb().then(function () {
      if (dead) return;
      stop = D.onValue(D.ref(db, path), function (snap) { try { cb(normNotifs(snap.val())) } catch (e) {} }, function () {});
    }).catch(function () { try { cb([]) } catch (e) {} });
    return function () { dead = true; if (stop) { try { stop() } catch (e) {} } };
  }
  function dbGet(path) { return loadDb().then(function () { return D.get(D.ref(db, path)) }).then(function (s) { return s.val() }) }
  function dbSet(path, val) { return loadDb().then(function () { return D.set(D.ref(db, path), val) }) }
  function dbUpdate(path, val) { return loadDb().then(function () { return D.update(D.ref(db, path), val) }) }
  function dbPush(path, val) { return loadDb().then(function () { return D.push(D.ref(db, path), val) }) }
  function dbWatch(path, cb) {
    var stop = null, dead = false;
    loadDb().then(function () { if (dead) return; stop = D.onValue(D.ref(db, path), function (s) { try { cb(s.val()) } catch (e) {} }, function () {}) }).catch(function () {});
    return function () { dead = true; if (stop) { try { stop() } catch (e) {} } };
  }
  function saveProfile(patch) {
    var path = user && user.uid ? 'users/' + user.uid + '/profile' : null;
    if (!path || !patch) return Promise.resolve();
    return loadDb().then(function () { return D.update(D.ref(db, path), patch) }).catch(function () {});
  }
  function notifMarkRead(id) {
    var path = notifPath();
    if (!path || !id) return Promise.resolve();
    return loadDb().then(function () { return D.update(D.ref(db, path + '/' + id), { read: true }) });
  }
  function notifMarkAll() {
    var path = notifPath();
    if (!path) return Promise.resolve();
    return notifList().then(function (list) {
      var patch = {};
      list.forEach(function (n) { if (!n.read) patch[n.id + '/read'] = true });
      if (!Object.keys(patch).length) return;
      return loadDb().then(function () { return D.update(D.ref(db, path), patch) });
    });
  }

  /* دخول مجهول (من غير جوجل) — بياخد uid من فايربيز عشان القواعد تسمح بالكتابة،
     وبعدها التحقق من رقم الواتساب هو اللي بيعرّف مين الدكتور. */
  function signInAnon() {
    return load().then(function () {
      if (user) return user;
      return A.signInAnonymously(auth).then(function (r) {
        user = { uid: r.user.uid, name: '', email: '', anon: true };
        emit();
        return user;
      });
    });
  }

  window.MiadakAuth = {
    configured: configured,
    isWebView: isWebView,
    ready: load,
    log: function () { return LOG.slice() },
    saveProfile: saveProfile,
    db: { get: dbGet, set: dbSet, update: dbUpdate, push: dbPush, watch: dbWatch },
    /* يُستدعى من التطبيق لو رجّع توكن جوجل (ID token) من المتصفح. */
    acceptIdToken: function (idToken) {
      if (!idToken) return Promise.reject({ code: 'miadak/no-token' });
      return load().then(function () {
        var cred = A.GoogleAuthProvider.credential(idToken);
        return A.signInWithCredential(auth, cred).then(function (r) {
          user = r && r.user ? { uid: r.user.uid, name: r.user.displayName || '', email: r.user.email || '', photo: r.user.photoURL || '' } : null;
          return user;
        });
      });
    },
    user: function () { return user },
    onChange: function (fn) { subs.push(fn); if (user) { try { fn(user) } catch (e) {} } },
    signIn: signIn,
    signInAnon: signInAnon,
    signOut: signOut,
    notifications: {
      list: notifList,
      watch: notifWatch,
      markRead: notifMarkRead,
      markAll: notifMarkAll
    },
    message: message,
    _load: load
  };
})();
