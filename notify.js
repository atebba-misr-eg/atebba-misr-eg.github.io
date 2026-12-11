/* ميعادك — تفعيل الإشعارات الفورية في المتصفح (Web Push) */
(function () {
  var PUB = 'BF670OSj3rmUPZWYnh_JDIvdMn7BD7uIG5bZzb3zOvZKXAssvw--UPM52_Mhqpo0R_tvodet353Aeci3vKC-I8Y';
  var DB = 'https://miadak-default-rtdb.firebaseio.com';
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
    var id = ls.getItem('miadak_push_id');
    if (!id) { id = 's' + Math.random().toString(36).slice(2) + Date.now().toString(36); ls.setItem('miadak_push_id', id); }
    fetch(DB + '/subs/' + id + '.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ e: sub.endpoint, k: sub.toJSON ? sub.toJSON().keys : null, t: Date.now() })
    }).catch(function () {});
  }

  function subscribe(reg) {
    return reg.pushManager.getSubscription().then(function (sub) {
      if (sub) { save(sub); return sub; }
      return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key() }).then(function (s) { save(s); return s; });
    });
  }

  navigator.serviceWorker.register('./sw.js').then(function (reg) {
    if (Notification.permission === 'granted') { subscribe(reg).catch(function () {}); return; }
    if (Notification.permission === 'denied') return;
    if (ls.getItem('miadak_push_no')) return;
    show(reg);
  }).catch(function () {});

  function show(reg) {
    var d = document, st = d.createElement('style');
    st.textContent = '#np{position:fixed;left:10px;right:10px;bottom:12px;z-index:80;background:#0f766e;color:#fff;border-radius:14px;padding:10px 12px;display:flex;gap:8px;align-items:center;font-family:inherit;direction:rtl;box-shadow:0 6px 20px #0b1f1d55}#np b{flex:1;font-size:13px;line-height:1.5;font-weight:800}#np button{font:inherit;font-weight:800;font-size:13px;border:0;border-radius:10px;padding:8px 12px;cursor:pointer}#np .g{background:#fff;color:#0f766e}#np .x{background:#ffffff33;color:#fff;width:30px;padding:8px 0}';
    d.head.appendChild(st);
    var el = d.createElement('div');
    el.id = 'np';
    el.innerHTML = '<b>تفعّل إشعارات ميعادك؟ أول ما ينزل جديد هيوصلك على طول.</b><button class="g" type="button">فعّل</button><button class="x" type="button" aria-label="لاحقًا">×</button>';
    d.body.appendChild(el);
    el.querySelector('.g').onclick = function () {
      Notification.requestPermission().then(function (p) {
        el.remove();
        if (p === 'granted') subscribe(reg).catch(function () {});
        else ls.setItem('miadak_push_no', '1');
      });
    };
    el.querySelector('.x').onclick = function () { el.remove(); ls.setItem('miadak_push_no', '1'); };
  }
})();
