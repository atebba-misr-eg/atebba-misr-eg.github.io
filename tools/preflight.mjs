// فحص ميعادك: محلي قبل النشر (بدون وسوم) وبعد النشر (--live)
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
import {createRequire} from 'module';
const req = createRequire(import.meta.url);
const {JSDOM, VirtualConsole} = req('jsdom');

const root = process.cwd();
const LIVE = process.argv.includes('--live');
const BASE = process.env.SITE || 'https://atebba-misr-eg.github.io/';
// أى وكيل يضيف صفوف للدليل يحدّث الرقم ده فى نفس الكوميت (قاعدة من 2026-12-08)
const EXPECTED_ROWS = Number(process.env.EXPECTED_ROWS || 648);
const COLS = ['الاسم','النوع','المنطقة','العنوان','فيه رقم'];
const fail = m => { console.error('FAIL: ' + m); process.exit(1); };
const ok = m => console.log('ok: ' + m);

function csvRows(t) {
  t = t.replace(/^\uFEFF/, '');
  let n = 0, q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === '"') { q = !q; continue; }
    if (!q && c === '\n') n++;
  }
  if (t.length && t[t.length - 1] !== '\n') n++;
  return n - 1;
}

async function loadLocal() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  return {html, get: async u => {
    const p = path.join(root, String(u).split('?')[0]);
    if (!fs.existsSync(p)) throw new Error('missing ' + u);
    return fs.readFileSync(p, 'utf8');
  }};
}
async function loadLive() {
  const html = await (await fetch(BASE + '?pf=' + Date.now())).text();
  const cache = {};
  return {html, get: async u => {
    if (!(u in cache)) cache[u] = await (await fetch(new URL(u, BASE))).text();
    return cache[u];
  }};
}

function countCards(html, get, rows) {
  return new Promise(async (resolve, reject) => {
    const srcs = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m => m[1]).filter(s => !/^https?:/.test(s));
    const clean = html.replace(/<script[^>]*src="[^"]*"[^>]*>\s*<\/script>/g, '');
    const errors = [];
    const vc = new VirtualConsole();
    vc.on('jsdomError', e => errors.push(String(e.message || e).slice(0, 200)));
    const dom = new JSDOM(clean, {url: BASE, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc});
    const w = dom.window;
    w.fetch = async u => {
      const url = new URL(String(u), BASE);
      if (LIVE && url.origin !== new URL(BASE).origin) return {ok: false, status: 404, text: async () => '', json: async () => ({})};
      const txt = await get(url.pathname + url.search);
      return {ok: true, status: 200, text: async () => txt, json: async () => JSON.parse(txt)};
    };
    if (!w.matchMedia) w.matchMedia = () => ({matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}});
    try {
      for (const s of srcs) {
        const el = w.document.createElement('script');
        el.textContent = await get(s);
        w.document.body.appendChild(el);
      }
      w.document.dispatchEvent(new w.Event('DOMContentLoaded', {bubbles: true}));
      w.dispatchEvent(new w.Event('load'));
    } catch (e) { return resolve({cards: 0, vip: 0, ads: 0, errors: [String(e.message || e)]}); }
    await new Promise(r => setTimeout(r, 3000));
    let badtier = [];
    try {
      const dd = w.eval('typeof data!=="undefined"?data:null');
      if (Array.isArray(dd)) {
        const OKT = new Set(['', 'نعم', 'لا', 'ذهبي', 'أحمر', 'احمر', 'gold', 'red']);
        dd.forEach(d => { const v = String(d['مميز'] || '').trim().toLowerCase(); if (!OKT.has(v)) badtier.push(String(d['الاسم'] || '') + '=' + v); });
      }
    } catch (e) {}
    resolve({
      badtier: badtier.slice(0, 5),
      cards: w.document.querySelectorAll('.card').length,
      calloffs: w.document.querySelectorAll('.calloff').length,
      calls: w.document.querySelectorAll('a.call[data-pid]').length,
      vip: w.document.querySelectorAll('.vipcard').length,
      ads: (w.ADS || []).length,
      errors: errors.slice(0, 4)
    });
  });
}

if (LIVE) {
  const {html, get} = await loadLive();
  const csv = await get('data.csv');
  const rows = csvRows(csv);
  const r = await countCards(html, get, rows);
  console.log(JSON.stringify({site: BASE, rows, ...r}));
  if (r.cards === 0) fail('الصفحة الحية مفيش فيها كروت');
  if (r.vip === 0) fail('الصفحة الحية مفيش فيها كارت مميز');
  if (r.ads === 0) fail('الصفحة الحية مفيش فيها إعلانات');
  if (r.badtier && r.badtier.length) fail('قيمة تمييز مش معروفة: ' + r.badtier.join(', '));
  ok('الموقع الحي سليم: ' + r.cards + ' كارت، ' + r.vip + ' مميز، ' + r.ads + ' إعلان');
  process.exit(0);
}

// محلي
const jsFiles = fs.readdirSync(root).filter(f => f.endsWith('.js'));
for (const f of jsFiles) {
  try { execFileSync(process.execPath, ['--check', f], {stdio: 'pipe'}); }
  catch (e) { fail('خطأ syntax في ' + f + ': ' + String(e.stderr || e).slice(0, 300)); }
}
ok('syntax لـ ' + jsFiles.length + ' ملف JS');

const csv = fs.readFileSync(path.join(root, 'data.csv'), 'utf8');
const rows = csvRows(csv);
if (rows !== EXPECTED_ROWS) fail('عدد صفوف data.csv ' + rows + ' والمتوقع ' + EXPECTED_ROWS);
ok('data.csv فيه ' + rows + ' صف');

const header = csv.replace(/^\uFEFF/, '').split(/\r?\n/)[0];
for (const c of COLS) if (header.indexOf(c) < 0) fail('عمود ناقص في data.csv: ' + c);
ok('الأعمدة المطلوبة موجودة');

const {html, get} = await loadLocal();
const missing = [];
for (const m of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)) if (!/^https?:/.test(m[1]) && !/\?v=/.test(m[1])) missing.push(m[1]);
if (missing.length) fail('ملفات في index.html من غير ?v=: ' + missing.join(', '));
ok('كل الملفات في index.html عليها رقم نسخة');

const r = await countCards(html, get, rows);
console.log(JSON.stringify(r));
if (r.errors.length) fail('أخطاء في التشغيل: ' + r.errors.join(' | '));
if (r.cards === 0) fail('مفيش كروت في الصفحة محليًا');
if (r.vip === 0) fail('مفيش كارت مميز محليًا');
if (r.ads === 0) fail('مفيش إعلانات محليًا');
if (r.badtier && r.badtier.length) fail('قيمة تمييز مش معروفة في data.csv: ' + r.badtier.join(', '));
if (!r.calloffs) fail('مفيش أى زرار اتصال رمادى للكروت اللى من غير رقم');
if (!r.calls) fail('مفيش أى زرار اتصال أخضر شغال');
if ((r.calloffs + r.calls) !== r.cards) fail('عدد زراير الاتصال (' + r.calloffs + ' رمادى + ' + r.calls + ' أخضر) مش مطابق لعدد الكروت ' + r.cards);
// مسار الزحف الثابت: /all/ فيه لينك لكل كارت + لينك من الرئيسية + السايت ماب
const allFile = path.join(root, 'all/index.html');
if (!fs.existsSync(allFile)) fail('مفيش صفحة الزحف all/index.html — شغّل node tools/gen-crawl.mjs');
const allHtml = fs.readFileSync(allFile, 'utf8');
const allLinks = new Set([...allHtml.matchAll(/href="\/p\/([^"\/]+)\//g)].map(m => m[1]));
if (allLinks.size !== r.cards) fail('صفحة الزحف /all/ فيها ' + allLinks.size + ' لينك والمتوقع ' + r.cards + ' — شغّل node tools/gen-crawl.mjs');
if (!/href="https:\/\/atebba-misr-eg\.github\.io\/all\/"/.test(html)) fail('مفيش لينك لصفحة الزحف /all/ في الرئيسية');
// كل لينك في /all/ لازم يروح لصفحة /p/ موجودة فعلًا (مفيش لينك مكسور)
const brokenAll = [...allLinks].filter(id => !fs.existsSync(path.join(root, 'p', id, 'index.html')));
if (brokenAll.length) fail('لينكات مكسورة في /all/: ' + brokenAll.slice(0, 5).join(', '));
// ولازم يبقى فيه لينك ليها في فوتر الرئيسية (مسار زحف واضح لجوجل)
const footBlock = (html.match(/<footer[\s\S]*?<\/footer>/) || [''])[0];
if (!/href="https:\/\/atebba-misr-eg\.github\.io\/all\/"/.test(footBlock)) fail('مفيش لينك لدليل الكروت /all/ في فوتر الرئيسية');
ok('فوتر الرئيسية فيه لينك لدليل الكروت /all/، وكل لينك في /all/ بيروح لصفحة موجودة');
// لينك قناة اليوتيوب لازم يبقى موجود في فوتر الرئيسية وفوتر /all/
if (!/youtube\.com\/@miadakeg/.test(footBlock)) fail('مفيش لينك قناة اليوتيوب في فوتر الرئيسية');
const allFoot = (allHtml.match(/<footer[\s\S]*?<\/footer>/) || [''])[0];
if (!/youtube\.com\/@miadakeg/.test(allFoot)) fail('مفيش لينك قناة اليوتيوب في فوتر /all/ — شغّل node tools/gen-crawl.mjs');
ok('لينك قناة اليوتيوب موجود في فوتر الرئيسية وفوتر /all/');
const smap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
if (smap.indexOf('<loc>https://atebba-misr-eg.github.io/all/</loc>') < 0) fail('صفحة /all/ مش في السايت ماب');
const smapP = (smap.match(/<loc>https:\/\/atebba-misr-eg\.github\.io\/p\/[^<]+<\/loc>/g) || []).length;
if (smapP < r.cards) fail('السايت ماب فيه ' + smapP + ' صفحة كارت والمتوقع ' + r.cards + ' — شغّل node tools/seo-links.mjs');
ok('مسار الزحف: /all/ فيه ' + allLinks.size + ' لينك كارت، لينك من الرئيسية، والسايت ماب فيه ' + smapP + ' صفحة كارت');
// السايت ماب التانى (sm.xml) لازم يبقى موجود ومطابق تمامًا — Search Console عالق على /sitemap.xml
const smap2File = path.join(root, 'sm.xml');
if (!fs.existsSync(smap2File)) fail('مفيش سايت ماب تانى sm.xml — شغّل node tools/gen-pages.mjs');
const smap2 = fs.readFileSync(smap2File, 'utf8');
if (smap2 !== smap) fail('sm.xml مش مطابق لـ sitemap.xml — شغّل node tools/gen-pages.mjs');
ok('سايت ماب تانى sm.xml مطابق لـ sitemap.xml (' + smapP + ' صفحة كارت)');

// صفحات الكروت لازم تطابق data.csv: زرار اتصال للكروت اللى ليها رقم و«هيضاف قريبًا» للباقى
const VZ = ["أورام","باطنة","تخسيس وتغذية","جراحة أطفال","جراحة أورام","جراحة أوعية دموية","جراحة تجميل","جراحة سمنة ومناظير","جراحة عامة","جراحة عمود فقري","جراحة قلب وصدر","جراحة مخ وأعصاب","جهاز هضمي ومناظير","حساسية ومناعة","حقن مجهري وأطفال أنابيب","ذكورة وعقم","روماتيزم","سكر وغدد صماء","سمعيات","صدر وجهاز تنفسي","طب الأسرة","طب المسنين","نطق وتخاطب","طب بيطري","طب تقويمي","علاج الآلام","علاج طبيعي وإصابات ملاعب","عيون","كبد","كلى","مراكز أشعة","مسالك بولية","معامل تحاليل","ممارسة عامة","جلدية","أسنان","نفسي","أطفال وحديثي الولادة","مخ وأعصاب","عظام","نساء وتوليد","أنف وأذن وحنجرة","قلب وأوعية دموية","الأشعة التداخلية","أمراض دم"];
const catOfP = d => { const t=d["النوع"], sp=(d["التخصص"]||"").trim();
  if (t=="صيدلية") return "الصيدليات"; if (t=="مستشفى") return "المستشفيات";
  if (t=="معمل تحاليل") return "معامل تحاليل"; if (t=="مركز أشعة") return "مراكز أشعة";
  if (t=="مركز طبي") { if (sp.split("·").filter(x=>x.trim()).length>=3) return "المراكز الطبية"; return VZ.indexOf(sp)>=0?sp:"المراكز الطبية"; }
  return VZ.indexOf(sp)>=0?sp:"تخصصات أخرى"; };
const lidP = d => { if (d["معرف"]) return d["معرف"]; let h=5381; const n=(d["الاسم"]||"")+"|"+catOfP(d);
  for (let i=0;i<n.length;i++) h=((h*33)^n.charCodeAt(i))>>>0; return h.toString(36); };
const { parseCSV } = await import('./csvlib.mjs');
const rowsP = parseCSV(csv);
// التجميع زى الموقع بالظبط: الاسم + التخصص. الكارت الواحد ممكن يكون له أكتر من صف (فروع).
const gkP = d => (d["الاسم"] || "") + "|" + catOfP(d);
const byCard = new Map();
for (const d of rowsP) { const k = gkP(d); if (!byCard.has(k)) byCard.set(k, []); byCard.get(k).push(d); }
const want = new Map(); const noPage = [];
for (const rs of byCard.values()) {
  const id = lidP(rs[0]);
  want.set(id, {name: rs[0]["الاسم"], ph: rs.filter(d => d["فيه رقم"] == "نعم").length, pids: rs.map(lidP)});
}
const stalePages = [];
for (const [id, w] of want) {
  const f = path.join(root, 'p', id, 'index.html');
  if (!fs.existsSync(f)) { noPage.push(id + ' ' + w.name); continue; }
  const h = fs.readFileSync(f, 'utf8');
  if (/http-equiv="refresh"/.test(h)) continue;
  const pagePids = [...h.matchAll(/class="btn" data-pid="([^"]*)"/g)].map(m => m[1]);
  const calls = pagePids.length;
  const alien = [...new Set(pagePids.filter(pid => !w.pids.includes(pid)))];
  if (alien.length) stalePages.push(id + ' ' + w.name + ' (زرار اتصال بمعرّف مش بتاع الفروع: ' + alien.join(',') + ')');
  if (w.ph > 0 && calls === 0) stalePages.push(id + ' ' + w.name + ' (الداتا فيها رقم والصفحة بتقول هيضاف قريبًا)');
  if (w.ph === 0 && calls > 0) stalePages.push(id + ' ' + w.name + ' (الصفحة فيها اتصال والداتا مفيهاش رقم)');
  if (w.ph > 0 && calls !== w.ph) stalePages.push(id + ' ' + w.name + ' (أزرار الاتصال ' + calls + ' والداتا فيها ' + w.ph + ' فرع برقم)');
}
if (stalePages.length) fail('صفحات كروت مش مطابقة لـ data.csv (' + stalePages.length + '): ' + stalePages.slice(0, 5).join(' | ') + ' — شغّل node tools/gen-pages.mjs --repo . --out .');
ok('صفحات الكروت مطابقة لـ data.csv (' + want.size + ' كارت)');
if (noPage.length) console.log('تحذير: كروت في الداتا ملهاش صفحة /p/ (' + noPage.length + '): ' + noPage.slice(0, 5).join(' | '));

ok('PASS: ' + r.cards + ' كارت (' + r.calls + ' زرار شغال، ' + r.calloffs + ' رمادى)، ' + r.vip + ' مميز، ' + r.ads + ' إعلان - ينفع تنشر');
process.exit(0);
