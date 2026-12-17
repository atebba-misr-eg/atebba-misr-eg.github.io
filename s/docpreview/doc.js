/* ميعادك — معاينة: تسجيل الدكتور وربط الكارت + الملف الشخصي (نسخة تجريبية مخفية، مش على الحي) */
(function () {
  var SITE = 'https://atebba-misr-eg.github.io';
  var BUILD = 'v17';
  var WA = '201147515077';
  var S = { user: null, step: 'home', role: '', q: '', results: [], card: null, code: '', claim: null, err: '', busy: false, prof: {}, cards: [], req: null, photo: '' };
  var DATA = [];

  function $(id) { return document.getElementById(id) }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function firstName(nm) {
    var s = String(nm || '').replace(/\s+/g, ' ').trim();
    s = s.replace(/^(?:(?:د|أ|ا|م|ط)\.|(?:دكتور|الدكتور|الدكتورة|مهندس)(?=\s)|Dr\.|Prof\.)\s*/i, '');
    return s.split(' ')[0] || String(nm || '');
  }

  function nrm(s) { return String(s || '').replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLowerCase() }

  /* الملف الشخصي لازم يكون كامل قبل أي حاجة تخص الكارت */
  var REQ = ['name', 'gender', 'phone', 'birth', 'gov', 'city'];
  function profMissing() {
    var p = S.prof || {}, miss = [];
    REQ.forEach(function (k) { if (!p[k]) miss.push(k) });
    if (!p.phoneVerified) miss.push('phoneVerified');
    return miss;
  }
  function profComplete() { return profMissing().length === 0 }
  var MISS_AR = { name: 'الاسم', gender: 'الجنس', phone: 'التليفون', birth: 'تاريخ الميلاد', gov: 'المحافظة', city: 'المدينة', phoneVerified: 'تأكيد التليفون' };

  /* تشفير الرقم بنفس طريقة الموقع (XOR بمفتاح miadak) */
  var K = 'miadak';
  function encPhone(v) {
    var s = String(v || '').replace(/[^\d+]/g, ''); if (!s) return '';
    var out = '';
    for (var i = 0; i < s.length; i++) out += String.fromCharCode(s.charCodeAt(i) ^ K.charCodeAt(i % K.length));
    try { return btoa(out).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') } catch (e) { return '' }
  }
  function decPhone(v) {
    try {
      var b = String(v || '').replace(/-/g, '+').replace(/_/g, '/'); b += '==='.slice(0, (4 - b.length % 4) % 4);
      var raw = atob(b), out = '';
      for (var i = 0; i < raw.length; i++) out += String.fromCharCode(raw.charCodeAt(i) ^ K.charCodeAt(i % K.length));
      return out;
    } catch (e) { return '' }
  }

  function auth() { return window.MiadakAuth }
  var DEMO = /[?&]demo=1/.test(location.search);
  var DEV = /[?&]dev=1/.test(location.search);
  function demoDB() {
    var KEY = 'miadak_demo_db';
    function all() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch (e) { return {} } }
    function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)) } catch (e) {} }
    return {
      get: function (p) { var o = all(); return Promise.resolve(o[p] ? JSON.parse(JSON.stringify(o[p])) : null) },
      set: function (p, v) { var o = all(); o[p] = v; save(o); return Promise.resolve() },
      update: function (p, patch) { var o = all(); o[p] = Object.assign({}, o[p] || {}, patch); save(o); return Promise.resolve() },
      push: function (p, v) { var o = all(), id = 'd' + Date.now().toString(36); o[p + '/' + id] = v; save(o); return Promise.resolve({ key: id }) },
      watch: function () { return function () {} }
    };
  }
  function dbApi() {
    if (DEMO) return demoDB();
    var MA = window.MiadakAuth; return (MA && MA.db) || null;
  }

  /* ===== تحميل الكروت من الدليل ===== */
  /* كارت تجريبي للمعاينة فقط — مش من data.csv ومش في الدليل الحي */
  var DEMO_CARD = { id: 'demo-mohamed-rizk', name: 'د. محمد رزق', spec: 'طب عام', type: 'دكتور', area: 'الحسينية', addr: 'الحسينية، الشرقية — كارت تجريبي', phone: true, branches: 1, demo: true };

  function loadCards() {
    return fetch('/data.csv?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text() }).then(function (t) {
      var rows = parseCSV(t), out = {};
      rows.forEach(function (r) {
        var name = (r['الاسم'] || '').trim(); if (!name) return;
        var key = name + '|' + (r['التخصص'] || '').trim();
        if (!out[key]) out[key] = { id: (r['معرف'] || '').trim(), name: name, spec: (r['التخصص'] || '').trim(), type: (r['النوع'] || '').trim(), area: (r['المنطقة'] || '').trim(), addr: (r['العنوان'] || '').trim(), phone: (r['فيه رقم'] || '').trim() === 'نعم', branches: 0 };
        out[key].branches++;
      });
      DATA = Object.keys(out).map(function (k) { return out[k] });
      DATA.unshift(DEMO_CARD);
      return DATA;
    });
  }
  function parseCSV(t) {
    t = t.replace(/^\uFEFF/, '');
    var rows = [], row = [], cur = '', q = false;
    for (var i = 0; i < t.length; i++) {
      var c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++ } else q = false } else cur += c }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(cur); cur = '' }
      else if (c === '\n') { row.push(cur); cur = ''; if (row.length > 1 || row[0] !== '') rows.push(row); row = [] }
      else if (c !== '\r') cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row) }
    var head = rows.shift() || [];
    return rows.map(function (r) { var o = {}; head.forEach(function (h, i) { o[h.trim()] = r[i] || '' }); return o });
  }

  /* ===== الواجهة ===== */
  function shell(inner) {
    return '<div class="wrap">' +
      '<div class="top"><b>معاينة</b><span>تسجيل الدكتور والملف الشخصي — نسخة تجريبية مخفية، مش على الحي' + (DEMO ? ' · وضع عرض بدون حساب' : '') + '</span></div>' +
      inner +
      '<div class="foot">ميعادك · معاينة داخلية · نسخة ' + BUILD + '</div></div>';
  }
  function render() {
    var app = $('app'); if (!app) return;
    var body = '';
    if (!S.user) body = viewSignin();
    else if (S.step === 'home') body = viewHome();
    else if (S.step === 'search') body = viewSearch();
    else if (S.step === 'claim') body = viewClaim();
    else if (S.step === 'wait') body = viewWait();
    else if (S.step === 'add') body = viewAdd();
    else if (S.step === 'done') body = viewDone();
    else if (S.step === 'profile') body = viewProfile();
    else if (S.step === 'verifyphone') body = viewVerifyPhone();
    app.innerHTML = shell(body);
    bind();
  }

  function viewSignin() {
    return '<div class="card"><h1>ابدأ برقم تليفونك</h1>' +
      '<p class="lead">هيوصلك تأكيد على واتساب ميعادك، وبعدها تكمّل ملفك. بياناتك مش بتظهر لأي حد.</p>' +
      '<input class="in" id="signPhone" inputmode="numeric" placeholder="01xxxxxxxxx">' +
      '<button class="btn p" id="signPhoneGo"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'بنجهّز…' : 'كمّل برقم التليفون') + '</button>' +
      '<div class="or"><span>أو</span></div>' +
      '<button class="btn" id="gbtn"' + (S.busy ? ' disabled' : '') + '>كمّل بجوجل (اختياري)</button>' +
      (S.err ? '<p class="err">' + esc(S.err) + '</p>' : '') +
      '<p class="hint">الدليل مفتوح للزوار من غير حساب.</p></div>';
  }

  function viewHome() {
    var nm = (S.user && (S.user.name || S.user.email)) || '';
    return '<div class="card"><h1>أهلاً ' + esc(firstName(nm)) + '</h1>' +
      '<p class="lead">إنت مسجل. تحب تربط كارت موجود في الدليل، ولا تضيف كارت جديد؟</p>' +
      '<button class="btn p' + (profComplete() ? '' : ' off') + '" id="toSearch">أنا عندي كارت في الدليل' + (profComplete() ? '' : ' 🔒') + '</button>' +
      '<button class="btn' + (profComplete() ? '' : ' off') + '" id="toAdd">أضف كارت جديد' + (profComplete() ? '' : ' 🔒') + '</button>' +
      '<button class="btn" id="toProfile">ملفي الشخصي</button>' +
      (profComplete()
        ? '<p class="hint">للتجربة: فيه كارت تجريبي باسم «د. محمد رزق» — من «أنا عندي كارت في الدليل» اكتب «محمد رزق».</p>'
        : '<p class="hint">«ده كارتّي» و«أضف كارت جديد» مقفولين لحد ما ملفك يبقى كامل — اضغط «ملفي الشخصي» وكمّله.</p>') +
      '</div>';
  }

  function viewSearch() {
    var rows = S.results.map(function (c) {
      return '<div class="row"><div class="ri"><b>' + esc(c.name) + (c.demo ? ' <em class="dmtag">تجريبي</em>' : '') + '</b><span>' + esc(c.spec) + (c.branches > 1 ? ' · ' + c.branches + ' فروع' : '') + '</span>' +
        '<span class="ar">' + esc(c.area) + (c.addr ? ' · ' + esc(c.addr) : '') + '</span></div>' +
        '<button class="btn s" data-claim="' + esc(c.name) + '">ده كارتّي</button></div>';
    }).join('');
    return '<div class="card"><h1>دوّر على كارتك</h1>' +
      '<p class="lead">اكتب اسمك زي ما هو في الدليل، أو رقم تليفونك.</p>' +
      '<input id="q" class="in" placeholder="اسم الدكتور أو المركز…" value="' + esc(S.q) + '">' +
      '<button class="btn p" id="go">ابحث</button>' +
      '<div class="or"><span>أو</span></div>' +
      '<input id="ph" class="in" placeholder="رقم تليفونك (للتحقق)" inputmode="numeric">' +
      '<button class="btn" id="goPhone">تحقق بالرقم</button>' +
      (S.err ? '<p class="err">' + esc(S.err) + '</p>' : '') +
      (rows ? '<div class="list">' + rows + '</div>' : (S.searched ? '<p class="hint">مفيش كارت بالاسم ده. تقدر تضيف كارتك.</p>' : '')) +
      '<button class="btn s" id="back">رجوع</button></div>';
  }

  function viewClaim() {
    var c = S.card || {};
    if (S.expired) {
      return '<div class="card"><h1>الكود انتهت صلاحيته</h1>' +
        '<p class="lead">مرت ١٠ دقايق من غير ما نتأكد من الكود. اطلب كود جديد وجرّب تاني.</p>' +
        '<button class="btn p" id="reclaim">اطلب كود جديد</button>' +
        '<button class="btn s" id="back">رجوع</button></div>';
    }
    return '<div class="card"><h1>كارتك: ' + esc(c.name) + '</h1>' +
      (c.demo ? '<p class="hint">ده كارت تجريبي للمعاينة — مش موجود في الدليل الحي.</p>' : '') +
      '<p class="lead">عشان نتأكد إن الكارت بتاعك، ابعت الكود ده على واتساب ميعادك من رقم التليفون اللي على الكارت. التأكيد بيتم لوحده على السيرفر.</p>' +
      '<div class="code">' + esc(S.code) + '</div>' +
      '<a class="btn p" id="waLink" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('كود ربط الكارت: ' + S.code) + '" target="_blank" rel="noopener">افتح واتساب وابعت الكود</a>' +
      '<button class="btn" id="copyCode">انسخ الكود</button>' +
      '<div class="wait"><div class="spin"></div><p class="hint">مستنيين تأكيد واتساب… الصفحة هتتقدم لوحدها أول ما الكود يوصل ويتطابق.</p></div>' +
      (DEV ? '<p class="hint">dev: uid <b dir="ltr">' + esc((S.user || {}).uid) + '</b> · cardId <b dir="ltr">' + esc((S.card || {}).id || '') + '</b></p>' : '') +
      (DEMO ? '<p class="hint">وضع العرض بدون حساب: بنحاكي التحقق التلقائي بعد ٨ ثواني عشان تشوف آخر الفلو.</p>' : '') +
      '<p class="hint">صلاحية الكود ١٠ دقايق. لو الزرار مش بيفتح واتساب، انسخ الكود وابعته بنفسك على واتساب ميعادك.</p>' +
      (S.err ? '<p class="err">' + esc(S.err) + '</p>' : '') +
      '</div>';
  }

  function viewWait() {
    if (S.expired) {
      return '<div class="card"><h1>الوقت خلص</h1>' +
        '<p class="lead">مرت ١٠ دقايق من غير تأكيد. جرّب تاني من الأول.</p>' +
        '<button class="btn p" id="back">رجوع</button></div>';
    }
    return '<div class="card"><h1>مستنيين التأكيد</h1>' +
      '<p class="lead">لو الرقم ده متسجل عندنا، هيوصلك تأكيد على واتساب ميعادك. ابعت أي رسالة من الرقم ده وهنعرف لوحدنا.</p>' +
      '<div class="wait"><div class="spin"></div><p class="hint">الصفحة هتتقدم لوحدها أول ما نتأكد.</p></div>' +
      (DEMO ? '<p class="hint">وضع العرض بدون حساب: بنحاكي التأكيد بعد ٨ ثواني.</p>' : '') +
      (S.err ? '<p class="err">' + esc(S.err) + '</p>' : '') +
      '<button class="btn s" id="back">رجوع</button></div>';
  }

  function viewAdd() {
    return '<div class="card"><h1>أضف كارتك</h1>' +
      '<p class="lead">الكارت هيتحفظ «قيد المراجعة» ومش هينشر غير بعد ما نراجعه.</p>' +
      '<input class="in" id="f_name" placeholder="الاسم زي ما تحب يظهر">' +
      '<input class="in" id="f_spec" placeholder="التخصص (أسنان، باطنة، نساء وتوليد…)">' +
      '<input class="in" id="f_area" placeholder="المركز (الحسينية، الزقازيق…)">' +
      '<input class="in" id="f_addr" placeholder="العنوان بالتفصيل">' +
      '<input class="in" id="f_map" placeholder="لينك الموقع على الخريطة (اختياري)">' +
      '<input class="in" id="f_phone" placeholder="تليفون العيادة" inputmode="numeric">' +
      '<input class="in" id="f_hours" placeholder="مواعيد العيادة">' +
      (S.err ? '<p class="err">' + esc(S.err) + '</p>' : '') +
      '<button class="btn p" id="sendAdd">ابعت للمراجعة</button>' +
      '<button class="btn s" id="back">رجوع</button></div>';
  }

  function viewDone() {
    return '<div class="card"><h1>تم ✓</h1><p class="lead">' + esc(S.msg || 'استلمنا طلبك.') + '</p>' +
      (S.linkedCard ? '<p class="ok">الكارت المربوط: ' + esc(S.linkedCard) + '</p>' : '') +
      '<button class="btn" id="home">رجوع للبداية</button></div>';
  }

  function viewProfile() {
    var p = S.prof || {};
    var miss = profMissing(), done = miss.length === 0;
    return '<div class="card"><h1>' + (done ? 'ملفي الشخصي' : 'كمّل ملفك الأول') + '</h1>' +
      '<p class="lead">البيانات دي خاصة بحسابك — محدش يشوفها غيرك.' + (done ? '' : ' كل الخانات مطلوبة (ما عدا الصورة) عشان تقدر تربط كارتك أو تضيف كارت.') + '</p>' +
      (done ? '' : '<p class="hint">ناقص: ' + esc(miss.map(function (k) { return MISS_AR[k] || k }).join(' · ')) + '</p>') +
      '<label class="lb">الاسم *</label><input class="in" id="p_name" value="' + esc(p.name || '') + '">' +
      '<label class="lb">الجنس *</label><select class="in" id="p_gender"><option value="">—</option><option value="male"' + (p.gender === 'male' ? ' selected' : '') + '>ذكر</option><option value="female"' + (p.gender === 'female' ? ' selected' : '') + '>أنثى</option></select>' +
      '<label class="lb">رقم التليفون *</label><input class="in" id="p_phone" inputmode="numeric" value="' + esc(p.phone ? decPhone(p.phone) : '') + '" placeholder="01xxxxxxxxx">' +
      (p.phoneVerified ? '<p class="ok">✓ الرقم متحقق</p>' : '<button class="btn" id="vphone">تحقق من الرقم بكود واتساب</button>') +
      '<label class="lb">تاريخ الميلاد *</label><input class="in" id="p_birth" type="date" value="' + esc(p.birth || '') + '">' +
      '<label class="lb">المحافظة *</label><input class="in" id="p_gov" value="' + esc(p.gov || 'الشرقية') + '">' +
      '<label class="lb">المدينة *</label><input class="in" id="p_city" value="' + esc(p.city || '') + '">' +
      '<label class="lb">صورة شخصية (اختياري)</label><input class="in" id="p_photo" type="file" accept="image/*">' +
      (S.photo ? '<img class="avatar" src="' + S.photo + '" alt="">' : '') +
      (S.err ? '<p class="err">' + esc(S.err) + '</p>' : '') +
      '<button class="btn p" id="saveProf">حفظ</button>' +
      '<button class="btn s" id="back">رجوع</button></div>';
  }

  function viewVerifyPhone() {
    if (S.expired) {
      return '<div class="card"><h1>الوقت خلص</h1>' +
        '<p class="lead">مرت ١٠ دقايق من غير ما نتأكد من الرقم. جرّب تاني.</p>' +
        '<button class="btn p" id="backProf">رجوع للملف</button></div>';
    }
    var ph = S.verifyPhone || '';
    return '<div class="card"><h1>هنأكد رقمك</h1>' +
      '<p class="lead">هيوصلك تأكيد على واتساب ميعادك. ابعت أي رسالة على واتساب ميعادك من الرقم <b dir="ltr">' + esc(ph) + '</b> — وإحنا هنعرف لوحدنا.</p>' +
      '<a class="btn p" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('تأكيد رقمي: ' + ph) + '" target="_blank" rel="noopener">افتح واتساب ميعادك</a>' +
      '<div class="wait"><div class="spin"></div><p class="hint">مستنيين رسالتك… الصفحة هتتقدم لوحدها أول ما نتأكد.</p></div>' +
      (DEV ? '<p class="hint">dev: كود الطلب <b dir="ltr">' + esc(S.code) + '</b> · uid <b dir="ltr">' + esc((S.user || {}).uid) + '</b></p>' : '') +
      (DEMO ? '<p class="hint">وضع العرض بدون حساب: بنحاكي التأكيد بعد ٨ ثواني.</p>' : '') +
      (S.err ? '<p class="err">' + esc(S.err) + '</p>' : '') +
      '<button class="btn s" id="backProf">رجوع للملف</button></div>';
  }

  /* ===== الأفعال ===== */
  function signIn() {
    var MA = auth(); if (!MA) { S.err = 'خدمة الدخول مش متاحة.'; render(); return }
    S.err = ''; S.busy = true; render();
    var t = setTimeout(function () { if (S.busy) { S.busy = false; S.err = 'تسجيل الدخول واخد وقت. جرّب تاني.'; render() } }, 20000);
    MA.signIn().then(function (u) {
      clearTimeout(t); S.busy = false; S.user = u || MA.user();
      if (S.user) {
        loadProfile().then(function () {
          if (profComplete()) { S.step = 'home' } else { S.step = 'profile'; S.err = 'قبل أي حاجة: كمّل ملفك. كل الخانات مطلوبة (ما عدا الصورة).' }
          render();
        });
        return;
      }
      render();
    })
      .catch(function (e) { clearTimeout(t); S.busy = false; S.err = MA.message(e); render() });
  }

  function watchPhoneVerified() {
    var DB = dbApi(); if (!DB || !S.user || DEMO) return;
    try {
      DB.watch('users/' + S.user.uid + '/profile/phoneVerified', function (v) {
        if (v === true && !(S.prof || {}).phoneVerified) { S.prof = Object.assign({}, S.prof, { phoneVerified: true }); render() }
      });
    } catch (e) {}
  }

  function authErrText(e) {
    var c = String((e && (e.code || e.message)) || '');
    if (c.indexOf('admin-restricted-operation') >= 0 || c.indexOf('operation-not-allowed') >= 0) return 'الدخول بالرقم لسه مش مفعّل. جرّب «كمّل بجوجل» دلوقتي.';
    if (c.indexOf('network') >= 0) return 'النت مش واصل. جرّب تاني.';
    if (c.indexOf('too-many-requests') >= 0) return 'محاولات كتير. استنى شوية وجرّب تاني.';
    return 'مقدرناش نبدأ: ' + c;
  }

  function signInPhone() {
    var ph = (($('signPhone') || {}).value || '').replace(/[^\d]/g, '');
    if (!/^01[0125]\d{8}$/.test(ph) && !/^0[2-9]\d{7,8}$/.test(ph)) { S.err = 'اكتب رقم صحيح.'; render(); return }
    S.err = ''; S.busy = true; render();
    var start = function (u) {
      S.user = u; S.busy = false;
      var DB = dbApi(); if (!DB) return;
      loadProfile();
      var code = makeCode();
      var rec = { uid: S.user.uid, kind: 'phone', phone: encPhone(ph), dir: 'doctor_ping', status: 'pending', createdAt: Date.now(), exp: Date.now() + 10 * 60 * 1000 };
      DB.set('claims/' + code, rec).then(function () {
        S.verifyPhone = ph; S.code = code; S.claim = rec; S.claimFrom = 'signup'; S.expired = false;
        S.step = 'verifyphone'; render(); watchClaim(); startClaimTimers();
      }).catch(function (e) { S.err = 'مقدرناش نبدأ: ' + (e && (e.code || e.message) || e); render() });
    };
    if (DEMO) { setTimeout(function () { start({ uid: 'demo', name: '', email: '', anon: true }) }, 200); return }
    var MA = auth();
    if (!MA || !MA.signInAnon) { S.busy = false; S.err = 'خدمة الدخول مش متاحة.'; render(); return }
    MA.signInAnon().then(start).catch(function (e) {
      S.busy = false;
      S.err = authErrText(e);
      render();
    });
  }

  function loadProfile() {
    var DB = dbApi(); if (!DB || !S.user) return Promise.resolve();
    watchPhoneVerified();
    return DB.get('users/' + S.user.uid + '/profile').then(function (v) { if (v && typeof v === 'object' && Object.keys(v).length) { S.prof = Object.assign({}, S.prof, v); if (S.prof.photo) S.photo = S.prof.photo } }).catch(function () {});
  }

  function doSearch() {
    var q = nrm(S.q); if (!q) return;
    S.err = ''; S.searched = true;
    S.results = DATA.filter(function (c) { return nrm(c.name).indexOf(q) >= 0 || nrm(c.spec).indexOf(q) >= 0 }).slice(0, 20);
    render();
  }

  function makeCode() { var c = ''; for (var i = 0; i < 6; i++) c += Math.floor(Math.random() * 10); return c }

  function claimCard(name) {
    var DB = dbApi(); var c = DATA.filter(function (x) { return x.name === name })[0]; if (!DB || !c) return;
    S.card = c; S.code = makeCode(); S.err = ''; S.busy = true; render();
    S.claimFrom = 'card';
    var rec = { uid: S.user.uid, kind: 'card', cardId: c.id || '', cardName: c.name, dir: 'doctor_sends', status: 'pending', createdAt: Date.now(), exp: Date.now() + 10 * 60 * 1000 };
    DB.set('claims/' + S.code, rec).then(function () {
      S.busy = false; S.step = 'claim'; S.expired = false; render(); watchClaim(); startClaimTimers();
    }).catch(function (e) { S.busy = false; S.err = 'مقدرناش نحفظ الكود: ' + (e && (e.code || e.message) || e); render() });
  }

  function claimPhone() {
    var ph = ($('ph') && $('ph').value || '').replace(/[^\d]/g, '');
    if (!/^01[0125]\d{8}$/.test(ph) && !/^0[2-9]\d{7,8}$/.test(ph)) { S.err = 'اكتب رقم صحيح.'; render(); return }
    var DB = dbApi(); if (!DB) return;
    var hit = null;
    DATA.forEach(function (c) { if (!hit && c.phone) hit = c });
    var code = makeCode();
    var rec = { uid: S.user.uid, kind: 'phone', phone: encPhone(ph), dir: 'doctor_ping', status: 'pending', createdAt: Date.now(), exp: Date.now() + 10 * 60 * 1000 };
    DB.set('claims/' + code, rec).then(function () {
      S.code = code; S.card = { name: 'رقم ' + ph }; S.claimFrom = 'phone'; S.expired = false;
      S.step = 'wait'; S.msg = 'لو الرقم ده متسجل عندنا، هيوصلك تأكيد على واتساب.';
      S.claim = rec; render(); watchClaim(); startClaimTimers();
    }).catch(function (e) { S.err = 'مقدرناش نبدأ التحقق: ' + (e && (e.code || e.message) || e); render() });
  }

  function watchClaim() {
    var DB = dbApi(); if (!DB || !S.code) return;
    if (S._unwatch) { try { S._unwatch() } catch (e) {} }
    S._unwatch = DB.watch('claims/' + S.code, function (v) {
      S.claim = v || {};
      if (S.claim.status === 'verified') { finishLink(); return }
      render();
    });
  }

  function sendAdd() {
    var DB = dbApi(); if (!DB) return;
    var f = function (id) { var e = $(id); return e ? e.value.trim() : '' };
    if (!f('f_name') || !f('f_spec') || !f('f_area') || !f('f_phone')) { S.err = 'الاسم والتخصص والمركز والتليفون مطلوبين.'; render(); return }
    var rec = { uid: S.user.uid, name: f('f_name'), spec: f('f_spec'), area: f('f_area'), address: f('f_addr'), map: f('f_map'), phone: encPhone(f('f_phone')), hours: f('f_hours'), status: 'pending', createdAt: Date.now() };
    DB.push('requests', rec).then(function () {
      S.step = 'done'; S.msg = 'كارتك اتحفظ قيد المراجعة. مش هينشر غير بعد ما نراجعه.'; render();
    }).catch(function (e) { S.err = 'مقدرناش نحفظ: ' + (e && (e.code || e.message) || e); render() });
  }

  function saveProfile() {
    var DB = dbApi(); if (!DB) return;
    var f = function (id) { var e = $(id); return e ? e.value.trim() : '' };
    var ph = f('p_phone').replace(/[^\d]/g, '');
    var missing = [];
    if (!f('p_name')) missing.push('الاسم');
    if (!f('p_gender')) missing.push('الجنس');
    if (!/^01[0125]\d{8}$/.test(ph) && !/^0[2-9]\d{7,8}$/.test(ph)) missing.push('رقم تليفون صحيح');
    if (!f('p_birth')) missing.push('تاريخ الميلاد');
    if (!f('p_gov')) missing.push('المحافظة');
    if (!f('p_city')) missing.push('المدينة');
    if (missing.length) { S.err = 'ناقص: ' + missing.join(' · '); render(); return }
    var patch = { name: f('p_name'), gender: f('p_gender'), birth: f('p_birth'), gov: f('p_gov'), city: f('p_city'), updatedAt: Date.now() };
    if (ph) { patch.phone = encPhone(ph); if (S.prof.phone !== patch.phone) patch.phoneVerified = false }
    if (S.photo) patch.photo = S.photo;
    DB.update('users/' + S.user.uid + '/profile', patch).then(function () {
      S.prof = Object.assign({}, S.prof, patch);
      S.err = '';
      if (profComplete()) { S.step = 'done'; S.msg = 'تم حفظ بياناتك ✓ ملفك كامل دلوقتي وتقدر تربط كارتك.' }
      else { S.step = 'profile'; S.err = 'اتحفظ. فاضل تأكيد رقم التليفون عشان الملف يبقى كامل.' }
      render();
    }).catch(function (e) { S.err = 'مقدرناش نحفظ: ' + (e && (e.code || e.message) || e); render() });
  }

  /* تحقق من رقم التليفون من داخل الملف الشخصي */
  function startPhoneVerify() {
    var DB = dbApi(); if (!DB) return;
    var ph = (($('p_phone') || {}).value || '').replace(/[^\d]/g, '');
    if (!/^01[0125]\d{8}$/.test(ph) && !/^0[2-9]\d{7,8}$/.test(ph)) { S.err = 'اكتب رقم صحيح الأول.'; render(); return }
    var code = makeCode();
    var rec = { uid: S.user.uid, kind: 'phone', phone: encPhone(ph), dir: 'doctor_ping', status: 'pending', createdAt: Date.now(), exp: Date.now() + 10 * 60 * 1000 };
    DB.set('claims/' + code, rec).then(function () {
      S.verifyPhone = ph; S.code = code; S.claim = rec; S.claimFrom = 'profile'; S.err = ''; S.step = 'verifyphone'; S.expired = false; render();
      watchClaim(); startClaimTimers();
    }).catch(function (e) { S.err = 'مقدرناش نبدأ التحقق: ' + (e && (e.code || e.message) || e); render() });
  }

  function fallbackCopy(t) {
    try {
      var ta = document.createElement('textarea');
      ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    } catch (e) {}
  }

  function finishLink() {
    clearClaimTimers();
    if (S.claimFrom === 'profile' || S.claimFrom === 'signup') {
      var patch = { phoneVerified: true, updatedAt: Date.now() };
      if (S.verifyPhone) patch.phone = encPhone(S.verifyPhone);
      S.prof = Object.assign({}, S.prof, patch);
      var DB = dbApi();
      if (DB && DB.update && S.user) DB.update('users/' + S.user.uid + '/profile', patch).catch(function () {});
      S.step = 'profile'; S.err = '';
    } else if (S.claimFrom === 'phone') {
      S.linkedCard = '';
      S.step = 'done'; S.err = '';
      S.msg = 'تم تأكيد رقمك ✓';
    } else {
      S.linkedCard = (S.card && S.card.name) || '';
      S.step = 'done'; S.err = '';
      S.msg = 'تم ربط الكارت بحسابك ✓ أي تعديل على بيانات الكارت بيتحول للمراجعة الأول.';
    }
    render();
  }

  function clearClaimTimers() {
    if (S._expT) { clearTimeout(S._expT); S._expT = null }
    if (S._simT) { clearTimeout(S._simT); S._simT = null }
  }

  function startClaimTimers() {
    clearClaimTimers();
    S.expired = false;
    S._expT = setTimeout(function () {
      if ((S.step === 'claim' || S.step === 'verifyphone' || S.step === 'wait') && !(S.claim && S.claim.status === 'verified')) { S.expired = true; render() }
    }, 10 * 60 * 1000);
    if (DEMO) {
      S._simT = setTimeout(function () {
        if (S.step === 'claim' || S.step === 'verifyphone' || S.step === 'wait') {
          if (!S.claim) S.claim = {};
          S.claim.status = 'verified';
          finishLink();
        }
      }, 8000);
    }
  }

  function bind() {
    var on = function (id, fn) { var e = $(id); if (e) e.onclick = fn };
    on('gbtn', signIn);
    on('signPhoneGo', signInPhone);
    on('toSearch', function () { if (!profComplete()) { S.step = 'profile'; S.err = 'كمّل ملفك الأول — «ده كارتّي» بيفتح بعد ما الملف يبقى كامل.'; render(); return } S.step = 'search'; S.err = ''; render() });
    on('toAdd', function () { if (!profComplete()) { S.step = 'profile'; S.err = 'كمّل ملفك الأول — «أضف كارت جديد» بيفتح بعد ما الملف يبقى كامل.'; render(); return } S.step = 'add'; S.err = ''; render() });
    on('vphone', startPhoneVerify);
    on('backProf', function () { S.step = 'profile'; S.err = ''; render() });
    on('toProfile', function () { loadProfile().then(function () { S.step = 'profile'; render() }) });
    on('go', function () { S.q = ($('q') || {}).value || ''; doSearch() });
    on('goPhone', claimPhone);
    on('back', function () { S.step = 'home'; S.err = ''; render() });
    on('home', function () { S.step = 'home'; S.err = ''; render() });
    on('reclaim', function () { if (S.card) claimCard(S.card.name) });
    on('copyCode', function () {
      var t = String(S.code || '');
      var done = function () { S.err = 'اتنسخ ✓'; render() };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(done).catch(function () { fallbackCopy(t); done() }) }
        else { fallbackCopy(t); done() }
      } catch (e) { fallbackCopy(t); done() }
    });
    on('sendAdd', sendAdd);
    on('saveProf', saveProfile);
    document.querySelectorAll('[data-claim]').forEach(function (b) { b.onclick = function () { claimCard(b.getAttribute('data-claim')) } });
    var ph = $('p_photo');
    if (ph) ph.onchange = function () {
      var file = ph.files && ph.files[0]; if (!file) return;
      var img = new Image(), fr = new FileReader();
      fr.onload = function () {
        img.onload = function () {
          var c = document.createElement('canvas'), n = 96; c.width = n; c.height = n;
          var ctx = c.getContext('2d'), s = Math.min(img.width, img.height);
          ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, n, n);
          S.photo = c.toDataURL('image/jpeg', 0.72); render();
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    };
  }

  /* ===== تشغيل ===== */
  function boot() {
    if (DEMO) {
      loadCards().then(function () {
        var DB = demoDB();
        return DB.get('users/demo/profile').then(function (v) {
          if (v && v.name) {
            S.user = { uid: 'demo', name: v.name, email: '', anon: true };
            return loadProfile().then(function () { S.step = profComplete() ? 'home' : 'profile'; render() });
          }
          S.user = null; S.step = 'signin'; render();
        });
      });
      return;
    }
    var MA = auth();
    var ready = (MA && MA.ready) ? MA.ready() : Promise.resolve();
    ready.then(function (u) { S.user = u || (MA && MA.user()); return loadCards() }).then(function () {
      if (S.user) { return loadProfile().then(function () { S.step = profComplete() ? 'home' : 'profile' }) }
    }).catch(function () {}).then(render);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
