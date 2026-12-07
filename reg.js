(function(){
var W="https://miadak-review.rizkm781.workers.dev/submit";
var WA="201147515077";
var F=["الاسم","النوع","التخصص","المنطقة","العنوان","التليفون","مواعيد العمل","ملاحظات"];
function waText(d){
  var s="طلب تسجيل جديد في ميعادك\n";
  for(var i=0;i<F.length;i++){if(d[F[i]])s+=F[i]+": "+d[F[i]]+"\n"}
  return s;
}
document.addEventListener("submit",function(e){
  var f=e.target;
  if(!f||f.id!=="regf")return;
  e.preventDefault();
  var m=document.getElementById("regm");
  var b=f.querySelector('button[type=submit]');
  var d={},i,el;
  for(i=0;i<F.length;i++){el=f.querySelector('[name="'+F[i]+'"]');d[F[i]]=el?String(el.value||"").trim():""}
  if(!d["الاسم"]||!d["التليفون"]){if(m)m.textContent="اكتب الاسم ورقم التليفون على الأقل.";return}
  var digits=d["التليفون"].replace(/[^0-9+]/g,"");
  if(digits.length<7){if(m)m.textContent="رقم التليفون مش مظبوط.";return}
  d["التليفون"]=digits;
  if(b)b.disabled=true;
  if(m)m.textContent="بنسجل بياناتك...";
  var ctl=window.AbortController?new AbortController():null;
  var tm=setTimeout(function(){if(ctl)ctl.abort()},15000);
  fetch(W,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d),signal:ctl?ctl.signal:undefined})
   .then(function(r){clearTimeout(tm);return r.json()})
   .then(function(j){
     if(!j||!j.ok)throw 0;
     var url="https://wa.me/"+WA+"?text="+encodeURIComponent(waText(d));
     f.innerHTML='<div style="background:#e0f3ef;border:1px solid #b7e2d8;border-radius:12px;padding:14px;font-weight:700;color:#0b5f58;text-align:center;line-height:1.8">تم استلام بياناتك ✔<br><span style="font-weight:600;font-size:13px;color:#3c625d">هنراجعها وننشرها على الموقع بعد الموافقة.</span><div style="margin-top:12px;font-weight:800;color:#0b5f58">دوس إرسال فى واتساب عشان طلبك يوصلنا</div><a href="'+url+'" target="_blank" rel="noopener" style="display:inline-block;margin-top:10px;background:#25d366;color:#fff;text-decoration:none;font-weight:800;padding:12px 24px;border-radius:12px">افتح واتساب</a></div>';
     setTimeout(function(){try{location.href=url}catch(x){}},900);
   })
   .catch(function(){clearTimeout(tm);if(b)b.disabled=false;if(m)m.textContent="حصلت مشكلة في الإرسال. جرب تاني بعد شوية."});
});
})();
