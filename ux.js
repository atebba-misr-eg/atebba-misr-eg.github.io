(function(){
var KEY="miadak_loc_ask", EKEY="miadak_etag";
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function remove(id){var e=document.getElementById(id);if(e)e.remove()}
function askLoc(){
  if(document.getElementById("locask"))return;
  var q=document.getElementById("q"); if(!q)return;
  q.insertAdjacentHTML("afterend",'<div id="locask" style="margin:10px 0 0;background:#fff;border:1px solid #d9e6e4;border-radius:14px;padding:10px 12px;box-shadow:0 2px 10px #0f2f2c0d;direction:rtl;font-family:inherit">'
   +'<div style="display:flex;align-items:flex-start;gap:8px">'
   +'<span style="font-size:18px;line-height:1.1">📍</span>'
   +'<div style="flex:1;min-width:0"><b style="display:block;font-size:14px;color:#0f766e;font-weight:800">نعرض أقرب دكتور ليك؟</b>'
   +'<span style="display:block;font-size:12px;color:#7b8b89;margin-top:2px">بنستخدم موقعك مرة واحدة بس لترتيب النتائج بالأقرب.</span></div>'
   +'<button type="button" id="locx" aria-label="إغلاق" style="border:0;background:#eef3f2;color:#4a6361;border-radius:8px;width:26px;height:26px;font-size:14px;font-weight:800;line-height:1">✕</button></div>'
   +'<div style="display:flex;gap:6px;margin-top:8px">'
   +'<button type="button" id="locy" style="flex:1.3;border:0;background:#0f766e;color:#fff;border-radius:11px;padding:9px;font-weight:800;font-size:13px;font-family:inherit">اسمح بالموقع</button>'
   +'<button type="button" id="locn" style="flex:1;border:1px solid #cfe5e1;background:#fff;color:#0f766e;border-radius:11px;padding:9px;font-weight:700;font-size:13px;font-family:inherit">اختار منطقتك</button></div></div>');
  document.getElementById("locx").onclick=function(){ls(KEY,"no");remove("locask")};
  document.getElementById("locn").onclick=function(){ls(KEY,"no");remove("locask");var g=document.getElementById("gov");if(g){g.scrollIntoView({block:"center"});try{g.focus()}catch(e){}}};
  document.getElementById("locy").onclick=function(){
    remove("locask"); ls(KEY,"asked");
    var tries=0;
    (function go(){var n=document.getElementById("near");
      if(n&&!n.hidden){n.click();return}
      if(tries++<20)setTimeout(go,300);
      else{var g=document.getElementById("gov");if(g){g.scrollIntoView({block:"center"});try{g.focus()}catch(e){}}}
    })();
  };
}
function maybeAsk(){
  if(ls(KEY))return;
  if(!navigator.geolocation)return;
  if(!document.getElementById("q"))return;
  if(navigator.permissions&&navigator.permissions.query){
    navigator.permissions.query({name:"geolocation"}).then(function(p){
      if(p.state==="denied"){ls(KEY,"no");return}
      if(p.state==="granted"){ls(KEY,"no");return}
      askLoc();
    }).catch(function(){askLoc()});
  }else askLoc();
}
function busy(){
  var a=document.activeElement;
  if(a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))return true;
  return /^#\/register/.test(location.hash||"");
}
function hideBars(){
  var n=document.getElementById("nwv"); if(n)n.parentNode.removeChild(n);
  var b=document.getElementById("ib"); if(b)b.hidden=true;
}
function showUpdate(){
  if(document.getElementById("nwv"))return;
  if(busy())return;
  var d=document.createElement("div"); d.id="nwv";
  d.style.cssText="position:fixed;left:12px;right:12px;bottom:74px;z-index:60;display:flex;align-items:center;justify-content:space-between;gap:10px;background:#0f766e;color:#fff;border-radius:16px;padding:10px 14px;box-shadow:0 8px 22px #0f2f2c40;font-weight:800;font-size:14px;direction:rtl;font-family:inherit";
  d.innerHTML='<span>فيه تحديث جديد لميعادك</span><button type="button" style="border:0;background:#fff;color:#0f766e;border-radius:11px;padding:8px 16px;font-weight:800;font-family:inherit;font-size:14px">تحديث</button>';
  d.querySelector("button").onclick=function(){if(window.__hardRefresh)window.__hardRefresh();else location.reload()};var xb=document.createElement("button");xb.type="button";xb.setAttribute("aria-label","إغلاق");xb.textContent="×";xb.style.cssText="border:0;background:transparent;color:#fff;font-size:24px;font-weight:600;line-height:1;width:44px;height:40px;padding:0;margin:0 -8px 0 0;border-radius:10px;opacity:.85;font-family:inherit";xb.onclick=function(){d.remove()};d.appendChild(xb);
  document.body.appendChild(d);
}
function checkData(){
  if(!window.fetch)return;
  fetch("data.csv",{method:"HEAD",cache:"no-store"}).then(function(r){
    var t=r.headers.get("etag")||r.headers.get("last-modified")||"";
    if(!t)return;
    var old=ls(EKEY); ls(EKEY,t);
    if(old&&old!==t)showUpdate();
  }).catch(function(){});
}
function start(){
  document.addEventListener("focusin",function(e){var t=e.target;if(t&&/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName))hideBars()},true);
  window.addEventListener("hashchange",function(){if(busy())hideBars()});
  setTimeout(function(){maybeAsk();checkData()},1200)
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
if(typeof window!=="undefined")window.__uxTest={askLoc:askLoc,showUpdate:showUpdate,checkData:checkData,hideBars:hideBars,busy:busy,KEY:KEY,EKEY:EKEY};
})();
