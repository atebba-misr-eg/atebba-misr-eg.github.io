// وصف الكارت: فقرة من بيانات الكارت نفسها بس (مفيش أى معلومة مؤلّفة)
// كل حقيقة ليها أكتر من صيغة، والاختيار ثابت لكل كارت (هاش الكود) عشان النص مايتغيرش مع كل نشر.

const AR_DIGITS = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
export const toAr = s => String(s == null ? '' : s).replace(/[0-9]/g, d => AR_DIGITS[+d]);
const MON = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
export const arDate = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim()); return m ? toAr(+m[3]) + ' ' + (MON[+m[2] - 1] || '') + ' ' + toAr(m[1]) : ''; };
const clean = s => String(s || '').replace(/\s+/g, ' ').trim().replace(/[.،؛]+$/, '').trim();
const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 131 + s.charCodeAt(i)) >>> 0; return h; };
const wc = t => String(t || '').split(/\s+/).filter(Boolean).length;

const PREP_OWN = /^(بجوار|أمام|امام|خلف|جوار|بعد|وسط|داخل|بين|فوق|تحت|عند|قرب|فى|في|على|من|الى|إلى)\b/;
const TAKES_ALA = /^(شارع|ش\.?\s|ش\s|ميدان|ميد\.?\s|طريق|كورنيش|أول|اول|محطة|مفارق|مفرق|تقاطع)/;

function typeWord(type, spec) {
  if (type === 'صيدلية') return 'صيدلية';
  if (type === 'معمل تحاليل') return 'معمل تحاليل';
  if (type === 'مستشفى') return 'مستشفى';
  if (type === 'مركز أشعة') return 'مركز أشعة';
  if (type === 'مركز طبي') return 'مركز طبي';
  if (type === 'دكتور') return spec ? 'دكتور ' + spec : 'دكتور';
  return type || '';
}
function dirWord(type, spec) {
  if (type === 'صيدلية') return 'دليل الصيدليات';
  if (type === 'معمل تحاليل') return 'دليل المعامل';
  if (type === 'مستشفى') return 'دليل المستشفيات';
  if (type === 'مركز أشعة') return 'دليل مراكز الأشعة';
  if (type === 'مركز طبي') return 'دليل المراكز الطبية';
  if (type === 'دكتور') return spec ? 'دليل أطباء ' + spec : 'دليل الأطباء';
  return 'دليل الأماكن';
}
const nrm2 = s => clean(s).replace(/[\u064B-\u065F\u0670]/g, '').replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
const nrm = s => clean(s).replace(/[\u064B-\u065F\u0670]/g, '').replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
function nameHasType(c) {
  const n = nrm(c.name), t = c.type;
  if (t === 'دكتور') return /^(د|دكتور|دكتوره|ا\.د|استاذ|مركز|عياده|عيادات)/.test(n) || n.includes('دكتور') || n.includes('عياده');
  if (t === 'صيدلية') return n.includes('صيدلي');
  if (t === 'معمل تحاليل') return n.includes('معمل');
  if (t === 'مستشفى') return n.includes('مستشفي');
  if (t === 'مركز أشعة') return n.includes('اشعه') || n.includes('راديو');
  if (t === 'مركز طبي') return n.includes('مركز');
  return false;
}
function addrSentence(addr, h, area) {
  if (!addr) return '';
  const a = toAr(clean(addr));
  if (area && nrm2(a) === nrm2(area)) return '';
  const canFind = PREP_OWN.test(a) || TAKES_ALA.test(a);
  const forms = [
    `العنوان: ${a}.`,
    `العنوان بالتفصيل: ${a}.`,
    `العنوان على الخريطة: ${a}.`,
  ];
  if (canFind) forms.push(TAKES_ALA.test(a) ? `تلاقيه على ${a}.` : `تلاقيه ${a}.`);
  return forms[h % forms.length];
}

// card: {id,name,type,spec,area,gov,branches:[{area,addr,hours,svc[],phone,confirm,verified}]}
export function descFor(card) {
  const b0 = card.branches[0] || {};
  const h = hash(String(card.id || card.name || ''));
  const lbl = typeWord(card.type, card.spec);
  const svc = [...new Set((card.branches || []).flatMap(b => b.svc || []))];
  const nameN = nrm(card.name || '');
  const areaInName = !!card.area && nameN.includes(nrm(card.area));
  const where = card.area ? (card.gov ? `في ${card.area}، ${card.gov}` : `في ${card.area}`) : (card.gov ? `في ${card.gov}` : '');
  const whereShort = areaInName ? (card.gov ? `في ${card.gov}` : '') : where;
  const multi = (card.branches || []).length > 1;
  const needLabel = !nameHasType(card) && !!lbl;

  // 1) الافتتاحية
  const open = [];
  if (card.type === 'دكتور' && card.spec && whereShort) open.push(`${card.name}، دكتور ${card.spec} ${whereShort}.`);
  if (card.type === 'دكتور' && card.spec && !whereShort) open.push(`${card.name}، دكتور ${card.spec}.`);
  if (whereShort && needLabel && card.type !== 'دكتور') open.push(`${card.name}، ${lbl} ${whereShort}.`);
  if (whereShort && !needLabel && card.type !== 'دكتور') open.push(`${card.name} ${whereShort}.`);
  if (whereShort) open.push(`${card.name} ${whereShort}.`);
  if (needLabel && !whereShort) open.push(`${card.name}، ${lbl}.`);
  if (!open.length) open.push(`${card.name}.`);
  const parts = [open[h % open.length]];

  // 2) حقيقة واحدة بس زيادة (مش العنوان — العنوان ظاهر تحت الكارت)
  const facts = [];
  if (b0.hours) facts.push([`مواعيد العمل: ${toAr(b0.hours)}.`, `أوقات العمل: ${toAr(b0.hours)}.`, `المواعيد المعلنة: ${toAr(b0.hours)}.`][(h >>> 5) % 3]);
  if (svc.length) {
    let n = 3;
    let t = svc.slice(0, n).join('، ') + (svc.length > n ? '، وغيرها' : '');
    while (n > 1 && wc(t) > 12) { n--; t = svc.slice(0, n).join('، ') + (svc.length > n ? '، وغيرها' : ''); }
    facts.push([`الخدمات: ${t}.`, `من الخدمات المتاحة: ${t}.`, `خدمات مكتوبة على الكارت: ${t}.`][(h >>> 7) % 3]);
  }
  if (multi) {
    const ar = [...new Set(card.branches.map(b => b.area).filter(Boolean))];
    if (ar.length === card.branches.length) {
      facts.push([`فيه ${toAr(card.branches.length)} فروع في: ${ar.join('، ')}.`, `الكارت فيه ${toAr(card.branches.length)} فروع: ${ar.join('، ')}.`][(h >>> 9) % 2]);
    } else {
      facts.push([`فيه فروع في: ${ar.join('، ')}.`, `الكارت فيه فروع في: ${ar.join('، ')}.`][(h >>> 9) % 2]);
    }
  }
  const rich = facts.length > 0;
  if (rich) parts.push(facts[h % facts.length]);

  // 3) جُمل ختامية — الرقم والدليل الأول، والتاريخ آخر حاجة (لأنه ظاهر في فوتر الكارت)
  const C = [];
  if (b0.phone) C.push([`الرقم متاح على الكارت.`, `فيه رقم تواصل على الكارت.`, `فيه زرار اتصال وواتساب على الكارت.`, `التواصل متاح من صفحة الكارت.`][(h >>> 11) % 4]);
  if (where) C.push([`الكارت موجود في ${dirWord(card.type, card.spec)} ${where} على ميعادك.`, `تلاقيه كمان في ${dirWord(card.type, card.spec)} ${where}.`, `الكارت ضمن ${dirWord(card.type, card.spec)} ${where}.`][(h >>> 15) % 3]);
  const dt = arDate(b0.confirm);
  if (dt) C.push([`آخر تأكيد لبياناته: ${dt}.`, `البيانات متأكد منها في ${dt}.`, `آخر مراجعة للبيانات: ${dt}.`, `آخر تحديث للبيانات: ${dt}.`, `البيانات محدّثة في ${dt}.`][(h >>> 13) % 5]);
  if (b0.verified) C.push(['البيانات متحقق منها على ميعادك.', 'الكارت موثّق على ميعادك.'][(h >>> 10) % 2]);

  // الطول: الكارت اللي معندوش مواعيد/خدمات/فروع الفقرة هي الحاملة للمعلومة (لحد ٤٠ كلمة)
  const target = rich ? 26 : 38;
  const maxLen = rich ? 34 : 40;
  const zeroCloser = (h % 3 !== 0) && wc(parts.join(' ')) >= 16;
  let wantC = zeroCloser ? 0 : 1;
  for (const c of C) {
    if (wantC <= 0) break;
    if (wc(parts.join(' ')) >= target) break;
    if (parts.includes(c)) continue;
    if (wc(parts.join(' ')) + wc(c) > maxLen) continue;
    parts.push(c); wantC--;
  }
  for (const c of C) {
    if (zeroCloser) break;
    if (wc(parts.join(' ')) >= 20) break;
    if (parts.includes(c)) continue;
    if (wc(parts.join(' ')) + wc(c) > maxLen) continue;
    parts.push(c);
  }
  if (!zeroCloser && wc(parts.join(' ')) < 20) {
    const d = where ? `الكارت موجود في ${dirWord(card.type, card.spec)} ${where} على ميعادك.` : '';
    if (d && !parts.includes(d) && wc(parts.join(' ')) + wc(d) <= 60) parts.push(d);
  }
  return parts.join(' ');
}
