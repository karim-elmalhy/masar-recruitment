/* ============================================================
   اختبارات الباك-إند من غير Google — بتشغّل apps-script/masar-backend.js
   في Node ببيئة Apps Script وهمية (Properties, Cache, Utilities).
   التشغيل:  node tests/run-backend-tests.js
   بيطبع سطر لكل اختبار، وكود الخروج 1 لو أي اختبار فشل.
   ============================================================ */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var crypto = require('crypto');

var FILE = path.join(__dirname, '..', 'apps-script', 'masar-backend.js');
var pass = 0, fail = 0;
function ok(label, cond, detail) {
  if (cond) { pass++; console.log('  PASS  ' + label); }
  else { fail++; console.log('  FAIL  ' + label + (detail ? '  →  ' + detail : '')); }
}
function throws(label, fn, match) {
  try { fn(); fail++; console.log('  FAIL  ' + label + '  →  متوقع خطأ ومفيش خطأ'); }
  catch (e) {
    var m = String(e && e.message || e);
    if (match && m.indexOf(match) < 0) { fail++; console.log('  FAIL  ' + label + '  →  رسالة غير متوقعة: ' + m); }
    else { pass++; console.log('  PASS  ' + label + '  («' + m + '»)'); }
  }
}

/* ---- بيئة Apps Script وهمية ---- */
function makeEnv() {
  var props = {}, cache = {};
  var env = {
    props: props, cache: cache, sleeps: 0,
    PropertiesService: {
      getScriptProperties: function () {
        return {
          getProperty: function (k) { return Object.prototype.hasOwnProperty.call(props, k) ? props[k] : null; },
          setProperty: function (k, v) { props[k] = String(v); },
          deleteProperty: function (k) { delete props[k]; }
        };
      }
    },
    CacheService: {
      getScriptCache: function () {
        return {
          get: function (k) { return Object.prototype.hasOwnProperty.call(cache, k) ? cache[k] : null; },
          put: function (k, v) { cache[k] = String(v); }
        };
      }
    },
    Utilities: {
      sleep: function () { env.sleeps++; },
      getUuid: function () { return 'uuid-' + Math.random().toString(36).slice(2, 10); },
      computeDigest: function (algo, txt) {
        var h = crypto.createHash('sha256').update(String(txt)).digest();
        return Array.prototype.map.call(h, function (b) { return b > 127 ? b - 256 : b; });
      },
      formatDate: function () { return '2026010112'; },
      DigestAlgorithm: { SHA_256: 'sha256' },
      Charset: { UTF_8: 'utf8' }
    }
  };
  function magic() {
    var f = function () { return magic(); };
    return new Proxy(f, {
      get: function (t, k) { if (k === Symbol.toPrimitive) return function () { return 0; }; if (k === 'toString') return function () { return ''; }; return magic(); },
      apply: function () { return magic(); }
    });
  }
  env.SpreadsheetApp = magic(); env.ContentService = magic(); env.LockService = magic();
  env.DriveApp = magic(); env.Session = magic(); env.UrlFetchApp = magic();
  return env;
}

function load(env) {
  var src = fs.readFileSync(FILE, 'utf8') +
    '\n;globalThis.__T = { requirePin_: requirePin_, pinLockLeftMs_: pinLockLeftMs_,' +
    ' checkLoginRate_: checkLoginRate_, loginKey_: loginKey_, hashPass_: hashPass_,' +
    ' payslipAllowed_: payslipAllowed_, payslipVisible_: payslipVisible_, penaltyDeductionFor_: penaltyDeductionFor_,' +
    ' PIN_MAX_TRIES: PIN_MAX_TRIES, PIN_LOCK_MINUTES: PIN_LOCK_MINUTES,' +
    ' classifyAttendanceRows_: classifyAttendanceRows_, importAttendance_: importAttendance_, saveUser_: saveUser_, publicUser_: publicUser_, teamIds_: teamIds_,' +
    ' salaryTotalsFromItems_: salaryTotalsFromItems_, SALARY_KINDS: SALARY_KINDS,' +
    ' leaveTypeAllows_: leaveTypeAllows_, leaveDaysFor_: leaveDaysFor_, leaveMovementsSummary_: leaveMovementsSummary_,' +
    ' evalLateFormula_: evalLateFormula_, lateDeductionFor_: lateDeductionFor_, monthlyAccrualAmount_: monthlyAccrualAmount_,' +
    ' phonePunchCheck_: phonePunchCheck_, groupSwitchAccrualDays_: groupSwitchAccrualDays_,' +
    ' sickPayTier_: sickPayTier_, LEAVE_TYPE_DEFAULTS: LEAVE_TYPE_DEFAULTS, moneyAr_: moneyAr_, companyIdentity_: companyIdentity_, letterVars_: letterVars_, annualEntitlement_: annualEntitlement_,' +
    ' LETTER_TEMPLATE_DEFAULTS: LETTER_TEMPLATE_DEFAULTS, attendanceAgainstShift_: attendanceAgainstShift_, shiftExpect_: shiftExpect_, timeStr_: timeStr_ };';
  var ctx = vm.createContext(Object.assign({ console: console, Date: Date }, env));
  vm.runInContext(src, ctx);
  return ctx.__T;
}

/* ---- 1) قفل كلمة مرور اللوحة ---- */
(function testPinLock() {
  console.log('\n[1] قفل كلمة مرور اللوحة بعد محاولات خاطئة');
  var env = makeEnv();
  var T = load(env);
  var now = Date.now();
  var fake = now;
  Date.now = function () { return fake; };
  env.props.ADMIN_PIN = '12345678';

  ok('PIN أقل من 8 أحرف مرفوض', (function () {
    env.props.ADMIN_PIN = '1234';
    try { T.requirePin_('1234'); return false; } catch (e) { return String(e.message).indexOf('قصيرة') >= 0; }
  })());
  env.props.ADMIN_PIN = '12345678';
  ok('PIN الصحيح بيدخل', (function () { try { T.requirePin_('12345678'); return true; } catch (e) { return false; } })());

  for (var i = 1; i < T.PIN_MAX_TRIES; i++) {
    throws('محاولة خاطئة ' + i + ' بتعدّ', function () { T.requirePin_('00000000'); }, 'باقي');
  }
  throws('المحاولة الخامسة بتقفل', function () { T.requirePin_('00000000'); }, 'اتقفل');
  throws('PIN الصحيح مرفوض أثناء القفل', function () { T.requirePin_('12345678'); }, 'مقفول');
  ok('مدة القفل ' + T.PIN_LOCK_MINUTES + ' دقيقة', Math.round(T.pinLockLeftMs_() / 60000) === T.PIN_LOCK_MINUTES,
    'المقاس: ' + Math.round(T.pinLockLeftMs_() / 60000));
  fake = now + (T.PIN_LOCK_MINUTES + 1) * 60000;
  ok('بعد انتهاء القفل PIN الصحيح بيدخل', (function () { try { T.requirePin_('12345678'); return true; } catch (e) { return false; } })());
  throws('العدّاد اتصفّر بعد النجاح', function () { T.requirePin_('00000000'); }, 'باقي ' + (T.PIN_MAX_TRIES - 1));
  Date.now = function () { return now; };
})();

/* ---- 2) حد محاولات الدخول ---- */
(function testLoginRate() {
  console.log('\n[2] حد محاولات الدخول');
  var env = makeEnv();
  var T = load(env);
  ok('بصمة الهوية مش بتكشف البريد', T.loginKey_('Someone@Masar.example').length === 16);
  ok('البصمة واحدة مهما كان حالة الحروف', T.loginKey_('Someone@Masar.example') === T.loginKey_('someone@masar.example'));
  var blocked = null;
  for (var i = 1; i <= 12; i++) {
    try { T.checkLoginRate_('someone@masar.example'); } catch (e) { blocked = i; break; }
  }
  ok('الحساب بيتقفل بعد 8 محاولات', blocked === 9, 'اتقفل عند ' + blocked);
  ok('حساب تاني مش متأثر', (function () { try { T.checkLoginRate_('other@masar.example'); return true; } catch (e) { return false; } })());
})();

/* ---- 3) تشفير كلمات السر ---- */
(function testHash() {
  console.log('\n[3] تشفير كلمات السر');
  var env = makeEnv();
  var T = load(env);
  var a = T.hashPass_('secret123', 'saltA');
  ok('نفس الكلمة ونفس الملح = نفس الهاش', a === T.hashPass_('secret123', 'saltA'));
  ok('ملح مختلف = هاش مختلف', a !== T.hashPass_('secret123', 'saltB'));
  ok('الهاش 64 حرف hex', /^[0-9a-f]{64}$/.test(a), a);
  ok('الهاش مش بيحتوي الكلمة نفسها', a.indexOf('secret123') < 0);
})();

/* ---- 4) مين يشوف كشف الراتب ---- */
(function testPayslipAuth() {
  console.log('\n[4] صلاحية كشف الراتب');
  var T = load(makeEnv());
  var empA = { id: 'emp_1', managerId: 'emp_9' };
  var empB = { id: 'emp_2', managerId: 'emp_1' };
  var hr = { role: 'hr_admin', user: { employeeId: 'emp_3' } };
  var mgr = { role: 'manager', user: { employeeId: 'emp_1' } };
  var other = { role: 'employee', user: { employeeId: 'emp_5' } };
  ok('HR بيشوف أي كشف', T.payslipAllowed_(hr, empA));
  ok('الموظف بيشوف كشفه', T.payslipAllowed_({ role: 'employee', user: { employeeId: 'emp_1' } }, empA));
  ok('المدير ممنوع يشوف كشف اللي تحته (قرار المستخدم)', !T.payslipAllowed_(mgr, empB));
  ok('المدير بيشوف كشفه هو', T.payslipAllowed_(mgr, { id: 'emp_1', managerId: 'emp_9' }));
  ok('مسؤول الرواتب بيشوف أي كشف', T.payslipAllowed_({ role: 'payroll_officer', user: {} }, empB));
  ok('المدير مش بيشوف كشف نفسه كمدير لغيره', !T.payslipAllowed_(mgr, { id: 'emp_7', managerId: 'emp_9' }));
  ok('موظف تاني مرفوض', !T.payslipAllowed_(other, empA));
  ok('من غير جلسة مرفوض', !T.payslipAllowed_(null, empA));
  ok('من غير موظف مرفوض', !T.payslipAllowed_(hr, null));
  /* القسيمة المسودة: الموظف ميشوفهاش، والمدير/HR لسه بيشوفوها */
  ok('موظف مش بيشوف قسيمة مسودة', !T.payslipVisible_({ role: 'employee', user: { employeeId: 'emp_1' } }, { status: 'draft' }));
  ok('موظف بيشوف قسيمة معتمدة', T.payslipVisible_({ role: 'employee', user: { employeeId: 'emp_1' } }, { status: 'approved' }));
  ok('موظف بيشوف قسيمة مصروفة', T.payslipVisible_({ role: 'employee', user: { employeeId: 'emp_1' } }, { status: 'paid' }));
  ok('HR بيشوف المسودة', T.payslipVisible_(hr, { status: 'draft' }));
  ok('مسؤول الرواتب بيشوف المسودة', T.payslipVisible_({ role: 'payroll_officer', user: {} }, { status: 'draft' }));
  ok('المدير بيشوف المسودة', T.payslipVisible_({ role: 'manager', user: { employeeId: 'emp_9' } }, { status: 'draft' }));
  ok('سطر من غير حالة يُعامل كمسودة', !T.payslipVisible_({ role: 'employee', user: { employeeId: 'emp_1' } }, {}));
})();


/* ---- 5) خصم الجزاءات في مسير الرواتب ---- */
(function testPenaltyDeduction() {
  console.log('\n[5] خصم الجزاءات في الرواتب');
  var T = load(makeEnv());
  var pens = [
    { id: 'p1', employeeId: 'e1', amount: 500, status: 'approved', effectiveDate: '2026-12-05' },
    { id: 'p2', employeeId: 'e1', amount: 250, status: 'approved', effectiveDate: '2026-12-20' },
    { id: 'p3', employeeId: 'e1', amount: 900, status: 'pending', effectiveDate: '2026-12-10' },
    { id: 'p4', employeeId: 'e1', amount: 700, status: 'approved', effectiveDate: '2026-11-10' },
    { id: 'p5', employeeId: 'e2', amount: 300, status: 'approved', effectiveDate: '2026-12-11' }
  ];
  var r = T.penaltyDeductionFor_(pens, 'e1', '2026-12');
  ok('بيجمع المعتمد في نفس الشهر بس', r.total === 750, 'total=' + r.total);
  ok('عدد الجزاءات المخصومة', r.count === 2, 'count=' + r.count);
  ok('مش بياخد جزاء موظف تاني', r.ids.indexOf('p5') < 0);
  ok('مش بياخد المعلّق', r.ids.indexOf('p3') < 0);
  ok('مش بياخد شهر تاني', r.ids.indexOf('p4') < 0);
  var applied = pens.map(function (p) { return p.id === 'p1' ? Object.assign({}, p, { appliedMonth: '2026-12' }) : p; });
  var r2 = T.penaltyDeductionFor_(applied, 'e1', '2026-12');
  ok('الجزاء المخصوم قبل كده مايتخصمش تاني', r2.total === 250, 'total=' + r2.total);
  ok('مفيش جزاءات = صفر', T.penaltyDeductionFor_([], 'e1', '2026-12').total === 0);
})();

/* ---- نطاق فريق المدير المباشر ---- */
(function testTeamScope() {
  console.log('\n[scope] فريق المدير المباشر');
  var env = makeEnv();
  var T = load(env);
  var emps = [
    { id: 'm1', name: 'مدير', managerId: '' },
    { id: 'e1', name: 'أ', managerId: 'm1' },
    { id: 'e2', name: 'ب', managerId: 'm1' },
    { id: 'e3', name: 'ج', managerId: 'm2' }
  ];
  var ids = T.teamIds_(emps, 'm1');
  ok('المدير نفسه داخل النطاق', !!ids.m1);
  ok('مرؤوسيه الاتنين داخلين', !!ids.e1 && !!ids.e2);
  ok('موظف مدير تاني برّه النطاق', !ids.e3);
  ok('العدد 3 (المدير + مرؤوسين)', Object.keys(ids).length === 3, JSON.stringify(Object.keys(ids)));
  ok('من غير ربط بموظف مفيش نطاق', Object.keys(T.teamIds_(emps, '')).length === 0);
  ok('مدير من غير مرؤوسين بيشوف نفسه بس', Object.keys(T.teamIds_(emps, 'm2')).length === 2);
})();

/* ---- استيراد الحضور بالجملة: التحقق والتكرار على السيرفر ---- */
(function testImportAttendance() {
  console.log('\n[bulk] استيراد الحضور بالجملة');
  var env = makeEnv();
  var T = load(env);
  var emps = [{ id: 'e1', code: 'MSR-010', name: 'أ' }, { id: 'e2', code: 'MSR-011', name: 'ب' }];
  var existing = [{ id: 'a1', employeeId: 'e1', date: '2026-12-01', status: 'present' }];

  var r1 = T.classifyAttendanceRows_([
    { line: 1, code: 'MSR-010', date: '2026-12-01', status: 'present' },   /* موجود قبل كده */
    { line: 2, code: 'MSR-010', date: '2026-12-02', status: 'present' },   /* جديد */
    { line: 3, code: 'MSR-010', date: '2026-12-02', status: 'late' },      /* مكرر جوه الملف */
    { line: 4, code: 'NOPE-1', date: '2026-12-02', status: 'present' },    /* كود غلط */
    { line: 5, code: 'MSR-011', date: 'xx', status: 'present' },           /* تاريخ غلط */
    { line: 6, code: 'MSR-011', date: '2026-12-03', status: 'weird' }      /* حالة غلط */
  ], emps, existing, 'import');

  ok('الجديد بس اللي بيتضاف', r1.adds.length === 1, 'اتضاف ' + r1.adds.length);
  ok('المسجل قبل كده والمكرر بيتخطوا', r1.skipped === 2, 'اتخطى ' + r1.skipped);
  ok('الغلط بيتحسب فشل', r1.failed === 3, 'فشل ' + r1.failed);
  ok('كل فشل ليه سبب', r1.failures.length === 3 && r1.failures.every(function (f) { return !!f.reason; }));
  ok('السبب بيذكر الكود', /NOPE-1/.test(r1.failures[0].reason), r1.failures[0].reason);
  ok('المطابقة بالكود مش حساسة للحروف', T.classifyAttendanceRows_(
    [{ line: 1, code: 'msr-011', date: '2026-12-05', status: 'present' }], emps, [], 'import').adds.length === 1);
  ok('الموظف بالـ id بياخد الأولوية', T.classifyAttendanceRows_(
    [{ line: 1, employeeId: 'e2', code: 'MSR-010', date: '2026-12-06', status: 'present' }], emps, [], 'import'
  ).adds[0].employeeId === 'e2');
  ok('الكتابة بالجملة بترجع received', r1.received === 6, 'received ' + r1.received);
  /* النداء نفسه لازم يرجّع نتيجة — السطور بتتكتب في الشيت والرد كان بيرجع فاضي،
     فالواجهة كانت بتقول «0 اتضاف» بعد ترحيل ناجح. */
  var call = T.importAttendance_([], 'import');
  ok('نداء الاستيراد بيرجّع نتيجة مش فاضي', !!call && call.ok === true, JSON.stringify(call));
  ok('النتيجة فيها عدّاد added', call && call.added === 0 && call.received === 0, JSON.stringify(call));
})();


/* ---- حسابات الدخول: لازم ينفع يتعمل حساب جديد بكلمة سر ---- */
(function testCreateUser() {
  console.log('\n[+] إنشاء حساب دخول');
  var T = load(makeEnv());
  var u = T.saveUser_({ name: 'حساب تجربة', role: 'recruiter', email: 'trial@example.com', password: 'Trial#2026x' });
  ok('الحساب اتعمل وبيرجّع بيانات عامة', !!u && !!u.id && u.email === 'trial@example.com');
  ok('مفيش hash ولا salt في الرد', u && u.passHash === undefined && u.salt === undefined);
  ok('الحساب نشط افتراضيًا', u && u.active === true);
  var threw = '';
  try { T.saveUser_({ name: 'حساب تاني', role: 'employee', email: 'two@example.com' }); }
  catch (e) { threw = String(e && e.message || e); }
  ok('حساب جديد من غير كلمة سر بيترفض', /كلمة السر/.test(threw), threw || 'مفيش خطأ');
})();
/* ---- بنود المرتب ---- */
(function testSalaryItems() {
  console.log('\n[+] بنود المرتب');
  var T = load(makeEnv());
  var items = [
    { name: 'الراتب الأساسي', kind: 'basic', amount: 10000, insurable: true },
    { name: 'بدل سكن', kind: 'housing', amount: 2000, insurable: false },
    { name: 'بدل انتقال', kind: 'transport', amount: 1000, insurable: true },
    { name: 'بدل موبايل', kind: 'mobile', amount: 300, insurable: false },
    { name: 'متغير', kind: 'variable', amount: 500, insurable: false }
  ];
  var tot = T.salaryTotalsFromItems_(items);
  ok('الأساسي لوحده', tot.basic === 10000, 'basic=' + tot.basic);
  ok('البدلات بكل الأنواع ما عدا الأساسي', tot.allowances === 3800, 'allowances=' + tot.allowances);
  ok('الإجمالي = أساسي + بدلات', tot.gross === 13800, 'gross=' + tot.gross);
  ok('قاعدة التأمينات = البنود الخاضعة بس', tot.insurableBase === 11000, 'base=' + tot.insurableBase);
  ok('عدد البنود', tot.count === 5, 'count=' + tot.count);
  ok('بند غير خاضع مش بيزود قاعدة التأمينات', T.salaryTotalsFromItems_([{ kind: 'housing', amount: 3000, insurable: false }]).insurableBase === 0);
  ok('الأساسي الخاضع بيتحسب في القاعدة', T.salaryTotalsFromItems_([{ kind: 'basic', amount: 7000, insurable: '1' }]).insurableBase === 7000);
  ok('أنواع البنود الخمسة متعرّفة', ['basic', 'housing', 'transport', 'mobile', 'variable'].every(function (k) { return !!T.SALARY_KINDS[k]; }));
})();

/* ---- شروط نوع الإجازة ---- */
(function testLeaveTypeRules() {
  console.log('\n[شروط نوع الإجازة]');
  var env = makeEnv();
  var T = load(env);
  var base = { code: 'annual', name: 'سنوية', gender: 'any', minDaysPerRequest: 0, maxDaysPerRequest: 0, maxRequestsPerMonth: 0, allowNegative: 'false' };

  ok('نوع عادي من غير شروط بيعدي', T.leaveTypeAllows_(base, { days: 3, available: 10 }).ok);
  ok('الرصيد مش كافي بيترفض', !T.leaveTypeAllows_(base, { days: 12, available: 10 }).ok);
  ok('رسالة الرصيد فيها المتاح والمطلوب', T.leaveTypeAllows_(base, { days: 12, available: 10 }).error.indexOf('10') > -1);
  ok('الرصيد السالب مسموح لو النوع بيسمح', T.leaveTypeAllows_({ allowNegative: 'true' }, { days: 12, available: 10 }).ok);
  ok('أقل مدة للطلب', !T.leaveTypeAllows_({ minDaysPerRequest: 3 }, { days: 2, available: 30 }).ok);
  ok('أقل مدة — الطلب المطابق بيعدي', T.leaveTypeAllows_({ minDaysPerRequest: 3 }, { days: 3, available: 30 }).ok);
  ok('أقصى مدة للطلب', !T.leaveTypeAllows_({ maxDaysPerRequest: 5 }, { days: 6, available: 30 }).ok);
  ok('عدد الطلبات في الشهر', !T.leaveTypeAllows_({ maxRequestsPerMonth: 2 }, { days: 1, available: 30, requestsThisMonth: 2 }).ok);
  ok('تحت سقف الطلبات بيعدي', T.leaveTypeAllows_({ maxRequestsPerMonth: 2 }, { days: 1, available: 30, requestsThisMonth: 1 }).ok);
  ok('الجنس: نوع للنساء بس', !T.leaveTypeAllows_({ gender: 'female' }, { days: 1, available: 30, gender: 'male' }).ok);
  ok('الجنس: الموظفة بتعدي', T.leaveTypeAllows_({ gender: 'female' }, { days: 1, available: 30, gender: 'female' }).ok);
  ok('الجنس any بيعدي للكل', T.leaveTypeAllows_({ gender: 'any' }, { days: 1, available: 30, gender: 'male' }).ok);
  ok('بدون رصيد (نوع غير مدفوع) مش بيتقارن', T.leaveTypeAllows_(base, { days: 40, available: null }).ok);

  console.log('\n[أيام العمل مقابل الأيام التقويمية]');
  var calc = { days: 5, calendar: 7 };
  ok('الافتراضي أيام عمل', T.leaveDaysFor_({}, calc) === 5);
  ok('countMode=working', T.leaveDaysFor_({ countMode: 'working' }, calc) === 5);
  ok('countMode=calendar', T.leaveDaysFor_({ countMode: 'calendar' }, calc) === 7);
  ok('من غير حساب بيرجع صفر', T.leaveDaysFor_({ countMode: 'calendar' }, {}) === 0);
})();

/* ---- حركات الرصيد ---- */
(function testLeaveMovements() {
  console.log('\n[حركات الرصيد]');
  var env = makeEnv();
  var T = load(env);
  var rows = [
    { kind: 'opening', days: 10 },
    { kind: 'accrual', days: 21 },
    { kind: 'carryover', days: 3 },
    { kind: 'settlement', days: -2 },
    { kind: 'leave', days: -5 }
  ];
  var s = T.leaveMovementsSummary_(rows);
  ok('الافتتاحي لوحده', s.opening === 10);
  ok('الاستحقاق لوحده', s.accrual === 21);
  ok('المرحّل لوحده', s.carryover === 3);
  ok('التسويات (سالب)', s.settlement === -2);
  ok('الإجازات المخصومة سالبة', s.leave === -5);
  ok('المستخدم = قيمة الإجازات', s.used === 5);
  ok('الرصيد = مجموع الحركات', s.total === 27, 'total=' + s.total);
  ok('عدد الحركات', s.count === 5);
  ok('قائمة فاضية = صفر', T.leaveMovementsSummary_([]).total === 0);
  ok('حركة من غير نوع بتتحسب تسوية', T.leaveMovementsSummary_([{ days: 4 }]).settlement === 4);
  ok('حركة من غير أيام = صفر', T.leaveMovementsSummary_([{ kind: 'accrual' }]).total === 0);
  ok('رصيد سالب مسموح لو الحركات كده', T.leaveMovementsSummary_([{ kind: 'leave', days: -3 }]).total === -3);
})();

/* ---- شرائح التأخير ---- */
(function testLateBrackets() {
  console.log('\n[شرائح التأخير]');
  var env = makeEnv();
  var T = load(env);
  var brackets = [
    { id: 'b1', fromMinute: 1, toMinute: 15, formula: '', active: 'true' },
    { id: 'b2', fromMinute: 16, toMinute: 30, formula: 'minutes * 0.5', active: 'true' },
    { id: 'b3', fromMinute: 31, toMinute: 60, formula: 'minutes', active: 'true' },
    { id: 'b4', fromMinute: 61, toMinute: 0, formula: 'minutes * 2', active: 'true' }
  ];
  ok('شريحة السماح بدون خصم', T.lateDeductionFor_(10, brackets).amount === 0);
  ok('شريحة السماح اتطابقت', T.lateDeductionFor_(10, brackets).bracketId === 'b1');
  ok('20 دقيقة × 0.5 = 10', T.lateDeductionFor_(20, brackets).amount === 10);
  ok('45 دقيقة × 1 = 45', T.lateDeductionFor_(45, brackets).amount === 45);
  ok('90 دقيقة في الشريحة المفتوحة = 180', T.lateDeductionFor_(90, brackets).amount === 180);
  ok('صفر دقايق = صفر خصم', T.lateDeductionFor_(0, brackets).amount === 0);
  ok('شريحة موقوفة مش بتتحسب', T.lateDeductionFor_(20, [{ id: 'x', fromMinute: 1, toMinute: 30, formula: 'minutes', active: 'false' }]).amount === 0);
  ok('برة كل الشرائح = صفر', T.lateDeductionFor_(20, [{ id: 'y', fromMinute: 31, toMinute: 60, formula: 'minutes' }]).amount === 0);
  ok('معادلة بأجر الساعة', T.lateDeductionFor_(60, [{ id: 'z', fromMinute: 1, toMinute: 0, formula: 'hourly * 0.5' }], { hourly: 100 }).amount === 50);
  ok('الخصم مش بيبقى سالب', T.lateDeductionFor_(30, [{ id: 'n', fromMinute: 1, toMinute: 0, formula: '0 - minutes' }]).amount === 0);

  console.log('\n[تقييم معادلة الخصم]');
  ok('جمع وطرح', T.evalLateFormula_('minutes + 5 - 2', { minutes: 10 }) === 13);
  ok('ضرب وقسمة', T.evalLateFormula_('minutes * 2 / 4', { minutes: 10 }) === 5);
  ok('أقواس', T.evalLateFormula_('(minutes + 10) * 2', { minutes: 5 }) === 30);
  ok('سالب في الأول', T.evalLateFormula_('-minutes + 4', { minutes: 3 }) === 1);
  ok('معادلة فاضية = صفر', T.evalLateFormula_('', { minutes: 9 }) === 0);
  ok('متغير مش معروف بيترفض', (function () { try { T.evalLateFormula_('foo * 2', { minutes: 1 }); return false; } catch (e) { return true; } })());
  ok('قوس مش مقفول بيترفض', (function () { try { T.evalLateFormula_('(minutes * 2', { minutes: 1 }); return false; } catch (e) { return true; } })());
  ok('رمز غريب بيترفض', (function () { try { T.evalLateFormula_('minutes ^ 2', { minutes: 1 }); return false; } catch (e) { return true; } })());
})();

/* ---- الاستحقاق الشهري ---- */
(function testMonthlyAccrual() {
  console.log('\n[الاستحقاق الشهري]');
  var env = makeEnv();
  var T = load(env);
  ok('21 يوم ÷ 12 = 1.75', T.monthlyAccrualAmount_(21) === 1.75);
  ok('30 يوم ÷ 12 = 2.5', T.monthlyAccrualAmount_(30) === 2.5);
  ok('15 يوم ÷ 12 = 1.25', T.monthlyAccrualAmount_(15) === 1.25);
  ok('صفر استحقاق = صفر', T.monthlyAccrualAmount_(0) === 0);
  ok('12 يوم ÷ 12 = 1', T.monthlyAccrualAmount_(12) === 1);
  ok('اتنين عشر شهر × 1.75 = 21', Math.round(T.monthlyAccrualAmount_(21) * 12 * 100) / 100 === 21);
})();

/* ---- بصمة الموبايل (موديل البيانات) ---- */
(function testPhonePunch() {
  console.log('\n[بصمة الموبايل]');
  var env = makeEnv();
  var T = load(env);
  var loc = { id: 'p1', lat: 31.2, lng: 29.9, radiusMeters: 150, active: 'true' };
  ok('فلاج مقفول = مرفوض', !T.phonePunchCheck_({ phonePunchAllowed: 'false' }, loc, { distanceMeters: 10, deviceId: 'd1' }).ok);
  ok('رسالة الفلاج المقفول بتذكر HR', T.phonePunchCheck_({}, loc, { distanceMeters: 10 }).reason.indexOf('HR') > -1);
  ok('فلاج مفتوح وجوه النطاق = مقبول', T.phonePunchCheck_({ phonePunchAllowed: 'true' }, loc, { distanceMeters: 100, deviceId: 'd1' }).ok);
  ok('برة النطاق = مرفوض', !T.phonePunchCheck_({ phonePunchAllowed: 'true' }, loc, { distanceMeters: 400, deviceId: 'd1' }).ok);
  ok('بدون موقع = مرفوض', !T.phonePunchCheck_({ phonePunchAllowed: 'true' }, loc, {}).ok);
  ok('موقع موقوف = مرفوض', !T.phonePunchCheck_({ phonePunchAllowed: 'true' }, { active: 'false', radiusMeters: 150 }, { distanceMeters: 5, deviceId: 'd1' }).ok);
  ok('جهاز مختلف = مرفوض', !T.phonePunchCheck_({ phonePunchAllowed: 'true', phonePunchDeviceId: 'devA' }, loc, { distanceMeters: 10, deviceId: 'devB' }).ok);
  ok('نفس الجهاز المعتمد = مقبول', T.phonePunchCheck_({ phonePunchAllowed: 'true', phonePunchDeviceId: 'devA' }, loc, { distanceMeters: 10, deviceId: 'devA' }).ok);
  var first = T.phonePunchCheck_({ phonePunchAllowed: 'true' }, loc, { distanceMeters: 10, deviceId: 'devA' });
  ok('أول بصمة بتربط الجهاز', first.ok && first.bindDevice === true);
  ok('النطاق الافتراضي 150 لو مش متحدد', T.phonePunchCheck_({ phonePunchAllowed: 'true' }, { active: 'true' }, { distanceMeters: 140, deviceId: 'x' }).ok);
})();

/* ---- تغيير المجموعة وسط السنة ---- */
(function testGroupSwitch() {
  console.log('\n[تغيير مجموعة الإجازات]');
  var env = makeEnv();
  var T = load(env);
  ok('نص السنة = نصف الاستحقاق', T.groupSwitchAccrualDays_(24, 6) === 12);
  ok('3 شهور من 21 = 5.25', T.groupSwitchAccrualDays_(21, 3) === 5.25);
  ok('من أول السنة = صفر', T.groupSwitchAccrualDays_(21, 0) === 0);
  ok('السنة كاملة = الاستحقاق', T.groupSwitchAccrualDays_(21, 12) === 21);
  ok('أكتر من 12 شهر بيتقص لـ12', T.groupSwitchAccrualDays_(21, 15) === 21);
  ok('استحقاق صفر = صفر', T.groupSwitchAccrualDays_(0, 6) === 0);
  ok('شهر واحد من 30 = 2.5', T.groupSwitchAccrualDays_(30, 1) === 2.5);
})();

/* ---- المعادلة قائمة بيضاء: أي حاجة غريبة بتترفض بصوت عالي ---- */
(function testFormulaWhitelist() {
  console.log('\n[معادلة الخصم — قائمة بيضاء]');
  var env = makeEnv();
  var T = load(env);
  var bad = ['minutes ** 2', 'minutes % 3', 'Math.max(minutes, 1)', 'minutes;alert(1)', 'minutes + hourly, 5',
    'new Function("return 1")', 'minutes.toString()', '"1" + minutes', 'minutes[0]', 'minutes && 1'];
  var refused = 0;
  bad.forEach(function (f) {
    try { T.evalLateFormula_(f, { minutes: 5, hourly: 10, daily: 80 }); }
    catch (e) { refused++; }
  });
  ok('كل الصيغ الغريبة اترفضت (' + refused + '/' + bad.length + ')', refused === bad.length);
  var good = ['minutes', 'minutes * 0.5', '(minutes + 5) * 2', 'hourly / 2', 'daily * 0.1', 'minutes - 2'];
  var accepted = good.filter(function (f) {
    try { T.evalLateFormula_(f, { minutes: 5, hourly: 10, daily: 80 }); return true; } catch (e) { return false; }
  }).length;
  ok('كل الصيغ المقبولة عدت (' + accepted + '/' + good.length + ')', accepted === good.length);
  var inv = T.lateDeductionFor_(20, [{ id: 'z', fromMinute: 1, toMinute: 0, formula: 'nope * 2' }]);
  ok('شريحة بمعادلة غلط بتتعلم invalid مش بتختفي', inv.invalid && inv.invalid.length > 0);
})();

/* ---- صياغة المبالغ بالعربي في المستندات ---- */
(function testMoneyAr() {
  console.log('\n[صياغة المبالغ بالعربي]');
  var env = makeEnv();
  var T = load(env);
  ok('1 → جنيه مصري واحد', T.moneyAr_(1) === 'جنيه مصري واحد', T.moneyAr_(1));
  ok('2 → جنيهان مصريان', T.moneyAr_(2) === 'جنيهان مصريان', T.moneyAr_(2));
  ok('3 → 3 جنيهات مصرية', T.moneyAr_(3) === '3 جنيهات مصرية', T.moneyAr_(3));
  ok('10 → 10 جنيهات مصرية', T.moneyAr_(10) === '10 جنيهات مصرية', T.moneyAr_(10));
  ok('11 → 11 جنيهًا مصريًا', T.moneyAr_(11) === '11 جنيهًا مصريًا', T.moneyAr_(11));
  ok('99 → 99 جنيهًا مصريًا', T.moneyAr_(99) === '99 جنيهًا مصريًا', T.moneyAr_(99));
  ok('100 → 100 جنيه مصري', T.moneyAr_(100) === '100 جنيه مصري', T.moneyAr_(100));
  ok('14500 → 14,500 جنيه مصري', T.moneyAr_(14500) === '14,500 جنيه مصري', T.moneyAr_(14500));
  ok('2500 → 2,500 جنيه مصري', T.moneyAr_(2500) === '2,500 جنيه مصري', T.moneyAr_(2500));
  ok('1500.5 فيه كسور → صيغة المفرد', T.moneyAr_(1500.5).indexOf('جنيه مصري') > 0, T.moneyAr_(1500.5));
  ok('سالب بيتكتب «سالب»', T.moneyAr_(-250).indexOf('سالب') === 0, T.moneyAr_(-250));
  ok('0 → 0 جنيه مصري', T.moneyAr_(0) === '0 جنيه مصري', T.moneyAr_(0));
})();

/* ---- القوالب: مفيش تكرار للرقم/التاريخ ولا وحدة مكرّرة ---- */
(function testLetterTemplates() {
  console.log('\n[قوالب الخطابات]');
  var env = makeEnv();
  var T = load(env);
  var dup = T.LETTER_TEMPLATE_DEFAULTS.filter(function (t) { return String(t.body).indexOf('الرقم: {{serial}}') >= 0; });
  ok('مفيش قالب فيه بلوك الرقم/التاريخ المكرر', dup.length === 0, dup.map(function (t) { return t.code; }).join(','));
  var doubleUnit = T.LETTER_TEMPLATE_DEFAULTS.filter(function (t) { return String(t.body).indexOf('}} جنيهًا مصريًا') >= 0; });
  ok('مفيش وحدة مكرّرة بعد متغير المبلغ', doubleUnit.length === 0, doubleUnit.map(function (t) { return t.code; }).join(','));
  var cert = T.LETTER_TEMPLATE_DEFAULTS.filter(function (t) { return t.code === 'salary_cert'; })[0];
  ok('خطاب الراتب فيه الإجمالي والأساسي والبدلات', cert.body.indexOf('{{totalSalary}}') > 0 && cert.body.indexOf('{{basicSalary}}') > 0 && cert.body.indexOf('{{allowances}}') > 0);
})();

/* ---- الإجازة السنوية حسب قانون العمل 14/2025 ---- */
(function testAnnualEntitlement() {
  console.log('\n[الاستحقاق السنوي — ق 14/2025]');
  var env = makeEnv();
  var T = load(env);
  function ent(hire, birth, extra) {
    return T.annualEntitlement_(Object.assign({ hireDate: hire, birthDate: birth || '' }, extra || {}), '2026-12-31');
  }
  var first = ent('2026-03-01');
  ok('أول سنة (10 شهور خدمة) بتناسب من 15', first.days === 12.5, String(first.days));
  ok('قاعدة أول سنة مكتوبة', first.rule.indexOf('أول سنة') >= 0, first.rule);
  var short = ent('2026-09-01');
  ok('أقل من 6 شهور مفيش استحقاق', short.days === 0, String(short.days) + ' · ' + short.rule);
  var second = ent('2024-06-01');
  ok('من السنة التانية 21', second.days === 21, String(second.days));
  var tenth = ent('2015-01-01');
  ok('من 10 سنين 30', tenth.days === 30, String(tenth.days));
  var aged = ent('2020-01-01', '1974-05-01');
  ok('سن 50 بيرفع لـ30', aged.days === 30, String(aged.days));
  var dis = ent('2024-06-01', '', { disabilityStatus: 'disability' });
  ok('إعاقة/قزامة 45', dis.days === 45, String(dis.days));
  var hazard = ent('2015-01-01', '', { workNature: 'hazard' });
  ok('عمل خطر +7', hazard.days === 37, String(hazard.days));
  var noHire = T.annualEntitlement_({ hireDate: '' }, '2026-12-31');
  ok('من غير تاريخ تعيين بترجع الشريحة التانية بقاعدة واضحة', noHire.days === 21 && noHire.rule.indexOf('مفيش تاريخ') >= 0, noHire.rule);
})();

/* ---- شرائح أجر المرضية (ق 14/2025) ---- */
(function testSickTiers() {
  console.log('\n[أجر المرضية — شرائح]');
  var env = makeEnv();
  var T = load(env);
  var a = T.sickPayTier_(30);
  ok('30 يوم كلها بأجر كامل', a.fullDays === 30 && a.partialDays === 0 && a.tier === 'full', JSON.stringify(a));
  var b = T.sickPayTier_(120);
  ok('120 يوم: 90 كامل + 30 بـ85%', b.fullDays === 90 && b.partialDays === 30 && b.tier === 'partial', JSON.stringify(b));
  ok('الأجر المعادل لـ120 يوم = 115.5', b.paidEquivalentDays === 115.5, String(b.paidEquivalentDays));
  var c = T.sickPayTier_(300);
  ok('300 يوم: 90 كامل + 180 بـ85% + 30 بـ75%', c.fullDays === 90 && c.partialDays === 180 && c.lowDays === 30, JSON.stringify(c));
  var d = T.sickPayTier_(400);
  ok('400 يوم فيه جزء بدون أجر', d.unpaidDays === 40 && d.tier === 'unpaid', JSON.stringify(d));
})();

/* ---- أنواع الإجازات الجديدة ---- */
(function testLeaveTypeDefaults() {
  console.log('\n[أنواع الإجازات — القانون الجديد]');
  var env = makeEnv();
  var T = load(env);
  function t(code) { return T.LEAVE_TYPE_DEFAULTS.filter(function (x) { return x.code === code; })[0]; }
  ok('العارضة بحد يومين في المرة', Number(t('casual').maxDaysPerRequest) === 2);
  ok('العارضة بتتخصم من السنوي', String(t('casual').deductFrom) === 'annual');
  ok('الوضع 120 يوم و3 مرات وبعد الولادة 45', Number(t('maternity').daysPerYear) === 120 && Number(t('maternity').maxTimes) === 3 && Number(t('maternity').postDeliveryMinDays) === 45);
  ok('الأبوة يوم واحد و3 مرات ومن غير خصم', Number(t('paternity').daysPerYear) === 1 && Number(t('paternity').maxTimes) === 3 && !t('paternity').deductFrom);
  ok('الحج مكتوب إنه سياسة شركة مش حق قانوني', String(t('hajj').note).indexOf('سياسة شركة') >= 0);
  ok('المرضية 360 يوم في السنة (شرائح)', Number(t('sick').daysPerYear) === 360);
})();

/* ---- كل إجراء لازم يكون محمي: عدّاد على كل case + قائمة عامة صريحة ---- */
(function testEveryActionGuarded() {
  console.log('\n[حماية كل الإجراءات]');
  var src = fs.readFileSync(FILE, 'utf8');
  var start = src.indexOf('function doPost(');
  var sw = src.slice(start, src.indexOf('/* ---------- الأمان ---------- */', start));
  /* العامة: الوظائف والترشيح والدخول والديمو.
     والتقييم الذاتي بيتم بـ«توكن الرابط» بتاع التقييم نفسه (publicReview/submitSelfReview)
     — بيتأكد من التوكن جوه الدالة، ومش بيدخل من غير توكن صالح. */
  var PUBLIC = ['publicJobs', 'apply', 'login', 'requestDemo', 'publicReview', 'submitSelfReview'];
  var cases = [];
  var re = /case '([A-Za-z0-9_]+)'\s*:/g, m;
  while ((m = re.exec(sw))) cases.push({ name: m[1], at: m.index });
  ok('عدد الإجراءات 130+', cases.length >= 130, cases.length);
  /* الإجراء محمي لو: فيه فحص في السطر نفسه، أو بينادي دالة جواها الفحص
     (زي meData_(body.token) اللي جواها requireUser_) */
  function fnBody(name) {
    var i = src.indexOf('function ' + name + '(');
    if (i < 0) return '';
    var j = src.indexOf('\nfunction ', i + 10);
    return src.slice(i, j > 0 ? j : i + 6000);
  }
  function guarded(text) {
    if (/requireAction_|requireUser_|requireSession_|requirePin_/.test(text)) return true;
    var ids = (text.match(/([A-Za-z_][A-Za-z0-9_]*)\s*\(/g) || []).map(function (x) { return x.replace(/\s*\($/, ''); });
    return ids.some(function (id) {
      var b = fnBody(id);
      if (!b) return false;
      if (/requireUser_|requirePin_|requireSession_|requireAction_/.test(b)) return true;
      /* مستوى تاني: الدالة بتنادي دالة تانية جواها الفحص (createCase_ ← createCaseInner_) */
      var inner = (b.match(/([A-Za-z_][A-Za-z0-9_]*)\s*\(/g) || []).map(function (x) { return x.replace(/\s*\($/, ''); });
      return inner.some(function (n2) {
        var b2 = fnBody(n2);
        return b2 && /requireUser_|requirePin_|requireSession_|requireAction_/.test(b2);
      });
    });
  }
  var unguarded = [];
  cases.forEach(function (c, i) {
    if (PUBLIC.indexOf(c.name) >= 0) return;
    var end = i + 1 < cases.length ? cases[i + 1].at : sw.length;
    if (!guarded(sw.slice(c.at, end))) unguarded.push(c.name);
  });
  ok('كل الإجراءات غير العامة محمية', unguarded.length === 0, unguarded.join(', '));
  ok('قائمة الإجراءات العامة صريحة ومحدودة', PUBLIC.length === 6);
  /* البيانات الحساسة بالتحديد */
  ['salaryItems', 'leaveMovements', 'leaveGroups', 'lateBrackets', 'punchLocations', 'hrData', 'payroll', 'payslip'].forEach(function (a) {
    var hit = cases.filter(function (c) { return c.name === a; })[0];
    if (!hit) return;
    var i = cases.indexOf(hit);
    var end = i + 1 < cases.length ? cases[i + 1].at : sw.length;
    var body = sw.slice(hit.at, end);
    ok('الإجراء الحساس «' + a + '» محمي', /requireAction_|requireUser_|requireSession_|requirePin_/.test(body));
  });
  ok('salaryItems بيقيّد الموظف على بنوده', /ownEmp/.test(sw) && /بنود موظف تاني/.test(sw));
  ok('الإشعارات بتقرا me.user.id', /me\.user && me\.user\.id/.test(src));
  /* أي استخدام لـ me.userId غلط: requireUser_ بترجّع {user:{...}} */
  ok('مفيش me.userId في الباك-إند كله', src.indexOf('me.userId') < 0, (src.match(/me\.userId/g) || []).length + ' مرة');
  ok('الـ PIN القديم لأول دخول بس', /firstLogin = user\.role === 'hr_admin' && !user\.passHash && !user\.lastLoginAt/.test(src));
  ok('عدّاد الـ PIN مشترك', /function pinFailOnce_\(/.test(src) && /pinFailOnce_\(\)/.test(src.slice(src.indexOf('function login_('), src.indexOf('function login_(') + 3000)));
})();

/* ---- الإعدادات ما بتلمسش المسير: تغيير إعداد مش المفروض يمسح أو يغيّر سطور رواتب ---- */
(function testSettingsDontTouchPayroll() {
  console.log('\n[الإعدادات والمسير]');
  var src = fs.readFileSync(FILE, 'utf8');
  var start = src.indexOf('function saveSetting_(');
  var end = src.indexOf('/* ---------- أنواع الإجازات ---------- */', start);
  var body = src.slice(start, end);
  ok('saveSetting_ مش بيكتب على Payroll', body.indexOf('Payroll') < 0);
  ok('saveSetting_ مش بينادي runPayroll', !/runPayroll/.test(body));
  var disp = src.slice(src.indexOf("case 'saveSettings'"), src.indexOf("case 'saveSettings'") + 400);
  ok('saveSettings مش بينادي runPayroll', !/runPayroll/.test(disp));
  var comp = fs.readFileSync(path.join(__dirname, '..', 'assets', 'dash-compliance-v1.js'), 'utf8');
  var minRule = comp.slice(comp.indexOf('id: "min_wage"'), comp.indexOf('id: "weekly_hours"'));
  ok('قاعدة الحد الأدنى بتقرا الإعداد مش بتكتبه', /setting\("payroll\.minWage"/.test(minRule) && !/saveSetting/.test(minRule));
})();

/* ---- ملف البنك: أي صف بحساب مش سليم بيتستثنى بدل ما يتبعت فاضي ---- */
(function testBankAccount() {
  console.log('\n[ملف البنك]');
  var src = fs.readFileSync(FILE, 'utf8');
  var start = src.indexOf('function bankAccountState_(');
  var body = src.slice(start, src.indexOf('/* ملف تحويل بنكي CSV', start));
  ok('دالة فحص الحساب موجودة', start > 0);
  var bankAccountState_ = new Function(body + '; return bankAccountState_;')();
  ok('IBAN مصري 29 خانة مقبول', bankAccountState_('EG380019000500000000263180002').ok === true);
  ok('IBAN بمسافات مقبول', bankAccountState_('EG38 0019 0005 0000 0000 2631 8000 2').ok === true);
  ok('حساب محلي 24 رقم مقبول', bankAccountState_('001900050000000026318000').ok === true);
  ok('فاضي مرفوض', bankAccountState_('').ok === false);
  ok('ناقص مرفوض', bankAccountState_('EG38001900050000000026318').ok === false);
  ok('حروف مرفوضة', bankAccountState_('ACC-12345').ok === false);
  var bf = src.slice(src.indexOf('function bankFileFor_('), src.indexOf('function csvCell_('));
  ok('الصفوف بتتقسم على حسب صلاحية الحساب', /if \(!acc\.ok\)/.test(bf));
  ok('الرد بيرجّع المستثنى وسببه', /excludedCount/.test(bf) && /reason: acc\.reason/.test(bf));
  ok('مفيش صف يطلع بحساب فاضي', /csvCell_\(acc\.value\)/.test(bf) && bf.indexOf("csvCell_(emp.bankAccount || '')") < 0);
  ok('بيوقف لو مفيش ولا صف سليم', /مفيش صف بحساب بنكي سليم/.test(bf));
})();

/* ---- كل مسار كتابة تحت قفل: doPost بياخد القفل وبيفكّه في finally ---- */
(function testWriteLocking() {
  console.log('\n[قفل الكتابة]');
  var src = fs.readFileSync(FILE, 'utf8');
  var start = src.indexOf('function doPost(');
  var doPost = src.slice(start, src.indexOf('/* ---------- الأمان ---------- */', start));
  ok('doPost بياخد ScriptLock', /LockService\.getScriptLock\(\)/.test(doPost));
  ok('waitLock موجود', /waitLock\(/.test(doPost));
  ok('releaseLock في finally جوه doPost', /finally\s*\{[\s\S]{0,200}releaseLock\(\)/.test(doPost));
  var direct = (src.match(/function [a-zA-Z_]+\([^)]*\)\s*\{[^}]{0,400}SpreadsheetApp\.getActiveSpreadsheet/g) || [])
    .map(function (m) { return (m.match(/function ([a-zA-Z_]+)/) || [])[1]; })
    .filter(function (n) { return n !== 'sheet_'; });
  ok('الشيت بيتفتح من مكان واحد بس (sheet_)', direct.length === 0, direct.join(' | '));
})();

/* ---- الترقيم من السيرفر: صفحة واحدة + نفس قواعد الشاشة ---- */
(function testListPage() {
  console.log('\n[الترقيم من السيرفر]');
  var src = fs.readFileSync(FILE, 'utf8');
  var lp = src.slice(src.indexOf('function listPage_('), src.indexOf('function hrData_('));
  ok('بيرجّع صفحة واحدة بس', /rows\.slice\(start, start \+ size\)/.test(lp));
  ok('أقصى حجم صفحة 200', /if \(size > 200\) size = 200/.test(lp));
  ok('الإجمالي وعدد الصفحات بيرجعوا مع الصفحة', /var total = rows\.length/.test(lp) && /pages: pages, total: total/.test(lp));
  ok('الحالة الفعلية: المنتهي له endDate أو archivedAt', /archivedAt/.test(lp) && /'ended' : 'active'/.test(lp));
  ok('البحث بيشمل اسم الإدارة', /deptName\[String\(e\.department/.test(lp));
  ok('الفرز على اسم الإدارة مش الـid', /sortKey === 'department'/.test(lp) && /sortVal\(/.test(lp));
  ok('حجب الرواتب للمدير والموظف شغال هنا كمان', /basicSalary', 'allowances', 'bankAccount', 'salary'/.test(lp));
  ok('listPage متسجل كإجراء ومحمي بـcore.read', /listPage: 1/.test(src) && /listPage: 'core\.read'/.test(src));
  ok('مفيش صفحة بترجع كل الصفوف لو الجدول مش معروف', /جدول غير معروف للترقيم/.test(src));
})();

/* ---- الحضور على مواعيد الوردية (بما فيها الوردية اللي بتعدي منتصف الليل) ---- */
(function testShiftExpectations() {
  console.log('\n[الحضور على مواعيد الوردية]');
  var env = makeEnv();
  var T = load(env);
  var morning = { startTime: '08:00', endTime: '16:00', graceMinutes: 10, breakMinutes: 30, name: 'صباحي' };
  var night = { startTime: '00:00', endTime: '08:00', graceMinutes: 10, breakMinutes: 30, name: 'ليلي' };
  var evening = { startTime: '16:00', endTime: '00:00', graceMinutes: 10, breakMinutes: 30, name: 'مسائي' };

  var a = T.attendanceAgainstShift_(morning, '08:05', '16:10');
  ok('حضور داخل السماح = مفيش تأخير', a.minutesLate === 0);
  ok('انصراف بعد النهاية = مفيش خروج مبكر', a.earlyLeaveMinutes === 0);
  var b = T.attendanceAgainstShift_(morning, '08:25', '15:40');
  ok('تأخير 15 دقيقة بعد السماح', b.minutesLate === 15, String(b.minutesLate));
  ok('خروج مبكر 20 دقيقة', b.earlyLeaveMinutes === 20, String(b.earlyLeaveMinutes));
  ok('المواعيد المتوقعة بترجع مع السجل', b.expectedStart === '08:00' && b.expectedEnd === '16:00');
  var c = T.attendanceAgainstShift_(night, '00:04', '08:02');
  ok('وردية ليلية 00–08: حضور 00:04 مش متأخر', c.minutesLate === 0, String(c.minutesLate));
  var d = T.attendanceAgainstShift_(evening, '16:02', '00:20');
  ok('مسائي 16–00: انصراف 00:20 بعد منتصف الليل مش خروج مبكر', d.earlyLeaveMinutes === 0, String(d.earlyLeaveMinutes));
  var e = T.attendanceAgainstShift_(evening, '16:02', '23:30');
  ok('مسائي: انصراف 23:30 = خروج مبكر 30 دقيقة', e.earlyLeaveMinutes === 30, String(e.earlyLeaveMinutes));
  var ex = T.shiftExpect_(evening);
  ok('نهاية الوردية المسائية بتتحسب اليوم اللي بعده', ex.endNextDay === true && ex.end === 24 * 60);
})();

/* ---- تصنيف الأجزاء الحساسة: بنود الراتب وشعار الشركة ---- */
(function testSensitivePartMapping() {
  console.log('\n[تصنيف الأجزاء الحساسة]');
  var src = fs.readFileSync(FILE, 'utf8');
  var mapBlock = (src.match(/var HRDATA_KEY_DOMAIN = \{([\s\S]*?)\n\};/) || [])[1] || '';
  ok('بنود الراتب متصنفة على نطاق payroll في hrData', /salaryItems:\s*'payroll'/.test(mapBlock));
  var domain = (src.match(/var ACTION_DOMAIN = \{([\s\S]*?)\n\};/) || [])[1] || '';
  ok('salaryItems ليها نطاق صلاحية', /salaryItems:\s*'payroll'/.test(domain));
  ok('uploadLogo مصنّف على settings', /uploadLogo:\s*'settings'/.test(domain));
  ok('uploadLogo بيتطلب مجموعة settings.write', /uploadLogo:\s*'settings\.write'/.test(src));
  ok('فلتر hrData بيمسح أي جزء مش مسموح للدور', /HRDATA_KEY_DOMAIN\[k\]/.test(src) && /delete data\[k\]/.test(src));
})();

/* ---- أوقات الورديات: الشيت بيرجّعها ISO بتاريخ 1899 ---- */
(function testShiftTimeStrings() {
  console.log('\n[أوقات الورديات]');
  var env = makeEnv();
  var T = load(env);
  ok('«16:00» بتفضل 16:00', T.timeStr_('16:00') === '16:00');
  ok('«8:05» بتتظبط 08:05', T.timeStr_('8:05') === '08:05');
  var iso = T.timeStr_('1899-12-30T13:54:51.000Z');
  ok('قيمة الشيت ISO ما بترجعش بتاريخ 1899', String(iso).indexOf('1899') < 0, String(iso));
  ok('الفاضي بيفضل فاضي', T.timeStr_('') === '');
})();

console.log('\n' + pass + ' نجح، ' + fail + ' فشل');
process.exit(fail ? 1 : 0);
