// يبني sitemap.xml من صفحات الموقع نفسها ويحافظ على تاريخ آخر تعديل حقيقي.
// الحماية: بتقارن عدد صفحات المحتوى اللي اتبنت على الديسك، مش عدد روابط الـsitemap،
// لأن روابط الـsitemap بتتغير مع سياسة الفهرسة (noindex) والعدد ده هو اللي المفروض يبقى ثابت.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const BASE = 'https://atebba-misr-eg.github.io';
const STATE = path.join(ROOT, '.github', 'sitemap-state.json');
const OUT = path.join(ROOT, 'sitemap.xml');
const DRY = process.env.DRY_RUN === '1';
const DENY = new Set(['print.html', '_t2.html', '404.html']);
const today = new Date().toISOString().slice(0, 10);

const isNoindex = (f) => {
  try { return /<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(fs.readFileSync(f, 'utf8').slice(0, 20000)); }
  catch { return true; }
};
const hashOf = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 16);

const all = [];
const add = (url, file) => { if (!DENY.has(path.basename(file))) all.push({ url, file }); };

for (const n of fs.readdirSync(ROOT)) {
  if (!n.endsWith('.html')) continue;
  const f = path.join(ROOT, n);
  if (fs.statSync(f).isFile()) add(n === 'index.html' ? '/' : '/' + n, f);
}
const allIdx = path.join(ROOT, 'all', 'index.html');
if (fs.existsSync(allIdx)) add('/all/', allIdx);
for (const d of ['d', 's']) {
  const dir = path.join(ROOT, d);
  if (!fs.existsSync(dir)) continue;
  for (const c of fs.readdirSync(dir)) {
    const p = path.join(dir, c);
    const st = fs.statSync(p);
    if (st.isFile() && c.endsWith('.html')) add('/' + d + '/' + c, p);
    else if (st.isDirectory() && d === 's') {
      for (const g of fs.readdirSync(p)) {
        const gp = path.join(p, g);
        if (fs.statSync(gp).isFile() && g.endsWith('.html')) add('/s/' + c + '/' + g, gp);
      }
    }
  }
}
const pd = path.join(ROOT, 'p');
if (fs.existsSync(pd)) {
  for (const id of fs.readdirSync(pd)) {
    const f = path.join(pd, id, 'index.html');
    if (fs.existsSync(f)) add('/p/' + id + '/', f);
  }
}

const pages = all.filter((x) => !isNoindex(x.file));

let raw = {};
try { raw = JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch {}
const state = raw && raw.urls ? raw.urls : raw;
const prevPages = (raw && raw.pages) || 0;

if (prevPages > 100 && all.length < prevPages * 0.9) {
  console.error('ABORT: عدد صفحات المحتوى نزل من ' + prevPages + ' لـ ' + all.length);
  process.exit(1);
}

const next = {};
const changed = [];
const urls = pages.map(({ url, file }) => {
  const h = hashOf(file);
  const prev = state[url];
  const lastmod = prev && prev.h === h && prev.d ? prev.d : today;
  if (!prev || prev.h !== h) changed.push(url);
  next[url] = { h, d: lastmod };
  return { url, lastmod };
});

urls.sort((a, b) => (a.url === '/' ? -1 : b.url === '/' ? 1 : a.url.localeCompare(b.url, 'en')));

const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + urls.map((u) => '<url><loc>' + BASE + u.url + '</loc><lastmod>' + u.lastmod + '</lastmod></url>').join('\n')
  + '\n</urlset>\n';

if (!DRY) {
  fs.writeFileSync(OUT, xml);
  fs.mkdirSync(path.dirname(STATE), { recursive: true });
  fs.writeFileSync(STATE, JSON.stringify({ pages: all.length, urls: next }) + '\n');
}

console.log('sitemap: ' + urls.length + ' رابط، صفحات المحتوى ' + all.length + '، اتغير ' + changed.length);

const keyFile = fs.readdirSync(ROOT).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (keyFile && changed.length && !DRY) {
  const key = keyFile.replace(/\.txt$/, '');
  const list = changed.slice(0, 500).map((u) => BASE + u);
  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: 'atebba-misr-eg.github.io', key, keyLocation: BASE + '/' + keyFile, urlList: list }),
    });
    console.log('IndexNow: ' + res.status + ' (' + list.length + ')');
  } catch (e) { console.log('IndexNow failed: ' + e.message); }
}
