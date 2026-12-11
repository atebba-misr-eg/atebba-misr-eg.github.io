#!/usr/bin/env node
// إرسال إشعار فوري (Web Push) لكل المشتركين في الموقع.
// الاستخدام: node tools/webpush-send.mjs --title "..." --body "..." [--url "..."] [--dry-run]
import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const webpush = require('/home/sandbox/work/webpush/node_modules/web-push');

const DB = 'https://miadak-default-rtdb.firebaseio.com';
const KEYS = JSON.parse(fs.readFileSync('/home/sandbox/work/webpush/vapid.json', 'utf8'));

function arg(n, d) {
  const i = process.argv.indexOf('--' + n);
  if (i === -1) return d;
  const v = process.argv[i + 1];
  return v && !v.startsWith('--') ? v : true;
}
const title = String(arg('title', ''));
const body = String(arg('body', ''));
const url = String(arg('url', './'));
const dry = process.argv.includes('--dry-run');
if (!title && !body) { console.error('لازم --title أو --body'); process.exit(1); }

webpush.setVapidDetails('mailto:rizkm781@gmail.com', KEYS.publicKey, KEYS.privateKey);

const res = await fetch(DB + '/subs.json');
if (!res.ok) { console.error('فشل قراءة الاشتراكات: ' + res.status); process.exit(1); }
const subs = (await res.json()) || {};
const list = Object.entries(subs);
console.log('عدد المشتركين: ' + list.length);
if (dry) { console.log('dry-run — مش هيتبعت حاجة'); process.exit(0); }

const payload = JSON.stringify({ title, body, url });
let ok = 0, gone = 0, fail = 0;
for (const [id, s] of list) {
  if (!s || !s.e) { fail++; continue; }
  const sub = { endpoint: s.e, keys: s.k };
  try {
    await webpush.sendNotification(sub, payload, { TTL: 86400 });
    ok++;
  } catch (e) {
    if (e.statusCode === 404 || e.statusCode === 410) { gone++; }
    else { fail++; console.error(id + ': ' + (e.statusCode || e.message)); }
  }
}
console.log('تم: ' + ok + ' | منتهي: ' + gone + ' | فشل: ' + fail);
