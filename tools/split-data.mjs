// يفصل صفوف الدليل: الكروت المكتملة -> data.csv، والناقصة -> pending.csv (مش منشورة)
// الاستخدام: node tools/split-data.mjs <staging.csv>   (الافتراضي staging.csv)
import fs from "fs";
import path from "path";
import { parseCSV, toCSV, addressOK } from "./csvlib.mjs";

const src = process.argv[2] || "staging.csv";
if (!fs.existsSync(src)) { console.error("مفيش ملف: " + src); process.exit(1); }
const rows = parseCSV(fs.readFileSync(src, "utf8"));
if (!rows.length) { console.error("الملف فاضي"); process.exit(1); }

const pub = [], pend = [];
for (const d of rows) {
  const published = d["الاسم"] && (d["منشور"] || d["موافقة النشر"]) === "نعم";
  const legacy = d["منشور_سابق"] === "نعم";                 // كارت منشور قبل القاعدة: ميتلمسش
  const complete = d["فيه رقم"] === "نعم" && addressOK(d);   // القاعدة الجديدة
  if (published && (legacy || complete)) pub.push(d); else pend.push(d);
}
const cols = Object.keys(rows[0]);
fs.writeFileSync(path.join(path.dirname(src), "data.csv"), toCSV(pub, cols));
fs.writeFileSync(path.join(path.dirname(src), "pending.csv"), toCSV(pend, cols));
console.log("اتنشر: " + pub.length + " | راح pending.csv: " + pend.length);
for (const d of pend.slice(0, 20)) console.log("  - " + d["الاسم"] + " | رقم: " + (d["فيه رقم"] || "لا") + " | عنوان: " + (d["العنوان"] || "(فاضي)"));
