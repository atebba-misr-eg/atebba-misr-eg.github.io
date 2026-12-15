(function(){
var K="miadak",API="https://miadak-review.rizkm781.workers.dev/p";
function dec(t){if(!t)return "";if(/^[0-9+]+$/.test(t))return t;try{t=t.replace(/-/g,"+").replace(/_/g,"/");while(t.length%4)t+="=";var b=atob(t),o="";for(var i=0;i<b.length;i++)o+=String.fromCharCode(b.charCodeAt(i)^K.charCodeAt(i%K.length));return o}catch(e){return ""}}
window.phDec=dec;
function dial(n){location.href="tel:"+n}
function menu(a,list){
 var old=document.querySelector(".phmenu");if(old)old.remove();
 var box=document.createElement("div");box.className="phmenu";
 box.style.cssText="position:absolute;background:#fff;border:1px solid #cfe0dd;border-radius:12px;box-shadow:0 6px 18px #0f2f2c26;padding:6px;z-index:9999;display:flex;flex-direction:column;gap:4px";
 list.forEach(function(n,i){var b=document.createElement("a");b.href="tel:"+n;b.textContent="اتصال "+(i+1);b.style.cssText="padding:8px 14px;border-radius:8px;text-decoration:none;color:#0f766e;font-weight:700;white-space:nowrap";box.appendChild(b)});
 var r=a.getBoundingClientRect();
 box.style.top=(window.scrollY+r.bottom+6)+"px";
 box.style.left=(window.scrollX+Math.max(8,Math.min(r.left,window.innerWidth-170)))+"px";
 document.body.appendChild(box);
 setTimeout(function(){document.addEventListener("click",function h(e){if(!box.contains(e.target)){box.remove();document.removeEventListener("click",h)}})},0);
}
document.addEventListener("click",function(e){
 var a=e.target.closest&&e.target.closest("a[data-ph],a[data-pid]");if(!a)return;
 e.preventDefault();
 var enc=a.getAttribute("data-ph");
 if(enc){var n0=dec(enc);if(n0){var L=n0.split("/").map(function(x){return x.replace(/[^0-9]/g,"")}).filter(Boolean);if(L.length>1){menu(a,L);return}if(L.length===1){dial(L[0]);return}}}
 var id=a.getAttribute("data-pid");if(!id)return;
 if(a.getAttribute("data-busy"))return;
 a.setAttribute("data-busy","1");
 var t0=a.textContent;a.textContent="بنجيب الرقم...";
 function pl(j){return String((j&&j.p)||"").split("/").filter(Boolean)}
 function use(list){a.removeAttribute("data-busy");a.textContent=t0;
  if(!list.length){a.textContent="الرقم قريبًا";a.removeAttribute("data-pid");return}
  if(list.length===1){dial(list[0]);return}
  menu(a,list)}
 function oldMap(){if(window.__phOld)return Promise.resolve(window.__phOld);return fetch("/ph-oldids.json",{cache:"no-store"}).then(function(r){return r.ok?r.json():{}}).catch(function(){return {}}).then(function(j){window.__phOld=j||{};return window.__phOld})}
 fetch(API+"?id="+encodeURIComponent(id)).then(function(r){return r.json()}).then(function(j){
  var list=pl(j);
  if(list.length){use(list);return}
  return oldMap().then(function(M){var o=M[id];if(!o){use([]);return}
   return fetch(API+"?id="+encodeURIComponent(o)).then(function(r){return r.json()}).then(function(j2){use(pl(j2))})});
 }).catch(function(){a.removeAttribute("data-busy");a.textContent="تعذر الجلب، جرب تاني";setTimeout(function(){a.textContent=t0},2500)});
},true);
})();
