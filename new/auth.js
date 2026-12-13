/* ميعادك — تسجيل الدخول بجوجل (حقيقي عبر Firebase Authentication).
   لو الإعدادات في auth-config.js فاضية، مفيش أي تسجيل ومفيش أي وهم: الدالة configured() بترجع false
   والواجهة بتقول للمستخدم إن التسجيل لسه مش مفعّل.
   الإعدادات لما تتوفر: signInWithPopup على الديسكتوب و signInWithRedirect على iOS. */
(function () {
  var CFG = window.MIADAK_AUTH || null;
  var SDK = 'https://www.gstatic.com/firebasejs/10.12.5/';
  var booting = null, auth = null, A = null, user = null, subs = [];

  function configured() {
    return !!(CFG && CFG.apiKey && CFG.authDomain && CFG.projectId && CFG.appId);
  }
  function emit() {
    for (var i = 0; i < subs.length; i++) { try { subs[i](user) } catch (e) {} }
  }
  function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function load() {
    if (booting) return booting;
    booting = Promise.all([
      import(SDK + 'firebase-app.js'),
      import(SDK + 'firebase-auth.js')
    ]).then(function (m) {
      var appMod = m[0], authMod = m[1];
      var app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(CFG);
      auth = authMod.getAuth(app);
      A = authMod;
      return authMod.setPersistence(auth, authMod.browserLocalPersistence).catch(function () {});
    }).then(function () {
      return A.getRedirectResult(auth).catch(function () { return null });
    }).then(function () {
      return new Promise(function (resolve) {
        var first = true;
        A.onAuthStateChanged(auth, function (u) {
          user = u ? { uid: u.uid, name: u.displayName || '', email: u.email || '', photo: u.photoURL || '' } : null;
          emit();
          if (first) { first = false; resolve(user) }
        });
      });
    }).catch(function (e) { booting = null; throw e });
    return booting;
  }
  function signIn() {
    if (!configured()) return Promise.reject({ code: 'miadak/not-configured' });
    return load().then(function () {
      var provider = new A.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      if (isIOS()) {
        return A.signInWithRedirect(auth, provider).then(function () { return null });
      }
      return A.signInWithPopup(auth, provider).then(function (r) {
        user = r && r.user ? { uid: r.user.uid, name: r.user.displayName || '', email: r.user.email || '', photo: r.user.photoURL || '' } : null;
        return user;
      });
    });
  }
  function signOut() {
    if (!configured() || !auth) { user = null; emit(); return Promise.resolve() }
    return A.signOut(auth).then(function () { user = null; emit() });
  }
  function message(e) {
    var c = (e && (e.code || e.message)) || '';
    if (c === 'miadak/not-configured') return 'تسجيل الدخول بجوجل لسه مش مفعّل على النسخة التجريبية.';
    if (c === 'auth/unauthorized-domain') return 'النطاق ده مش مسجّل في إعدادات تسجيل الدخول، فجوجل رفض الطلب.';
    if (c === 'auth/operation-not-allowed') return 'تسجيل جوجل مش مفعّل على مشروع ميعادك.';
    if (c === 'auth/api-key-not-valid' || c === 'auth/invalid-api-key') return 'إعدادات تسجيل الدخول غير صحيحة.';
    if (c === 'auth/popup-blocked') return 'المتصفح منع نافذة تسجيل الدخول. جرّب تاني واسمح بالنوافذ.';
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request' || c === 'auth/user-cancelled') return 'قفلت نافذة تسجيل الدخول قبل ما تكمّل.';
    if (c === 'auth/network-request-failed') return 'النت قطع أثناء تسجيل الدخول. جرّب تاني.';
    if (c === 'auth/too-many-requests') return 'محاولات كتير في وقت قصير. استنى شوية وجرّب تاني.';
    return 'تعذّر تسجيل الدخول. جرّب تاني.';
  }

  window.MiadakAuth = {
    configured: configured,
    user: function () { return user },
    onChange: function (fn) { subs.push(fn); if (user) { try { fn(user) } catch (e) {} } },
    signIn: signIn,
    signOut: signOut,
    message: message,
    _load: load
  };
})();
