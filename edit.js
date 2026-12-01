(function(){
var KEY="487be004-0905-426c-b214-da8012acb66a";
var st=document.createElement("style");
st.textContent=".editbtn{width:100%;margin-top:10px;padding:12px;border:1px dashed #0f766e;background:#f2faf8;color:#0f766e;border-radius:10px;font-size:16px;font-weight:bold;font-family:inherit}"+
".ef{margin-top:12px;padding-top:12px;border-top:1px solid #e3ecea}.ef label{display:block;font-size:14px;color:#41524f;margin:10px 0 4px}.ef textarea{width:100%;min-height:96px;padding:12px;font-size:16px;border:1px solid #c5d3d1;border-radius:10px;font-family:inherit;box-sizing:border-box}.ef .send{width:100%;margin-top:12px;padding:13px;border:0;background:#0f766e;color:#fff;border-radius:10px;font-size:16px;font-weight:bold;font-family:inherit}.ef .send[disabled]{opacity:.6}.ef .msg{margin-top:10px;font-size:15px}.ef .ok{color:#0f766e;font-weight:bold}.ef .err{color:#b42318}.ef .hp{display:none}";
document.head.appendChild(st);
function build(box){
 var h=box.querySelector("h1");if(!h||box.querySelector(".editbtn"))return;
 var name=h.textContent.trim();
 var b=document.createElement("button");b.type="button";b.className="editbtn";b.textContent="عدّل بيانات عيادتك";
 var f=document.createElement("form");f.className="ef";f.hidden=true;
 f.innerHTML='<div class="muted">لو إنت صاحب «<span class="nm"></span>» ابعتلنا التعديل وهنراجعه ونحدّث الصفحة.</div>'+
 '<label>إيه المطلوب تعديله؟</label><textarea name="change" required maxlength="1500" placeholder="مثال: رقم التليفون الجديد، مواعيد العمل، العنوان..."></textarea>'+
 '<label>اسمك</label><input name="sender" required maxlength="100" autocomplete="name">'+
 '<label>رقم تليفونك للتواصل</label><input name="phone" type="tel" inputmode="tel" required maxlength="20" autocomplete="tel">'+
 '<input class="hp" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off">'+
 '<button class="send" type="submit">إرسال</button><div class="msg"></div>';
 f.querySelector(".nm").textContent=name;
 b.addEventListener("click",function(){f.hidden=!f.hidden;if(!f.hidden)f.scrollIntoView({behavior:"smooth",block:"nearest"})});
 f.addEventListener("submit",function(e){e.preventDefault();
  var m=f.querySelector(".msg"),s=f.querySelector(".send"),d=new FormData(f);
  var body={access_key:KEY,subject:"طلب تعديل - "+name,from_name:"ميعادك",listing:name,
   change:d.get("change"),sender:d.get("sender"),phone:d.get("phone"),page:location.href,botcheck:f.botcheck.checked?"1":""};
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
