(function(){
var KEY="487be004-0905-426c-b214-da8012acb66a";
var st=document.createElement("style");
st.textContent=".editbtn{width:100%;margin-top:10px;padding:12px;border:1px dashed #0f766e;background:#f2faf8;color:#0f766e;border-radius:10px;font-size:16px;font-weight:bold;font-family:inherit}"+
".ef{margin-top:12px;padding-top:12px;border-top:1px solid #e3ecea}.ef label{display:block;font-size:14px;color:#41524f;margin:10px 0 4px}.ef textarea{width:100%;min-height:96px;padding:12px;font-size:16px;border:1px solid #c5d3d1;border-radius:10px;font-family:inherit;box-sizing:border-box}.ef .send{width:100%;margin-top:12px;padding:13px;border:0;background:#0f766e;color:#fff;border-radius:10px;font-size:16px;font-weight:bold;font-family:inherit}.ef .send[disabled]{opacity:.6}.ef .msg{margin-top:10px;font-size:15px}.ef .ok{color:#0f766e;font-weight:bold}.ef .err{color:#b42318}.ef .hp{display:none}";
document.head.appendChild(st);
window.wireLoc=function(f){var lb=f.querySelector(".locbtn"),li=f.querySelector('input[name="loc"]');
 var lm=f.querySelector(".locmsg");
 function say(x,g){lm.textContent=x;lm.style.color=g?"#0f766e":"#b91c1c"}
 lb.addEventListener("click",function(){
  say("");
  if(!navigator.geolocation){say("المتصفح ده مش بيدعم تحديد الموقع. الصق رابط جوجل ماب في الخانة اللي جنبه.");li.focus();return}
  var t=lb.textContent,done=false,w;
  function fin(){done=true;clearTimeout(w);lb.disabled=false;lb.textContent=t}
  lb.disabled=true;lb.textContent="جاري التحديد...";say("لو ظهرت رسالة طلب إذن الموقع اختار سماح.",true);
  w=setTimeout(function(){if(done)return;fin();say("التحديد أخد وقت طويل. افتح الموقع من Safari وفعّل خدمات الموقع، أو الصق رابط جوجل ماب في الخانة.")},15000);
  function ok(p){li.value=p.coords.latitude.toFixed(6)+","+p.coords.longitude.toFixed(6);fin();say("تم تحديد موقعك ✓",true)}
  function er(x){fin();li.focus();say(x&&x.code===1?"الإذن مرفوض. فعّل الموقع من الإعدادات > الخصوصية > خدمات الموقع > Safari، أو الصق رابط جوجل ماب في الخانة.":x&&x.code===3?"التحديد أخد وقت طويل. جرب تاني أو الصق رابط جوجل ماب في الخانة.":"مش قادر أحدد موقعك. الصق رابط جوجل ماب في الخانة.")}
  try{navigator.geolocation.getCurrentPosition(ok,er,{timeout:10000,maximumAge:300000})}catch(x){fin();say("مش قادر أحدد موقعك. الصق رابط جوجل ماب في الخانة.")}
 })
}
function build(box){
 var h=box.querySelector("h1");if(!h||box.querySelector(".editbtn"))return;
 var name=h.textContent.trim();
 var b=document.createElement("button");b.type="button";b.className="editbtn";b.textContent="عدّل بيانات عيادتك";
 var f=document.createElement("form");f.className="ef";f.hidden=true;
 f.innerHTML='<div class="muted">لو إنت صاحب «<span class="nm"></span>» ابعتلنا التعديل وهنراجعه ونحدّث الصفحة.</div>'+
 '<label>إيه المطلوب تعديله؟</label><textarea name="change" required maxlength="1500" placeholder="مثال: رقم التليفون الجديد، مواعيد العمل، العنوان..."></textarea>'+
 '<label>اسمك</label><input name="sender" required maxlength="100" autocomplete="name">'+
 '<label>رقم تليفونك للتواصل</label><input name="phone" type="tel" inputmode="tel" required maxlength="20" autocomplete="tel">'+
 '<label>الموقع على الخريطة (اختياري)</label><div class="locrow"><input name="loc" maxlength="300" placeholder="رابط جوجل ماب أو الإحداثيات"><button type="button" class="locbtn">📍 موقعي الحالي</button></div><div class="locmsg" style="font-size:13px;margin-top:6px"></div>'+
 '<input class="hp" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off">'+
 '<button class="send" type="submit">إرسال</button><div class="msg"></div>';
 f.querySelector(".nm").textContent=name;
 wireLoc(f);
 b.addEventListener("click",function(){f.hidden=!f.hidden;if(!f.hidden)f.scrollIntoView({behavior:"smooth",block:"nearest"})});
 f.addEventListener("submit",function(e){e.preventDefault();
  var m=f.querySelector(".msg"),s=f.querySelector(".send"),d=new FormData(f);
  var body={access_key:KEY,subject:"طلب تعديل - "+name,from_name:"ميعادك",listing:name,
   change:d.get("change"),sender:d.get("sender"),location:d.get("loc"),phone:d.get("phone"),page:location.href,botcheck:f.botcheck.checked?"1":""};
  s.disabled=true;m.className="msg";m.textContent="جاري الإرسال...";
  fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(body)})
  .then(function(r){return r.json()}).then(function(j){
   if(j&&j.success){m.className="msg ok";m.textContent="وصلنا طلبك، هنراجعه ونحدّث الصفحة قريب.";f.reset();try{if(window.umami)umami.track("edit-request",{name:name})}catch(x){}}
   else{throw 1}})
  .catch(function(){m.className="msg err";m.textContent="حصلت مشكلة في الإرسال، جرّب تاني.";s.disabled=false});
 });
 var card=box.querySelector(".card")||box;card.appendChild(b);card.appendChild(f);
}
function scan(){var d=document.getElementById("detail");if(d&&!d.hidden)build(d)}
new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
scan();
})();
(function(){
var KEY="487be004-0905-426c-b214-da8012acb66a";
var st=document.createElement("style");
st.textContent=".addbtn{width:100%;margin:0 0 10px;padding:13px;border:1px dashed #0f766e;background:#f2faf8;color:#0f766e;border-radius:10px;font-size:16px;font-weight:bold;font-family:inherit}"+
".af{background:#fff;border-radius:12px;padding:14px;margin-bottom:12px;box-shadow:0 1px 3px #0001}.af label{display:block;font-size:14px;color:#41524f;margin:10px 0 4px}.af textarea{width:100%;min-height:70px;padding:12px;font-size:16px;border:1px solid #c5d3d1;border-radius:10px;font-family:inherit}.af .send{width:100%;margin-top:12px;padding:13px;border:0;background:#0f766e;color:#fff;border-radius:10px;font-size:16px;font-weight:bold;font-family:inherit}.af .send[disabled]{opacity:.6}.af .msg{margin-top:10px;font-size:15px}.af .ok{color:#0f766e;font-weight:bold}.af .err{color:#b42318}.af .hp{display:none}"+
".af .locrow,.ef .locrow{display:flex;gap:8px;align-items:center}.af .locrow input,.ef .locrow input{flex:1;min-width:0}.af .locbtn,.ef .locbtn{padding:10px 12px;border:1px solid #0f766e;background:#f2faf8;color:#0f766e;border-radius:10px;font-size:14px;font-weight:bold;font-family:inherit;white-space:nowrap}";
document.head.appendChild(st);
function init(){
 var lv=document.getElementById("listview");if(!lv||document.getElementById("addbtn"))return;
 var b=document.createElement("button");b.type="button";b.id="addbtn";b.className="addbtn";b.textContent="أنت دكتور؟ سجّل نفسك في ميعادك";
 var f=document.createElement("form");f.className="af";f.hidden=true;
 f.innerHTML='<div class="muted">املا بياناتك وهنراجعها ونضيفك في الدليل بعد التأكد.</div>'+
 '<label>الاسم</label><input name="name" required maxlength="100">'+
 '<label>النوع</label><select name="kind"><option>دكتور</option><option>صيدلية</option><option>معمل تحاليل</option><option>مركز أشعة</option><option>مستشفى</option><option>أخرى</option></select>'+
 '<label>التخصص</label><input name="spec" required maxlength="100" placeholder="مثال: باطنة، أسنان، قلب">'+
 '<label>المنطقة والمدينة</label><input name="area" required maxlength="100">'+
 '<label>العنوان بالتفصيل</label><input name="address" required maxlength="200">'+
 '<label>الموقع على الخريطة (اختياري)</label><div class="locrow"><input name="loc" maxlength="300" placeholder="رابط جوجل ماب أو الإحداثيات"><button type="button" class="locbtn">📍 موقعي الحالي</button></div><div class="locmsg" style="font-size:13px;margin-top:6px"></div>'+
 '<label>رقم التليفون</label><input name="phone" type="tel" inputmode="tel" required maxlength="40" autocomplete="tel">'+
 '<label>رقم واتساب (اختياري)</label><input name="wa" type="tel" inputmode="tel" maxlength="40">'+
 '<label>مواعيد العمل أو أي معلومات تانية (اختياري)</label><textarea name="notes" maxlength="1000"></textarea>'+
 '<input class="hp" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off">'+
 '<button class="send" type="submit">إرسال</button><div class="msg"></div>';
 b.addEventListener("click",function(){f.hidden=!f.hidden;if(!f.hidden)f.scrollIntoView({behavior:"smooth",block:"nearest"})});
 var lb=f.querySelector(".locbtn"),li=f.querySelector('input[name="loc"]');
 wireLoc(f);;
 f.addEventListener("submit",function(e){e.preventDefault();
  var m=f.querySelector(".msg"),s=f.querySelector(".send"),d=new FormData(f);
  var body={access_key:KEY,subject:"طلب تسجيل جديد - "+d.get("name"),from_name:"ميعادك",type:"طلب تسجيل جديد",
   name:d.get("name"),kind:d.get("kind"),specialty:d.get("spec"),area:d.get("area"),address:d.get("address"),location:d.get("loc"),phone:d.get("phone"),whatsapp:d.get("wa"),notes:d.get("notes"),page:location.href,botcheck:f.botcheck.checked?"1":""};
  s.disabled=true;m.className="msg";m.textContent="جاري الإرسال...";
  fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(body)})
  .then(function(r){return r.json()}).then(function(j){
   if(j&&j.success){m.className="msg ok";m.textContent="وصلنا طلبك، هنراجع البيانات ونضيفك في الدليل قريب.";f.reset();s.disabled=false;try{if(window.umami)umami.track("add-request")}catch(x){}}
   else{throw 1}})
  .catch(function(){m.className="msg err";m.textContent="حصلت مشكلة في الإرسال، جرّب تاني.";s.disabled=false});
 });
 lv.insertBefore(f,lv.firstChild);lv.insertBefore(b,lv.firstChild);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
