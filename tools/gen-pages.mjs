// يولّد صفحة ثابتة لكل كارت: p/<id>/index.html + sitemap + صفحات التحويل. بيتشغّل إجباريًا من tools/publish.sh
import fs from 'fs';
import crypto from 'crypto';
import { descFor } from './desc.mjs';
import path from 'path';
import { loadCfg } from './famlib.mjs';
import { seoHead } from './seo-head.mjs';
import {createRequire} from 'module';
const req = createRequire(import.meta.url);
let JSDOM, VirtualConsole;
try { ({JSDOM, VirtualConsole} = req('jsdom')); }
catch (e) { ({JSDOM, VirtualConsole} = req('/tmp/toolsnpm/node_modules/jsdom')); }
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const REPO = opt('repo', '/tmp/miadak'), OUT = opt('out', '/tmp/preview'), PREVIEW = argv.includes('--preview');
// ---- QR لكل كارت (نفس مولّد الموقع qrk.js، بيتولد وقت البناء فيبقى SVG جاهز) ----
let qrFn = null; try { qrFn = req(path.resolve(REPO, 'qrk.js')); } catch (e) { console.error('QR lib: ' + e.message); }
function qrSvgFor(text, px) {
  if (!qrFn) return '';
  const qr = qrFn(0, 'M'); qr.addData(String(text)); qr.make();
  const n = qr.getModuleCount(), qz = 4, tot = n + qz * 2; let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += 'M' + (c + qz) + ' ' + (r + qz) + 'h1v1h-1z';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + tot + ' ' + tot + '" width="' + px + '" height="' + px + '" shape-rendering="crispEdges" role="img" aria-label="كود QR لصفحة الكارت"><rect width="' + tot + '" height="' + tot + '" fill="#ffffff"/><path d="' + d + '" fill="#0f2b28"/></svg>';
}
const waMap = (() => { try { return JSON.parse(fs.readFileSync(path.join(REPO, 'wa.json'), 'utf8')); } catch (e) { return {}; } })();
// 1 = موبايل (يفتح واتساب)، 0 = أرضى (الزرار معطّل). مفتاح غايب = منعتمد على وجود رقم، والضغط نفسه بيتأكد.
const waOn = (id, hasPhone) => { const v = waMap[id]; return v === 1 || (v === undefined && !!hasPhone); };
const SITE = 'https://atebba-misr-eg.github.io';
const BASE = SITE + '/';
const nrm = s => String(s || '').replace(/\s+/g, ' ').trim();
const esc = s => String(s || '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// ---- نشغّل الموقع نفسه فى jsdom عشان الكروت والـids تطلع زى الموقع بالظبط ----
// مصدر ثابت لتوليد صفحات الكروت: نسخة من صفحة الموقع القديمة اللي فيها app.js وكل الدوال (مش index.html الحالي، عشان الواجهة تتغير من غير ما نكسر التوليد)
const html = fs.readFileSync(path.join(REPO, 'tools/gen-source.html'), 'utf8');
const get = async u => fs.readFileSync(path.join(REPO, String(u).split('?')[0]), 'utf8');
const srcs = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m => m[1]).filter(s => !/^https?:/.test(s));
const clean = html.replace(/<script[^>]*src="[^"]*"[^>]*>\s*<\/script>/g, '');
const vc = new VirtualConsole(); const errs = [];
vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
const dom = new JSDOM(clean, {url: BASE, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc});
const w = dom.window;
w.fetch = async u => { const url = new URL(String(u), BASE); if (url.origin !== new URL(BASE).origin) return {ok: false, status: 404, text: async () => '', json: async () => ({})}; const t = await get(url.pathname); return {ok: true, status: 200, text: async () => t, json: async () => JSON.parse(t)}; };
if (!w.matchMedia) w.matchMedia = () => ({matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}});
for (const s of srcs) { const el = w.document.createElement('script'); el.textContent = await get(s); w.document.body.appendChild(el); }
w.document.dispatchEvent(new w.Event('DOMContentLoaded', {bubbles: true})); w.dispatchEvent(new w.Event('load'));
await new Promise(r => setTimeout(r, 3500));
const groups = JSON.parse(w.eval('JSON.stringify(groupBy(data).map(rs=>({id:lid(rs[0]),cat:catOf(rs[0]),gov:govOf(rs[0]),pids:rs.map(r=>lid(r)),govs:rs.map(r=>govOf(r)),rows:rs})))'));
const nCardsDom = w.document.querySelectorAll('.card').length;
if (errs.length) console.error('jsdom errors:', errs.slice(0, 3));
console.log('cards from site logic:', groups.length, '| .card in DOM:', nCardsDom);

// ---- ستايل وهيدر/فوتر من صفحة داخلية موجودة ----
const lab = fs.readFileSync(path.join(REPO, 'lab-husseiniya.html'), 'utf8');
const baseStyle = (lab.match(/<style>[\s\S]*?<\/style>/) || [''])[0];
const footer = (lab.match(/<footer[\s\S]*?<\/footer>/) || [''])[0];
const logoHdr = (lab.match(/<header>(<a class="brand"[\s\S]*?<\/a>)/) || [])[1];
if (!baseStyle || !footer || !logoHdr) throw new Error('مش لاقي ستايل/فوتر الصفحات الداخلية');
const extraCSS = `<style>
.crumb{font-size:13px;color:#5f7471;margin:0 0 10px;padding:8px 12px;line-height:1.9;background:#fff;border:1px solid #e1ebe9;border-radius:14px}
.crumb a{color:#0b5f58;text-decoration:none;font-weight:700}
.nub{margin:12px 0 0;padding:13px 15px;background:#fff;border:1px solid #e1ebe9;border-radius:16px}.nub .nt{font-size:12.5px;font-weight:900;color:#0f766e;margin-bottom:6px}.nub p{margin:0;font-size:13.5px;line-height:1.95;color:#2c4a46}.dl{margin:10px 0 0}.dl dt{font-size:12.5px;color:#8a9a98;margin:12px 0 2px}.dl dd{margin:0;font-size:15.5px;color:#12302d}.svc{margin:2px 0 0;padding-inline-start:20px}.svc li{margin:2px 0}.bnote{font-size:12px;line-height:1.55;color:#5c7370;margin:8px 4px 0}
.dl ul{margin:4px 0;padding-inline-start:20px}
.branch{border-top:1px solid #e6eeec;margin-top:14px;padding-top:6px}
.btn.off{background:#eef2f1;color:#8aa09d;pointer-events:none}
.av svg{width:32px;height:32px;display:block}
.more2{display:block;text-align:center;margin:14px 0 4px;color:#0b5f58;font-weight:800}
.btn.wa{background:linear-gradient(180deg,#25b866,#1fa855);color:#fff;border:0}
.qwrap{margin:16px 0 4px;padding:12px;border:1px solid #dbe8e6;border-radius:14px;background:#f7fbfa}.qrw{display:flex;gap:12px;align-items:flex-start}.qrw .qrimg{flex:0 0 auto;background:#fff;border:1px solid #e3eeec;border-radius:10px;padding:6px;line-height:0}.qrw .qrimg svg{display:block;width:150px;height:150px}.qrw .qrt{flex:1 1 auto;min-width:0}.qrw h3{margin:0 0 6px;font-size:15px;color:#0b5f58}.qrw p{margin:0 0 8px;font-size:13px;line-height:1.7;color:#2c4a46;word-break:break-word}
.qwrap .qlink{display:block;direction:ltr;text-align:center;color:#0f766e;font-weight:800;font-size:11.5px;margin:11px 0 9px;white-space:nowrap;overflow-x:auto}.qwrap .qprint{display:block;text-align:center;font-size:13.5px;font-weight:800;color:#fff;background:#0f766e;border-radius:11px;padding:10px 12px;text-decoration:none}.qprint{display:inline-block;font-size:13px;font-weight:800;color:#0f766e;text-decoration:none}.rel{margin:14px 0 0;padding:14px 16px;background:#fff;border:1px solid #e1ebe9;border-radius:18px}
.rel h2{margin:0 0 8px;font-size:15.5px;color:#12302d}
.rel .relrow{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 4px}
.rel .relrow a{display:inline-block;padding:7px 12px;border-radius:999px;background:#e8f4f2;color:#0b5f58;font-weight:700;font-size:13px;text-decoration:none}
.rel ul.relcards{list-style:none;margin:0;padding:0}
.rel ul.relcards li{padding:6px 0;border-bottom:1px dashed #eaf1ef;font-size:14px}
.rel ul.relcards li:last-child{border-bottom:0}
.rel ul.relcards a{font-weight:700;color:#0b5f58;text-decoration:none}
.rel .chip2{font-size:11.5px;color:#5f7471;background:#f3f7f6;border-radius:999px;padding:0 8px}
.rel .area2{font-size:11.5px;color:#8a9a98}
.citydir{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:16px 0 0;padding:13px 15px;border-radius:16px;background:#0f766e;color:#fff;text-decoration:none;box-shadow:0 6px 18px #0f766e2e}
.citydir .cdi{font-size:18px;line-height:1}
.citydir .cdt{font-weight:900;font-size:15.5px}
.citydir .cds{flex:1 1 100%;font-size:12.5px;color:#d6f2ec}
html[data-theme="night"] .citydir{background:#12423A;color:#EAF6F2;border:1px solid rgba(127,215,191,.25);box-shadow:none}
html[data-theme="night"] .citydir .cds{color:#9FC3BA}
/* ---- ليل ميعادك على صفحة الكارت (بيتبع نفس اختيار المستخدم في الموقع) ---- */
html[data-theme="night"]{--g:#7FD7BF;--g2:#7FD7BF;--ink:#EAF6F2;--mut:#9FC3BA;--bg:#0B3A32;--line:rgba(127,215,191,.18)}
html[data-theme="night"] body{background:#0B3A32;color:#EAF6F2}
html[data-theme="night"] header{background:radial-gradient(circle at 12% 18%,#ffffff10 0,transparent 42%),radial-gradient(circle at 92% 95%,#f59e0b24 0,transparent 36%),linear-gradient(160deg,#062722 0%,#0B3A32 58%,#0f4a40 100%);box-shadow:0 10px 30px #0006}
html[data-theme="night"] header p{color:#9FC3BA}
html[data-theme="night"] .card,html[data-theme="night"] .nub,html[data-theme="night"] .crumb,html[data-theme="night"] .pills a,html[data-theme="night"] .qwrap,html[data-theme="night"] .rel{background:#12423A;border-color:rgba(127,215,191,.18);box-shadow:none}
html[data-theme="night"] .card h2,html[data-theme="night"] .dl dd,html[data-theme="night"] .rel h2{color:#EAF6F2}
html[data-theme="night"] .card p,html[data-theme="night"] .nub p,html[data-theme="night"] .qrw p,html[data-theme="night"] .bnote,html[data-theme="night"] .crumb,html[data-theme="night"] .dl dt,html[data-theme="night"] .rel .area2,html[data-theme="night"] .rel .chip2{color:#9FC3BA}
html[data-theme="night"] .chip{background:rgba(127,215,191,.14);color:#7FD7BF}
html[data-theme="night"] .btn.alt,html[data-theme="night"] .pills a{background:#16493F;color:#7FD7BF}
html[data-theme="night"] .btn.off{background:#123c35;color:#6d8b85}
html[data-theme="night"] .crumb a,html[data-theme="night"] .nub .nt,html[data-theme="night"] .more2,html[data-theme="night"] .qrw h3,html[data-theme="night"] h3,html[data-theme="night"] .qwrap .qlink{color:#7FD7BF}
html[data-theme="night"] .qwrap{background:#123c35;border-color:rgba(127,215,191,.2)}
html[data-theme="night"] .qrw .qrimg{background:#fff;border-color:#0f4a40}
html[data-theme="night"] .branch{border-top-color:rgba(127,215,191,.18)}
html[data-theme="night"] .av{background:linear-gradient(135deg,#16493F,#123c35)}
html[data-theme="night"] .rel .relrow a{background:#16493F;color:#7FD7BF}
html[data-theme="night"] .rel ul.relcards li{border-bottom-color:rgba(127,215,191,.14)}
html[data-theme="night"] .rel ul.relcards a,html[data-theme="night"] .rel .relrow a{color:#7FD7BF}
html[data-theme="night"] footer{background:#062722;color:#9FC3BA}
</style>`;
// ---- ستايل الكارت الجديد (المعتمد من محمد) ----
const cardCSS = `<style>
.card{background:#fff;border:0;border-radius:26px;box-shadow:0 10px 30px rgba(11,58,50,.10);padding:20px 18px 0;margin:0 auto 0;overflow:hidden;max-width:520px}
.chead{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.cname{margin:0;font-size:23px;font-weight:800;line-height:1.35;letter-spacing:-.2px;color:#0b3a32}
.cbadge{display:inline-flex;align-items:center;gap:5px;background:#e3f1ee;color:#0f766e;font-size:12.5px;font-weight:700;padding:6px 11px;border-radius:999px;white-space:nowrap}
.cchips{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0}
.cchip{font-size:13px;font-weight:700;padding:7px 13px;border-radius:999px;background:#e3f1ee;color:#0f766e}
.cchip.carea{background:#fff;border:1px solid #dfeae8;color:#5d7873;font-weight:600}
.cbio{margin:10px 0 0;font-size:13.5px;line-height:1.75;color:#456860;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.crow{display:flex;align-items:flex-start;gap:10px;margin-top:20px}
.cic{flex:0 0 34px;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#0f766e}
.cic svg{width:22px;height:22px}
.cbody{flex:1;min-width:0}
.clbl{font-size:12px;color:#5d7873;margin-bottom:3px}
.cval{font-size:15.5px;font-weight:700;line-height:1.6;color:#0b3a32}
.chr{height:1px;background:#dfeae8;margin:18px 0 0}
.chours{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cpill{background:#fff3e0;color:#b45309;font-size:11.5px;font-weight:700;padding:5px 9px;border-radius:999px;white-space:nowrap}
.csvc{margin-top:18px}
.csvc ul{margin:8px 0 0;padding:0;list-style:none}
.csvc li{position:relative;padding-inline-start:16px;font-size:14.5px;line-height:1.95;color:#20463f;margin:0}
.csvc li:before{content:"";position:absolute;inset-inline-start:0;top:12px;width:6px;height:6px;border-radius:50%;background:#14b8a6}
.csvc ul.clamp li:nth-child(n+5){display:none}
.cmore{margin-top:6px;font-size:13px;font-weight:700;color:#0f766e;background:none;border:0;padding:4px 0;cursor:pointer;font-family:inherit}
.cacts{display:flex;gap:10px;margin:20px 0 0;padding:0;clear:none}
.cacts .btn{flex:1 1 0;display:flex;align-items:center;justify-content:center;gap:7px;height:56px;padding:0 6px;border-radius:16px;font-size:15.5px;font-weight:800;text-decoration:none;border:0;font-family:inherit;cursor:pointer;margin:0;text-align:center;white-space:nowrap}
.cacts .btn svg{width:19px;height:19px;flex:0 0 auto}
.cacts .btn.call{background:#0f766e;color:#fff;box-shadow:0 8px 18px rgba(15,118,110,.28)}
.cacts .btn.wa{background:#fff;color:#0f766e;border:1.5px solid #cfe6e2}
.cacts .btn.alt{background:#fff;color:#0f766e;border:1.5px solid #cfe6e2}
.cacts .btn.off{background:#eef2f1;color:#8aa09d;pointer-events:none;box-shadow:none}
.cfoot{display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid #dfeae8;margin-top:18px;padding:14px 0 16px;font-size:13px;color:#5d7873}
.cshare{display:inline-flex;align-items:center;gap:7px;color:#0f766e;font-weight:700;background:none;border:0;padding:0;font-family:inherit;font-size:13.5px;cursor:pointer}
.cshare svg{width:17px;height:17px}
.cdesc{margin:10px 2px 0;font-size:14px;line-height:1.85;color:#456860}
.hrnote{margin:6px 2px 0;font-size:11.5px;line-height:1.6;color:#6d8b84}
.cbrlist{display:flex;flex-direction:column;gap:10px;margin-top:12px}
.cbranch{border:1px solid #e1ebe9;border-radius:16px;background:#fbfdfc;padding:12px;box-shadow:0 2px 8px #0f2f2c0d}
.cbranch-h{font-size:14.5px;font-weight:800;color:#0f766e;margin:0 0 6px;display:flex;align-items:center;gap:8px}
.cbr-area{font-weight:800;font-size:14.5px;color:#0f766e}
.cbr-badge{margin-inline-start:auto;font-size:11px;font-weight:800;color:#0b5f58;background:#e6f4f1;border-radius:999px;padding:3px 9px;white-space:nowrap}
.cnote{font-size:12px;line-height:1.55;color:#5c7370;margin:10px 2px 0}
html[data-theme="night"] .card{background:#12423A;box-shadow:none}
html[data-theme="night"] .cname,html[data-theme="night"] .cval{color:#EAF6F2}
html[data-theme="night"] .cbadge{background:rgba(127,215,191,.14);color:#7FD7BF}
html[data-theme="night"] .cchip{background:rgba(127,215,191,.14);color:#7FD7BF}
html[data-theme="night"] .cchip.carea{background:transparent;border-color:rgba(127,215,191,.25);color:#9FC3BA}
html[data-theme="night"] .cdesc{color:#9FC3BA}
html[data-theme="night"] .cbio,html[data-theme="night"] .clbl,html[data-theme="night"] .cfoot,html[data-theme="night"] .cnote{color:#9FC3BA}
html[data-theme="night"] .chr{background:rgba(127,215,191,.18)}
html[data-theme="night"] .cfoot{border-top-color:rgba(127,215,191,.18)}
html[data-theme="night"] .csvc li{color:#EAF6F2}
html[data-theme="night"] .cacts .btn.wa,html[data-theme="night"] .cacts .btn.alt{background:#16493F;color:#7FD7BF;border-color:rgba(127,215,191,.25)}
html[data-theme="night"] .cacts .btn.off{background:#123c35;color:#6d8b85}
html[data-theme="night"] .cshare{color:#7FD7BF}
html[data-theme="night"] .cbranch{background:#12211f;border-color:rgba(127,215,191,.18);box-shadow:none}
html[data-theme="night"] .cbranch-h{color:#7FD7BF}
html[data-theme="night"] .cbr-area{color:#7FD7BF}
html[data-theme="night"] .cbr-badge{background:#16302c;color:#7FD7BF}

.cowner{display:block;margin:10px 0 0;padding:9px 10px;text-align:center;font-size:13px;font-weight:700;color:#0f766e;text-decoration:none;border:1px dashed #9ec9c2;border-radius:10px;background:#f2faf8}
html[data-theme="night"] .cowner{color:#7FD7BF;border-color:#2c6f66;background:#0d2b27}
</style>`;
const ICONJ = JSON.parse(fs.readFileSync(path.join(REPO, 'tools/icons.json'), 'utf8'));
function iconSvg(name) { let id = 'stethoscope'; for (const [k, re] of ICONJ.rules) { try { if (new RegExp(re).test(name || '')) { id = k; break; } } catch (e) {} } const body = (ICONJ.icons[id] || ICONJ.icons.stethoscope || '').replace(/href=(['"])i\//g, "href=$1" + SITE + "/i/"); return `<svg viewBox="0 0 24 24" style="${ICONJ.style}" aria-hidden="true">${body}</svg>`; }

// ---- أرقام: أى رقم شبه تليفون يتشال من النص (الموقع بيخفى التليفونات) ----
const AR = '٠١٢٣٤٥٦٧٨٩';
const latin = s => String(s || '').replace(/[٠-٩]/g, c => AR.indexOf(c)).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c));
const PHONE_RX = /(\+?\s?20[\s-]?)?0?1[0-25][\s-]?\d{4}[\s-]?\d{4}|\b\d{8,}\b/g;
let stripped = 0;
const safe = s => { const t = String(s || ''); const l = latin(t); if (!PHONE_RX.test(l)) { PHONE_RX.lastIndex = 0; return t; } PHONE_RX.lastIndex = 0; stripped++; return nrm(l.replace(PHONE_RX, '')); };

function parseNotes(t) {
  t = nrm(t); if (!t || /تجريبي/.test(t)) return {desc: '', serv: [], sch: '', em: false};
  const cut = x => String(x || '').replace(/^[\s.،:؛\-]+|[\s.،؛\-]+$/g, '').trim();
  const MK = [['serv', /الخدمات\s*:/], ['sch', /المواعيد\s*:/], ['em', /رقم\s*الطوارئ\s*:/]], pos = [];
  MK.forEach(m => { const r = m[1].exec(t); if (r) pos.push({k: m[0], i: r.index, len: r[0].length}); });
  pos.sort((a, b) => a.i - b.i);
  const o = {desc: '', serv: '', sch: '', em: ''};
  if (!pos.length) o.desc = t; else { o.desc = t.slice(0, pos[0].i); pos.forEach((p, ix) => { const e = ix + 1 < pos.length ? pos[ix + 1].i : t.length; o[p.k] = t.slice(p.i + p.len, e); }); }
  return {desc: cut(o.desc), serv: cut(o.serv).split(/[،,]\s*/).map(cut).filter(Boolean), sch: cut(o.sch), em: !!cut(o.em)};
}
const coords = u => { const m = /query=(-?[\d.]+)%2C(-?[\d.]+)/i.exec(u || ''); return m ? {lat: +m[1], lon: +m[2]} : null; };
function ldType(d) {
  const t = d['النوع'], sp = d['التخصص'] || '';
  if (t === 'صيدلية') return 'Pharmacy';
  if (t === 'مستشفى') return 'Hospital';
  if (t === 'معمل تحاليل') return 'DiagnosticLab';
  if (t === 'دكتور') return /أسنان/.test(sp) ? 'Dentist' : 'Physician';
  return 'MedicalClinic';
}

// ---- أيقونات الكارت الجديد ----
const ICPIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>';
const ICCLK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
const ICCALL = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.2 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.5.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.5.1.4 0 .8-.2 1l-2.3 2.3z"/></svg>';
const ICSHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
const ICOFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><path d="M4 4l16 16"/></svg>';
const ARMON = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const arNum = s => String(s || '').replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);
const arDate = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); if (!m) return arNum(s); return arNum(+m[3]) + ' ' + (ARMON[+m[2] - 1] || '') + ' ' + arNum(m[1]); };
const today = new Date().toISOString().slice(0, 10);
// رقم نسخة الملفات المساعدة بنفس طريقة tools/bump-cache.mjs (هاش المحتوى) عشان صفحات /p/ ماتجيبش نسخة قديمة من الكاش
const assetV = f => { try { return crypto.createHash('sha1').update(fs.readFileSync(path.join(REPO, f))).digest('hex').slice(0, 8); } catch (e) { return '1'; } };
const BPH = (() => { try { return JSON.parse(fs.readFileSync('branch-phones.json', 'utf8')) || {}; } catch (e) { return {}; } })();
const phOf = (id, addr) => { const m = BPH[id]; return (m && m[String(addr || '').trim()]) || ''; };
const phIsOwn = (id, addr) => { const m = BPH[id] || {}; const k = Object.keys(m); return k.length === 1 && String(addr || '').trim() === k[0]; };
const PHV = assetV('ph.js'), HOMEV = assetV('home.js');
const pages = [];
// ---- لينكات داخلية لكل كارت: التخصص×المدينة + صفحة المدينة + /all/ + كروت قريبة ----
const F = loadCfg(REPO);
const cardIdx = groups.map(g => { const d0 = g.rows[0]; const f = F.famOfRow(d0); const area = F.canonArea(d0['المنطقة']); return { id: g.id, name: nrm(d0['الاسم']), fam: f.key, label: f.label, area, cat: g.cat }; });
const byId = new Map(cardIdx.map(x => [x.id, x]));
const sameFamArea = new Map(), sameArea = new Map(), sameFam = new Map();
for (const x of cardIdx) {
  if (x.area) { const k = x.fam + '|' + x.area; if (!sameFamArea.has(k)) sameFamArea.set(k, []); sameFamArea.get(k).push(x); }
  if (x.area) { if (!sameArea.has(x.area)) sameArea.set(x.area, []); sameArea.get(x.area).push(x); }
  if (!sameFam.has(x.fam)) sameFam.set(x.fam, []); sameFam.get(x.fam).push(x);
}
function nearbyFor(id) {
  const me = byId.get(id); if (!me) return [];
  const pick = [];
  const add = arr => { for (const x of (arr || [])) { if (pick.length >= 6) return; if (x.id !== me.id && !pick.some(y => y.id === x.id)) pick.push(x); } };
  if (me.area) add(sameFamArea.get(me.fam + '|' + me.area));
  if (me.area) add(sameArea.get(me.area));
  add(sameFam.get(me.fam));
  add(cardIdx); // لو التخصص نادر: نكمّل من باقى الكروت عشان مفيش صفحة تفضل من غير لينكات
  return pick.slice(0, 6);
}
function cityDirBlock(g) {
  const me = byId.get(g.id); if (!me || !me.area) return '';
  const url = F.areaPageUrl(me.area); if (!url) return '';
  return `<a class="citydir" href="${esc(url)}"><span class="cdi">📍</span><span class="cdt">دليل مدينة ${esc(me.area)}</span><span class="cds">كل الأطباء والمراكز في ${esc(me.area)} — دوس وشوف</span></a>`;
}
function relBlock(g) {
  const me = byId.get(g.id); if (!me) return '';
  const areaUrl = me.area ? F.areaPageUrl(me.area) : null;
  let relUrl = me.area ? F.famAreaUrl(me.fam, me.area) : null;
  let relLabel = relUrl ? `${me.label} في ${me.area}` : '';
  if (!relUrl && areaUrl) { relUrl = areaUrl + '#f-' + encodeURIComponent(me.label.replace(/[^\p{L}\p{N}]+/gu, '-')); relLabel = `${me.label} في ${me.area}`; }
  const near = nearbyFor(g.id);
  const chips = [
    relUrl ? `<a href="${esc(relUrl)}">${esc(relLabel)}</a>` : '',
    areaUrl ? `<a href="${esc(areaUrl)}">دليل أطباء ${esc(me.area)}</a>` : '',
    `<a href="${SITE}/all/">كل الأطباء والمراكز</a>`,
  ].filter(Boolean).join('');
  const list = near.length ? `<h2>كروت قريبة</h2><ul class="relcards">${near.map(x => `<li><a href="/p/${esc(x.id)}/">${esc(x.name)}</a> <span class="chip2">${esc(x.cat)}</span>${x.area ? ` <span class="area2">${esc(x.area)}</span>` : ''}</li>`).join('')}</ul>` : '';
  return `<nav class="rel" aria-label="لينكات داخلية"><h2>لينكات سريعة</h2><div class="relrow">${chips}</div>${list}</nav>`;
}

for (const g of groups) {
  const rows = g.rows, d = rows[0], id = g.id;
  const name = nrm(d['الاسم']), type = nrm(d['النوع']), spec = nrm(d['التخصص']);
  const gov = nrm(g.gov), area = nrm(d['المنطقة']);
  const label = spec || type;
  const branches = rows.map((b, bi) => {
    const n = parseNotes(b['ملاحظات']);
    const hours = nrm(b['مواعيد العمل']) || n.sch;
    const services = nrm(b['الخدمات']) ? nrm(b['الخدمات']).split(/[،,·]\s*/).map(nrm).filter(Boolean) : n.serv;
    return {area: nrm(b['المنطقة']), gov: nrm((g.govs || [])[bi]) || nrm(g.gov), addr: nrm(b['العنوان']), map: /^https?:\/\//i.test(nrm(b['رابط الموقع'])) ? nrm(b['رابط الموقع']) : '', desc: safe(n.desc), nubsa: safe(nrm(b['نبذة'])), hours: safe(hours), services: services.map(safe).filter(Boolean), hasEm: n.em, hasPhone: b['فيه رقم'] === 'نعم', pid: (g.pids || [])[bi] || id, confirm: nrm(b['تاريخ التأكيد']), ph: phOf(id, nrm(b['العنوان'])), phOwn: phIsOwn(id, nrm(b['العنوان']))};
  });
  const multi = branches.length > 1;
  // ---- وصف الكارت (فقرة من بياناته) ----
  const DESC_ON = process.env.MIADAK_DESC !== '0';
  const PREV_ID = process.env.DESC_PREVIEW_ID || '';
  const withDesc = DESC_ON || id === PREV_ID;
  const dText = descFor({id, name, type, spec, area, gov, branches: branches.map(b => ({area: b.area, addr: b.addr, hours: b.hours, svc: b.services, phone: b.hasPhone, confirm: b.confirm, verified: nrm(d['محقق']) === 'نعم'}))});
  const dClip = (t, n) => { const w = String(t).split(' '); let out = ''; for (const x of w) { if ((out + ' ' + x).trim().length > n) break; out = (out + ' ' + x).trim(); } return out ? out + '…' : String(t).slice(0, n); };
  const title = `${name}${label && label !== name ? ' - ' + label : ''}${area ? ' في ' + area : ''} | ميعادك`;
  const addrFull = [branches[0].area, branches[0].addr].filter(Boolean).join(' - ');
  let desc = `${name}${label ? ' - ' + label : ''}${area ? ' في ' + area : ''}${gov ? '، ' + gov : ''}.${branches[0].addr ? ' العنوان: ' + branches[0].addr + '.' : ''}${branches[0].hours ? ' المواعيد: ' + branches[0].hours + '.' : ''} بيانات الحجز والموقع على ميعادك.`;
  desc = desc.length > 300 ? desc.slice(0, 297) + '...' : desc;
  // وصف المشاركة (og) من غير عنوان الشارع خالص — اسم + تخصص + مدينة بس
  const ogDesc = `${name}${label ? ' - ' + label : ''}${area ? '، ' + area : ''}. الكارت على ميعادك.`;
  const lastmod = (branches.map(b => b.confirm).filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x)).sort().pop()) || today;
  const url = `${SITE}/p/${id}/`;
  const type_ld = ldType(d);
  const mk = b => { const c = coords(b.map); const o = {'@type': 'PostalAddress', addressCountry: 'EG'}; if (b.area) o.addressLocality = b.area; if (b.gov || gov) o.addressRegion = b.gov || gov; if (b.addr) o.streetAddress = b.addr; return {addr: o, geo: c ? {'@type': 'GeoCoordinates', latitude: c.lat, longitude: c.lon} : undefined}; };
  const b0 = mk(branches[0]);
  const ld = {'@context': 'https://schema.org', '@type': type_ld, '@id': url + '#entity', name, url, address: b0.addr};
  if (spec && (type_ld === 'Physician' || type_ld === 'Dentist' || type_ld === 'MedicalClinic')) ld.medicalSpecialty = spec;
  if (b0.geo) ld.geo = b0.geo;
  if (branches[0].hours) ld.description = `مواعيد العمل: ${branches[0].hours}`;
  if (multi) ld.department = branches.slice(1).map(b => { const m = mk(b); return {'@type': type_ld === 'Physician' || type_ld === 'Dentist' ? 'MedicalClinic' : type_ld, name: `${name} - ${b.area}`, address: m.addr}; });
  const crumbLd = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'ميعادك', item: SITE + '/'}, {'@type': 'ListItem', position: 2, name: g.cat, item: SITE + '/'}, {'@type': 'ListItem', position: 3, name, item: url}]};
  const ldJson = o => JSON.stringify(o).replace(/</g, '\\u003c');

  const dl = b => `<dl class="dl">${(b.gov || gov) ? `<dt>المحافظة</dt><dd>${esc(b.gov || gov)}</dd>` : ''}${b.area ? `<dt>المدينة أو المركز</dt><dd>${esc(b.area)}</dd>` : ''}${b.addr ? `<dt>العنوان</dt><dd>${esc(b.addr)}</dd>` : ''}${b.services.length ? `<dt>الخدمات</dt><dd><ul class="svc">${b.services.map(x => `<li>${esc(x)}</li>`).join('')}</ul></dd>` : ''}${b.desc ? `<dt>نبذة</dt><dd>${esc(b.desc)}</dd>` : ''}${b.hours ? `<dt>مواعيد العمل</dt><dd>${esc(b.hours)}</dd>` : ''}${b.hasEm ? `<dt>رقم الطوارئ</dt><dd>موجود على صفحة الكارت في ميعادك</dd>` : ''}${b.confirm ? `<dt>آخر تأكيد</dt><dd>${esc(b.confirm)}</dd>` : ''}</dl>`;
  const acts = b => `<div class="cacts">${b.ph ? `<a class="btn" data-ph="${esc(b.ph)}" href="#">${ICCALL}${b.phOwn ? 'اتصال' : 'اتصال الفرع'}</a>` : (b.hasPhone ? `<a class="btn" data-pid="${esc(b.pid || id)}" href="#">${ICCALL}اتصال</a>` : `<span class="btn off" aria-disabled="true">${ICCALL}الرقم قريبًا</span>`)}${waOn(b.pid || id, b.hasPhone) ? `<a class="btn wa" data-waid="${esc(b.pid || id)}"${b.ph ? ` data-waph="${esc(b.ph)}"` : ''} href="#" aria-label="واتساب"><svg class="wi" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="vertical-align:-3px;margin-inline-end:6px"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg> ${b.ph && !b.phOwn ? 'واتساب عام' : 'واتساب'}</a>` : `<span class="btn off waoff" aria-disabled="true"><svg class="wi" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="vertical-align:-3px;margin-inline-end:6px"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg> الرقم قريبًا</span>`}${b.map ? `<a class="btn alt" href="${esc(b.map)}" target="_blank" rel="noopener">🗺️ الموقع</a>` : ''}</div>`;
  const anyPh = branches.some(x => x.ph && !x.phOwn);
  const bnote = b => {
    if (b.phOwn) return '';
    if (!anyPh) return '';
    return b.ph
      ? '<div class="cnote">☑️ «اتصال الفرع» بيوصّل لرقم الفرع ده — متحقق من منشور العيادة. «واتساب عام» لسه على رقم العيادة، مش رقم الفرع.</div>'
      : '<div class="cnote">☐ «اتصال» بيفتح أرقام العيادة — الفرع مش محدد في المصدر، ومفيش رقم منسوب له.</div>';
  };
  const nubTxt = branches.map(x => x.nubsa).find(Boolean) || '';
  const nub = nubTxt ? `<div class="nub"><div class="nt">نبذة</div><p>${esc(nubTxt)}</p></div>` : '';
  const addrRow = b => b.addr ? `<div class="crow"><div class="cic">${ICPIN}</div><div class="cbody"><div class="clbl">العنوان</div><div class="cval">${esc(b.addr)}</div></div></div>` : '';
  const hoursRow = b => b.hours ? `<div class="chr"></div><div class="crow"><div class="cic">${ICCLK}</div><div class="cbody"><div class="clbl">المواعيد</div><div class="chours"><span class="cval">${esc(b.hours)}</span><span class="cpill">اتأكد قبل ما تروح</span></div></div></div>` : '';
  const svcBlock = b => b.services.length ? `<div class="csvc"><div class="clbl">الخدمات</div><ul>${b.services.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
  const branchHtml = (b, i) => `${multi ? `<div class="cbranch"><div class="cbranch-h"><span class="cbr-area">${esc(b.area || ('فرع ' + arNum(i + 1)))}</span><span class="cbr-badge">${i === 0 ? 'الفرع الرئيسي' : 'فرع'}</span></div>` : '<div>'}${addrRow(b)}${hoursRow(b)}${svcBlock(b)}${acts(b)}${bnote(b)}</div>`;
  const body = multi ? `<div class="cbrlist">${branches.map(branchHtml).join('')}</div>` : branches.map(branchHtml).join('');
  const isVerified = nrm(d['محقق']) === 'نعم';
  const confTxt = arDate(branches.map(b => b.confirm).filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x)).sort().pop() || '');
  // كل فرع بيستخدم معرّفه هو، والرقم بيتجاب من الستور بنفس المعرّف
  const NOIDX = (() => { try { return new Set(JSON.parse(fs.readFileSync(path.join(REPO, 'noindex-ids.json'), 'utf8'))); } catch (e) { return new Set(); } })();
  const robots = PREVIEW ? 'noindex,nofollow' : (NOIDX.has(id) ? 'noindex,follow' : 'index,follow');
  const canon = `<link rel="canonical" href="${url}">`;
  const rel = relBlock(g);
  const page = `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<script>try{if(localStorage.getItem("miadak_theme")==="night")document.documentElement.setAttribute("data-theme","night")}catch(e){}</script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(withDesc ? dClip(dText, 158) : desc)}">
<meta name="robots" content="${robots}">
${canon}
<meta property="og:type" content="website"><meta property="og:locale" content="ar_EG"><meta property="og:site_name" content="ميعادك">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(withDesc ? dClip(dText, 158) : ogDesc)}"><meta property="og:url" content="${url}">
<meta name="theme-color" content="#0f766e">
<script type="application/ld+json">${ldJson(ld)}</script>
<script type="application/ld+json">${ldJson(crumbLd)}</script>
${baseStyle}${extraCSS}${cardCSS}${seoHead()}</head><body>
<header>${logoHdr}<h1>${esc(name)}</h1><p>${esc([label, area, gov].filter(Boolean).join(' - '))}</p></header>
<main>
<nav class="crumb" aria-label="مسار التصفح"><a href="${SITE}/">ميعادك</a> › <span>${esc(g.cat)}</span> › <span>${esc(name)}</span></nav>
<div class="card">
<div class="chead"><h2 class="cname">${esc(name)}</h2>${isVerified ? '<span class="cbadge">✓ محقق</span>' : ''}</div>
<div class="cchips"><span class="cchip">${esc(label)}</span>${area ? `<span class="cchip carea">${esc([area, gov].filter(Boolean).join(' · '))}</span>` : ''}${multi ? `<span class="cchip">${arNum(branches.length)} فروع</span>` : ''}</div>
${nubTxt ? `<div class="cbio">${esc(nubTxt)}</div>` : ''}
${withDesc ? `<p class="cdesc">${esc(dText)}</p>` + (branches[0].hours ? `<p class="hrnote">المواعيد قابلة للتغيير، اتصل قبل ما تروح</p>` : '') : ''}
${body}
<div class="cfoot"><button class="cshare" type="button" data-share="${esc(url)}">${ICSHARE} مشاركة الكارت</button><span>${confTxt ? 'آخر تأكيد: ' + confTxt : ''}</span></div>
<a class="cowner" href="${SITE}/doctor/#p=${esc(id)}">ده كارتّي — حدّث بياناتك</a>
</div>
<a class="more2" href="${SITE}/?spa=1#p=${esc(id)}">افتح الكارت كامل على ميعادك ‹</a>
<div class="qwrap"><div class="qrw"><div class="qrimg">${qrSvgFor(url,180)}</div><div class="qrt"><h3>كارت للمشاركة والطباعة</h3><p>ده كارت ${esc(name)} على ميعادك، فيه العنوان والمواعيد والرقم:</p></div></div><div class="qlink" dir="ltr">${esc(url)}</div><a class="qprint" href="${SITE}/print.html?p=${esc(id)}">نسخة نضيفة للطباعة ‹</a></div>
${rel}
${cityDirBlock(g)}
<a class="cta" href="${SITE}/">افتح ميعادك وشوف باقي الأماكن</a>
</main>
${footer}
<script src="${SITE}/ph.js?v=${PHV}"></script><script src="${SITE}/home.js?v=${HOMEV}"></script>
<script>
/* زرار واتساب: بيبان لو الكارت له رقم موبايل (010/011/012/015)، وبيفتح الشات.
   الرقم مشفّر وبيتجاب ويفك وقت الضغط بس — مفيش أرقام في الصفحة. */
(function(){var K="miadak",API="https://miadak-review.rizkm781.workers.dev/p?id=";
function dec(t){if(!t)return "";if(/^[0-9+]+$/.test(t))return t;try{t=t.replace(/-/g,"+").replace(/_/g,"/");while(t.length%4)t+="=";var b=atob(t),o="";for(var i=0;i<b.length;i++)o+=String.fromCharCode(b.charCodeAt(i)^K.charCodeAt(i%K.length));return o}catch(e){return ""}}
function off(a){var s=document.createElement("span");s.className="btn off waoff";s.setAttribute("aria-disabled","true");s.innerHTML='<svg class="wi" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="vertical-align:-3px;margin-inline-end:6px"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg> الرقم قريبًا';if(a.parentNode)a.parentNode.replaceChild(s,a)}
function open(n){n=String(n).replace(/[^0-9]/g,"");if(n.indexOf("00")===0)n=n.slice(2);if(n.charAt(0)==="0")n="20"+n.slice(1);var w=window.open("https://wa.me/"+n,"_blank");if(w){try{w.opener=null}catch(e){}}}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-waid]");if(!a)return;e.preventDefault();
 var waph=a.getAttribute("data-waph");
 if(waph){var WL=dec(waph).split("/").map(function(v){return v.replace(/[^0-9]/g,"")}).filter(Boolean);var wm=WL.filter(function(n){return /^01[0125][0-9]{8}$/.test(n)})[0]||WL[0];if(wm){open(wm)}else{off(a)}return}
 if(a.getAttribute("data-busy"))return;a.setAttribute("data-busy","1");var t0=a.textContent;a.textContent="بنجيب الرقم...";
 fetch(API+encodeURIComponent(a.getAttribute("data-waid")),{cache:"no-store"}).then(function(r){return r.json()}).then(function(j){
  var list=String((j&&j.p)||"").split("/").filter(Boolean).map(function(v){return dec(v).replace(/[^0-9]/g,"")});
  var mob=list.filter(function(n){return /^01[0125][0-9]{8}$/.test(n)})[0];
  a.removeAttribute("data-busy");a.textContent=t0;
  if(mob){open(mob)}else{off(a)}
 }).catch(function(){a.removeAttribute("data-busy");a.textContent="تعذر الجلب، جرب تاني";setTimeout(function(){a.textContent=t0},2500)});
},true);
})();
</script>
<script>
(function(){
 var AR="٠١٢٣٤٥٦٧٨٩";function ar(n){return String(n).replace(/[0-9]/g,function(d){return AR[+d]})}
 var boxes=document.querySelectorAll(".csvc");
 for(var i=0;i<boxes.length;i++){(function(box){
   var ul=box.querySelector("ul");if(!ul)return;var n=ul.children.length;if(n<=4)return;
   ul.classList.add("clamp");
   var b=document.createElement("button");b.type="button";b.className="cmore";b.textContent="+"+ar(n-4)+" خدمات تانية";
   b.onclick=function(){ul.classList.remove("clamp");if(b.parentNode)b.parentNode.removeChild(b)};
   box.appendChild(b);
 })(boxes[i])}
 document.addEventListener("click",function(e){
   var b=e.target.closest&&e.target.closest("[data-share]");if(!b)return;e.preventDefault();
   var u=b.getAttribute("data-share"),t=b.textContent;
   if(navigator.share){navigator.share({title:document.title,url:u}).catch(function(){});return}
   var done=function(){b.textContent="اتنسخ الرابط ✓";setTimeout(function(){b.textContent=t},1800)};
   if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(done).catch(function(){window.prompt("انسخ الرابط:",u)})}
   else{window.prompt("انسخ الرابط:",u)}
 },true);
})();
</script>
<script src="/lang.js?v=11" defer></script></body></html>`;
  pages.push({id, name, url, lastmod, page, title});
}

// ---- فحوصات ----
const ids = new Set(pages.map(p => p.id));
if (ids.size !== pages.length) throw new Error('ids مكررة');
if (pages.length !== groups.length) throw new Error('عدد الصفحات مش زى عدد الكروت');
if (groups.length !== nCardsDom) throw new Error(`عدد الكروت ${groups.length} غير ${nCardsDom} فى الـDOM`);
let bad = 0;
for (const p of pages) {
  const l = latin(p.page.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' '));
  const m = l.match(/(?:\+?20)?0?1[0-25]\d{8}/g);
  const raw = p.page.replace(/<script[\s\S]*?<\/script>/g, '').match(/(?:\+?20)?0?1[0-25]\d{8}|tel:|wa\.me/g);
  if (m || raw) { bad++; console.error('رقم/لينك تليفون ظاهر فى', p.id, m || raw); }
  for (const j of p.page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(j[1]);
}
if (bad) throw new Error('فيه صفحات فيها أرقام: ' + bad);

fs.rmSync(path.join(OUT, 'p'), {recursive: true, force: true});
fs.mkdirSync(path.join(OUT, 'p'), {recursive: true});
for (const p of pages) { fs.mkdirSync(path.join(OUT, 'p', p.id), {recursive: true}); fs.writeFileSync(path.join(OUT, 'p', p.id, 'index.html'), p.page); }
// ---- نسخة معاينة مخفية لكارت واحد بالوصف الجديد ----
{
  const PID = process.env.DESC_PREVIEW_ID || '';
  if (PID) {
    const pv = pages.find(x => x.id === PID);
    if (!pv) throw new Error('كارت المعاينة مش موجود: ' + PID);
    const pvUrl = `${SITE}/s/newdesc/`;
    let html = pv.page
      .replace(/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="noindex,nofollow">')
      .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${pvUrl}">`)
      .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${pvUrl}">`);
    if (!/class="cdesc"/.test(html)) throw new Error('الوصف مش ظاهر في صفحة المعاينة');
    fs.mkdirSync(path.join(OUT, 's', 'newdesc'), { recursive: true });
    fs.writeFileSync(path.join(OUT, 's', 'newdesc', 'index.html'), html);
    console.log('preview: s/newdesc/index.html <- ' + PID);
  }
}

// ---- صفحات تحويل للمعرّفات القديمة (alias) -> المعرّف الحالى ----
const aliasMap = JSON.parse(fs.readFileSync(path.join(REPO, 'ids-alias.json'), 'utf8'));
const cur = new Set(pages.map(p => p.id));
const aliasPages = [];
for (const [oldId, newId] of Object.entries(aliasMap)) {
  if (!/^[a-z0-9]+$/.test(oldId) || cur.has(oldId) || !cur.has(newId)) continue;
  const to = `${SITE}/p/${newId}/`;
  const h = `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<title>ميعادك</title><meta name="robots" content="noindex,follow">
<link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0;url=${to}">
<script>location.replace(${JSON.stringify(to)})</script></head>
<body><p><a href="${to}">افتح الصفحة على ميعادك</a></p></body></html>`;
  fs.mkdirSync(path.join(OUT, 'p', oldId), {recursive: true});
  fs.writeFileSync(path.join(OUT, 'p', oldId, 'index.html'), h);
  aliasPages.push(oldId);
}

// ---- سايت ماب كامل (القديم + صفحات الكروت) ----
const smOld = fs.readFileSync(path.join(REPO, 'sitemap.xml'), 'utf8');
const oldBlocks = [...smOld.matchAll(/<url>[\s\S]*?<\/url>/g)].map(x => x[0]).filter(b => !/<loc>[^<]*\/(d|p)\//.test(b));
const newBlocks = pages.map(p => `<url><loc>${p.url}</loc><lastmod>${p.lastmod}</lastmod></url>`);
// صفحات المدينة /d/ (دليل أطباء <المنطقة>) — بتتولّد بـ tools/gen-area.mjs
const dDir = path.join(REPO, 'd');
const dPages = fs.existsSync(dDir) ? fs.readdirSync(dDir).filter(f => f.endsWith('.html')).sort() : [];
const dBlocks = dPages.map(f => `<url><loc>${SITE}/d/${f}</loc><lastmod>${today}</lastmod></url>`);
const sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...oldBlocks, ...dBlocks, ...newBlocks].join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(OUT, PREVIEW ? 'sitemap-new.xml' : 'sitemap.xml'), sm);
console.log(JSON.stringify({aliasPages: aliasPages.length, pages: pages.length, oldSitemapUrls: oldBlocks.length, dPages: dPages.length, newSitemapUrls: oldBlocks.length + dBlocks.length + newBlocks.length, phoneLikeStripped: stripped, preview: PREVIEW, out: OUT}));
process.exit(0);
