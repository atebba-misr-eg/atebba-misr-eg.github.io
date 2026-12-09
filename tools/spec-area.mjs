// يبني صفحات «تخصص × مركز» الثابتة تحت /s/<spec>/<area>.html
// الاستخدام: node tools/spec-area.mjs [--write] [--all] [area1 area2 ...]
//   من غير --write بيطبع الخطة بس (dry run).
//   --all يبني لكل المراكز، وإلا يبني لدفعة cfg.batch.
import fs from "fs";
import path from "path";
import { parseCSV } from "./csvlib.mjs";

const ROOT = process.cwd();
const ICONJ = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/icons.json"), "utf8"));
function iconSvg(name) {
  let id = "stethoscope";
  for (const [k, re] of ICONJ.rules) { try { if (new RegExp(re).test(name || "")) { id = k; break; } } catch (e) {} }
  const body = ICONJ.icons[id] || ICONJ.icons.stethoscope || "";
  return `<svg viewBox="0 0 24 24" style="${ICONJ.style}" aria-hidden="true">${body}</svg>`;
}
const SITE = "https://atebba-misr-eg.github.io";
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/spec-families.json"), "utf8"));
const args = process.argv.slice(2);
const WRITE = args.includes("--write");
const ALL = args.includes("--all");
const areasArg = args.filter(a => !a.startsWith("--"));

const rows = parseCSV(fs.readFileSync(path.join(ROOT, "data.csv"), "utf8"));
const nrm = s => (s || "").replace(/\s+/g, " ").trim();

// ---------- أسماء المناطق: اسم موحّد + بدائل ----------
const aliasToCanon = new Map();
for (const [canon, a] of Object.entries(cfg.areas)) {
  aliasToCanon.set(nrm(canon), canon);
  for (const al of (a.aliases || [])) aliasToCanon.set(nrm(al), canon);
}
const canonArea = v => aliasToCanon.get(nrm(v)) || null;
// صفحات قديمة ثابتة بنعيد توليدها في نفس مسارها بدل ما نعمل نسخة مكررة تحت /s/
const LEGACY = cfg.legacyPages || {};

// ---------- نفس منطق app.js بالحرف: gk / catOf / lid ----------
const CATRX = [["مخ وأعصاب", /مخ|أعصاب|اعصاب/], ["عظام", /عظام|علاج طبيعي/], ["أطفال", /أطفال|اطفال/], ["نساء وتوليد", /نساء|توليد/], ["قلب", /قلب/], ["صدر", /صدر/], ["باطنة", /باطنة/], ["مسالك بولية", /مسالك|بولية/], ["عيون", /عيون|رمد/], ["جراحة تجميل", /جراحة التجميل|حروق|جراحة اليد/], ["جراحة عامة", /جراحة/], ["جلدية", /جلد/], ["تغذية", /تغذية/], ["أسنان", /أسنان|اسنان/]];
function catOf(d) {
  const t = d["النوع"], sp = d["التخصص"] || "";
  if (/قلب/.test(sp)) return "قلب";
  if (t == "معمل تحاليل") return "معامل التحاليل";
  if (t == "مركز أشعة") return "مراكز الأشعة";
  if (t == "صيدلية") return "الصيدليات";
  if (t == "مستشفى") return "المستشفيات";
  if (t == "مركز طبي") return "المراكز الطبية";
  const m = CATRX.find(c => c[1].test(sp));
  return m ? m[0] : (sp || "تخصصات أخرى");
}
const gk = d => nrm(d["الاسم"]) + "|" + catOf(d);
function lid(d) {
  if (d["معرف"]) return d["معرف"];
  let h = 5381; const s = gk(d);
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
const esc = s => (s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ---------- عائلات التخصص ----------
const FAM = cfg.families;
const memberToFamily = new Map();
for (const [key, f] of Object.entries(FAM)) for (const m of f.members) memberToFamily.set(nrm(m), key);
const famOfRow = d => memberToFamily.get(nrm(d["التخصص"] || d["النوع"])) || null;

// ---------- الصفحات الموجودة بالفعل (المخطط القديم) ----------
function pageTopicArea(h) {
  const m = h.match(/^(دكتور|مركز طبي|معمل|صيدلية)\s*(.*?)\s*في\s*(.+?)(?:،|$)/);
  if (!m) return null;
  const [, pref, topicRaw, area] = m;
  let topic = nrm(topicRaw);
  if (!topic) topic = pref === "صيدلية" ? "صيدلية" : pref;
  if (pref === "معمل") topic = "تحاليل طبية";
  return { fam: memberToFamily.get(topic) || null, area: nrm(area), topic };
}
const existing = new Map(); // "fam|area" -> {url,file,title}
for (const f of fs.readdirSync(ROOT)) {
  if (!f.endsWith(".html")) continue;
  if (["index.html", "specialties.html"].includes(f)) continue;
  const s = fs.readFileSync(path.join(ROOT, f), "utf8");
  const h1 = (s.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1];
  if (!h1) continue;
  const pa = pageTopicArea(h1.replace(/<[^>]+>/g, "").trim());
  if (!pa || !pa.fam) continue;
  const key = pa.fam + "|" + (canonArea(pa.area) || pa.area);
  if (!existing.has(key)) existing.set(key, { url: `${SITE}/${f}`, file: f, title: h1.replace(/<[^>]+>/g, "").trim() });
}

// ---------- تجميع التركيبات ----------
const areas = (areasArg.length ? areasArg : (ALL ? Object.keys(cfg.areas) : cfg.batch)).map(x => canonArea(x) || x);
const combos = new Map(); // "fam|area" -> rows[]
for (const d of rows) {
  const area = canonArea(d["المنطقة"]);
  if (!area || !areas.includes(area)) continue;
  const fam = famOfRow(d);
  if (!fam) continue;
  const key = fam + "|" + area;
  if (!combos.has(key)) combos.set(key, []);
  combos.get(key).push(d);
}

// فهرس كامل للينكات الداخلية (الموجود + الجديد)
const index = new Map(); // key -> {url,title,n}
for (const [key, v] of existing) index.set(key, { url: v.url, title: v.title, n: null });
const plan = [];
for (const [key, list] of combos) {
  const [fam, area] = key.split("|");
  if (list.length < cfg.min_listings && !LEGACY[key]) continue;
  if (existing.has(key) && !LEGACY[key]) continue; // عندها صفحة قديمة بالفعل — منعملش نسخة مكررة
  const f = FAM[fam], a = cfg.areas[area];
  if (!a) continue;
  const rel = LEGACY[key] || `s/${f.slug}/${a.slug}.html`;
  const url = `${SITE}/${rel}`;
  plan.push({ key, fam, area, list, f, a, url, rel, legacy: !!LEGACY[key] });
  index.set(key, { url, title: `${f.label} في ${area}`, n: list.length });
}

// ---------- قوالب النصوص (بتتغيّر عشان مفيش تكرار حرفي) ----------
const INTRO = [
  (c, names) => `لو بتدوّر على <b>${esc(c.f.label)}</b> في <b>${esc(c.area)}</b>، دي ${c.n} ${esc(c.f.unit)} مسجّلين في دليل ميعادك بعناوينهم وطريقة الوصول ليهم. أرقام التليفون بتظهر من زرار «اتصال» على كل كارت، والمواعيد اللي صاحب المكان كتبها بتلاقيها في الملاحظات.`,
  (c, names) => `في <b>${esc(c.area)}</b> فيه ${c.n} ${esc(c.f.unit)} متسجّلين تحت تخصص <b>${esc(c.f.label)}</b>. الصفحة دي بتجمعهم في مكان واحد — منها ${esc(names)} — عشان تقارن العنوان والمواعيد قبل ما تتحرك.`,
  (c, names) => `${c.n} ${esc(c.f.unit)} في <b>${esc(c.area)}</b> جوه دليل ميعادك تحت <b>${esc(c.f.label)}</b>. لو محتاج تحجز أو تسأل، دوس «اتصال» على الكارت اللي يناسبك، ولو العنوان مش واضح فيه زرار «الموقع» بيفتح الخريطة.`,
  (c, names) => `دليل <b>${esc(c.f.label)}</b> في <b>${esc(c.area)}</b> على ميعادك فيه ${c.n} ${esc(c.f.unit)}. البيانات بتتحدّث من أصحابها، فالأفضل تتأكد من المواعيد بالتليفون قبل ما تروح — ومنها ${esc(names)}.`
];
const FAQ1 = [
  c => [`كام ${c.f.label} في ${c.area}؟`, `على ميعادك مسجّلين ${c.n} ${c.f.unit} في ${c.area} دلوقتي، وكل واحد ليه كارت فيه العنوان والملاحظات.`],
  c => [`فيه كام ${c.f.label} في ${c.area}؟`, `${c.n} ${c.f.unit} — العدد ده بيتحدّث كل ما يتضاف مكان جديد للدليل.`]
];
const FAQ2 = [
  c => [`إزاي أتصل بـ${c.f.label} في ${c.area}؟`, `افتح الكارت ودوس زرار «اتصال»؛ الرقم بيتفتح على تليفونك على طول. لو مكتوب «الرقم هيضاف قريبًا» يبقى المكان لسه من غير رقم مسجّل.`],
  c => [`إزاي أوصل لعنوان ${c.f.label} في ${c.area}؟`, `كل كارت فيه العنوان مكتوب تحت الاسم، ولو المكان مسجّل إحداثياته هتلاقي زرار «الموقع» بيفتحه على خرائط جوجل.`]
];
const FAQ3 = [
  (c, others) => [`${c.f.label} موجود في مراكز تانية؟`, others.length ? `أيوه، فيه ${c.f.label} في ${others.join("، ")} — اللينكات تحت في «نفس التخصص في مراكز تانية».` : `التخصص ده متسجّل في ${c.area} بس حاليًا على ميعادك.`],
  (c, others) => [`فيه تخصصات تانية في ${c.area}؟`, `أيوه، ${c.area} فيها تخصصات كتير غير ${c.f.label} — شوف قسم «تخصصات تانية في ${c.area}» تحت.`]
];

// ---------- بناء الصفحة ----------
const baseStyle = (fs.readFileSync(path.join(ROOT, "lab-husseiniya.html"), "utf8").match(/<style>[\s\S]*?<\/style>/) || [""])[0];
if (!baseStyle) throw new Error("مش لاقي ستايل الصفحات الداخلية في lab-husseiniya.html");
const extraCSS = `<style>
.av svg{width:28px;height:28px;display:block}.av.big svg{width:32px;height:32px}
.crumb{font-size:13px;color:#5f7471;margin:0 0 10px;padding:8px 12px;line-height:1.9;background:#fff;border:1px solid #e1ebe9;border-radius:14px;box-shadow:0 2px 10px #0f2f2c0f}
.crumb a{color:#0b5f58;text-decoration:none;font-weight:700}
.intro{background:#fff;border:1px solid #e1ebe9;border-radius:18px;padding:14px 16px;margin:0 0 12px;font-size:14.5px;color:#2c4642}
.intro b{color:#0b5f58}
.cnt{display:inline-block;background:#e6f4f1;color:#0b5f58;border-radius:999px;padding:2px 12px;font-size:13px;font-weight:800;margin:0 0 12px}
.note{margin:4px 0 0;color:#8a6a2f;font-size:13px}
.faq{background:#fff;border:1px solid #e1ebe9;border-radius:18px;padding:4px 16px;margin:14px 0}
.faq details{padding:10px 0;border-bottom:1px solid #eef4f3}
.faq details:last-child{border-bottom:0}
.faq summary{font-weight:800;color:#0b5f58;cursor:pointer;font-size:15px}
.faq p{margin:8px 0 0;color:#5f7471;font-size:14px}
.btn.off{background:#eef2f1;color:#8aa09d;pointer-events:none}
h3.sect{font-size:15px;margin:20px 0 8px;color:#0b5f58}
</style>`;

function pick(arr, seed) { return arr[seed % arr.length]; }
function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }

function renderPage(c) {
  const { fam, area, f, a, list } = c;
  const n = list.length;
  c.n = n;
  const seed = hash(c.key);
  const tierRank = v => { const s = String(v || "").trim().toLowerCase(); if (s === "نعم" || s === "ذهبي" || s === "gold") return 0; if (s === "أحمر" || s === "احمر" || s === "red") return 1; return 2; };
  const sorted = [...list].sort((x, y) => {
    const vx = (x["محقق"] === "نعم" ? 0 : 1) - (y["محقق"] === "نعم" ? 0 : 1);
    if (vx) return vx;
    const mx = tierRank(x["مميز"]) - tierRank(y["مميز"]);
    if (mx) return mx;
    return nrm(x["الاسم"]).localeCompare(nrm(y["الاسم"]), "ar");
  });
  const names = sorted.slice(0, 2).map(d => nrm(d["الاسم"])).join("، ");
  const gov = a.governorate || nrm(sorted[0]["المحافظة"]) || "";
  const h1 = `${f.label} في ${area}${gov ? "، " + gov : ""}`;
  const title = `${f.label} في ${area} | ميعادك`;
  const namesForDesc = sorted.slice(0, 3).map(d => nrm(d["الاسم"])).join("، ");
  const desc = `${f.label} في ${area}${gov ? "، " + gov : ""}: ${n} ${f.unit} — ${namesForDesc}. العناوين وأرقام التليفون والمواعيد على ميعادك.`.slice(0, 300);

  const withPhone = sorted.filter(d => d["فيه رقم"] === "نعم").length;
  const cards = sorted.map(d => {
    const name = nrm(d["الاسم"]);
    const spec = nrm(d["التخصص"] || d["النوع"]);
    const areaName = nrm(d["المنطقة"]); let street = nrm(d["العنوان"]); if (street.startsWith(areaName)) street = street.slice(areaName.length).replace(/^\s*[-–،]\s*/, ""); const addr = [areaName, street].filter(Boolean).join(" - ");
    const notes = nrm(d["ملاحظات"]);
    const map = /^https?:\/\//i.test(nrm(d["رابط الموقع"])) ? nrm(d["رابط الموقع"]) : "";
    const hasPhone = d["فيه رقم"] === "نعم";
    const call = hasPhone
      ? `<a class="btn" data-pid="${esc(lid(d))}" href="#">📞 اتصال</a>`
      : `<span class="btn off" aria-disabled="true">📞 الرقم هيضاف قريبًا</span>`;
    const mapBtn = map ? `<a class="btn alt" href="${esc(map)}" target="_blank" rel="noopener">🗺️ الموقع</a>` : "";
    const notesLine = notes ? `<p class="note">📝 ${esc(notes.slice(0, 140))}${notes.length > 140 ? "…" : ""}</p>` : "";
    return `<div class="card"><i class="av">${iconSvg(spec)}</i><h2><a href="/p/${esc(lid(d))}/" style="color:inherit;text-decoration:none">${esc(name)}</a></h2><span class="chip">${esc(spec)}</span><p>📍 ${esc(addr)}</p>${notesLine}<div class="acts">${call}${mapBtn}</div></div>`;
  }).join("\n");

  // لينكات داخلية
  const sameFamOtherAreas = [...index.entries()]
    .filter(([k, v]) => k.startsWith(fam + "|") && !k.endsWith("|" + area))
    .map(([k, v]) => ({ area: k.split("|")[1], ...v }));
  const otherFamsSameArea = [...index.entries()]
    .filter(([k, v]) => k.endsWith("|" + area) && !k.startsWith(fam + "|"))
    .map(([k, v]) => ({ fam: FAM[k.split("|")[0]]?.label || k.split("|")[0], ...v }));
  const pills = arr => arr.map(x => `<a href="${x.url}">${esc(x.title)}</a>`).join("");
  const otherAreaNames = sameFamOtherAreas.map(x => x.area);

  const faqs = [
    pick(FAQ1, seed)(c),
    pick(FAQ2, seed + 1)(c),
    pick(FAQ3, seed + 2)(c, otherAreaNames)
  ];

  const ld = [
    {
      "@context": "https://schema.org", "@type": "ItemList",
      name: title,
      numberOfItems: n,
      itemListElement: sorted.map((d, i) => ({
        "@type": "ListItem", position: i + 1,
        item: {
          "@type": f.schema === "Physician" || f.schema === "Dentist" ? f.schema : f.schema,
          name: nrm(d["الاسم"]),
          medicalSpecialty: nrm(d["التخصص"]) || undefined,
          address: {
            "@type": "PostalAddress",
            addressLocality: area,
            addressRegion: gov || undefined,
            addressCountry: "EG",
            streetAddress: nrm(d["العنوان"]) || undefined
          }
        }
      }))
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ميعادك", item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: "التخصصات والمناطق", item: SITE + "/specialties.html" },
        { "@type": "ListItem", position: 3, name: area, item: SITE + "/specialties.html" },
        { "@type": "ListItem", position: 4, name: f.label, item: c.url }
      ]
    },
    {
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: faqs.map(([q, a2]) => ({
        "@type": "Question", name: q,
        acceptedAnswer: { "@type": "Answer", text: a2 }
      }))
    }
  ];

  const html = `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${withPhone ? "index,follow" : "noindex,follow"}">
<link rel="canonical" href="${c.url}">
<meta property="og:type" content="website"><meta property="og:locale" content="ar_EG"><meta property="og:site_name" content="ميعادك">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${c.url}">
<meta name="theme-color" content="#0f766e">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${baseStyle}${extraCSS}</head><body>
<header><a class="brand" href="${SITE}/"><span class="logo"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h5l2.5-6 4 12 2.5-6H22"/></svg></span>ميعادك</a><h1>${esc(h1)}</h1><p>${n} ${esc(f.unit)} في دليل ميعادك</p></header>
<main>
<nav class="crumb" aria-label="مسار التصفح"><a href="${SITE}/">ميعادك</a> › <a href="${SITE}/specialties.html">التخصصات والمناطق</a> › <a href="${SITE}/specialties.html">${esc(area)}</a> › <span>${esc(f.label)}</span></nav>
<div class="intro">${pick(INTRO, seed)(c, names)}</div>
<span class="cnt">${n} نتيجة</span>
${cards}
<a class="cta" href="${SITE}/">افتح ميعادك وشوف باقي الأماكن</a>
<h3 class="sect">أسئلة شائعة</h3>
<div class="faq">${faqs.map(([q, a2]) => `<details><summary>${esc(q)}</summary><p>${esc(a2)}</p></details>`).join("")}</div>
${sameFamOtherAreas.length ? `<h3 class="sect">نفس التخصص في مراكز تانية</h3><div class="pills">${pills(sameFamOtherAreas)}</div>` : ""}
${otherFamsSameArea.length ? `<h3 class="sect">تخصصات تانية في ${esc(area)}</h3><div class="pills">${pills(otherFamsSameArea)}</div>` : ""}
<h3 class="sect">كل التخصصات والمناطق</h3><div class="pills"><a href="${SITE}/specialties.html">كل صفحات ميعادك</a><a href="${SITE}/">الصفحة الرئيسية</a></div>
</main>
<footer><b style="color:#fff">ميعادك</b> | دليل أطباء مصر<br>البيانات بتتحدث من أصحابها وممكن تكون قديمة، اتأكد قبل ما تروح.<br><a href="${SITE}/#/terms">الشروط والأحكام</a><a href="${SITE}/#/privacy">الخصوصية</a><a href="${SITE}/">الرئيسية</a><div class="socrow" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;max-width:360px;margin:10px auto 6px"><a href="https://www.instagram.com/miadakeg/" target="_blank" rel="noopener" aria-label="انستجرام" title="انستجرام" style="display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:8px 2px;min-height:40px;border-radius:10px;font-weight:bold;font-size:11px;text-decoration:none;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.18);background:radial-gradient(circle at 30% 107%,#fdf497 0%,#fdf497 5%,#fd5949 45%,#d6249f 60%,#285AEB 90%);color:#fff"><svg width="17" height="17" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 4.2c2.5 0 2.8 0 3.8.1.9 0 1.4.2 1.7.3.4.2.7.4.9.6.3.3.5.5.6.9.2.3.3.8.4 1.7 0 1 .1 1.3.1 3.8s0 2.8-.1 3.8c0 .9-.2 1.4-.3 1.7-.2.4-.4.7-.6.9-.3.3-.5.5-.9.6-.3.2-.8.3-1.7.4-1 0-1.3.1-3.8.1s-2.8 0-3.8-.1c-.9 0-1.4-.2-1.7-.3-.4-.2-.7-.4-.9-.6-.3-.3-.5-.5-.6-.9-.2-.3-.3-.8-.4-1.7 0-1-.1-1.3-.1-3.8s0-2.8.1-3.8c0-.9.2-1.4.3-1.7.2-.4.4-.7.6-.9.3-.3.5-.5.9-.6.3-.2.8-.3 1.7-.4 1 0 1.3-.1 3.8-.1m0-1.6c-2.5 0-2.9 0-3.9.1-1 0-1.7.2-2.3.4-.6.3-1.1.6-1.6 1.1-.5.5-.8 1-1.1 1.6-.2.6-.4 1.3-.4 2.3-.1 1-.1 1.4-.1 3.9s0 2.9.1 3.9c0 1 .2 1.7.4 2.3.3.6.6 1.1 1.1 1.6.5.5 1 .8 1.6 1.1.6.2 1.3.4 2.3.4 1 .1 1.4.1 3.9.1s2.9 0 3.9-.1c1 0 1.7-.2 2.3-.4.6-.3 1.1-.6 1.6-1.1.5-.5.8-1 1.1-1.6.2-.6.4-1.3.4-2.3.1-1 .1-1.4.1-3.9s0-2.9-.1-3.9c0-1-.2-1.7-.4-2.3-.3-.6-.6-1.1-1.1-1.6-.5-.5-1-.8-1.6-1.1-.6-.2-1.3-.4-2.3-.4-1-.1-1.4-.1-3.9-.1m0 4.4a5 5 0 1 0 0 10 5 5 0 0 0 0-10m0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4m5.2-9.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4"/></svg>انستجرام</a><a href="https://www.facebook.com/share/19rGqZN1kr/?mibextid=wwXIfr" target="_blank" rel="noopener" aria-label="فيسبوك" title="فيسبوك" style="display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:8px 2px;min-height:40px;border-radius:10px;font-weight:bold;font-size:11px;text-decoration:none;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.18);background:#1877F2;color:#fff"><svg width="17" height="17" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M13.5 21v-7.2h2.6l.4-3h-3V9c0-.9.3-1.5 1.5-1.5h1.6V4.8c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2v2.1H7.5v3h2.7V21h3.3z"/></svg>فيسبوك</a><a href="https://www.youtube.com/@miadakeg" target="_blank" rel="noopener" aria-label="يوتيوب" title="يوتيوب" style="display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:8px 2px;min-height:40px;border-radius:10px;font-weight:bold;font-size:11px;text-decoration:none;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.18);background:#FF0000;color:#fff"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M21.6 7.2c-.2-.9-.9-1.6-1.8-1.8C18 5 12 5 12 5s-6 0-7.8.4c-.9.2-1.6.9-1.8 1.8C2 9 2 12 2 12s0 3 .4 4.8c.2.9.9 1.6 1.8 1.8C6 19 12 19 12 19s6 0 7.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.8.4-4.8.4-4.8s0-3-.4-4.8z"/><path fill="#FF0000" d="M10 15V9l5.2 3L10 15z"/></svg>يوتيوب</a><a href="https://www.tiktok.com/@miadakeg" target="_blank" rel="noopener" aria-label="تيك توك" title="تيك توك" style="display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:8px 2px;min-height:40px;border-radius:10px;font-weight:bold;font-size:11px;text-decoration:none;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.18);background:#010101;color:#fff"><svg width="17" height="17" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M16.6 5.8c.9.7 1.9 1.1 3.1 1.2v2.7c-1.2 0-2.3-.4-3.2-1v6.1c0 3-2.4 5.4-5.4 5.4S5.7 17.8 5.7 14.8s2.4-5.4 5.4-5.4c.3 0 .6 0 .9.1v2.8c-.3-.1-.6-.2-.9-.2-1.5 0-2.7 1.2-2.7 2.7s1.2 2.7 2.7 2.7 2.7-1.2 2.7-2.7V3h2.8c0 1 .2 1.9.7 2.8z"/></svg>تيك توك</a></div><br><span style="font-size:12px">جميع الحقوق محفوظة © 2026 M&amp;Y Group</span></footer>
<script src="${SITE}/ph.js?v=1"></script><script src="${SITE}/home.js?v=1"></script>
</body></html>`;
  return { html, n, h1, title, withPhone };
}

// ---------- تنفيذ ----------
if (!plan.length) { console.log("مفيش صفحات جديدة — كل التركيبات عندها صفحات."); process.exit(0); }
const made = [];
for (const c of plan) {
  const r = renderPage(c);
  made.push({ ...c, ...r });
}
if (!WRITE) {
  console.log(`dry run: ${made.length} صفحة`);
  for (const m of made) console.log(`  ${m.rel}  (${m.n}) ${m.h1}`);
  process.exit(0);
}
for (const m of made) {
  const out = path.join(ROOT, m.rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, m.html);
}
console.log(`اتكتب ${made.length} صفحة:`);
for (const m of made) console.log(`  ${m.url}  (${m.n})`);

// ---------- sitemap ----------
const smPath = path.join(ROOT, "sitemap.xml");
let sm = fs.readFileSync(smPath, "utf8");
const blocks = [...sm.matchAll(/<url>[\s\S]*?<\/url>/g)].map(x => x[0]);
const kept = blocks.filter(b => !/<loc>[^<]*\/s\//.test(b));
const today = new Date().toISOString().slice(0, 10);
const indexable = made.filter(m => m.withPhone > 0 && !m.legacy);
const added = indexable.map(m => `  <url><loc>${m.url}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>`);
const rebuilt = sm.replace(/<url>[\s\S]*<\/url>/, kept.join("\n")).replace("</urlset>", added.join("\n") + "\n</urlset>");
fs.writeFileSync(smPath, rebuilt);
console.log(`sitemap: ${kept.length} رابط قديم + ${added.length} جديد (${made.length - added.length} صفحة noindex مش في الخريطة)`);
