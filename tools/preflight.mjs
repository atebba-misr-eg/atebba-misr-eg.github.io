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
const EXPECTED_ROWS = Number(process.env.EXPECTED_ROWS || 2835);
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

function csvFields(line) {
  const out = []; let f = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"') { if (line[i+1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { out.push(f); f = ''; }
    else f += c;
  }
  out.push(f); return out;
}
// عدد الكروت المميزة المتوقع من data.csv — الفحص بيقارن بيه بدل ما يفترض إن فيه مميز دايمًا
function expectedVip(t) {
  t = t.replace(/^\uFEFF/, '');
  const lines = []; let cur = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === '"') { q = !q; cur += c; continue; }
    if (!q && (c === '\n' || c === '\r')) { if (c === '\r' && t[i+1] === '\n') i++; lines.push(cur); cur = ''; continue; }
    cur += c;
  }
  if (cur) lines.push(cur);
  if (!lines.length) return 0;
  const hdr = csvFields(lines[0]).map(s => s.trim());
  const iVip = hdr.indexOf('مميز'), iPkg = hdr.indexOf('الباقة');
  let n = 0;
  for (const l of lines.slice(1)) {
    if (!l.trim()) continue;
    const f = csvFields(l);
    const v = (f[iVip] || '').trim().toLowerCase();
    const p = (f[iPkg] || '').trim().toLowerCase();
    if (['نعم','ذهبي','أحمر','احمر'].includes(v) || p === 'vip') n++;
  }
  return n;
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
      calls: w.document.querySelectorAll('a.call[data-pid],a.call[data-ph]').length,
      noCall: [...w.document.querySelectorAll('.card')].filter(c => !c.querySelector('.calloff,a.call[data-pid],a.call[data-ph]')).length,
      vip: w.document.querySelectorAll('.vipcard').length,
      ads: (w.ADS || []).length,
      errors: errors.slice(0, 4)
    });
  });
}

if (LIVE) {
  const {get} = await loadLive();
  // عدّ الكروت بيتعمل على صفحة الدليل (النسخة القديمة على /old/، اللي فيها كل الكروت مرة واحدة)
  const cardHtml = await (await fetch(BASE + 'old/?pf=' + Date.now())).text();
  const csv = await get('data.csv');
  const rows = csvRows(csv);
  const r = await countCards(cardHtml, get, rows);
  console.log(JSON.stringify({site: BASE, rows, ...r}));
  if (r.cards === 0) fail('الصفحة الحية مفيش فيها كروت');
  const ev = expectedVip(csv);
  if (r.vip !== ev) fail('الكروت المميزة على الموقع الحي (' + r.vip + ') مش مطابقة لـ data.csv (' + ev + ')');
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

// مصدر عدّ الكروت: نفس المصدر الثابت اللي بيولّد صفحات /p/ (مش index.html الحالي)
const cardHtml = fs.readFileSync(path.join(root, 'tools/gen-source.html'), 'utf8');
const r = await countCards(cardHtml, get, rows);
console.log(JSON.stringify(r));
if (r.errors.length) fail('أخطاء في التشغيل: ' + r.errors.join(' | '));
if (r.cards === 0) fail('مفيش كروت في الصفحة محليًا');
const evLocal = expectedVip(csv);
if (r.vip !== evLocal) fail('الكروت المميزة محليًا (' + r.vip + ') مش مطابقة لـ data.csv (' + evLocal + ')');
if (r.ads === 0) fail('مفيش إعلانات محليًا');
if (r.badtier && r.badtier.length) fail('قيمة تمييز مش معروفة في data.csv: ' + r.badtier.join(', '));
if (!r.calloffs) fail('مفيش أى زرار اتصال رمادى للكروت اللى من غير رقم');
if (!r.calls) fail('مفيش أى زرار اتصال أخضر شغال');
if (r.noCall) fail('فيه ' + r.noCall + ' كارت من غير أى زرار اتصال');
if ((r.calloffs + r.calls) < r.cards) fail('عدد زراير الاتصال (' + r.calloffs + ' رمادى + ' + r.calls + ' أخضر) أقل من عدد الكروت ' + r.cards);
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
// سياسة السايت ماب الجديدة (workflow indexability): السايت ماب فيه صفحات الكروت القابلة للفهرسة بس.
// المطلوب: كل كارت robots بتاعه index,follow يكون في السايت ماب، ومفيش كارت noindex فيه.
const pDir = path.join(root, 'p');
const pIds = fs.existsSync(pDir) ? fs.readdirSync(pDir).filter(d => fs.existsSync(path.join(pDir, d, 'index.html'))) : [];
const indexable = [];
for (const id of pIds) {
  const h = fs.readFileSync(path.join(pDir, id, 'index.html'), 'utf8');
  const m = /<meta name="robots" content="([^"]*)"/.exec(h);
  if (m && m[1].trim() === 'index,follow') indexable.push(id);
}
const smapIds = new Set([...smap.matchAll(/<loc>https:\/\/atebba-misr-eg\.github\.io\/p\/([^<\/]+)\/<\/loc>/g)].map(m => m[1]));
const missingIdx = indexable.filter(id => !smapIds.has(id));
if (missingIdx.length) fail('كروت قابلة للفهرسة ومش في السايت ماب (' + missingIdx.length + '): ' + missingIdx.slice(0, 5).join(', ') + ' — شغّل node .github/scripts/sitemap.mjs');
const badInSmap = [...smapIds].filter(id => !indexable.includes(id));
if (badInSmap.length) fail('السايت ماب فيه كروت noindex (' + badInSmap.length + '): ' + badInSmap.slice(0, 5).join(', ') + ' — شغّل node .github/scripts/sitemap.mjs');
ok('مسار الزحف: /all/ فيه ' + allLinks.size + ' لينك كارت، لينك من الرئيسية، والسايت ماب فيه ' + smapP + ' صفحة كارت قابلة للفهرسة من ' + indexable.length);
// صفحات المدينة /d/ لازم تكون في السايت ماب
const dDir = path.join(root, 'd');
const dFiles = fs.existsSync(dDir) ? fs.readdirSync(dDir).filter(f => f.endsWith('.html')) : [];
const dMissing = dFiles.filter(f => smap.indexOf('<loc>' + BASE.replace(/\/$/, '') + '/d/' + f + '</loc>') < 0);
if (dMissing.length) fail('صفحات مدينة مش في السايت ماب: ' + dMissing.join(', ') + ' — شغّل node tools/gen-pages.mjs');
if (dFiles.length) ok('صفحات المدينة في السايت ماب (' + dFiles.length + ' صفحة)');

// لينكات الكروت جوه صفحات المدينة لازم تروح لصفحة كارت حقيقية (مش صفحة تحويل ولا صفحة مش موجودة)
const dBad = [];
for (const f of dFiles) {
  const t = fs.readFileSync(path.join(dDir, f), 'utf8');
  const ids = [...new Set([...t.matchAll(/href="\/p\/([^"\/]+)\//g)].map(m => m[1]))];
  if (!ids.length) { dBad.push(f + ': مفيش لينكات كروت'); continue; }
  for (const id of ids) {
    const pf = path.join(root, 'p', id, 'index.html');
    if (!fs.existsSync(pf)) { dBad.push(f + ' -> /p/' + id + '/ (مش موجودة)'); continue; }
    if (fs.readFileSync(pf, 'utf8').indexOf('http-equiv="refresh"') >= 0) dBad.push(f + ' -> /p/' + id + '/ (صفحة تحويل)');
  }
}
if (dBad.length) fail('لينكات كروت غلط في صفحات المدينة (' + dBad.length + '): ' + dBad.slice(0, 5).join(' | '));
if (dFiles.length) ok('لينكات صفحات المدينة كلها بتروح لصفحات كروت حقيقية');

// صفحات الكروت لازم تطابق data.csv: زرار اتصال للكروت اللى ليها رقم و«هيضاف قريبًا» للباقى
const VZ = ["أورام","باطنة","تخسيس وتغذية","جراحة أطفال","جراحة أورام","جراحة أوعية دموية","جراحة تجميل","جراحة سمنة ومناظير","جراحة عامة","جراحة عمود فقري","جراحة قلب وصدر","جراحة مخ وأعصاب","جهاز هضمي ومناظير","حساسية ومناعة","حقن مجهري وأطفال أنابيب","ذكورة وعقم","روماتيزم","سكر وغدد صماء","سمعيات","صدر وجهاز تنفسي","طب الأسرة","طب المسنين","نطق وتخاطب","طب بيطري","طب تقويمي","علاج الآلام","علاج طبيعي وإصابات ملاعب","عيون","كبد","كلى","مراكز أشعة","مسالك بولية","معامل تحاليل","ممارسة عامة","جلدية","أسنان","نفسي","أطفال وحديثي الولادة","مخ وأعصاب","عظام","نساء وتوليد","أنف وأذن وحنجرة","قلب وأوعية دموية","الأشعة التداخلية","أمراض دم"];
const SPALP = {"أطفال":"أطفال وحديثي الولادة"};
const catOfP = d => { const t=d["النوع"], sp=SPALP[(d["التخصص"]||"").trim()]||(d["التخصص"]||"").trim();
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
  const pagePhs = [...h.matchAll(/class="btn" data-ph="([^"]*)"/g)].map(m => m[1]);
  const calls = pagePids.length + pagePhs.length;
  const alien = [...new Set(pagePids.filter(pid => !w.pids.includes(pid)))];
  if (alien.length) stalePages.push(id + ' ' + w.name + ' (زرار اتصال بمعرّف مش بتاع الفروع: ' + alien.join(',') + ')');
  if (w.ph > 0 && calls === 0) stalePages.push(id + ' ' + w.name + ' (الداتا فيها رقم والصفحة بتقول هيضاف قريبًا)');
  if (w.ph === 0 && calls > 0) stalePages.push(id + ' ' + w.name + ' (الصفحة فيها اتصال والداتا مفيهاش رقم)');
  if (w.ph > 0 && calls !== w.ph) stalePages.push(id + ' ' + w.name + ' (أزرار الاتصال ' + calls + ' والداتا فيها ' + w.ph + ' فرع برقم)');
}
if (stalePages.length) fail('صفحات كروت مش مطابقة لـ data.csv (' + stalePages.length + '): ' + stalePages.slice(0, 5).join(' | ') + ' — شغّل node tools/gen-pages.mjs --repo . --out .');
ok('صفحات الكروت مطابقة لـ data.csv (' + want.size + ' كارت)');
if (noPage.length) console.log('تحذير: كروت في الداتا ملهاش صفحة /p/ (' + noPage.length + '): ' + noPage.slice(0, 5).join(' | '));

// ---- الخدمات: أي صف فيه خدمات لازم تظهر في صفحة الكارت بنفس النص ----
const svcBad = [];
let svcCards = 0, svcItems = 0;
for (const [id, w] of want) {
  const rs = [...byCard.values()].find(x => lidP(x[0]) === id);
  if (!rs) continue;
  const f = path.join(root, 'p', id, 'index.html');
  if (!fs.existsSync(f)) continue;
  const h = fs.readFileSync(f, 'utf8');
  if (/http-equiv="refresh"/.test(h)) continue;
  const items = [];
  for (const d of rs) for (const it of String(d['الخدمات'] || '').split(/[،,·]\s*/).map(x => x.trim()).filter(Boolean)) items.push(it);
  if (!items.length) continue;
  svcCards++; svcItems += items.length;
  if (!h.includes('class="csvc"')) { svcBad.push(id + ' ' + w.name + ' (مفيش قسم الخدمات)'); continue; }
  const miss = [...new Set(items)].filter(it => !h.includes(it.replace(/&/g, '&amp;').replace(/</g, '&lt;')));
  if (miss.length) svcBad.push(id + ' ' + w.name + ' (خدمات ناقصة: ' + miss.join(' / ') + ')');
}
if (svcBad.length) fail('الخدمات مش مطابقة لـ data.csv (' + svcBad.length + '): ' + svcBad.slice(0, 5).join(' | ') + ' — شغّل node tools/gen-pages.mjs --repo . --out .');
ok('الخدمات مطابقة لـ data.csv (' + svcCards + ' كارت، ' + svcItems + ' خدمة)');

// ---- أرقام الفروع المتحققة (branch-phones.json): مشفّرة، والعنوان لازم يطابق، والصفحة لازم تعرضها ----
const BPHF = path.join(root, 'branch-phones.json');
let bphOk = 0, bphCards = 0;
if (fs.existsSync(BPHF)) {
  let B = null;
  try { B = JSON.parse(fs.readFileSync(BPHF, 'utf8')); } catch (e) { fail('branch-phones.json مش JSON صالح: ' + e.message); }
  const dec = v => {
    try {
      let t = String(v || '').replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '=';
      const b = Buffer.from(t, 'base64'); let o = '';
      for (let i = 0; i < b.length; i++) o += String.fromCharCode(b[i] ^ 'miadak'.charCodeAt(i % 'miadak'.length));
      return o;
    } catch (e) { return ''; }
  };
  const bad = [];
  for (const id of Object.keys(B)) {
    if (id.startsWith('_')) continue;
    const rs = [...byCard.values()].find(x => lidP(x[0]) === id);
    if (!rs) { bad.push(id + ' (كارت مش موجود)'); continue; }
    bphCards++;
    const f = path.join(root, 'p', id, 'index.html');
    const h = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
    for (const addr of Object.keys(B[id])) {
      const enc = B[id][addr];
      const n = dec(enc);
      if (!/^[0-9]{7,15}(\/[0-9]{7,15})*$/.test(n)) { bad.push(id + ' / ' + addr + ' (قيمة مش مشفّرة صح)'); continue; }
      if (!rs.some(d => String(d['العنوان'] || '').trim() === addr)) { bad.push(id + ' / ' + addr + ' (العنوان مش في الداتا)'); continue; }
      if (h && !h.includes('data-ph="' + enc + '"')) { bad.push(id + ' / ' + addr + ' (الصفحة مش بتعرضه)'); continue; }
      bphOk++;
    }
  }
  if (bad.length) fail('أرقام الفروع مش مظبوطة (' + bad.length + '): ' + bad.slice(0, 4).join(' | ') + ' — شغّل node tools/gen-pages.mjs --repo . --out .');
  ok('أرقام الفروع المتحققة سليمة (' + bphOk + ' فرع في ' + bphCards + ' كارت)');
}

// ---- إشعارات التطبيق (push.json): تسلسل الـ id سليم + مفيش إشعار اتمسح ----
function pushTool(args) {
  return execFileSync('node', [path.join(root, 'tools/push.mjs'), ...args], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}
try { pushTool(['--check']); }
catch (e) { fail('push.json مش سليم: ' + String((e.stderr || e.stdout || e.message)).trim().slice(0, 300)); }
try { pushTool(['--guard']); }
catch (e) { fail('حماية الإشعارات: ' + String((e.stderr || e.stdout || e.message)).trim().slice(0, 300)); }
ok('إشعارات التطبيق سليمة (تسلسل الـ id متزايد، ومفيش إشعار اتمسح)');


// ---- الهيد الموحّد في كل الصفحات: أيقونات + og:site_name + og:image + بيانات WebSite ----
const ICON_FILES = ['favicon.ico', 'favicon-32.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'og.jpg', 'manifest.json'];
const missIcon = ICON_FILES.filter(f => !fs.existsSync(path.join(root, f)));
if (missIcon.length) fail('ملفات الأيقونات/صورة المشاركة ناقصة في جذر الموقع: ' + missIcon.join(', '));
function* walkHtml(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!['.git', 'node_modules', 'tools', 'photos', 'i', 'test'].includes(e.name)) yield* walkHtml(path.join(dir, e.name)); }
    else if (e.name.endsWith('.html')) yield path.join(dir, e.name);
  }
}
const headBad = [];
let headCount = 0;
for (const f of walkHtml(root)) {
  const h = fs.readFileSync(f, 'utf8');
  if (/http-equiv="refresh"/.test(h) || (h.length < 1500 && !/<footer/i.test(h))) continue;
  headCount++;
  const rel = path.relative(root, f).split(path.sep).join('/');
  const kids = rel.startsWith('kids/');
  const need = [];
  if (!kids && !/rel="icon" href="\/favicon\.ico"/.test(h)) need.push('favicon');
  if (!/og:site_name" content="ميعادك"/.test(h)) need.push('og:site_name');
  if (!/og:image" content="https:\/\/atebba-misr-eg\.github\.io\/og\.jpg(\?v=\d+)?"/.test(h)) need.push('og:image');
  if (!/"@type":"WebSite"/.test(h)) need.push('WebSite JSON-LD');
  if (/دليل أطباء مصر/.test(h)) need.push('الاسم القديم في الهيد');
  if (need.length) headBad.push(rel + ' (' + need.join('+') + ')');
}
if (headBad.length) fail('صفحات ناقصة في الهيد (' + headBad.length + '): ' + headBad.slice(0, 5).join(' | ') + ' — شغّل node tools/head-seo.mjs --write');
ok('الهيد موحّد في ' + headCount + ' صفحة (أيقونات + og:site_name + og:image + WebSite JSON-LD)');

// ---- لينكات داخلية في كل صفحة كارت: /all/ + ٤ كروت قريبة على الأقل + تخصصه/مدينته ----
const { loadCfg } = await import('./famlib.mjs');
const F = loadCfg(root);
const rowById = new Map();
for (const rs of byCard.values()) rowById.set(lidP(rs[0]), rs[0]);
const relBad = [];
let relOk = 0;
for (const [id] of want) {
  const f = path.join(root, 'p', id, 'index.html');
  if (!fs.existsSync(f)) continue;
  const h = fs.readFileSync(f, 'utf8');
  if (/http-equiv="refresh"/.test(h)) continue;
  const block = (h.match(/<nav class="rel"[\s\S]*?<\/nav>/) || [''])[0];
  const others = new Set([...h.matchAll(/href="\/p\/([^"\/]+)\//g)].map(m => m[1]).filter(x => x !== id));
  const d0 = rowById.get(id);
  const f0 = d0 ? F.famOfRow(d0) : null;
  const area0 = d0 ? F.canonArea(d0['المنطقة']) : null;
  const specPage = f0 && area0 ? F.famAreaUrl(f0.key, area0) : null;
  const cityPage = area0 ? F.areaPageUrl(area0) : null;
  const need = [];
  if (!/href="https:\/\/atebba-misr-eg\.github\.io\/all\/"/.test(block)) need.push('/all/');
  if (others.size < 4) need.push('كروت قريبة(' + others.size + ')');
  if ((specPage || cityPage) && !/href="https:\/\/atebba-misr-eg\.github\.io\/(s\/|d\/|[a-z0-9\-]+\.html)/.test(block)) need.push('لينك التخصص/المدينة');
  if (need.length) relBad.push(id + ' (' + need.join('+') + ')'); else relOk++;
}
if (relBad.length) fail('صفحات كروت ناقصة لينكات داخلية (' + relBad.length + '): ' + relBad.slice(0, 5).join(' | ') + ' — شغّل node tools/gen-pages.mjs --repo . --out .');
ok('لينكات داخلية في ' + relOk + ' صفحة كارت (/all/ + كروت قريبة + تخصص/مدينة)');

ok('PASS: ' + r.cards + ' كارت (' + r.calls + ' زرار شغال، ' + r.calloffs + ' رمادى)، ' + r.vip + ' مميز، ' + r.ads + ' إعلان - ينفع تنشر');
process.exit(0);
