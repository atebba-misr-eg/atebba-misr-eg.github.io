/* ميعادك — تفعيل الإشعارات الفورية في المتصفح (Web Push) */
(function () {
  var PUB = 'BF670OSj3rmUPZWYnh_JDIvdMn7BD7uIG5bZzb3zOvZKXAssvw--UPM52_Mhqpo0R_tvodet353Aeci3vKC-I8Y';
  var API = 'https://miadak-subs.rizkm781.workers.dev';
  var ls = window.localStorage;
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return;

  function key() {
    var s = (PUB + '').replace(/-/g, '+').replace(/_/g, '/');
    var pad = s.length % 4 ? '='.repeat(4 - (s.length % 4)) : '';
    var raw = atob(s + pad);
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  function save(sub) {
    var j = sub.toJSON ? sub.toJSON() : {};
    var k = (j && j.keys) || {};
    return fetch(API + '/sub', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ e: sub.endpoint, k: { p256dh: k.p256dh, auth: k.auth } })
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error('HTTP ' + r.status + (t ? ' ' + t : '')) });
      return r.json().catch(function () { return {} });
    }).then(function (data) {
      try { ls.removeItem('miadak_push_err'); } catch (e) {}
      return data;
    }).catch(function (err) {
      var msg = (err && err.message) ? err.message : String(err);
      try { console.warn('[ميعادك] تسجيل الإشعارات فشل: ' + msg); } catch (e) {}
      try { ls.setItem('miadak_push_err', msg); } catch (e) {}
      throw err;
    });
  }

  function subscribe(reg) {
    return reg.pushManager.getSubscription().then(function (sub) {
      if (sub) return save(sub).then(function () { return sub; });
      return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key() })
        .then(function (s) { return save(s).then(function () { return s; }); });
    });
  }

  var CSS = '#np{position:fixed;left:10px;right:10px;bottom:12px;z-index:80;background:#0f766e;color:#fff;border-radius:14px;padding:10px 12px;display:flex;gap:8px;align-items:center;font-family:inherit;direction:rtl;box-shadow:0 6px 20px #0b1f1d55}#np b{flex:1;font-size:13px;line-height:1.5;font-weight:800}#np button{font:inherit;font-weight:800;font-size:13px;border:0;border-radius:10px;padding:8px 12px;cursor:pointer}#np .g{background:#fff;color:#0f766e}#np .x{background:#ffffff33;color:#fff;width:30px;padding:8px 0}';

  function bar(text, btnText, onClick, dismissible) {
    var d = document, old = d.getElementById('np');
    if (old) old.remove();
    if (!d.getElementById('npstyle')) {
      var st = d.createElement('style');
      st.id = 'npstyle'; st.textContent = CSS; d.head.appendChild(st);
    }
    var el = d.createElement('div');
    el.id = 'np';
    el.innerHTML = '<b>' + text + '</b><button class="g" type="button">' + btnText + '</button>' +
      (dismissible ? '<button class="x" type="button" aria-label="لاحقًا">×</button>' : '');
    d.body.appendChild(el);
    el.querySelector('.g').onclick = onClick;
    if (dismissible) el.querySelector('.x').onclick = function () { el.remove(); ls.setItem('miadak_push_no', '1'); };
    return el;
  }

  function retryBar(reg) {
    bar('الإشعارات مش متسجّلة على الجهاز ده.', 'إعادة المحاولة', function () {
      var el = document.getElementById('np');
      if (el) el.remove();
      subscribe(reg).catch(function () { setTimeout(function () { retryBar(reg); }, 800); });
    }, true);
  }

  navigator.serviceWorker.register('./sw.js').then(function (reg) {
    if (Notification.permission === 'granted') { subscribe(reg).catch(function () { retryBar(reg); }); return; }
    if (Notification.permission === 'denied') return;
    if (ls.getItem('miadak_push_no')) return;
    bar('تفعّل إشعارات ميعادك؟ أول ما ينزل جديد هيوصلك على طول.', 'فعّل', function () {
      var el = document.getElementById('np');
      Notification.requestPermission().then(function (p) {
        if (el) el.remove();
        if (p === 'granted') subscribe(reg).catch(function () { retryBar(reg); });
        else ls.setItem('miadak_push_no', '1');
      });
    }, true);
  }).catch(function () {});
})();
