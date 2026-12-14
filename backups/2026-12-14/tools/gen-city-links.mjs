// بيضيف لينك «دليل أطباء <المنطقة>» في أول كل قسم منطقة في specialties.html
// لكل منطقة ليها صفحة /d/<slug>.html. التشغيل: node tools/gen-city-links.mjs [--write]
import fs from "fs";
import path from "path";
import { loadCfg } from "./famlib.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const WRITE = process.argv.includes("--write");
const { AREAS } = loadCfg(ROOT);
const file = path.join(ROOT, "specialties.html");
let html = fs.readFileSync(file, "utf8");

const existing = new Set([...html.matchAll(/href="d\/([a-z0-9\-]+)\.html"/g)].map(m => m[1]));
const withPage = Object.entries(AREAS).filter(([, a]) => fs.existsSync(path.join(ROOT, "d", a.slug + ".html")));
let added = 0, already = 0, noSection = [];

for (const [area, a] of withPage) {
  if (existing.has(a.slug)) { already++; continue; }
  // قسم المنطقة في specialties.html: <section class="grp"><h3>المنطقة <span class="n">..
  const re = new RegExp(`(<section class="grp"><h3>${area.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*<span class="n">\\d+</span></h3><div class="pills">)`);
  const m = html.match(re);
  if (!m) { noSection.push(area); continue; }
  html = html.replace(re, `$1<a href="d/${a.slug}.html"><b>دليل أطباء ${area}</b></a>`);
  added++;
}

console.log(JSON.stringify({ areasWithPage: withPage.length, added, already, noSection }, null, 0));
if (WRITE && added) { fs.writeFileSync(file, html); console.log("كتبت specialties.html"); }
