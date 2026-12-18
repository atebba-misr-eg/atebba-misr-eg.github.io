/* ميعادك — طبقة اللغة (عربي / إنجليزي)
   بتحوّل نصوص الواجهة والتخصصات والمناطق لقايمة مترجمة ثابتة،
   وأسماء الدكاترة والعناوين العربية بتفضل زي ما هي. */
(function () {
  var KEY = 'miadak_lang';
  var L = 'ar';
  try { L = localStorage.getItem(KEY) === 'en' ? 'en' : 'ar' } catch (e) {}

  /* ===== التخصصات ===== */
  var SPEC = {
    'أسنان': 'Dentistry',
    'أطفال وحديثي الولادة': 'Pediatrics & newborns',
    'نساء وتوليد': 'Obstetrics & gynecology',
    'باطنة': 'Internal medicine',
    'عظام': 'Orthopedics',
    'معامل تحاليل': 'Medical labs',
    'جلدية': 'Dermatology',
    'جراحة عامة': 'General surgery',
    'قلب وأوعية دموية': 'Cardiology & vascular',
    'عيون': 'Ophthalmology',
    'أنف وأذن وحنجرة': 'ENT',
    'مسالك بولية': 'Urology',
    'مراكز أشعة': 'Radiology centers',
    'صدر وجهاز تنفسي': 'Chest & respiratory',
    'مخ وأعصاب': 'Neurology',
    'علاج طبيعي وإصابات ملاعب': 'Physiotherapy & sports injuries',
    'عيادات تخصصية': 'Specialty clinics',
    'عيادات متخصصة': 'Specialist clinics',
    'جراحة مخ وأعصاب': 'Neurosurgery',
    'مركز طبي': 'Medical center',
    'تخسيس وتغذية': 'Nutrition & weight loss',
    'جراحة أوعية دموية': 'Vascular surgery',
    'ممارسة عامة': 'General practice',
    'جراحة تجميل': 'Plastic surgery',
    'أورام': 'Oncology',
    'نطق وتخاطب': 'Speech therapy',
    'جهاز هضمي ومناظير': 'Gastroenterology & endoscopy',
    'مستشفى عام': 'General hospital',
    'روماتيزم': 'Rheumatology',
    'كلى': 'Nephrology',
    'علاج الآلام': 'Pain management',
    'حقن مجهري وأطفال أنابيب': 'IVF & fertility',
    'سكر وغدد صماء': 'Diabetes & endocrinology',
    'نفسي': 'Psychiatry',
    'الأشعة التداخلية': 'Interventional radiology',
    'جراحة عمود فقري': 'Spine surgery',
    'سمعيات': 'Audiology',
    'طب الأسرة': 'Family medicine',
    'ذكورة وعقم': 'Andrology & infertility',
    'كبد': 'Hepatology',
    'جراحة عامة ومناظير': 'General & laparoscopic surgery',
    'أطفال': 'Pediatrics',
    'مستشفى': 'Hospital',
    'جراحة أطفال': 'Pediatric surgery',
    'جراحة أورام': 'Surgical oncology',
    'جراحة سمنة ومناظير': 'Bariatric & laparoscopic surgery',
    'جراحة قلب وصدر': 'Cardiothoracic surgery',
    'حساسية ومناعة': 'Allergy & immunology',
    'طب المسنين': 'Geriatrics',
    'طب بيطري': 'Veterinary',
    'طب تقويمي': 'Chiropractic',
    'أمراض دم': 'Hematology'
  };

  /* ===== المناطق ===== */
  var AREA = {
    'الزقازيق': 'Zagazig',
    'فاقوس': 'Faqous',
    'الحسينية': 'El-Husseiniya',
    'العاشر من رمضان': '10th of Ramadan',
    'بلبيس': 'Bilbeis',
    'أبو كبير': 'Abu Kebir',
    'منيا القمح': 'Minya El-Qamh',
    'ديرب نجم': 'Diarb Negm',
    'كفر صقر': 'Kafr Saqr',
    'أبو حماد': 'Abu Hammad',
    'أولاد صقر': 'Awlad Saqr',
    'ههيا': 'Hihya',
    'مشتول السوق': 'Mashtoul El-Souq',
    'القرين': 'El-Qurein',
    'الإبراهيمية': 'El-Ibrahimiya',
    'صان الحجر': 'San El-Hagar',
    'القنايات': 'El-Qanayat',
    'منشأة أبو عمر': 'Monshaat Abu Omar',
    'الإسماعيلية': 'Ismailia',
    'بورسعيد': 'Port Said',
    'ميت غمر': 'Mit Ghamr',
    'التجمع الخامس': 'Fifth Settlement',
    'الإياشا': 'El-Iyasha',
    'مدينة نصر': 'Nasr City'
  };

  /* ===== المحافظات ===== */
  var GOV = {
    'القاهرة': 'Cairo', 'الجيزة': 'Giza', 'الإسكندرية': 'Alexandria', 'القليوبية': 'Qalyubia',
    'الشرقية': 'Sharqia', 'الدقهلية': 'Dakahlia', 'الغربية': 'Gharbia', 'المنوفية': 'Monufia',
    'البحيرة': 'Beheira', 'كفر الشيخ': 'Kafr El-Sheikh', 'دمياط': 'Damietta', 'بورسعيد': 'Port Said',
    'الإسماعيلية': 'Ismailia', 'السويس': 'Suez', 'شمال سيناء': 'North Sinai', 'جنوب سيناء': 'South Sinai',
    'الفيوم': 'Fayoum', 'بني سويف': 'Beni Suef', 'المنيا': 'Minya', 'أسيوط': 'Assiut',
    'سوهاج': 'Sohag', 'قنا': 'Qena', 'الأقصر': 'Luxor', 'أسوان': 'Aswan',
    'البحر الأحمر': 'Red Sea', 'الوادي الجديد': 'New Valley', 'مطروح': 'Matrouh'
  };

  /* ===== الأنواع ===== */
  var TYPE = {
    'دكتور': 'Doctor', 'صيدلية': 'Pharmacy', 'مركز طبي': 'Medical center',
    'معمل تحاليل': 'Medical lab', 'مستشفى': 'Hospital', 'مركز أشعة': 'Radiology center'
  };

  /* ===== الأقسام ===== */
  var CAT = {
    'أطباء': 'Doctors', 'صيدليات': 'Pharmacies', 'معامل': 'Labs', 'أشعة': 'Radiology',
    'مستشفيات': 'Hospitals', 'مراكز طبية': 'Medical centers', 'التصنيفات': 'Categories'
  };

  /* ===== نصوص الواجهة ===== */
  var UI = {
    'ميعادك': 'Miadak',
    'دور على دكتور أو تخصص...': 'Search a doctor or specialty...',
    'اكتب سؤالك هنا...': 'Type your question here...',
    'ابحث': 'Search', 'بحث': 'Search', 'القائمة': 'Menu', 'الإشعارات': 'Notifications',
    'تحديث': 'Refresh', 'تحديث الصفحة': 'Refresh page', 'إغلاق': 'Close',
    'جديد على ميعادك': 'New on Miadak',
    'أقرب دكتور ليك': 'Closest doctor to you',
    'أقرب دكتور ليك · الحسينية': 'Closest doctor to you · El-Husseiniya',
    'أقرب دكتور ليك بموقعك': 'Closest doctor to your location',
    'الكل ‹': 'All ‹',
    'كل التخصصات': 'All specialties',
    'الأقسام': 'Sections',
    'كل الأقسام': 'All sections',
    'إظهار أقل': 'Show less',
    'عرض كل الأقسام': 'Show all sections',
    'نتيجة': 'result',
    'فروع': 'branches',
    'فرع': 'branch',
    'كل الفروع': 'All branches',
    'التفاصيل': 'Details',
    'التفاصيل ‹': 'Details ‹',
    'صفحة الكارت ‹': 'Card page ‹',
    'صفحة الكارت': 'Card page',
    'اتصال': 'Call', 'اتصال الفرع': 'Branch call',
    'واتساب': 'WhatsApp', 'واتساب عام': 'WhatsApp',
    'الرقم قريبًا': 'Number coming soon',
    'الموقع': 'Map', 'الخريطة': 'Map',
    'موثق VIP ذهبي': 'Verified VIP · Gold',
    'موثق VIP أحمر': 'Verified VIP · Red',
    'وكمان في:': 'Also in:',
    'آخر تأكيد': 'Last confirmed',
    'مفيش نتائج': 'No results',
    'جرّب كلمة تانية أو شيّل الفلتر.': 'Try another word or clear the filter.',
    'رتّب الأقرب ليا': 'Sort by nearest to me',
    'كل المدن والمراكز': 'All cities and towns',
    'المحافظة': 'Governorate', 'المدينة أو المركز': 'City or town',
    'التخصص': 'Specialty', 'النوع': 'Type', 'المنطقة': 'Area', 'العنوان': 'Address',
    'نبذة': 'About', 'مواعيد العمل': 'Working hours', 'الخدمات': 'Services',
    'دكتور': 'Doctor',
    'اتصال وواتساب': 'Call & WhatsApp',
    'عرض لفترة محدودة': 'Limited-time offer',
    'أعلن معنا': 'Advertise with us',
    'أعلن معنا - عرض لفترة محدودة': 'Advertise with us · limited-time offer',
    'الإعلان الصغير': 'Small ad', 'السلايدر الرئيسي': 'Main slider',
    'احجز إعلانك على واتساب': 'Book your ad on WhatsApp',
    'احجز على واتساب': 'Book on WhatsApp',
    'أول أسبوع مجاني لعيادات الحسينية': 'First week free for El-Husseiniya clinics',
    'مكان إعلانك هنا': 'Your ad here',
    'عايز تعلن عن عيادتك أو معملك أو صيدليتك على ميعادك؟': 'Want to advertise your clinic, lab or pharmacy on Miadak?',
    'اعرف التفاصيل على واتساب': 'Get details on WhatsApp',
    'اشتراك موثق VIP': 'Verified VIP plan',
    'بطاقة ذهبية في أول القسم وأولوية في البحث': 'Gold card at the top of its section and search priority',
    'صور ومواعيد وخدمات': 'Photos, hours and services',
    'اعرف المميزات': 'See the features',
    'ظهور أكبر لمكانك في ميعادك': 'More visibility for your place on Miadak',
    'أنت دكتور؟': 'Are you a doctor?',
    'سجّل بياناتك في ميعادك مجانًا': 'Add your details to Miadak for free',
    'الأكثر زيارة النهاردة': 'Most visited today',
    'آخر ٧ أيام': 'Last 7 days',
    'ميعادك · دليل مجاني للأطباء والمراكز في مصر': 'Miadak · a free directory of doctors and centers in Egypt',
    'افتح ميعادك وشوف باقي الأماكن': 'Open Miadak and see the rest',
    'البيانات بتتحدث من أصحابها وممكن تكون قديمة، اتأكد قبل ما تروح.': 'Data is updated by owners and may be out of date. Confirm before you go.',
    'جميع الحقوق محفوظة': 'All rights reserved',
    'الشروط والأحكام': 'Terms', 'الخصوصية': 'Privacy', 'الرئيسية': 'Home',
    'لينكات سريعة': 'Quick links',
    'كروت قريبة': 'Nearby cards',
    'كارت للمشاركة والطباعة': 'Card for sharing and printing',
    'نسخة نضيفة للطباعة ‹': 'Clean print version ‹',
    'افتح الكارت كامل على ميعادك ‹': 'Open the full card on Miadak ‹',
    'كل الأطباء والمراكز': 'All doctors and centers',
    'مسار التصفح': 'Breadcrumb',
    'كود QR لصفحة الكارت': 'QR code for the card page',
    'لينكات داخلية': 'Internal links',
    'فيسبوك': 'Facebook', 'انستجرام': 'Instagram', 'يوتيوب': 'YouTube', 'تيك توك': 'TikTok',
    'مساء الخير': 'Good evening', 'صباح الخير': 'Good morning',
    'دليل مجاني لأطباء وصيدليات ومعامل ومراكز أشعة في مصر': 'A free directory of doctors, pharmacies, labs and radiology centers in Egypt',
    'كل الأماكن': 'All places',
    'الإعلان الصغير 60 جنيه/أسبوع': 'Small ad · EGP 60/week',
    'اعرض': 'Show', 'اقفل': 'Close', 'رجوع': 'Back', '‹ رجوع': '‹ Back',
    'الرئيسية ‹': 'Home ‹',
    'الأكثر زيارة': 'Most visited',
    'آخر ٧ أيام': 'Last 7 days',
    'بيتحدّث أوتوماتيك كل ساعة': 'Updates automatically every hour',
    'بنحمّل القائمة…': 'Loading the list…',
    'تعذر تحميل القائمة.': 'Could not load the list.',
    'لسه مفيش بيانات كفاية.': 'Not enough data yet.',
    '⭐ مميز': '⭐ Featured',
    '🆕 جديد على ميعادك': '🆕 New on Miadak',
    '📍 رتّب الأقرب ليا': '📍 Sort by nearest',
    '‹ كل الأقسام': '‹ All sections',
    '› رجوع للقائمة': '› Back to the list',
    'رجوع للقائمة': 'Back to the list',
    'نسخ الرابط أو مشاركة': 'Copy link or share',
    'انسخ الرسالة': 'Copy message',
    'انسخ اللينك': 'Copy link',
    'نزّل الـQR': 'Download QR',
    '↗ شارك على واتساب': '↗ Share on WhatsApp',
    'الخدمات': 'Services',
    'المواعيد': 'Hours',
    'رقم الطوارئ': 'Emergency number',
    'تحديد الموقع أخد وقت.': 'Locating took too long.',
    'اتأكد إن الإنترنت وخدمات الموقع شغالين وجرب تاني.': 'Check your internet and location services, then try again.',
    'كم': 'km',
    'كم (حسب المنطقة)': 'km (approx.)',
    '(تقريبًا)': '(approx.)',
    'على ميعادك، فيه العنوان والمواعيد والرقم:': 'on Miadak, with the address, hours and phone:',
    'إشعاراتك': 'Your notifications',
    'الإشعارات': 'Notifications',
    'تحديد الكل كمقروء': 'Mark all as read',
    'مفيش إشعارات لسه.': 'No notifications yet.',
    'إمبارح': 'Yesterday',
    'النهاردة': 'Today',
    'جديد': 'New',
    'افتح في ميعادك ←': 'Open in Miadak ←',
    'إشعارات ميعادك العامة — مفيش أى بيانات شخصية.': 'General Miadak notifications — no personal data.',
    'أهلاً بيك في ميعادك': 'Welcome to Miadak',
    'دليل أطباء وصيدليات ومعامل الشرقية. اختار اللي يناسبك — الدليل مفتوح للزوار برضه.': 'A directory of doctors, pharmacies and labs in Sharqia. Pick what suits you — the directory is open to visitors too.',
    'فعّل الإشعارات': 'Turn on notifications',
    '✓ الإشعارات مفعّلة': '✓ Notifications are on',
    'سجل كزائر': 'Continue as visitor',
    'سجل كطبيب': 'Doctor sign-up',
    'كمّل من غير حساب': 'Continue without an account',
    'بنجهّز…': 'Preparing…',
    'الإشعارات مرفوضة من إعدادات المتصفح': 'Notifications are blocked in your browser settings',
    'ثبّت ميعادك على الشاشة': 'Install Miadak on your screen',
    'تثبيت': 'Install',
    'تم': 'Done',
    'لاحقًا': 'Later',
    'فيديو شرح للتنزيل': 'Install video guide',
    'اضغط على زر المشاركة': 'Tap the share button',
    'زر المشاركة تحت': 'share button below',
    'اسأل ميعادك': 'Ask Miadak',
    'إرسال': 'Send',
    '💬 كلمنا على واتساب': '💬 Chat on WhatsApp',
    'اعرض كل النتائج في القائمة': 'Show all results in the list',
    'أهلًا بيك في ميعادك! قولي إنت محتاج دكتور أو صيدلية أو معمل إيه، وفي أنهي مدينة.': 'Welcome to Miadak! Tell me which doctor, pharmacy or lab you need, and in which city.',
    'بساعدك تلاقي دكتور أو صيدلية أو معمل بس. مفيش نصايح طبية أو تشخيص.': 'I help you find a doctor, pharmacy or lab only. No medical advice or diagnosis.',
    'الأكثر زيارة النهاردة': 'Most visited today',
    'جنيه/أسبوع': 'EGP/week',
    '250 جنيه/شهر، خصم 50% لفترة محدودة': 'EGP 250/month, 50% off for a limited time',
    '6 شهور 1200 جنيه · سنة 1800 جنيه': '6 months EGP 1,200 · a year EGP 1,800',
    'من نحن': 'About us',
    'الدعم': 'Support',
    'تواصل معنا': 'Contact us',
    'تابعنا على فيسبوك': 'Follow us on Facebook',
    'النسخة القديمة': 'Old version',
    'اقترح علينا': 'Suggest a place',
    'قيّم الموقع': 'Rate the site',
    'سجل نفسك': 'Add your place',
    'نزّل التطبيق': 'Get the app',
    'حسابي': 'My account',
    'ليل ميعادك': 'Miadak night mode',
    'وضع ليلي مريح للعين، بيتحفظ ليك': 'A night mode that is easy on the eyes, saved for you',
    'إشعاراتك على ميعادك': 'Your Miadak notifications',
    'سجّل بجوجل عشان يوصلك هنا أي جديد يخص كارتك أو الأماكن اللي بتتابعها.': 'Sign in with Google to get updates about your card or places you follow.',
    'سجّل بجوجل': 'Sign in with Google',
    'إشعارات ميعادك العامة': 'General Miadak notifications',
    'بيحمّل الإشعارات...': 'Loading notifications...',
    'آخر دكاترة شوفتهم': 'Recently viewed',
    'شارك': 'Share',
    'اتنسخ': 'Copied',
    'المفضلة': 'Favourites',
    'أضف للمفضلة': 'Add to favourites',
    'شيل من المفضلة': 'Remove from favourites',
    '📞 اتصال': '📞 Call',
    '🗺️ الموقع': '🗺️ Map',
    'واتساب': 'WhatsApp',
    'جميع الحقوق محفوظة © 2026 M&Y Group': 'All rights reserved © 2026 M&Y Group',
    'ده كارت': 'This is the card of',
    'على ميعادك، فيه العنوان والمواعيد والرقم:': 'on Miadak, with the address, hours and phone:',
    'فلتر': 'Filter',
    'النوع والمركز': 'Type & center',
    'استخدم موقعي': 'Use my location',
    'الأدق أولًا': 'Best match first',
    'نتايج': 'Results',
    'فلتر النتائج': 'Filter results',
    'المسافات محسوبة من وسط': 'Distances are measured from the center of',
    'مش من مكانك': 'not from your location',
    'دليل أطباء': 'Doctors in',
    'بحث في ميعادك': 'Search Miadak',
    'اكتب اسم الدكتور أو التخصص أو المنطقة': 'Type a doctor name, specialty or area',
    'اعرض كل الأقسام': 'Show all sections',
    'اقفل': 'Close',
    'عرض': 'Show',
    'الكل': 'All',
    'مسح': 'Clear',
    'تم النسخ': 'Copied',
    'الرئيسية': 'Home',
    'ميعاد': 'Miadak'
,
    '💬 اسأل ميعادك': '💬 Ask Miadak',
    'دليل أطباء': 'Doctors in',
    'كل الأطباء والمراكز': 'All doctors and centers',
    'دليل': 'Directory',
    'ميعادك — دليل': 'Miadak — directory'
  };

  /* ===== قواعد للنصوص المتغيّرة ===== */
  var RULES = [
    [/^(\d+)\s*نتيجة$/, '$1 results'],
    [/^(\d+)\s*فروع$/, '$1 branches'],
    [/^(\d+(?:\.\d+)?)\s*كم$/, '$1 km'],
    [/^([\d,]+)\s*دكتور ومركز اتضافوا النهاردة$/, '$1 doctors and centers added today'],
    [/^إحنا في (.+)، (.+) · ([\d,]+) دكتور قريب منك$/, 'You are in $1, $2 · $3 doctors near you'],
    [/^دكتور (.+) في (.+)$/, '$1 specialist in $2'],
    [/^(.+) في (.+)$/, '$1 in $2'],
    [/^دكتور (.+)$/, '$1 specialist']
  ];

  var VOCAB = {};
  [SPEC, AREA, GOV, TYPE, CAT].forEach(function (m) { Object.keys(m).forEach(function (k) { VOCAB[k] = m[k] }) });

  function known(k) { return !!(UI[k] || VOCAB[k]) }

  /* قواعد للنصوص المتغيّرة — كل قاعدة بشرط إن الجزء المتغيّر يكون معروف،
     عشان أسماء الدكاترة والعناوين العربية متتلمسش. */
  var RULES = [
    [/^(\d+)\s*نتيجة$/, '$1 results'],
    [/^(\d+)\s*فروع$/, '$1 branches'],
    [/^(\d+(?:\.\d+)?)\s*كم$/, '$1 km'],
    [/^([\d,]+)\s*دكتور ومركز اتضافوا النهاردة$/, '$1 doctors and centers added today'],
    [/^نتايج «(.+)»$/, 'Results for «$1»'],
    [/^ده كارت (.+) على ميعادك، فيه العنوان والمواعيد والرقم:$/, 'This is the card of $1 on Miadak, with the address, hours and phone:'],
    [/^المسافات محسوبة من وسط (.+) — مش من مكانك$/, 'Distances are measured from the center of $1 — not from your location'],
    [/^دليل أطباء (.+)$/, 'Doctors in $1'],
    [/^إحنا في (.+)، (.+) · ([\d,]+) دكتور قريب منك$/, 'You are in $1, $2 · $3 doctors near you']
  ];

  function tr(s) {
    if (!s) return s;
    var key = s.trim();
    if (!key) return s;
    if (UI[key]) return s.replace(key, UI[key]);
    if (VOCAB[key]) return s.replace(key, VOCAB[key]);
    for (var i = 0; i < RULES.length; i++) {
      var m = RULES[i][0].exec(key);
      if (m) {
        var rep = RULES[i][1].replace(/\$(\d)/g, function (_, n) { return tr(m[+n]) });
        return s.replace(key, rep);
      }
    }
    // «دكتور <تخصص>» — بس لو التخصص معروف
    var dm = /^دكتور (.+)$/.exec(key);
    if (dm && known(dm[1])) return s.replace(key, tr(dm[1]) + ' specialist');
    // مقاطع مفصولة بـ · أو - أو › أو ، — كل مقطع يتترجم لوحده لو معروف
    var parts = key.split(/(\s·\s|\s-\s|\s›\s|\s—\s|،\s)/);
    if (parts.length > 1) {
      var any = false;
      var joined = parts.map(function (p) {
        if (/^(\s·\s|\s-\s|\s›\s|\s—\s|،\s)$/.test(p)) return p;
        var t = UI[p.trim()] || VOCAB[p.trim()];
        if (t) { any = true; return t }
        return p;
      }).join('');
      if (any) return s.replace(key, joined);
    }
    return s;
  }

  /* ===== الترتيب العكسي للبحث بالإنجليزي ===== */
  var RQ = {};
  Object.keys(SPEC).forEach(function (k) { RQ[SPEC[k].toLowerCase()] = k; Object.keys(SPEC).forEach(function (j) {}) });
  Object.keys(TYPE).forEach(function (k) { RQ[TYPE[k].toLowerCase()] = k });
  Object.keys(AREA).forEach(function (k) { RQ[AREA[k].toLowerCase()] = k });
  Object.keys(GOV).forEach(function (k) { RQ[GOV[k].toLowerCase()] = k });
  Object.keys(SPEC).forEach(function (k) { RQ[k] = k });
  function mapQuery(q) {
    var s = String(q || '').trim();
    if (!s) return s;
    var low = s.toLowerCase();
    if (RQ[low]) return RQ[low];
    // مطابقة جزئية: أي تخصص إنجليزي جواه الكلمة اللي اتكتبت
    var hit = null;
    Object.keys(RQ).forEach(function (en) { if (!hit && en.indexOf(low) === 0) hit = RQ[en] });
    return hit || s;
  }

  /* ===== الترجمة على مستوى الـDOM ===== */
  var orig = new WeakMap();
  var origAttr = new WeakMap();
  var applying = false;

  var SKIP = { STYLE: 1, SCRIPT: 1, NOSCRIPT: 1, TEMPLATE: 1, CODE: 1, PRE: 1 };

  function translateTextNode(n) {
    var pe = n.parentElement;
    if (pe && SKIP[pe.tagName]) return;
    var v = n.nodeValue;
    // شعار «ميعادك» مقسوم على عقدتين
    var _pv = (n.previousSibling && n.previousSibling.nodeType === 3) ? (orig.get(n.previousSibling) || n.previousSibling.nodeValue) : '';
    var _logoK = pe && pe.tagName === 'B' && pe.parentElement && /(^|\s)logo(\s|$)/.test(pe.parentElement.className || '');
    if (v.trim() === 'ك' && (/ميعاد\s*$/.test(_pv) || _logoK)) {
      if (!orig.has(n)) orig.set(n, v);
      n.nodeValue = v.replace('ك', '');
      return;
    }
    if (!v || !/[\u0600-\u06FF]/.test(v)) return;
    var t = tr(v);
    if (t === v) return;
    if (!orig.has(n)) orig.set(n, v);
    n.nodeValue = t;
  }

  function translateAttrs(el) {
    ['placeholder', 'title', 'aria-label', 'alt'].forEach(function (a) {
      var v = el.getAttribute && el.getAttribute(a);
      if (!v || !/[\u0600-\u06FF]/.test(v)) return;
      var t = tr(v);
      if (t === v) return;
      var m = origAttr.get(el) || {};
      if (!m[a]) m[a] = v;
      origAttr.set(el, m);
      el.setAttribute(a, t);
    });
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { translateTextNode(root); return }
    if (root.nodeType !== 1) return;
    translateAttrs(root);
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
    var n;
    while ((n = tw.nextNode())) {
      if (n.nodeType === 3) translateTextNode(n); else translateAttrs(n);
    }
  }

  function restore(root) {
    var tw = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = tw.nextNode())) { if (orig.has(n)) { n.nodeValue = orig.get(n); orig['delete'](n) } }
    var els = (root || document.body).querySelectorAll ? (root || document.body).querySelectorAll('*') : [];
    [].forEach.call(els, function (el) {
      var m = origAttr.get(el);
      if (!m) return;
      Object.keys(m).forEach(function (a) { el.setAttribute(a, m[a]) });
      origAttr['delete'](el);
    });
  }

  var pending = null;
  function schedule() {
    if (applying || L !== 'en') return;
    if (pending) return;
    pending = setTimeout(function () { pending = null; applying = true; try { walk(document.body); hookSearch() } catch (e) {} applying = false }, 40);
  }

  function applyDir() {
    var h = document.documentElement;
    if (L === 'en') { h.setAttribute('lang', 'en'); h.setAttribute('dir', 'ltr'); h.classList.add('lang-en') }
    else { h.setAttribute('lang', 'ar'); h.setAttribute('dir', 'rtl'); h.classList.remove('lang-en') }
  }

  var CSS = ''
    + 'html.lang-en body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}'
    + 'html.lang-en .addr,html.lang-en .card h2,html.lang-en h1,html.lang-en h2,html.lang-en h3{text-align:start}'
    + '#langbtn{position:fixed;z-index:2147483000;top:calc(10px + env(safe-area-inset-top));inset-inline-start:10px;'
    + 'background:#0B3A32;color:#7FDFBF;border:1px solid #14614f;border-radius:999px;padding:7px 13px;'
    + 'font:800 12.5px/1 system-ui,Arial,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)}'
    + '#langbtn:active{transform:scale(.97)}'
    + 'html.lang-en #onb{direction:ltr}'
    + 'html.lang-en #onb .ob,html.lang-en #askp{direction:ltr}';


  function mount() {
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    var b = document.createElement('button');
    b.id = 'langbtn';
    b.type = 'button';
    b.setAttribute('aria-label', 'تغيير اللغة / Change language');
    b.textContent = L === 'en' ? 'ع' : 'EN';
    b.onclick = function () { setLang(L === 'en' ? 'ar' : 'en') };
    document.body.appendChild(b);
  }

  function hookSearch() {
    var q = document.getElementById('q');
    if (!q || q.__langHooked) return;
    q.__langHooked = true;
    var native = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    var raw = q.value;
    Object.defineProperty(q, 'value', {
      configurable: true,
      get: function () { return L === 'en' ? mapQuery(raw) : raw },
      set: function (v) { raw = v; native.set.call(q, v) }
    });
  }

  function setLang(next) {
    L = next === 'en' ? 'en' : 'ar';
    try { localStorage.setItem(KEY, L) } catch (e) {}
    var b = document.getElementById('langbtn');
    if (b) b.textContent = L === 'en' ? 'ع' : 'EN';
    if (L === 'en') { applyDir(); applying = true; walk(document.body); applying = false; hookSearch() }
    else { applying = true; restore(document.body); applying = false; applyDir() }
    // إعادة رسم نتائج البحث باللغة الجديدة
    try {
      var q = document.getElementById('q');
      if (q) { var v = q.value; q.value = v; q.dispatchEvent(new Event('input', { bubbles: true })) }
    } catch (e) {}
  }

  /* واجهة برمجية بسيطة لباقي ملفات الموقع (زي الشات) */
  window.MiadakLang = {
    on: function () { return L === 'en' },
    set: setLang,
    tr: function (s) { return L === 'en' ? tr(s) : s },
    spec: SPEC, area: AREA, type: TYPE,
    mapWords: function (text) {
      var s = String(text || ''), low = s.toLowerCase(), out = s;
      var pairs = [];
      var ALIAS = {
        'cardiologist': 'قلب وأوعية دموية', 'cardio': 'قلب وأوعية دموية', 'heart': 'قلب وأوعية دموية',
        'dentist': 'أسنان', 'dental': 'أسنان', 'teeth': 'أسنان',
        'pediatrician': 'أطفال وحديثي الولادة', 'pediatric': 'أطفال وحديثي الولادة', 'kids': 'أطفال وحديثي الولادة', 'children': 'أطفال وحديثي الولادة',
        'gynecologist': 'نساء وتوليد', 'gynecology': 'نساء وتوليد', 'obgyn': 'نساء وتوليد', 'obstetrics': 'نساء وتوليد',
        'orthopedic': 'عظام', 'orthopaedic': 'عظام', 'bones': 'عظام',
        'dermatologist': 'جلدية', 'skin': 'جلدية',
        'ophthalmologist': 'عيون', 'eye': 'عيون', 'eyes': 'عيون',
        'ent': 'أنف وأذن وحنجرة', 'ear': 'أنف وأذن وحنجرة',
        'urologist': 'مسالك بولية', 'kidney': 'كلى', 'nephrology': 'كلى',
        'internist': 'باطنة', 'internal': 'باطنة',
        'psychiatrist': 'نفسي', 'psychiatry': 'نفسي', 'mental': 'نفسي',
        'physiotherapy': 'علاج طبيعي وإصابات ملاعب', 'physio': 'علاج طبيعي وإصابات ملاعب',
        'neurologist': 'مخ وأعصاب', 'neuro': 'مخ وأعصاب',
        'surgeon': 'جراحة عامة', 'surgery': 'جراحة عامة',
        'lab': 'معمل تحاليل', 'labs': 'معمل تحاليل', 'laboratory': 'معمل تحاليل', 'analysis': 'معمل تحاليل',
        'pharmacies': 'صيدلية', 'drugstore': 'صيدلية', 'chemist': 'صيدلية',
        'radiology': 'مركز أشعة', 'xray': 'مركز أشعة', 'scan': 'مركز أشعة',
        'clinics': 'مركز طبي', 'clinic': 'مركز طبي'
      };
      Object.keys(ALIAS).forEach(function (k) { pairs.push([k, ALIAS[k]]) });
      Object.keys(SPEC).forEach(function (k) {
        pairs.push([SPEC[k], k]);
        var short = String(SPEC[k]).split(/\s*&\s*|\s*\(/)[0];
        if (short && short.length > 3) pairs.push([short, k]);
      });
      Object.keys(TYPE).forEach(function (k) { pairs.push([TYPE[k], k]) });
      Object.keys(AREA).forEach(function (k) { pairs.push([AREA[k], k]) });
      Object.keys(GOV).forEach(function (k) { pairs.push([GOV[k], k]) });
      pairs.sort(function (a, b) { return b[0].length - a[0].length });
      pairs.forEach(function (pr) {
        var en = String(pr[0]).toLowerCase(), ar = pr[1];
        if (en.length < 3) return;
        var re = new RegExp('(^|[^a-z])' + en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)', 'ig');
        out = out.replace(re, function (m, a, b) { return a + ar + b });
      });
      return out;
    }
  };

  function boot() {
    applyDir();
    mount();
    hookSearch();
    if (L === 'en') { applying = true; walk(document.body); applying = false }
    var mo = new MutationObserver(function () { schedule() });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    // أدوات التشخيص للمعاينة
    window.__langMiss = function () {
      var seen = {}, out = [];
      var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n;
      while ((n = tw.nextNode())) {
        var v = (n.nodeValue || '').trim();
        if (v && /[\u0600-\u06FF]/.test(v) && !seen[v]) { seen[v] = 1; out.push(v) }
      }
      return out;
    };
    window.__langSet = setLang;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
