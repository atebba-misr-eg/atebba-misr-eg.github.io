// يبني الملف العلنى (data.csv) من الملف الداخلى (data-internal.csv).
// الملف العلنى فيه بس اللى الزائر شايفه؛ أى عمود داخلى (الباقة، الاشتراك، الموافقة، الملاحظات الخام) مبيطلعش.
import fs from "fs";
import {parseCSV, toCSV} from "./csvlib.mjs";

// نفس دالة الموقع بالحرف (لازم تفضل متطابقة مع app.js)
function addressOK(d){
 const n=s=>String(s||"").replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[^\p{L}\p{N} ]/gu," ").replace(/\s+/g," ").trim();
 const a=n(d["العنوان"]);if(!a)return false;
 const area=n(d["المنطقة"]).split(" ").filter(w=>w&&["مركز","مدينة","قرية"].indexOf(w)<0);
 const rest=a.split(" ").filter(w=>w&&["مركز","مدينة","قرية","شارع","بجوار","امام","فوق","تحت","من","في","علي","على","عند","ال"].indexOf(w)<0&&area.indexOf(w)<0);
 return rest.length>0||/\d{2,}/.test(a);
}

const SRC = process.argv[2] || "data-internal.csv";
if (!fs.existsSync(SRC)) { console.error("مفيش ملف داخلى: " + SRC); process.exit(1); }
const rows = parseCSV(fs.readFileSync(SRC, "utf8"));
if (!rows.length) { console.error("الملف الداخلى فاضي"); process.exit(1); }

const today = new Date().toISOString().slice(0, 10);
function tier(d) {
  const v = String(d["مميز"] || "").trim().toLowerCase();
  if (v === "أحمر" || v === "احمر" || v === "red") return "أحمر";
  if (v === "نعم" || v === "ذهبي" || v === "gold") return "ذهبي";
  if (String(d["الباقة"] || "").trim().toLowerCase() !== "vip") return "";
  const e = String(d["اشتراك_الى"] || "").trim().slice(0, 10);
  return e ? (e >= today ? "ذهبي" : "") : "ذهبي";
}
// أى أرقام تليفونات مكتوبة جوّه نص عام بتتشال
function scrub(t) {
  return String(t || "")
    .replace(/رقم\s*(الطوارئ|التليفون|الهاتف)?\s*[:：]?\s*[0-9+][0-9\s+]{6,}/g, "")
    .replace(/(?:\+?20)?01[0125][0-9]{8}/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,،])/g, "$1")
    .trim();
}
const COLS = ["الاسم","النوع","التخصص","المنطقة","المحافظة","العنوان","العيادة","تاريخ التأكيد","نبذة","مواعيد العمل","الخدمات","صور","روابط","رابط الموقع","مميز","الباقة","محقق","فيه رقم","معرف"];

const out = [];
for (const d of rows) {
  const published = d["الاسم"] && (d["منشور"] || d["موافقة النشر"]) === "نعم";
  const legacy = d["منشور_سابق"] === "نعم";
  const complete = d["فيه رقم"] === "نعم" && addressOK(d);
  if (!(published && (legacy || complete))) continue;
  const rec = {};
  for (const c of COLS) rec[c] = c === "نبذة" ? scrub(d["ملاحظات"]) : (d[c] || "");
  rec["مميز"] = d["مميز"] || "";
  rec["الباقة"] = (tier(d) ? "vip" : "");
  rec["محقق"] = d["محقق"] || "";
  out.push(rec);
}
fs.writeFileSync("data.csv", toCSV(out, COLS));
console.log("الملف العلنى: " + out.length + " كارت | الأعمدة: " + COLS.length + " | أعمدة داخلية متشالة: " + (Object.keys(rows[0]).length - COLS.length));
