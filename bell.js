/* ميعادك — جرس الإشعارات: كل الإشعارات العامة اللى اتبعتت، من غير تسجيل دخول */
(function(){
  if(window.__miadakBell) return;
  window.__miadakBell = 1;

  var WORKER = 'https://miadak-push.rizkm781.workers.dev';
  var FEEDS = ['/notifications-feed.json', '/push.json', WORKER + '/feed'];
  var SEEN = 'miadak_bell_seen_ts';
  var SITE = 'https://atebba-misr-eg.github.io';

  var st = document.createElement('style');
  st.textContent =
   '#nb{position:relative;width:42px;height:42px;border-radius:13px;background:rgba(var(--mint-rgb),.14);border:1px solid rgba(var(--mint-rgb),.30);display:grid;place-items:center;padding:0;color:var(--text);cursor:pointer;-webkit-tap-highlight-color:transparent}#nb svg{display:block}'+
   '#nb .dot{position:absolute;top:5px;left:6px;width:9px;height:9px;border-radius:50%;background:#e5484d;box-shadow:0 0 0 2px var(--bg);display:none}#nb.has .dot{display:block}'+
   '#nbs{position:fixed;inset:0;z-index:95;background:#04231fcc;display:none;align-items:flex-end;justify-content:center}#nbs.on{display:flex}'+
   '#nbs .nd{background:var(--card);width:100%;max-width:560px;max-height:82vh;border-radius:20px 20px 0 0;display:flex;flex-direction:column;direction:rtl;font-family:inherit;overflow:hidden}'+
   '#nbs .nh{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px;background:linear-gradient(135deg,#14b8a6,#0f766e);color:#fff;font-weight:800;font-size:15px}'+
   '#nbs .nh button{border:0;background:#ffffff33;color:#fff;border-radius:10px;padding:7px 12px;font:700 13px inherit;font-family:inherit;cursor:pointer}'+
   '#nbs .nl{flex:1;overflow:auto;padding:10px 12px 16px;background:var(--bg)}'+
   '#nbs .ni{display:block;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:11px 12px;margin:0 0 9px;text-decoration:none;color:inherit;-webkit-tap-highlight-color:transparent}'+
   '#nbs .ni:active{opacity:.72}'+
   '#nbs .ni b{display:block;font-size:14.5px;color:#0f3f3a;margin:0 0 3px}'+
   '#nbs .ni p{margin:0;font-size:13.5px;line-height:1.6;color:#3d5350;white-space:pre-wrap}'+
   '#nbs .ni .t{display:block;margin-top:6px;font-size:11.5px;color:#8a9a98;font-weight:700}'+
   '#nbs .ni .o{display:block;margin-top:7px;font-size:12.5px;color:#0f766e;font-weight:800}'+
   '#nbs .ne{padding:26px 14px;text-align:center;color:#6b8480;font-size:14px;font-weight:700}'+
   '#nbs .na{font-size:12.5px;color:#8a9a98;text-align:center;padding:6px 0 2px;font-weight:700}'+
   '#nb .cnt{position:absolute;top:-3px;left:-3px;min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:#e5484d;color:#fff;font:800 11px/17px system-ui,sans-serif;text-align:center;box-shadow:0 0 0 2px var(--bg);display:none}'+
   '#nbs .psec{margin:0 0 4px}'+
   '#nbs .phead{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 2px 8px;font-size:13px;font-weight:800;color:#0f3f3a}'+
   '#nbs .phead button{border:0;background:transparent;color:#0f766e;font:800 12.5px inherit;font-family:inherit;cursor:pointer;padding:4px 2px}'+
   '#nbs .pi{display:block;position:relative;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:11px 12px;margin:0 0 9px;text-decoration:none;color:inherit;cursor:pointer}'+
   '#nbs .pi.unread{border-color:rgba(20,184,166,.55);box-shadow:inset 3px 0 0 0 #14b8a6}'+
   '#nbs .pi b{display:block;font-size:14.5px;color:#0f3f3a;margin:0 0 3px}'+
   '#nbs .pi p{margin:0;font-size:13.5px;line-height:1.6;color:#3d5350;white-space:pre-wrap}'+
   '#nbs .pi .t{display:block;margin-top:6px;font-size:11.5px;color:#8a9a98;font-weight:700}'+
   '#nbs .inv{background:var(--card);border:1px dashed rgba(20,184,166,.55);border-radius:14px;padding:14px;margin:2px 0 12px;text-align:center}'+
   '#nbs .inv b{display:block;font-size:14.5px;color:#0f3f3a;margin:0 0 4px}'+
   '#nbs .inv p{margin:0 0 10px;font-size:13px;color:#3d5350;line-height:1.6}'+
   '#nbs .inv button{border:0;background:linear-gradient(135deg,#14b8a6,#0f766e);color:#fff;border-radius:12px;padding:11px 16px;font:800 13.5px inherit;font-family:inherit;cursor:pointer}'+
   '#nbs .sep{display:flex;align-items:center;gap:8px;margin:10px 2px 8px;color:#8a9a98;font-size:12px;font-weight:800}'+
   '#nbs .sep:before,#nbs .sep:after{content:"";flex:1;height:1px;background:var(--line)}';
  document.head.appendChild(st);

  function el(tag, cls, html){var d=document.createElement(tag); if(cls)d.className=cls; if(html!=null)d.innerHTML=html; return d;}

  var sheet = el('div'); sheet.id='nbs';
  sheet.innerHTML='<div class="nd"><div class="nh"><span>الإشعارات</span><button type="button" id="nbx">إغلاق</button></div><div class="nl"><div id="npl"></div><div class="sep">إشعارات ميعادك العامة</div><div id="nbl"><div class="ne">بيحمّل الإشعارات...</div></div></div></div>';
  document.body.appendChild(sheet);

  var personal = [], pUnsub = null;

  function MA(){ return window.MiadakAuth || null }
  function signedIn(){ try { var m = MA(); return !!(m && m.user && m.user()) } catch(e){ return false } }
  function unreadCount(){ return personal.filter(function(n){ return !n.read }).length }

  function countBadge(){
    var b = document.getElementById('nb'); if(!b) return;
    var c = b.querySelector('.cnt');
    if(!c){ c = el('span','cnt'); b.appendChild(c) }
    var n = signedIn() ? unreadCount() : 0;
    if(n > 0){ c.textContent = n > 9 ? '9+' : String(n); c.style.display = 'grid'; b.classList.add('has') }
    else { c.textContent = ''; c.style.display = 'none'; if(signedIn()) b.classList.remove('has') }
  }

  function pItem(n){
    var t = fmt(n.ts ? new Date(n.ts).toISOString() : '');
    var cls = 'pi' + (n.read ? '' : ' unread');
    return '<div class="'+cls+'" data-nid="'+esc(n.id)+'"'+(n.url?' data-nurl="'+esc(n.url)+'"':'')+'>'+
      '<b>'+esc(n.title)+'</b>'+(n.body?'<p>'+esc(n.body)+'</p>':'')+(t?'<span class="t">'+esc(t)+'</span>':'')+'</div>';
  }

  function paintPersonal(){
    var box = document.getElementById('npl');
    if(!box) return;
    if(!signedIn()){
      box.innerHTML = '<div class="inv"><b>إشعاراتك على ميعادك</b><p>سجّل بجوجل عشان يوصلك هنا أي جديد يخص كارتك أو الأماكن اللي بتتابعها.</p><button type="button" id="nbsign">سجّل بجوجل</button></div>';
      return;
    }
    if(!personal.length){
      box.innerHTML = '<div class="psec"><div class="phead"><span>إشعاراتك</span></div><div class="ne">مفيش إشعارات لسه.</div></div>';
      return;
    }
    var un = unreadCount();
    box.innerHTML = '<div class="psec"><div class="phead"><span>إشعاراتك'+(un?' · '+un+' جديد':'')+'</span>'+(un?'<button type="button" id="npall">تحديد الكل كمقروء</button>':'')+'</div>'+
      personal.map(pItem).join('')+'</div>';
  }

  function loadPersonal(){
    var m = MA();
    if(!m || !m.notifications){ personal = []; paintPersonal(); countBadge(); return Promise.resolve() }
    if(!signedIn()){ personal = []; paintPersonal(); countBadge(); return Promise.resolve() }
    if(pUnsub){ try{ pUnsub() }catch(e){} pUnsub = null }
    pUnsub = m.notifications.watch(function(list){ personal = list || []; paintPersonal(); countBadge(); });
    return m.notifications.list().then(function(list){ personal = list || []; paintPersonal(); countBadge() }).catch(function(){});
  }

  function seenTs(){ try{ return String(localStorage.getItem(SEEN)||'') }catch(e){ return '' } }
  function setSeen(ts){ try{ if(ts) localStorage.setItem(SEEN, String(ts)) }catch(e){} }

  function safeUrl(u){
    var s = (typeof u === 'string') ? u : '';
    if(!s) return '';
    if(s.charAt(0) === '/') return s;
    if(s.indexOf(SITE + '/') === 0) return s;
    return '';
  }

  function fmt(ts){
    if(!ts) return '';
    var d = new Date(ts);
    if(isNaN(d.getTime())) return '';
    try{
      var now = new Date();
      var c = new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'});
      var day = c.format(d), today = c.format(now);
      var y = new Date(now.getTime()-86400000), yday = c.format(y);
      var hm = new Intl.DateTimeFormat('ar-EG',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit',hour12:true}).format(d);
      if(day===today) return 'النهاردة '+hm;
      if(day===yday) return 'إمبارح '+hm;
      var dm = new Intl.DateTimeFormat('ar-EG',{timeZone:'Africa/Cairo',day:'2-digit',month:'long'}).format(d);
      return dm+' · '+hm;
    }catch(e){ return ''; }
  }

  function norm(x){
    var ts = String(x.ts||'');
    var t = Date.parse(ts);
    return {
      id: Number(x.id)||0,
      title: String(x.title||''),
      body: String(x.body||''),
      url: safeUrl(x.url) || '/',
      ts: ts,
      t: isFinite(t) ? t : 0
    };
  }

  function items(j){
    var a = (j && j.items) ? j.items.slice() : (Array.isArray(j)? j.slice() : []);
    return a.filter(function(x){ return x && (x.title || x.body) }).map(norm);
  }

  function paint(list){
    var box = document.getElementById('nbl');
    if(!box) return;
    if(!list.length){ box.innerHTML='<div class="ne">مفيش إشعارات لسه.</div>'; return; }
    box.innerHTML = list.map(function(n){
      var t = fmt(n.ts);
      return '<a class="ni" href="'+esc(n.url)+'"><b>'+esc(n.title)+'</b>'+(n.body?'<p>'+esc(n.body)+'</p>':'')+(t?'<span class="t">'+esc(t)+'</span>':'')+'<span class="o">افتح في ميعادك ←</span></a>';
    }).join('') + '<div class="na">إشعارات ميعادك العامة — مفيش أى بيانات شخصية.</div>';
  }
  function esc(s){ return String(s||'').replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] }) }

  function load(){
    return Promise.all(FEEDS.map(function(u){
      return fetch(u+"?t="+Date.now(),{cache:"no-store"}).then(function(r){ return r.ok? r.json(): null }).catch(function(){ return null });
    })).then(function(res){
      var all=[];
      res.forEach(function(j){ all=all.concat(items(j)) });
      all.sort(function(a,b){ return b.t - a.t || (b.id - a.id) });
      var seen={}, out=[];
      all.forEach(function(x){ var k=String(x.title)+'|'+String(x.ts); if(seen[k])return; seen[k]=1; out.push(x) });
      return out.slice(0, 40);
    });
  }

  function badge(list){
    var b = document.getElementById('nb');
    if(!b) return;
    if(signedIn()){ countBadge(); return }
    var newest = list.length ? (list[0].t || 0) : 0;
    var seen = Date.parse(seenTs()||'') || 0;
    b.classList.toggle('has', newest > seen);
  }

  function openSheet(){
    sheet.classList.add('on');
    paintPersonal();
    loadPersonal();
    load().then(function(list){
      paint(list);
      if(list.length){ setSeen(list[0].ts); badge(list); }
    }).catch(function(){ paint([]); });
  }

  document.addEventListener('click', function(e){
    var t = e.target;
    var sign = t.closest && t.closest('#nbsign');
    if(sign){ e.preventDefault(); e.stopPropagation(); sheet.classList.remove('on'); setTimeout(function(){ var n=document.querySelector('[data-nav="acc"]'); if(n)n.click(); else location.href='/?signin=1' }, 60); return; }
    var all = t.closest && t.closest('#npall');
    if(all){ e.preventDefault(); e.stopPropagation(); var m = MA(); if(m && m.notifications) m.notifications.markAll().then(loadPersonal).catch(function(){}); return; }
    var pi = t.closest && t.closest('.pi');
    if(pi){
      e.preventDefault(); e.stopPropagation();
      var id = pi.getAttribute('data-nid'), url = pi.getAttribute('data-nurl'), mm = MA();
      if(id && mm && mm.notifications) mm.notifications.markRead(id).catch(function(){});
      if(url){ try{ location.href = url }catch(err){} }
      return;
    }
    if(t.closest && t.closest('#nb')){ e.preventDefault(); e.stopPropagation(); openSheet(); return; }
    if(t.closest && t.closest('#nbx')){ e.preventDefault(); sheet.classList.remove('on'); return; }
    if(t === sheet){ sheet.classList.remove('on'); }
  }, true);

  function boot(){
    var tries = 0;
    (function tick(){
      if(!document.getElementById("nb")){ if(++tries < 40) setTimeout(tick, 400); return; }
      load().then(badge).catch(function(){});
      var m0 = MA();
      if(m0 && m0.configured && m0.configured() && m0.ready){ m0.ready().then(function(){ loadPersonal() }).catch(function(){}) }
      else { loadPersonal() }
      var m = MA();
      if(m && m.onChange){ m.onChange(function(){ setTimeout(function(){ loadPersonal(); paintPersonal(); countBadge() }, 50) }) }
      document.addEventListener("visibilitychange", function(){ if(document.visibilityState==="visible"){ load().then(badge).catch(function(){}); loadPersonal(); } });
    })();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.__miadakBellLoad = load;
})();
