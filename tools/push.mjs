#!/usr/bin/env node
// أداة نشر إشعارات تطبيق ميعادك (push.json) — مقترح، محتاج مراجعة فريق الموقع قبل الاستخدام.
//
// القاعدة اللي الأداة بتحميها:
//  - التطبيق بيقارن id الإشعار بآخر id شافه على الجهاز (SharedPreferences last_id)،
//    فأى إشعار بـ id أصغر أو مساوى بيتجاهله الجهاز للأبد. عشان كده الـ id لازم يزيد دايمًا.
//  - التطبيق بيسحب الملف كل ربع ساعة (وأول ما يتفتح)، فالملف لازم يفضل فيه الإشعار
//    مدة كافية (افتراضيًا ٣٠ يوم) بدل ما يتمسح بعد النشر.
//
// الاستخدام:
//   node tools/push.mjs --check
//   node tools/push.mjs --guard            # يمنع أى نشر يمسح إشعارات موجودة (يقارن بآخر كوميت)
//   node tools/push.mjs --title "..." --body "..." [--url "https://..."] [--file push.json] [--dry-run]
//   node tools/push.mjs --prune [--file push.json] [--dry-run]
import fs from 'fs';
import {execFileSync} from 'child_process';

const RETAIN_DAYS = 30;
const MAX_TITLE = 80;
const MAX_BODY = 400;

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  if (i === -1) return def;
  const v = process.argv[i + 1];
  return v && !v.startsWith('--') ? v : true;
}
const has = n => process.argv.includes('--' + n);

const file = String(arg('file', 'push.json'));
const dry = has('dry-run');

function fail(m) { console.error('FAIL: ' + m); process.exit(1); }

function load() {
  if (!fs.existsSync(file)) fail('الملف مش موجود: ' + file);
  let d;
  try { d = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { fail('JSON غير صالح في ' + file + ': ' + e.message); }
  if (!d || typeof d !== 'object' || Array.isArray(d)) fail('الملف لازم يكون كائن JSON');
  if (d.v !== 1) fail('v لازم يكون 1');
  if (!Array.isArray(d.items)) fail('items لازم تكون مصفوفة');
  return d;
}

function check(d) {
  const seen = new Set();
  let prev = 0;
  for (const [i, it] of d.items.entries()) {
    if (!it || typeof it !== 'object') fail('items[' + i + '] مش كائن');
    const id = it.id;
    if (!Number.isInteger(id) || id <= 0) fail('items[' + i + '].id لازم يكون رقم صحيح موجب');
    if (seen.has(id)) fail('id مكرر: ' + id);
    seen.add(id);
    if (id <= prev) fail('الـ ids مش متزايدة عند ' + id);
    prev = id;
    for (const k of ['title', 'body']) {
      if (typeof it[k] !== 'string') fail('items[' + i + '].' + k + ' لازم يكون نص');
    }
    if (!it.title.trim() && !it.body.trim()) fail('items[' + i + '] فاضي');
    if (it.url !== undefined && typeof it.url !== 'string') fail('items[' + i + '].url لازم يكون نص');
  }
  const maxId = prev;
  if (d.lastId !== undefined && (!Number.isInteger(d.lastId) || d.lastId < maxId)) {
    fail('lastId (' + d.lastId + ') أقل من أكبر id موجود (' + maxId + ')');
  }
}

function prune(d, now) {
  const cut = now - RETAIN_DAYS * 86400000;
  const kept = d.items.filter(it => {
    const t = Date.parse(it.ts || '');
    return Number.isFinite(t) ? t >= cut : true; // بدون ts = بنسيبه (مش بنمسح حاجة مش متأكدين منها)
  });
  if (kept.length === d.items.length) return {d, removed: 0};
  // بنحتفظ بأحدث إشعار حتى لو قديم، عشان أى جهاز جديد يشوف آخر خبر
  if (!kept.length) kept.push(d.items[d.items.length - 1]);
  return {d: {...d, items: kept}, removed: d.items.length - kept.length};
}

const now = Date.now();
let d = load();

if (has('guard')) {
  // الحماية: أى كوميت بيشيل إشعار كان موجود في آخر كوميت = فشل، إلا لو صاحبه قال --allow-remove
  let prev = null;
  try {
    prev = JSON.parse(execFileSync('git', ['show', 'HEAD:' + file], {encoding: 'utf8'}));
  } catch (e) {
    console.log('ok: مفيش نسخة سابقة في git لـ ' + file + ' — مفيش حاجة تتحمي');
    process.exit(0);
  }
  const now = new Set(d.items.map(it => it.id));
  const lost = (prev.items || []).filter(it => !now.has(it.id)).map(it => it.id);
  if (lost.length && !has('allow-remove')) {
    fail('الكوميت ده بيمسح إشعارات موجودة (ids: ' + lost.join(', ') + '). الإشعارات بتفضل في الملف ٣٠ يوم؛ لو المسح مقصود استخدم --allow-remove');
  }
  console.log('ok: مفيش إشعار اتمسح (كان ' + (prev.items || []).length + '، بقى ' + d.items.length + ')');
  process.exit(0);
}

if (has('check')) {
  check(d);
  console.log('ok: ' + file + ' — ' + d.items.length + ' إشعار، أكبر id = ' + (d.items.length ? d.items[d.items.length - 1].id : 0));
  process.exit(0);
}

if (has('prune')) {
  const {d: nd, removed} = prune(d, now);
  check(nd);
  if (!dry) fs.writeFileSync(file, JSON.stringify(nd) + '\n');
  console.log((dry ? 'dry-run: ' : '') + 'اتمسح ' + removed + ' إشعار قديم، فاضل ' + nd.items.length);
  process.exit(0);
}

const title = arg('title', '');
const body = arg('body', '');
const url = arg('url', '');
if (title === true || body === true) fail('العنوان والنص لازم يكونوا بين علامات تنصيص');
if (!String(title).trim() || !String(body).trim()) fail('لازم --title و --body');
if (String(title).length > MAX_TITLE) fail('العنوان أطول من ' + MAX_TITLE);
if (String(body).length > MAX_BODY) fail('النص أطول من ' + MAX_BODY);

const maxId = d.items.reduce((m, it) => Math.max(m, it.id), 0);
const nextId = Math.max(maxId, d.lastId || 0) + 1;
const item = {id: nextId, title: String(title), body: String(body), url: String(url || ''), ts: new Date(now).toISOString()};
let nd = {...d, lastId: nextId, items: [...d.items, item]};
nd = prune(nd, now).d;
check(nd);

if (dry) {
  console.log('dry-run: هيتنشر id=' + nextId + '\n' + JSON.stringify(nd));
} else {
  fs.writeFileSync(file, JSON.stringify(nd) + '\n');
  console.log('ok: اتنشر id=' + nextId + ' — الملف فيه ' + nd.items.length + ' إشعار\n' + JSON.stringify(nd));
}
