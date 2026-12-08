/* معاينة تجريبية: ما بتشتغل غير لو الرابط فيه ?preview=1 */
(function(){if(window.__pv)return;window.__pv=1;var wt=setInterval(function(){if(typeof data!=="undefined"&&data.length&&document.getElementById("list")&&document.getElementById("cats")){clearInterval(wt);go()}},300);function go(){
var demo=/[?&]demo=1/.test(location.search),SH=[30.861607,31.917364];
function isShared(c){return Math.abs(c[0]-SH[0])<0.0002&&Math.abs(c[1]-SH[1])<0.0002}
var oc=coords;coords=function(d){var c=oc(d);return c&&!isShared(c)?c:null};
var st=document.createElement("style");st.textContent="#pvb{position:sticky;top:0;z-index:50;background:#fff3dc;color:#7a5200;text-align:center;font-weight:800;font-size:12px;padding:4px 8px}#qf{margin:8px 0;display:grid;gap:6px}#qf .r{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;-webkit-overflow-scrolling:touch}#qf b{font-size:12px;color:#5b6b69}#qf button{flex:none;border:1px solid #cfe2df;background:#fff;color:#0b5f58;border-radius:999px;padding:6px 13px;font:inherit;font-size:13px;font-weight:700}#qf button.on{background:#0f766e;color:#fff;border-color:#0f766e}.dst{display:inline-block;background:#e8f1ff;color:#1d4ed8;border-radius:999px;padding:1px 10px;font-size:12px;font-weight:800;margin:2px 0}";document.head.appendChild(st);
var bar=document.createElement("div");bar.id="pvb";bar.textContent="🧪 نسخة معاينة تجريبية: مش ظاهرة لباقي الناس";document.body.insertBefore(bar,document.body.firstChild);
if(demo){var P=[["نموذج تجريبي أ","30.8420","31.9050"],["نموذج تجريبي ب","30.8790","31.9300"],["نموذج تجريبي ج","30.8600","31.8800"]];
 P.forEach(function(p,i){data.push({"الاسم":p[0]+" - ليس طبيب حقيقي","النوع":"دكتور","التخصص":["باطنة","أطفال","عظام"][i],"المنطقة":["الحسينية","أبو كبير","الحسينية"][i],"العنوان":"عرض تجريبي","رابط الموقع":"https://www.google.com/maps/search/?api=1&query="+p[1]+"%2C"+p[2],"المحافظة":"الشرقية","موافقة النشر":"نعم","التليفون":"","واتساب":""})});
 userPos=[30.851,31.912]}
function rowsOf(d){return data.filter(function(x){return gk(x)==gk(d)})}
function dec(){
 var cs=document.querySelectorAll("#list .card[data-id]");
 for(var i=0;i<cs.length;i++){var c=cs[i];var o=c.querySelector(".dst");if(o)o.remove();if(!userPos)continue;
  var id=c.getAttribute("data-id"),r=data.find(function(x){return lid(x)==id});if(!r)continue;var m=1e9;rowsOf(r).forEach(function(x){var k=coords(x);if(k)m=Math.min(m,km(userPos,k))});
  if(m<1e9){var s=document.createElement("span");s.className="dst";s.textContent="📍 يبعد "+(m<10?m.toFixed(1):Math.round(m))+" كم";var a=c.querySelector(".addr");if(a)a.insertAdjacentElement("beforebegin",s)}}
 qf()}
function qf(){var h=!cat&&!$("q").value.trim(),q=document.getElementById("qf");if(!q){q=document.createElement("div");q.id="qf";$("list").insertAdjacentElement("beforebegin",q);
  q.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var k=b.getAttribute("data-k"),v=b.getAttribute("data-v");
   if(k=="s"){$("spec").value=$("spec").value==v?"":v;$("spec").dispatchEvent(new Event("change",{bubbles:true}))}
   else{if($("area").value==v){$("area").value="";$("area").dispatchEvent(new Event("change",{bubbles:true}))}else{var r=data.find(function(x){return x["المنطقة"]==v});if(r){$("gov").value=govOf(r);$("gov").dispatchEvent(new Event("change",{bubbles:true}));$("area").value=v;$("area").dispatchEvent(new Event("change",{bubbles:true}))}}}})}
 q.hidden=h;if(h)return;
 var pool=data.filter(function(x){return x["الاسم"]&&(!cat||catOf(x)==cat)});
 function top(k){var m={};pool.forEach(function(x){var v=x[k];if(v)m[v]=(m[v]||0)+1});return Object.keys(m).sort(function(a,b){return m[b]-m[a]}).slice(0,8)}
 var sp=top("التخصص"),ar=top("المنطقة");
 function row(t,kk,arr,cur){return arr.length>1?'<div><b>'+t+'</b><div class="r">'+arr.map(function(v){return '<button type="button" data-k="'+kk+'" data-v="'+esc(v)+'" class="'+(cur==v?"on":"")+'">'+esc(v)+'</button>'}).join("")+'</div></div>':""}
 var html=row("التخصص","s",sp,$("spec").value)+row("المنطقة","a",ar,$("area").value);
 if(q.getAttribute("data-h")!==html){q.innerHTML=html;q.setAttribute("data-h",html)}}
var busy=0;new MutationObserver(function(){if(busy)return;busy=1;try{dec()}catch(e){}busy=0}).observe($("list"),{childList:true});
render();
}
})();
