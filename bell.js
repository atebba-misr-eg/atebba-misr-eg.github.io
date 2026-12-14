/* ميعادك — جرس الإشعارات: كل الإشعارات العامة اللى اتبعتت، من غير تسجيل دخول */
(function(){
  if(window.__miadakBell) return;
  window.__miadakBell = 1;

  var FEEDS = ['/notifications-feed.json', '/push.json'];
  var SEEN = 'miadak_bell_seen';

  var st = document.createElement('style');
  st.textContent =
   '#nb{position:relative;width:42px;height:42px;border-radius:13px;background:rgba(127,215,191,.14);border:1px solid rgba(127,215,191,.30);display:grid;place-items:center;padding:0;color:#dff3ee;cursor:pointer;-webkit-tap-highlight-color:transparent}#nb svg{display:block}'+
   '#nb .dot{position:absolute;top:5px;left:6px;width:9px;height:9px;border-radius:50%;background:#e5484d;box-shadow:0 0 0 2px #0b3a32;display:none}#nb.has .dot{display:block}'+
   '#nbs{position:fixed;inset:0;z-index:95;background:#04231fcc;display:none;align-items:flex-end;justify-content:center}#nbs.on{display:flex}'+
   '#nbs .nd{background:#fff;width:100%;max-width:560px;max-height:82vh;border-radius:20px 20px 0 0;display:flex;flex-direction:column;direction:rtl;font-family:inherit;overflow:hidden}'+
   '#nbs .nh{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px;background:linear-gradient(135deg,#14b8a6,#0f766e);color:#fff;font-weight:800;font-size:15px}'+
   '#nbs .nh button{border:0;background:#ffffff33;color:#fff;border-radius:10px;padding:7px 12px;font:700 13px inherit;font-family:inherit;cursor:pointer}'+
   '#nbs .nl{flex:1;overflow:auto;padding:10px 12px 16px;background:#f4f8f7}'+
   '#nbs .ni{background:#fff;border:1px solid #dcebe8;border-radius:14px;padding:11px 12px;margin:0 0 9px}'+
   '#nbs .ni b{display:block;font-size:14.5px;color:#0f3f3a;margin:0 0 3px}#nbs a.ni{display:block;text-decoration:none;color:inherit;cursor:pointer;position:relative;padding-left:26px;transition:transform .08s,box-shadow .12s}#nbs a.ni:active{transform:scale(.985);box-shadow:0 2px 8px #0f2f2c22}#nbs a.ni:after{content:"‹";position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#14b8a6;font-size:20px;font-weight:800;line-height:1}'+
   '#nbs .ni p{margin:0;font-size:13.5px;line-height:1.6;color:#3d5350;white-space:pre-wrap}'+
   '#nbs .ni .t{display:block;margin-top:6px;font-size:11.5px;color:#8a9a98;font-weight:700}'+
   '#nbs .ne{padding:26px 14px;text-align:center;color:#6b8480;font-size:14px;font-weight:700}'+
   '#nbs .na{font-size:12.5px;color:#8a9a98;text-align:center;padding:6px 0 2px;font-weight:700}';
  document.head.appendChild(st);

  function el(tag, cls, html){var d=document.createElement(tag); if(cls)d.className=cls; if(html!=null)d.innerHTML=html; return d;}

  var sheet = el('div'); sheet.id='nbs';
  sheet.innerHTML='<div class="nd"><div class="nh"><span>الإشعارات</span><button type="button" id="nbx">إغلاق</button></div><div class="nl" id="nbl"><div class="ne">بيحمّل الإشعارات...</div></div></div>';
  document.body.appendChild(sheet);

  function seenId(){ try{ return Number(localStorage.getItem(SEEN)||0)||0 }catch(e){ return 0 } }
  function setSeen(id){ try{ localStorage.setItem(SEEN, String(id)) }catch(e){} }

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

  function items(j){
    var a = (j && j.items) ? j.items.slice() : (Array.isArray(j)? j.slice() : []);
    a = a.filter(function(x){ return x && (x.title || x.body) });
    a.sort(function(p,q){ return (Number(q.id)||0)-(Number(p.id)||0) });
    return a;
  }

  function paint(list){
    var box = document.getElementById("nbl");
    if(!box) return;
    if(!list.length){ box.innerHTML='<div class="ne">مفيش إشعارات لسه.</div>'; return; }
    box.innerHTML = list.map(function(n){
      var t = fmt(n.ts);
      var inner = '<b>'+esc(n.title||"")+'</b>'+(n.body?'<p>'+esc(n.body)+'</p>':"")+(t?'<span class="t">'+esc(t)+'</span>':"");
      if(n.url) return '<a class="ni" href="'+esc(n.url)+'" data-url="'+esc(n.url)+'">'+inner+'</a>';
      return '<div class="ni">'+inner+'</div>';
    }).join("") + '<div class="na">إشعارات ميعادك العامة — مفيش أى بيانات شخصية.</div>';
  }

  function esc(s){ return String(s||'').replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] }) }

  function load(){
    return Promise.all(FEEDS.map(function(u){
      return fetch(u+"?t="+Date.now(),{cache:"no-store"}).then(function(r){ return r.ok? r.json(): null }).catch(function(){ return null });
    })).then(function(res){
      var all=[];
      res.forEach(function(j){ all=all.concat(items(j)) });
      all.sort(function(a,b){ return (Number(b.id)||0)-(Number(a.id)||0) });
      var seen={}, out=[];
      all.forEach(function(x){ var k=String(x.id||"")+"|"+String(x.title||""); if(seen[k])return; seen[k]=1; out.push(x) });
      return out;
    });
  }

  function badge(list){
    var b = document.getElementById('nb');
    if(!b) return;
    var top = list.length ? (Number(list[0].id)||0) : 0;
    b.classList.toggle('has', top > seenId());
  }

  function openSheet(){
    sheet.classList.add('on');
    load().then(function(list){
      paint(list);
      if(list.length){ setSeen(Number(list[0].id)||0); badge(list); }
    }).catch(function(){ paint([]); });
  }

  function fallback(url){ try{ window.open(url, "_blank", "noopener"); }catch(e){ location.href = url; } }
  function cleanSpec(s){ return String(s||"").replace(/^\s*(دكتور|دكتورة|دكاترة|دكتوره|طبيب|عيادة|عيادات|مركز|مراكز|معمل|معامل|صيدلية|صيدليات|مستشفى|مستشفيات)\s+/,"").trim() }
  function openTarget(url){
    sheet.classList.remove("on");
    var m = String(url).match(/\/s\/([^\/]+)\/([^\/]+)\.html/);
    if(m && typeof window.__miadakOpenSpec === "function"){
      fetch(url, {cache:"no-store"}).then(function(r){ return r.ok? r.text(): "" }).then(function(html){
        var t = (html.match(/<title>([^<]*)/)||[])[1] || "";
        var head = t.split("|")[0].trim();
        var mm = head.match(/^(.*?)\s+في\s+(.*)$/);
        if(mm && window.__miadakOpenSpec(cleanSpec(mm[1]), mm[2].trim())) return;
        fallback(url);
      }).catch(function(){ fallback(url); });
      return;
    }
    fallback(url);
  }

  document.addEventListener('click', function(e){
    var t = e.target;
    var it = t.closest && t.closest('#nbs a.ni[data-url]');
    if(it){ e.preventDefault(); e.stopPropagation(); openTarget(it.getAttribute("data-url")); return; }
    if(t.closest && t.closest('#nb')){ e.preventDefault(); e.stopPropagation(); openSheet(); return; }
    if(t.closest && t.closest('#nbx')){ e.preventDefault(); sheet.classList.remove('on'); return; }
    if(t === sheet){ sheet.classList.remove('on'); }
  }, true);

  function boot(){
    var tries = 0;
    (function tick(){
      if(!document.getElementById("nb")){ if(++tries < 40) setTimeout(tick, 400); return; }
      load().then(badge).catch(function(){});
      document.addEventListener("visibilitychange", function(){ if(document.visibilityState==="visible") load().then(badge).catch(function(){}); });
    })();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.__miadakBellLoad = load;
})();
