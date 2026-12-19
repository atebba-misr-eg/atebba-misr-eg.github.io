(function(){
var d=document,ls=window.localStorage;
var ua=navigator.userAgent||"";
if(!/Android/i.test(ua))return;
var m=ua.match(/MiadakApp\/([0-9]+(?:\.[0-9]+)?)/);
var LATEST=(window.MIADAK_VER||"3.0");
var isApp=!!m, ver=m?parseFloat(m[1]):0;
var wv=/;\s*wv\)/.test(ua);
var social=/FBAN|FBAV|FB_IAB|Instagram|Line\/|WhatsApp|Telegram|MicroMessenger|Snapchat|Twitter|GSA\/|SamsungBrowser|Pinterest/i.test(ua);
if(isApp){if(ver>=LATEST)return;}else{if(!wv||social)return;}
try{var t=+ls.getItem("miadak_upd_later");if(t&&Date.now()-t<3*864e5)return}catch(e){}
var st=d.createElement("style");
st.textContent="#ub{position:fixed;left:10px;right:10px;bottom:10px;z-index:65;background:linear-gradient(135deg,#14b8a6,#0f766e 55%,#0b4f4c);color:#fff;border-radius:14px;padding:10px 12px;box-shadow:0 6px 20px #0b1f1d55;display:flex;flex-direction:column;gap:8px;font-family:inherit;direction:rtl}#ub[hidden]{display:none}#ub .ubr{display:flex;align-items:center;gap:8px}#ub b{flex:1;font-size:13.5px;line-height:1.5;font-weight:800}#ub small{flex:1;font-size:11.5px;line-height:1.6;opacity:.92}#ub a.ubg{background:#fff;color:#0f766e;font-weight:800;font-size:13px;border-radius:10px;padding:8px 14px;text-decoration:none;white-space:nowrap}#ub button.ubx{background:#ffffff2e;color:#fff;border:0;border-radius:10px;width:28px;height:28px;font-size:16px;line-height:1;cursor:pointer}";
d.head.appendChild(st);
var el=d.createElement("div");el.id="ub";
el.innerHTML='<div class="ubr"><b>فيه نسخة جديدة من ميعادك فيها إشعارات</b><button class="ubx" type="button" aria-label="إغلاق">×</button></div><div class="ubr"><a class="ubg" href="'+(window.MIADAK_APK||"https://miadak-review.rizkm781.workers.dev/dl?f=miadak-3.0.apk")+'">نزّل النسخة الجديدة</a>'+(isApp?'':'<small>امسح القديمة الأول لو رفض التثبيت.</small>')+'</div>';
d.body.appendChild(el);
function lift(){var f=d.getElementById("askf");if(f&&f.style){try{f.style.transition="bottom .2s";f.style.bottom=(el.offsetHeight+18)+"px"}catch(e){}}}
lift();setTimeout(lift,800);setTimeout(lift,2500);
el.querySelector(".ubx").onclick=function(){el.hidden=true;try{ls.setItem("miadak_upd_later",String(Date.now()))}catch(e){}var f=d.getElementById("askf");if(f&&f.style)f.style.bottom=""};
})();
