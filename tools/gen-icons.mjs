// يبني icons.js من tools/icons.json (مصدر واحد للأيقونات)
import fs from 'fs';
import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const j = JSON.parse(fs.readFileSync(path.join(root, 'tools/icons.json'), 'utf8'));
const out = 'window.MIADAK_ICON_STYLE=' + JSON.stringify(j.style) + ';\n' +
  'window.MIADAK_ICONS=' + JSON.stringify(j.icons) + ';\n' +
  'window.MIADAK_ICON_RULES=' + JSON.stringify(j.rules) + ';\n';
fs.writeFileSync(path.join(root, 'icons.js'), out);
console.log('icons.js: ' + Object.keys(j.icons).length + ' icons');
