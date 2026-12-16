/* ميعادك — تحديث حقيقى: زرار 🔄 + سحب لتحت (pull-to-refresh) + تجاهل الكاش */
(function(){
  if(window.__miadakRefresh) return;
  window.__miadakRefresh = 1;

  function hard(){
    var done = false;
    function go(){
      if(done) return; done = true;
      try{
        var base = location.href.split('#')[0].split('?')[0];
        location.replace(base + '?v=' + Date.now() + (location.hash || ''));
      }catch(e){ location.reload(); }
    }
    var jobs = [];
    try{ if(window.caches && caches.keys) jobs.push(caches.keys().then(function(ks){ return Promise.all(ks.map(function(k){ return caches.delete(k); })); })); }catch(e){}
    try{ if(navigator.serviceWorker && navigator.serviceWorker.getRegistrations) jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){ return Promise.all(rs.map(function(r){ return r.unregister(); })); })); }catch(e){}
    try{ Promise.all(jobs.map(function(j){ return j.catch(function(){}); })).then(go, go); }catch(e){ go(); }
    setTimeout(go, 900);
  }
  window.__miadakHardRefresh = hard;

  /* 1) زرار التحديث فى الشريط العلوى (بيتبنى جوه الهيدر، والكليك متفوّض عشان يفضل شغال بعد أى re-render) */
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('#rf,[data-refresh]');
    if(!b) return;
    e.preventDefault(); e.stopPropagation();
    b.classList.add('spin');
    hard();
  }, true);

  /* 2) سحب لتحت = تحديث (شغال جوه الـWebView كمان) */
  var st = document.createElement('style');
  st.textContent = '#ptr{position:fixed;top:0;left:0;right:0;height:56px;display:flex;align-items:center;justify-content:center;gap:8px;font-family:inherit;font-size:13px;font-weight:800;color:#0f766e;background:#e8f3f1;border-bottom:1px solid #d5e8e4;transform:translateY(-100%);transition:transform .18s ease;z-index:90;pointer-events:none}#ptr.on{transform:translateY(0)}#ptr.ready{background:#d3efe9}#ptr .sp{display:inline-block;width:16px;height:16px;border:2px solid #0f766e;border-top-color:transparent;border-radius:50%;animation:ptrs .7s linear infinite}@keyframes ptrs{to{transform:rotate(360deg)}}#rf{width:42px;height:42px;border-radius:13px;background:rgba(var(--mint-rgb),.14);border:1px solid rgba(var(--mint-rgb),.30);display:grid;place-items:center;padding:0;color:var(--text);cursor:pointer;-webkit-tap-highlight-color:transparent}#rf svg{display:block}#rf.spin{animation:rfspin .6s linear infinite}@keyframes rfspin{to{transform:rotate(360deg)}}';
  document.head.appendChild(st);

  var ptr = null;
  function bar(){
    if(ptr) return ptr;
    ptr = document.createElement('div');
    ptr.id = 'ptr';
    ptr.innerHTML = '<span class="sp"></span><span class="tx">اسحب لتحت للتحديث</span>';
    document.body.appendChild(ptr);
    return ptr;
  }
  var y0 = null, pull = 0, busy = false;
  function blocked(){
    if(document.getElementById('sheet') && document.getElementById('sheet').classList.contains('on')) return true;
    var p = document.getElementById('askp'); if(p && p.classList.contains('on')) return true;
    var q = document.getElementById('qs'); if(q && !q.hidden) return true;
    return false;
  }
  document.addEventListener('touchstart', function(e){
    if(busy || e.touches.length !== 1 || blocked()) { y0 = null; return; }
    if((window.scrollY || document.documentElement.scrollTop || 0) > 0){ y0 = null; return; }
    y0 = e.touches[0].clientY; pull = 0;
  }, {passive:true});
  document.addEventListener('touchmove', function(e){
    if(y0 == null || busy) return;
    if((window.scrollY || 0) > 0){ y0 = null; return; }
    var dy = e.touches[0].clientY - y0;
    if(dy <= 0){ pull = 0; bar().classList.remove('on','ready'); return; }
    if(dy > 8){ try{ e.preventDefault(); }catch(err){} }
    pull = dy;
    var b = bar();
    b.classList.add('on');
    b.classList.toggle('ready', dy >= 70);
    b.querySelector('.tx').textContent = dy >= 70 ? 'سيب علشان يحدّث' : 'اسحب لتحت للتحديث';
  }, {passive:false});
  document.addEventListener('touchend', function(){
    if(y0 == null) return;
    var dy = pull; y0 = null; pull = 0;
    var b = bar();
    if(dy >= 70){
      busy = true;
      b.classList.add('on'); b.classList.remove('ready');
      b.querySelector('.tx').textContent = 'بيحدّث...';
      hard();
    } else {
      b.classList.remove('on','ready');
    }
  }, {passive:true});

  /* 3) بعد التحديث نشيل ?v= من العنوان */
  try{ if(location.search.indexOf('v=') > -1 && history.replaceState) history.replaceState(null, '', location.pathname + location.hash); }catch(e){}
})();
