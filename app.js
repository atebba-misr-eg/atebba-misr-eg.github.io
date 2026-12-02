function parseCSV(t){const rows=[];let r=[],f="",q=false;t=t.replace(/^\uFEFF/,"");
 for(let i=0;i<t.length;i++){const c=t[i];
  if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}
  else if(c=='"')q=true;else if(c==","){r.push(f);f=""}
  else if(c=="\n"||c=="\r"){if(c=="\r"&&t[i+1]=="\n")i++;r.push(f);f="";if(r.some(x=>x.trim()))rows.push(r);r=[]}
  else f+=c}
 if(f||r.length){r.push(f);rows.push(r)}
 const h=rows.shift().map(x=>x.trim());
 return rows.map(a=>{const o={};h.forEach((k,i)=>o[k]=(a[i]||"").trim());return o});}
const norm=s=>(s||"").replace(/[\u064B-\u065F]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").toLowerCase();
function intl(p){p=(p||"").replace(/\D/g,"");if(p.startsWith("0020"))p=p.slice(2);if(p.startsWith("20"))return p;if(p.startsWith("0"))return "2"+p;return p?"20"+p:""}
let data=[];
const GOVS=["القاهرة","الجيزة","الإسكندرية","القليوبية","الشرقية","الدقهلية","الغربية","المنوفية","البحيرة","كفر الشيخ","دمياط","بورسعيد","الإسماعيلية","السويس","شمال سيناء","جنوب سيناء","الفيوم","بني سويف","المنيا","أسيوط","سوهاج","قنا","الأقصر","أسوان","البحر الأحمر","الوادي الجديد","مطروح"];
const GOV_CITIES={"الشرقية":["الزقازيق","العاشر من رمضان","بلبيس","أبو حماد","أبو كبير","ههيا","ديرب نجم","فاقوس","الحسينية","كفر صقر","منيا القمح","مشتول السوق","الإبراهيمية","أولاد صقر","القرين","الصالحية الجديدة","صان الحجر","القنايات","منشأة أبو عمر","سعود","يشة قايد"],"الدقهلية":["ميت غمر"],"بورسعيد":["بورسعيد"],"الإسماعيلية":["الإسماعيلية"]};
const CITY_GOV={};Object.keys(GOV_CITIES).forEach(g=>GOV_CITIES[g].forEach(c=>CITY_GOV[c]=g));
function govOf(d){return d["المحافظة"]||CITY_GOV[d["المنطقة"]]||""}
function govCities(g){const s=new Set(GOV_CITIES[g]||[]);data.forEach(d=>{if(govOf(d)==g&&d["المنطقة"])s.add(d["المنطقة"])});return [...s].sort((x,y)=>x.localeCompare(y,"ar"))}
const $=id=>document.getElementById(id);
const TYPES=["دكتور","مستشفى","مركز أشعة","معمل تحاليل","مركز طبي","صيدلية"];
function fill(sel,key,base){const ex=[...new Set(data.map(d=>d[key]).filter(Boolean))].filter(x=>!(base||[]).includes(x)).sort((a,b)=>a.localeCompare(b,"ar"));const v=[...(base||[]),...ex];
 v.forEach(x=>{const o=document.createElement("option");o.value=x;o.textContent=x;$(sel).appendChild(o)})}
function esc(s){return (s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function ev(n,d){try{if(window.umami)umami.track(n,d||{})}catch(e){}}
function lid(d){let h=5381,n=d["الاسم"]||"";for(let i=0;i<n.length;i++)h=((h*33)^n.charCodeAt(i))>>>0;return h.toString(36)}
function btns(d){
 const phs=(d["التليفون"]||"").split("/").map(x=>x.replace(/\s/g,"")).filter(Boolean),wa=intl(d["واتساب"]);
 const ml=(d["رابط الموقع"]||"").trim();const mq=[d["الاسم"],d["العنوان"],d["المنطقة"]].filter(Boolean).join(" ");
 const mp=/^https?:\/\//i.test(ml)?ml:(mq?"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(mq):"");
 const da=`data-name="${esc(d["الاسم"])}" data-type="${esc(d["النوع"])}"`;
 return phs.map((p,i)=>`<a class="call" data-ev="call" ${da} href="tel:${encodeURIComponent(p)}">اتصال${phs.length>1?" "+(i+1):""}</a>`).join("")+(wa?`<a class="wa" data-ev="whatsapp" ${da} href="https://wa.me/${wa}">واتساب</a>`:"")+(mp?`<a class="map" data-ev="map" ${da} target="_blank" rel="noopener" href="${esc(mp)}">الموقع</a>`:"");
}
function render(){
 const q=norm($("q").value),t=$("type").value,s=$("spec").value,a=$("area").value,g=$("gov").value;
 const res=data.filter(d=>(!t||d["النوع"]==t)&&(!s||d["التخصص"]==s)&&(!g||govOf(d)==g)&&(!a||d["المنطقة"]==a)&&
  (!q||norm([d["الاسم"],d["التخصص"],govOf(d),d["المنطقة"],d["العنوان"],d["النوع"]].join(" ")).includes(q)));
 $("count").textContent=res.length+" نتيجة";
 $("list").innerHTML=res.map(d=>`<div class="card" data-id="${lid(d)}"><h2>${esc(d["الاسم"])}</h2>
  <span class="tag">${esc(d["النوع"])}</span>${d["التخصص"]?`<span class="tag">${esc(d["التخصص"])}</span>`:""}
  <div class="addr">${esc(d["المنطقة"])}${d["العنوان"]?" - "+esc(d["العنوان"]):""}</div>
  <div class="btns">${btns(d)}</div>
  <a class="more" href="#p=${lid(d)}">التفاصيل ‹</a>
  ${d["تاريخ التأكيد"]?`<div class="upd">آخر تأكيد: ${esc(d["تاريخ التأكيد"])}</div>`:""}</div>`).join("")||'<p class="muted">مفيش نتائج.</p>';
}
function show(){
 const m=/^#p=([a-z0-9]+)$/.exec(location.hash),d=m&&data.find(x=>lid(x)==m[1]);
 if(!d){$("detail").hidden=true;$("listview").hidden=false;document.title="ميعادك | دليل أطباء مصر";return}
 document.title=d["الاسم"]+" - ميعادك";
 const note=d["ملاحظات"]&&!/تجريبي/.test(d["ملاحظات"])?d["ملاحظات"]:"";
 $("detail").innerHTML=`<a class="back" href="#" id="back">› رجوع للقائمة</a><div class="card"><h1>${esc(d["الاسم"])}</h1>
  <span class="tag">${esc(d["النوع"])}</span>${d["التخصص"]?`<span class="tag">${esc(d["التخصص"])}</span>`:""}
  <dl>${govOf(d)?`<dt>المحافظة</dt><dd>${esc(govOf(d))}</dd>`:""}${d["المنطقة"]?`<dt>المدينة أو المركز</dt><dd>${esc(d["المنطقة"])}</dd>`:""}${d["العنوان"]?`<dt>العنوان</dt><dd>${esc(d["العنوان"])}</dd>`:""}${note?`<dt>ملاحظات</dt><dd>${esc(note)}</dd>`:""}${d["تاريخ التأكيد"]?`<dt>آخر تأكيد</dt><dd>${esc(d["تاريخ التأكيد"])}</dd>`:""}</dl>
  <div class="btns big">${btns(d)}</div>
  <button type="button" class="share" id="share">مشاركة</button><div id="shmsg" class="muted"></div></div>`;
 $("listview").hidden=true;$("detail").hidden=false;window.scrollTo(0,0);
 ev("view-listing",{name:d["الاسم"],type:d["النوع"]});
 $("back").addEventListener("click",e=>{e.preventDefault();if(history.length>1&&window.__inapp){history.back()}else{location.hash=""}});
 $("share").addEventListener("click",async()=>{
  const u=location.origin+location.pathname+"#p="+lid(d);ev("share",{name:d["الاسم"],type:d["النوع"]});
  try{if(navigator.share){await navigator.share({title:d["الاسم"],text:d["الاسم"]+" - ميعادك",url:u});return}}catch(e){if(e&&e.name=="AbortError")return}
  try{await navigator.clipboard.writeText(u);$("shmsg").textContent="تم نسخ الرابط"}catch(e){$("shmsg").textContent=u}
 });
}
async function init(){
 const url=window.SHEET_CSV_URL||"data.csv";
 try{const u=window.SHEET_CSV_URL?url:url+"?t="+Date.now();const r=await fetch(u,{cache:"no-store"});data=parseCSV(await r.text())}catch(e){$("list").textContent="تعذر تحميل البيانات";return}
 // ينشر بس اللي موافقته "نعم" واسمه موجود
 data=data.filter(d=>d["الاسم"]&&d["موافقة النشر"]=="نعم");
 fill("type","النوع",TYPES);fill("spec","التخصص");{const gs=[...new Set(data.map(govOf).filter(Boolean))].sort((a,b)=>GOVS.indexOf(a)-GOVS.indexOf(b));
 gs.forEach(x=>{const o=document.createElement("option");o.value=x;o.textContent=x;$("gov").appendChild(o)});}
 function fillCities(){const g=$("gov").value,a=$("area");a.innerHTML='<option value="">كل المدن والمراكز</option>';a.hidden=!g;if(g)govCities(g).filter(c=>data.some(d=>govOf(d)==g&&d["المنطقة"]==c)).forEach(x=>{const o=document.createElement("option");o.value=x;o.textContent=x;a.appendChild(o)})}
 fillCities();$("gov").addEventListener("change",()=>{fillCities();render()});
 ["q","type","spec","area","gov"].forEach(i=>$(i).addEventListener("input",render));render();
 window.addEventListener("hashchange",()=>{window.__inapp=true;show()});show();
 $("list").addEventListener("click",e=>{if(e.target.closest("a:not(.more),button"))return;const c=e.target.closest(".card");if(c)location.hash="p="+c.getAttribute("data-id")});
 document.addEventListener("click",e=>{const a=e.target.closest("a[data-ev]");if(!a)return;ev(a.getAttribute("data-ev"),{name:a.getAttribute("data-name")||"",type:a.getAttribute("data-type")||""})});
 ["type","spec","area","gov"].forEach(i=>$(i).addEventListener("change",()=>ev("filter",{field:i,value:$(i).value||"all"})));
 $("q").addEventListener("change",()=>{if($("q").value.trim())ev("search",{})});
}
init();
