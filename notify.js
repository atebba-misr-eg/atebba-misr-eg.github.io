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

  var CARD_CSS = '#npc{position:fixed;inset:0;z-index:100000;background:rgba(3,20,17,.74);display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl;font-family:inherit}' +
    '#npc .npc-card{position:relative;width:100%;max-width:340px;background:#0B3A32;color:#fff;border:1px solid #1E5A4E;border-radius:20px;padding:22px 18px 16px;text-align:center;box-shadow:0 20px 50px #0006}' +
    '#npc .npc-x{position:absolute;top:8px;left:8px;width:36px;height:36px;border:0;border-radius:12px;background:#ffffff1a;color:#cfe6df;font-size:18px;font-weight:800;cursor:pointer;line-height:1}' +
    '#npc .npc-ic{width:54px;height:54px;border-radius:16px;background:rgba(127,223,191,.16);color:#7FDFBF;display:grid;place-items:center;margin:2px auto 12px}' +
    '#npc h2{margin:0 0 8px;font-size:18px;font-weight:800;line-height:1.4}' +
    '#npc p{margin:0 0 16px;font-size:13.5px;line-height:1.65;color:#BFD8D0}' +
    '#npc button{font:inherit;width:100%;border:0;border-radius:14px;font-weight:800;cursor:pointer}' +
    '#npc .npc-p{background:#7FDFBF;color:#062A24;font-size:15px;padding:14px;min-height:48px}' +
    '#npc .npc-p[disabled]{opacity:.65;cursor:default}' +
    '#npc .npc-s{background:transparent;color:#BFD8D0;font-size:14px;padding:12px;margin-top:4px;min-height:44px}';

  var BELL = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';

  function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function isStandalone() {
    try {
      if (window.navigator.standalone) return true;
      return window.matchMedia('(display-mode: standalone)').matches;
    } catch (e) { return false; }
  }
  function card(reg) {
    var d = document, old = d.getElementById('npc');
    if (old) old.remove();
    if (!d.getElementById('npcstyle')) {
      var st = d.createElement('style');
      st.id = 'npcstyle'; st.textContent = CARD_CSS; d.head.appendChild(st);
    }
    var wrap = d.createElement('div');
    wrap.id = 'npc';
    wrap.innerHTML = '<div class="npc-card" role="dialog" aria-modal="true" aria-labelledby="npct">' +
      '<button class="npc-x" type="button" aria-label="إغلاق">×</button>' +
      '<div class="npc-ic">' + BELL + '</div>' +
      '<h2 id="npct">فعّل إشعارات ميعادك</h2>' +
      '<p>هنبعتلك أول ما ينزل دكتور جديد أو تحديث في الدليل. تقدر تقفلها في أي وقت.</p>' +
      '<button class="npc-p" type="button">فعّل الإشعارات</button>' +
      '<button class="npc-s" type="button">مش دلوقتى</button>' +
      '</div>';
    d.body.appendChild(wrap);
    function close() {
      wrap.remove();
      d.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    d.addEventListener('keydown', onKey);
    wrap.querySelector('.npc-x').onclick = close;
    wrap.querySelector('.npc-s').onclick = close;
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    var p = wrap.querySelector('.npc-p');
    p.onclick = function () {
      p.disabled = true; p.textContent = 'بنجهّز…';
      Notification.requestPermission().then(function (res) {
        if (res === 'granted') {
          return subscribe(reg).then(function () { close(); }, function () { close(); retryBar(reg); });
        }
        close();
      }).catch(function () { close(); });
    };
  }

  /* واجهة بسيطة للاستخدام من شاشة الترحيب */
  window.MiadakPush = {
    state: function () { return (typeof Notification !== 'undefined') ? Notification.permission : 'unsupported' },
    enable: function () {
      return navigator.serviceWorker.register('./sw.js').then(function (reg) {
        return Notification.requestPermission().then(function (res) {
          if (res !== 'granted') return { ok: false, state: res };
          return subscribe(reg).then(function () { return { ok: true, state: 'granted' } },
            function () { return { ok: false, state: 'error' } });
        });
      });
    }
  };

  navigator.serviceWorker.register('./sw.js').then(function (reg) {
    if (window.__miadakOnbOpen) return;
    if (Notification.permission === 'granted') { subscribe(reg).catch(function () { retryBar(reg); }); return; }
    if (Notification.permission === 'denied') return;
    if (!isIOS() || isStandalone()) { card(reg); return; }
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
