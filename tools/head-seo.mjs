// يحط بلوك الهيد الموحّد (أيقونات + og + JSON-LD WebSite) في كل صفحات الموقع.
// الاستخدام: node tools/head-seo.mjs --write   (من غير --write بيعدّ بس)
// بيشيل أي نسخة قديمة من نفس الوسوم الأول، فالتشغيل أكتر من مرة آمن.
import fs from "fs";
import path from "path";
import { seoHead, SEO_START, SEO_END } from "./seo-head.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const WRITE = process.argv.includes("--write");

const SKIP_DIRS = new Set([".git", "node_modules", "tools", "photos", "i", "test"]);
const KIDS = "kids"; // صفحات الأطفال ليها أيقونتها الخاصة

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(path.join(dir, e.name), out); }
    else if (e.name.endsWith(".html")) out.push(path.join(dir, e.name));
  }
  return out;
}

// صفحة تحويل (معرف قديم) أو صفحة مش حقيقية: مش محتاجة هيد
function isStub(html) {
  if (/http-equiv=["']refresh["']/i.test(html)) return true;
  if (!/<\/head>/i.test(html)) return true;
  if (html.length < 1500 && !/<footer/i.test(html)) return true;
  return false;
}

// نشيل كل وسوم الأيقونات/og/البيانات المنظمة القديمة قبل ما نحط البلوك
function strip(html) {
  let h = html;
  h = h.replace(new RegExp(SEO_START + "[\\s\\S]*?" + SEO_END, "g"), "");
  h = h.replace(/<link[^>]+rel=["'](?:icon|shortcut icon|apple-touch-icon|apple-touch-icon-precomposed|manifest)["'][^>]*>\s*/gi, "");
  h = h.replace(/<meta[^>]+property=["']og:(?:site_name|image|image:width|image:height|image:alt)["'][^>]*>\s*/gi, "");
  // بيانات WebSite المنظمة القديمة (لو موجودة بالشكل اليدوي)
  h = h.replace(/<script type=["']application\/ld\+json["']>\s*\{"@context":"https:\/\/schema\.org","@type":"WebSite"[\s\S]*?<\/script>\s*/g, "");
  // نسيب الهيد بشكل واحد ثابت: مفيش سطر فاضي قبل </head> (كان بيتراكم سطر كل نشر)
  h = h.replace(/\s*<\/head>/i, "</head>");
  return h;
}

const files = walk(ROOT);
let changed = 0, skipped = 0;
const perDir = {};
for (const f of files) {
  const rel = path.relative(ROOT, f).split(path.sep).join("/");
  if (rel.startsWith("s/") || rel.startsWith("t/")) continue; // مسارات مخفية: من غير بلوك ولا تحليلات
  const html = fs.readFileSync(f, "utf8");
  if (isStub(html)) { skipped++; continue; }
  const withIcons = !(rel === KIDS || rel.startsWith(KIDS + "/"));
  const next = strip(html).replace(/<\/head>/i, seoHead(withIcons) + "\n</head>");
  if (next !== html) {
    changed++;
    const d = rel.includes("/") ? rel.split("/")[0] + "/" : "(root)";
    perDir[d] = (perDir[d] || 0) + 1;
    if (WRITE) fs.writeFileSync(f, next);
  }
}
console.log(JSON.stringify({ files: files.length, changed, skipped, write: WRITE, perDir }, null, 0));
