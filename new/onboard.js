/* ميعادك — شاشة الترحيب (أول فتح): تفعيل الإشعارات + تسجيل طبيب/زائر + كمّل من غير حساب.
   تظهر مرة واحدة بس (localStorage)، وبتتخزن كمان على حساب المستخدم لو مسجل. */
(function () {
  if (window.__miadakOnboard) return;
  window.__miadakOnboard = 1;

  var LS = 'miadak_onb1';
  var TITLE = 'أهلاً بيك في ميعادك';
  var SUB = 'دليل أطباء وصيدليات ومعامل الشرقية. اختار اللي يناسبك — الدليل مفتوح للزوار برضه.';

  function lsGet() { try { return localStorage.getItem(LS) } catch (e) { return '1' } }
  function lsSet() { try { localStorage.setItem(LS, '1') } catch (e) {} }
  function signedIn() { try { return !!(window.MiadakAuth && window.MiadakAuth.user && window.MiadakAuth.user()) } catch (e) { return false } }
  function pushState() { try { return (window.MiadakPush && window.MiadakPush.state) ? window.MiadakPush.state() : 'unsupported' } catch (e) { return 'unsupported' } }

  var CSS = ''
    + '#onb{position:fixed;inset:0;z-index:100002;background:rgba(3,20,17,.78);display:flex;align-items:flex-end;justify-content:center;padding:0;direction:rtl;font-family:inherit}'
    + '#onb .ob{width:100%;max-width:520px;background:var(--bg,#fff);border-radius:22px 22px 0 0;padding:20px 16px calc(20px + env(safe-area-inset-bottom));box-shadow:0 -18px 50px #0005}'
    + '#onb .ob-ic{width:56px;height:56px;border-radius:18px;background:rgba(20,184,166,.14);color:#0f766e;display:grid;place-items:center;margin:0 auto 12px}'
    + '#onb h2{margin:0 0 6px;font-size:19px;text-align:center;color:#0f3f3a}'
    + '#onb .ob-sub{margin:0 0 16px;font-size:13.5px;line-height:1.65;text-align:center;color:#5b7a75}'
    + '#onb button{font:inherit;width:100%;border:0;border-radius:15px;font-weight:800;cursor:pointer;min-height:50px;margin:0 0 9px}'
    + '#onb .ob-p{background:linear-gradient(135deg,#14b8a6,#0f766e);color:#fff;font-size:15px}'
    + '#onb .ob-p[disabled]{opacity:.7;cursor:default}'
    + '#onb .ob-d{background:var(--card,#f3f7f6);color:#0f3f3a;font-size:15px;border:1px solid var(--line,#e2ece9)}'
    + '#onb .ob-v{background:var(--card,#f3f7f6);color:#0f3f3a;font-size:15px;border:1px solid var(--line,#e2ece9)}'
    + '#onb .ob-s{background:transparent;color:#7d9490;font-size:13.5px;min-height:42px;margin:2px 0 0}'
    + '#onb .ob-note{font-size:12px;color:#7d9490;text-align:center;margin:6px 0 0}'
    + '#onb .ob-ok{display:flex;align-items:center;justify-content:center;gap:6px;font-size:13px;color:#0f766e;font-weight:800;margin:0 0 10px}';

  function el(t, c, h) { var d = document.createElement(t); if (c) d.className = c; if (h != null) d.innerHTML = h; return d; }

  function close() {
    lsSet();
    var w = document.getElementById('onb'); if (w) w.remove(); window.__miadakOnbOpen = 0;
    try {
      var MA = window.MiadakAuth;
      if (MA && MA.user && MA.user() && MA.notifications) { /* علامة على الحساب */ }
      if (MA && MA.saveProfile) MA.saveProfile({ onboardedAt: Date.now() });
    } catch (e) {}
  }

  function build() {
    var st = document.getElementById('onbstyle');
    if (!st) { st = el('style'); st.id = 'onbstyle'; st.textContent = CSS; document.head.appendChild(st); }
    var w = el('div'); w.id = 'onb'; window.__miadakOnbOpen = 1;
    var granted = pushState() === 'granted';
    w.innerHTML = '<div class="ob" role="dialog" aria-modal="true" aria-labelledby="obt">'
      + '<div class="ob-ic">' + BELL_SVG + '</div>'
      + '<h2 id="obt">' + TITLE + '</h2>'
      + '<p class="ob-sub">' + SUB + '</p>'
      + (granted ? '<div class="ob-ok">✓ الإشعارات مفعّلة</div>' : '<button class="ob-p" type="button" id="obpush">فعّل الإشعارات</button>')
      + '<button class="ob-d" type="button" id="obdoc">سجل كطبيب</button>'
      + '<button class="ob-v" type="button" id="obvis">سجل كزائر</button>'
      + '<button class="ob-s" type="button" id="obskip">كمّل من غير حساب</button>'
      + '</div>';
    document.body.appendChild(w);

    var pb = document.getElementById('obpush');
    if (pb) pb.onclick = function () {
      pb.disabled = true; pb.textContent = 'بنجهّز…';
      var p = (window.MiadakPush && window.MiadakPush.enable) ? window.MiadakPush.enable() : Promise.resolve({ ok: false });
      p.then(function (r) {
        if (r && r.ok) { pb.outerHTML = '<div class="ob-ok">✓ الإشعارات مفعّلة</div>'; }
        else { pb.disabled = false; pb.textContent = pushState() === 'denied' ? 'الإشعارات مرفوضة من إعدادات المتصفح' : 'فعّل الإشعارات'; }
      }).catch(function () { pb.disabled = false; pb.textContent = 'فعّل الإشعارات'; });
    };
    document.getElementById('obdoc').onclick = function () { close(); location.href='/doctor/' };
    document.getElementById('obvis').onclick = function () { close(); goAcc('visitor') };
    document.getElementById('obskip').onclick = close;
  }

  function goAcc(role) {
    try {
      var n = document.querySelector('[data-nav="acc"]');
      if (n) { n.click(); }
      setTimeout(function () {
        var b = document.querySelector('[data-role="' + role + '"]');
        if (b) b.click();
      }, 80);
    } catch (e) {}
  }

  var BELL_SVG = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/></svg>';

  function maybeShow() {
    if (lsGet()) return;
    if (signedIn()) { lsSet(); return; }
    if (/[?&]noob=1/.test(location.search)) return;
    build();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(maybeShow, 900) });
  else setTimeout(maybeShow, 900);
})();
