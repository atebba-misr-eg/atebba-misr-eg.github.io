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
function govCities(g){const s=new Set(),seen=new Set();(GOV_CITIES[g]||[]).forEach(c=>{const k=anrm(c);if(!k||seen.has(k))return;seen.add(k);s.add(areaLabel(c))});data.forEach(d=>{if(govOf(d)==g&&d["المنطقة"]){const k=anrm(d["المنطقة"]);if(seen.has(k))return;seen.add(k);s.add(areaLabel(d["المنطقة"]))}});return [...s].sort((x,y)=>x.localeCompare(y,"ar"))}
const $=id=>document.getElementById(id);
const TYPES=["دكتور","مستشفى","مركز أشعة","معمل تحاليل","مركز طبي","صيدلية"];
function fill(sel,key,base){let ex=[...new Set(data.map(d=>d[key]).filter(Boolean))].filter(x=>!(base||[]).includes(x));ex=key==="التخصص"?ex.filter(x=>VZ.indexOf(x)>=0).sort((a,b)=>VZ.indexOf(a)-VZ.indexOf(b)):ex.sort((a,b)=>a.localeCompare(b,"ar"));const v=[...(base||[]),...ex];
 v.forEach(x=>{const o=document.createElement("option");o.value=x;o.textContent=x;$(sel).appendChild(o)})}
function esc(s){return (s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
var _evq=[];function evFlush(){if(!_evq.length)return;if(!(window.umami&&typeof umami.track==="function"))return;try{while(_evq.length){var e=_evq.shift();umami.track(e[0],e[1])}}catch(x){}}
function ev(n,d){var p=d||{};if(window.umami&&typeof umami.track==="function"){try{umami.track(n,p);return}catch(e){}}_evq.push([n,p]);if(_evq.length===1){var t=setInterval(function(){evFlush();if(!_evq.length)clearInterval(t)},1000)}}
try{window.addEventListener("load",evFlush)}catch(e){}
function lid(d){if(d["معرف"])return d["معرف"];let h=5381,n=gk(d);for(let i=0;i<n.length;i++)h=((h*33)^n.charCodeAt(i))>>>0;return h.toString(36)}
function bphMap(d){return (window.__bph||{})[lid(d)]||{}}
function bphOf(d){return bphMap(d)[String(d["العنوان"]||"").trim()]||""}
function bphIsOwn(d){var m=bphMap(d),k=Object.keys(m);return k.length===1&&String(d["العنوان"]||"").trim()===k[0]}
function btns(d){
 const phs=(d["التليفون"]||"").split("/").map(x=>x.replace(/\s/g,"")).filter(Boolean),wa=(window.__wa||{})[lid(d)];
 const ml=(d["رابط الموقع"]||"").trim();const mq=[d["الاسم"],d["العنوان"],d["المنطقة"]].filter(Boolean).join(" ");
 const mp=/^https?:\/\//i.test(ml)?ml:"";
 const da=`data-name="${esc(d["الاسم"])}" data-type="${esc(d["النوع"])}"`;
 const hasPh=d["فيه رقم"]=="نعم";
 const bph=bphOf(d);
 return (bph?`<a class="call" data-ev="call" ${da} data-pid="${lid(d)}" data-ph="${esc(bph)}" href="#">${bphIsOwn(d)?"اتصال":"اتصال الفرع"}</a>`:(hasPh?`<a class="call" data-ev="call" ${da} data-pid="${lid(d)}" href="#">اتصال</a>`:`<span class="calloff" ${da} aria-disabled="true">اتصال</span>`))+((wa===1||(wa===undefined&&hasPh))?`<a class="wa" data-ev="whatsapp" ${da} data-pid="${lid(d)}" data-waid="${lid(d)}" href="#"><svg class=\"wi\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\" style=\"vertical-align:-3px;margin-inline-end:6px\"><path d=\"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z\"/></svg> ${bph&&!bphIsOwn(d)?'واتساب عام':'واتساب'}</a>`:`<span class="waoff" ${da} aria-disabled="true"><svg class=\"wi\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\" style=\"vertical-align:-3px;margin-inline-end:6px\"><path d=\"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z\"/></svg> الرقم قريبًا</span>`)+(mp?`<a class="map" data-ev="map" ${da} target="_blank" rel="noopener" href="${esc(mp)}">الموقع</a>`:"");
}
let cat="";
const VZ=["أورام","باطنة","تخسيس وتغذية","جراحة أطفال","جراحة أورام","جراحة أوعية دموية","جراحة تجميل","جراحة سمنة ومناظير","جراحة عامة","جراحة عمود فقري","جراحة قلب وصدر","جراحة مخ وأعصاب","جهاز هضمي ومناظير","حساسية ومناعة","حقن مجهري وأطفال أنابيب","ذكورة وعقم","روماتيزم","سكر وغدد صماء","سمعيات","صدر وجهاز تنفسي","طب الأسرة","طب المسنين","نطق وتخاطب","طب بيطري","طب تقويمي","علاج الآلام","علاج طبيعي وإصابات ملاعب","عيون","كبد","كلى","مراكز أشعة","مسالك بولية","معامل تحاليل","ممارسة عامة","جلدية","أسنان","نفسي","أطفال وحديثي الولادة","مخ وأعصاب","عظام","نساء وتوليد","أنف وأذن وحنجرة","قلب وأوعية دموية","الأشعة التداخلية","أمراض دم"];
const EMPTYMSG={"المستشفيات":"لا يوجد مستشفيات حاليا","المراكز الطبية":"لا يوجد مركز طبي حاليا","مراكز أشعة":"لا يوجد مركز أشعة حاليا","الصيدليات":"لا يوجد صيدليات حاليا","معامل تحاليل":"لا يوجد معامل حاليا"};const CATICON={"معامل تحاليل":"🧪","مراكز أشعة":"📷","الصيدليات":"💊","المستشفيات":"🏥","المراكز الطبية":"🛏️"};
function iconSvg(name){var st=window.MIADAK_ICON_STYLE||"",ic=window.MIADAK_ICONS||{},rs=window.MIADAK_ICON_RULES||[],id="stethoscope",i;for(i=0;i<rs.length;i++){try{if(new RegExp(rs[i][1]).test(name||"")){id=rs[i][0];break}}catch(e){}}var body=ic[id]||ic.stethoscope||"";return '<svg viewBox="0 0 24 24" style="'+st+'" aria-hidden="true">'+body+'</svg>'}
function spIc(t){try{return (window.specIcon||function(){return""})(t)}catch(e){return ""}}
function typeTag(d){var sp=String(d["التخصص"]||"").trim();var combo=sp.indexOf("·")>-1;
 if(!sp)return '<span class="tag tsp">'+spIc(d["النوع"])+esc(d["النوع"])+'</span>';
 if(combo)return '<span class="tag tsp">'+spIc(d["النوع"])+esc(d["النوع"])+'</span> <span class="tag">'+esc(sp)+'</span>';
 return '<span class="tag">'+esc(d["النوع"])+'</span> <span class="tag tsp">'+spIc(sp)+esc(sp)+'</span>'}
const SPAL={"أطفال":"أطفال وحديثي الولادة","جراحة عامة ومناظير":"جراحة عامة"};
function catOf(d){const t=d["النوع"],sp=SPAL[(d["التخصص"]||"").trim()]||(d["التخصص"]||"").trim();
 if(t=="صيدلية")return "الصيدليات";if(t=="مستشفى")return "المستشفيات";if(t=="معمل تحاليل")return "معامل تحاليل";if(t=="مركز أشعة")return "مراكز أشعة";
 if(t=="مركز طبي"){if(sp.split("·").filter(x=>x.trim()).length>=3)return "المراكز الطبية";return VZ.indexOf(sp)>=0?sp:"المراكز الطبية"}
 return VZ.indexOf(sp)>=0?sp:"تخصصات أخرى"}
function paintCats(){const m=new Map();data.forEach(d=>{const c=catOf(d);if(!m.has(c))m.set(c,new Set());m.get(c).add(d["الاسم"])});
 const PIN=["المستشفيات","المراكز الطبية","مراكز أشعة","الصيدليات","معامل تحاليل"].filter(k=>m.has(k)&&m.get(k).size);const cnt=k=>m.has(k)?m.get(k).size:0;const keys=[...m.keys()].filter(k=>PIN.indexOf(k)<0&&cnt(k)).sort((a,b)=>{const ia=VZ.indexOf(a),ib=VZ.indexOf(b);return (ia<0?999:ia)-(ib<0?999:ib)});
 const tile=k=>{const n=m.has(k)?m.get(k).size:0;return '<button type="button" class="cat'+(n?'':' soon')+'" data-cat="'+esc(k)+'"><span class="ci">'+iconSvg(k)+'</span><span class="cn">'+esc(k)+'</span><span class="cc">'+(n?n:"قريبًا")+'</span></button>'};
 $("cats").innerHTML='<div class="catpin">'+PIN.map(tile).join("")+'</div>'+keys.map(tile).join("");var _all=[].slice.call($("cats").querySelectorAll(".cat")),LIM=10,_old=document.getElementById("catmore");if(_old)_old.remove();if(_all.length<=LIM+2)return;var _more=document.createElement("button");_more.type="button";_more.id="catmore";_more.style.cssText="display:block;width:100%;margin:10px 0 2px;padding:11px;border:2px solid #0f766e;border-radius:12px;background:#fff;color:#0f766e;font-weight:800;font-size:14px;font-family:inherit;cursor:pointer";var _open=false;var _apply=function(){_all.forEach(function(el,i){el.style.display=(!_open&&i>=LIM)?"none":""});_more.textContent=_open?"إظهار أقل":("عرض كل الأقسام ("+_all.length+")")};_more.onclick=function(){_open=!_open;_apply()};$("cats").parentNode.insertBefore(_more,$("cats").nextSibling);_apply()}
function gk(d){return (d["الاسم"]||"")+"|"+catOf(d)}
// العنوان الكافى: مش فاضي، ومش مجرد اسم المركز/المدينة/القرية اللى هو فيها
function addressOK(d){
 const n=s=>String(s||"").replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[^\p{L}\p{N} ]/gu," ").replace(/\s+/g," ").trim();
 const a=n(d["العنوان"]);if(!a)return false;
 const area=n(d["المنطقة"]).split(" ").filter(w=>w&&["مركز","مدينة","قرية"].indexOf(w)<0);
 const rest=a.split(" ").filter(w=>w&&["مركز","مدينة","قرية","شارع","بجوار","امام","فوق","تحت","من","في","علي","على","عند","ال"].indexOf(w)<0&&area.indexOf(w)<0);
 return rest.length>0||/\d{2,}/.test(a);
}
function cardComplete(d){return d["فيه رقم"]=="نعم"&&addressOK(d)}
function rowOK(d){const q=norm($("q").value),t=$("type").value,sp=$("spec").value,a=$("area").value,g=$("gov").value;
 return (!cat||catOf(d)==cat)&&(!t||d["النوع"]==t)&&(!sp||(SPAL[d["التخصص"]]||d["التخصص"])==sp)&&(!g||govOf(d)==g)&&(!a||anrm(d["المنطقة"])==anrm(a))&&
  (!q||(function(){const hay=norm([d["الاسم"],d["التخصص"],govOf(d),d["المنطقة"],d["العنوان"],d["النوع"]].join(" "));return q.split(/\s+/).filter(Boolean).every(function(w){return hay.indexOf(w)>-1})})())}
function groupBy(rows){const m=new Map();rows.forEach(d=>{const k=gk(d);if(!m.has(k))m.set(k,[]);m.get(k).push(d)});return [...m.values()]}
let userPos=null;
function coords(d){const ml=d["رابط الموقع"]||"";const m=/query=(-?\d+\.\d+)(?:%2C|,)(-?\d+\.\d+)/.exec(ml)||/@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(ml);return m?[+m[1],+m[2]]:null}
function km(a,b){const r=x=>x*Math.PI/180,dl=r(b[0]-a[0]),dn=r(b[1]-a[1]),h=Math.sin(dl/2)**2+Math.cos(r(a[0]))*Math.cos(r(b[0]))*Math.sin(dn/2)**2;return 12742*Math.asin(Math.sqrt(h))}
const AREA_FB={"اولاد صقر":[30.9303,31.6975],"القرين":[30.6161,31.7353],"صان الحجر":[30.9769,31.88],"منشاه ابو عمر":[30.9075,32.0225],"سعود":[30.8651,31.9652],"الاسماعيليه":[30.5833,32.2667],"ميت غمر":[30.7167,31.25]};
function anrm(s){return String(s||"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/\s+/g," ").trim()}
var _alab=null,_alabn=-1;
function areaLabel(s){var k=anrm(s);if(!k)return String(s||"").trim();
 if(!_alab||_alabn!==data.length){var m={};data.forEach(function(d){var kk=anrm(d["المنطقة"]);if(!kk)return;var v=String(d["المنطقة"]).trim();if(!v)return;var o=m[kk]||(m[kk]={});o[v]=(o[v]||0)+1});
  _alab={};Object.keys(m).forEach(function(kk){var best="",bc=-1;Object.keys(m[kk]).forEach(function(v){var c=m[kk][v];if(c>bc||(c===bc&&v.length>best.length)){best=v;bc=c}});_alab[kk]=best});_alabn=data.length}
 return _alab[k]||String(s||"").trim()}
let _ac=null,_acn=-1;
function acent(){if(_ac&&_acn===data.length)return _ac;_acn=data.length;_ac={};const g={};data.forEach(d=>{const c=coords(d);if(!c)return;const k=anrm(d["المنطقة"]);(g[k]=g[k]||[]).push(c)});for(const k in g){const a=g[k].map(x=>x[0]).sort((p,q)=>p-q),o=g[k].map(x=>x[1]).sort((p,q)=>p-q),m=a.length>>1;_ac[k]=[a[m],o[m]]}for(const k in AREA_FB)if(!_ac[k])_ac[k]=AREA_FB[k];return _ac}
function epos(d){const c=coords(d);if(c)return c;return acent()[anrm(d["المنطقة"])]||null}
function gex(rs){return rs.some(d=>coords(d))}
function gdist(rs){let m=1e9;if(!userPos)return m;rs.forEach(d=>{const c=epos(d);if(c)m=Math.min(m,km(userPos,c))});return m}
function dtag(rs){const k=gdist(rs);return k<1e9?`<div class="muted">📍 ${gex(rs)?"يبعد حوالي":"تقريبًا"} ${k<1?"أقل من 1":k<10?k.toFixed(1):Math.round(k)} كم ${gex(rs)?"(تقريبًا)":"(حسب المنطقة)"}</div>`:""}
function shurl(d){return location.origin+location.pathname+"#p="+lid(d)}
function shbtn(d){const t=d["الاسم"]+(d["التخصص"]?" - "+d["التخصص"]:"")+(d["المنطقة"]?" - "+d["المنطقة"]:"")+"\nميعادك: "+shurl(d);return `<a class="shbtn" data-ev="share" data-name="${esc(d["الاسم"])}" data-type="${esc(d["النوع"])}" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t)}">↗ شارك على واتساب</a>`}
function nearMsg(h){let m=$("nearmsg");if(!m){$("near").insertAdjacentHTML("afterend",'<div id="nearmsg" class="nearmsg" hidden></div>');m=$("nearmsg")}m.innerHTML=h||"";m.hidden=!h}
function nearErr(e){const b=$("near");b.textContent="📍 جرب تاني";const inapp=/FBAN|FBAV|Instagram|WhatsApp|Line|Messenger/i.test(navigator.userAgent);
 const code=e&&e.code;
 if(code===1)nearMsg("<b>الموقع مقفول للموقع ده.</b><br>على الآيفون: الإعدادات ‹ الخصوصية والأمان ‹ خدمات الموقع (تأكد إنها شغالة) ‹ مواقع Safari (Safari Websites) ‹ اختار «أثناء استخدام التطبيق». وبعدين ارجع هنا واضغط تاني."+(inapp?"<br>وانت فاتح الموقع من جوه تطبيق، الأفضل تفتحه من Safari.":""));
 else if(code===3)nearMsg("<b>تحديد الموقع أخد وقت.</b><br>اتأكد إن الإنترنت وخدمات الموقع شغالين وجرب تاني.");
 else nearMsg("<b>مقدرناش نلاقي موقعك دلوقتي.</b><br>اتأكد إن خدمات الموقع شغالة وإنك مش في مكان مقفول، وجرب تاني.")}
function nearTap(){const b=$("near");nearMsg("");if(userPos){userPos=null;b.textContent="📍 رتّب الأقرب ليا";render();return}
 if(!navigator.geolocation){nearMsg("المتصفح ده مش بيدعم تحديد الموقع. جرب تفتح الموقع من Safari.");b.textContent="📍 جرب تاني";return}
 b.textContent="جاري تحديد موقعك...";
 {const ok=p=>{userPos=[p.coords.latitude,p.coords.longitude];ev("near",{});render();b.textContent="✅ مرتب بالأقرب (اضغط للإلغاء)"};navigator.geolocation.getCurrentPosition(ok,e=>{if(e&&e.code!==1)navigator.geolocation.getCurrentPosition(ok,nearErr,{enableHighAccuracy:true,timeout:20000,maximumAge:0});else nearErr(e)},{enableHighAccuracy:false,timeout:12000,maximumAge:300000})}}
function todayISO(){var t=new Date();return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0")}
function vipTier(d){var v=String(d["مميز"]||"").trim().toLowerCase();if(v=="أحمر"||v=="احمر"||v=="red")return "red";if(v=="نعم"||v=="ذهبي"||v=="gold")return "gold";if(String(d["الباقة"]||"").trim().toLowerCase()!="vip")return "";var e=String(d["اشتراك_الى"]||d["اشتراك_إلى"]||"").trim().slice(0,10);return e?(e>=todayISO()?"gold":""):"gold"}
function vipRank(t){return t=="gold"?0:t=="red"?1:2}
function vipFeatured(d){if(vipTier(d))return true;var v=String(d["مميز"]||"").trim().toLowerCase();if(!(v=="نعم"||v=="ذهبي"||v=="أحمر"||v=="احمر"||v=="gold"||v=="red"))return false;var e=String(d["اشتراك_الى"]||d["اشتراك_إلى"]||"").trim().slice(0,10);return e?e>=todayISO():true}
function isVip(d){return vipTier(d)!==""}
function photoOf(d){return String(d["صور"]||"").split(/[;،,\n]/).map(function(x){return x.trim()}).filter(Boolean)}
function photoHtml(d){var p=photoOf(d),n=String(d["الاسم"]||"").replace(/^\s*(أ\.\s*د\.?|د\.|دكتور|دكتورة)\s*/,"").trim();if(p.length)return '<img class="vp" src="'+esc(p[0])+'" alt="'+esc(d["الاسم"])+'" loading="lazy">';return '<i class="av vav">'+esc(n?n.charAt(0):"⭐")+'</i>'}
function vfeat(d){var o=[],h=String(d["مواعيد العمل"]||"").trim(),s=String(d["الخدمات"]||"").trim(),p=photoOf(d);if(h)o.push('<div>🕐 '+esc(h)+'</div>');if(s)o.push('<div>🧾 '+esc(s)+'</div>');if(p.length>1)o.push('<div>🖼 '+p.length+' صور</div>');return o.length?'<div class="vfeat">'+o.join("")+'</div>':''}
function socIcon(t){t=String(t||"").toLowerCase();if(/facebook|فيسبوك|فيس|fb/.test(t))return "📘";if(/instagram|انستجرام|انستا|ig/.test(t))return "📸";if(/tiktok|تيك/.test(t))return "🎵";if(/youtube|يوتيوب|yt/.test(t))return "▶️";if(/whats|واتس/.test(t))return "💬";if(/book|حجز/.test(t))return "📅";if(/map|خريطة|موقع|site|web/.test(t))return "🌐";return "🔗"}
function socialBtns(d){var raw=String(d["روابط"]||"").trim();if(!raw)return "";var out=raw.split(";").map(function(x){x=String(x||"").trim();if(!x)return "";var p=x.split("|");var t=String(p[0]||"").trim(),u=String(p.length>1?p[1]:p[0]).trim();if(!/^https?:\/\//i.test(u)){if(u.indexOf(".")<0)return "";u="https://"+u.replace(/^\/+/,"")}var lab=(p.length>1&&t)?t:"الموقع";return '<a class="soc" target="_blank" rel="noopener" href="'+esc(u)+'">'+socIcon(t)+" "+esc(lab)+"</a>"}).filter(Boolean);return out.length?'<div class="socs">'+out.join("")+'</div>':""}
function render(){
 const res=groupBy(data.filter(rowOK));if(userPos)res.sort((a,b)=>gdist(a)-gdist(b));else{const TOPT=["مستشفى","مركز طبي","مركز أشعة","صيدلية"],nk=s=>(s||"").replace(/^\s*(أ\.\s*د\.?|د\.|دكتورة|دكتور|الدكتورة|الدكتور)\s*/,"").replace(/[أإآ]/g,"ا").trim(),rk=r=>TOPT.includes(r[0]["النوع"])?0:1;res.sort((x,y)=>rk(x)-rk(y)||nk(x[0]["الاسم"]).localeCompare(nk(y[0]["الاسم"]),"ar"))}
 {const vr=r=>Math.min.apply(null,r.map(x=>vipRank(vipTier(x))));res.sort((p,q)=>vr(p)-vr(q))}
 if(!$("cats")){const r0=document.querySelector(".row");r0.insertAdjacentHTML("beforebegin",'<div id="cats" class="cats"></div><div id="catbar" class="catbar" hidden><button type="button" id="catback">‹ كل الأقسام</button><b id="cattitle"></b></div>');
  $("cats").addEventListener("click",e=>{const b=e.target.closest(".cat");if(!b)return;cat=b.getAttribute("data-cat");ev("category",{name:cat});window.scrollTo(0,0);render()});
  $("catback").addEventListener("click",()=>{cat="";$("q").value="";$("gov").value="";$("type").value="";$("spec").value="";$("area").value="";$("area").hidden=true;render()});paintCats()}
 const home=!cat&&!$("q").value.trim();
 $("cats").hidden=!home;document.querySelector(".row").hidden=home;$("count").hidden=home;$("list").hidden=home;
 $("catbar").hidden=!cat;if(cat)$("cattitle").textContent=cat;
 if(!$("feat"))$("cats").insertAdjacentHTML("beforebegin",'<div id="feat" hidden></div>');
 if(!$("sech"))$("cats").insertAdjacentHTML("beforebegin",'<h3 id="sech" class="feath">الأقسام</h3>');$("sech").hidden=!home;
 {const fr=home?groupBy(data.filter(d=>vipFeatured(d)).sort((a,b)=>vipRank(vipTier(a))-vipRank(vipTier(b)))):[];
  $("feat").hidden=!home;
  $("feat").innerHTML=fr.length?'<h3 class="feath">⭐ مميز</h3>'+fr.map(rs=>{const d=rs[0];return '<div class="card featc"><h2>'+esc(d["الاسم"])+'</h2>'+typeTag(d)+'<div class="addr">'+esc(d["المنطقة"])+'</div><div class="btns">'+btns(d)+'</div><a class="more" href="#p='+lid(d)+'">التفاصيل ‹</a><a class="plink" href="/p/'+lid(d)+'/" title="'+esc(d["الاسم"])+' - صفحة على ميعادك">صفحة الكارت ‹</a></div>'}).join(""):'<h3 class="feath">⭐ مميز</h3><div id="adslot"></div>'}
 $("count").textContent=res.length+" نتيجة";
 if(!$("near")&&data.some(coords)){$("count").insertAdjacentHTML("beforebegin",'<button type="button" id="near" class="nearbtn">📍 رتّب الأقرب ليا</button>');$("near").addEventListener("click",nearTap)}
 if($("near"))$("near").hidden=home;
 if(!$("newest"))$("cats").insertAdjacentHTML("afterend",'<div id="newest"></div>');
 $("newest").hidden=!home;
 if(home){const seen=new Set(),nw=[];for(let i=data.length-1;i>=0&&nw.length<5;i--){const k=gk(data[i]);if(!seen.has(k)){seen.add(k);nw.push(data[i])}}
  $("newest").innerHTML='<h3 class="feath neww">🆕 جديد على ميعادك</h3>'+nw.map(d=>'<a class="nw" href="#p='+lid(d)+'"><b>'+esc(d["الاسم"])+'</b><span>'+esc([d["التخصص"]||d["النوع"],d["المنطقة"]].filter(Boolean).join(" - "))+'</span></a>').join("")}
 $("list").innerHTML=res.map(rs=>{const d=rs[0],tot=data.filter(x=>gk(x)==gk(d)).length,others=[...new Set(rs.slice(1).map(x=>x["المنطقة"]).filter(Boolean))].filter(x=>x!=d["المنطقة"]);
  const vp=isVip(d),vt=vipTier(d);return `<div class="card${vp?" vipcard"+(vt==="red"?" red":""):""}" data-id="${lid(d)}">${vp?photoHtml(d):`<i class="av">${iconSvg(catOf(d))}</i>`}${vp?(vt==="red"?'<div class="vipstrip redstrip">موثق VIP أحمر</div>':'<div class="vipstrip">⭐ موثق VIP ذهبي</div>'):""}${d["العيادة"]?`<div class="clinic">${esc(d["العيادة"])}</div>`:""}<h2>${esc(d["الاسم"])}</h2>
  ${typeTag(d)} ${tot>1?`<span class="tag">${tot} فروع</span>`:""}
  ${tot>1?(()=>{const allb=data.filter(x=>gk(x)==gk(d)),brs=rs.concat(allb.filter(x=>rs.indexOf(x)<0));return `<div class="cbrlist">`+brs.slice(0,3).map((b,i)=>`<div class="cbr"><div class="cbr-top"><span class="cbr-area">${esc(b["المنطقة"])}</span><span class="cbr-badge">${i===0?"الفرع الرئيسي":"فرع"}</span></div><div class="cbr-addr">${esc(b["العنوان"]||"")}</div><div class="cbr-acts"><div class="btns">${btns(b)}</div></div></div>`).join("")+(brs.length>3?`<div class="muted">و${brs.length-3} فروع تانية — دوس «كل الفروع»</div>`:"")+`</div>`})():`<div class="addr">${esc(d["المنطقة"])}${d["العنوان"]?" - "+esc(d["العنوان"]):""}</div>${dtag(rs)}${others.length?`<div class="muted">وكمان في: ${esc(others.join("، "))}</div>`:""}`}
  <div class="btns">${btns(d)}</div>${vp?socialBtns(d):""}${shbtn(d)}
  <a class="more" href="#p=${lid(d)}">${tot>1?"كل الفروع":"التفاصيل"} ‹</a>
  <a class="plink" href="/p/${lid(d)}/" title="${esc(d["الاسم"])} - صفحة على ميعادك">صفحة الكارت ‹</a>
  ${vp?vfeat(d):""}${d["تاريخ التأكيد"]?`<div class="upd">آخر تأكيد: ${esc(d["تاريخ التأكيد"])}</div>`:""}</div>`}).join("")||(EMPTYMSG[cat]?'<div class="empty"><div>'+(CATICON[cat]||"🩺")+'</div><b>'+EMPTYMSG[cat]+'</b></div>':'<div class="empty"><div>🔎</div><b>مفيش نتائج</b><p class="muted">جرّب كلمة تانية أو شيّل الفلتر.</p></div>');
}
window.__idAlias=null;
function aliasLoad(cb){if(window.__idAlias){cb(window.__idAlias);return}if(window.__aliasQ){window.__aliasQ.push(cb);return}window.__aliasQ=[cb];
 fetch("/ids-alias.json",{cache:"no-store"}).then(function(r){return r.ok?r.json():{}}).catch(function(){return {}}).then(function(j){window.__idAlias=j||{};var q=window.__aliasQ||[];window.__aliasQ=null;q.forEach(function(f){try{f(window.__idAlias)}catch(e){}})})}
function show(){
 const m=/^#p=([a-z0-9]+)$/.exec(location.hash),g0=m&&data.find(x=>lid(x)==m[1]);
 if(!g0&&m){aliasLoad(function(A){var n=A&&A[m[1]];if(n&&n!==m[1]){try{history.replaceState(null,"","#p="+n)}catch(e){location.hash="p="+n}show()}});$("detail").hidden=true;$("listview").hidden=false;document.title="ميعادك | دليل أطباء مصر";return}
 if(!g0){$("detail").hidden=true;$("listview").hidden=false;document.title="ميعادك | دليل أطباء مصر";return}
 const rows=data.filter(x=>gk(x)==gk(g0)).sort((a,b)=>Number(rowOK(b))-Number(rowOK(a))),d=rows[0];
 document.title=d["الاسم"]+" - ميعادك";
 const noteOf=b=>b["نبذة"]||"";
 function noteRows(b){var t=noteOf(b);if(!t)return "";
  function cut(x){return String(x||"").replace(/^[\s.،:؛\-]+|[\s.،؛\-]+$/g,"").trim()}
  var MK=[["serv",/الخدمات\s*:/],["sch",/المواعيد\s*:/],["em",/رقم\s*الطوارئ\s*:/]],pos=[];
  MK.forEach(function(m){var r=m[1].exec(t);if(r)pos.push({k:m[0],i:r.index,len:r[0].length})});
  pos.sort(function(a,b){return a.i-b.i});
  var o={desc:"",serv:"",sch:"",em:""};
  if(!pos.length)o.desc=t;else{o.desc=t.slice(0,pos[0].i);pos.forEach(function(p,ix){var e=ix+1<pos.length?pos[ix+1].i:t.length;o[p.k]=t.slice(p.i+p.len,e)})}
  var h="";
  if(cut(o.desc))h+='<dt>نبذة</dt><dd>'+esc(cut(o.desc))+'</dd>';
  if(cut(o.serv)){var it=cut(o.serv).split(/[،,]\s*/).filter(Boolean);h+='<dt>الخدمات</dt><dd><ul class="svc" style="margin:4px 0;padding-inline-start:20px">'+it.map(function(x){return '<li>'+esc(cut(x))+'</li>'}).join("")+'</ul></dd>'}
  if(cut(o.sch))h+='<dt>المواعيد</dt><dd>'+esc(cut(o.sch))+'</dd>';
  if(cut(o.em))h+='<dt>رقم الطوارئ</dt><dd>'+esc(cut(o.em))+'</dd>';
  return h}
 const dl=b=>`<dl>${govOf(b)?`<dt>المحافظة</dt><dd>${esc(govOf(b))}</dd>`:""}${b["المنطقة"]?`<dt>المدينة أو المركز</dt><dd>${esc(b["المنطقة"])}</dd>`:""}${b["العنوان"]?`<dt>العنوان</dt><dd>${esc(b["العنوان"])}</dd>`:""}${(b["الخدمات"]||"").trim()?`<dt>الخدمات</dt><dd><ul class="svc" style="margin:4px 0;padding-inline-start:20px">${(b["الخدمات"]||"").split(/[،,]\s*/).filter(Boolean).map(function(x){return "<li>"+esc(x.trim())+"</li>"}).join("")}</ul></dd>`:""}${noteRows(b)}${b["تاريخ التأكيد"]?`<dt>آخر تأكيد</dt><dd>${esc(b["تاريخ التأكيد"])}</dd>`:""}</dl>`;
 const anyPh=rows.some(x=>bphOf(x)&&!bphIsOwn(x));
 const bnote=b=>{if(bphIsOwn(b))return "";if(!anyPh)return "";var ph=bphOf(b);
  return '<div class="bnote">'+(ph?'☑️ «اتصال الفرع» بيوصّل لرقم الفرع ده — متحقق من منشور العيادة. «واتساب عام» لسه على رقم العيادة، مش رقم الفرع.':'☐ «اتصال» بيفتح أرقام العيادة — الفرع مش محدد في المصدر، ومفيش رقم منسوب له.')+'</div>'};
 const body=rows.length==1?(dl(d)+`<div class="btns big">${btns(d)}</div>`+bnote(d)):
 `<div class="cbrlist">`+rows.map((b,i)=>`<div class="cbr"><div class="cbr-top"><span class="cbr-area">${esc(b["المنطقة"]||("فرع "+(i+1)))}</span><span class="cbr-badge">${i===0?"الفرع الرئيسي":"فرع"}</span></div>${dl(b)}<div class="btns big">${btns(b)}</div>${bnote(b)}</div>`).join("")+`</div>`;
 $("detail").innerHTML=`<a class="back" href="#" id="back">› رجوع للقائمة</a><div class="card"><i class="av big">${iconSvg(catOf(d))}</i><h1>${esc(d["الاسم"])}</h1>
  ${typeTag(d)} ${rows.length>1?`<span class="tag">${rows.length} فروع</span>`:""}
  ${body}
  <a class="share shwa" data-ev="share" data-name="${esc(d["الاسم"])}" data-type="${esc(d["النوع"])}" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(d["الاسم"]+" - ميعادك\n"+shurl(d))}">↗ شارك على واتساب</a><button type="button" class="share" id="share">نسخ الرابط أو مشاركة</button><div id="shmsg" class="muted"></div><div class="qrblk" id="qrblk"><div class="qrhead">كارت للمشاركة والطباعة</div><div class="qrrow"><div class="qrimg" id="qrimg"></div><div class="qrsay"><p id="qrmsg"></p><div class="qrbtns"><button type="button" id="qrdl">نزّل الـQR</button><button type="button" id="qrcp">انسخ اللينك</button><button type="button" id="qrcp2">انسخ الرسالة</button></div></div></div><div class="qlink" id="qrlink" dir="ltr"></div><a class="qprint" href="print.html?p=${lid(d)}" target="_blank" rel="noopener">نسخة نضيفة للطباعة ‹</a></div></div>`;
 $("listview").hidden=true;$("detail").hidden=false;window.scrollTo(0,0);
 ev("view-listing",{name:d["الاسم"],spec:d["التخصص"]||d["النوع"],pid:lid(d)});
 $("back").addEventListener("click",e=>{e.preventDefault();if(history.length>1&&window.__inapp){history.back()}else{location.hash=""}});
 $("share").addEventListener("click",async()=>{
  const u=location.origin+location.pathname+"#p="+lid(d);ev("share",{name:d["الاسم"],type:d["النوع"]});
  try{if(navigator.share){await navigator.share({title:d["الاسم"],text:d["الاسم"]+" - ميعادك",url:u});return}}catch(e){if(e&&e.name=="AbortError")return}
  try{await navigator.clipboard.writeText(u);$("shmsg").textContent="تم نسخ الرابط"}catch(e){$("shmsg").textContent=u}
 });
 (function(){
  var link="https://atebba-misr-eg.github.io/p/"+lid(d)+"/";
  var msg="ده كارت "+d["الاسم"]+" على ميعادك، فيه العنوان والمواعيد والرقم: "+link;
  try{if(window.qrSvg)$("qrimg").innerHTML=qrSvg(link,132)}catch(e){}
  $("qrmsg").textContent="ده كارت "+d["الاسم"]+" على ميعادك، فيه العنوان والمواعيد والرقم:";
  if($("qrlink"))$("qrlink").textContent=link;
  function done(t){$("shmsg").textContent=t;setTimeout(function(){if($("shmsg"))$("shmsg").textContent=""},2200)}
  function copy(t){try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){done("تم النسخ")},function(){done(t)});return}}catch(e){}done(t)}
  $("qrdl").addEventListener("click",function(){
   try{var cv=qrCanvas(link,720);cv.toBlob(function(b){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="miadak-"+lid(d)+".png";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},5000);done("تم تنزيل الـQR")},"image/png")}catch(e){done("مش قادر أنزّل الصورة")}
  });
  $("qrcp").addEventListener("click",function(){copy(link)});
  $("qrcp2").addEventListener("click",function(){copy(msg)});
 })();
}
async function init(){
 const url=window.SHEET_CSV_URL||"data.csv";
 try{const u=window.SHEET_CSV_URL?url:url+"?t="+Date.now();const r=await fetch(u,{cache:"no-store"});data=parseCSV(await r.text())}catch(e){$("list").textContent="تعذر تحميل البيانات";return}
 try{const wr=await fetch("wa.json?t="+Date.now(),{cache:"no-store"});window.__wa=wr.ok?(await wr.json())||{}:{}}catch(e){window.__wa={}}
 try{const br=await fetch("branch-phones.json?t="+Date.now(),{cache:"no-store"});window.__bph=br.ok?((await br.json())||{}):{}}catch(e){window.__bph={}}
 // ينشر بس اللي موافقته "نعم" واسمه موجود
 // شرط النشر: اسم + علامة نشر = نعم. وللكروت الجديدة كمان: رقم موجود + عنوان كافٍ.
 // الكروت القديمة (منشور_سابق=نعم) مستثناة وبتفضل زى ما هى.
 data=data.filter(d=>d["الاسم"]);
 fill("type","النوع",TYPES);fill("spec","التخصص");{const gs=[...new Set(data.map(govOf).filter(Boolean))].sort((a,b)=>GOVS.indexOf(a)-GOVS.indexOf(b));
 gs.forEach(x=>{const o=document.createElement("option");o.value=x;o.textContent=x;$("gov").appendChild(o)});}
 function fillCities(){const g=$("gov").value,a=$("area");a.innerHTML='<option value="">كل المدن والمراكز</option>';a.hidden=!g;if(g)govCities(g).filter(c=>data.some(d=>govOf(d)==g&&anrm(d["المنطقة"])==anrm(c))).forEach(x=>{const o=document.createElement("option");o.value=x;o.textContent=x;a.appendChild(o)})}
 fillCities();$("gov").addEventListener("change",()=>{fillCities();render()});
 ["q","type","spec","area","gov"].forEach(i=>$(i).addEventListener("input",render));render();
 window.addEventListener("hashchange",()=>{window.__inapp=true;show()});show();
 $("list").addEventListener("click",e=>{if(e.target.closest("a:not(.more),button"))return;const c=e.target.closest(".card");if(c)location.hash="p="+c.getAttribute("data-id")});
 document.addEventListener("click",e=>{const a=e.target.closest("a[data-ev]");if(!a)return;ev(a.getAttribute("data-ev"),{name:a.getAttribute("data-name")||"",type:a.getAttribute("data-type")||"",pid:a.getAttribute("data-pid")||a.getAttribute("data-waid")||""})});
 ["type","spec","area","gov"].forEach(i=>$(i).addEventListener("change",()=>ev("filter",{field:i,value:$(i).value||"all"})));
 $("q").addEventListener("change",()=>{if($("q").value.trim())ev("search",{})});
}
init();
document.addEventListener("click",function(e){var l=e.target.closest&&e.target.closest("#nref");if(!l)return;e.preventDefault();e.stopPropagation();l.textContent="جاري التحديث...";window.__hardRefresh()},true);

(function(){
var st=document.createElement("style");
st.textContent="#rfb{position:absolute;top:16px;left:68px;width:46px;height:46px;border:0;border-radius:14px;background:#ffffff2e;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0;font-family:inherit;font-size:10px;font-weight:700;line-height:1;cursor:pointer;-webkit-tap-highlight-color:transparent}#rfb i{font-style:normal;font-size:18px;line-height:1}#hb .rfb2{position:absolute;left:12px;top:5px;width:46px;height:38px;border:0;border-radius:12px;background:#ffffff2e;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;font-family:inherit;font-size:10px;font-weight:700;line-height:1;cursor:pointer}#hb .rfb2 i{font-style:normal;font-size:15px;line-height:1}";
document.head.appendChild(st);
function mk(c,id){var b=document.createElement("button");b.type="button";b.className=c||"";if(id)b.id=id;b.setAttribute("aria-label","تحديث الصفحة");b.innerHTML="<i>🔄</i>تحديث";b.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();var n=document.getElementById("nref");if(n)n.click();else location.replace(location.pathname+"?r="+Date.now()+location.hash)});return b}
var h=document.querySelector("header");if(h&&!document.getElementById("rfb"))h.appendChild(mk("","rfb"));
setTimeout(function(){var hb=document.getElementById("hb");if(hb&&!hb.querySelector(".rfb2"))hb.appendChild(mk("rfb2"))},400);
})();

(function(){var st=document.createElement("style");st.textContent=".cats{grid-template-columns:repeat(5,1fr)!important;gap:6px!important}.catpin{display:contents}.cats .cat{min-height:92px;padding:8px 2px 7px;gap:4px;border-radius:14px}.cats .cat .ci{width:34px;height:34px;border-radius:11px;font-size:19px}.cats .cat .cn{font-size:10.5px;line-height:1.25;padding:0}.cats .cat .cc{font-size:9.5px;padding:0 5px}.cats .cat.soon .cc{background:#fff3dc;color:#9a6200}.cats .cat.soon .ci{opacity:.75}";document.head.appendChild(st)})();

window.MV="78";
window.__hardRefresh=function(){var done=false;function go(){if(done)return;done=true;try{var b=location.href.split("#")[0].split("?")[0];location.replace(b+"?v="+Date.now()+(location.hash||""))}catch(e){location.reload()}}var t=[];try{if(window.caches&&caches.keys)t.push(caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))}))}catch(e){}try{if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations)t.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.unregister()}))}))}catch(e){}try{Promise.all(t.map(function(x){return x.catch(function(){})})).then(go,go)}catch(e){go()}setTimeout(go,1200)};
(function(){var st=document.createElement("style");st.textContent="#ver{display:block;text-align:center;font-size:12px;color:#7b8c8a;padding:10px 0 18px;direction:rtl}#nav #ver{padding:14px 0 4px}#nwv{position:fixed;left:12px;right:12px;bottom:74px;z-index:60;display:flex;align-items:center;justify-content:space-between;gap:10px;background:#0f766e;color:#fff;border-radius:16px;padding:10px 14px;box-shadow:0 8px 22px #0f2f2c40;font-weight:800;font-size:14px;direction:rtl}#nwv button{border:0;background:#fff;color:#0f766e;border-radius:11px;padding:8px 16px;font-weight:800;font-family:inherit;font-size:14px}";document.head.appendChild(st);
function verTag(){try{var sc=document.querySelector('script[src*="app.js?v="]');var m=sc&&(sc.getAttribute("src").match(/app\.js\?v=([^&"']+)/)||[])[1];return m?m.slice(0,7):window.MV}catch(e){return window.MV}}
function put(){var t="النسخة v"+verTag();var n=document.getElementById("nav");if(n&&!n.querySelector("#ver")){var a=document.createElement("span");a.id="ver";a.textContent=t;n.appendChild(a)}if(!document.getElementById("verf")){var b=document.createElement("span");b.id="ver";b.className="";b.setAttribute("data-f","1");b.textContent=t;b.style.cssText="";document.body.appendChild(b);b.id="verf";b.style.cssText="display:block;text-align:center;font-size:12px;color:#7b8c8a;padding:10px 0 18px"}}
put();
window.__nrefShow=function(on){try{var d=on?"":"none";["nref","rfb"].forEach(function(id){var e=document.getElementById(id);if(e)e.style.display=d});var q=document.querySelectorAll('a[data-p="refresh"],.rfb2');for(var i=0;i<q.length;i++)q[i].style.display=d}catch(e){}};window.__verCheck=async function(){try{var r=await fetch(location.pathname+"?c="+Date.now(),{cache:"no-store"});var h=await r.text();var m=h.match(/app\.js\?v=([a-z0-9]+)/);var sc=document.querySelector('script[src*="app.js?v="]');var cv=sc?((sc.getAttribute("src").match(/app\.js\?v=([a-z0-9]+)/)||[])[1]||""):"";if(!m||!cv)return;var cmeta=document.querySelector('meta[name="miadak-build"]'),cur=cmeta?cmeta.getAttribute("content"):"";var mb=h.match(/name="miadak-build" content="([a-z0-9]+)"/),lb=mb?mb[1]:"";var same=(m[1]===cv)&&(!cur||!lb||cur===lb);if(same){window.__nrefShow(false);var o=document.getElementById("nwv");if(o)o.remove();return}window.__nrefShow(true);var dk="";try{dk=localStorage.getItem("miadak_nwv_x")||""}catch(e){}if(m[1]===dk)return;var d=document.getElementById("nwv");if(d)return;d=document.createElement("div");d.id="nwv";d.innerHTML="<span>فيه نسخة جديدة من ميعادك</span><button type=\"button\">تحديث الآن</button>";d.querySelector("button").onclick=function(){window.__hardRefresh()};var xb=document.createElement("button");xb.type="button";xb.setAttribute("aria-label","إغلاق");xb.textContent="×";xb.style.cssText="background:transparent;color:#fff;font-size:24px;font-weight:600;line-height:1;width:44px;height:40px;padding:0;margin:0 -8px 0 0;border-radius:10px;opacity:.85";xb.onclick=function(){try{localStorage.setItem("miadak_nwv_x",m[1])}catch(e){}d.remove()};d.appendChild(xb);document.body.appendChild(d)}catch(e){window.__nrefShow(true)}};setTimeout(function(){window.__verCheck()},2500);setTimeout(function(){window.__verCheck()},9000);document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")setTimeout(function(){window.__verCheck()},900)});try{if(location.search.indexOf("v=")>-1&&history.replaceState)history.replaceState(null,"",location.pathname+location.hash)}catch(e){}
})();

(function(){var A=window.ADS||[];try{var _td=todayISO();(window.ADS_SCHED||[]).forEach(function(a){if(!a)return;var f=String(a.from||"").slice(0,10),t2=String(a.to||"").slice(0,10);if(f&&_td<f)return;if(t2&&_td>t2)return;var o={type:a.type||"card",icon:a.icon||"",title:a.title||"",text:a.text||"",photo:a.photo||"",alt:a.alt||"",btn:a.btn||"",wa:a.wa||"",gold:a.gold||0};if(a.pname)o.link="#p="+lid({"الاسم":a.pname,"النوع":a.ptype||"","التخصص":a.pspec||""});A.unshift(o)})}catch(e){}A.forEach(function(a){if(a&&a.type==="card"&&a.title==="مكانك هنا")a.title="مكان إعلانك هنا"});
if(!A.some(function(a){return a&&a.offer})){A.splice(Math.min(1,A.length),0,{type:"card",offer:1,icon:"🔥",title:"أعلن معنا - عرض لفترة محدودة",text:'<span class="of">السلايدر الرئيسي <b>100</b> <s>200</s> جنيه/أسبوع</span><span class="of">الإعلان الصغير <b>60</b> <s>120</s> جنيه/أسبوع</span><span class="of g">أول أسبوع مجاني لعيادات الحسينية</span>',btn:"احجز إعلانك على واتساب",wa:"السلام عليكم، عايز أحجز إعلان في ميعادك (عرض لفترة محدودة)"})}
if(!A.some(function(x){return x&&x.vip})){var oi=0;A.forEach(function(x,k){if(x&&x.offer)oi=k});A.splice(Math.min(oi+1,A.length),0,{type:"card",vip:1,icon:"⭐",title:"اشتراك موثق VIP",text:'<span class="of">بطاقة ذهبية في أول القسم وأولوية في البحث</span><span class="of">صور ومواعيد وخدمات</span><span class="of g">250 جنيه/شهر، خصم 50% لفترة محدودة</span><span class="of">6 شهور 1200 جنيه · سنة 1800 جنيه</span><span class="vsl"></span><a class="vl" href="#/advertise">اعرف المميزات</a>'})}
var st=document.createElement("style");st.textContent=".adc .of{display:block;font-size:13px;line-height:1.5;color:inherit}.adc .of b{font-size:17px}.adc .of s{opacity:.7}.adc .of.g{font-weight:800}.adc:has(.vsl){background:linear-gradient(135deg,#8a5d00,#d4a017 55%,#f6d365);color:#2e1f00}.adc:has(.vsl) a{background:#fff;color:#7a5200}.adc.adph{background:linear-gradient(135deg,#8a5d00,#d4a017 55%,#f6d365);color:#2e1f00;padding-top:8px}.adc.adph .vph{width:62px;height:62px;border-radius:50%;object-fit:cover;border:3px solid #fff;box-shadow:0 4px 14px #0000002e;display:block;margin:0 auto}.adc.adph b{font-size:17px}.adc.adph p{font-size:12.5px;line-height:1.45}.adc.adph a{background:#fff;color:#7a5200}.socs{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 0}.socs .soc{display:inline-block;background:#fff8e1;color:#7a5200;border:1px solid #e0c98f;border-radius:999px;padding:5px 12px;font-size:12.5px;font-weight:800;text-decoration:none}";document.head.appendChild(st);
document.addEventListener("click",function(e){var vl=e.target.closest&&e.target.closest(".adc .vl,.adc:has(.vsl)");if(vl){e.preventDefault();location.hash="#/advertise";setTimeout(function(){var b=document.getElementById("vipblk");if(b)b.scrollIntoView({block:"start"})},500);return}var c=e.target.closest&&e.target.closest(".adc");if(!c||e.target.closest("a"))return;if(c.textContent.indexOf("عرض لفترة محدودة")>-1)location.hash="#/advertise"});
})();



(function(){var st=document.createElement("style");st.textContent="html{scroll-padding-top:56px}#hb .mbt,#hb .sbt{position:absolute;top:5px;width:46px;height:38px;border:0;border-radius:12px;background:#ffffff2e;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}#hb .mbt{right:12px;flex-direction:column;gap:4px}#hb .mbt span{display:block;width:22px;height:3px;border-radius:2px;background:#fff}#hb .sbt{left:64px}#hb a{min-width:0}";document.head.appendChild(st);
setTimeout(function(){var hb=document.getElementById("hb");if(!hb||hb.querySelector(".mbt"))return;
var m=document.createElement("button");m.type="button";m.className="mbt";m.setAttribute("aria-label","القائمة");m.innerHTML="<span></span><span></span><span></span>";m.addEventListener("click",function(e){e.stopPropagation();var x=document.getElementById("mb");if(x)x.click()});
var q=document.createElement("button");q.type="button";q.className="sbt";q.setAttribute("aria-label","بحث");q.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>';q.addEventListener("click",function(e){e.stopPropagation();window.scrollTo(0,0);var x=document.getElementById("sb");if(x)x.click()});
hb.appendChild(m);hb.appendChild(q)},500);
})();


(function(){var st=document.createElement("style");st.textContent="#sad{display:block;width:74%;max-width:300px;aspect-ratio:16/9;margin:14px auto;border-radius:18px;overflow:hidden;background:linear-gradient(135deg,#0b5f58,#0f766e 60%,#13907e);color:#fff;text-align:center;box-shadow:0 8px 22px #0f2f2c26;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:6px 10px;cursor:pointer;direction:rtl}#sad[hidden]{display:none}#sad .sp{background:#fff3dc;color:#9a6200;border-radius:999px;padding:2px 10px;font-weight:800;font-size:11px}#sad .sm{font-size:12px;line-height:1.3}#sad .sm b{font-size:19px}#sad .sm s{opacity:.7;font-size:11px}#sad .sg{font-size:11px;font-weight:800}#sad a{margin-top:2px;padding:6px 14px;border-radius:999px;background:linear-gradient(135deg,#ffb347,#ff8a3d);color:#fff;font-weight:800;font-size:12px;text-decoration:none}";document.head.appendChild(st);
function wl(t){return window.waLink?waLink(t):"#"}
function place(){var c=document.getElementById("cats");if(!c)return;var d=document.getElementById("sad");if(!d){d=document.createElement("div");d.id="sad";d.setAttribute("role","link");d.innerHTML='<span class="sp">عرض لفترة محدودة</span><span class="sm">الإعلان الصغير <b>60</b> جنيه/أسبوع <s>120</s></span><span class="sg">أول أسبوع مجاني لعيادات الحسينية</span><a target="_blank" rel="noopener" href="'+wl("السلام عليكم، عايز أحجز: الإعلان الصغير (عرض 60 جنيه في الأسبوع)")+'">احجز على واتساب</a>';d.addEventListener("click",function(e){if(e.target.closest("a"))return;location.hash="#/advertise"})}
var m=document.getElementById("catmore");if(m&&c.nextSibling!==m)c.parentNode.insertBefore(m,c.nextSibling);var a=m||c,n=document.getElementById("newest");if(d.previousSibling!==a)a.parentNode.insertBefore(d,a.nextSibling);if(n&&d.nextSibling!==n)d.parentNode.insertBefore(n,d.nextSibling);d.hidden=c.hidden}
setInterval(place,500);place();
})();

/* عداد تشغيل التطبيق من أيقونة الشاشة الرئيسية: حدث umami بدون أي بيانات شخصية */
(function(){function sa(){try{return (window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||(window.matchMedia&&matchMedia("(display-mode: fullscreen)").matches)||navigator.standalone===true}catch(e){return false}}
function os(){var u=navigator.userAgent||"";return /iPhone|iPad|iPod/.test(u)?"ios":/Android/.test(u)?"android":"other"}
function send(n,d,k){k=k||0;if(window.umami&&typeof umami.track==="function"){try{umami.track(n,d)}catch(e){}return}if(k<40)setTimeout(function(){send(n,d,k+1)},500)}
try{if(sa()){var d={os:os()};
 if(!sessionStorage.getItem("mdk_sa")){sessionStorage.setItem("mdk_sa","1");send("standalone-launch",d)}
 if(!localStorage.getItem("mdk_sa_dev")){localStorage.setItem("mdk_sa_dev","1");send("standalone-device",d)}}}catch(e){}
window.addEventListener("appinstalled",function(){send("app-installed",{os:os()})});
})();
/* ميعادك: الأقرب بمسافة، فلتر سريع */
(function(){if(window.__nx)return;window.__nx=1;var wt=setInterval(function(){if(typeof data!=="undefined"&&data.length&&document.getElementById("list")&&document.getElementById("cats")){clearInterval(wt);go()}},300);function go(){
var demo=false,SH=[30.861607,31.917364];
function isShared(c){return Math.abs(c[0]-SH[0])<0.0002&&Math.abs(c[1]-SH[1])<0.0002}

var st=document.createElement("style");st.textContent="#qf{margin:8px 0;display:grid;gap:6px}#qf .r{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;-webkit-overflow-scrolling:touch}#qf b{font-size:12px;color:#5b6b69}#qf button{flex:none;border:1px solid #cfe2df;background:#fff;color:#0b5f58;border-radius:999px;padding:6px 13px;font:inherit;font-size:13px;font-weight:700}#qf button.on{background:#0f766e;color:#fff;border-color:#0f766e}.dst{display:inline-block;background:#e8f1ff;color:#1d4ed8;border-radius:999px;padding:1px 10px;font-size:12px;font-weight:800;margin:2px 0}";document.head.appendChild(st);

function rowsOf(d){return data.filter(function(x){return gk(x)==gk(d)})}
function dec(){
 var cs=document.querySelectorAll("#list .card[data-id]");
 for(var i=0;i<cs.length;i++){var c=cs[i];var o=c.querySelector(".dst");if(o)o.remove();if(!userPos)continue;
  var id=c.getAttribute("data-id"),r=data.find(function(x){return lid(x)==id});if(!r)continue;var m=1e9,ex=false;rowsOf(r).forEach(function(x){var k=epos(x);if(k)m=Math.min(m,km(userPos,k));if(coords(x))ex=true});
  if(m<1e9){var s=document.createElement("span");s.className="dst";s.textContent=(ex?"📍 يبعد ":"📍 تقريبًا ")+(m<10?m.toFixed(1):Math.round(m))+(ex?" كم":" كم (حسب المنطقة)");var a=c.querySelector(".addr");if(a)a.insertAdjacentElement("beforebegin",s)}}
 qf()}
function qf(){var h=!cat&&!$("q").value.trim(),q=document.getElementById("qf");if(!q){q=document.createElement("div");q.id="qf";$("list").insertAdjacentElement("beforebegin",q);
  q.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var k=b.getAttribute("data-k"),v=b.getAttribute("data-v");
   if(k=="s"){$("spec").value=$("spec").value==v?"":v;$("spec").dispatchEvent(new Event("input",{bubbles:true}))}
   else{if(anrm($("area").value)==anrm(v)){$("area").value="";$("area").dispatchEvent(new Event("input",{bubbles:true}))}else{var r=data.find(function(x){return anrm(x["المنطقة"])==anrm(v)});if(r){$("gov").value=govOf(r);$("gov").dispatchEvent(new Event("change",{bubbles:true}));$("area").value=areaLabel(v);$("area").dispatchEvent(new Event("input",{bubbles:true}))}}}})}
 q.hidden=h;if(h)return;
 var pool=data.filter(function(x){return x["الاسم"]&&(!cat||catOf(x)==cat)});
 function top(k){var m={},ord=[];pool.forEach(function(x){var v=x[k];if(!v)return;var key=(k==="المنطقة")?anrm(v):v;if(!m[key]){m[key]={n:0,v:(k==="المنطقة")?areaLabel(v):v};ord.push(key)}m[key].n++});return ord.sort(function(a,b){return m[b].n-m[a].n}).slice(0,8).map(function(key){return m[key].v})}
 var sp=top("التخصص"),ar=top("المنطقة");
 function row(t,kk,arr,cur){return arr.length>1?'<div><b>'+t+'</b><div class="r">'+arr.map(function(v){return '<button type="button" data-k="'+kk+'" data-v="'+esc(v)+'" class="'+(cur==v?"on":"")+'">'+esc(v)+'</button>'}).join("")+'</div></div>':""}
 var html=row("التخصص","s",sp,$("spec").value)+row("المنطقة","a",ar,$("area").value);
 if(q.getAttribute("data-h")!==html){q.innerHTML=html;q.setAttribute("data-h",html)}}
var busy=0;new MutationObserver(function(){if(busy)return;busy=1;try{dec()}catch(e){}busy=0}).observe($("list"),{childList:true});
render();
}
})();
