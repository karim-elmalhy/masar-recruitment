/* اختبارات نظام التصميم — node tests/run-design-tests.js */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm');
var pass = 0, fail = 0;
function ok(label, cond, extra) {
  if (cond) { pass++; console.log('  PASS  ' + label); }
  else { fail++; console.log('  FAIL  ' + label + (extra ? ' → ' + extra : '')); }
}

var ROOT = path.join(__dirname, '..');
var FLOOR = 12;
var EXEMPT = ['assets/ds-c-nav-v1.css']; /* سهم القائمة رمز مش نص */

function walk(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (d) {
    if (d.name === 'node_modules' || d.name === '.git') return;
    var p = path.join(dir, d.name);
    if (d.isDirectory()) walk(p, out);
    else if (/\.(css|js|html)$/.test(d.name)) out.push(p);
  });
  return out;
}

console.log('[أرضية حجم الخط العربي]');
var tokens = fs.readFileSync(path.join(ROOT, 'assets/ds-c-v1.css'), 'utf8');
ok('التوكن --fs-min موجود و12px', /--fs-min:\s*12px/.test(tokens));
ok('--fs-10 بيشاور على الأرضية', /--fs-10:\s*var\(--fs-min\)/.test(tokens));
ok('--fs-11 بيشاور على الأرضية', /--fs-11:\s*var\(--fs-min\)/.test(tokens));
ok('--fs-12 بيشاور على الأرضية', /--fs-12:\s*var\(--fs-min\)/.test(tokens));

var files = walk(ROOT, []).filter(function (f) {
  var rel = path.relative(ROOT, f).split(path.sep).join('/');
  return EXEMPT.indexOf(rel) === -1;
});
var pat = /font-size:\s*([0-9]+(?:\.[0-9]+)?)px/g;
var bad = [];
files.forEach(function (f) {
  var src = fs.readFileSync(f, 'utf8'), m;
  while ((m = pat.exec(src))) {
    if (parseFloat(m[1]) < FLOOR) {
      var line = src.slice(0, m.index).split('\n').length;
      bad.push(path.relative(ROOT, f) + ':' + line + ' → ' + m[0]);
    }
  }
});
ok('مفيش font-size أصغر من ' + FLOOR + 'px في أي ملف', bad.length === 0, bad.slice(0, 6).join(' | '));

var doc = fs.readFileSync(path.join(ROOT, 'DESIGN.md'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'design/rules/typography.md'), 'utf8');
ok('القاعدة مكتوبة في DESIGN.md', /12px/.test(doc) && /(below 12px|under 12px|أصغر من 12)/i.test(doc));

/* ---- العدد مع الاسم: القاعدة كلها مغطاة، ومفيش رقم عريان جنب اسم جمع ---- */
(function testArabicCounts() {
  console.log('\n[العدد مع الاسم]');
  var src = fs.readFileSync(path.join(ROOT, 'assets', 'count-ar-v1.js'), 'utf8');
  var sandbox = { window: {} };
  vm.runInNewContext(src, sandbox);
  var C = sandbox.window.MasarCount;
  var p = C.phrase;
  var day = { one: 'يوم واحد معتمد', two: 'يومان معتمدان', few: 'أيام معتمدة', many: 'يومًا معتمدًا', zero: 'يوم معتمد' };
  ok('صفر → مفرد: «0 يوم معتمد»', p(0, day) === '0 يوم معتمد', p(0, day));
  ok('واحد → مفرد: «يوم واحد معتمد»', p(1, day) === 'يوم واحد معتمد', p(1, day));
  ok('اتنين → مثنى بدون رقم', p(2, day) === 'يومان معتمدان', p(2, day));
  ok('5 → جمع: «5 أيام معتمدة»', p(5, day) === '5 أيام معتمدة', p(5, day));
  ok('21 → مفرد منصوب: «21 يومًا معتمدًا»', p(21, day) === '21 يومًا معتمدًا', p(21, day));
  ok('100 وفوق → مفرد: «100 يوم معتمد»', p(100, day) === '100 يوم معتمد', p(100, day));
  ok('pl(2,"يوم") مثنى بدون رقم', C.pl(2, 'يوم') === 'يومان', C.pl(2, 'يوم'));
  ok('pl(5,"يوم") جمع', C.pl(5, 'يوم') === '5 أيام', C.pl(5, 'يوم'));
  /* المؤنث: «عهدة واحدة» مش «عهدة واحد» */
  ok('pl(1,"عهدة") مؤنث', C.pl(1, 'عهدة') === 'عهدة واحدة', C.pl(1, 'عهدة'));
  ok('pl(1,"ساعة") مؤنث', C.pl(1, 'ساعة') === 'ساعة واحدة', C.pl(1, 'ساعة'));
  ok('pl(1,"تظلم") مذكر', C.pl(1, 'تظلم') === 'تظلم واحد', C.pl(1, 'تظلم'));

  /* سكان الملفات: ممنوع رقم عريان جنب اسم جمع */
  var pages = ['me.html'].map(function (f) { return path.join(ROOT, f); });
  var bare = [];
  pages.forEach(function (f) {
    var text = fs.readFileSync(f, 'utf8');
    var re = /<\/bdi>\s*(يوم|أيام|طلب|طلبات|قسائم|مستندات|ساعات)\b/g;
    var m;
    while ((m = re.exec(text))) {
      bare.push(path.basename(f) + ' → ' + m[0]);
    }
    var re2 = /\+\s*"( يوم| أيام| طلب| طلبات)"/g;
    while ((m = re2.exec(text))) {
      bare.push(path.basename(f) + ' → ' + m[0]);
    }
  });
  ok('مفيش رقم عريان جنب اسم جمع في البوابة', bare.length === 0, bare.slice(0, 5).join(' | '));
})();

/* ---- صف الموبايل لازم يحمل حالته: الشاشة الضيقة مش بتشيل الأعمدة، فالحالة لازم تفضل في السطر ---- */
(function testMobileRowsCarryStatus() {
  console.log('\n[صف الموبايل بيحمل حالته]');
  var state = {
    pin: 'x',
    hr: {
      employees: [{ id: 'E1', name: 'أ. سامي', jobTitle: 'مدير تشغيل', status: 'active', code: 'E1', contractEnd: '2027-01-25' }],
      reviews: [
        { id: 'R1', employeeId: 'E1', employeeName: 'أ. سامي', period: '2026', status: 'draft' },
        { id: 'R2', employeeId: 'E1', employeeName: 'أ. سامي', period: '2026', status: 'final', total: 4.5, rating: 'ممتاز' }
      ],
      reviewCycles: [],
      trainings: [{ id: 'T1', title: 'برنامج', provider: 'جهة', status: 'planned', hours: 6, cost: 1000 }],
      trainingEnrollments: [{ id: 'N1', trainingId: 'T1', employeeId: 'E1', employeeName: 'أ. سامي', status: 'attended' }],
      custody: [{ id: 'C1', employeeId: 'E1', employeeName: 'أ. سامي', itemName: 'لابتوب', itemType: 'laptop', status: 'handed', handedAt: '2026-01-05', value: 20000 }],
      grievances: [{ id: 'G1', employeeId: 'E1', employeeName: 'أ. سامي', subject: 'شكوى', status: 'open', createdAt: '2026-01-05' }],
      requests: [{ id: 'Q1', employeeId: 'E1', employeeName: 'أ. سامي', type: 'advance', subject: 'سلفة', status: 'pending', priority: 'normal', createdAt: '2026-01-05' }]
    }
  };
  var calls = [];
  var D = {
    S: state, VIEWS: {}, esc: function (v) { return String(v == null ? '' : v); },
    num: function (v) { var n = Number(v); return isFinite(n) ? n : 0; },
    money: function (v) { return String(v); },
    fmtDate: function (v) { return v ? '٥ يناير ٢٠٢٦' : '—'; },
    fmtDateTime: function (v) { return String(v || ''); },
    pl: function (n, one) { return n + ' ' + one; },
    api: function () { return Promise.resolve({}); },
    modal: function () {}, toast: function () {}, closeModal: function () {},
    loadHr: function () { return Promise.resolve(); }, render: function () {},
    canDo: function () { return true; }
  };
  D.D = D;
  var sandbox = { window: { D: D, DashActions: {}, MasarCount: { phrase: function () { return ''; }, pl: function () { return ''; } } }, console: console, Date: Date, setTimeout: setTimeout };
  sandbox.window.window = sandbox.window;
  ['dash-hr-v9.js', 'dash-hr-v10.js', 'dash-alerts-v1.js'].forEach(function (f) {
    try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets', f), 'utf8'), sandbox, { filename: f }); }
    catch (e) { calls.push(f + ': ' + e.message); }
  });
  ok('ملفات الشاشات اتحمّلت للاختبار', calls.length === 0, calls.join(' | '));

  var views = ['performance', 'training', 'assets', 'grievances', 'requests', 'alert_center'];
  var missing = [];
  views.forEach(function (name) {
    var v = D.VIEWS[name];
    if (typeof v !== 'function') { missing.push(name + ': مفيش شاشة'); return; }
    var html;
    try { html = v().html; } catch (e) { missing.push(name + ': ' + e.message); return; }
    /* الكارت بيخلص عند أول جدول أو كارت تاني — من غير كده آخر كارت بيلتقط الجداول كلها */
    var cards = html.split('class="mobile-card"').slice(1).map(function (c) {
      return c.split('<div class="card desk-only"')[0].split('<div class="table-wrap"')[0];
    });
    /* مركز التنبيهات لازم يطلّع صفوف في الاختبار، وإلا القاعدة اللي تحته مش متجربة */
    if (!cards.length) {
      if (name === 'alert_center') missing.push(name + ': مفيش صفوف اتولدت للاختبار');
      return;
    }
    cards.forEach(function (c) {
      var chunk = c.slice(0, 900);
      if (!/class="badge/.test(chunk)) missing.push(name + ': صف من غير شارة حالة');
      if (/>\s*—\s*</.test(chunk)) missing.push(name + ': شرطة سايبة في صف الموبايل');
    });
    /* الشاشة الكبيرة مش بتشوف mobile-cards: أي شاشة فيها صفوف لازم يكون لها عرض ديسكتوب */
    if (html.indexOf('mobile-card') >= 0 && html.indexOf('table-wrap') < 0 && html.indexOf('desk-only') < 0) {
      missing.push(name + ': صفوف من غير عرض للديسكتوب');
    }
  });
  ok('كل صف موبايل فيه شارة الحالة ومفيش شرطة سايبة', missing.length === 0, missing.slice(0, 6).join(' | '));
})();

/* ---- الفلوس بصيغة واحدة: مفيش تنسيق أرقام محلي في أي ملف ---- */
(function testOneMoneyFormatter() {
  console.log('\n[الفلوس بصيغة واحدة]');
  var offenders = [];
  files.forEach(function (f) {
    var rel = path.relative(ROOT, f).split(path.sep).join('/');
    if (!/\.js$/.test(rel) || !/^assets\//.test(rel)) return;
    var src = fs.readFileSync(f, 'utf8');
    if (/toLocaleString\(\s*["']ar-EG["']\s*\)/.test(src)) offenders.push(rel);
  });
  ok('مفيش toLocaleString("ar-EG") في الشاشات — الفلوس من D.money', offenders.length === 0, offenders.join(' | '));
  var core = fs.readFileSync(path.join(ROOT, 'assets', 'dash-core-v13.js'), 'utf8');
  ok('D.money موجود وبيبني على Intl.NumberFormat', /function money\(v\)/.test(core) && /Intl\.NumberFormat/.test(core));
})();

/* ---- مفيش عدد مبني بالإيد: أي جمع لازم يمر على MasarCount ---- */
(function testNoHandBuiltCounts() {
  console.log('\n[العدد المبني بالإيد]');
  var nouns = 'يوم|أيام|ساعة|ساعات|موظف|موظفين|طلب|طلبات|عهدة|عهد|مستند|مستندات|خطاب|جزاء|جزاءات|تظلم|تظلمات|برنامج|برامج|مرشح|مرشحين|ملف|ملفات|تنبيه|تنبيهات|حساب|حسابات|قرار|قرارات|هدف|أهداف';
  /* \\b مش بيشتغل مع العربي (الحروف العربية مش word chars) — بنستخدم «مش متبوع بحرف عربي» */
  var re = new RegExp('\\+\\s*[A-Za-z_$][\\w$.]*\\s*\\+\\s*"\\s*(' + nouns + ')(?![\\u0600-\\u06FF])');
  var bad = [];
  files.forEach(function (f) {
    var rel = path.relative(ROOT, f).split(path.sep).join('/');
    if (!/^assets\/.*\.js$/.test(rel)) return;
    var src = fs.readFileSync(f, 'utf8');
    src.split('\n').forEach(function (line, i) {
      if (/MasarCount|D\.pl\(/.test(line)) return;
      var m = line.match(re);
      if (m) bad.push(rel + ':' + (i + 1) + ' → ' + m[0].slice(0, 60));
    });
  });
  ok('مفيش رقم ملزوق جنب اسم جمع من غير D.pl', bad.length === 0, bad.slice(0, 6).join(' | '));
})();

/* ---- أرضية المسّ 36px لكل عنصر بيتضغط، وسطر النتيجة بيلف بدل ما يخرج بره الشاشة ---- */
(function testTouchFloor() {
  console.log('\n[أرضية المسّ 36px]');
  var dsC = fs.readFileSync(path.join(ROOT, 'assets', 'ds-c-v1.css'), 'utf8');
  var letters = fs.readFileSync(path.join(ROOT, 'assets', 'letters-v1.css'), 'utf8');
  var dash = fs.readFileSync(path.join(ROOT, 'assets', 'dashboard.css'), 'utf8');
  ok('شرائح الأزرار (button.chip) ≥36px', /button\.chip[^{]*\{[^}]*min-height:\s*36px/.test(dsC));
  ok('أزرار كارت الموبايل ≥36px', !/\.mc-meta \.btn\.small \{[^}]*min-height:\s*(3[0-5]|[0-9]|1[0-9]|2[0-9])px/.test(letters));
  ok('.btn.small ≥36px في dashboard.css', /\.btn\.small \{[^}]*min-height:\s*36px/.test(dash));
  ok('.result-line بيلف بدل ما يخرج بره الشاشة', /\.result-line \{[^}]*flex-wrap:\s*wrap/.test(dash));
})();

/* ---- م.137: لائحة تنظيم العمل — قاعدة الدرع بتحترم حد 10 عمال ---- */
(function testWorkRulesRule() {
  console.log('\n[لائحة تنظيم العمل — م.137]');
  var COMP = fs.readFileSync(path.join(ROOT, 'assets', 'dash-compliance-v1.js'), 'utf8');
  var REFS = fs.readFileSync(path.join(ROOT, 'assets', 'compliance-refs-v1.js'), 'utf8');
  var COUNT = fs.readFileSync(path.join(ROOT, 'assets', 'count-ar-v1.js'), 'utf8');

  function render(n, settings) {
    var emps = [];
    for (var i = 1; i <= n; i++) emps.push({ id: 'E' + i, name: 'موظف ' + i, status: 'active' });
    var state = { pin: 'x', hr: { employees: emps, settings: settings || [], leaveTypes: [], leaveBalances: [], attendance: [], shifts: [] } };
    var calls = [];
    var D = {
      S: state, VIEWS: {}, esc: function (v) { return String(v == null ? '' : v); },
      num: function (v) { var x = Number(v); return isFinite(x) ? x : 0; },
      money: function (v) { return String(v); }, fmtDate: function (v) { return v ? '١ يناير ٢٠٢٧' : '—'; },
      thisMonthISO: function () { return '2027-01'; }, pl: function (x, one) { return x + ' ' + one; },
      api: function (p) { calls.push(p); return Promise.resolve({}); },
      toast: function () {}, render: function () {}, loadHr: function () { return Promise.resolve(); },
      setView: function () {}, addNav: function () {}
    };
    var sandbox = { window: { D: D, DashActions: {} }, console: console, Date: Date, Promise: Promise };
    sandbox.window.window = sandbox.window;
    vm.runInNewContext(COUNT, sandbox, { filename: 'count-ar-v1.js' });
    D.pl = sandbox.window.MasarCount.pl;
    vm.runInNewContext(REFS, sandbox, { filename: 'compliance-refs-v1.js' });
    vm.runInNewContext(COMP, sandbox, { filename: 'dash-compliance-v1.js' });
    var html = D.VIEWS.compliance().html;
    var rows = html.split('<tr>').filter(function (r) { return r.indexOf('لائحة تنظيم العمل') >= 0; });
    return { html: html, row: rows[0] || '', calls: calls, D: D, A: sandbox.window.DashActions };
  }

  var few = render(4, []);
  ok('أقل من 10 عمال: الصف «غير منطبقة»', /غير منطبقة/.test(few.row) && !/سليم/.test(few.row), few.row.slice(0, 160));
  ok('أقل من 10 عمال: الصف مش «بيانات ناقصة»', !/بيانات ناقصة/.test(few.row), few.row.slice(0, 160));
  ok('كارت «غير منطبقة» عدّ القاعدة مرة واحدة', /غير منطبقة<\/div><div class="val">1</.test(few.html));
  ok('الصف بيقول عدد الموظفين', /4 موظفين/.test(few.row), few.row.slice(0, 160));

  var ten = render(10, []);
  ok('10 عمال من غير تسجيل: «بيانات ناقصة»', /بيانات ناقصة/.test(ten.row), ten.row.slice(0, 200));
  ['تاريخ اللائحة', 'تاريخ تصديق الجهة الإدارية', 'رابط ملف اللائحة'].forEach(function (f) {
    ok('الناقص مذكور: ' + f, ten.row.indexOf(f) >= 0, ten.row.slice(0, 200));
  });

  var done = render(10, [
    { key: 'hr.workRules.date', value: '2026-11-01' },
    { key: 'hr.workRules.approvedAt', value: '2026-11-20' },
    { key: 'hr.workRules.fileUrl', value: 'https://example.com/rules.pdf' }
  ]);
  ok('10 عمال وبالبيانات: «سليم»', /سليم/.test(done.row) && !/بيانات ناقصة/.test(done.row), done.row.slice(0, 200));
  ok('«سليم» بيقول تواريخ اللائحة مش شرطة', /لائحة معتمدة في/.test(done.row) && /مصدَّقة في/.test(done.row), done.row.slice(0, 200));

  /* البيانات بتتحفظ بإجراء موجود (saveSettings) — مفيش إجراء باك-إند جديد */
  ok('الحفظ بيمشي على saveSettings', /action: "saveSettings"/.test(COMP));
  ok('مفاتيح اللائحة hr.workRules.*', /hr\.workRules\.date/.test(COMP) && /hr\.workRules\.approvedAt/.test(COMP) && /hr\.workRules\.fileUrl/.test(COMP));

  /* الملاحظات القانونية: الجزاءات من اللائحة (م.4 + م.153) والراحات (م.120) */
  ok('ملاحظة الجزاءات من اللائحة', /م\.4 \+ م\.153/.test(few.html));
  ok('ملاحظة تجميع الراحات م.120', /م\.120/.test(few.html));

  /* المرجع: رقم القرار الوزاري «يحتاج تأكيد» مش مرجع مؤكد */
  ok('مرجع م.137 ظاهر في الصف', /م\.137/.test(ten.row), ten.row.slice(0, 200));
  ok('قرار 162/2026 معلَّم «يحتاج تأكيد»', /162\/2026/.test(ten.row) && /يحتاج تأكيد/.test(ten.row), ten.row.slice(0, 300));

  /* التصدير بيطلّع «غير منطبقة» بدل ما يسيبها فاضية */
  ok('التصدير فيه حالة «غير منطبقة»', /SEV\.na/.test(COMP));
})();

console.log('\n' + pass + ' نجح، ' + fail + ' فشل');
process.exit(fail ? 1 : 0);
