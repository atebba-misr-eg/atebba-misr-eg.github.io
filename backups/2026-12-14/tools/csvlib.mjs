// مكتبة CSV + حساب معرّف الكارت (lid) — مشتركة بين سكربتات tools
export function parseCSV(t){
  t=t.replace(/^\uFEFF/,"");
  const rows=[];let row=[],cur="",q=false;
  for(let i=0;i<t.length;i++){
    const c=t[i];
    if(q){ if(c==='"'){ if(t[i+1]==='"'){cur+='"';i++} else q=false } else cur+=c }
    else if(c==='"') q=true;
    else if(c===","){row.push(cur);cur=""}
    else if(c==="\n"){row.push(cur);cur="";if(row.length>1||row[0]!=="")rows.push(row);row=[]}
    else if(c!=="\r") cur+=c;
  }
  if(cur!==""||row.length){row.push(cur);rows.push(row)}
  const head=rows.shift().map(h=>h.trim());
  return rows.map(r=>{const o={};head.forEach((h,i)=>o[h]=(r[i]??"").trim());return o});
}
export function toCSV(rows,cols){
  const esc=v=>{v=String(v??"");return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  return "\uFEFF"+[cols.join(","),...rows.map(r=>cols.map(c=>esc(r[c])).join(","))].join("\n")+"\n";
}
const CATRX=[["مخ وأعصاب",/مخ|أعصاب|اعصاب/],["عظام",/عظام|علاج طبيعي/],["أطفال",/أطفال|اطفال/],["نساء وتوليد",/نساء|توليد/],["قلب",/قلب/],["صدر",/صدر/],["باطنة",/باطنة/],["مسالك بولية",/مسالك|بولية/],["عيون",/عيون|رمد/],["جراحة تجميل",/جراحة التجميل|حروق|جراحة اليد/],["جراحة عامة",/جراحة/],["جلدية",/جلد/],["تغذية",/تغذية/],["أسنان",/أسنان|اسنان/]];
export function catOf(d){
  const t=d["النوع"],sp=d["التخصص"]||"";
  if(/قلب/.test(sp))return "قلب";
  if(t=="معمل تحاليل")return "معامل التحاليل";if(t=="مركز أشعة")return "مراكز الأشعة";if(t=="صيدلية")return "الصيدليات";if(t=="مستشفى")return "المستشفيات";if(t=="مركز طبي")return "المراكز الطبية";
  const m=CATRX.find(c=>c[1].test(sp));return m?m[0]:(sp||"تخصصات أخرى");
}
export function lid(d){
  const n=(d["الاسم"]||"")+"|"+catOf(d);
  let h=5381;for(let i=0;i<n.length;i++)h=((h*33)^n.charCodeAt(i))>>>0;
  return h.toString(36);
}
// العنوان كفاية لما يبقى فيه تفصيل بعد اسم المركز/المدينة/القرية
export function addressOK(d){
  const norm=s=>String(s||"").replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[^\p{L}\p{N} ]/gu," ").replace(/\s+/g," ").trim();
  const a=norm(d["العنوان"]);
  if(!a)return false;
  const area=norm(d["المنطقة"]);
  const words=a.split(" ").filter(w=>!["مركز","مدينه","مدينة","قريه","قرية","حي","شارع","بجوار","امام","أمام","فوق","تحت","ال","من","في","علي","على","عند"].includes(w));
  // بعد شيل اسم المنطقة، لازم يفضل كلمتين على الأقل (أو رقم عقار)
  const rest=words.filter(w=>!area.includes(w)&&!w.includes(area));
  if(/\d/.test(a))return rest.length>=1||/\d{2,}/.test(a);
  return rest.length>=2;
}
