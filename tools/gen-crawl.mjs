// مسار زحف ثابت (Static crawl path) لميعادك:
//  ١) بيبني /all/index.html — صفحة HTML فيها لينك <a href="/p/<id>/"> لكل كارت (مش جافاسكريبت).
//  ٢) بيحوّل اسم كل كارت في صفحات التخصصات (الجذر و /s/) للينك ثابت على صفحة الكارت.
// التشغيل: node tools/gen-crawl.mjs            (بيبني ويكتب)
//           node tools/gen-crawl.mjs --check    (بيفحص بس، من غير كتابة)
import fs from 'fs';
import path from 'path';
import { parseCSV } from './csvlib.mjs';
import { seoHead } from './seo-head.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITE = 'https://atebba-misr-eg.github.io';
const CHECK = process.argv.includes('--check');

// نفس قايمة التخصصات ونفس حساب المعرّف اللي في app.js — لازم يفضلوا متطابقين
const VZ = ["أورام", "باطنة", "تخسيس وتغذية", "جراحة أطفال", "جراحة أورام", "جراحة أوعية دموية", "جراحة تجميل", "جراحة سمنة ومناظير", "جراحة عامة", "جراحة عمود فقري", "جراحة قلب وصدر", "جراحة مخ وأعصاب", "جهاز هضمي ومناظير", "حساسية ومناعة", "حقن مجهري وأطفال أنابيب", "ذكورة وعقم", "روماتيزم", "سكر وغدد صماء", "سمعيات", "صدر وجهاز تنفسي", "طب الأسرة", "طب المسنين", "نطق وتخاطب", "طب بيطري", "طب تقويمي", "علاج الآلام", "علاج طبيعي وإصابات ملاعب", "عيون", "كبد", "كلى", "مراكز أشعة", "مسالك بولية", "معامل تحاليل", "ممارسة عامة", "جلدية", "أسنان", "نفسي", "أطفال وحديثي الولادة", "مخ وأعصاب", "عظام", "نساء وتوليد", "أنف وأذن وحنجرة", "قلب وأوعية دموية", "الأشعة التداخلية", "أمراض دم"];

const rows = parseCSV(fs.readFileSync(path.join(ROOT, 'data.csv'), 'utf8'));
// معرّفات قديمة بقت صفحات تحويل: بنحوّلها للمعرّف الحالى عشان اللينك يروح للصفحة الأصلية
const ALIAS = JSON.parse(fs.readFileSync(path.join(ROOT, 'ids-alias.json'), 'utf8'));
const canonId = id => ALIAS[id] || id;
const nrm = s => (s || '').replace(/\s+/g, ' ').trim();

function catOf(d) {
  const t = d['النوع'], sp = (d['التخصص'] || '').trim();
  if (t == 'صيدلية') return 'الصيدليات';
  if (t == 'مستشفى') return 'المستشفيات';
  if (t == 'معمل تحاليل') return 'معامل تحاليل';
  if (t == 'مركز أشعة') return 'مراكز أشعة';
  if (t == 'مركز طبي') { if (sp.split('·').filter(x => x.trim()).length >= 3) return 'المراكز الطبية'; return VZ.indexOf(sp) >= 0 ? sp : 'المراكز الطبية'; }
  return VZ.indexOf(sp) >= 0 ? sp : 'تخصصات أخرى';
}
const gk = d => (d['الاسم'] || '') + '|' + catOf(d);
function lid(d) { if (d['معرف']) return d['معرف']; let h = 5381; const n = gk(d); for (let i = 0; i < n.length; i++) h = ((h * 33) ^ n.charCodeAt(i)) >>> 0; return h.toString(36); }
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- تجميع الكروت ----------
const byId = new Map();
for (const d of rows) {
  const id = lid(d);
  if (!byId.has(id)) byId.set(id, { id, name: nrm(d['الاسم']), cat: catOf(d), areas: [], branches: 0 });
  const e = byId.get(id);
  e.branches++;
  const a = nrm(d['المنطقة']);
  if (a && !e.areas.includes(a)) e.areas.push(a);
}
const cards = [...byId.values()];
// صفحات /p/ الحقيقية بس (من غير صفحات التحويل القديمة)
const pDirAll = path.join(ROOT, 'p');
const pageIds = new Set(fs.existsSync(pDirAll) ? fs.readdirSync(pDirAll).filter(d => {
  const f = path.join(pDirAll, d, 'index.html');
  return fs.existsSync(f) && !/http-equiv="refresh"/.test(fs.readFileSync(f, 'utf8'));
}) : []);
const missing = cards.filter(c => !pageIds.has(c.id));
// اللي ملهوش صفحة /p/ ميدخلش صفحة الزحف (كان هيبقى لينك مكسور)
const listed = cards.filter(c => pageIds.has(c.id));

const catOrder = k => { const i = VZ.indexOf(k); return i < 0 ? 900 : i; };
const groups = new Map();
for (const c of listed) { if (!groups.has(c.cat)) groups.set(c.cat, []); groups.get(c.cat).push(c); }
const groupList = [...groups.entries()].sort((a, b) => catOrder(a[0]) - catOrder(b[0]) || a[0].localeCompare(b[0], 'ar'));
for (const [, list] of groupList) list.sort((a, b) => a.name.localeCompare(b.name, 'ar'));

// ---------- /all/ ----------
const body = groupList.map(([cat, list]) => {
  const items = list.map(c => {
    const city = c.areas.length ? `<span class="city">${esc(c.areas.slice(0, 3).join(' · '))}${c.areas.length > 3 ? ' · …' : ''}</span>` : '';
    const br = c.branches > 1 ? `<span class="br">${c.branches} فروع</span>` : '';
    return `<li><a href="/p/${esc(c.id)}/">${esc(c.name)}</a>${city}${br}</li>`;
  }).join('\n');
  return `<section class="grp"><h2>${esc(cat)} <span class="n">${list.length}</span></h2><ul>\n${items}\n</ul></section>`;
}).join('\n');

const allPage = `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>كل الأطباء والمعامل والصيدليات | ميعادك</title>
<meta name="description" content="دليل كامل لكل الكروت المسجّلة على ميعادك: ${listed.length} طبيب ومركز ومعمل وصيدلية في الشرقية والإسماعيلية وبورسعيد، بلينك مباشر لصفحة كل كارت.">
<meta name="robots" content="index,follow">
<link rel="canonical" href="${SITE}/all/">
<meta property="og:type" content="website"><meta property="og:locale" content="ar_EG"><meta property="og:title" content="كل الأطباء والمعامل والصيدليات | ميعادك"><meta property="og:description" content="دليل كامل لكل الكروت المسجّلة على ميعادك: ${listed.length} كارت، بلينك مباشر لصفحة كل كارت."><meta property="og:url" content="${SITE}/all/">
<meta name="theme-color" content="#0f766e">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"CollectionPage","name":"كل الأطباء والمعامل والصيدليات | ميعادك","url":"${SITE}/all/","isPartOf":{"@type":"WebSite","name":"ميعادك","url":"${SITE}/"},"breadcrumb":{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"ميعادك","item":"${SITE}/"},{"@type":"ListItem","position":2,"name":"كل الكروت","item":"${SITE}/all/"}]}}</script>
<style>
:root{--g:#0f766e;--g2:#0b5f58;--ink:#14302c;--mut:#5f7471;--bg:#f3f7f6;--line:#e1ebe9}
*{box-sizing:border-box}body{margin:0;font-family:Tahoma,Arial,sans-serif;background:var(--bg);color:var(--ink);line-height:1.8}a{color:inherit}
header{text-align:center;color:#fff;padding:18px 18px 26px;border-radius:0 0 34px 34px;background:radial-gradient(circle at 12% 18%,#ffffff22 0,transparent 42%),linear-gradient(160deg,#08524c 0%,#0f766e 58%,#14917f 100%)}
.brand{display:inline-flex;align-items:center;gap:8px;text-decoration:none;font-weight:800;font-size:22px;color:#fff}
.logo{width:32px;height:32px;border-radius:10px;background:#fff;display:grid;place-items:center}
header h1{margin:14px 0 4px;font-size:21px;line-height:1.5}header p{margin:0;color:#d5ece8;font-size:14px}
header .top{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px}
header .top a{display:inline-block;padding:8px 14px;border-radius:10px;background:#ffffff1f;color:#fff;text-decoration:none;font-weight:700;font-size:13px}
main{max-width:900px;margin:0 auto;padding:14px 14px 40px}
.grp{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin-bottom:10px;box-shadow:0 1px 4px #0f2f2c0a}
.grp h2{margin:0 0 8px;font-size:15px;color:var(--g2);display:flex;align-items:center;gap:6px}
.grp h2 .n{font-size:11px;color:var(--mut);font-weight:700;background:#f3f7f6;border-radius:999px;padding:0 8px}
.grp ul{list-style:none;margin:0;padding:0}
.grp li{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;padding:6px 0;border-bottom:1px dashed #eaf1ef}
.grp li:last-child{border-bottom:0}
.grp li a{font-weight:700;color:var(--g2);text-decoration:none;font-size:14px}
.grp li a:hover,.grp li a:focus{text-decoration:underline}
.city{font-size:12px;color:var(--mut)}
.br{font-size:11px;color:var(--g);background:#e8f4f2;border-radius:999px;padding:0 7px}
footer{margin-top:20px;padding:22px 18px 30px;background:#0b3f3b;color:#b6d3ce;border-radius:26px 26px 0 0;text-align:center;font-size:13px}
footer a{display:inline-block;margin:4px;padding:8px 14px;border-radius:10px;background:#ffffff1a;color:#fff;text-decoration:none;font-weight:700;font-size:13px}
@media(max-width:430px){header h1{font-size:19px}.grp{padding:10px 11px}.grp li a{font-size:13.5px}}
</style>${seoHead()}</head><body>
<header><a class="brand" href="${SITE}/"><span class="logo"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h5l2.5-6 4 12 2.5-6H22"/></svg></span>ميعادك</a>
<h1>كل الأطباء والمعامل والصيدليات</h1><p>${listed.length} كارت في ${groupList.length} قسم — لينك مباشر لصفحة كل كارت</p>
<div class="top"><a href="${SITE}/">الرئيسية</a><a href="${SITE}/specialties.html">التخصصات والمناطق</a></div></header>
<main>
${body}
</main>
<footer><b style="color:#fff">ميعادك</b> | دليل أطباء مصر<br>البيانات بتتحدث من أصحابها وممكن تكون قديمة، اتأكد قبل ما تروح.<br><a href="${SITE}/">الرئيسية</a><a href="${SITE}/specialties.html">كل التخصصات والمناطق</a><a href="https://www.youtube.com/@miadakeg" target="_blank" rel="noopener" aria-label="قناة يوتيوب" title="قناة ميعادك على يوتيوب" style="background:#FF0000"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:-3px;margin-inline-end:5px"><path fill="#fff" d="M21.6 7.2c-.2-.9-.9-1.6-1.8-1.8C18 5 12 5 12 5s-6 0-7.8.4c-.9.2-1.6.9-1.8 1.8C2 9 2 12 2 12s0 3 .4 4.8c.2.9.9 1.6 1.8 1.8C6 19 12 19 12 19s6 0 7.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.8.4-4.8.4-4.8s0-3-.4-4.8z"/><path fill="#FF0000" d="M10 15V9l5.2 3L10 15z"/></svg>يوتيوب</a></footer>
</body></html>
`;

// ---------- لينكات صفحات التخصصات ----------
const nameToIds = new Map();
for (const d of rows) { const n = nrm(d['الاسم']); if (!nameToIds.has(n)) nameToIds.set(n, new Set()); nameToIds.get(n).add(lid(d)); }

const targets = [];
for (const f of fs.readdirSync(ROOT)) if (f.endsWith('.html') && f !== 'index.html' && f !== 'specialties.html') targets.push(f);
const sDir = path.join(ROOT, 's');
if (fs.existsSync(sDir)) for (const spec of fs.readdirSync(sDir)) {
  const p = path.join(sDir, spec);
  if (!fs.statSync(p).isDirectory()) continue;
  for (const f of fs.readdirSync(p)) if (f.endsWith('.html')) targets.push(path.join('s', spec, f));
}

let patched = 0, added = 0, skipped = [];
for (const rel of targets) {
  const file = path.join(ROOT, rel);
  let html = fs.readFileSync(file, 'utf8');
  if (/http-equiv="refresh"/.test(html)) continue;
  const before = html;
  html = html.replace(/<div class="card">([\s\S]*?)<\/div><\/div>/g, (whole, blk) => {
    const h = blk.match(/<h2>([\s\S]*?)<\/h2>/);
    if (!h) return whole;
    if (/<a [^>]*href="\/p\//.test(h[1])) return whole; // متعمل قبل كده
    const name = h[1].replace(/<[^>]+>/g, '').trim();
    const pid = (blk.match(/data-pid="([^"]+)"/) || [])[1];
    let id = pid ? canonId(pid) : pid;
    if (!id) {
      const set = nameToIds.get(name);
      if (!set || set.size !== 1) { skipped.push(rel + ' :: ' + name + ' (' + (set ? set.size : 0) + ')'); return whole; }
      id = [...set][0];
    }
    if (!pageIds.has(id)) { skipped.push(rel + ' :: ' + name + ' (مفيش صفحة)'); return whole; }
    const link = `<h2><a href="/p/${esc(id)}/" style="color:inherit;text-decoration:none">${h[1]}</a></h2>`;
    added++;
    return whole.replace(h[0], link);
  });
  if (html !== before) { patched++; if (!CHECK) fs.writeFileSync(file, html); }
}

if (!CHECK) {
  fs.mkdirSync(path.join(ROOT, 'all'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'all', 'index.html'), allPage);
}

console.log(JSON.stringify({
  cards: cards.length, listed: listed.length, groups: groupList.length, pPages: pageIds.size,
  missingPages: missing.length, missingSample: missing.slice(0, 5).map(c => c.id + ' ' + c.name),
  pagesPatched: patched, cardLinks: added, skipped: skipped.length, skippedSample: skipped.slice(0, 6),
  wrote: !CHECK ? ['all/index.html'] : [],
}, null, 1));
if (missing.length && !CHECK) process.exitCode = 0;
