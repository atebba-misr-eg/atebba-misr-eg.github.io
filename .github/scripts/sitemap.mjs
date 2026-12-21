// يبني sitemap.xml من صفحات الموقع نفسها، ويحافظ على تاريخ آخر تعديل حقيقي لكل صفحة.
// بيتشغل من GitHub Actions (يومي + مع أي نشر). مفيش أي مكتبات خارجية.
//
// اللي بيدخل الـsitemap:
//   /                      الرئيسية
//   /<name>.html           صفحات الروت (التخصص × المنطقة)
//   /all/                  كل الكروت
//   /d/<area>.html         صفحات المحافظة/المركز
//   /s/<spec>/<area>.html  صفحات التخصص × المنطقة
//   /p/<id>/               صفحات الكروت
// وأي صفحة فيها <meta name="robots" content="noindex..."> بتتشال أوتوماتيك.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const BASE = 'https://atebba-misr-eg.github.io';
const STATE_FILE = path.join(ROOT, '.github', 'sitemap-state.json');
const OUT_FILE = path.join(ROOT, 'sitemap.xml');
const DRY = process.env.DRY_RUN === '1';

// صفحات مش صفحات محتوى
const DENY_FILES = new Set(['print.html', '_t2.html', '404.html']);

const today = new Date().toISOString().slice(0, 10);

function isNoindex(file) {
  try {
    const head = fs.readFileSync(file, 'utf8').slice(0, 20000);
    return /<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(head);
  } catch {
    return true;
  }
}

function hashOf(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 16);
}

const pages = [];
function addPage(url, file) {
  if (DENY_FILES.has(path.basename(file))) return;
  if (isNoindex(file)) return;
  pages.push({ url, file });
}

// 1) صفحات الروت
for (const name of fs.readdirSync(ROOT)) {
  if (!name.endsWith('.html')) continue;
  const file = path.join(ROOT, name);
  if (!fs.statSync(file).isFile()) continue;
  addPage(name === 'index.html' ? '/' : `/${name}`, file);
}

// 2) /all/
const allIndex = path.join(ROOT, 'all', 'index.html');
if (fs.existsSync(allIndex)) addPage('/all/', allIndex);

// 3) /d/<area>.html و /s/<spec>/<area>.html
for (const dirName of ['d', 's']) {
  const dir = path.join(ROOT, dirName);
  if (!fs.existsSync(dir)) continue;
  for (const child of fs.readdirSync(dir)) {
    const p = path.join(dir, child);
    const st = fs.statSync(p);
    if (st.isFile() && child.endsWith('.html')) {
      addPage(`/${dirName}/${child}`, p);
    } else if (st.isDirectory() && dirName === 's') {
      for (const g of fs.readdirSync(p)) {
        const gp = path.join(p, g);
        if (fs.statSync(gp).isFile() && g.endsWith('.html')) addPage(`/s/${child}/${g}`, gp);
      }
    }
  }
}

// 4) صفحات الكروت
const pDir = path.join(ROOT, 'p');
if (fs.existsSync(pDir)) {
  for (const id of fs.readdirSync(pDir)) {
    const f = path.join(pDir, id, 'index.html');
    if (fs.existsSync(f)) addPage(`/p/${id}/`, f);
  }
}

// حالة آخر تعديل لكل صفحة
let raw = {};
try { raw = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch {}
const state = raw && raw.urls ? raw.urls : raw;
const prevPages = (raw && raw.pages) || 0;

const nextState = {};
const changed = [];
const urls = pages.map(({ url, file }) => {
  const h = hashOf(file);
  const prev = state[url];
  const lastmod = prev && prev.h === h && prev.d ? prev.d : today;
  if (!prev || prev.h !== h) changed.push(url);
  nextState[url] = { h, d: lastmod };
  return { url, lastmod };
});

urls.sort((a, b) => (a.url === '/' ? -1 : b.url === '/' ? 1 : a.url.localeCompare(b.url, 'en')));

// حماية: لو عدد الصفحات قل بشكل غريب، منكتبش حاجة (نفس فلسفة فحص النشر)
if (prevPages > 100 && pages.length < prevPages * 0.9) {
  console.error(`ABORT: عدد صفحات الموقع نزل من ${prevPages} لـ ${pages.length}. مش هكتب sitemap.`);
  process.exit(1);
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${BASE}${u.url}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;

if (!DRY) {
  fs.writeFileSync(OUT_FILE, xml);
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify({ pages: pages.length, urls: nextState }) + '\n');
}

console.log(`sitemap: ${urls.length} صفحة، ${changed.length} صفحة اتغيرت${DRY ? ' (تجربة، مفيش كتابة)' : ''}`);

// IndexNow: بيبلّغ بينج وياندكس وسيزنام بالصفحات الجديدة/المتغيرة. جوجل مش منهم.
const keyFile = fs.readdirSync(ROOT).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (keyFile && changed.length && !DRY) {
  const key = keyFile.replace(/\.txt$/, '');
  const list = changed.slice(0, 500).map((u) => `${BASE}${u}`);
  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: 'atebba-misr-eg.github.io',
        key,
        keyLocation: `${BASE}/${keyFile}`,
        urlList: list,
      }),
    });
    console.log(`IndexNow: ${res.status} (${list.length} رابط)`);
  } catch (e) {
    console.log(`IndexNow فشل: ${e.message}`);
  }
} else {
  console.log('IndexNow: مفيش صفحات جديدة');
}
