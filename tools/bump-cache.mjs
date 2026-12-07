// يحسب hash قصير لكل ملف ويحطه في index.html مكان رقم النسخة (كسر كاش أوتوماتيك)
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
const root = process.cwd();
const assets = ['app.js','ph.js','ask.js','ux.js','edit.js','fb.js','reg.js','home.js','qr.js','config.js','ads.js','install.js','style.css'];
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
fs.writeFileSync(htmlPath, html);
const changed = report.filter(r => r[1] !== r[2]);
for (const r of report) console.log((r[1] === r[2] ? '   ' : '-> ') + r[0] + '  ' + r[1] + '  =>  ' + r[2]);
console.log(changed.length ? 'تم تحديث ' + changed.length + ' ملف' : 'كل النسخ محدّثة بالفعل');
process.exit(0);
