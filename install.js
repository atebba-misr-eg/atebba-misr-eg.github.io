(function(){
var d=document,ls=window.localStorage;
function sa(){try{return window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===true}catch(e){return false}}
if(sa())return;
var ua=navigator.userAgent||"";
var ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
var and=/Android/i.test(ua);
var dp=null;
function track(n){try{if(window.umami&&window.umami.track)window.umami.track(n)}catch(e){}}
var st=d.createElement("style");
st.textContent="#ib{position:fixed;left:10px;right:10px;bottom:10px;z-index:60;background:linear-gradient(135deg,#14b8a6,#0f766e 55%,#0b4f4c);color:#fff;border-radius:14px;padding:8px 10px;box-shadow:0 6px 20px #0b1f1d55;display:flex;flex-direction:row;align-items:center;gap:8px;font-family:inherit;direction:rtl}#ib[hidden]{display:none}#ib b{flex:1;font-size:13px;line-height:1.4}#ib .ibr{display:flex;gap:6px;flex-wrap:wrap}#ib button{font:inherit;font-weight:800;font-size:13px;border:0;border-radius:10px;padding:7px 12px;cursor:pointer}#ib .ibg{background:#fff;color:#0f766e}#ib .ibl{background:#ffffff33;color:#fff}#ib a{font:inherit;font-weight:800;font-size:13px;line-height:1.2;border-radius:10px;padding:7px 12px;text-decoration:none;display:inline-flex;align-items:center;cursor:pointer}#is{position:fixed;inset:0;z-index:70;background:#0b1f1dcc;display:flex;align-items:flex-end;justify-content:center;direction:rtl}#is[hidden]{display:none}#is .ish{background:#fff;width:100%;max-width:460px;border-radius:24px 24px 0 0;padding:20px 18px 26px;font-family:inherit;position:relative}#is h3{margin:0 0 12px;font-size:19px;color:#0b5f58}#is ol{margin:0 0 14px;padding:0 20px 0 0}#is li{margin:0 0 10px;line-height:1.8;font-size:15px;color:#2f4744}#is li svg{vertical-align:middle;margin:0 3px}#is .isok{display:block;width:100%;font:inherit;font-weight:800;font-size:16px;border:0;border-radius:14px;padding:13px;background:linear-gradient(135deg,#14b8a6,#0f766e);color:#fff;cursor:pointer}#is .isar{text-align:center;color:#0f766e;font-weight:800;font-size:14px;margin:4px 0 0}#is .isar i{display:block;width:0;height:0;margin:6px auto 0;border-left:14px solid transparent;border-right:14px solid transparent;border-top:18px solid #0f766e;animation:ibn 1s ease-in-out infinite}@keyframes ibn{50%{transform:translateY(8px)}}";
d.head.appendChild(st);
var share='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
var sh=d.createElement("div");sh.id="is";sh.hidden=true;
var steps=ios?'<li>اضغط على زر المشاركة '+share+' اللي فى شريط سفاري تحت (أو فوق على الآيباد).</li><li>مرّر لتحت واختار <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>اضغط <b>«إضافة»</b> وهتلاقي ميعادك جنب تطبيقاتك.</li>':'<li>افتح قائمة المتصفح (النقط الثلاثة فى الركن).</li><li>اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>أكّد وهتلاقي ميعادك جنب تطبيقاتك.</li>';
sh.innerHTML='<div class="ish"><h3>ثبّت ميعادك على الشاشة</h3><ol>'+steps+'</ol>'+(ios?'<div class="isar">زر المشاركة تحت<i></i></div>':'')+'<button class="isok" type="button">تم</button></div>';
d.body.appendChild(sh);
function hs(){sh.hidden=true}
sh.querySelector(".isok").onclick=hs;
sh.addEventListener("click",function(e){if(e.target===sh)hs()});
var bn=d.createElement("div");bn.id="ib";bn.hidden=true;
bn.innerHTML='<b>ثبّت ميعادك على الشاشة</b><div class="ibr">'+(and?'<a class="ibg" href="'+(window.MIADAK_APK||"https://miadak-review.rizkm781.workers.dev/dl?f=miadak-3.0.apk")+'" style="text-decoration:none;display:inline-flex;align-items:center">📲 نزّل التطبيق</a><a class="ibl" href="https://www.facebook.com/reel/1307621058219011" target="_blank" rel="noopener" style="text-decoration:none;display:inline-flex;align-items:center;font-weight:800;font-size:13px;border-radius:10px;padding:7px 12px">فيديو شرح للتنزيل</a>':'')+'<button class="ibg" type="button">تثبيت</button><button class="ibl" type="button">لاحقًا</button></div>';
d.body.appendChild(bn);
function hb(w){bn.hidden=true;if(w)try{ls.setItem("miadak_inst_later",String(Date.now()))}catch(e){}}
function later(){try{var t=+ls.getItem("miadak_inst_later");return t&&Date.now()-t<7*864e5}catch(e){return false}}
function go(){track("install-click");if(dp){var p=dp;dp=null;hb(false);p.prompt();if(p.userChoice)p.userChoice.then(function(r){track("install-"+(r&&r.outcome))})}else{hb(false);if(nav&&nav.classList.contains("open")){var o=d.getElementById("ov");if(o)o.click()}sh.hidden=false}}
bn.querySelector("button.ibg").onclick=go;
bn.querySelector(".ibl").onclick=function(){hb(true)};
var nav=d.getElementById("nav");
if(nav){var a=d.createElement("a");a.href="#";a.id="ninst";a.textContent="📲 ثبّت ميعادك على الشاشة";a.onclick=function(e){e.preventDefault();go()};var f=nav.querySelector(".nfoot");nav.insertBefore(a,f||null)}
function maybe(){if(!later()&&(ios||dp)){setTimeout(function(){if(!sa()&&!later()&&!window.__miadakUpdOpen)bn.hidden=false},3500)}}
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();dp=e;maybe()});
window.addEventListener("appinstalled",function(){dp=null;hb(false);if(a)a.hidden=true;track("install-done")});
if(ios)maybe();
})();
