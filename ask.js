(function(){
function N(s){return (s||"").toString().toLowerCase().replace(/[\u064B-\u065F\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/[؟?!.,،:؛"'()\-_/]/g," ").replace(/\s+/g," ").trim()}
function E(s){return (s||"").replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function EN(){try{return !!(window.MiadakLang&&window.MiadakLang.on())}catch(e){return false}}
function L(a,e){return EN()?e:a}
function TX(s){try{return EN()&&window.MiadakLang?window.MiadakLang.tr(String(s||"")):s}catch(e){return s}}
function ENQ(raw){try{return EN()&&window.MiadakLang?window.MiadakLang.mapWords(raw):raw}catch(e){return raw}}
var SPECS=[
["عظام",/عظام|مفاصل|كسور|عمود فقري/],
["علاج طبيعي",/علاج طبيعي|تاهيل|فيزيوثيرابي|تمارين علاجيه/],
["أطفال",/اطفال|طفل|اطفل|حديثي الولاده|نونو/],
["نساء وتوليد",/نساء|توليد|ولاده|حمل|عقم|ستات|حريمي/],
["قلب",/قلب|ايكو|اوعيه دمويه/],
["مخ وأعصاب",/مخ|اعصاب|عصبيه|جراحه المخ/],
["باطنة",/باطنه|باطني|حميات|سكر|غدد|كلى|كبد|جهاز هضمي/],
["جلدية",/جلديه|جلد|تجميل|ليزر|بشره|شعر/],
["عيون",/عيون|رمد|نظر/],
["أسنان",/اسنان|سنان|ضروس|تقويم/],
["مسالك بولية",/مسالك|بوليه|ذكوره/],
["تغذية",/تغذيه|رجيم|سمنه|دايت|نحافه/],
["صدر",/صدر|ربو|حساسيه/],
["أنف وأذن وحنجرة",/انف|اذن|حنجره|لوز|سمعيات/],
["أورام",/اورام|سرطان/],
["تخاطب",/تخاطب|نطق|بلع/],
["جراحة",/جراحه|جراح|مناظير/],
["نفسي",/نفسيه|دكتور نفسي|طبيب نفسي|اكتئاب|قلق|توتر|وسواس|ارق|رهاب|خوف/],
["تحاليل",/تحاليل|تحليل|معمل|معامل|مختبر/],
["أشعة",/اشعه|سونار|رنين|مقطعيه/],
["صيدلية",/صيدليه|صيدليات|صيدلي/],
["مستشفى",/مستشفي|مستشفيات|مركز طبي|طوارئ/]
 ];var SYM=[
["صدر",/كحه|بلغم|ربو|ضيق نفس|نهجان|حساسيه صدر|حساسيه في الصدر|التهاب شعبي|صفير في الصدر/],
["قلب",/وجع صدر|وجع في الصدر|الم في الصدر|ضربات قلب|خفقان|تسارع النبض/],
["جلدية",/تسلخات|هرش|حكه|حبوب|بثور|قشره|اكزيما|صدفيه|فطريات|ثواليل|نمش|تصبغات|حساسيه جلد|حساسيه في الجلد|جلد|بشره|شعر بيقع|تساقط الشعر|سواد|تجاعيد|شامه|كلف|حساسيه/],
["أسنان",/وجع ضرس|وجع سن|تسوس|ضرس|لثه|لثت|حشو|خلع|تركيبات|زراعه|عصب|رائحه الفم/],
["أطفال",/تطعيم|تطعيمات|رضيع|حديث الولاده|نونو|متابعه نمو/],
["مخ وأعصاب",/صداع|دوخه|تنميل|رجفه|تشنج|صرع|نسيان|شلل|نصفي|وخز/],
["عظام",/خشونه|كسر|التواء|شد عضلي|ظهر|رقبه|ديسك|انزلاق|عرق النسا|هشاشه|وجع مفاصل|الم في المفاصل|ركبه|كتف/],
["مسالك بولية",/حرقان بول|حصوه|حصوات|مغص كليوي|التهاب مسالك|بروستاتا|سلس بول|وجع كلي|الم في الكلى/],
["نساء وتوليد",/متابعه حمل|تاخر حمل|دوره|طمث|افرازات|تكيس|رحم|اجهاض|سن الياس|ولاده|منع الحمل/],
["باطنة",/وجع بطن|الم في البطن|وجع في البطن|مغص|اسهال|ترجيع|امساك|قولون|حموضه|حرقان في المعده|التهاب معده|معدت|مراره|كبد|سكر|ضغط|غده|درقيه|كوليسترول|انيميا|فيتامين د|تعبان|ارهاق|هزال/],
["أنف وأذن وحنجرة",/طنين|بحه|التهاب حلق|جيوب|انسداد الانف|شخير|اذن|السمع|زور|حلق/],
["عيون",/زغلله|عين حمرا|ضعف النظر|جفاف العين|ملتحمه|حول|مياه بيضا|كتاراكت|رؤيه|نظاره/],
["تخاطب",/تخاطب|تهتهه|لثغه|تاخر الكلام|نطق|بلع/],
["تغذية",/وزن|تخسيس|سمنه|نحافه|دايت|رجيم|تكميم|شفط دهون/],
["نفسي",/قلق|اكتئاب|توتر|وسواس|ارق|نوم|رهاب|خوف/],
["أورام",/ورم|اورام|سرطان|كيس/],
["جراحة",/فتق|بواسير|شرخ|خراج|زايده|التهاب الزائده/]
];
var KID=/ابني|ابنى|بنتي|بنتى|طفل|طفله|اطفال|رضيع|نونو|حديث الولاده|وليدي/;
function specSym(q){for(var i=0;i<SYM.length;i++){if(SYM[i][1].test(q)){for(var j=0;j<SPECS.length;j++){if(SPECS[j][0]==SYM[i][0])return SPECS[j]}}}return null}
function childQ(q){return KID.test(q)}
function rowText(d){return N((d["التخصص"]||"")+" "+(d["النوع"]||"")+" "+(d["الاسم"]||""))}
function specOf(q){var s=specSym(q);if(s)return s;var hits=[];for(var i=0;i<SPECS.length;i++){if(SPECS[i][1].test(q))hits.push(SPECS[i])}if(!hits.length)return null;if(hits.length>1){var non=hits.filter(function(x){return x[0]!="أطفال"});if(non.length)return non[0]}return hits[0]}
function canonSpec(d){var tt=N(d["التخصص"]||""),n=N(d["النوع"]||"");if(n.indexOf("صيدل")>-1)return "صيدلية";if(n.indexOf("مستشف")>-1)return "مستشفى";if(n.indexOf("معمل")>-1||tt.indexOf("تحاليل")>-1)return "تحاليل";if(n.indexOf("اشعه")>-1||tt.indexOf("اشعه")>-1)return "أشعة";if(tt.indexOf("اسنان")>-1)return "أسنان";if(tt.indexOf("اطفال")>-1)return "أطفال";if(tt.indexOf("نساء")>-1||tt.indexOf("توليد")>-1)return "نساء وتوليد";if(tt.indexOf("مخ")>-1||tt.indexOf("اعصاب")>-1)return "مخ وأعصاب";if(tt.indexOf("قلب")>-1)return "قلب";if(tt.indexOf("عظام")>-1)return "عظام";if(tt.indexOf("عيون")>-1||tt.indexOf("رمد")>-1)return "عيون";if(tt.indexOf("جلد")>-1)return "جلدية";if(tt.indexOf("انف")>-1||tt.indexOf("اذن")>-1||tt.indexOf("حنجره")>-1)return "أنف وأذن وحنجرة";if(tt.indexOf("باطنه")>-1)return "باطنة";if(tt.indexOf("مسالك")>-1)return "مسالك بولية";if(tt.indexOf("تغذيه")>-1||tt.indexOf("تخسيس")>-1)return "تغذية";if(tt.indexOf("صدر")>-1)return "صدر";if(tt.indexOf("اورام")>-1)return "أورام";if(tt.indexOf("تخاطب")>-1||tt.indexOf("نطق")>-1)return "تخاطب";if(tt.indexOf("جراح")>-1)return "جراحة";if(tt.indexOf("نفس")>-1)return "نفسي";if(tt.indexOf("علاج طبيعي")>-1)return "علاج طبيعي";return ""}function rowMatch(d,sp){return canonSpec(d)===sp[0]}
function areas(){var m={};(typeof data!="undefined"?data:[]).forEach(function(d){var a=d["المنطقة"];if(a)m[N(a)]=a;var g=d["المحافظة"];if(g)m[N(g)]=g});m[N("الشرقية")]="الشرقية";return m}
function areaOf(q){var m=areas(),k=Object.keys(m).sort(function(a,b){return b.length-a.length});
 for(var i=0;i<k.length;i++){var n=k[i],s=n.replace(/^ال/,"");if(n.length>3&&q.indexOf(n)>-1)return m[n];if(s.length>3&&(" "+q).replace(/ (ب|في|ف|ل)(?=[^ ])/g," ").indexOf(" "+s)>-1)return m[n]}return ""}
function inArea(d,a){var na=N(a);if(!na)return false;return N(d["المنطقة"])==na||N(d["المحافظة"])==na||(na=="الشرقيه"&&!d["المحافظة"])}
function route(q){
 var D=(typeof data!="undefined"?data:[]),sp=specOf(q),ar=areaOf(q),kid=childQ(q),alt=null,i;
 if(!sp&&kid&&/حراره|سخونيه|برد/.test(q)){for(i=0;i<SPECS.length;i++){if(SPECS[i][0]=="أطفال"){sp=SPECS[i];break}}}
 if(kid&&sp&&sp[0]!="أطفال"){for(i=0;i<SPECS.length;i++){if(SPECS[i][0]=="أطفال"){alt=SPECS[i];break}}}
 var o={sp:sp,area:ar,kid:kid,alt:alt,rows:[],altRows:[],kind:"none",anywhere:0};
 if(!sp){o.kind=ar?"askSpec":"none";return o}
 if(!ar){o.rows=D.filter(function(d){return rowMatch(d,sp)});o.kind="askCity";return o}
 o.rows=D.filter(function(d){return rowMatch(d,sp)&&inArea(d,ar)});
 if(!o.rows.length&&alt)o.altRows=D.filter(function(d){return rowMatch(d,alt)&&inArea(d,ar)});
 if(o.rows.length)o.kind="rows";
 else if(o.altRows.length)o.kind="altRows";
 else{var any=D.filter(function(d){return rowMatch(d,sp)});o.anywhere=any.length;o.kind=any.length?"noCity":"noSpec"}
 return o;
}
function waBtn(t){return '<a href="https://wa.me/201147515077?text='+encodeURIComponent(t||"")+'" target="_blank" rel="noopener">💬 كلمنا على واتساب</a>'}
var R={
price:{k:/سعر|اسعار|أسعار|بكام|كشف بكام|الكشف كام|تمن الكشف|رسوم/,ke:/price|prices|cost|how much|fee|fees/,a:'ميعادك مش بيحدد أسعار الكشف — السعر بيتحدد من العيادة نفسها. تقدر تتصل بالعيادة من صفحة الدكتور، أو تسألني عن دكتور في تخصص ومدينة وأنا أوريك المتاح.',ae:'Miadak does not set consultation prices — each clinic sets its own. You can call the clinic from the doctor page, or ask me for a doctor by specialty and city and I will show you what we have.'},
reg:{k:/سجل|تسجيل|اضيف نفسي|ضيف نفسي|اضيف عيادتي|ضيف عيادتي|عيادتي|اسجل|عايز اتسجل|انضم/,ke:/register|sign up|signup|add my|list my|join/,a:'تقدر تسجل نفسك مجانًا من صفحة <a href="/doctor/" data-go>سجل نفسك</a>. املا بياناتك وهنراجعها وننشرها.',ae:'You can add your place for free from the <a href="/doctor/" data-go>sign-up page</a>. Fill in your details and we will review and publish them.'},
ad:{k:/اعلان|اعلن|اعلانات|دعايه|اروج|ترويج|اسعار الاعلان/,ke:/advertise|advertising|promote|promotion|ad\b/,a:'للإعلان على ميعادك ادخل <a href="#/advertise" data-go>أعلن معنا</a> وكلمنا على واتساب من هناك.',ae:'To advertise on Miadak open <a href="#/advertise" data-go>Advertise with us</a> and message us on WhatsApp from there.'},
rep:{k:/غلط|خطا|ابلاغ|بلغنا|تعديل|عدل|رقم غلط|احذف|حذف|مش صح|قديم/,ke:/wrong|incorrect|report|edit|update|remove|delete|outdated/,a:'لو في معلومة غلط أو عايز تعدل أو تحذف بيانات، افتح صفحة الدكتور واضغط «عدّل بيانات عيادتك» أو كلمنا من <a href="#/contact" data-go>تواصل معنا</a>.',ae:'If something is wrong or you want to edit or remove details, open the doctor page and tap “Edit your clinic details”, or contact us from <a href="#/contact" data-go>Contact us</a>.'},
inst:{k:/تثبيت|اثبت|ثبت|شاشه|تطبيق|ايقونه|ايقونة|ابليكيشن|نزل/,ke:/install|app|icon|home screen/,a:'لتثبيت ميعادك على الموبايل: اضغط «تثبيت» في الشريط اللي تحت، أو من القائمة. على الآيفون افتح الموقع في Safari واختار «إضافة إلى الشاشة الرئيسية».',ae:'To install Miadak on your phone: tap “Install” in the bar at the bottom, or use the menu. On iPhone open the site in Safari and choose “Add to Home Screen”.'},
how:{k:/ازاي استخدم|بيشتغل ازاي|استخدام الموقع|اعمل ايه|ازاي ادور|ازاي القي|طريقه الاستخدام|شرح/,ke:/how (do|to)|how does|how can i|use the site|find a doctor/,a:'اكتب اسم الدكتور أو التخصص في خانة البحث، أو اختار نوع ومحافظة ومدينة من الفلاتر. افتح الدكتور وهتلاقي زر الاتصال. وممكن تسألني هنا مثلا: «عايز دكتور عظام في الزقازيق».',ae:'Type a doctor name or specialty in the search box, or pick a type, governorate and city from the filters. Open the doctor and you will find a call button. You can also ask me here, for example: “orthopedics doctor in Zagazig”.'},
con:{k:/تواصل|كلمكم|واتساب|رقمكم|دعم|مشكله في الموقع/,ke:/contact|whatsapp|support|problem with the site/,a:'للتواصل معنا افتح <a href="#/contact" data-go>تواصل معنا</a> أو <a href="#/support" data-go>الدعم</a>.',ae:'To reach us open <a href="#/contact" data-go>Contact us</a> or <a href="#/support" data-go>Support</a>.'},
hi:{k:/^(سلام|السلام|اهلا|مرحبا|هاي|صباح|مساء|ازيك|هلو)/,ke:/^(hi|hello|hey|good morning|good evening|salam)\b/,a:'أهلًا بيك في ميعادك! قولي إنت محتاج دكتور أو صيدلية أو معمل إيه، وفي أنهي مدينة.',ae:'Welcome to Miadak! Tell me which doctor, pharmacy or lab you need, and in which city.'},
th:{k:/شكرا|تسلم|ميرسي|جزاك/,ke:/thank|thanks|thx/,a:'العفو! لو محتاج حاجة تانية اسألني.',ae:'You are welcome! Ask me if you need anything else.'}
};
var MED=/عندي|بتوجعني|وجع|الم |اعراض|تشخيص|علاج|دوا|ادويه|جرعه|ينفع اخد|حاسس|مرض|التهاب|حراره/;
var DIS="أنا بساعدك تلاقي دكتور بس، ومبقدرش أديك نصيحة طبية أو تشخيص. اسأل دكتور مختص.";
var MEDE=/i have|i feel|it hurts|pain|symptom|diagnos|treat|medicine|medication|dose|dosage|sick|fever|infection/i;
var st=document.createElement("style");
st.textContent="#askf{position:fixed;left:12px;bottom:86px;z-index:55;background:linear-gradient(135deg,#14b8a6,#0f766e);color:#fff;border:0;border-radius:999px;padding:11px 16px;font:700 14px inherit;font-family:inherit;box-shadow:0 8px 20px #0f766e55;display:none}#askf.on{display:block}"+
"#askp{position:fixed;left:0;right:0;bottom:0;z-index:90;background:#fff;border-radius:18px 18px 0 0;box-shadow:0 -10px 40px #0004;height:min(76vh,580px);display:none;flex-direction:column;max-width:560px;margin:0 auto;direction:rtl;font-family:inherit}#askp.on{display:flex}"+
"#askh{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:linear-gradient(135deg,#14b8a6,#0f766e);color:#fff;border-radius:18px 18px 0 0;font-weight:800}#askh button{background:#ffffff33;color:#fff;border:0;border-radius:10px;padding:6px 12px;font:700 13px inherit;font-family:inherit}"+
"#askn{font-size:12px;color:#7a4b00;background:#fff4dd;padding:6px 12px;line-height:1.5}#askm{flex:1;overflow:auto;padding:10px 12px;display:flex;flex-direction:column;gap:8px;background:#f4f8f7}"+
".am{max-width:88%;padding:9px 12px;border-radius:14px;font-size:14.5px;line-height:1.6;word-break:break-word}.am.b{align-self:flex-start;background:#fff;border:1px solid #dcebe8;color:#17322f}.am.u{align-self:flex-end;background:#0f766e;color:#fff}.am a{color:#0f766e;font-weight:700}"+
".ac{background:#fff;border:1px solid #cfe5e1;border-radius:12px;padding:9px 11px;font-size:13.5px}.ac b{display:block;font-size:15px;color:#0f3f3a}.ac .ad{color:#4a6361;margin:3px 0 7px}.ac .at{display:inline-block;background:#e0f3ef;color:#0b5f58;border-radius:999px;padding:1px 9px;font-size:12px;margin:3px 0}.ac .ab{display:flex;gap:6px}.ac .ab a{flex:1;text-align:center;padding:8px;border-radius:9px;font-weight:700;font-size:13.5px;text-decoration:none}.ac .ab .askcall{background:#0f766e;color:#fff;flex:1.6}.ac .ab .askdet{background:#eef3f2;color:#0f5f58}"+
"#askc{display:flex;gap:6px;overflow-x:auto;padding:6px 12px;background:#f4f8f7}#askc button{flex:none;border:1px solid #0f766e;background:#fff;color:#0f766e;border-radius:999px;padding:6px 12px;font:600 13px inherit;font-family:inherit;white-space:nowrap}"+
"#askr{display:flex;gap:6px;padding:8px 12px 12px;border-top:1px solid #e3ecea}#askr input{flex:1;min-width:0;padding:11px;border:1px solid #bcd4d0;border-radius:11px;font-size:16px;font-family:inherit}#askr button{border:0;background:#0f766e;color:#fff;border-radius:11px;padding:0 16px;font:700 15px inherit;font-family:inherit}";
document.head.appendChild(st);
var fab=document.createElement("button");fab.id="askf";fab.type="button";fab.textContent="💬 اسأل ميعادك";
var p=document.createElement("div");p.id="askp";
p.innerHTML='<div id="askh"><span>اسأل ميعادك</span><button type="button" id="askx">إغلاق</button></div><div id="askn">بساعدك تلاقي دكتور أو صيدلية أو معمل بس. مفيش نصايح طبية أو تشخيص.</div><div id="askm"></div><div id="askc"></div><form id="askr"><input id="aski" type="text" autocomplete="off" placeholder="اكتب سؤالك هنا..." maxlength="120"><button type="submit">إرسال</button></form>';
document.body.appendChild(fab);document.body.appendChild(p);
var M=document.getElementById("askm"),C=document.getElementById("askc"),I=document.getElementById("aski"),first=true;
function msg(h,c){var d=document.createElement("div");d.className="am "+c;if(c=="u")d.textContent=h;else d.innerHTML=h;M.appendChild(d);M.scrollTop=M.scrollHeight;return d}
function chips(a){C.innerHTML="";a.forEach(function(t){var b=document.createElement("button");b.type="button";b.textContent=t;b.onclick=function(){ask(t)};C.appendChild(b)})}
function card(d){var ph=(d["التليفون"]||"").split("/").map(function(x){return x.replace(/\s/g,"")}).filter(Boolean);
 var id=typeof lid=="function"?lid(d):"";
 return '<div class="ac"><b>'+E(d["الاسم"])+'</b><span class="at">'+E(d["التخصص"]||d["النوع"])+'</span><div class="ad">'+E([d["المنطقة"],d["العنوان"]].filter(Boolean).join(" - "))+'</div><div class="ab">'+
 (id&&d["فيه رقم"]=="نعم"?'<a class="askcall" data-pid="'+id+'" data-ev="call" data-name="'+E(d["الاسم"])+'" data-type="'+E(d["النوع"])+'" href="#">'+L('اتصال','Call')+'</a>':'')+(id?'<a class="askdet" data-go href="#p='+id+'">'+L('التفاصيل','Details')+'</a>':'')+'</div></div>'}
function open_(){p.classList.add("on");fab.classList.remove("on");if(first){first=false;
 if(EN()){msg("Welcome to Miadak! Ask me about a doctor, pharmacy or lab and which city. For example: “orthopedics doctor in Zagazig”.","b");chips(["Orthopedics in Zagazig","Pharmacy in El-Husseiniya","How do I register?","How do I install the app?","How do I advertise?"])}
 else{msg("أهلًا بيك في ميعادك! اسألني عن دكتور أو صيدلية أو معمل وفي أنهي مدينة. مثال: «عايز دكتور عظام في الزقازيق».","b");chips(["دكتور عظام في الزقازيق","صيدلية في الحسينية","ازاي أسجل نفسي؟","ازاي أثبت الموقع؟","ازاي أعلن؟"])}}setTimeout(function(){I.focus()},50)}
function close_(){p.classList.remove("on");vis()}
function vis(){var h=location.hash;var home=!h||h=="#"||h=="#home";fab.classList.toggle("on",home&&!p.classList.contains("on"))}
fab.onclick=open_;document.getElementById("askx").onclick=close_;
window.addEventListener("hashchange",vis);setTimeout(vis,300);
p.addEventListener("click",function(e){var a=e.target.closest("a[data-go]");if(a)close_()});
var last={sp:null,area:""};
function ask(t){t=(t||"").trim();if(!t)return;msg(t,"u");I.value="";var q=N(ENQ(t));setTimeout(function(){answer(q,t)},150)}
function spLabel(sp){var s=sp?sp[0]:"";var nonDoc={"صيدلية":1,"تحاليل":1,"أشعة":1,"مستشفى":1};if(!s)return "";if(nonDoc[s])return TX(s);return L("دكتور "+s,String(TX(s)).toLowerCase()+" doctor")}
var EN_NOUN={"صيدلية":["pharmacy","pharmacies"],"تحاليل":["lab","labs"],"أشعة":["radiology center","radiology centers"],"مستشفى":["hospital","hospitals"]};
var NOUN={"صيدلية":{one:"صيدلية واحدة",two:"صيدليتين",few:"صيدليات",many:"صيدلية"},
 "تحاليل":{one:"معمل واحد",two:"معملين",few:"معامل",many:"معمل"},
 "أشعة":{one:"مركز أشعة واحد",two:"مركزين أشعة",few:"مراكز أشعة",many:"مركز أشعة"},
 "مستشفى":{one:"مستشفى واحد",two:"مستشفيين",few:"مستشفيات",many:"مستشفى"}};
var DOCTOR={one:"دكتور واحد",two:"دكتورين",few:"دكاترة",many:"دكتور"};
function countPhrase(sp,n){var s=sp?sp[0]:"";if(EN()){var pp=EN_NOUN[s]||["doctor","doctors"];return n+" "+(n===1?pp[0]:pp[1])}var f=NOUN[s]||DOCTOR;
 if(n===1)return f.one;if(n===2)return f.two;if(n>=3&&n<=10)return n+" "+f.few;return n+" "+f.many}
function withSpec(sp,phrase,n){var s=sp?sp[0]:"";if(!s)return phrase;if(EN()){if(EN_NOUN[s])return phrase;return phrase+" · "+String(TX(s)).toLowerCase()}if(NOUN[s])return phrase;
 return (n<=2)?(phrase+" تخصص "+s):(phrase+" "+s)}
function cityPhrase(n){if(EN())return n===1?"in 1 city":"in "+n+" cities";if(n===1)return "في مدينة واحدة";if(n===2)return "في مدينتين";if(n>=3&&n<=10)return "في "+n+" مدن";return "في "+n+" مدينة"}
function showList(rs,sp,ar){
 msg(L("لقيت "+E(withSpec(sp,countPhrase(sp,rs.length),rs.length))+" في "+E(ar)+(rs.length>5?" (بعرض أول 5)":"")+":",
       "Found "+E(withSpec(sp,countPhrase(sp,rs.length),rs.length))+" in "+E(TX(ar))+(rs.length>5?" (showing first 5)":"")+":"),"b");
 rs.slice(0,5).forEach(function(d){msg(card(d),"b")});
 if(rs.length>5){var b=msg('<a href="#" id="askall">'+L('اعرض كل النتائج في القائمة','Show all results in the list')+'</a>',"b");b.querySelector("a").onclick=function(e){e.preventDefault();var qi=document.getElementById("q");if(qi){qi.value=EN()?(String(TX(sp[0]))+" in "+TX(ar)):(sp[0]+" "+ar);qi.dispatchEvent(new Event("input",{bubbles:true}))}close_();location.hash="";window.scrollTo(0,0)}}
 chips([]);
}
function localAnswer(q,raw){
 var D=(typeof data!="undefined"?data:[]);
 if(!D.length){msg(L("البيانات لسه بتتحمل، جرب كمان ثواني.","The data is still loading — try again in a moment."),"b");return}
 var key;for(key in R){if(R[key].k.test(q)||(R[key].ke&&R[key].ke.test(String(raw||"").toLowerCase()))){msg(EN()&&R[key].ae?R[key].ae:R[key].a,"b");chips(EN()?["Orthopedics in Zagazig","How do I register?"]:["دكتور عظام في الزقازيق","ازاي أسجل نفسي؟"]);return}}
 var r=route(q),sp=r.sp,ar=r.area;
 if(!sp&&(MED.test(q)||(EN()&&MEDE.test(String(raw||""))))){msg(L(DIS+" لو قلتلي التخصص اللي محتاجه (مثلا عظام أو أطفال) هوريك الدكاترة، أو "+waBtn(raw)+" وهنساعدك.","I only help you find a doctor, and I can't give medical advice or a diagnosis. Please ask a specialist. If you tell me the specialty you need (for example orthopedics or pediatrics) I'll show you doctors, or "+waBtn(raw)+" and we'll help."),"b");chips(EN()?["Orthopedics","Pediatrics","Dermatology","Dentistry"]:["دكتور عظام","دكتور أطفال","دكتور جلدية","دكتور أسنان"]);return}
 if(/اقرب/.test(q)&&!ar){msg(L("الأقرب بيتحدد من زر «رتّب الأقرب ليا» في الصفحة الرئيسية. لو قلتلي اسم المدينة هوريك المتاح فيها.","Nearest is set from the “Sort by nearest” button on the home page. Tell me a city and I'll show what is available there."),"b")}
 if(!sp&&last.sp&&ar&&q.split(" ").length<=3){sp=last.sp;r=route(sp[0]+" "+ar)}
 if(!sp&&!ar){
  var ex=D.filter(function(d){var n=N(d["الاسم"]).replace(/^(د |دكتور |دكتوره )/,"");return n.length>3&&q.indexOf(n)>-1}).slice(0,3);
  if(ex.length){msg(L("لقيت:","Found:"),"b");ex.forEach(function(d){msg(card(d),"b")});return}
  if(/دكتور|دكتوره|دكتورة|طبيب|عياده|عيادة|مركز|معمل|صيدليه|صيدلية|مستشفي|مستشفى/.test(q)){
   msg(L("تمام — محتاج إيه بالظبط؟ اكتب التخصص (مثال: عظام، أسنان، أطفال، جلدية، باطنة) ولو تحب المدينة كمان، وأنا أوريك المتاح عندنا.","Sure — what exactly do you need? Type the specialty (for example orthopedics, dentistry, pediatrics, dermatology, internal medicine) and the city if you like, and I will show what we have."),"b");
   chips(EN()?["Orthopedics","Dentistry","Pediatrics","Dermatology","Internal medicine","Pharmacy","Labs"]:["دكتور عظام","دكتور أسنان","دكتور أطفال","دكتور جلدية","دكتور باطنة","صيدلية","معمل تحاليل"]);return}
  msg(L('مش لاقي حاجة مطابقة لسؤالك ده في الدليل. جرب تكتب التخصص والمدينة (مثال: «دكتور عيون في الزقازيق»)، أو '+waBtn(raw)+' وهنساعدك نلاقي اللي محتاجه.','I could not find anything matching that in the directory. Try typing the specialty and the city (for example: “eye doctor in Zagazig”), or '+waBtn(raw)+' and we will help you find it.'),"b");
  chips(EN()?["Orthopedics in Zagazig","How do I register?","How do I advertise?"]:["دكتور عظام في الزقازيق","ازاي أسجل نفسي؟","ازاي أعلن؟"]);return;
 }
 if(sp&&!ar){last={sp:sp,area:""};var all=D.filter(function(d){return rowMatch(d,sp)});
  if(!all.length){msg(L("مفيش "+E(sp[0])+" متسجل عندنا لسه. تقدر تقترح علينا من القائمة، أو <a href=\"/doctor/\" data-go>سجل نفسك</a> لو إنت صاحب مكان، أو "+waBtn(raw)+".","There is no "+E(TX(sp[0]))+" listed yet. You can suggest a place from the menu, or <a href=\"/doctor/\" data-go>add your place</a> if you own one, or "+waBtn(raw)+"."),"b");return}
  var ma={};all.forEach(function(d){if(d["المنطقة"])ma[d["المنطقة"]]=1});var ks=Object.keys(ma);
  var cs=ks.slice(0,6).map(function(a){return sp[0]+" في "+a});
  if(r.alt)cs.push("دكتور أطفال");
  var mc={};all.forEach(function(d){var a=d["المنطقة"];if(a)mc[a]=(mc[a]||0)+1});
  var top=Object.keys(mc).sort(function(x,y){return mc[y]-mc[x]}).slice(0,6);
  msg(L("عندنا "+E(withSpec(sp,countPhrase(sp,all.length),all.length))+" "+cityPhrase(Object.keys(mc).length)+". أشهرها: "+top.slice(0,3).map(function(a){return E(a)+" ("+mc[a]+")"}).join("، ")+". اختار مدينة:",
        "We have "+E(withSpec(sp,countPhrase(sp,all.length),all.length))+" "+cityPhrase(Object.keys(mc).length)+". Most popular: "+top.slice(0,3).map(function(a){return E(TX(a))+" ("+mc[a]+")"}).join(", ")+". Pick a city:"),"b");
  chips(EN()?top.map(function(a){return TX(sp[0])+" in "+TX(a)}):top.map(function(a){return sp[0]+" في "+a}));return;
 }
 if(!sp&&ar){last={sp:null,area:ar};msg(L("تمام، محتاج إيه في "+E(ar)+"؟ دكتور (أي تخصص)، صيدلية، معمل ولا مركز أشعة؟","Sure — what do you need in "+E(TX(ar))+"? A doctor (any specialty), a pharmacy, a lab or a radiology center?"),"b");chips(EN()?["Pharmacy in "+TX(ar),"Lab in "+TX(ar),"Orthopedics in "+TX(ar),"Pediatrics in "+TX(ar)]:["صيدلية في "+ar,"معمل في "+ar,"دكتور عظام في "+ar,"دكتور أطفال في "+ar]);return}
 last={sp:sp,area:ar};
 if(r.kind=="rows"){showList(r.rows,sp,ar);return}
 if(r.kind=="altRows"){msg(L("مفيش "+E(spLabel(sp))+" متسجل في "+E(ar)+" لسه، بس عندنا "+E(withSpec(r.alt,countPhrase(r.alt,r.altRows.length),r.altRows.length))+" في "+E(ar)+":","There is no "+E(spLabel(sp))+" listed in "+E(TX(ar))+" yet, but we have "+E(withSpec(r.alt,countPhrase(r.alt,r.altRows.length),r.altRows.length))+" in "+E(TX(ar))+":"),"b");r.altRows.slice(0,5).forEach(function(d){msg(card(d),"b")});chips(EN()?[TX(sp[0])+" in another city"]:["دكتور "+sp[0]+" في مدينة تانية"]);return}
 if(r.kind=="noCity"){
  var any=D.filter(function(d){return rowMatch(d,sp)}),mm={};any.forEach(function(d){if(d["المنطقة"])mm[d["المنطقة"]]=1});
  msg(L("مفيش "+E(spLabel(sp))+" متسجل في "+E(ar)+" لسه. عندنا "+E(withSpec(sp,countPhrase(sp,any.length),any.length))+" في "+E(String(Object.keys(mm).length))+" مدن تانية، قولي أيها تحب. أو "+waBtn(raw)+".",
        "There is no "+E(spLabel(sp))+" listed in "+E(TX(ar))+" yet. We have "+E(withSpec(sp,countPhrase(sp,any.length),any.length))+" in "+E(String(Object.keys(mm).length))+" other cities — tell me which one you would like. Or "+waBtn(raw)+"."),"b");
  chips(EN()?Object.keys(mm).slice(0,8).map(function(a){return TX(sp[0])+" in "+TX(a)}):Object.keys(mm).slice(0,8).map(function(a){return sp[0]+" في "+a}));return;
 }
 msg(L("مفيش "+E(sp[0])+" متسجل عندنا لسه. تقدر تقترح علينا من القائمة، أو "+waBtn(raw)+" ونحاول نساعدك.","There is no "+E(TX(sp[0]))+" listed yet. You can suggest a place from the menu, or "+waBtn(raw)+" and we will try to help."),"b");
 chips(EN()?["Orthopedics","Pharmacy","Labs"]:["دكتور عظام","صيدلية","معمل"]);
}
var WURL="https://miadak-ask.rizkm781.workers.dev";
function relevant(q){var D=(typeof data!="undefined"?data:[]),sp=specOf(q),ar=areaOf(q),rs=[];
 if(sp||ar)rs=D.filter(function(d){return (!sp||rowMatch(d,sp))&&(!ar||inArea(d,ar))});
 if(!rs.length){var tk=q.split(" ").filter(function(w){return w.length>2});rs=D.filter(function(d){var t=N([d["الاسم"],d["التخصص"],d["المنطقة"],d["العنوان"]].join(" "));return tk.some(function(w){return t.indexOf(w)>-1})})}
 return rs}
function line(d){return [d["الاسم"],d["التخصص"]||d["النوع"],d["المنطقة"]].filter(Boolean).join(" - ")}
function clean(t){return (t||"").toString().replace(/<[^>]*>/g," ").replace(/https?:\/\/\S+/g,"").replace(/[0-9\u0660-\u0669+][0-9\u0660-\u0669\s\-]{5,}[0-9\u0660-\u0669]/g,"").replace(/\s+/g," ").trim().slice(0,600)}
function numClaim(a){return /[0-9\u0660-\u0669]|اتنين|اثنين|دكتورين|دكتورتين|تلات|ثلاث|اربعه|أربعه|خمسه|سته|سبعه|تمانيه|تمنيه|تسعه|عشره|نتيجتين|كذا/.test(a||"")}
var BADPH=/دكتورةين|دكتورتين|دكاترتين|دكتورهين|(?:^|[^\u0621-\u064A0-9٠-٩])(?:[1-9]|10|١|٢|٣|٤|٥|٦|٧|٨|٩|١٠)\s+(دكتور|دكتورة|صيدلية|معمل|مستشفى|مركز)(?![ء-ي])/;
function safeText(a){var parts=String(a||"").split(/(?<=[.!؟])\s+|(?<=،)\s+/);var keep=parts.filter(function(p){return p&&!numClaim(p)});return keep.join(" ").replace(/\s+/g," ").trim()}
function namesIn(a,rs){var A=N(a||"");return rs.filter(function(d){var n=N(d["الاسم"]).replace(/^(ا\.د |ا د |د |دكتور |دكتوره )/,"");return n.length>3&&A.indexOf(n)>-1}).length}
var STOP=N("و في موجود موجوده متخصص متخصصه هو هي ده دي اللي عنده عندها ممكن تقدر تقدري تكلم اتصل او لو علي على من الي بس كمان برضو يقدر يوجد متاح متاحه ليه ليها اللى له لها عيادة عياده بتاع بتاعه في فى").split(" ");
var GEN=["طبي","طبيه","تحاليل","اشعه","التخصصي","التخصصيه","كبير","كبيره","قريب","قريبه","جديد","حكومي","خاص","خاصه","تاني","تانيه","اي","ايه","واحد"];
function okNames(a,rs){var ents=rs.slice(0,8).map(function(d){return N(d["الاسم"]).replace(/^(ا\.د |ا د |د |دكتور |دكتوره )/,"")});
 var A=N(a),w=A.split(" "),i,j;
 function inEnt(t){return ents.some(function(e){return (" "+e+" ").indexOf(" "+t+" ")>-1})}
 for(i=0;i<w.length;i++){
  var isT=/^(د|دكتور|دكتوره|الدكتور|الدكتوره|ا\.د|ادكتور)$/.test(w[i]),isP=/^(مركز|معمل|معامل|مستشفي|مستشفى)$/.test(w[i]);
  if(!isT&&!isP)continue;
  var c=[];for(j=i+1;j<w.length&&c.length<4;j++){var x=w[j];if(STOP.indexOf(x)>-1)break;if(isP&&GEN.indexOf(x)>-1&&!c.length){c=null;break}c.push(x)}
  if(c===null||!c.length)continue;
  if(c.length==1&&isP&&STOP.indexOf(c[0])>-1)continue;
  var t1=c[0];if(!inEnt(t1))return false;
  for(j=1;j<c.length;j++){if(!inEnt(c.slice(0,j+1).join(" "))){if(ents.indexOf(c.slice(0,j).join(" "))>-1)break;return false}}
 }
 return true}
function worker(raw,rs){var ctl=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ctl)ctl.abort()},9000);
 return fetch(WURL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({q:raw.slice(0,200),list:rs.slice(0,8).map(line)}),signal:ctl?ctl.signal:undefined}).then(function(r){clearTimeout(tm);if(!r.ok)throw 0;return r.json()}).then(function(j){var a=clean(j&&j.answer);if(!a||j.error||!okNames(a,rs))throw 0;return a})}
function answer(q,raw){
 var D=(typeof data!="undefined"?data:[]);
 if(EN()){localAnswer(q,raw);return}
 if(!D.length){localAnswer(q,raw);return}
 var key;for(key in R){if(R[key].k.test(q)){localAnswer(q,raw);return}}
 var r=route(q);
 if(r.kind!="rows"&&r.kind!="altRows"){localAnswer(q,raw);return}
 var rs=(r.kind=="rows")?r.rows:r.altRows;
 var spUsed=(r.kind=="altRows"&&r.alt)?r.alt:r.sp;
 var intro="لقيت "+E(withSpec(spUsed,countPhrase(spUsed,rs.length),rs.length))+(r.area?" في "+E(r.area):"")+(rs.length>5?" (بعرض أول 5)":"")+":";
 var wait=msg("ثواني بدور...","b");
 worker(raw,rs).then(function(a){
  var show=(a&&!BADPH.test(a)&&namesIn(a,rs)<=Math.min(5,rs.length))?safeText(a):"";
  wait.innerHTML=E(intro)+(show?'<div style="margin-top:2px;color:#33534f">'+E(show)+'</div>':"");
  rs.slice(0,5).forEach(function(d){msg(card(d),"b")});M.scrollTop=M.scrollHeight}).catch(function(){if(wait.parentNode)wait.parentNode.removeChild(wait);localAnswer(q,raw)})
}
document.getElementById("askr").addEventListener("submit",function(e){e.preventDefault();ask(I.value)});
if(typeof window!=="undefined")window.__askTest={N:N,specOf:specOf,areaOf:areaOf,rowMatch:rowMatch,relevant:relevant,route:route,childQ:childQ,localAnswer:localAnswer,waBtn:waBtn,card:card,numClaim:numClaim,namesIn:namesIn,safeText:safeText};
})();
