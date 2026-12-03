(function(){
var KEY="487be004-0905-426c-b214-da8012acb66a",URL="https://api.web3forms.com/submit";
var css=document.createElement("style");css.textContent="#nav .nfoot{flex-wrap:wrap}#nav .nfoot a[data-k=sg]{flex:1 1 100%;height:46px;background:#e6f4f1;color:#0f766e;font-size:15px;order:-1;margin-bottom:2px}"+
"#fbm{position:fixed;inset:0;background:rgba(10,30,28,.55);z-index:99999;display:none;align-items:flex-end;justify-content:center;direction:rtl}#fbm.on{display:flex}"+
"#fbm .bx{background:#fff;width:100%;max-width:480px;border-radius:22px 22px 0 0;padding:20px 18px 24px;font-family:inherit;box-shadow:0 -8px 30px rgba(0,0,0,.2)}"+
"#fbm h3{margin:0 0 6px;font-size:19px;color:#0f766e}#fbm p{margin:0 0 12px;color:#445;font-size:14px}"+
"#fbm .st{display:flex;gap:6px;justify-content:center;direction:ltr;margin:6px 0 12px}#fbm .st button{background:none;border:0;font-size:38px;line-height:1;color:#cfd8d6;padding:2px;cursor:pointer}#fbm .st button.on{color:#f5a623}"+
"#fbm textarea,#fbm input[type=text]{width:100%;box-sizing:border-box;border:1.5px solid #cfe0dd;border-radius:12px;padding:11px;font:inherit;font-size:16px;margin-bottom:10px;direction:rtl}#fbm textarea{min-height:90px;resize:vertical}"+
"#fbm .go{width:100%;border:0;border-radius:14px;background:#0f766e;color:#fff;font:inherit;font-weight:800;font-size:16px;padding:13px;cursor:pointer}#fbm .go[disabled]{opacity:.6}#fbm .cl{display:block;margin:10px auto 0;background:none;border:0;color:#667;font:inherit;font-size:14px;cursor:pointer}#fbm .er{color:#b3261e;font-size:13px;margin:0 0 8px;min-height:0}#fbm .ty{text-align:center;padding:14px 0}#fbm .ty b{display:block;font-size:20px;color:#0f766e;margin-bottom:6px}";
document.head.appendChild(css);
var m=document.createElement("div");m.id="fbm";document.body.appendChild(m);
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null}
function close(){m.classList.remove("on");m.innerHTML=""}
function thanks(t){m.innerHTML='<div class="bx"><div class="ty"><b>'+t+'</b></div><button class="go" type="button" id="fbc">تمام</button></div>';document.getElementById("fbc").onclick=close}
function send(data,btn,er,done){btn.disabled=true;er.textContent="";
 var o={access_key:KEY,from_name:"ميعادك",botcheck:""};for(var k in data)o[k]=data[k];
 var ctl=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ctl)ctl.abort()},15000);
 fetch(URL,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(o),signal:ctl?ctl.signal:undefined}).then(function(r){return r.json()}).then(function(j){clearTimeout(tm);if(j&&j.success)done();else throw 0}).catch(function(){clearTimeout(tm);btn.disabled=false;er.textContent="حصلت مشكلة في الإرسال. جرب تاني بعد شوية."})}
function openRate(){
 if(ls("miadak_rated")){m.innerHTML='<div class="bx"><div class="ty"><b>شكرًا على تقييمك</b></div><button class="go" type="button" id="fbc">تمام</button></div>';m.classList.add("on");document.getElementById("fbc").onclick=close;return}
 var r=0;m.innerHTML='<div class="bx"><h3>قيّم ميعادك</h3><p>اختار من 1 لـ 5 نجوم.</p><div class="st">'+[1,2,3,4,5].map(function(i){return '<button type="button" data-s="'+i+'" aria-label="'+i+'">★</button>'}).join("")+'</div><textarea id="fbt" maxlength="500" placeholder="تعليق (اختياري)"></textarea><div class="er" id="fbe"></div><button class="go" id="fbg" type="button">ابعت التقييم</button><button class="cl" type="button" id="fbc">إلغاء</button></div>';
 m.classList.add("on");var bs=m.querySelectorAll(".st button");
 bs.forEach(function(b){b.onclick=function(){r=+b.getAttribute("data-s");bs.forEach(function(x){x.classList.toggle("on",+x.getAttribute("data-s")<=r)})}});
 document.getElementById("fbc").onclick=close;
 document.getElementById("fbg").onclick=function(){var e=document.getElementById("fbe");if(!r){e.textContent="اختار عدد النجوم الأول.";return}
  var c=document.getElementById("fbt").value.trim();
  send({subject:"تقييم ميعادك: "+r+"/5",type:"تقييم",rating:r+"/5",message:c||"(من غير تعليق)"},this,e,function(){ls("miadak_rated",String(r));thanks("شكرًا على تقييمك")})}}
function openSug(){
 m.innerHTML='<div class="bx"><h3>اقترح علينا</h3><p>اكتب اقتراحك ونقراه.</p><textarea id="fbt" maxlength="1000" placeholder="اقتراحك"></textarea><input type="text" id="fbn" maxlength="60" placeholder="اسمك (اختياري)"><div class="er" id="fbe"></div><button class="go" id="fbg" type="button">ابعت الاقتراح</button><button class="cl" type="button" id="fbc">إلغاء</button></div>';
 m.classList.add("on");document.getElementById("fbc").onclick=close;
 document.getElementById("fbg").onclick=function(){var e=document.getElementById("fbe"),t=document.getElementById("fbt").value.trim(),n=document.getElementById("fbn").value.trim();if(t.length<3){e.textContent="اكتب الاقتراح الأول.";return}
  send({subject:"اقتراح جديد لميعادك",type:"اقتراح",name:n||"(من غير اسم)",message:t},this,e,function(){thanks("شكرًا على اقتراحك")})}}
m.addEventListener("click",function(e){if(e.target===m)close()});
function drawer(){var ov=document.getElementById("ov");if(ov&&document.getElementById("nav").classList.contains("open"))ov.click()}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a,button");if(!a)return;var t=a.id,x=(a.textContent||"");
 var rate=t==="nrt"||t==="ratefoot"||(a.classList.contains("pbtn")&&x.indexOf("قيّم")>-1);
 var sug=t==="nsg"||t==="sugfoot"||(a.classList.contains("pbtn")&&x.indexOf("اقترح")>-1);
 if(!rate&&!sug)return;e.preventDefault();e.stopPropagation();drawer();setTimeout(rate?openRate:openSug,0)},true);
})();

(function(){
var st=document.createElement("style");st.textContent="#newest .neww{cursor:pointer;display:flex;align-items:center;justify-content:space-between;background:#fff;border:1px solid #dfeae8;border-radius:14px;padding:10px 14px;margin:8px 0}#newest .neww::after{content:'\\25BE';font-size:16px;transition:transform .2s}#newest:not(.col) .neww::after{transform:rotate(180deg)}#newest.col .nw{display:none}";
document.head.appendChild(st);
var op=false;
function ap(){var n=document.getElementById("newest");if(n&&n.classList.contains("col")===op)n.classList.toggle("col",!op)}
ap();new MutationObserver(ap).observe(document.body,{childList:true,subtree:true});
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("#newest .neww")){op=!op;ap()}});
})();

(function(){
var st=document.createElement("style");st.textContent=".rpt{display:block;margin:10px 0 0 auto;background:none;border:0;color:#7a8b88;font:inherit;font-size:13px;padding:4px 0;cursor:pointer;text-decoration:underline}";
document.head.appendChild(st);
function add(){var cs=document.querySelectorAll("#list .card,#detail .card");for(var i=0;i<cs.length;i++){var c=cs[i];if(c.querySelector(".rpt"))continue;var b=document.createElement("button");b.type="button";b.className="rpt";b.textContent="🚩 بلّغ عن خطأ";c.appendChild(b)}}
add();new MutationObserver(add).observe(document.body,{childList:true,subtree:true});
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".rpt");if(!b)return;e.preventDefault();e.stopPropagation();
 var c=b.closest(".card"),h=c&&c.querySelector("h2"),nm=h?h.textContent.trim():"";var m=document.getElementById("fbm");
 m.innerHTML='<div class="bx"><h3>بلّغ عن خطأ</h3><p></p><textarea id="fbt" maxlength="800" placeholder="إيه الخطأ؟ (رقم غلط، عنوان قديم، مكان اتقفل...)"></textarea><div class="er" id="fbe"></div><button class="go" id="fbg" type="button">ابعت البلاغ</button><button class="cl" type="button" id="fbc">إلغاء</button></div>';
 m.querySelector("p").textContent="عن: "+nm;m.classList.add("on");
 document.getElementById("fbc").onclick=function(){m.classList.remove("on");m.innerHTML=""};
 document.getElementById("fbg").onclick=function(){var t=document.getElementById("fbt").value.trim(),er=document.getElementById("fbe"),g=this;if(t.length<3){er.textContent="اكتب الخطأ الأول.";return}
  var last=+(localStorage.getItem("miadak_rpt")||0);if(Date.now()-last<20000){er.textContent="استنى شوية قبل بلاغ تاني.";return}
  g.disabled=true;er.textContent="";var ctl=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ctl)ctl.abort()},15000);
  fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({access_key:"487be004-0905-426c-b214-da8012acb66a",from_name:"ميعادك",botcheck:"",subject:"بلاغ خطأ في: "+nm,type:"بلاغ خطأ",listing:nm,page:location.href,message:t}),signal:ctl?ctl.signal:undefined}).then(function(r){return r.json()}).then(function(j){clearTimeout(tm);if(j&&j.success){try{localStorage.setItem("miadak_rpt",String(Date.now()))}catch(x){}
   m.innerHTML='<div class="bx"><div class="ty"><b>شكرًا على بلاغك</b></div><button class="go" type="button" id="fbc2">تمام</button></div>';document.getElementById("fbc2").onclick=function(){m.classList.remove("on");m.innerHTML=""}}else throw 0}).catch(function(){clearTimeout(tm);g.disabled=false;er.textContent="حصلت مشكلة في الإرسال. جرب تاني بعد شوية."})}
},true);
})();

(function(){
var K="miadak_dark",d=false;try{d=localStorage.getItem(K)==="1"}catch(e){}
var s=document.createElement("style");
s.textContent="html.dark{--bg:#0e1716;--ink:#e4efed;--mut:#9db4b0;--line:#243634}html.dark body{background:#0e1716;color:#e4efed}html.dark .card,html.dark .cat,html.dark .nw,html.dark .empty,html.dark .back,html.dark #page .pc,html.dark #nav,html.dark .catbar button,html.dark .dots,html.dark .car,html.dark #newest .neww,html.dark .share,html.dark .nearbtn{background:#16231f;color:#e4efed;border-color:#243634}html.dark input,html.dark select,html.dark textarea,html.dark #q{background:#16231f;color:#e4efed;border-color:#2c4440}html.dark .card h2,html.dark .nw b,html.dark .cat,html.dark #page h3{color:#e4efed}html.dark #page h2,html.dark #fbm h3,html.dark .feath{color:#7fd4c9}html.dark #page p,html.dark #page li,html.dark .addr{color:#c5d6d3}html.dark .muted,html.dark .nw span{color:#9db4b0}html.dark .tag{background:#1b3a36;color:#9ee0d6}html.dark .btns a.map,html.dark .map{background:#16231f;color:#8fb4ff;border-color:#2c4a8a}html.dark #nav a{background:#1d2e2a;color:#e4efed}html.dark #nav a.on{background:#0f766e;color:#fff}html.dark #nav a[data-k=rt]{background:#3a2f12}html.dark #nav .nfoot a[data-k=sg]{background:#1b3a36;color:#9ee0d6}html.dark #nav .nfoot{border-color:#243634}html.dark #fbm .bx{background:#16231f;color:#e4efed}html.dark #fbm p,html.dark #fbm .cl{color:#9db4b0}html.dark #fbm textarea,html.dark #fbm input[type=text]{background:#0e1716;color:#e4efed;border-color:#2c4440}html.dark #fbm .st button{color:#3a4a47}html.dark #fbm .st button.on{color:#f5a623}html.dark footer{background:#0a2a27}html.dark .sig{color:#9db4b0}#dmt{cursor:pointer}";
document.head.appendChild(s);
function mt(){var m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute("content",d?"#0a2a27":"#0f766e")}
function ap(){document.documentElement.classList.toggle("dark",d);var b=document.getElementById("dmt");if(b)b.textContent=d?"☀️ الوضع النهاري":"🌙 الوضع الليلي";mt()}
function mk(){var f=document.querySelector("#nav .nfoot");if(!f||document.getElementById("dmt"))return;var a=document.createElement("a");a.id="dmt";a.href="#";a.textContent="";f.parentNode.insertBefore(a,f);ap()}
mk();ap();new MutationObserver(function(){if(!document.getElementById("dmt"))mk()}).observe(document.body,{childList:true,subtree:true});
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#dmt");if(!b)return;e.preventDefault();e.stopPropagation();d=!d;try{localStorage.setItem(K,d?"1":"0")}catch(x){}ap()},true);
})();

(function(){
var st=document.createElement("style");st.textContent=".vfb{display:inline-block;background:#e3f4f1;color:#0b5f58;border-radius:999px;padding:1px 10px;font-size:12px;font-weight:800;margin:0 4px}html.dark .vfb{background:#1b3a36;color:#9ee0d6}.card.vip{border:2px solid #d4a017!important;background:linear-gradient(180deg,#fff8dc,#fff 55%)!important;box-shadow:0 10px 26px #d4a01742!important}.card.vip{overflow:hidden;position:relative}.vrib{display:flex;align-items:center;justify-content:center;gap:6px;background:linear-gradient(90deg,#b8860b,#f6d365 50%,#b8860b);color:#3d2a00;font-weight:900;font-size:13px;padding:6px 10px;letter-spacing:.3px;margin-bottom:10px}.vben{margin:12px 0;border:1px solid #e6c766;border-radius:16px;background:#fffaf0;padding:12px 14px}.vben h3{margin:0 0 8px;font-size:15px;color:#7a5200}.vben ul{margin:0;padding:0;list-style:none;display:grid;gap:6px;font-size:14px}.vben li:before{content:'✓ ';color:#b8860b;font-weight:900}html.dark .vben{background:#2a2410}html.dark .vben h3{color:#f6d365}.vipb{display:inline-block;background:linear-gradient(135deg,#f6d365,#d4a017);color:#4a3300;border-radius:999px;padding:2px 11px;font-size:12px;font-weight:900;margin:0 4px}.vx{margin:8px 0;display:grid;gap:6px;font-size:13px;line-height:1.5}.vx .ph{display:flex;gap:6px;overflow-x:auto}.vx img{width:84px;height:84px;object-fit:cover;border-radius:12px;border:1px solid #ecd58a;flex:none}.vx .ch{display:inline-block;background:#fff1c2;color:#6b4a00;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700;margin:2px}html.dark .card.vip{background:#2a2410!important}";
document.head.appendChild(st);
function ok(){try{return typeof data!=="undefined"&&typeof lid==="function"}catch(e){return false}}
function add(){if(!ok())return;var cs=document.querySelectorAll("#list .card[data-id],#detail .card");
 for(var i=0;i<cs.length;i++){var c=cs[i];if(c.getAttribute("data-vf"))continue;var id=c.getAttribute("data-id");if(!id){var h=document.querySelector("#detail .card")===c&&/^#p=([a-z0-9]+)$/.exec(location.hash);id=h&&h[1]}
  if(!id)continue;c.setAttribute("data-vf","1");var g=data.find(function(x){return lid(x)==id});if(!g)continue;
  var rs=data.filter(function(x){return gk(x)==gk(g)});
  var yes=rs.some(function(x){return String(x["محقق"]||"").trim()==="نعم"});
  if(yes){var s=document.createElement("span");s.className="vfb";s.textContent="✓ محقق";var h2=c.querySelector("h2");if(h2)h2.insertAdjacentElement("afterend",s)}
  var vip=rs.some(function(x){return String(x["الباقة"]||"").trim().toLowerCase()==="vip"});
  if(vip){c.classList.add("vip");var pd=parseFloat(getComputedStyle(c).paddingTop)||14,pr=parseFloat(getComputedStyle(c).paddingRight)||14,rb=document.createElement("div");rb.className="vrib";rb.textContent="⭐ اشتراك موثق";rb.style.margin="-"+pd+"px -"+pr+"px 10px";c.insertBefore(rb,c.firstChild);
   if(c.closest("#detail")){var bn=document.createElement("div");bn.className="vben";bn.innerHTML="<h3>⭐ مميزات الاشتراك</h3><ul><li>بطاقة ذهبية بتظهر في أول القسم</li><li>أولوية في نتايج البحث</li><li>شارة موثق ⭐</li><li>صور إضافية للمكان</li><li>مواعيد العمل</li><li>قائمة الخدمات</li><li>أزرار الاتصال والواتساب والموقع</li></ul>";var sh=c.querySelector(".shwa");if(sh)sh.insertAdjacentElement("beforebegin",bn);else c.appendChild(bn)}
   var b=document.createElement("span");b.className="vipb";b.textContent="⭐ موثق";var h3=c.querySelector("h2");if(h3)h3.insertAdjacentElement("afterend",b);
   var pick=function(k){for(var j=0;j<rs.length;j++){var v=String(rs[j][k]||"").trim();if(v)return v}return ""};
   var hrs=pick("مواعيد العمل"),svc=pick("الخدمات"),pics=pick("صور"),vx=document.createElement("div");vx.className="vx";
   if(pics){var pw=document.createElement("div");pw.className="ph";pics.split("|").slice(0,6).forEach(function(u){u=u.trim();if(/^(https:\/\/|data:image\/)/.test(u)){var im=document.createElement("img");im.loading="lazy";im.alt="";im.src=u;pw.appendChild(im)}});if(pw.children.length)vx.appendChild(pw)}
   if(hrs){var hd=document.createElement("div");hd.textContent="🕒 مواعيد العمل: "+hrs;vx.appendChild(hd)}
   if(svc){var sd=document.createElement("div");svc.split(/[|،]/).forEach(function(t){t=t.trim();if(t){var ch=document.createElement("span");ch.className="ch";ch.textContent=t;sd.appendChild(ch)}});vx.appendChild(sd)}
   if(vx.children.length){var bt=c.querySelector(".btns");if(bt)bt.insertAdjacentElement("beforebegin",vx);else c.appendChild(vx)}}}}
add();new MutationObserver(add).observe(document.body,{childList:true,subtree:true});
})();
