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
const $=id=>document.getElementById(id);
const TYPES=["دكتور","مستشفى","مركز أشعة","معمل تحاليل","مركز طبي","صيدلية"];
function fill(sel,key,base){const ex=[...new Set(data.map(d=>d[key]).filter(Boolean))].filter(x=>!(base||[]).includes(x)).sort((a,b)=>a.localeCompare(b,"ar"));const v=[...(base||[]),...ex];
 v.forEach(x=>{const o=document.createElement("option");o.value=x;o.textContent=x;$(sel).appendChild(o)})}
function esc(s){return (s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function ev(n,d){try{if(window.umami)umami.track(n,d||{})}catch(e){}}
function render(){
 const q=norm($("q").value),t=$("type").value,s=$("spec").value,a=$("area").value;
 const res=data.filter(d=>(!t||d["النوع"]==t)&&(!s||d["التخصص"]==s)&&(!a||d["المنطقة"]==a)&&
  (!q||norm([d["الاسم"],d["التخصص"],d["المنطقة"],d["العنوان"],d["النوع"]].join(" ")).includes(q)));
 $("count").textContent=res.length+" نتيجة";
 $("list").innerHTML=res.map(d=>{
  const phs=(d["التليفون"]||"").split("/").map(x=>x.replace(/\s/g,"")).filter(Boolean),wa=intl(d["واتساب"]);
  const ml=(d["رابط الموقع"]||"").trim();const mq=[d["الاسم"],d["العنوان"],d["المنطقة"]].filter(Boolean).join(" ");
  const mp=/^https?:\/\//i.test(ml)?ml:(mq?"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(mq):"");
  return `<div class="card"><h2>${esc(d["الاسم"])}</h2>
  <span class="tag">${esc(d["النوع"])}</span>${d["التخصص"]?`<span class="tag">${esc(d["التخصص"])}</span>`:""}
  <div class="addr">${esc(d["المنطقة"])}${d["العنوان"]?" - "+esc(d["العنوان"]):""}</div>
  <div class="btns">${phs.map((p,i)=>`<a class="call" data-ev="call" data-name="${esc(d["الاسم"])}" data-type="${esc(d["النوع"])}" href="tel:${encodeURIComponent(p)}">اتصال${phs.length>1?" "+(i+1):""}</a>`).join("")}${wa?`<a class="wa" data-ev="whatsapp" data-name="${esc(d["الاسم"])}" data-type="${esc(d["النوع"])}" href="https://wa.me/${wa}">واتساب</a>`:""}${mp?`<a class="map" data-ev="map" data-name="${esc(d["الاسم"])}" data-type="${esc(d["النوع"])}" target="_blank" rel="noopener" href="${esc(mp)}">الموقع</a>`:""}</div>
  ${d["تاريخ التأكيد"]?`<div class="upd">آخر تأكيد: ${esc(d["تاريخ التأكيد"])}</div>`:""}</div>`}).join("")||'<p class="muted">مفيش نتائج.</p>';
}
async function init(){
 const url=window.SHEET_CSV_URL||"data.csv";
 try{const u=window.SHEET_CSV_URL?url:url+"?t="+Date.now();const r=await fetch(u,{cache:"no-store"});data=parseCSV(await r.text())}catch(e){$("list").textContent="تعذر تحميل البيانات";return}
 // ينشر بس اللي موافقته "نعم" واسمه موجود
 data=data.filter(d=>d["الاسم"]&&d["موافقة النشر"]=="نعم");
 fill("type","النوع",TYPES);fill("spec","التخصص");fill("area","المنطقة");
 ["q","type","spec","area"].forEach(i=>$(i).addEventListener("input",render));render();
 $("list").addEventListener("click",e=>{const a=e.target.closest("a[data-ev]");if(!a)return;ev(a.getAttribute("data-ev"),{name:a.getAttribute("data-name")||"",type:a.getAttribute("data-type")||""})});
 ["type","spec","area"].forEach(i=>$(i).addEventListener("change",()=>ev("filter",{field:i,value:$(i).value||"all"})));
 $("q").addEventListener("change",()=>{if($("q").value.trim())ev("search",{})});
}
init();
