// بيحدد أي كارت يتفهرس وأي كارت لأ — القاعدة محسوبة من data.csv نفسها كل تشغيل.
// فيه (نبذة) أو (مواعيد العمل) أو (الخدمات) بقيمة حقيقية  → index,follow
// عليه إعلان/باقة/مميز                                → index,follow دايمًا
// غير كده                                             → noindex,follow
// القيم زي "غير متاح حاليًا" أو "-" مش بيانات وبتتحسب فاضي.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DRY = process.env.DRY_RUN === '1';
const CSV = path.join(ROOT, 'data.csv');
const P = path.join(ROOT, 'p');

function parseCSV(t) {
  const rows = []; let f = [], cur = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; }
      else cur += c;
    } else {
      if (c === '"') q = true;
      else if (c === ',') { f.push(cur); cur = ''; }
      else if (c === '\n') { f.push(cur); rows.push(f); f = []; cur = ''; }
      else if (c !== '\r') cur += c;
    }
  }
  if (cur || f.length) { f.push(cur); rows.push(f); }
  return rows;
}

const PLACEHOLDER = new Set(['غير متاح حاليًا', 'غير متاح حاليا', 'غير متاح', '-', '—', 'لا', 'لا يوجد', 'مش متاح', 'لايوجد']);
const real = (v) => {
  const t = (v || '').trim();
  return t.length > 0 && !PLACEHOLDER.has(t);
};

const rows = parseCSV(fs.readFileSync(CSV, 'utf8').replace(/^\uFEFF/, ''));
const head = rows[0];
const col = (n) => head.indexOf(n);
const iName = col('الاسم'), iAbout = col('نبذة'), iHours = col('مواعيد العمل'),
  iSvc = col('الخدمات'), iPack = col('الباقة'), iFeat = col('مميز'), iSub = col('اشتراك_الى');

const flags = new Map();
for (const r of rows.slice(1)) {
  const name = (r[iName] || '').trim();
  if (!name) continue;
  const hasData = [(r[iAbout] || ''), (r[iHours] || ''), (r[iSvc] || '')].some(real);
  const paid = [(r[iPack] || ''), (r[iFeat] || ''), (r[iSub] || '')].some((v) => v.trim());
  flags.set(name, { hasData, paid });
}

const stats = { pages: 0, indexable: 0, blocked: 0, untouched: 0, changed: 0 };

for (const id of fs.readdirSync(P)) {
  const file = path.join(P, id, 'index.html');
  if (!fs.existsSync(file)) continue;
  stats.pages++;
  const html = fs.readFileSync(file, 'utf8');

  const ld = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
  let name = '';
  try { name = (JSON.parse(ld[1]).name || '').trim(); } catch { }
  const rec = flags.get(name);
  if (!rec) { stats.untouched++; continue; }

  const shouldIndex = rec.hasData || rec.paid;
  if (shouldIndex) stats.indexable++; else stats.blocked++;

  const want = shouldIndex ? 'index,follow' : 'noindex,follow';
  const meta = '<meta name="robots" content="' + want + '">';
  let next;
  if (/<meta name="robots"[^>]*>/.test(html)) next = html.replace(/<meta name="robots"[^>]*>/, meta);
  else next = html.replace('</head>', meta + '</head>');
  if (next !== html) {
    stats.changed++;
    if (!DRY) fs.writeFileSync(file, next);
  }
}

console.log(JSON.stringify(stats));
