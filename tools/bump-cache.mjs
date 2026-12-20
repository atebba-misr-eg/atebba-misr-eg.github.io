// يحسب hash قصير لكل ملف ويحطه في index.html مكان رقم النسخة (كسر كاش أوتوماتيك)
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
const root = process.cwd();
const assets = ['icons.js','app.js','ph.js','ask.js','ux.js','edit.js','fb.js','reg.js','home.js','qr.js','config.js','ads.js','install.js','style.css','top.js'];
const htmlPath = path.join(root, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');
const report = [];
for (const a of assets) {
  const p = path.join(root, a);
  if (!fs.existsSync(p)) continue;
  const h = crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 8);
  const re = new RegExp('(src|href)="' + a.replace(/\./g, '\\.') + '(\\?v=[^"]*)?"', 'g');
  if (!re.test(html)) { report.push([a, 'not referenced', '-']); continue; }
  re.lastIndex = 0;
  const before = (html.match(new RegExp(a.replace(/\./g, '\\.') + '\\?v=[^"&]*')) || [''])[0];
  html = html.replace(re, (m, attr) => attr + '="' + a + '?v=' + h + '"');
  report.push([a, before || '(none)', a + '?v=' + h]);
}
// ملفات الواجهة الجديدة والجافاسكريبت المستقل (بمسارات فيها سلاش)
{
  const extra = ['appver.js','bell.js','refresh.js','notify.js','appupd.js','selfupd.js','new/new.js','new/new.css','new/auth.js','new/auth-config.js','new/onboard.js'];
  for (const a of extra) {
    const p = path.join(root, a);
    if (!fs.existsSync(p)) continue;
    const h = crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 8);
    const esc = a.replace(/\./g, '\\.');
    const re = new RegExp('(src|href)="(\\/?)' + esc + '(\\?v=[^"]*)?"', 'g');
    if (!re.test(html)) { report.push([a, 'not referenced', '-']); continue; }
    re.lastIndex = 0;
    const before = (html.match(new RegExp('\\/?' + esc + '\\?v=[^"&]*')) || [''])[0];
    html = html.replace(re, (m, attr, slash) => attr + '="' + slash + a + '?v=' + h + '"');
    report.push([a, before || '(none)', a + '?v=' + h]);
  }
}
// بصمة بناء: هاش لكل صفحات HTML + ملفات الجافاسكريبت (بتتغير مع أي نشر حتى لو app.js ما اتغيرش)
{
  const pages = fs.readdirSync(root).filter(f => f.endsWith('.html') && f !== 'index.html').sort();
  const hb = crypto.createHash('sha1');
  for (const f of pages) { hb.update(f); hb.update(fs.readFileSync(path.join(root, f))); }
  for (const a of assets.concat(['bell.js','refresh.js','notify.js','appupd.js','selfupd.js','new/new.js','new/new.css','new/onboard.js','data.csv'])) { const p = path.join(root, a); if (fs.existsSync(p)) { hb.update(a); hb.update(fs.readFileSync(p)); } }
  const build = hb.digest('hex').slice(0, 8);
  const metaRe = /<meta name="miadak-build" content="[a-z0-9]*">/;
  if (metaRe.test(html)) html = html.replace(metaRe, '<meta name="miadak-build" content="' + build + '">');
  else html = html.replace('<head>', '<head>\n<meta name="miadak-build" content="' + build + '">');
  console.log('build: ' + build);
}
fs.writeFileSync(htmlPath, html);
const changed = report.filter(r => r[1] !== r[2]);
for (const r of report) console.log((r[1] === r[2] ? '   ' : '-> ') + r[0] + '  ' + r[1] + '  =>  ' + r[2]);
console.log(changed.length ? 'تم تحديث ' + changed.length + ' ملف' : 'كل النسخ محدّثة بالفعل');
process.exit(0);
