// Builds the static internal-link footer block from tools/seo-pages.json and injects it
// into every HTML page in the repo root, and writes specialties.html (كل التخصصات).
// Idempotent: the block lives between <!--seo-links-start--> and <!--seo-links-end-->.
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const BASE = 'https://atebba-misr-eg.github.io/';
const groups = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/seo-pages.json'), 'utf8'));
// عدد الكروت + صفحات /p/ (لازم تدخل السايت ماب، وإلا السكربت يمسحها)
const pDir = path.join(ROOT, 'p');
const pIds = fs.existsSync(pDir) ? fs.readdirSync(pDir).filter(d => {
  const f = path.join(pDir, d, 'index.html');
  return fs.statSync(path.join(pDir, d)).isDirectory() && fs.existsSync(f) && !/http-equiv="refresh"/.test(fs.readFileSync(f, 'utf8'));
}) : [];
const CARD_COUNT = pIds.length;

const CSS = `<style id="seo-links-css">
.seo-links{max-width:900px;margin:28px auto 0;padding:24px 16px 38px;border-top:1px solid #e1ebe9;background:#f3f7f6;font-family:Tahoma,Arial,sans-serif;direction:rtl;text-align:right;box-sizing:border-box}
.seo-links *{box-sizing:border-box}
.seo-links h2{margin:0 0 10px;font-size:18px;color:#0f766e}
.seo-links h3{margin:18px 0 8px;font-size:15px;color:#0b5f58}
.seo-links ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.seo-links li{margin:0;padding:0}
.seo-links a{display:inline-block;padding:8px 13px;border:1px solid #d7e6e2;border-radius:999px;background:#fff;color:#0b5f58;font-size:13.5px;line-height:1.55;text-decoration:none;font-weight:700}
.seo-links a:hover,.seo-links a:focus{border-color:#0f766e;color:#0f766e}
.seo-links .seo-all,.seo-links .seo-home{display:inline-block;margin:0 0 6px;padding:9px 16px;border-radius:12px;font-size:14px;font-weight:800;text-decoration:none}
.seo-links .seo-all{background:#0f766e;color:#fff;border:0;font-family:inherit;cursor:pointer}
.seo-links .seo-all .ar{font-size:12px;margin-inline-start:6px;display:inline-block;transition:transform .18s}
.seo-links .seo-all[aria-expanded="true"] .ar{transform:rotate(180deg)}
.seo-links .seo-list{margin-top:8px}.seo-links .seo-list[hidden]{display:none}
.seo-links .seo-home{background:#fff;color:#0b5f58;border:1px solid #d7e6e2;margin-inline-end:6px}
.seo-links .seo-more{display:block;width:100%;margin:14px 0 0;padding:11px;border:2px solid #0f766e;border-radius:12px;background:#fff;color:#0f766e;font-weight:800;font-size:14px;font-family:inherit;cursor:pointer}
@media(max-width:430px){.seo-links{padding:20px 12px 30px}.seo-links h2{font-size:17px}.seo-links h3{font-size:14px}.seo-links a{font-size:12.5px;padding:7px 11px;line-height:1.5}}
</style>`;

function listFor(currentSlug) {
  return groups.map(g => {
    const items = g.items.filter(it => it.slug && it.slug !== currentSlug);
    if (!items.length) return '';
    return `  <h3>${g.city}</h3>\n  <ul>\n` + items.map(it =>
      `    <li><a href="${BASE}${it.slug ? it.slug + '.html' : ''}">${it.label}</a></li>`
    ).join('\n') + '\n  </ul>';
  }).filter(Boolean).join('\n');
}

function blockFor(currentSlug) {
  const nav = [];
  if (currentSlug !== '') nav.push(`<a class="seo-home" href="${BASE}">الرئيسية</a>`);
  nav.push(`<a class="seo-home" href="${BASE}all/">كل الكروت (${CARD_COUNT})</a>`);
  if (currentSlug !== 'specialties') nav.push(`<button class="seo-all" type="button" id="seo-all-btn" aria-expanded="false" aria-controls="seo-list">كل التخصصات والمناطق <span class="ar" aria-hidden="true">▾</span></button>`);
  const all = nav.length ? '  ' + nav.join(' ') + '\n' : '';
  const toggle = currentSlug === 'specialties' ? '' : "\n<script id=\"seo-more\">(function(){var b=document.getElementById('seo-all-btn'),l=document.getElementById('seo-list');if(!b||!l)return;b.addEventListener('click',function(){var o=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',o?'false':'true');l.hidden=o})})();<\/script>";
  if (currentSlug === 'specialties') {
    return `<!--seo-links-start-->\n${CSS}\n<section class="seo-links" aria-label="كل صفحات دليل ميعادك">\n  <h2>كل صفحات دليل ميعادك</h2>\n${all}${listFor(currentSlug)}\n</section>\n<!--seo-links-end-->`;
  }
  return `<!--seo-links-start-->\n${CSS}\n<section class="seo-links" aria-label="كل صفحات دليل ميعادك">\n  <h2>كل صفحات دليل ميعادك</h2>\n${all}<div class="seo-list" id="seo-list" hidden>\n${listFor(currentSlug)}\n  <a href="${BASE}specialties.html">صفحة كل التخصصات والمناطق</a>\n</div>${toggle}\n</section>\n<!--seo-links-end-->`;
}

const START = '<!--seo-links-start-->';
const END = '<!--seo-links-end-->';

function inject(file, slug) {
  let html = fs.readFileSync(file, 'utf8');
  const block = blockFor(slug);
  const i = html.indexOf(START), j = html.indexOf(END);
  if (i !== -1 && j !== -1 && j > i) {
    html = html.slice(0, i) + block + html.slice(j + END.length);
  } else {
    const k = html.lastIndexOf('<footer');
    if (k === -1) throw new Error('no <footer in ' + file);
    html = html.slice(0, k) + block + '\n' + html.slice(k);
  }
  fs.writeFileSync(file, html);
}

const pages = fs.readdirSync(ROOT).filter(f => f.endsWith('.html')).sort();

// صفحات /s/<spec>/<area>.html المولّدة (تخصص × مركز): بتتضاف لصفحة كل التخصصات والـsitemap،
// من غير ما تغيّر بلوك اللينكات في باقي الصفحات.
const extra = [];
const sDir = path.join(ROOT, 's');
if (fs.existsSync(sDir)) {
  for (const spec of fs.readdirSync(sDir).sort()) {
    const specDir = path.join(sDir, spec);
    if (!fs.statSync(specDir).isDirectory()) continue;
    for (const f of fs.readdirSync(specDir).filter(x => x.endsWith('.html')).sort()) {
      const html = fs.readFileSync(path.join(specDir, f), 'utf8');
      const h1 = ((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '').replace(/<[^>]+>/g, '').trim();
      const m = h1.match(/^(.*?)\s*في\s*([^،]+)(?:،.*)?$/);
      if (!m) continue;
      const noindex = /<meta name="robots" content="noindex/.test(html);
      extra.push({ city: m[2].trim(), label: h1.replace(/،.*$/, '').trim(), url: 's/' + spec + '/' + f, noindex });
    }
  }
}
const hubGroups = groups.map(g => ({ city: g.city, items: g.items.filter(i => i.slug).map(i => ({ label: i.label, url: i.slug + '.html' })) }));
for (const e of extra) {
  let g = hubGroups.find(x => x.city === e.city);
  if (!g) { g = { city: e.city, items: [] }; hubGroups.push(g); }
  if (!g.items.some(i => i.label === e.label)) g.items.push({ label: e.label, url: e.url });
}
for (const g of hubGroups) g.items.sort((a, b) => a.label.localeCompare(b.label, 'ar'));
const totalPages = hubGroups.reduce((n, g) => n + g.items.length, 0);
for (const f of pages) {
  const full = path.join(ROOT, f);
  // صفحات التحويل (redirect) مش بنحط فيها بلوك لينكات
  if (/http-equiv="refresh"/.test(fs.readFileSync(full, 'utf8'))) continue;
  const slug = f === 'index.html' ? '' : f.replace(/\.html$/, '');
  inject(full, slug);
}

function hub() {
  const body = hubGroups.map(g => {
    if (!g.items.length) return '';
    return `<section class="grp"><h3>${g.city} <span class="n">${g.items.length}</span></h3><div class="pills">` +
      g.items.map(it => `<a href="${it.url}">${it.label}</a>`).join('') +
      `</div></section>`;
  }).filter(Boolean).join('\n');
  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>كل التخصصات والمناطق | ميعادك</title>
<meta name="description" content="كل صفحات دليل ميعادك: التخصصات والمناطق في الشرقية والإسماعيلية وبورسعيد، بأسماء الأطباء والمعامل والصيدليات والعناوين.">
<link rel="canonical" href="${BASE}specialties.html">
<meta property="og:type" content="website"><meta property="og:locale" content="ar_EG"><meta property="og:title" content="كل التخصصات والمناطق | ميعادك"><meta property="og:description" content="كل صفحات دليل ميعادك: التخصصات والمناطق في الشرقية والإسماعيلية وبورسعيد."><meta property="og:url" content="${BASE}specialties.html">
<meta name="theme-color" content="#0f766e">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"CollectionPage","name":"كل التخصصات والمناطق | ميعادك","url":"${BASE}specialties.html","breadcrumb":{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"ميعادك","item":"${BASE}"},{"@type":"ListItem","position":2,"name":"كل التخصصات والمناطق","item":"${BASE}specialties.html"}]}}</script>
<style>
:root{--g:#0f766e;--g2:#0b5f58;--ink:#14302c;--mut:#5f7471;--bg:#f3f7f6;--line:#e1ebe9}
*{box-sizing:border-box}body{margin:0;font-family:Tahoma,Arial,sans-serif;background:var(--bg);color:var(--ink);line-height:1.8}a{color:inherit}
header{text-align:center;color:#fff;padding:18px 18px 30px;border-radius:0 0 34px 34px;background:radial-gradient(circle at 12% 18%,#ffffff22 0,transparent 42%),linear-gradient(160deg,#08524c 0%,#0f766e 58%,#14917f 100%)}
.brand{display:inline-flex;align-items:center;gap:8px;text-decoration:none;font-weight:800;font-size:22px;color:#fff}
.logo{width:32px;height:32px;border-radius:10px;background:#fff;display:grid;place-items:center}
header h1{margin:14px 0 4px;font-size:21px;line-height:1.5}header p{margin:0;color:#d5ece8;font-size:14px}
main{max-width:820px;margin:0 auto;padding:14px 14px 10px;position:relative}
.allbtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border:0;border-radius:14px;padding:13px 16px;font:inherit;font-size:16px;font-weight:800;color:#fff;background:linear-gradient(135deg,#13897e,#0f766e);box-shadow:0 6px 16px #0f766e33;cursor:pointer}
.allbtn .ar{font-size:12px;opacity:.9;transition:transform .18s}
.allbtn[aria-expanded="true"] .ar{transform:rotate(180deg)}
#alllist{margin-top:10px}
.grp{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:6px;box-shadow:0 1px 4px #0f2f2c0a}
.grp h3{margin:0 0 7px;font-size:13.5px;color:var(--g2);display:flex;align-items:center;gap:6px}
.grp h3 .n{font-size:11px;color:var(--mut);font-weight:700;background:#f3f7f6;border-radius:999px;padding:0 7px}
.pills{display:flex;flex-wrap:wrap;gap:6px}
.pills a{display:inline-block;padding:5px 10px;border:1px solid var(--line);border-radius:999px;background:#f7fbfa;color:var(--g2);font-size:12.5px;font-weight:700;text-decoration:none;line-height:1.6}
.pills a:hover,.pills a:focus{border-color:var(--g)}
footer{margin-top:26px;padding:26px 18px 34px;background:#0b3f3b;color:#b6d3ce;border-radius:30px 30px 0 0;text-align:center;font-size:14px}
footer a{display:inline-block;margin:4px;padding:8px 14px;border-radius:10px;background:#ffffff1a;color:#fff;text-decoration:none;font-weight:700;font-size:13px}
@media(max-width:430px){.allbtn{font-size:15px;padding:12px 14px}.pills a{font-size:12px;padding:5px 9px}.grp{padding:9px 10px}}
</style></head><body>
<header><a class="brand" href="${BASE}"><span class="logo"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h5l2.5-6 4 12 2.5-6H22"/></svg></span>ميعادك</a><h1>كل التخصصات والمناطق</h1><p>${totalPages} صفحة في دليل ميعادك</p><p style="margin-top:8px"><a href="${BASE}all/" style="color:#fff;font-weight:800;text-decoration:underline">كل الكروت (${CARD_COUNT}) ←</a></p></header>
<main>
<button class="allbtn" type="button" id="allbtn" aria-expanded="false" aria-controls="alllist">كل التخصصات والمناطق <span class="ar" aria-hidden="true">▾</span></button>
<div id="alllist" hidden>
${body}
</div>
</main>
<footer><b style="color:#fff">ميعادك</b> | دليل أطباء مصر<br>البيانات بتتحدث من أصحابها وممكن تكون قديمة، اتأكد قبل ما تروح.<br><a href="${BASE}">الرئيسية</a><div class="socrow" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;max-width:360px;margin:10px auto 6px"><a href="https://www.instagram.com/miadakeg/" target="_blank" rel="noopener" aria-label="انستجرام" title="انستجرام" style="display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:8px 2px;min-height:40px;border-radius:10px;font-weight:bold;font-size:11px;text-decoration:none;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.18);background:radial-gradient(circle at 30% 107%,#fdf497 0%,#fdf497 5%,#fd5949 45%,#d6249f 60%,#285AEB 90%);color:#fff"><svg width="17" height="17" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 4.2c2.5 0 2.8 0 3.8.1.9 0 1.4.2 1.7.3.4.2.7.4.9.6.3.3.5.5.6.9.2.3.3.8.4 1.7 0 1 .1 1.3.1 3.8s0 2.8-.1 3.8c0 .9-.2 1.4-.3 1.7-.2.4-.4.7-.6.9-.3.3-.5.5-.9.6-.3.2-.8.3-1.7.4-1 0-1.3.1-3.8.1s-2.8 0-3.8-.1c-.9 0-1.4-.2-1.7-.3-.4-.2-.7-.4-.9-.6-.3-.3-.5-.5-.6-.9-.2-.3-.3-.8-.4-1.7 0-1-.1-1.3-.1-3.8s0-2.8.1-3.8c0-.9.2-1.4.3-1.7.2-.4.4-.7.6-.9.3-.3.5-.5.9-.6.3-.2.8-.3 1.7-.4 1 0 1.3-.1 3.8-.1m0-1.6c-2.5 0-2.9 0-3.9.1-1 0-1.7.2-2.3.4-.6.3-1.1.6-1.6 1.1-.5.5-.8 1-1.1 1.6-.2.6-.4 1.3-.4 2.3-.1 1-.1 1.4-.1 3.9s0 2.9.1 3.9c0 1 .2 1.7.4 2.3.3.6.6 1.1 1.1 1.6.5.5 1 .8 1.6 1.1.6.2 1.3.4 2.3.4 1 .1 1.4.1 3.9.1s2.9 0 3.9-.1c1 0 1.7-.2 2.3-.4.6-.3 1.1-.6 1.6-1.1.5-.5.8-1 1.1-1.6.2-.6.4-1.3.4-2.3.1-1 .1-1.4.1-3.9s0-2.9-.1-3.9c0-1-.2-1.7-.4-2.3-.3-.6-.6-1.1-1.1-1.6-.5-.5-1-.8-1.6-1.1-.6-.2-1.3-.4-2.3-.4-1-.1-1.4-.1-3.9-.1m0 4.4a5 5 0 1 0 0 10 5 5 0 0 0 0-10m0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4m5.2-9.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4"/></svg>انستجرام</a><a href="https://www.facebook.com/share/19rGqZN1kr/?mibextid=wwXIfr" target="_blank" rel="noopener" aria-label="فيسبوك" title="فيسبوك" style="display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:8px 2px;min-height:40px;border-radius:10px;font-weight:bold;font-size:11px;text-decoration:none;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.18);background:#1877F2;color:#fff"><svg width="17" height="17" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M13.5 21v-7.2h2.6l.4-3h-3V9c0-.9.3-1.5 1.5-1.5h1.6V4.8c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2v2.1H7.5v3h2.7V21h3.3z"/></svg>فيسبوك</a><a href="https://www.youtube.com/@miadakeg" target="_blank" rel="noopener" aria-label="يوتيوب" title="يوتيوب" style="display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:8px 2px;min-height:40px;border-radius:10px;font-weight:bold;font-size:11px;text-decoration:none;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.18);background:#FF0000;color:#fff"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M21.6 7.2c-.2-.9-.9-1.6-1.8-1.8C18 5 12 5 12 5s-6 0-7.8.4c-.9.2-1.6.9-1.8 1.8C2 9 2 12 2 12s0 3 .4 4.8c.2.9.9 1.6 1.8 1.8C6 19 12 19 12 19s6 0 7.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.8.4-4.8.4-4.8s0-3-.4-4.8z"/><path fill="#FF0000" d="M10 15V9l5.2 3L10 15z"/></svg>يوتيوب</a><a href="https://www.tiktok.com/@miadakeg" target="_blank" rel="noopener" aria-label="تيك توك" title="تيك توك" style="display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:8px 2px;min-height:40px;border-radius:10px;font-weight:bold;font-size:11px;text-decoration:none;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.18);background:#010101;color:#fff"><svg width="17" height="17" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M16.6 5.8c.9.7 1.9 1.1 3.1 1.2v2.7c-1.2 0-2.3-.4-3.2-1v6.1c0 3-2.4 5.4-5.4 5.4S5.7 17.8 5.7 14.8s2.4-5.4 5.4-5.4c.3 0 .6 0 .9.1v2.8c-.3-.1-.6-.2-.9-.2-1.5 0-2.7 1.2-2.7 2.7s1.2 2.7 2.7 2.7 2.7-1.2 2.7-2.7V3h2.8c0 1 .2 1.9.7 2.8z"/></svg>تيك توك</a></div><br><span style="font-size:12px">جميع الحقوق محفوظة © 2026 M&amp;Y Group</span></footer>
<script>
(function(){var b=document.getElementById('allbtn'),l=document.getElementById('alllist');if(!b||!l)return;
b.addEventListener('click',function(){var open=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',open?'false':'true');l.hidden=open;});})();
</script>
</body></html>
`;
}
fs.writeFileSync(path.join(ROOT, 'specialties.html'), hub());

// 3) sitemap: homepage + hub + every inner page, all lastmod today
const today = new Date().toISOString().slice(0, 10);
const urls = [BASE, BASE + 'specialties.html', BASE + 'all/'];
for (const g of groups) for (const it of g.items) if (it.slug) urls.push(BASE + it.slug + '.html');
for (const e of extra) if (!e.noindex) urls.push(BASE + e.url);
for (const id of pIds.sort()) urls.push(BASE + 'p/' + id + '/');
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(u => `<url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n</urlset>\n';
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap);

console.log('injected', pages.length, 'pages + specialties.html; sitemap urls:', urls.length);
