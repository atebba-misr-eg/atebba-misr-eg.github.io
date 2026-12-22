/* واجهة ميعادك التجريبية — بيانات حقيقية من الدليل، بدون أي تغيير على الموقع الرسمي */
(function(){
"use strict";
var PREVIEW=location.pathname.indexOf("/new/")===0;
var SITE="https://atebba-misr-eg.github.io", API="https://miadak-review.rizkm781.workers.dev/p?id=", KEY="miadak";
var THEME_KEY="miadak_theme";
function themeNow(){ try{ var t=localStorage.getItem(THEME_KEY); return t==="night"?"night":"day" }catch(e){ return "day" } }
function setTheme(t){ t=(t==="night")?"night":"day";
  document.documentElement.setAttribute("data-theme",t);
  var m=document.querySelector('meta[name="theme-color"]'); if(m)m.setAttribute("content",t==="night"?"#0B3A32":"#f2f6f5");
  var sw=document.getElementById("thm"); if(sw)sw.setAttribute("aria-checked",t==="night"?"true":"false");
  var lb=document.getElementById("thml"); if(lb)lb.textContent=(t==="night"?"ليل ميعادك مفعّل":"ليل ميعادك");
  try{ localStorage.setItem(THEME_KEY,t) }catch(e){}
}
try{ document.documentElement.setAttribute("data-theme",themeNow()) }catch(e){}
var DATA=[],POP=[],WA={},IDS={},PROV=[],CENTER=null,STATE={cat:"أطباء",spec:"",city:"",q:"",view:"home",page:"",prev:"",sel:null,geo:null,ndAll:false,limit:6,acc:{role:"",step:0,user:null,err:"",busy:false},specOpen:false,dspec:"",darea:"",dall:false,dallAreas:false,fopen:false,ftype:""};

function el(id){return document.getElementById(id)}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function nrm(s){return String(s||"").replace(/\s+/g," ").trim()}

function parseCSV(t){
  t=t.replace(/^\uFEFF/,"");var rows=[],row=[],f="",q=false,i=0,c;
  for(;i<t.length;i++){c=t[i];
    if(q){ if(c==='"'){ if(t[i+1]==='"'){f+='"';i++;} else q=false; } else f+=c; }
    else if(c==='"'){q=true}
    else if(c===","){row.push(f);f=""}
    else if(c==="\n"){row.push(f);rows.push(row);row=[];f=""}
    else if(c==="\r"){}
    else f+=c;
  }
  if(f.length||row.length){row.push(f);rows.push(row)}
  var h=rows.shift()||[],out=[];
  rows.forEach(function(r){ if(!r.length||!nrm(r[0]))return; var o={}; h.forEach(function(k,j){o[nrm(k)]=r[j]||""}); out.push(o) });
  return out;
}
function coords(r){
  var u=r["رابط الموقع"]||"",m=/[?&]query=(-?\d+(?:\.\d+)?)(?:%2C|,)(-?\d+(?:\.\d+)?)/i.exec(u);
  return m?[parseFloat(m[1]),parseFloat(m[2])]:null;
}
function km(a,b){var r=Math.PI/180,dl=r*(b[0]-a[0]),dn=r*(b[1]-a[1]);
  var h=Math.pow(Math.sin(dl/2),2)+Math.cos(r*a[0])*Math.cos(r*b[0])*Math.pow(Math.sin(dn/2),2);
  return 12742*Math.asin(Math.sqrt(h));}
var DAYS=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
function hoursOf(r){
  var nb=r["نبذة"]||""; if(/غير متاح حاليًا/.test(nb))return null;
  var i=nb.indexOf("المواعيد"); return i<0?null:nb.slice(i);
}
function openState(r){
  var h=hoursOf(r); if(!h)return null;
  var days=[],all=/يوميًا|يوميا|كل يوم/.test(h);
  DAYS.forEach(function(d){ if(h.indexOf(d)>=0) days.push(d) });
  var ex=/عدا\s*([^\.]+)/.exec(h);
  if(ex){ DAYS.forEach(function(d){ if(ex[1].indexOf(d)>=0){ days=days.filter(function(x){return x!==d}); all=all&&ex[1].indexOf(d)<0 } }) }
  var now=new Date(),cairo=new Date(now.toLocaleString("en-US",{timeZone:"Africa/Cairo"}));
  var today=DAYS[cairo.getDay()],mins=cairo.getHours()*60+cairo.getMinutes();
  if(!all && days.length && days.indexOf(today)<0) return "closed";
  var m=/من\s*(?:الساعة\s*)?(\d{1,2})(?::(\d{2}))?\s*(ظهر|صباح|مساء|عصر|ليل|ص)?\s*(?:إلى|الى|ل|حتى)\s*(\d{1,2})(?::(\d{2}))?\s*(ظهر|صباح|مساء|عصر|ليل|ص)?/.exec(h);
  if(!m) return null;
  function to24(hh,mm,per,next){
    var v=parseInt(hh,10)+(mm?parseInt(mm,10)/60:0);
    if(/ظهر|مساء|عصر|ليل/.test(per||"") && v<12) v+=12;
    if(/صباح/.test(per||"") && v===12) v=0;
    return v;
  }
  var s=to24(m[1],m[2],m[3]),e=to24(m[4],m[5],m[6]);
  if(e<=s) e+=12;
  var cur=mins/60;
  return (cur>=s&&cur<=e)?"open":"closed";
}
function dec(t){ if(!t)return""; if(/^[0-9+]+$/.test(t))return t;
  try{ t=t.replace(/-/g,"+").replace(/_/g,"/"); while(t.length%4)t+="=";
    var b=atob(t),o="",i; for(i=0;i<b.length;i++)o+=String.fromCharCode(b.charCodeAt(i)^KEY.charCodeAt(i%KEY.length));
    return o;}catch(e){return""} }
function initials(n){ var s=String(n||"").replace(/^(د\.|د\/|دكتور|دكتورة|عيادة|مركز|معمل|صيدلية|مستشفى)\s*/,"").trim(); return s.charAt(0)||"م"; }
function catOf(r){
  var t=nrm(r["النوع"]),s=nrm(r["التخصص"]);
  if(t==="دكتور")return "أطباء";
  if(t==="صيدلية")return "صيدليات";
  if(t==="معمل تحاليل")return "معامل";
  if(t==="مركز أشعة"||s==="مراكز أشعة")return "أشعة";
  if(t==="مركز طبي")return "مراكز طبية";
  if(t==="مستشفى")return "مستشفيات";
  return "أخرى";
}
function isVip(r){ var v=nrm(r["مميز"]).toLowerCase(); var ok=(v==="نعم"||v==="ذهبي"||v==="أحمر"||v==="احمر")||nrm(r["الباقة"]).toLowerCase()==="vip"; if(!ok)return 0; var e=nrm(r["اشتراك_الى"]||r["اشتراك_إلى"]).slice(0,10); if(e&&e<todayISO())return 0; return 1 }
function buildModel(){
  var by={},i,r,lid,c;
  for(i=0;i<DATA.length;i++){
    r=DATA[i]; lid=nrm(r["الاسم"])+"|"+nrm(r["التخصص"]);
    c=coords(r);
    if(!by[lid]) by[lid]={id:IDS[nrm(r["الاسم"])]||nrm(r["معرف"]),name:nrm(r["الاسم"]),spec:nrm(r["التخصص"]),type:nrm(r["النوع"]),cat:catOf(r),
      verified:nrm(r["محقق"])==="نعم",branches:[],wa:0,row:r};
    var _bid=IDS[nrm(r["الاسم"])]||nrm(r["معرف"]); var _bph=(((window.__BPH||{})[_bid])||{})[nrm(r["العنوان"])]||"";
    by[lid].branches.push({area:nrm(r["المنطقة"]),addr:nrm(r["العنوان"]),c:c,row:r,id:_bid,ph:_bph});
    if(isVip(r)) by[lid].vip=1;
  }
  PROV=Object.keys(by).map(function(k){return by[k]});
  PROV.forEach(function(p){
    var best=null,bd=1e9;
    p.branches.forEach(function(b){ if(!b.c)return; var d=CENTER?km(CENTER,b.c):0; if(d<bd){bd=d;best=b} });
    p.near=best; p.dist=best?bd:null; p.area=best?best.area:(p.branches[0]||{}).area||"";
    p.addr=best?best.addr:(p.branches[0]||{}).addr||"";
    p.map=(best&&best.row["رابط الموقع"])||p.row["رابط الموقع"]||"";
    p.specs=String(p.spec||'').split('·').map(function(t){return t.trim()}).filter(Boolean);
    p.open=openState(p.row);
    var hp=nrm((p.row||{})["فيه رقم"]);
    p.hasPhone=!!hp&&hp!=="لا"&&hp!=="0";
    p.wa=(WA[p.id]===1||(WA[p.id]===undefined&&p.hasPhone))?1:0;
    p.multi=p.branches.length>1;
  });
}
function recalc(origin){ PROV.forEach(function(p){ var best=null,bd=1e9;
  p.branches.forEach(function(b){ if(!b.c)return; var d=km(origin,b.c); if(d<bd){bd=d;best=b} });
  p.near=best; p.dist=best?bd:null; p.area=best?best.area:(p.branches[0]||{}).area||"";
  p.addr=best?best.addr:(p.branches[0]||{}).addr||"";
  p.map=(best&&best.row["رابط الموقع"])||p.row["رابط الموقع"]||"" }) }
function findCenter(){
  var pts=DATA.filter(function(r){return nrm(r["المنطقة"]).indexOf("الحسينية")>=0}).map(coords).filter(Boolean);
  if(!pts.length) pts=DATA.map(coords).filter(Boolean);
  var s0=0,s1=0; pts.forEach(function(p){s0+=p[0];s1+=p[1]});
  CENTER=pts.length?[s0/pts.length,s1/pts.length]:[30.8617,31.9187];
}
function nearCount(cat){ return PROV.filter(function(p){return p.cat===cat&&p.dist!=null&&p.dist<=15}).length }
function fmtKm(d){ return d==null?"":(d<10?d.toFixed(1):Math.round(d))+" كم" }
var IC={
 pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>',
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 6l6 6-6 6"/></svg>',
 phone:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8c1.4 2.8 3.8 5.2 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.5.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.5.1.4 0 .8-.2 1l-2.3 2.3z"/></svg>',
 wa:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-.9-.3-.1-.5-.2-.7.1-.2.3-.8 1-.9 1.2-.2.2-.4.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.5c-1.7 0-3.4-.5-4.8-1.4l-.3-.2-3.6.9 1-3.5-.2-.4A9.4 9.4 0 0 1 2.6 12c0-5.2 4.2-9.4 9.4-9.4 2.5 0 4.9 1 6.6 2.8a9.3 9.3 0 0 1 2.8 6.6c0 5.2-4.2 9.5-9.4 9.5z"/></svg>',
 call:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h4l2 5-2.5 1.5a12 12 0 0 0 6 6L15 16l5 2v4a15 15 0 0 1-16-16z"/></svg>',
 share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
 heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.5-7-9.3A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7 3.7C19 15.5 12 20 12 20z"/></svg>',
 heartOn:'<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.5-7-9.3A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7 3.7C19 15.5 12 20 12 20z"/></svg>',
 grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z"/></svg>',
 doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.4-6 8-6s6.5 2 8 6"/></svg>',
 pill:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2.5" y="8" width="19" height="8" rx="4" transform="rotate(-40 12 12)"/><path d="M8.5 15.5l7-7"/></svg>',
 flask:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/></svg>',
 scan:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8V6a2 2 0 0 1 2-2h2M20 8V6a2 2 0 0 0-2-2h-2M4 16v2a2 2 0 0 0 2 2h2M20 16v2a2 2 0 0 1-2 2h-2"/><path d="M8 12h8"/></svg>',
 hosp:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 21V7l8-4 8 4v14"/><path d="M12 9v6M9 12h6"/></svg>',
 med:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/></svg>',
 user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.4-6 8-6s6.5 2 8 6"/></svg>',
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/></svg>',
 map:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 4l6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/></svg>'
};
var SPECS=["أورام","باطنة","تخسيس وتغذية","جراحة أطفال","جراحة أورام","جراحة أوعية دموية","جراحة تجميل","جراحة سمنة ومناظير","جراحة عامة","جراحة عمود فقري","جراحة قلب وصدر","جراحة مخ وأعصاب","جهاز هضمي ومناظير","حساسية ومناعة","حقن مجهري وأطفال أنابيب","ذكورة وعقم","روماتيزم","سكر وغدد صماء","سمعيات","صدر وجهاز تنفسي","طب الأسرة","طب المسنين","نطق وتخاطب","طب بيطري","طب تقويمي","علاج الآلام","علاج طبيعي وإصابات ملاعب","عيون","كبد","كلى","مراكز أشعة","مسالك بولية","معامل تحاليل","ممارسة عامة","جلدية","أسنان","نفسي","أطفال وحديثي الولادة","مخ وأعصاب","عظام","نساء وتوليد","أنف وأذن وحنجرة","قلب وأوعية دموية","الأشعة التداخلية","أمراض دم"];
var CATS=[["أطباء","doc"],["صيدليات","pill"],["معامل","flask"],["أشعة","scan"],["مراكز طبية","med"],["مستشفيات","hosp"]];
var CHIPS=["أطباء","صيدليات","معامل","أشعة","مستشفيات"];

function badgeOpen(p){ if(p.open==="open")return '<span class="b open">مفتوح الآن</span>'; if(p.open==="closed")return '<span class="b closed">مقفول</span>'; return ""; }
function heroCard(p,label){
  if(!p) return '<div class="empty">مفيش نتايج في القسم ده</div>';
  return '<div class="hero heroBig">'+
    (label?'<div class="hbadge">'+IC.pin+esc(label)+(p.area?' · '+esc(p.area):'')+'</div>':'')+
    '<div class="top"><div class="av">'+esc(initials(p.name))+'</div><div class="who">'+
      '<h3 class="nm"><a href="#" data-detail="'+esc(p.name)+'">'+esc(p.name)+'</a></h3>'+
      '<p class="sp2">'+esc(p.spec||p.cat)+'</p>'+
    '</div></div>'+
    '<div class="badges">'+(p.verified?'<span class="b verified">✓ محقق</span>':'')+
      (p.dist!=null?'<span class="b">'+fmtKm(p.dist)+'</span>':'')+badgeOpen(p)+'</div>'+
    '<div class="addr">'+IC.pin+'<span>'+esc([p.area,p.addr].filter(Boolean).join(" · "))+'</span></div>'+
    '<div class="acts">'+
      '<a class="btn primary" href="tel:1" data-call="'+esc(p.id)+'">'+IC.call+' اتصال</a>'+
      '<a class="btn" href="#" data-wa="'+esc(p.id)+'"'+(p.wa?'':' aria-disabled="true"')+'>'+IC.wa+' واتساب</a>'+
      (p.map?'<a class="btn icon" href="'+esc(p.map)+'" target="_blank" rel="noopener" aria-label="الموقع">'+IC.pin+'</a>':'')+
      '<a class="btn icon shareb" href="#" data-share="'+esc(p.id)+'" aria-label="شارك">'+IC.share+'</a>'+
      favBtn(p,'btn icon')+
    '</div></div>';
}
function branchMini(b,i){
  var acts='<a class="btn sm primary" href="tel:1" data-call="'+esc(b.id||"")+'"'+(b.ph?' data-ph="'+esc(b.ph)+'"':'')+'>'+IC.call+' اتصال</a>';
  return '<div class="cbr"><div class="cbrtop"><span class="cbrarea">'+IC.pin+esc(b.area||("فرع "+(i+1)))+'</span><span class="cbrbadge">'+(i===0?'الفرع الرئيسي':'فرع')+'</span></div>'+(b.addr?'<div class="cbraddr">'+esc(b.addr)+'</div>':'')+'<div class="cbracts">'+acts+'</div></div>';
}
function branchBlock(p,max){
  var brs=(p.branches||[]); if(brs.length<2) return "";
  var lim=max||3;
  return '<div class="cbrlist">'+brs.slice(0,lim).map(branchMini).join("")+(brs.length>lim?'<div class="cbrmore">و'+(brs.length-lim)+' فروع تانية — افتح الكارت</div>':'')+'</div>';
}
function rowCard(p){
  var spec=esc(p.spec||p.cat||"");
  if(p.open==="open") spec=spec?spec+' · مفتوح الآن':'مفتوح الآن';
  else if(p.open==="closed") spec=spec?spec+' · مقفول':'مقفول';
  if(p.multi) return '<div class="row multi">'+'<div class="tx"><b><a href="#" data-detail="'+esc(p.name)+'">'+esc(p.name)+'</a></b><div class="sub"><span class="s1">'+spec+'</span>'+(p.dist!=null?'<span class="km">'+fmtKm(p.dist)+'</span>':'')+'</div></div>'+branchBlock(p,3)+'<a class="cbrmore" href="#" data-detail="'+esc(p.name)+'">كل الفروع ('+p.branches.length+') ‹</a></div>';
  return '<div class="row"><div class="av">'+esc(initials(p.name))+'</div>'+
    '<div class="tx"><b><a href="#" data-detail="'+esc(p.name)+'">'+esc(p.name)+'</a></b></div>'+
    '<div class="sub"><span class="s1" data-full="'+spec+'">'+spec+'</span>'+
      (p.area?'<span class="s2">'+esc(p.area)+'</span>':'')+
      (p.dist!=null?'<span class="km">'+fmtKm(p.dist)+'</span>':'')+'</div>'+
    '<div class="rbtns">'+
      '<a class="rbtn call" href="tel:1" data-call="'+esc(p.id)+'" aria-label="اتصال">'+IC.call+'</a>'+
      '<a class="rbtn wa" href="#" data-wa="'+esc(p.id)+'"'+(p.wa?'':' aria-disabled="true"')+' aria-label="واتساب">'+IC.wa+'</a>'+
      '<a class="rbtn ghost shareb" href="#" data-share="'+esc(p.id)+'" aria-label="شارك">'+IC.share+'</a>'+
      favBtn(p,'rbtn ghost')+
    '</div></div>';
}
function nounOf(c){ return c==="أطباء"?"دكتور":c==="صيدليات"?"صيدلية":c==="معامل"?"معمل":c==="أشعة"?"مركز أشعة":c==="مستشفيات"?"مستشفى":c==="مراكز طبية"?"مركز طبي":"مكان" }
function cairoToday(){ try{ return new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"}); }catch(e){ return ""; } }
function isNewToday(r){ return String(r["تاريخ التأكيد"]||"").slice(0,10)===cairoToday(); }
function newTodaySet(){ var s={}; DATA.forEach(function(r){ if(isNewToday(r)) s[IDS[nrm(r["الاسم"])]||nrm(r["معرف"])]=1; }); return s; }
function newTodayCount(){ return Object.keys(newTodaySet()).length; }
function newKey(){ return STATE.cat+"|"+STATE.q+"|"+STATE.spec+"|"+STATE.city; }
function helloText(){ var h=+new Date().toLocaleString("en-US",{timeZone:"Africa/Cairo",hour:"2-digit",hour12:false}); return h<12?"صباح الخير":"مساء الخير"; }
function vipBlock(){
  var vips=PROV.filter(function(p){return p.vip}).sort(function(a,b){return (a.dist==null?1e9:a.dist)-(b.dist==null?1e9:b.dist)});
  if(!vips.length) return "";
  return '<div class="shead"><h2>⭐ مميز</h2><span class="all">إعلان</span></div>'+
    '<div class="vips">'+vips.map(function(p){
      return '<div class="vipcard"><div class="vtop"><span class="vstar">⭐</span><div class="vwho"><b><a href="#" data-detail="'+esc(p.name)+'">'+esc(p.name)+'</a></b>'+
        '<span>'+esc([p.spec||p.cat,p.area].filter(Boolean).join(" · "))+'</span></div>'+
        (p.dist!=null?'<span class="b">'+fmtKm(p.dist)+'</span>':'')+'</div>'+
        '<div class="addr">'+IC.pin+'<span>'+esc(p.addr||p.area)+'</span></div>'+
        '<div class="acts">'+
          '<a class="btn primary" href="tel:1" data-call="'+esc(p.id)+'">'+IC.call+' اتصال</a>'+
          '<a class="btn" href="#" data-wa="'+esc(p.id)+'"'+(p.wa?'':' aria-disabled="true"')+'>'+IC.wa+' واتساب</a>'+
          (p.map?'<a class="btn icon" href="'+esc(p.map)+'" target="_blank" rel="noopener" aria-label="الموقع">'+IC.pin+'</a>':'')+
        '</div></div>';
    }).join("")+'</div>';
}
function specMatch(p,s){ if(!s)return false; for(var i=0;i<p.specs.length;i++){ if(p.specs[i]===s) return true } return false }
function specCount(s){ return PROV.filter(function(p){return specMatch(p,s)}).length }
function specList(){ return SPECS.map(function(s){return [s,specCount(s)]}).sort(function(a,b){return b[1]-a[1]}) }
var FAVKEY="miadak_favs";
function favIds(){ try{ var a=JSON.parse(localStorage.getItem(FAVKEY)||"[]"); return Array.isArray(a)?a:[] }catch(e){ return [] } }
function isFav(id){ return favIds().indexOf(id)>-1 }
function toggleFav(id){ try{ var a=favIds(), i=a.indexOf(id); if(i>-1) a.splice(i,1); else a.unshift(id); localStorage.setItem(FAVKEY,JSON.stringify(a.slice(0,60))) }catch(e){} }
function favBtn(p,cls){ return '<a class="'+(cls||"btn icon")+' favb'+(isFav(p.id)?" on":"")+'" href="#" data-fav="'+esc(p.id)+'" aria-label="'+(isFav(p.id)?"شيل من المفضلة":"أضف للمفضلة")+'" aria-pressed="'+(isFav(p.id)?"true":"false")+'">'+(isFav(p.id)?IC.heartOn:IC.heart)+'</a>' }
function favBlock(){
  var ids=favIds(), out=[];
  for(var i=0;i<ids.length&&out.length<12;i++){ var p=PROV.filter(function(x){return x.id===ids[i]})[0]; if(p) out.push(p) }
  if(!out.length) return "";
  return '<div class="shead" id="favs"><h2>المفضلة</h2><span class="all">'+out.length+'</span></div>'+
    '<div class="recrow">'+out.map(function(p){
      return '<a class="recchip favchip" href="#" data-detail="'+esc(p.name)+'"><b>'+esc(p.name)+'</b><span>'+esc([p.spec||p.cat,p.area].filter(Boolean).join(" · "))+'</span></a>';
    }).join("")+'</div>';
}
var RECKEY="miadak_recent";
function recIds(){ try{ var a=JSON.parse(localStorage.getItem(RECKEY)||"[]"); return Array.isArray(a)?a:[] }catch(e){ return [] } }
function recAdd(id){ if(!id) return; try{ var a=recIds().filter(function(x){return x!==id}); a.unshift(id); localStorage.setItem(RECKEY,JSON.stringify(a.slice(0,12))) }catch(e){} }
function recBlock(){
  var ids=recIds(), out=[];
  for(var i=0;i<ids.length&&out.length<8;i++){ var p=PROV.filter(function(x){return x.id===ids[i]})[0]; if(p) out.push(p) }
  if(!out.length) return "";
  return '<div class="shead" id="recs"><h2>آخر دكاترة شوفتهم</h2></div>'+
    '<div class="recrow">'+out.map(function(p){
      return '<a class="recchip" href="#" data-detail="'+esc(p.name)+'"><b>'+esc(p.name)+'</b><span>'+esc([p.spec||p.cat,p.area].filter(Boolean).join(" · "))+'</span></a>';
    }).join("")+'</div>';
}
function shareCard(id,btn){
  var p=PROV.filter(function(x){return x.id===id})[0]; if(!p) return;
  var u=SITE+"/p/"+encodeURIComponent(id)+"/";
  var done=function(){ try{ btn.classList.add("done") }catch(e){} };
  if(navigator.share){ navigator.share({title:p.name,text:p.name+" — "+SITE,url:u}).then(done).catch(function(){}) }
  else if(navigator.clipboard){ navigator.clipboard.writeText(u).then(done).catch(function(){}) }
}
function homeView(){
  var cat=STATE.cat, spec=STATE.spec, pool, hero, heroTitle;
  if(spec){
    pool=PROV.filter(function(p){return specMatch(p,spec)&&p.dist!=null}).sort(function(a,b){return a.dist-b.dist});
    hero=pool[0]||PROV.filter(function(p){return specMatch(p,spec)})[0];
    heroTitle="أقرب "+(hero&&hero.cat==="أطباء"?"دكتور ":"")+spec+" ليك";
  } else {
    pool=PROV.filter(function(p){return p.cat===cat&&p.dist!=null}).sort(function(a,b){return a.dist-b.dist});
    hero=pool[0]||PROV.filter(function(p){return p.cat===cat})[0];
    heroTitle="أقرب "+nounOf(cat)+" ليك";
  }
  var specTotal=spec?PROV.filter(function(p){return specMatch(p,spec)}).length:0;
  var topSpecs=specList().filter(function(x){return x[1]>0&&x[0]!==spec}).slice(0,9);
  var top=(POP.items||[]).slice(0,3).map(function(it,i){
    var p=PROV.filter(function(x){return x.id===it.id})[0]||PROV.filter(function(x){return x.name===it.name})[0];
    if(!p) return '<div class="trow"><span class="rank">'+(i+1)+'</span><span class="tx"><b>'+esc(it.name||"")+'</b><span>زيارات '+(it.n||0)+'</span></span></div>';
    return '<a class="trow" href="#" data-detail="'+esc(p.name)+'"><span class="rank">'+(i+1)+'</span><span class="tx"><b>'+esc(p.name)+'</b><span>'+esc([p.spec||p.cat,p.area].filter(Boolean).join(" · "))+'</span></span>'+
      '<span class="d">'+(p.dist!=null?fmtKm(p.dist):"")+'</span></a>';
  }).join("");
  return '<div class="hdr"><div class="logo">ميعاد<b>ك</b></div><div class="sp"></div>'+
    '<button class="nb" id="nb" type="button" aria-label="الإشعارات"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/></svg><span class="dot"></span></button><button class="rf" id="rf" type="button" aria-label="تحديث الصفحة"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 12a8.5 8.5 0 1 1-2.5-6"/><path d="M20.5 3.5V9h-5.5"/></svg></button><span class="citychip">'+IC.pin+' الحسينية</span><button class="burger" id="burg" aria-label="القائمة"><i></i></button></div>'+
  '<div class="trialbar"><span class="tb-ic">●</span><span><b>ميعادك دلوقتي في نسخته التجريبية</b> · بنكمّل البيانات كل يوم، والنسخة الأساسية لسه جايّة.</span></div>'+
  
  (function(){ var n=newTodayCount(); return n>0?'<button class="newb" id="newb" type="button"><span class="nbi">'+IC.star+'</span><span class="nbt"><b>جديد على ميعادك</b><i>'+n+' دكتور ومركز اتضافوا النهاردة</i></span><span class="nbc">‹</span></button>':''; })()+
  '<div class="search"><label class="box">'+IC.search+'<input id="q" type="search" placeholder="دور على دكتور أو تخصص..." value="'+esc(STATE.q)+'" aria-label="بحث"></label>'+
    '<button class="go" id="go" aria-label="ابحث">'+IC.search+'</button></div>'+
  '<div class="shead"><h2>'+esc(heroTitle)+'</h2><a class="all" href="#results" data-open="results">الكل ‹</a></div>'+
  heroCard(hero,heroTitle)+
  (spec?'<button class="more" id="specall">شوف كل '+esc(spec)+' ('+specTotal+')</button>':'')+
  '<div class="hello"><h1>'+helloText()+'</h1><p>إحنا في الحسينية، الشرقية · '+nearCount("أطباء")+' دكتور قريب منك</p></div>'+
  favBlock()+recBlock()+
  '<button class="geo" id="geo">'+IC.pin+(STATE.geo?"بترتيب الأقرب لموقعك — اضغط للتحديث":"أقرب دكتور ليك بموقعك")+'</button>'+
  '<div class="chips" id="chips">'+CHIPS.map(function(c){return '<button class="chip" data-cat="'+c+'" aria-pressed="'+(STATE.cat===c&&!spec)+'">'+c+'</button>'}).join("")+'</div>'+
  '<div class="specbar" id="specbar">'+
    '<button class="chip allspec" id="allspecs">كل التخصصات</button>'+
    (spec?'<button class="chip spec on" id="specx">'+esc(spec)+' <b>×</b></button>':'')+
    topSpecs.map(function(x){return '<button class="chip spec" data-spec="'+esc(x[0])+'">'+esc(x[0])+'</button>'}).join("")+
  '</div>'+
  adsBlock()+
  vipBlock()+
  '<div class="shead" id="cats"><h2>التصنيفات</h2><a class="all" href="#" data-open="results">الكل ‹</a></div>'+
  '<div class="cats">'+CATS.map(function(c){return '<button class="cat" data-cat="'+c[0]+'">'+IC[c[1]]+'<span>'+c[0]+'</span></button>'}).join('')+'</div>'+
  sadBlock()+
  '<a class="advstrip" href="#" data-page="advertise"><span class="ic">'+IC.star+'</span><span><b>أعلن معنا</b><span>ظهور أكبر لمكانك في ميعادك</span></span></a>'+
  '<a class="reg" href="/doctor/"><span class="ic">'+IC.user+'</span><span><b>أنت دكتور؟</b><span>سجّل بياناتك في ميعادك مجانًا</span></span></a>'+
  '<div class="shead" id="top"><h2>الأكثر زيارة النهاردة</h2><span class="all">آخر ٧ أيام</span></div>'+
  '<div class="toplist">'+(top||'<div class="empty">مفيش بيانات كفاية لسه</div>')+'</div>'+
  '<div class="foot">'+(PREVIEW?"نسخة تجريبية · البيانات من دليل ميعادك نفسه":"ميعادك · دليل مجاني للأطباء والمراكز في مصر")+'</div>';
}
function catIcon(k){ var s=String(k||"");
  if(/صيدلي/.test(s))return IC.pill; if(/معمل|تحاليل/.test(s))return IC.flask;
  if(/أشعة/.test(s))return IC.scan; if(/مستشفى/.test(s))return IC.hosp;
  if(/مراكز طبية|مركز طبي/.test(s))return IC.med; return IC.doc }
function catsView(){
  var counts={},areas={};
  PROV.forEach(function(p){ var k=p.spec||p.cat; counts[k]=(counts[k]||0)+1; if(p.area)areas[p.area]=(areas[p.area]||0)+1 });
  var tops=Object.keys(counts).sort(function(a,b){return counts[b]-counts[a]}).slice(0,9);
  var tiles=tops.map(function(k){return '<button class="tile'+(STATE.dspec===k?' on':'')+'" data-dspec="'+esc(k)+'"><span class="ti">'+catIcon(k)+'</span><span class="tn">'+esc(k)+'</span><span class="tc">'+counts[k]+'</span></button>'}).join("");
  var allAreas=Object.keys(areas).sort(function(a,b){return areas[b]-areas[a]||String(a).localeCompare(String(b),"ar")});
  var shownAreas=STATE.dallAreas?allAreas:allAreas.slice(0,8);
  var chips=shownAreas.map(function(a){return '<button class="chip" data-darea="'+esc(a)+'" aria-pressed="'+(STATE.darea===a?"true":"false")+'">'+esc(a)+'</button>'}).join("")+
    (allAreas.length>8?'<button class="chip amore" id="amore" type="button">'+(STATE.dallAreas?"أقل ‹":("كل المناطق ("+allAreas.length+") ‹"))+'</button>':"");
  var list=PROV.filter(function(p){ if(STATE.dspec&&(p.spec||p.cat)!==STATE.dspec)return false; if(STATE.darea&&p.area!==STATE.darea)return false; return true })
    .sort(function(a,b){ return String(a.area||"").localeCompare(String(b.area||""),"ar")||String(a.name||"").localeCompare(String(b.name||""),"ar") });
  var show=STATE.dall?list:list.slice(0,25), lastArea="\u0000", rows="";
  show.forEach(function(p){
    if(!STATE.darea && p.area!==lastArea){ lastArea=p.area;
      rows+='<div class="dhead">'+IC.pin+esc(p.area||"بدون منطقة")+'<span>'+(areas[p.area]||0)+'</span></div>' }
    rows+=rowCard(p);
  });
  return '<div class="rhead"><button class="back" id="dback" aria-label="رجوع">'+IC.back+'</button><h1>دليل مرتب</h1><button class="burger" id="burg" aria-label="القائمة"><i></i></button></div>'+
    '<div class="shead"><h2>الأقسام</h2>'+((STATE.dspec||STATE.darea)?'<a class="all" href="#" id="dclear">مسح الفلتر ›</a>':'<span class="all">'+specList().length+' تخصص</span>')+'</div>'+
    '<div class="tiles">'+tiles+'</div>'+
    '<div class="shead"><h2>المناطق</h2><span class="all">اضغط على منطقة</span></div>'+
    '<div class="chips">'+chips+'</div>'+
    '<div class="shead"><h2>'+(STATE.dspec?esc(STATE.dspec):"كل الأماكن")+(STATE.darea?' · '+esc(STATE.darea):'')+' ('+list.length+')</h2><span class="all">مرتب بالمنطقة والاسم</span></div>'+
    '<div class="dirlist">'+(rows||'<div class="empty">مفيش نتايج في القسم ده</div>')+'</div>'+
    (list.length>show.length?'<button class="more" id="dmore">اعرض الـ'+list.length+' كلهم</button>':'')+
    '<div class="foot">ميعادك · دليل مجاني للأطباء والمراكز في مصر</div>';
}
function specPanel(){
  var list=specList();
  return '<div class="specsheet" id="specsheet"><div class="speccard">'+
    '<div class="spechead"><h3>كل التخصصات <span>'+list.length+'</span></h3><button class="x" id="specclose">إغلاق</button></div>'+
    '<div class="specgrid">'+list.map(function(x){return '<button class="spec'+(STATE.spec===x[0]?' on':'')+'" data-spec="'+esc(x[0])+'"><b>'+esc(x[0])+'</b><span>'+x[1]+'</span></button>'}).join("")+'</div>'+
  '</div></div>';
}
function sn(s){ return String(s||"").replace(/[ً-ْـ]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").toLowerCase() }
function coreName(p){ return String(p.name||"").replace(/^(د\.|د\/|دكتور|دكتورة|عيادة|عيادات|مركز|مراكز|معمل|صيدلية|مستشفى|مستشفي)\s*/,"").trim() }
function visitorCenter(){ try{ if(STATE.geo){ var best=null,bd=1e9; PROV.forEach(function(p){ if(p.dist==null)return; if(p.dist<bd){bd=p.dist;best=p} }); if(best&&best.area) return best.area } }catch(e){} return "الحسينية" }
function matchTier(p,q){ if(!q) return 0;
  var Q=sn(q), nm=sn(p.name), core=sn(coreName(p));
  if(nm.indexOf(Q)===0||core.indexOf(Q)===0) return 0;
  if(nm.indexOf(Q)>=0) return 1;
  if(sn(String(p.spec||"")+" "+String(p.area||"")+" "+String(p.cat||"")).indexOf(Q)>=0) return 2;
  var ws=Q.split(/\s+/).filter(Boolean);
  if(ws.length>1){ var hay=sn([p.name,p.spec,p.area,p.cat].concat((p.branches||[]).map(function(b){return b.area+" "+b.addr})).join(" ")); if(ws.every(function(w){return hay.indexOf(w)>=0})) return 2 }
  return 3 }
function rankScore(p,q,center){
  var t=matchTier(p,q), s=(t===0?0:(t===1?5:(t===2?30:40)));
  if(p.area===center) s-=12;
  if(p.hasPhone) s-=2;
  s+=(p.dist==null?6:Math.min(p.dist,60)/6);
  return s }
function rankCmp(q,center){ return function(a,b){
  if(q){ var x=rankScore(a,q,center), y=rankScore(b,q,center); if(x!==y) return x-y;
    return String(a.name||"").localeCompare(String(b.name||""),"ar") }
  var sa=(a.area===center)?0:1, sb=(b.area===center)?0:1; if(sa!==sb) return sa-sb;
  var pa=a.hasPhone?0:1, pb=b.hasPhone?0:1; if(pa!==pb) return pa-pb;
  var da=(a.dist==null?1e9:a.dist), db=(b.dist==null?1e9:b.dist); if(da!==db) return da-db;
  return String(a.name||"").localeCompare(String(b.name||""),"ar") } }
function geoNote(){ return '<div class="geonote">'+IC.pin+'<span>'+(STATE.geo?'المسافات محسوبة من موقعك الحالي':'المسافات محسوبة من وسط الحسينية — مش من مكانك')+'</span>'+(STATE.geo?'':'<button type="button" id="geores">استخدم موقعي</button>')+'</div>' }
function resultsPool(){
  var cat=STATE.ftype,q=sn(nrm(STATE.q));
  var NQ=(STATE.newOnly&&STATE.newOnlyKey===newKey())?newTodaySet():null;
  var out=PROV.filter(function(p){
    if(q){ var hay=sn(p.name+" "+p.spec+" "+p.area+" "+p.cat+" "+(p.branches||[]).map(function(b){return b.area+" "+b.addr}).join(" ")); var ws=q.split(/\s+/).filter(Boolean); if(!ws.every(function(w){return hay.indexOf(w)>=0})) return false; }
    if(STATE.spec&&!specMatch(p,STATE.spec)) return false;
    if(cat&&p.cat!==cat&&!STATE.spec) return false;
    if(STATE.city && p.area!==STATE.city) return false;
    if(NQ && !NQ[p.id]) return false;
    return true;
  });
  var center=visitorCenter(), cmp=rankCmp(q,center);
  var wd=out.filter(function(p){return p.dist!=null}).sort(cmp);
  var nd=out.filter(function(p){return p.dist==null}).sort(cmp);
  return {all:wd.concat(nd), withD:wd, noD:nd};
}
function filterBar(){
  var on=!!(STATE.ftype||STATE.city||STATE.spec);
  return '<div class="fbar">'+
    '<button class="fbtn'+(on?' on':'')+'" id="fopen" type="button">'+IC.grid+'فلتر'+(on?' •':'')+'</button>'+
    (STATE.ftype?'<span class="fchip">'+esc(STATE.ftype)+'</span>':'')+
    (STATE.city?'<span class="fchip">'+esc(STATE.city)+'</span>':'')+
    (on?'<button class="fclear" id="fclear" type="button">مسح الفلتر ×</button>':'<span class="fhint">النوع والمركز</span>')+
  '</div>';
}
function filterSheet(){
  if(!STATE.fopen) return '';
  var areas={}; PROV.forEach(function(p){ if(p.area) areas[p.area]=(areas[p.area]||0)+1 });
  var topAreas=Object.keys(areas).sort(function(a,b){return areas[b]-areas[a]||String(a).localeCompare(String(b),"ar")});
  if(topAreas.indexOf("الحسينية")<0 && areas["الحسينية"]) topAreas.unshift("الحسينية");
  return '<div class="fsheet" id="fsheet"><div class="fcard">'+
    '<div class="fhead"><h3>فلتر النتايج</h3><button class="x" id="fclose" type="button">إغلاق</button></div>'+
    '<div class="flab">النوع</div><div class="fchips">'+
      '<button class="chip" data-ftype="" aria-pressed="'+(!STATE.ftype)+'">كل الأنواع</button>'+CATS.map(function(c){return '<button class="chip" data-ftype="'+esc(c[0])+'" aria-pressed="'+(STATE.ftype===c[0])+'">'+esc(c[0])+'</button>'}).join("")+
    '</div>'+
    '<div class="flab">المركز</div><div class="fchips">'+
      topAreas.map(function(a){return '<button class="chip" data-farea="'+esc(a)+'" aria-pressed="'+(STATE.city===a)+'">'+esc(a)+'</button>'}).join("")+
    '</div>'+
    '<div class="facts"><button class="more primary" id="fdone" type="button">تم</button>'+
      '<button class="more" id="freset" type="button">مسح الفلتر</button></div>'+
  '</div></div>';
}
function resultsView(){
  var P=resultsPool(), pool=P.all, wd=P.withD, nd=P.noD, title=(STATE.newOnly&&STATE.newOnlyKey===newKey()?"جديد على ميعادك":(STATE.q?("نتايج «"+STATE.q+"»"):(STATE.spec?STATE.spec:(STATE.cat||"كل الأماكن"))));
  var hero=wd[0]||nd[0];
  var effType=STATE.ftype||STATE.cat;
  var heroTitle=(STATE.q?"الأنسب لبحثك":("أقرب "+(STATE.spec?((hero&&hero.cat==="أطباء"?"دكتور ":"")+STATE.spec):nounOf(effType))+" ليك"));
  var cities={}; PROV.filter(function(p){return !effType||p.cat===effType}).forEach(function(p){ if(p.area) cities[p.area]=(cities[p.area]||0)+1 });
  var topCities=Object.keys(cities).sort(function(a,b){return cities[b]-cities[a]}).slice(0,5);
  if(topCities.indexOf("الحسينية")>0){ topCities=topCities.filter(function(c){return c!=="الحسينية"}); topCities.unshift("الحسينية"); }
  var shown=pool.slice(0,STATE.limit);
  if(STATE.q){
    var list=pool.slice(0,STATE.ndAll?999:30);
    return '<div class="rhead"><button class="back" id="back" aria-label="رجوع">'+IC.back+'</button><h1>'+esc(title)+'</h1><span style="width:42px"></span></div>'+
      filterBar()+geoNote()+
      '<div class="shead"><h2>'+pool.length+' نتيجة</h2><span class="all">الأدق أولًا</span></div>'+
      '<div class="rows">'+(list.map(rowCard).join("")||'<div class="empty">مفيش نتايج مطابقة</div>')+'</div>'+
      (pool.length>list.length?'<button class="more" id="more2">اعرض الباقي ('+(pool.length-list.length)+')</button>':'')+
      filterSheet();
  }
  return '<div class="rhead"><button class="back" id="back" aria-label="رجوع">'+IC.back+'</button><h1>'+esc(title)+'</h1><span style="width:42px"></span></div>'+
    filterBar()+geoNote()+
    '<div class="chips">'+topCities.map(function(c){return '<button class="chip" data-city="'+esc(c)+'" aria-pressed="'+(STATE.city===c)+'">'+esc(c)+'</button>'}).join("")+'</div>'+
    '<div class="shead"><h2>'+esc(heroTitle)+'</h2></div>'+heroCard(hero,heroTitle)+
    '<div class="shead"><h2>'+wd.length+' '+esc(STATE.spec||nounOf(STATE.ftype||STATE.cat))+' بمسافة محسوبة منك</h2><span class="all">الأقرب أولًا</span></div>'+
    '<div class="rows">'+(wd.slice(0,STATE.limit).map(rowCard).join("")||'<div class="empty">مفيش نتايج مطابقة</div>')+'</div>'+
    (wd.length>STATE.limit?'<button class="more" id="more">اعرض الـ'+wd.length+' نتيجة كلهم</button>':'')+
    (nd.length?'<div class="shead"><h2>'+nd.length+' '+esc(STATE.spec||nounOf(STATE.ftype||STATE.cat))+' من غير إحداثيات</h2><span class="all">بالمدينة</span></div>'+
      '<div class="nodgeo">العنوان مكتوب بس النقطة على الخريطة مش متسجلة، فمش بنحسب لهم مسافة — دول مجمّعين بالمدينة.</div>'+
      '<div class="rows">'+nd.slice(0,STATE.ndAll?999:20).map(rowCard).join("")+'</div>'+
      (nd.length>20&&!STATE.ndAll?'<button class="more" id="more2">اعرض الباقي ('+(nd.length-20)+')</button>':''):'')+filterSheet();
}
function nav(){
  return '<nav class="nav"><div class="in">'+
    '<a href="#" data-nav="home" aria-current="'+(STATE.view==="home"?"page":"false")+'">'+IC.home+'الرئيسية</a>'+
    '<a href="#" data-nav="cats" aria-current="'+(STATE.view==="cats"?"page":"false")+'">'+IC.grid+'التصنيفات</a>'+
    '<a href="#" data-nav="top">'+IC.star+'الأكثر زيارة</a>'+
    '<a href="#" data-nav="doc" aria-current="false">'+IC.doc+'سجل كطبيب</a>'+
    '<a href="#" data-nav="acc" aria-current="'+(STATE.view==="acc"?"page":"false")+'">'+IC.user+'حسابي</a>'+
  '</div></nav>';
}
function isStandalone(){ try{ return (window.navigator.standalone===true)||(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches) }catch(e){ return false } }
function authDiag(MA){ try{ var l=MA&&MA.log?MA.log():[]; if(!l.length) return ''; return l.slice(-3).map(function(x){return x.step+(x.extra?' '+x.extra:'')}).join(' › ') }catch(e){ return '' } }
function accHeader(t){ return '<div class="rhead"><button class="back" id="accback" aria-label="رجوع">'+IC.back+'</button><h1>'+esc(t)+'</h1><span style="width:42px"></span></div>' }
function accView(){
  var a=STATE.acc, MA=window.MiadakAuth||null;
  if(!a.user && MA && MA.user()) a.user=MA.user();
  if(a.user) return accUserView(a);
  if(a.step===0) return accHeader("حسابي")+
    '<div class="accbox"><p class="lead">إنت مين؟</p>'+
      '<button class="pick" data-role="doctor"><span class="pic">'+IC.doc+'</span><span><b>أنا دكتور</b><span>اطلب ربط كارت عيادتك في ميعادك</span></span></button>'+
      '<button class="pick" data-role="visitor"><span class="pic">'+IC.user+'</span><span><b>أنا زائر</b><span>احفظ الأماكن اللي تهمك وتابعها</span></span></button>'+
    '</div>';
  var ready=!!(MA && MA.configured());
  return accHeader(a.role==="doctor"?"تسجيل دكتور":"تسجيل زائر")+
    '<div class="accbox">'+
      '<button class="gbtn" id="gbtn" type="button"'+(a.busy?" disabled":"")+'><svg viewBox="0 0 48 48" width="18" height="18"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.1 17.6 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-2.8-.4-4.1H24v8.1h12.5c-.3 2.1-1.7 5.2-4.8 7.3l7.5 5.8c4.4-4.1 6.9-10.1 6.9-17.1z"/><path fill="#FBBC05" d="M10.4 28.7A14.5 14.5 0 0 1 9.6 24c0-1.6.3-3.2.8-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.2 0 11.5-2 15.2-5.6l-7.5-5.8c-2 1.4-4.7 2.4-7.7 2.4-6.4 0-11.7-3.6-13.6-8.6l-7.8 6.1C6.5 42.6 14.6 48 24 48z"/></svg> '+(a.busy?"بنجهّز…":"كمّل بجوجل")+'</button>'+
      (ready?(MA&&MA.isWebView&&MA.isWebView()?'<p class="hint warn" id="authstate">إنت جوّه التطبيق، وجوجل بتمنع تسجيل الدخول جوه التطبيقات. لو الزر مفتحش صفحة الدخول في المتصفح، افتح ميعادك من كروم أو سفاري وسجّل هناك.</p>':''):'<p class="hint warn" id="authstate">تسجيل الدخول بجوجل لسه محتاج تفعيل على مشروع ميعادك. الزر موجود للمعاينة، ومش هيفتح حساب لحد ما التفعيل يتم.</p>')+
      (a.err?'<p class="hint warn" id="autherr">'+esc(a.err)+'</p>':'')+
      (a.diag?'<p class="hint" id="authdiag" style="font:11px/1.5 ui-monospace,monospace;direction:ltr;text-align:left;opacity:.75">'+esc(a.diag)+'</p>':'')+
      (isStandalone()?'<p class="hint warn" id="authsa">إنت فاتح ميعادك من الأيقونة على الشاشة الرئيسية. آيفون بيمنع تسجيل جوجل جوه الوضع ده. سجّل من سفاري العادي، وبعدها الجرس بيشتغل عادي جوه التطبيق.</p><button class="more" id="authsafari" type="button">افتح ميعادك في سفاري</button>':'')+
      '<div class="or"><span>أو</span></div>'+
      '<p class="hint">التسجيل برقم الموبايل تحت المراجعة — مش مفعّل.</p>'+
      '<p class="hint">الدليل مفتوح للزوار من غير حساب. الحساب بتحتاجه بس لو عايز تتابع أو تربط عيادتك.</p>'+
    '</div>';
}
function accUserView(a){
  var u=a.user, isDoc=a.role==="doctor";
  return accHeader(isDoc?"ربط كارت العيادة":"تم تسجيل الدخول")+
    '<div class="accbox">'+
      '<div class="who">'+(u.photo?'<img src="'+esc(u.photo)+'" alt="" width="44" height="44">':'<span class="pic">'+IC.user+'</span>')+
        '<div><b>'+esc(u.name||"حسابك")+'</b><span>'+esc(u.email||"")+'</span></div></div>'+
      (isDoc
        ? '<p class="lead">طلب ربط الكارت بيتراجع.</p><p class="hint">تسجيل الدخول لوحده مش بيديك ملكية ولا تعديل على أي كارت. اختيار العيادة وربطها بيراجعه فريق ميعادك الأول، وأي تعديل على بيانات الكارت بينزل بعد المراجعة.</p>'
        : '<p class="lead">دخلت بحسابك الحقيقي.</p><p class="hint">الحساب بيخليك تتابع الأماكن اللي تهمك. بياناتك في حسابك ومش ظاهرة في الدليل العام.</p>')+
      '<button class="more" id="accout">تسجيل الخروج</button>'+
      '<button class="more primary" id="acchome">رجوع للدليل</button>'+
    '</div>';
}
/* ---------- الصفحات الثابتة (منقولة من الموقع الحالي) ---------- */
var WA_NUM="201147515077", APK=(window.MIADAK_APK||"https://miadak-review.rizkm781.workers.dev/dl?f=miadak-3.0.apk"), SUBMIT="https://miadak-review.rizkm781.workers.dev/submit";
function waHref(t){ return "https://wa.me/"+WA_NUM+"?text="+encodeURIComponent(t) }
function pbtn(txt,msg,alt){ return '<a class="pbtn'+(alt?' alt':'')+'" target="_blank" rel="noopener" href="'+waHref(msg)+'">'+txt+'</a>' }
var TYPES=["دكتور","صيدلية","معمل تحاليل","مركز طبي","مركز أشعة","مستشفى","أخرى"];
function tier(lab,val,off,sub){
  return '<div class="tier"><div class="lab">'+lab+'</div><div class="val">'+val+'</div>'+
    (sub?'<div class="tsub">'+sub+'</div>':'')+(off?'<div class="off">'+off+'</div>':'')+'</div>';
}
var PAGES={
about:{t:"من نحن",h:function(){return ''+
 '<p class="lead">ميعادك دليل مجاني وبسيط لأطباء مصر. بنساعدك توصل لدكتور أو صيدلية أو معمل أو مركز أشعة قريب منك، وتلاقي رقم التليفون والعنوان ومواعيد الشغل في مكان واحد.</p>'+
 '<h3>إحنا بنعمل إيه</h3><ul><li>بنجمع بيانات الأطباء والمراكز من أصحابها ومن إعلاناتهم.</li><li>بنحاول نحدّث البيانات باستمرار.</li><li>التسجيل والاستخدام مجاني.</li></ul>'+
 '<h3>تنبيه</h3><p>ميعادك دليل للتواصل فقط. مش مستشفى ومش بنقدم استشارات طبية. وقبل ما تروح، كلّم المكان وتأكد من الموعد.</p>'+
 pbtn("💬 تواصل معنا على واتساب","السلام عليكم، عايز أتواصل معاكم بخصوص ميعادك:")
}},
support:{t:"الدعم",h:function(){return ''+
 '<p class="lead">لو عندك أي مشكلة أو سؤال، كلمنا على واتساب ونرد عليك في أقرب وقت.</p>'+
 '<h3>نقدر نساعدك في</h3><ul><li>الإبلاغ عن معلومة غلط (رقم، عنوان، مواعيد)</li><li>تعديل بياناتك لو انت دكتور أو صاحب مكان</li><li>حذف بياناتك من الموقع</li><li>أي اقتراح أو مشكلة في استخدام الموقع</li></ul>'+
 pbtn("💬 كلّم الدعم على واتساب","السلام عليكم، عندي طلب دعم بخصوص ميعادك:")+
 pbtn("⚠️ بلّغ عن معلومة غلط","السلام عليكم، عايز أبلّغ عن معلومة غلط في ميعادك:\nاسم الدكتور أو المكان:\nالمعلومة الغلط:\nالصح:",true)
}},
register:{t:"سجل نفسك",h:function(){return ''+
 '<p class="lead">انت دكتور أو صيدلية أو معمل أو مركز أشعة؟ املا البيانات وهنراجعها وننشرها.</p>'+
 '<form id="regf" class="pform" novalidate>'+
   '<label class="fld"><span>الاسم</span><input name="الاسم" autocomplete="name"></label>'+
   '<label class="fld"><span>النوع</span><select name="النوع">'+TYPES.map(function(t){return '<option>'+t+'</option>'}).join("")+'</select></label>'+
   '<label class="fld"><span>التخصص أو النشاط</span><input name="التخصص"></label>'+
   '<label class="fld"><span>المدينة أو المنطقة</span><input name="المنطقة"></label>'+
   '<label class="fld"><span>العنوان بالتفصيل</span><input name="العنوان"></label>'+
   '<label class="fld"><span>التليفون</span><input name="التليفون" type="tel" inputmode="tel" autocomplete="tel"></label>'+
   '<label class="fld"><span>مواعيد العمل (اختياري)</span><input name="مواعيد العمل"></label>'+
   '<label class="fld"><span>ملاحظات (اختياري)</span><input name="ملاحظات"></label>'+
   '<button class="more primary" type="submit" id="regsub">📩 ابعت بياناتك للمراجعة</button>'+
   '<p class="hint" id="regm"></p>'+
 '</form>'+
 '<p class="hint">بنراجع كل طلب قبل النشر، ومفيش حاجة بتظهر على الموقع غير بعد الموافقة.</p>'+
 pbtn("📝 سجّل بياناتك على واتساب","السلام عليكم، عايز أسجل بياناتي في ميعادك:\nالاسم:\nالتخصص أو نوع المكان:\nالمحافظة والمدينة:\nالعنوان:\nرقم التليفون:\nمواعيد الشغل:",true)
}},
app:{t:"نزّل التطبيق",h:function(){return ''+
 '<p class="lead">تطبيق ميعادك على أندرويد — نفس الدليل اللي في الموقع، بيفتح أسرع وبيشتغل من غير ما تفتح المتصفح كل مرة.</p>'+
 '<a class="pbtn" href="'+APK+'">📲 نزّل التطبيق (APK)'+(window.MIADAK_VER?' · '+window.MIADAK_VER:'')+'</a>'+
 '<div class="qrbox"><img src="/qr-app.png?v=3" alt="كود تحميل التطبيق" width="132" height="132"><span>أو امسح الكود بكاميرا الموبايل وهيفتحلك نفس رابط التنزيل.</span></div>'+
 '<h3>خطوات التنزيل</h3><ul>'+
   '<li>دوس على زر التنزيل فوق.</li>'+
   '<li>لو المتصفح سألك «السماح بتثبيت التطبيقات من هذا المصدر»، اختار السماح.</li>'+
   '<li>افتح الملف اللي اتنزّل واضغط تثبيت.</li>'+
 '</ul>'+
 '<p class="hint">التطبيق بياخد الشكل والبيانات من نفس الموقع، فأي تحديث في الدليل بيظهر فيه تلقائي.</p>'
}},
contact:{t:"تواصل معنا",h:function(){return ''+
 '<p class="lead">تقدر تكلمنا في أي وقت على واتساب، للاستفسار أو الاقتراح أو الإعلان على ميعادك.</p>'+
 pbtn("📞 تواصل معنا على واتساب","السلام عليكم، عايز أتواصل معاكم بخصوص ميعادك:")+
 pbtn("⭐ قيّم الموقع أو قول رأيك","تقييمي لموقع ميعادك:\n⭐ التقييم من 1 إلى 5: \nرأيي في الموقع: ",true)+
 '<p style="margin:14px 0 0"><a href="https://www.facebook.com/share/19rGqZN1kr/?mibextid=wwXIfr" target="_blank" rel="noopener" style="color:var(--mint);font-weight:800">تابعنا على فيسبوك</a></p>'
}},
advertise:{t:"أعلن معنا",h:function(){return ''+
 '<div class="pill">🔥 عرض لفترة محدودة</div>'+
 '<p class="lead">ميعادك بيوصل لناس بتدور على دكتور أو صيدلية أو معمل أو مركز طبي. اختار مكان إعلانك وكلمنا على واتساب.</p>'+
 '<div class="pkg"><h3>السلايدر الرئيسي</h3><div class="price"><span>100 جنيه / أسبوع</span><s>200 جنيه</s></div>'+
   '<p>إعلانك بيظهر كصورة 16:9 في أول الصفحة الرئيسية، وبيتبدل مع الإعلانات التانية كل كام ثانية. مناسب للعيادات والمراكز والمعامل اللي عايزة ظهور أكبر.</p>'+
   pbtn("💬 احجز الإعلان","السلام عليكم، عايز أحجز: إعلان السلايدر الرئيسي (عرض 100 جنيه في الأسبوع)")+'</div>'+
 '<div class="pkg"><h3>الإعلان الصغير</h3><div class="price"><span>60 جنيه / أسبوع</span><s>120 جنيه</s></div>'+
   '<p>بطاقة باسمك وبياناتك بتظهر في منطقة مميز فوق القائمة، قبل باقي الأماكن.</p>'+
   pbtn("💬 احجز الإعلان","السلام عليكم، عايز أحجز: الإعلان الصغير (عرض 60 جنيه في الأسبوع)")+'</div>'+
 '<div class="pkg free"><h3>🎁 أول أسبوع مجاني</h3><p>أول أسبوع مجاني للعيادات اللي في الحسينية.</p></div>'+
 '<div class="pkg gold"><h3>⭐ اشتراك موثق (VIP)</h3><ul class="feat">'+
   '<li>بطاقة ذهبية بتظهر في أول القسم</li><li>أولوية في نتايج البحث</li><li>شارة موثق ⭐</li><li>صور إضافية للمكان</li>'+
   '<li>مواعيد العمل وقائمة الخدمات</li><li>أزرار الاتصال والواتساب والموقع</li>'+
   '<li>عرض لفترة محدودة: إعلان واحد بس مع الاشتراك (وانت تختار): <b>الذهبي</b> أسبوع على السلايدر أو أسبوعين على الإعلان الصغير، و<b>الأحمر</b> أسبوع على الإعلان الصغير بس</li>'+
   '<li>الإعلان عنك على صفحات ميعادك على السوشيال ميديا</li></ul>'+
   '<div class="tlab gold">الكارت الذهبي</div>'+
   '<div class="tiers">'+tier("شهر","250 جنيه","خصم 50% لفترة محدودة")+tier("6 شهور","1200 جنيه","خصم 20%","يعني 200 جنيه في الشهر")+tier("سنة كاملة","1800 جنيه","خصم 40%","يعني 150 جنيه في الشهر")+'</div>'+
   '<div class="tlab red">الكارت الأحمر</div>'+
   '<div class="tiers">'+tier("شهر","150 جنيه","خصم 50% لفترة محدودة")+tier("6 شهور","720 جنيه","خصم 20%","يعني 120 جنيه في الشهر")+tier("سنة كاملة","1080 جنيه","خصم 40%","يعني 90 جنيه في الشهر")+'</div>'+
   pbtn("💬 اسأل عن الاشتراك","السلام عليكم، عايز أعرف تفاصيل اشتراك موثق VIP")+'</div>'+
 '<h3>إعلان خاص</h3><p>لو عندك فكرة تانية، زي حملة أو عرض أو إعلان لمدة معينة، قولنا نظبطها معاك.</p>'+
 pbtn("💬 اسأل عن التفاصيل","السلام عليكم، عايز أعرف تفاصيل: إعلان خاص",true)+
 '<h3>إزاي نبدأ</h3><p>ابعتلنا اسمك والتخصص والمكان، وصورة الإعلان لو عندك.</p>'
}},
privacy:{t:"سياسة الخصوصية",h:function(){return ''+
 '<h3>البيانات المعروضة</h3><p>البيانات اللي بتظهر في الموقع (الاسم والتخصص والعنوان والتليفون ومواعيد الشغل) بيانات مهنية، بنجمعها من أصحابها أو من إعلاناتهم المنشورة.</p>'+
 '<h3>بياناتك كزائر</h3><p>الموقع مش بيطلب منك حساب ولا بيانات شخصية. بنستخدم إحصائيات زيارات عامة من غير ما نعرف انت مين، عشان نحسّن الموقع.</p>'+
 '<h3>لو بعتلنا على واتساب</h3><p>أي بيانات بتبعتها لنا بنستخدمها بس في إضافة أو تعديل أو حذف الإعلان بتاعك.</p>'+
 '<h3>حذف بياناتك</h3><p>لو عايز بياناتك تتحذف أو تتعدل، كلمنا وهننفذ الطلب.</p>'+
 pbtn("🗑️ اطلب حذف أو تعديل بياناتك","السلام عليكم، عايز أطلب حذف أو تعديل بياناتي من ميعادك:\nالاسم:\nرقم التليفون المسجل:",true)
}},
terms:{t:"الشروط والأحكام",h:function(){return ''+
 '<p class="lead">الشروط دي بتنظم استخدام ميعادك. ميعادك غير مسؤول عن أي معلومات أو خدمات مذكورة في الموقع.</p>'+
 '<h3>إيه هو ميعادك</h3><p>ميعادك دليل بيعرض بيانات تواصل أطباء وصيدليات ومعامل ومراكز طبية، عشان تقدر توصل لهم. ميعادك (تابع لـ M&Y Group) مش مقدم خدمة صحية، ومش مستشفى ولا عيادة، ومش بيقدم أي استشارة طبية أو تشخيص أو علاج. الموقع للتعريف والتواصل بس، ومش بديل عن الدكتور.</p>'+
 '<h3>دقة البيانات</h3><p>البيانات بتيجي من أصحابها أو من إعلاناتهم، وممكن تكون قديمة أو ناقصة أو اتغيرت. بنحاول نحدّثها، لكن مش بنضمن إنها صحيحة أو كاملة أو متاحة في أي وقت. اتأكد بنفسك قبل ما تروح أو تحجز.</p>'+
 '<h3>المسؤولية</h3><p>ميعادك مش مسؤول عن دقة أو توفر أو جودة أو نتيجة أي خدمة بيقدمها أي دكتور أو مكان مذكور في الموقع. التعامل معاهم على مسؤوليتك الشخصية، وأي اتفاق أو دفع أو مشكلة بتبقى بينك وبينهم. الموقع بيتقدم كما هو من غير أي ضمان، وفي حدود القانون ميعادك مش مسؤول عن أي خسارة أو ضرر بسبب استخدام الموقع أو الاعتماد على بياناته.</p>'+
 '<h3>الحالات الطارئة</h3><p>في الطوارئ اتصل بالإسعاف على 123 أو روح أقرب طوارئ، ومتعتمدش على الموقع.</p>'+
 '<h3>الإعلانات</h3><p>الأماكن المميزة والإعلانات ممكن تكون بمقابل. ده معناه مكان إعلان بس، ومش معناه إن ميعادك بيزكّي صاحبها أو بيضمن خدمته.</p>'+
 '<h3>المناشدات وحالات الدعم</h3><p>أي مناشدة أو حالة بتظهر في الموقع بتتنشر بطلب من طرف تاني. ميعادك مش بيتحقق منها ومش بيضمنها، ومش طرف في أي تبرع. لو هتساعد، اتأكد بنفسك من الحالة وصاحبها.</p>'+
 '<h3>تعديل أو حذف بياناتك</h3><p>أي صاحب بيانات يقدر يطلب تعديلها أو حذفها في أي وقت عن طريق زر تواصل معنا على واتساب.</p>'+
 '<h3>آراؤك واقتراحاتك</h3><p>التقييمات والاقتراحات اللي بتبعتها ممكن نستخدمها عشان نحسّن الموقع، من غير مقابل.</p>'+
 '<h3>حقنا في التعديل</h3><p>ميعادك له الحق يعدّل أو يشيل أي محتوى أو إعلان في أي وقت، ويغيّر الشروط دي في أي وقت، وآخر نسخة هي المعتمدة.</p>'+
 '<h3>القانون</h3><p>الشروط دي بتخضع للقانون المصري، وأي خلاف بيتحل قدام المحاكم المصرية المختصة.</p>'+
 pbtn("📞 كلمنا على واتساب","السلام عليكم، عندي طلب بخصوص بياناتي في ميعادك:")
}}
};
function pageView(){
  var k=STATE.page,P=PAGES[k]||PAGES.about;
  return '<div class="rhead"><button class="back" id="pageback" aria-label="رجوع">'+IC.back+'</button><h1>'+esc(P.t)+'</h1><span style="width:42px"></span></div>'+
    '<div class="page" data-pg="'+esc(k)+'">'+P.h()+'</div>';
}
function goPage(k){ STATE.page=k; STATE.view="page"; pushView(); render(); window.scrollTo(0,0) }
function regSubmit(f){
  var F=["الاسم","النوع","التخصص","المنطقة","العنوان","التليفون","مواعيد العمل","ملاحظات"],d={},i,elx,m=el("regm"),b=f.querySelector('button[type=submit]');
  for(i=0;i<F.length;i++){ elx=f.querySelector('[name="'+F[i]+'"]'); d[F[i]]=elx?String(elx.value||"").trim():"" }
  if(!d["الاسم"]||!d["التليفون"]){ if(m)m.textContent="اكتب الاسم ورقم التليفون على الأقل."; return }
  var digits=d["التليفون"].replace(/[^0-9+]/g,"");
  if(digits.length<7){ if(m)m.textContent="رقم التليفون مش مظبوط."; return }
  d["التليفون"]=digits;
  if(b)b.disabled=true; if(m)m.textContent="بنسجل بياناتك...";
  var ctl=window.AbortController?new AbortController():null, tm=setTimeout(function(){ if(ctl)ctl.abort() },15000);
  var txt="طلب تسجيل جديد في ميعادك\n"; for(i=0;i<F.length;i++){ if(d[F[i]])txt+=F[i]+": "+d[F[i]]+"\n" }
  fetch(SUBMIT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d),signal:ctl?ctl.signal:undefined})
   .then(function(r){ clearTimeout(tm); return r.json() })
   .then(function(j){
     if(!j||!j.ok) throw 0;
     var url="https://wa.me/"+WA_NUM+"?text="+encodeURIComponent(txt);
     f.outerHTML='<div class="okcard">تم استلام بياناتك ✔<span>هنراجعها وننشرها على الموقع بعد الموافقة.</span>'+
       '<b>دوس إرسال في واتساب عشان طلبك يوصلنا</b><a class="pbtn" href="'+url+'" target="_blank" rel="noopener">افتح واتساب</a></div>';
     setTimeout(function(){ try{ location.href=url }catch(x){} },900);
   })
   .catch(function(){ clearTimeout(tm); if(b)b.disabled=false; if(m)m.textContent="حصلت مشكلة في الإرسال. جرب تاني بعد شوية." });
}

/* ---------- صفحة كارت المكان (تصميم جديد) ---------- */
function selOf(name){ for(var i=0;i<PROV.length;i++){ if(PROV[i].name===name) return PROV[i] } return null }
function noteOf(p){
  var n=nrm((p.row||{})["نبذة"]||"");
  return n.replace(/^غير متاح حاليًا\s*[-–—]?\s*/,"");
}
function hoursText(p){
  var h=nrm((p.row||{})["مواعيد العمل"]||"");
  if(h) return h;
  var n=nrm((p.row||{})["نبذة"]||"");
  var i=n.indexOf("المواعيد:");
  if(i<0) i=n.indexOf("المواعيد");
  return i<0?"":n.slice(i).replace(/^المواعيد:?\s*/,"");
}
function svcList(p){
  var s=nrm((p.row||{})["الخدمات"]||"");
  if(!s) return [];
  return s.split(/[،,·\n]+/).map(function(t){return t.trim()}).filter(function(t){return t.length>1});
}
function photoList(p){
  if(!p.vip) return [];
  var s=nrm((p.row||{})["صور"]||"");
  if(!s) return [];
  return s.split(/[،,·\n ]+/).map(function(t){return t.trim()}).filter(Boolean).map(function(t){ return /^https?:/.test(t)?t:SITE+"/"+t.replace(/^\/+/,"") });
}
function detailView(){
  var p=STATE.sel; if(!p) return resultsView();
  var note=noteOf(p), hrs=hoursText(p), svcs=svcList(p), ph=photoList(p), brs=p.branches||[];
  var kind=p.spec||p.cat;
  return '<div class="rhead"><button class="back" id="detback" aria-label="رجوع">'+IC.back+'</button><h1>'+esc(p.name)+'</h1><span style="width:42px"></span></div>'+
  '<div class="dcard">'+
    '<div class="dtop"><span class="av">'+esc(initials(p.name))+'</span>'+
      '<div class="dwho"><span class="dkind">'+esc([kind,p.area].filter(Boolean).join(" · "))+'</span>'+
        '<div class="metas">'+badgeOpen(p)+(p.vip?'<span class="b verified">⭐ موثق</span>':'')+(p.dist!=null?'<span class="b">'+fmtKm(p.dist)+'</span>':'')+'</div>'+
      '</div></div>'+
    (p.addr?'<div class="addr">'+IC.pin+'<span>'+esc(p.addr)+'</span></div>':'')+
    (ph.length?'<div class="dph">'+ph.slice(0,4).map(function(u){return '<img src="'+esc(u)+'" alt="" loading="lazy">'}).join("")+'</div>':'')+
    '<div class="dacts">'+
      '<a class="btn primary" href="tel:1" data-call="'+esc(p.id)+'">'+IC.call+' اتصال</a>'+
      '<a class="btn" href="#" data-wa="'+esc(p.id)+'"'+(p.wa?'':' aria-disabled="true"')+'>'+IC.wa+' واتساب</a>'+
      (p.map?'<a class="btn icon" href="'+esc(p.map)+'" target="_blank" rel="noopener" aria-label="الموقع">'+IC.map+'</a>':'')+
      '<button class="btn icon" id="detshare" aria-label="مشاركة">'+IC.share+'</button>'+
      '<button class="btn icon favb'+(isFav(p.id)?" on":"")+'" id="detfav" aria-label="'+(isFav(p.id)?"شيل من المفضلة":"أضف للمفضلة")+'" aria-pressed="'+(isFav(p.id)?"true":"false")+'">'+(isFav(p.id)?IC.heartOn:IC.heart)+'</button>'+
    '</div>'+
  '</div>'+
  (note?'<div class="sect"><h3>نبذة</h3><p>'+esc(note)+'</p></div>':'')+
  (hrs?'<div class="sect"><h3>مواعيد العمل</h3><p>'+esc(hrs)+'</p><small class="hrnote" style="display:block;margin-top:4px;font-size:11.5px;line-height:1.6;opacity:.72">المواعيد قابلة للتغيير، اتصل قبل ما تروح</small></div>':'')+
  (svcs.length?'<div class="sect"><h3>الخدمات</h3><div class="svcs">'+svcs.map(function(s){return '<span class="svc">'+esc(s)+'</span>'}).join("")+'</div></div>':'')+
  (brs.length>1?'<div class="sect"><h3>الفروع ('+brs.length+')</h3><div class="cbrlist">'+brs.map(branchMini).join("")+'</div></div>':'')+
  '<a class="more" href="'+SITE+'/p/'+esc(p.id)+'/">افتح صفحة الكارت الكاملة</a>'+
  '<button class="more" id="editb">✏️ عدّل بياناتك أو بيانات المكان ده</button>'+
  '<div id="editbox" hidden class="editbox">'+
    '<p class="hint">عدّل اللي محتاج تعديل وهنبعت الطلب على واتساب، وبنراجعه قبل النشر.</p>'+
    '<label class="fld"><span>الاسم</span><input id="ef-name" value="'+esc(p.name)+'"></label>'+
    '<label class="fld"><span>التليفون الجديد (سيبه فاضي لو مش هيتغير)</span><input id="ef-phone" type="tel" inputmode="tel" placeholder="01xxxxxxxxx"></label>'+
    '<label class="fld"><span>العنوان</span><input id="ef-addr" value="'+esc(p.addr||"")+'"></label>'+
    '<label class="fld"><span>مواعيد العمل</span><input id="ef-hours" value="'+esc(hoursText(p))+'"></label>'+
    '<label class="fld"><span>أي تعديل تاني</span><textarea id="editt" rows="3" placeholder="مثال: الخدمات بقت… / ضيفوا صور…"></textarea></label>'+
    '<a class="pbtn" id="editsend" href="#" target="_blank" rel="noopener">ابعت التعديل على واتساب</a>'+
  '</div>'+
  '<a class="more" href="'+waHref("السلام عليكم، عايز أبلّغ عن معلومة غلط في ميعادك:\nاسم المكان: "+p.name+"\nالمعلومة الغلط:\nالصح:")+'" target="_blank" rel="noopener">⚠️ بلّغ عن معلومة غلط</a>';
}

/* ---------- الإعلانات: السلايدر + الإعلان الصغير (نفس ads.js بتاع الموقع) ---------- */
var ADT=null, ADP=0;
function todayISO(){ var d=new Date(new Date().toLocaleString("en-US",{timeZone:"Africa/Cairo"}));
  return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2) }
var ADITEMS=[], _evq=[], _adSeen={};
function ev(n,d){var p=d||{};if(window.umami&&typeof umami.track==="function"){try{umami.track(n,p);return}catch(e){}}_evq.push([n,p]);
  if(_evq.length===1){var t=setInterval(function(){if(window.umami&&typeof umami.track==="function"){try{while(_evq.length){var e=_evq.shift();umami.track(e[0],e[1])}}catch(x){}clearInterval(t)}else if(_evq.length>40){clearInterval(t)}},1200)}}

/* ---------- عداد تشغيل التطبيق: من أيقونة الشاشة الرئيسية أو من تطبيق أندرويد (MiadakApp/) ---------- */
(function(){
  function sa(){try{return (window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||(window.matchMedia&&matchMedia("(display-mode: fullscreen)").matches)||navigator.standalone===true}catch(e){return false}}
  function os(){var u=navigator.userAgent||"";return /iPhone|iPad|iPod/.test(u)?"ios":/Android/.test(u)?"android":"other"}
  function av(){try{var m=(navigator.userAgent||"").match(/MiadakApp\/([0-9][0-9.]*)/);return m?m[1]:""}catch(e){return ""}}
  function devId(){
    try{
      var k="mdk_dev", v=localStorage.getItem(k);
      if(v) return v;
      v=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():("d-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,10));
      localStorage.setItem(k,v); return v;
    }catch(e){ return "" }
  }
  try{
    var v=av();
    if(sa()||v){
      var d={os:os(),mode:v?"app":"standalone"}; if(v)d.ver=v;
      var id=devId(); if(id) d.dev=id;
      if(!sessionStorage.getItem("mdk_sa")){sessionStorage.setItem("mdk_sa","1");ev("standalone-launch",d)}
      if(!localStorage.getItem("mdk_sa_dev")){
        localStorage.setItem("mdk_sa_dev","1");
        ev("standalone-device",d);
        ev("app_first_open",d);
      }
    }
  }catch(e){}
  window.addEventListener("appinstalled",function(){ev("app-installed",{os:os()})});
})();
function adId(a,i){ if(!a)return ""; return a.pname?String(a.pname):(a.offer?"offer":a.vip?"vip":(a.title?String(a.title).slice(0,40):("img-"+i))) }
function adType(a){ if(!a)return ""; return a.pname?"مجدول":a.offer?"عرض":a.vip?"VIP":(a.type==="image"?"صورة":"كارت") }
function adItems(){
  var A=(window.ADS||[]).filter(Boolean).slice(), td=todayISO();
  (window.ADS_SCHED||[]).forEach(function(a){
    if(!a) return;
    var f=String(a.from||"").slice(0,10), t2=String(a.to||"").slice(0,10);
    if(f&&td<f) return; if(t2&&td>t2) return;
    A.unshift({type:a.type||"card",icon:a.icon||"",title:a.title||"",text:a.text||"",photo:a.photo||"",alt:a.alt||"",
      btn:a.btn||"",wa:a.wa||"",gold:a.gold||0,pname:a.pname||"",link:a.link||""});
  });
  A.forEach(function(a){ if(a&&a.type==="card"&&a.title==="مكانك هنا") a.title="مكان إعلانك هنا" });
  if(!A.some(function(a){return a&&a.offer})){
    var oi=0; A.forEach(function(x,k){ if(x&&x.offer) oi=k });
    A.splice(Math.min(oi+1,A.length),0,{type:"card",offer:1,icon:"🔥",title:"أعلن معنا - عرض لفترة محدودة",
      text:'<span class="of">السلايدر الرئيسي <b>100</b> <s>200</s> جنيه/أسبوع</span><span class="of">الإعلان الصغير <b>60</b> <s>120</s> جنيه/أسبوع</span><span class="of g">أول أسبوع مجاني لعيادات الحسينية</span>',
      btn:"احجز إعلانك على واتساب",wa:"السلام عليكم، عايز أحجز إعلان في ميعادك (عرض لفترة محدودة)"});
  }
  if(!A.some(function(x){return x&&x.vip})){
    var vi=0; A.forEach(function(x,k){ if(x&&x.offer) vi=k });
    A.splice(Math.min(vi+1,A.length),0,{type:"card",vip:1,icon:"⭐",title:"اشتراك موثق VIP",
      text:'<span class="of">بطاقة ذهبية في أول القسم وأولوية في البحث</span><span class="of">صور ومواعيد وخدمات</span><span class="of g">250 جنيه/شهر، خصم 50% لفترة محدودة</span><span class="of">6 شهور 1200 جنيه · سنة 1800 جنيه</span>',
      btn:"اعرف المميزات"});
  }
  return A;
}
function adSlide(a,i){
  if(a.type==="card"){
    var pname=a.pname||"";
    var btnHtml = pname
      ? '<a class="adbtn" href="#" data-detail="'+esc(pname)+'">'+esc(a.btn||"اعرف المزيد")+'</a>'
      : (a.wa ? '<a class="adbtn" href="'+waHref(a.wa)+'" target="_blank" rel="noopener">'+esc(a.btn||"تواصل معنا")+'</a>'
              : (a.offer||a.vip||/عرض لفترة محدودة/.test(a.title+a.text) ? '<a class="adbtn" href="#" data-page="advertise">'+esc(a.btn||"اعرف المميزات")+'</a>' : ''));
    return '<div class="ad card'+(a.photo?' adph':'')+(a.vip?' advip':'')+'" data-ad="'+i+'">'+
      (a.photo?'<img class="vph" src="'+esc(a.photo)+'" alt="'+esc(a.alt||a.title||"")+'" loading="lazy">':'<span class="adi">'+esc(a.icon||"")+'</span>')+
      '<b class="adt">'+esc(a.title||"")+'</b>'+
      '<div class="adx">'+(a.text||"")+'</div>'+btnHtml+'</div>';
  }
  var im='<img src="'+a.src+'" alt="'+esc(a.alt||"إعلان")+'" draggable="false">';
  return '<div class="ad" data-ad="'+i+'">'+(a.link?'<a href="'+esc(a.link)+'" target="_blank" rel="noopener">'+im+'</a>':im)+'</div>';
}
function adsBlock(){
  var A=adItems(); ADITEMS=A; if(!A.length) return "";
  return '<div class="ads" id="ads"><div class="advp" id="advp"><div class="adtrk" id="adtrk">'+A.map(adSlide).join("")+'</div></div>'+
    (A.length>1?'<div class="addots" id="addots">'+A.map(function(_,i){return '<button type="button" class="'+(i===0?'on':'')+'" aria-label="إعلان '+(i+1)+'"></button>'}).join("")+'</div>':'')+
  '</div>';
}
function adsShow(i){
  var trk=el("adtrk"); if(!trk) return;
  var n=trk.children.length; if(!n) return;
  i=((i%n)+n)%n; ADP=i;
  trk.style.transform="translateX("+(i*100)+"%)";
  var a=ADITEMS[i];
  if(a){ var aid=adId(a,i); if(!_adSeen[aid]){ _adSeen[aid]=1; ev("ad_view",{ad:aid,type:adType(a)}) } }
  var dots=el("addots"); if(dots){ [].forEach.call(dots.children,function(d,k){ d.className=(k===i?"on":"") }) }
}
function adsStart(){
  if(ADT){ clearInterval(ADT); ADT=null }
  var trk=el("adtrk"); if(!trk) return;
  var n=trk.children.length; if(n<2) return;
  ADP=0; adsShow(0);
  ADT=setInterval(function(){ if(document.hidden) return; if(!el("adtrk")){ clearInterval(ADT); ADT=null; return } adsShow(ADP+1) },5000);
  var dots=el("addots");
  if(dots){ [].forEach.call(dots.children,function(d,k){ d.onclick=function(){ adsShow(k) } }) }
  var vp=el("advp"), x0=0;
  if(vp){
    vp.addEventListener("touchstart",function(e){ x0=e.touches[0].clientX },{passive:true});
    vp.addEventListener("touchend",function(e){
      var dx=e.changedTouches[0].clientX-x0, w=vp.clientWidth||1;
      if(Math.abs(dx)>w*0.15) adsShow(ADP+(dx>0?1:-1));
    },{passive:true});
  }
}
function sadBlock(){
  return '<div class="sad" id="sad" data-page="advertise" role="link">'+
    '<span class="sp">عرض لفترة محدودة</span>'+
    '<span class="sm">الإعلان الصغير <b>60</b> جنيه/أسبوع <s>120</s></span>'+
    '<span class="sg">أول أسبوع مجاني لعيادات الحسينية</span>'+
    '<a href="'+waHref("السلام عليكم، عايز أحجز: الإعلان الصغير (عرض 60 جنيه في الأسبوع)")+'" target="_blank" rel="noopener">احجز على واتساب</a></div>';
}
function render(){
  var app=el("app");
  var body=STATE.view==="home"?homeView():(STATE.view==="cats"?catsView():(STATE.view==="acc"?accView():(STATE.view==="page"?pageView():(STATE.view==="detail"?detailView():resultsView()))));
  app.innerHTML='<div class="wrap">'+body+'</div>'+nav()+
    '<div class="sheet" id="sheet"><div class="card2"><h3>ميعادك</h3>'+
      '<button class="swrow" id="thm" type="button" role="switch" aria-checked="false"><span class="swt"><b id="thml">ليل ميعادك</b><em>وضع ليلي مريح للعين، بيتحفظ ليك</em></span><span class="sw"><i></i></span></button>'+
      '<a href="#" data-nav="home">الرئيسية <span>‹</span></a>'+
      '<a href="#" data-nav="cats">التصنيفات <span>‹</span></a>'+
      '<a href="#" data-nav="top">الأكثر زيارة <span>‹</span></a>'+
      '<a href="/doctor/">سجل نفسك <span>‹</span></a>'+
      '<a href="#" data-page="app">نزّل التطبيق <span>‹</span></a>'+
      '<a href="#" data-page="advertise">أعلن معنا <span>‹</span></a>'+
      '<a href="#" data-page="about">من نحن <span>‹</span></a>'+
      '<a href="https://atebba-misr-eg.github.io/all/">كل الأماكن <span>‹</span></a>'+
      '<a href="#" data-page="support">الدعم <span>‹</span></a>'+
      '<a href="#" data-page="contact">تواصل معنا <span>‹</span></a>'+
      '<a href="https://www.facebook.com/share/19rGqZN1kr/?mibextid=wwXIfr" target="_blank" rel="noopener">تابعنا على فيسبوك <span>‹</span></a>'+
      '<a href="#" data-page="privacy">الخصوصية <span>‹</span></a>'+
      '<a href="#" data-page="terms">الشروط والأحكام <span>‹</span></a>'+
      '<a href="#" data-nav="acc">حسابي <span>‹</span></a>'+
      (PREVIEW?'<a href="'+SITE+'/">الموقع الحالي <span>‹</span></a>':'<a href="/old/">النسخة القديمة <span>‹</span></a>')+
      '<a href="#" id="sheetrf" data-refresh="1">تحديث الصفحة <span>🔄</span></a>'+
      '<button class="x" id="sheetx">إغلاق</button></div></div>'+(STATE.specOpen?specPanel():'');
  bind(); adsStart(); fitRows();
}
function pushView(){ try{ history.pushState({v:STATE.view,pg:STATE.page,prev:STATE.prev,sel:STATE.sel?STATE.sel.name:""},"",location.pathname+location.search) }catch(e){} }
window.addEventListener("popstate",function(e){
  var st=e.state;
  if(st&&st.v){
    STATE.view=st.v; STATE.page=st.pg||""; STATE.prev=st.prev||"home";
    STATE.sel=st.sel?selOf(st.sel):null; render(); window.scrollTo(0,0);
  } else { STATE.view="home"; STATE.sel=null; STATE.page=""; render(); window.scrollTo(0,0) }
});
function go(v){ STATE.view=v; if(v==="results")STATE.limit=6; pushView(); render(); window.scrollTo(0,0); }
window.__miadakOpenSpec=function(spec,city){ try{ STATE.spec=spec||""; STATE.city=city||""; STATE.q=""; if(STATE.spec)STATE.cat=""; go("results"); return true }catch(e){ return false } };
function fitRows(){
  var subs=document.querySelectorAll('.row .sub');
  for(var i=0;i<subs.length;i++){
    var sub=subs[i], s1=sub.querySelector('.s1'); if(!s1) continue;
    var full=s1.getAttribute('data-full'); if(full==null) continue;
    s1.style.display=''; sub.classList.remove('nodot');
    s1.textContent=full;
    if(!full) { s1.style.display='none'; sub.classList.add('nodot'); continue; }
    if(s1.scrollWidth<=s1.clientWidth+1) continue;
    var parts=full.split("·").map(function(x){return x.trim()}).filter(Boolean);
    var done=false, k, c;
    for(k=parts.length-1;k>=1&&!done;k--){
      s1.textContent=parts.slice(0,k).join(" · ")+" …";
      if(s1.scrollWidth<=s1.clientWidth+1) done=true;
    }
    if(done) continue;
    var one=parts[0]||full;
    for(c=one.length-1;c>2;c--){
      s1.textContent=one.slice(0,c).trim()+" …";
      if(s1.scrollWidth<=s1.clientWidth+1){ done=true; break }
    }
    if(!done){ s1.textContent=''; s1.style.display='none'; sub.classList.add('nodot') }
  }
}
var fitT=null;
window.addEventListener("resize",function(){ clearTimeout(fitT); fitT=setTimeout(fitRows,120) });
function bind(){
  var b=el("burg"); if(b)b.onclick=function(){ el("sheet").classList.add("on") };
  var sx=el("sheetx"); if(sx)sx.onclick=function(){ el("sheet").classList.remove("on") };
  setTheme(themeNow());
  var th=el("thm"); if(th)th.onclick=function(){ setTheme(document.documentElement.getAttribute("data-theme")==="night"?"day":"night") };
  var dbk=el("dback"); if(dbk)dbk.onclick=function(){ go("home") };
  var fop=el("fopen"); if(fop)fop.onclick=function(){ STATE.fopen=true; render() };
  var fcl=el("fclose"); if(fcl)fcl.onclick=function(){ STATE.fopen=false; render() };
  var fdn=el("fdone"); if(fdn)fdn.onclick=function(){ STATE.fopen=false; render(); window.scrollTo(0,0) };
  var frs=el("freset"); if(frs)frs.onclick=function(){ STATE.cat=""; STATE.ftype=""; STATE.city=""; STATE.spec=""; STATE.fopen=false; render(); window.scrollTo(0,0) };
  var fcx=el("fclear"); if(fcx)fcx.onclick=function(){ STATE.cat=""; STATE.ftype=""; STATE.city=""; STATE.spec=""; render(); window.scrollTo(0,0) };
  var fsh=el("fsheet"); if(fsh)fsh.onclick=function(e){ if(e.target===fsh){ STATE.fopen=false; render() } };
  document.querySelectorAll("[data-ftype]").forEach(function(n){ n.onclick=function(){ var t=n.getAttribute("data-ftype")||""; STATE.ftype=(STATE.ftype===t?"":t); STATE.spec=""; render() } });
  document.querySelectorAll("[data-farea]").forEach(function(n){ n.onclick=function(){ var a=n.getAttribute("data-farea"); STATE.city=(STATE.city===a?"":a); render() } });
  var dcl=el("dclear"); if(dcl)dcl.onclick=function(e){ e.preventDefault(); STATE.dspec=""; STATE.darea=""; STATE.dall=false; render(); window.scrollTo(0,0) };
  var dmo=el("dmore"); if(dmo)dmo.onclick=function(){ STATE.dall=true; render() };
  var amo=el("amore"); if(amo)amo.onclick=function(){ STATE.dallAreas=!STATE.dallAreas; render() };
  document.querySelectorAll("[data-dspec]").forEach(function(n){ n.onclick=function(){ var k=n.getAttribute("data-dspec"); STATE.dspec=(STATE.dspec===k?"":k); STATE.dall=false; render(); window.scrollTo(0,0) } });
  document.querySelectorAll("[data-darea]").forEach(function(n){ n.onclick=function(){ var k=n.getAttribute("data-darea"); STATE.darea=(STATE.darea===k?"":k); STATE.dall=false; render() } });
  var sh=el("sheet"); if(sh)sh.onclick=function(e){ if(e.target===sh)sh.classList.remove("on") };
  var bk=el("back"); if(bk)bk.onclick=function(){ go("home") };
  var mo=el("more"); if(mo)mo.onclick=function(){ STATE.limit=999; render() };
  var m2=el("more2"); if(m2)m2.onclick=function(){ var n=document.querySelectorAll(".rows")[1]; if(n){ var extra=Array.prototype.slice.call(n.children).slice(20); } STATE.ndAll=true; render() };
  var nb2=el("newb"); if(nb2)nb2.onclick=function(){ STATE.newOnly=true; STATE.newOnlyKey=newKey(); STATE.spec=""; go("results") };
function askGeo(btn){ btn.disabled=true; btn.textContent="بنجيب موقعك…";
    if(!navigator.geolocation){ btn.textContent="المتصفح مش بيدعم الموقع"; return }
    navigator.geolocation.getCurrentPosition(function(pos){
      STATE.geo=[pos.coords.latitude,pos.coords.longitude];
      recalc(STATE.geo); render(); window.scrollTo(0,0);
      ev("near",{src:"geo"});
    },function(){ btn.disabled=false; btn.textContent="مقدرناش نجيب موقعك — جرّب تاني"; },{timeout:9000,maximumAge:600000}); }
  var geo=el("geo"); if(geo)geo.onclick=function(){ askGeo(geo) };
  var geores=el("geores"); if(geores)geores.onclick=function(){ askGeo(geores) };
  var g=el("go"); if(g)g.onclick=function(){ STATE.q=(el("q")||{}).value||""; STATE.spec=""; go("results") };
  var qi=el("q"); if(qi)qi.onkeydown=function(e){ if(e.key==="Enter"){ STATE.q=qi.value; STATE.spec=""; go("results") } };
  document.querySelectorAll("[data-cat]").forEach(function(n){ n.onclick=function(){ STATE.cat=n.getAttribute("data-cat"); STATE.ftype=STATE.cat; STATE.spec=""; STATE.city=""; if(STATE.view!=="home"){render()}else{go("results")} } });
  document.querySelectorAll("[data-spec]").forEach(function(n){ n.onclick=function(){ STATE.spec=n.getAttribute("data-spec"); STATE.specOpen=false; STATE.q=""; render(); window.scrollTo(0,0) } });
  var as=el("allspecs"); if(as)as.onclick=function(){ STATE.specOpen=true; render() };
  var sc=el("specclose"); if(sc)sc.onclick=function(){ STATE.specOpen=false; render() };
  var sx=el("specx"); if(sx)sx.onclick=function(){ STATE.spec=""; render() };
  var sa=el("specall"); if(sa)sa.onclick=function(){ go("results") };
  var ss=el("specsheet"); if(ss)ss.onclick=function(e){ if(e.target===ss){ STATE.specOpen=false; render() } };
  document.querySelectorAll("[data-city]").forEach(function(n){ n.onclick=function(){ var c=n.getAttribute("data-city"); STATE.city=(STATE.city===c?"":c); render() } });
  document.querySelectorAll("[data-nav]").forEach(function(n){ n.onclick=function(e){ e.preventDefault(); var v=n.getAttribute("data-nav"); el("sheet").classList.remove("on");
    if(v==="acc"){ go("acc") } else if(v==="home"){ go("home") } else if(v==="cats"){ go("cats") }
    else if(v==="top"){ go("home"); var t2=el("top"); if(t2)t2.scrollIntoView({behavior:"smooth",block:"start"}) } } });
  document.querySelectorAll("[data-page]").forEach(function(n){ n.onclick=function(e){ if(e.target.closest('a[href]:not([href="#"])'))return; e.preventDefault(); el("sheet").classList.remove("on"); goPage(n.getAttribute("data-page")) } });
  document.querySelectorAll("[data-ad]").forEach(function(n){
    n.onclick=function(e){ if(e.target.closest("a"))return; var k=+n.getAttribute("data-ad"), A=adItems(), a=A[k];
      if(a&&(a.offer||a.vip||/عرض لفترة محدودة/.test((a.title||"")+(a.text||"")))){ e.preventDefault(); goPage("advertise") } };
  });
  document.querySelectorAll("[data-detail]").forEach(function(n){ n.onclick=function(e){ e.preventDefault(); var q=selOf(n.getAttribute("data-detail")); if(!q)return; recAdd(q.id); STATE.prev=STATE.view; STATE.sel=q; STATE.view="detail"; pushView(); render();
      ev("view-listing",{name:q.name,spec:q.spec||q.type||q.cat,pid:q.id}); window.scrollTo(0,0) } });
  var eb=el("editb"); if(eb)eb.onclick=function(){ var b=el("editbox"); if(b)b.hidden=!b.hidden; ev("edit-request",{step:"open",pid:(STATE.sel||{}).id}) };
  var es=el("editsend"); if(es)es.onclick=function(e){
    var p=STATE.sel, g=function(id){var n=el(id);return n?String(n.value||"").trim():""};
    var msg="طلب تعديل بيانات في ميعادك:\nالاسم: "+g("ef-name")+"\n";
    if(g("ef-phone")) msg+="التليفون الجديد: "+g("ef-phone")+"\n";
    if(g("ef-addr")) msg+="العنوان: "+g("ef-addr")+"\n";
    if(g("ef-hours")) msg+="مواعيد العمل: "+g("ef-hours")+"\n";
    if(g("editt")) msg+="تعديلات تانية: "+g("editt")+"\n";
    msg+="(الكارت الحالي: "+(p?p.name:"")+" - "+(p?p.area:"")+")";
    es.setAttribute("href",waHref(msg));
    ev("edit-request",{step:"send",pid:(p||{}).id});
  };
  var db=el("detback"); if(db)db.onclick=function(){ STATE.view=STATE.prev||"home"; render(); window.scrollTo(0,0) };
  var df=el("detfav"); if(df)df.onclick=function(){ var p=STATE.sel; if(!p)return; toggleFav(p.id); render() };
  var ds=el("detshare"); if(ds)ds.onclick=function(){ var p=STATE.sel; if(!p)return; var u=SITE+"/p/"+p.id+"/";
    if(navigator.share){ navigator.share({title:p.name,url:u}).catch(function(){}) } else if(navigator.clipboard){ navigator.clipboard.writeText(u); ds.setAttribute("aria-label","اتنسخ") } };
  var pb=el("pageback"); if(pb)pb.onclick=function(){ go("home") };
  var rf=el("regf"); if(rf)rf.onsubmit=function(e){ e.preventDefault(); regSubmit(rf) };
  document.querySelectorAll("[data-open]").forEach(function(n){ n.onclick=function(e){ e.preventDefault(); go("results") } });
  document.querySelectorAll('[data-nav="doc"]').forEach(function(n){ n.onclick=function(e){ e.preventDefault(); location.href="/doctor/" } });
  var ab=el("accback"); if(ab)ab.onclick=function(){ var a=STATE.acc; if(a.user){go("home")}else if(a.step>0){a.step=a.step-1;render()}else{go("home")} };
  document.querySelectorAll("[data-role]").forEach(function(n){ n.onclick=function(){ STATE.acc.role=n.getAttribute("data-role"); STATE.acc.step=1; render() } });
  var gb=el("gbtn"); if(gb)gb.onclick=function(){
    var a=STATE.acc, MA=window.MiadakAuth;
    if(!MA || !MA.configured()){ a.err="تسجيل الدخول بجوجل لسه مش مفعّل على النسخة التجريبية."; render(); return }
    if(a.busy) return;
    a.err=""; a.diag=""; a.busy=true; render();
    var settled=false, timer=setTimeout(function(){
      if(settled) return; settled=true;
      var st=STATE.acc; st.busy=false;
      st.diag=authDiag(MA);
      st.err=(isStandalone()?'آيفون مابيرضاش تسجيل جوجل جوه الأيقونة المثبّتة. افتح ميعادك من سفاري وسجّل من هناك.':'تسجيل الدخول واخد وقت أطول من المتوقع. اتأكد من النت وجرّب تاني.');
      render();
    }, 20000);
    function done(){ settled=true; clearTimeout(timer) }
    MA.signIn().then(function(u){ done(); var st=STATE.acc; st.busy=false; st.user=u||MA.user(); st.err=""; st.diag=""; render() })
      .catch(function(e){ done(); var st=STATE.acc; st.busy=false; st.err=MA.message(e); st.diag=authDiag(MA); render() });
  };
  var asf=el("authsafari"); if(asf)asf.onclick=function(){ try{ window.open("https://atebba-misr-eg.github.io/?signin=1","_blank") }catch(e){ location.href="https://atebba-misr-eg.github.io/?signin=1" } };
  var ah=el("acchome"); if(ah)ah.onclick=function(){ STATE.acc={role:"",step:0,user:null,err:"",busy:false}; go("home") };
  var ao=el("accout"); if(ao)ao.onclick=function(){ var MA=window.MiadakAuth; if(MA)MA.signOut(); STATE.acc={role:"",step:0,user:null,err:"",busy:false}; render() };
  document.querySelectorAll("[data-fav]").forEach(function(n){ n.onclick=function(e){ e.preventDefault(); e.stopPropagation(); toggleFav(n.getAttribute("data-fav")); render() } });
  document.querySelectorAll("[data-share]").forEach(function(n){ n.onclick=function(e){ e.preventDefault(); shareCard(n.getAttribute("data-share"),n) } });
  document.querySelectorAll("[data-wa]").forEach(function(n){ n.onclick=function(e){ e.preventDefault(); if(n.getAttribute("aria-disabled")==="true")return; dial(n.getAttribute("data-wa"),"wa",n) } });
  document.querySelectorAll("[data-call]").forEach(function(n){ n.onclick=function(e){ e.preventDefault(); var ph=n.getAttribute("data-ph"); if(ph){ var L=dec(ph).split("/").map(function(v){return v.replace(/[^0-9]/g,"")}).filter(Boolean); if(L.length){ location.href="tel:"+L[0]; return } } dial(n.getAttribute("data-call"),"tel",n) } });
}
function bphNum(id){ var m=(window.__BPH||{})[id]; if(!m) return ""; var k=Object.keys(m); if(!k.length) return ""; var L=dec(m[k[0]]).split("/").map(function(v){return v.replace(/[^0-9]/g,"")}).filter(Boolean); return L.filter(function(n){return /^01[0125][0-9]{8}$/.test(n)})[0]||L[0]||"" }
function dial(id,mode,node){
  fetch(API+encodeURIComponent(id),{cache:"no-store"}).then(function(r){return r.json()}).then(function(j){
    var list=String((j&&j.p)||"").split("/").filter(Boolean).map(function(v){return dec(v).replace(/[^0-9]/g,"")});
    var mob=list.filter(function(n){return /^01[0125][0-9]{8}$/.test(n)})[0]||list[0];
    if(!mob) mob=bphNum(id);
    if(!mob){ node.setAttribute("aria-disabled","true"); return }
    if(mode==="wa"){ var w=mob.replace(/^0/,"20"); window.open("https://wa.me/"+w,"_blank") }
    else { location.href="tel:"+mob }
  }).catch(function(){ node.setAttribute("aria-disabled","true") });
}
document.addEventListener("click",function(e){
  var t=e.target;
  var ad=t.closest&&t.closest("#ads [data-ad]");
  if(ad){ var i=+ad.getAttribute("data-ad"), a=ADITEMS[i];
    if(a) ev("ad_click",{ad:adId(a,i),type:adType(a),via:(t.closest("a")?"زر":"الكارت")}); }
  var sad=t.closest&&t.closest("#sad");
  if(sad) ev("small_ad_click",{via:(t.closest("a")?"واتساب":"الشريط")});
},true);
function boot(){
  Promise.all([
    fetch("/data.csv?t="+Date.now(),{cache:"no-store"}).then(function(r){return r.text()}).then(parseCSV).catch(function(){return[]}),
    fetch("/popular.json?t="+Date.now(),{cache:"no-store"}).then(function(r){return r.json()}).catch(function(){return{items:[]}}),
    fetch("/wa.json?t="+Date.now(),{cache:"no-store"}).then(function(r){return r.json()}).catch(function(){return{}}),
    fetch("/all/?t="+Date.now(),{cache:"no-store"}).then(function(r){return r.text()}).catch(function(){return""}),
    fetch("/branch-phones.json?t="+Date.now(),{cache:"no-store"}).then(function(r){return r.json()}).catch(function(){return{}})
  ]).then(function(res){
    DATA=res[0]||[]; POP=res[1]||{items:[]}; WA=res[2]||{}; window.__BPH=res[4]||{};
    var re=/href="\/p\/([a-z0-9]+)\/">([^<]+)</g,m2; while((m2=re.exec(res[3]||""))){ IDS[nrm(m2[2])]=m2[1] }
    findCenter(); buildModel(); if(/results/.test(location.hash))STATE.view="results";
    if(/^#specs/.test(location.hash)) STATE.specOpen=true;
    var sm=/spec=([^&]+)/.exec(location.hash); if(sm){ try{ STATE.spec=decodeURIComponent(sm[1]) }catch(e){} }
    var dm=/^#det=(.+)$/.exec(location.hash);
    if(dm){ try{ var dn=decodeURIComponent(dm[1]), dp=selOf(dn); if(dp){ STATE.sel=dp; STATE.view="detail"; STATE.prev="home" } }catch(e){} }
    var pid=/^#p=([a-z0-9]+)/.exec(location.hash); if(pid){ try{ location.replace("/p/"+pid[1]+"/"); return }catch(e){} }
    var pm=/^#\/?(register|app|advertise|about|privacy|terms|support|contact)$/.exec(location.hash);
    if(pm){ STATE.view="page"; STATE.page=pm[1] }
    if(/[?&]signin=1/.test(location.search)){STATE.view="acc"; STATE.acc.step=1; STATE.acc.role="visitor"}
    if(/acc/.test(location.hash)){STATE.view="acc"; if(/acc-doc/.test(location.hash)){STATE.acc.role="doctor";STATE.acc.step=1} else if(/acc-vis/.test(location.hash)){STATE.acc.role="visitor";STATE.acc.step=1}}
    render();
    try{ window.data=DATA; window.rows=DATA; window.areaOf=function(r){return (r||{})["المنطقة"]||""};
      window.lid=function(r){ var n=nrm((r||{})["الاسم"]); return IDS[n]||nrm((r||{})["معرف"])||n };
    }catch(e){}
  });
}
function routeHash(){
  var h=location.hash||"";
  var pm=/^#\/?(register|app|advertise|about|privacy|terms|support|contact)$/.exec(h);
  if(pm){ STATE.view="page"; STATE.page=pm[1]; render(); window.scrollTo(0,0); return }
  if(/results/.test(h)){ STATE.view="results"; render(); window.scrollTo(0,0); return }
  if(h==="#cats"){ STATE.view="cats"; render(); window.scrollTo(0,0); return }
  if(h==="#top"){ var t=document.getElementById(h.slice(1)); if(t)t.scrollIntoView({behavior:"smooth",block:"start"}); return }
}
window.addEventListener("hashchange",routeHash);
boot();
})();
