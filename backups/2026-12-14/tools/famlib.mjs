// مكتبة مشتركة: ربط كل صف في data.csv بعائلة تخصص + منطقة موحّدة + لينكات الصفحات
// بتتستخدم في tools/gen-area.mjs (صفحات /d/) و tools/gen-pages.mjs (لينكات داخلية في صفحات الكروت)
import fs from "fs";
import path from "path";

export const nrm = s => String(s || "").replace(/\s+/g, " ").trim();

export function loadCfg(root) {
  const cfg = JSON.parse(fs.readFileSync(path.join(root, "tools/spec-families.json"), "utf8"));
  const FAM = cfg.families;
  const AREAS = cfg.areas;
  const LEGACY = cfg.legacyPages || {};
  const SITE = "https://atebba-misr-eg.github.io";

  const memberToFamily = new Map();
  for (const [k, f] of Object.entries(FAM)) for (const m of f.members) memberToFamily.set(nrm(m), k);

  // أسماء تخصصات مكتوبة في data.csv مش موجودة حرفيًا في قايمة العائلات
  const EXTRA = {
    "جراحة مخ وأعصاب": "جراحة المخ والأعصاب والعمود الفقري",
    "جراحة تجميل": "جراحة التجميل والحروق وجراحة اليد",
    "تخسيس وتغذية": "تغذية علاجية",
    "علاج طبيعي وإصابات ملاعب": "علاج طبيعي وأمراض العظام",
    "فم وأسنان": "أسنان",
  };
  // لو التخصص مش معروف، بنعتمد على النوع
  const TYPE_FAM = { "معمل تحاليل": "معمل تحاليل", "صيدلية": "صيدلية", "مستشفى": "مستشفى" };

  const aliasToCanon = new Map();
  for (const [canon, a] of Object.entries(AREAS)) {
    aliasToCanon.set(nrm(canon), canon);
    for (const al of (a.aliases || [])) aliasToCanon.set(nrm(al), canon);
  }
  const canonArea = v => aliasToCanon.get(nrm(v)) || null;

  // بيرجع {key,label,slug} — key ثابت للعائلة أو "x:<تخصص>" لو التخصص مش تابع لعائلة
  function famOfRow(d) {
    const sp = nrm(d["التخصص"] || "");
    const type = nrm(d["النوع"] || "");
    let key = memberToFamily.get(sp) || memberToFamily.get(nrm(sp || type)) || EXTRA[sp] || TYPE_FAM[type] || null;
    if (key && FAM[key]) return { key, label: FAM[key].label, slug: FAM[key].slug, unit: FAM[key].unit || "أماكن" };
    const label = sp || type || "تخصصات أخرى";
    return { key: "x:" + label, label, slug: null, unit: "أماكن" };
  }

  const famAreaUrl = (famKey, areaCanon) => {
    const a = AREAS[areaCanon];
    if (!a || !famKey || !FAM[famKey]) return null;
    const rel = LEGACY[famKey + "|" + areaCanon] || `s/${FAM[famKey].slug}/${a.slug}.html`;
    return fs.existsSync(path.join(root, rel)) ? SITE + "/" + rel : null;
  };
  const areaPageUrl = areaCanon => {
    const a = AREAS[areaCanon];
    if (!a) return null;
    return fs.existsSync(path.join(root, "d", a.slug + ".html")) ? `${SITE}/d/${a.slug}.html` : null;
  };

  return { cfg, FAM, AREAS, LEGACY, SITE, canonArea, famOfRow, famAreaUrl, areaPageUrl };
}
