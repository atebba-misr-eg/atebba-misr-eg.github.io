// صفحات «دليل أطباء <المنطقة>» الثابتة تحت /d/<area-slug>.html
// الاستخدام: node tools/gen-area.mjs [--write] [area1 area2 ...]
//   من غير --write بيطبع الخطة بس (dry run).
//   أسماء المناطق والتخصصات بتتقري من tools/spec-families.json (نفس صفحات /s/).
import fs from "fs";
import path from "path";
import { parseCSV } from "./csvlib.mjs";
import { loadCfg, nrm } from "./famlib.mjs";
import { seoHead } from "./seo-head.mjs";
import { createRequire } from "module";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const { FAM, AREAS, SITE, canonArea, famOfRow, famAreaUrl } = loadCfg(ROOT);
const ICONJ = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/icons.json"), "utf8"));
const args = process.argv.slice(2);
const WRITE = args.includes("--write");
// --min N: المناطق اللى فيها أقل من N كارت منعملهاش صفحة (محتوى رقيق) — بتتخطى
const minIx = args.indexOf("--min");
const MIN = minIx >= 0 ? Number(args[minIx + 1]) || 0 : 0;
const areasArg = args.filter((a, i) => !a.startsWith("--") && !(minIx >= 0 && i === minIx + 1));

function iconSvg(name) {
  let id = "stethoscope";
  for (const [k, re] of ICONJ.rules) { try { if (new RegExp(re).test(name || "")) { id = k; break; } } catch (e) {} }
  const body = ICONJ.icons[id] || ICONJ.icons.stethoscope || "";
  return `<svg viewBox="0 0 24 24" style="${ICONJ.style}" aria-hidden="true">${body}</svg>`;
}
const esc = s => String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const rows = parseCSV(fs.readFileSync(path.join(ROOT, "data.csv"), "utf8"));

// ---------- نفس منطق app.js/spec-area.mjs بالحرف: catOf / gk / lid ----------
const CATRX = [["مخ وأعصاب", /مخ|أعصاب|اعصاب/], ["عظام", /عظام|علاج طبيعي/], ["أطفال", /أطفال|اطفال/], ["نساء وتوليد", /نساء|توليد/], ["قلب", /قلب/], ["صدر", /صدر/], ["باطنة", /باطنة/], ["مسالك بولية", /مسالك/], ["عيون", /عيون/], ["أنف وأذن", /أنف|انف|أذن|اذن/], ["جلدية", /جلد/], ["أسنان", /أسنان|اسنان/]];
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

// ---- معرّفات الكروت من الموقع نفسه: بنشغّل app.js فى jsdom وناخد lid/catOf بتوعه ----
const req = createRequire(import.meta.url);
let JSDOM, VirtualConsole;
try { ({ JSDOM, VirtualConsole } = req("jsdom")); } catch (e) { ({ JSDOM, VirtualConsole } = req("/tmp/toolsnpm/node_modules/jsdom")); }
const SITE_BASE = "https://atebba-misr-eg.github.io/";
async function siteIdMap() {
  try {
    const html = fs.readFileSync(path.join(ROOT, "tools/gen-source.html"), "utf8");
    const get = u => fs.readFileSync(path.join(ROOT, String(u).split("?")[0]), "utf8");
    const srcs = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m => m[1]).filter(s => !/^https?:/.test(s));
    const clean = html.replace(/<script[^>]*src="[^"]*"[^>]*>\s*<\/script>/g, "");
    const vc = new VirtualConsole(); vc.on("jsdomError", () => {});
    const dom = new JSDOM(clean, { url: SITE_BASE, runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc });
    const w = dom.window;
    w.fetch = async u => { const url = new URL(String(u), SITE_BASE); if (url.origin !== new URL(SITE_BASE).origin) return { ok: false, status: 404, text: async () => "", json: async () => ({}) }; const t = await get(url.pathname); return { ok: true, status: 200, text: async () => t, json: async () => JSON.parse(t) }; };
    if (!w.matchMedia) w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    for (const s of srcs) { const el = w.document.createElement("script"); el.textContent = await get(s); w.document.body.appendChild(el); }
    w.document.dispatchEvent(new w.Event("DOMContentLoaded", { bubbles: true })); w.dispatchEvent(new w.Event("load"));
    await new Promise(r => setTimeout(r, 3500));
    w.__gk = d => gk(d);
    const pairs = JSON.parse(w.eval("JSON.stringify(data.map(r=>({k:__gk(r),id:lid(r)})))"));
    const m = new Map();
    for (const p of pairs) if (p && p.k && p.id) m.set(p.k, p.id);
    if (typeof w.close === "function") w.close();
    console.log("site ids:", m.size);
    return m;
  } catch (e) { console.error("siteIdMap فشل:", String(e.message || e).slice(0, 200)); return new Map(); }
}
const SITEIDS = await siteIdMap();
const ALIAS = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, "ids-alias.json"), "utf8")); } catch (e) { return {}; } })();
// لو الرابط طلع صفحة تحويل قديمة، نمشى للمعرّف الحقيقى
function pageCanon(id) {
  try {
    const t = fs.readFileSync(path.join(ROOT, "p", String(id), "index.html"), "utf8");
    const m = t.match(/rel="canonical" href="[^"]*\/p\/([^/"]+)\//);
    if (m && m[1] && m[1] !== id) return m[1];
  } catch (e) {}
  return id;
}
const PAGEIDS = new Set(fs.readdirSync(path.join(ROOT, "p")));
// معرّفات الفروع (data-pid) اللي ملهاش صفحة لوحدها -> معرّف صفحة الكارت
const BRANCH = (() => {
  const m = {};
  for (const id of PAGEIDS) {
    try {
      const t = fs.readFileSync(path.join(ROOT, "p", id, "index.html"), "utf8");
      const re = /data-pid="([^"]+)"/g; let x;
      while ((x = re.exec(t))) if (x[1] && x[1] !== id) m[x[1]] = id;
    } catch (e) {}
  }
  return m;
})();
const idOf = d => {
  let id = pageCanon(SITEIDS.get(gk(d)) || ALIAS[lid(d)] || lid(d));
  if (!PAGEIDS.has(id) && BRANCH[id]) id = BRANCH[id];
  if (!PAGEIDS.has(id)) { const alt = ALIAS[id] || BRANCH[ALIAS[id]]; if (alt && PAGEIDS.has(alt)) id = alt; }
  return id;
};

const CSS = `:root{--g:#0f766e;--g2:#0b3f3b;--mut:#5b7773;--bg:#f3f7f6}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:#14302c;font-family:Tahoma,Arial,sans-serif;line-height:1.7}
a{color:var(--g)}
.wrap{max-width:920px;margin:0 auto;padding:0 14px 40px}
header{background:linear-gradient(135deg,#0f766e,#0b3f3b);color:#fff;padding:18px 16px 22px;border-radius:0 0 26px 26px;text-align:center}
header .brand{display:inline-flex;align-items:center;gap:8px;color:#fff;text-decoration:none;font-weight:800;font-size:16px}
header .logo{width:34px;height:34px;border-radius:10px;background:#fff;display:inline-flex;align-items:center;justify-content:center}
header h1{margin:12px 0 6px;font-size:26px}
header p{margin:0;color:#cfe8e3;font-size:14px}
.top{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px}
.top a{background:#ffffff22;color:#fff;text-decoration:none;padding:6px 12px;border-radius:999px;font-size:13px;font-weight:700}
.crumb{font-size:12.5px;color:var(--mut);margin:14px 0 0}
.crumb a{text-decoration:none}
.intro{background:#fff;border-radius:18px;padding:14px 16px;margin:12px 0 14px;box-shadow:0 1px 4px #0000000d;font-size:14.5px;line-height:1.95}
.faq{background:#fff;border-radius:18px;padding:6px 16px 12px;margin:0 0 18px;box-shadow:0 1px 4px #0000000d}
.faq h2{font-size:16px;margin:12px 0 6px;color:#0b5f58}
.faq details{border-top:1px solid #e8f0ee;padding:9px 0}
.faq details:first-of-type{border-top:0}
.faq summary{font-weight:800;font-size:14px;cursor:pointer;color:#12302d}
.faq p{margin:7px 0 0;font-size:13.5px;line-height:1.9;color:#3b524f}
.grp{background:#fff;border-radius:18px;padding:14px 16px;margin:0 0 14px;box-shadow:0 1px 4px #0000000d}
.grp h2{margin:0 0 8px;font-size:17px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.grp h2 a{text-decoration:none}
.grp .av{width:26px;height:26px;border-radius:8px;background:#e8f4f2;display:inline-flex;align-items:center;justify-content:center}
.grp .av svg{width:16px;height:16px}
.cnt{font-size:12px;color:var(--g);background:#e8f4f2;border-radius:999px;padding:1px 9px;font-weight:700}
.more{font-size:12.5px;font-weight:700;text-decoration:none;background:#e8f4f2;border-radius:999px;padding:3px 10px}
ul.cards{list-style:none;margin:0;padding:0}
ul.cards li{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;padding:7px 0;border-bottom:1px dashed #eaf1ef}
ul.cards li:last-child{border-bottom:0}
ul.cards li a{font-weight:700;text-decoration:none;font-size:14.5px}
.chip{font-size:11.5px;color:var(--mut);background:#f3f7f6;border-radius:999px;padding:0 8px}
.area{font-size:12px;color:var(--mut)}
footer{margin-top:22px;padding:22px 18px 30px;background:var(--g2);color:#b6d3ce;border-radius:26px 26px 0 0;text-align:center;font-size:13px}
footer a{display:inline-block;margin:4px;padding:8px 14px;border-radius:10px;background:#ffffff1a;color:#fff;text-decoration:none;font-weight:700;font-size:13px}
@media(max-width:430px){header h1{font-size:21px}}`;

const TYPE_NAMES = { "دكتور": "دكتور", "مركز طبي": "مركز طبي", "مستشفى": "مستشفى", "معمل تحاليل": "معمل تحاليل", "مركز أشعة": "مركز أشعة", "صيدلية": "صيدلية" };
function typePhrase(list) {
  const c = {};
  for (const d of list) { const t = nrm(d["النوع"]) || "مكان"; c[t] = (c[t] || 0) + 1; }
  return Object.keys(TYPE_NAMES).filter(t => c[t]).map(t => `${c[t]} ${TYPE_NAMES[t]}`).join(" و");
}


// ---- فقرة فريدة + أسئلة شائعة من أرقام المدينة نفسها (مفيش أى كلام متخمّن) ----
function cityFacts(list, area, gov) {
  const cnt = t => list.filter(r => nrm(r["النوع"]) === t).length;
  const docs = cnt("دكتور"), pharm = cnt("صيدلية"), labs = cnt("معمل تحاليل"), hosps = cnt("مستشفى"), rads = cnt("مركز أشعة"), meds = cnt("مركز طبي");
  const specCount = new Map();
  list.filter(r => nrm(r["النوع"]) === "دكتور").forEach(r => { const sp = nrm(r["التخصص"]); if (sp) specCount.set(sp, (specCount.get(sp) || 0) + 1); });
  const top = [...specCount.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ar")).slice(0, 3);
  const withPhone = list.filter(r => nrm(r["فيه رقم"]) === "نعم").length;
  const areas = new Set(list.map(r => nrm(r["العنوان"])).filter(Boolean));
  const ar = n => String(n).replace(/[0-9]/g, d => "٠١٢٣٤٥٦٧٨٩"[+d]);
  const h = s => { let x = 0; for (const c of String(s)) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x; };
  const pick = (arr) => arr[h(area) % arr.length];
  const parts = [];
  parts.push(pick([
    `في ${area} على ميعادك ${ar(docs)} دكتور و${ar(list.length - docs)} صيدلية ومعمل ومركز، كلهم بعنوان ورقم تليفون.`,
    `${area} فيها ${ar(list.length)} مكان مسجّل على ميعادك، منهم ${ar(docs)} دكتور و${ar(list.length - docs)} بين صيدلية ومعمل ومستشفى ومركز.`,
    `الدليل بيجمع ${ar(list.length)} مكان في ${area}${gov ? " (" + gov + ")" : ""}، ${ar(docs)} منهم دكاترة.`
  ]));
  if (top.length) {
    parts.push(pick([
      `أكتر التخصصات اللي فيها دكاترة: ${top.map(t => `${t[0]} (${ar(t[1])})`).join(" · ")}.`,
      `التخصصات الأكبر عندنا في ${area}: ${top.map(t => `${t[0]} ${ar(t[1])} دكتور`).join("، ")}.`,
      `لو بتدوّر على تخصص معيّن، أكتر اللي موجودين: ${top.map(t => `${t[0]} (${ar(t[1])})`).join(" و")}.`
    ]));
  }
  const rest = [];
  if (pharm) rest.push(`${ar(pharm)} صيدلية`);
  if (labs) rest.push(`${ar(labs)} معمل تحاليل`);
  if (rads) rest.push(`${ar(rads)} مركز أشعة`);
  if (hosps) rest.push(`${ar(hosps)} مستشفى`);
  if (meds) rest.push(`${ar(meds)} مركز طبي`);
  if (rest.length) parts.push(pick([
    `وفيه كمان ${rest.join(" و")}.`,
    `غير الدكاترة، فيه ${rest.join("، ")}.`,
    `أما باقي الأماكن: ${rest.join(" و")}.`
  ]));
  const samples = list.slice(0, 40).map(r => nrm(r["الاسم"])).filter(Boolean);
  if (samples.length) {
    const a1 = samples[h(area) % samples.length];
    const a2 = samples[(h(area) + 7) % samples.length];
    if (a1 && a2 && a1 !== a2) parts.push(pick([
      `من الأماكن المسجّلة فيها: ${a1}، و${a2}.`,
      `وتلاقي كمان ${a1} و${a2} على نفس الدليل.`,
      `زي ${a1} و${a2} — كلهم على ميعادك بعنوانهم.`
    ]));
  }
  if (withPhone) parts.push(pick([
    `${ar(withPhone)} مكان منهم فيه رقم تليفون على الكارت، والباقي بنكمّل أرقامه.`,
    `الأرقام متسجلة لـ${ar(withPhone)} مكان، وتقدر تتصل من صفحة الكارت على طول.`
  ]));
  const faq = [];
  faq.push([`كام دكتور في ${area}؟`, `على ميعادك ${ar(docs)} دكتور في ${area}${top.length ? "، أكترهم في " + top[0][0] : ""}.`]);
  if (top.length) faq.push([`إيه أكتر التخصصات المتاحة في ${area}؟`, top.map(t => `${t[0]}: ${ar(t[1])} دكتور`).join("، ") + "."]);
  if (pharm || labs || rads || hosps) faq.push([`فيه صيدليات ومعامل ومستشفيات في ${area}؟`, `أيوه: ${[pharm ? ar(pharm) + " صيدلية" : "", labs ? ar(labs) + " معمل تحاليل" : "", rads ? ar(rads) + " مركز أشعة" : "", hosps ? ar(hosps) + " مستشفى" : ""].filter(Boolean).join("، ")}.`]);
  return { intro: parts.join(" "), faq: faq.slice(0, 3) };
}

function build(area) {
  const a = AREAS[area];
  const list = rows.filter(r => canonArea(r["المنطقة"]) === area);
  if (!a || !list.length) return null;
  const gov = a.governorate || nrm(list[0]["المحافظة"]) || "";

  const byFam = new Map();
  for (const d of list) {
    const f = famOfRow(d);
    if (!byFam.has(f.key)) byFam.set(f.key, { f, rows: [] });
    byFam.get(f.key).rows.push(d);
  }
  const groupsArr = [...byFam.values()].map(g => ({ ...g, n: g.rows.length }));
  const isDoc = g => /^دكتور/.test(g.f.label) ? 0 : 1;
  groupsArr.sort((x, y) => isDoc(x) - isDoc(y) || y.n - x.n || x.f.label.localeCompare(y.f.label, "ar"));
  const n = list.length, nf = groupsArr.length;
  const facts = cityFacts(list, area, gov);
  const thin = n < 30;

  const h1 = `دليل أطباء ${area}`;
  const title = `دليل أطباء ${area} | ميعادك`;
  const desc = `دليل أطباء ${area}${gov ? "، " + gov : ""} على ميعادك: ${typePhrase(list)} في ${nf} تخصص، بالعناوين وأرقام التليفون والمواعيد.`.slice(0, 300);

  const groups = groupsArr.map(({ f, rows: arr, n: cnt }) => {
    const url = f.slug ? famAreaUrl(f.key, area) : null;
    const sorted = [...arr].sort((x, y) => nrm(x["الاسم"]).localeCompare(nrm(y["الاسم"]), "ar"));
    const items = sorted.map(d => {
      const name = nrm(d["الاسم"]);
      const spec = nrm(d["التخصص"] || d["النوع"]);
      const street = nrm(d["العنوان"]);
      return `<li><a href="/p/${esc(idOf(d))}/">${esc(name)}</a>${spec && spec !== f.label ? ` <span class="chip">${esc(spec)}</span>` : ""}${street ? ` <span class="area">📍 ${esc(street.slice(0, 60))}</span>` : ""}</li>`;
    }).join("\n");
    const head = url
      ? `<h2><span class="av">${iconSvg(f.label)}</span><a href="${esc(url)}">${esc(f.label)} في ${esc(area)}</a><span class="cnt">${cnt}</span><a class="more" href="${esc(url)}">الصفحة كاملة ‹</a></h2>`
      : `<h2><span class="av">${iconSvg(f.label)}</span>${esc(f.label)} في ${esc(area)}<span class="cnt">${cnt}</span></h2>`;
    const anchor = "f-" + f.label.replace(/[^\p{L}\p{N}]+/gu, "-");
    return `<section class="grp" id="${esc(anchor)}">${head}<ul class="cards">${items}</ul></section>`;
  }).join("\n");

  const otherAreas = Object.keys(AREAS).filter(x => x !== area && fs.existsSync(path.join(ROOT, "d", AREAS[x].slug + ".html")) && (x === "الحسينية" || x === "الزقازيق"));
  const otherLinks = otherAreas.map(x => `<a href="/d/${esc(AREAS[x].slug)}.html">دليل أطباء ${esc(x)}</a>`).join("");

  const ld = {
    "@context": "https://schema.org", "@type": "CollectionPage",
    name: h1, url: `${SITE}/d/${a.slug}.html`,
    about: { "@type": "Place", name: area, address: { "@type": "PostalAddress", addressLocality: area, addressRegion: gov, addressCountry: "EG" } },
    isPartOf: { "@type": "WebSite", name: "ميعادك", url: SITE + "/" },
    numberOfItems: n,
  };
  const crumb = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "ميعادك", item: SITE + "/" },
    { "@type": "ListItem", position: 2, name: "التخصصات والمناطق", item: SITE + "/specialties.html" },
    { "@type": "ListItem", position: 3, name: h1, item: `${SITE}/d/${a.slug}.html` }] };
  const j = o => JSON.stringify(o).replace(/</g, "\\u003c");

  const html = `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${thin ? "noindex,follow" : "index,follow"}">
<link rel="canonical" href="${SITE}/d/${esc(a.slug)}.html">
<meta property="og:type" content="website"><meta property="og:locale" content="ar_EG"><meta property="og:site_name" content="ميعادك">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}/d/${esc(a.slug)}.html">
<meta name="theme-color" content="#0f766e">
<script type="application/ld+json">${j(ld)}</script>
<script type="application/ld+json">${j(crumb)}</script>
<style>${CSS}</style>${seoHead()}</head><body>
<header><a class="brand" href="${SITE}/"><span class="logo"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h5l2.5-6 4 12 2.5-6H22"/></svg></span>ميعادك</a>
<h1>${esc(h1)}</h1><p>${n} نتيجة في ${nf} تخصص — ${esc(gov)}</p>
<div class="top"><a href="${SITE}/">الرئيسية</a><a href="${SITE}/specialties.html">كل التخصصات والمناطق</a>${otherLinks}</div></header>
<div class="wrap">
<nav class="crumb" aria-label="مسار التصفح"><a href="${SITE}/">ميعادك</a> › <a href="${SITE}/specialties.html">التخصصات والمناطق</a> › <span>${esc(area)}</span></nav>
<div class="intro"><p>${esc(facts.intro)}</p></div>
<div class="faq"><h2>أسئلة شائعة عن ${esc(area)}</h2>${facts.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
${groups}
<footer><b style="color:#fff">ميعادك</b><br>البيانات بتتحدث من أصحابها وممكن تكون قديمة، اتأكد قبل ما تروح.<br><a href="${SITE}/">الرئيسية</a><a href="${SITE}/specialties.html">كل التخصصات والمناطق</a></footer>
</div></body></html>
`;
  return { area, slug: a.slug, n, nf, title, desc, h1, html, rel: `d/${a.slug}.html` };
}

const targets = areasArg.length ? areasArg : (MIN ? Object.keys(AREAS) : ["الحسينية", "الزقازيق"]);
const skipped = [];
const plan = targets.map(a => { const p = build(a); if (p && MIN && p.n < MIN) { skipped.push(`${p.area} (${p.n})`); return null; } return p; }).filter(Boolean);
if (skipped.length) console.log(`اتخطت ${skipped.length} منطقة أقل من ${MIN} كارت: ${skipped.join(" | ")}`);
if (!plan.length) { console.log(JSON.stringify({ error: "مفيش منطقة مطابقة" })); process.exit(1); }
for (const p of plan) {
  console.log(`${p.area} -> /${p.rel}  (${p.n} كارت، ${p.nf} تخصص)`);
  console.log(`  title: ${p.title}`);
  console.log(`  desc:  ${p.desc}`);
  if (WRITE) {
    const out = path.join(ROOT, p.rel);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, p.html);
    console.log(`  كتبت ${p.rel} (${p.html.length} بايت)`);
  }
}
