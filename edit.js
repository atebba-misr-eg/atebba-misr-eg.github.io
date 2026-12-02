window.govCity=function(f){var g=f.querySelector('[name="gov"]'),c=f.querySelector('[name="city"]'),o=f.querySelector('[name="cityo"]');
 GOVS.forEach(function(x){var op=document.createElement("option");op.value=x;op.textContent=x;g.appendChild(op)});
 function upd(){c.innerHTML="";o.hidden=true;o.required=false;if(!g.value){c.disabled=true;c.innerHTML='<option value="">اختار المحافظة الأول</option>';return}
  c.disabled=false;var h=document.createElement("option");h.value="";h.textContent="اختار المدينة أو المركز";c.appendChild(h);
  govCities(g.value).forEach(function(x){var op=document.createElement("option");op.value=x;op.textContent=x;c.appendChild(op)});
  var ot=document.createElement("option");ot.value="__other";ot.textContent="أخرى (اكتبها)";c.appendChild(ot)}
 g.addEventListener("change",upd);
 c.addEventListener("change",function(){var on=c.value=="__other";o.hidden=!on;o.required=on})};
window.WA_NUM="201147515077";
window.waLink=function(t){return "https://wa.me/"+window.WA_NUM+"?text="+encodeURIComponent(t)};
window.waOpen=function(t){var u=window.waLink(t);var w=null;try{w=window.open(u,"_blank")}catch(x){}if(!w)location.href=u};
(function(){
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
  var lines=["طلب تعديل بيانات في ميعادك","الصفحة: "+name,"المطلوب تعديله: "+d.get("change"),"الاسم: "+d.get("sender"),"التليفون: "+d.get("phone")];
  if(d.get("loc"))lines.push("الموقع: "+d.get("loc"));
  if(f.botcheck.checked)return;
  waOpen(lines.join("\n"));
  m.className="msg ok";m.textContent="فتحنالك واتساب والرسالة جاهزة. اضغط إرسال هناك عشان الطلب يوصلنا.";try{if(window.umami)umami.track("edit-request",{name:name})}catch(x){}
 });
 var card=box.querySelector(".card")||box;card.appendChild(b);card.appendChild(f);
}
function scan(){var d=document.getElementById("detail");if(d&&!d.hidden)build(d)}
new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
scan();
})();
(function(){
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
 '<label>المحافظة</label><select name="gov" required><option value="">اختار المحافظة</option></select>'+
 '<label>المدينة أو المركز</label><select name="city" required disabled><option value="">اختار المحافظة الأول</option></select><input name="cityo" hidden maxlength="100" placeholder="اكتب اسم المدينة أو المركز" style="margin-top:8px">'+
 '<label>العنوان بالتفصيل</label><input name="address" required maxlength="200">'+
 '<label>الموقع على الخريطة (اختياري)</label><div class="locrow"><input name="loc" maxlength="300" placeholder="رابط جوجل ماب أو الإحداثيات"><button type="button" class="locbtn">📍 موقعي الحالي</button></div><div class="locmsg" style="font-size:13px;margin-top:6px"></div>'+
 '<label>رقم التليفون</label><input name="phone" type="tel" inputmode="tel" required maxlength="40" autocomplete="tel">'+
 '<label>رقم واتساب (اختياري)</label><input name="wa" type="tel" inputmode="tel" maxlength="40">'+
 '<label>مواعيد العمل أو أي معلومات تانية (اختياري)</label><textarea name="notes" maxlength="1000"></textarea>'+
 '<input class="hp" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off">'+
 '<button class="send" type="submit">إرسال</button><div class="msg"></div>';
 b.addEventListener("click",function(){f.hidden=!f.hidden;if(!f.hidden)f.scrollIntoView({behavior:"smooth",block:"nearest"})});
 var lb=f.querySelector(".locbtn"),li=f.querySelector('input[name="loc"]');
 wireLoc(f);govCity(f);
 f.addEventListener("submit",function(e){e.preventDefault();
  var m=f.querySelector(".msg"),s=f.querySelector(".send"),d=new FormData(f);
  var lines=["طلب تسجيل جديد في ميعادك","الاسم: "+d.get("name"),"النوع: "+d.get("kind"),"التخصص: "+d.get("spec"),"المحافظة: "+d.get("gov"),"المدينة أو المركز: "+(d.get("city")=="__other"?d.get("cityo"):d.get("city")),"العنوان: "+d.get("address"),"التليفون: "+d.get("phone")];
  if(d.get("wa"))lines.push("واتساب: "+d.get("wa"));
  if(d.get("loc"))lines.push("الموقع: "+d.get("loc"));
  if(d.get("notes"))lines.push("مواعيد/معلومات: "+d.get("notes"));
  if(f.botcheck.checked)return;
  waOpen(lines.join("\n"));
  m.className="msg ok";m.textContent="فتحنالك واتساب والرسالة جاهزة. اضغط إرسال هناك عشان الطلب يوصلنا.";try{if(window.umami)umami.track("add-request")}catch(x){}
 });
 lv.insertBefore(f,lv.firstChild);lv.insertBefore(b,lv.firstChild);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();

(function(){
function wf(){var a=document.getElementById("wafoot");if(a)a.href=waLink("السلام عليكم، عندي استفسار بخصوص ميعادك");var r=document.getElementById("ratefoot");if(r)r.href=waLink("تقييمي لموقع ميعادك:\n⭐ التقييم من 1 إلى 5: \nرأيي في الموقع: ")}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",wf);else wf();
})();
