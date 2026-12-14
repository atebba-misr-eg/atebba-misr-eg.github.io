// يحدّث popular.json (قائمة الأكثر زيارة) من أرقام Umami
// الاستخدام:
//   node tools/refresh-popular.mjs /tmp/top.json          (ملف فيه مسارات Umami أو عناصر جاهزة)
//   node tools/refresh-popular.mjs --window 7d /tmp/top.json
// يقبل: مصفوفة Umami الخام [{x:"/#p=abc",y:12}] أو {paths:[...]} أو {items:[{id,n}]}
// بيحوّل الـ id لاسم الكارت من data.csv (نفس دالة lid بتاعة الموقع) وبيتجاهل أي id مش موجود.
import fs from 'fs';
import path from 'path';

const root = process.cwd();
const args = process.argv.slice(2);
const file = args.find(a => !a.startsWith('--'));
const win = (args.includes('--window') ? args[args.indexOf('--window') + 1] : '7d');
const LIMIT = 15;
const OUT = path.join(root, 'popular.json');

// ===== نفس منطق app.js =====
function parseCSV(t) {
  const rows = []; let r = [], f = '', q = false;
  t = t.replace(/^\uFEFF/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { r.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; r.push(f); f = ''; if (r.some(x => x.trim())) rows.push(r); r = []; }
    else f += c;
  }
  if (f || r.length) { r.push(f); rows.push(r); }
  const h = rows.shift().map(x => x.trim());
  return rows.map(a => { const o = {}; h.forEach((k, i) => o[k] = (a[i] || '').trim()); return o; });
}
const VZ = ["أورام","باطنة","تخسيس وتغذية","جراحة أطفال","جراحة أورام","جراحة أوعية دموية","جراحة تجميل","جراحة سمنة ومناظير","جراحة عامة","جراحة عمود فقري","جراحة قلب وصدر","جراحة مخ وأعصاب","جهاز هضمي ومناظير","حساسية ومناعة","حقن مجهري وأطفال أنابيب","ذكورة وعقم","روماتيزم","سكر وغدد صماء","سمعيات","صدر وجهاز تنفسي","طب الأسرة","طب المسنين","نطق وتخاطب","طب بيطري","طب تقويمي","علاج الآلام","علاج طبيعي وإصابات ملاعب","عيون","كبد","كلى","مراكز أشعة","مسالك بولية","معامل تحاليل","ممارسة عامة","جلدية","أسنان","نفسي","أطفال وحديثي الولادة","مخ وأعصاب","عظام","نساء وتوليد","أنف وأذن وحنجرة","قلب وأوعية دموية","الأشعة التداخلية","أمراض دم"];
function catOf(d) {
  const t = d['النوع'], sp = (d['التخصص'] || '').trim();
  if (t == 'صيدلية') return 'الصيدليات';
  if (t == 'مستشفى') return 'المستشفيات';
  if (t == 'معمل تحاليل') return 'معامل تحاليل';
  if (t == 'مركز أشعة') return 'مراكز أشعة';
  if (t == 'مركز طبي') {
    if (sp.split('·').filter(x => x.trim()).length >= 3) return 'المراكز الطبية';
    return VZ.indexOf(sp) >= 0 ? sp : 'المراكز الطبية';
  }
  return VZ.indexOf(sp) >= 0 ? sp : 'تخصصات أخرى';
}
const gk = d => (d['الاسم'] || '') + '|' + catOf(d);
function lid(d) {
  if (d['معرف']) return d['معرف'];
  let h = 5381; const n = gk(d);
  for (let i = 0; i < n.length; i++) h = ((h * 33) ^ n.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

// ===== قراءة الأرقام =====
if (!file) { console.error('FAIL: محتاج مسار ملف فيه أرقام Umami'); process.exit(1); }
let raw;
try { raw = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { console.error('FAIL: الملف مش JSON صالح'); process.exit(1); }
const list = Array.isArray(raw) ? raw : (raw.paths || raw.items || raw.data || []);
if (!list.length) { console.error('FAIL: مفيش أرقام في الملف'); process.exit(1); }

const counts = new Map();
const names = new Map();
let total = 0;
for (const it of list) {
  let id = null, nm = null, n = 0;
  if (typeof it.x === 'string') {
    const m = /#p=([a-z0-9]+)/.exec(it.x);
    if (!m) continue;
    id = m[1]; n = Number(it.y) || 0;
  } else {
    id = String(it.id || '').trim() || null;
    nm = String(it.name || it.value || '').trim() || null;
    n = Number(it.n != null ? it.n : it.total) || 0;
  }
  if (id) { counts.set(id, (counts.get(id) || 0) + n); total += n; }
  else if (nm) { names.set(nm, (names.get(nm) || 0) + n); total += n; }
}

// ===== تحويل الـ id لاسم من data.csv =====
const rows = parseCSV(fs.readFileSync(path.join(root, 'data.csv'), 'utf8'));
const byId = new Map();
const byExact = new Map();
const byName = new Map();
const nz = s => String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
let ALIAS = {};
try { ALIAS = JSON.parse(fs.readFileSync(path.join(root, 'ids-alias.json'), 'utf8')); } catch (e) { ALIAS = {}; }
const curId = id => ALIAS[id] || id;
for (const d of rows) {
  const id = lid(d);
  if (!byId.has(id)) byId.set(id, d);
  const raw = String(d['الاسم'] || '').trim();
  if (raw && !byExact.has(raw)) byExact.set(raw, d);
  const k = nz(raw);
  if (k && !byName.has(k)) byName.set(k, d);
}
function resolveName(nm) {
  const raw = String(nm || '').trim();
  if (byExact.has(raw)) return byExact.get(raw);
  const k = nz(nm);
  if (!k) return null;
  if (byName.has(k)) return byName.get(k);
  if (k.length < 8) return null;
  let best = null, bl = 0;
  for (const [ck, d] of byName) {
    if (ck.length >= 8 && (ck.indexOf(k) === 0 || k.indexOf(ck) === 0) && ck.length > bl) { best = d; bl = ck.length; }
  }
  return best;
}

const merged = new Map();
for (const [id, n] of counts) {
  const d = byId.get(curId(id));
  if (!d) continue;
  const cid = lid(d);
  const cur = merged.get(cid);
  if (cur) cur.n += n; else merged.set(cid, { id: cid, name: d['الاسم'], n });
}
const missing = [];
for (const [nm, n] of names) {
  const d = resolveName(nm);
  if (!d) { missing.push(nm); continue; }
  const id = lid(d);
  const cur = merged.get(id);
  if (cur) cur.n += n; else merged.set(id, { id, name: nm || d['الاسم'], n });
}
const items = [...merged.values()].sort((a, b) => b.n - a.n).slice(0, LIMIT);
if (!items.length) { console.error('FAIL: مفيش أي كارت مطابق لبيانات data.csv'); process.exit(1); }

const now = new Date();
const pad = x => String(x).padStart(2, '0');
const local = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + 'T' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':00+02:00';
const totalOut = Number(raw.total) > 0 ? Number(raw.total) : total;
const out = { updated: local, window: win, windowLabel: win === '1d' ? 'النهاردة' : 'آخر ٧ أيام', total: totalOut, items };
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log('كتبت ' + items.length + ' كارت في popular.json — إجمالي ' + totalOut + ' زيارة، آخر تحديث ' + local);
console.log('أول ٣: ' + items.slice(0, 3).map(i => i.name + ' (' + i.n + ')').join(' · '));
if (missing.length) console.log('اتجاهلوا (مش لاقيهم في data.csv): ' + missing.slice(0, 8).join(', '));
