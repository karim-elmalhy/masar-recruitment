/* ============================================================
   اختبارات v11: الحسابات والقيد المحاسبي، ملف التأمينات،
   فحص كشف الراتب، منشئ التقارير، سجل الشاشات، أجهزة البصمة.
   التشغيل: node tests/run-v11-tests.js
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
  try { fn(); fail++; console.log('  FAIL  ' + label + '  → متوقع خطأ ومفيش خطأ'); }
  catch (e) {
    var m = String(e && e.message || e);
    if (match && m.indexOf(match) < 0) { fail++; console.log('  FAIL  ' + label + '  → رسالة غير متوقعة: ' + m); }
    else { pass++; console.log('  PASS  ' + label + '  («' + m + '»)'); }
  }
}

function makeFakeSheets() {
  var books = {};
  function Sheet(name) { this.name = name; this.rows = []; }
  Sheet.prototype.getLastRow = function () {
    var last = 0;
    this.rows.forEach(function (r, i) {
      var any = r.some(function (c) { return c !== '' && c !== null && c !== undefined; });
      if (any) last = i + 1;
    });
    return last;
  };
  Sheet.prototype.getLastColumn = function () {
    var max = 0;
    this.rows.forEach(function (r) { if (r.length > max) max = r.length; });
    return max;
  };
  Sheet.prototype.getMaxRows = function () { return Math.max(this.rows.length, 100); };
  Sheet.prototype.appendRow = function (arr) { this.rows.push(arr.slice()); };
  Sheet.prototype.deleteRow = function (n) { this.rows.splice(n - 1, 1); };
  Sheet.prototype.setFrozenRows = function () {};
  Sheet.prototype.getDataRange = function () {
    var self = this;
    return { getValues: function () {
      var last = self.getLastRow(), cols = self.getLastColumn();
      var out = [];
      for (var i = 0; i < last; i++) {
        var row = self.rows[i] || [];
        var copy = [];
        for (var c = 0; c < cols; c++) copy.push(row[c] === undefined ? '' : row[c]);
        out.push(copy);
      }
      return out;
    } };
  };
  Sheet.prototype.getRange = function (row, col, nRows, nCols) {
    var self = this;
    return {
      getValues: function () {
        var out = [];
        for (var r = 0; r < nRows; r++) {
          var src = self.rows[row - 1 + r] || [];
          var line = [];
          for (var c = 0; c < nCols; c++) line.push(src[col - 1 + c] === undefined ? '' : src[col - 1 + c]);
          out.push(line);
        }
        return out;
      },
      setValues: function (vals) {
        for (var r = 0; r < vals.length; r++) {
          var target = row - 1 + r;
          while (self.rows.length <= target) self.rows.push([]);
          for (var c = 0; c < vals[r].length; c++) self.rows[target][col - 1 + c] = vals[r][c];
        }
      },
      setNumberFormat: function () {}
    };
  };
  var ss = {
    getSheetByName: function (n) { return books[n] || null; },
    insertSheet: function (n) { books[n] = new Sheet(n); return books[n]; }
  };
  return { books: books, SpreadsheetApp: { getActiveSpreadsheet: function () { return ss; } } };
}

function makeEnv() {
  var props = {}, cache = {};
  var fake = makeFakeSheets();
  var env = {
    props: props,
    books: fake.books,
    PropertiesService: { getScriptProperties: function () { return {
      getProperty: function (k) { return props[k] === undefined ? null : props[k]; },
      setProperty: function (k, v) { props[k] = String(v); },
      deleteProperty: function (k) { delete props[k]; }
    }; } },
    CacheService: { getScriptCache: function () { return {
      get: function (k) { return cache[k] === undefined ? null : cache[k]; },
      put: function (k, v) { cache[k] = String(v); }
    }; } },
    Utilities: {
      sleep: function () {}, getUuid: function () { return 'uuid-' + Math.random().toString(36).slice(2, 10); },
      computeDigest: function (a, t) { return Array.prototype.map.call(crypto.createHash('sha256').update(String(t)).digest(), function (b) { return b > 127 ? b - 256 : b; }); },
      formatDate: function (d) { return new Date(d || Date.now()).toISOString(); },
      DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' }
    },
    SpreadsheetApp: fake.SpreadsheetApp
  };
  function magic() {
    var f = function () { return magic(); };
    return new Proxy(f, { get: function (t, k) { if (k === Symbol.toPrimitive) return function () { return 0; }; if (k === 'toString') return function () { return ''; }; return magic(); }, apply: function () { return magic(); } });
  }
  env.ContentService = magic(); env.LockService = magic(); env.DriveApp = magic();
  env.Session = magic(); env.UrlFetchApp = magic();
  return env;
}

function load(env) {
  var src = fs.readFileSync(FILE, 'utf8') +
    '\n;globalThis.__T = { accountsData_: accountsData_, saveAccount_: saveAccount_, deleteAccount_: deleteAccount_,' +
    ' savePostingMap_: savePostingMap_, payrollJournal_: payrollJournal_, insuranceFile_: insuranceFile_,' +
    ' payrollCheck_: payrollCheck_, reportBuilderData_: reportBuilderData_, runReport_: runReport_,' +
    ' saveReportDef_: saveReportDef_, deleteReportDef_: deleteReportDef_, screenLogList_: screenLogList_,' +
    ' logScreen_: logScreen_, saveDevice_: saveDevice_, deleteDevice_: deleteDevice_, devicesData_: devicesData_,' +
    ' readAll_: readAll_, appendRow_: appendRow_, ACTION_DOMAIN: ACTION_DOMAIN, ACTION_GROUP: ACTION_GROUP, monthAttendanceFor_: monthAttendanceFor_, payrollPeriod_: payrollPeriod_, settingVal_: settingVal_,' +
    ' ROLE_GROUPS: ROLE_GROUPS, doPost: doPost, requirePin_: requirePin_, skillsData_: skillsData_, saveSkill_: saveSkill_, deleteSkill_: deleteSkill_, saveSkillScale_: saveSkillScale_, saveEmployeeSkill_: saveEmployeeSkill_, deleteEmployeeSkill_: deleteEmployeeSkill_, saveJobSkill_: saveJobSkill_, deleteJobSkill_: deleteJobSkill_, saveTask_: saveTask_, deleteTask_: deleteTask_, perfData_: perfData_, saveTemplate_: saveTemplate_, deleteTemplate_: deleteTemplate_, saveReward_: saveReward_, decideReward_: decideReward_, deleteReward_: deleteReward_, alertsData_: alertsData_, saveAlertRule_: saveAlertRule_, alertTest_: alertTest_, saveAlertSchedule_: saveAlertSchedule_, deleteAlertSchedule_: deleteAlertSchedule_, saveRosterCell_: saveRosterCell_, manualPunch_: manualPunch_, saveTransaction_: saveTransaction_, deleteTransaction_: deleteTransaction_, importTransactions_: importTransactions_, saveCurrency_: saveCurrency_, deleteCurrency_: deleteCurrency_, saveDimension_: saveDimension_, deleteDimension_: deleteDimension_, computePayrollLine_: computePayrollLine_ };';
  var ctx = vm.createContext(Object.assign({ console: console, Date: Date }, env));
  vm.runInContext(src, ctx);
  return ctx.__T;
}

function seedPayroll(env) {
  var sh = env.SpreadsheetApp.getActiveSpreadsheet().insertSheet('Payroll');
  sh.appendRow(['id','month','employeeId','employeeName','basic','allowances','overtime','bonus','gross','absenceDeduction','employeeInsurance','employerInsurance','insurance','tax','martyrsFund','loanDeduction','otherDeductions','lateDeduction','net','status']);
  sh.appendRow(['pay_1','2027-01','emp_1','أحمد',5000,1000,0,0,6000,0,660,1125,660,0,30,0,0,0,5310,'draft']);
  sh.appendRow(['pay_2','2027-01','emp_2','سلمى',4000,500,0,0,4500,150,495,843.75,495,0,22.5,0,0,0,3832.5,'draft']);
  var es = env.SpreadsheetApp.getActiveSpreadsheet().insertSheet('Employees');
  es.appendRow(['id','code','name','status','insuranceNo','nationalId','bankAccount','contractEnd']);
  es.appendRow(['emp_1','MSR-010','أحمد','active','INS-1','29001011234501','123','2028-01-01']);
  es.appendRow(['emp_2','MSR-011','سلمى','active','','29001011234502','','2028-01-01']);
  es.appendRow(['emp_3','MSR-012','منى','active','INS-3','29001011234503','456','2028-01-01']);
}

/* [1] شجرة الحسابات: بذور + تحقق */
(function testAccounts() {
  console.log('\n[1] شجرة الحسابات وملف الترحيل');
  var env = makeEnv();
  var T = load(env);
  var d = T.accountsData_();
  ok('بذور شجرة الحسابات اتزرعت', d.accounts.length >= 10, d.accounts.length);
  ok('ملف الترحيل فيه 9 بنود', d.postingMap.length === 9, d.postingMap.length);
  throws('كود مكرر مرفوض', function () { T.saveAccount_({ code: '5100', name: 'مكرر', type: 'expense' }); }, 'مستخدم');
  throws('نوع غير معروف مرفوض', function () { T.saveAccount_({ code: '9999', name: 'x', type: 'weird' }); }, 'نوع');
  var a = T.saveAccount_({ code: '5300', name: 'بدلات ومزايا', type: 'expense' });
  ok('حساب جديد اتحفظ', !!a.id && a.code === '5300');
  throws('حساب مستخدم في الترحيل مايتحذفش', function () { T.deleteAccount_(d.accounts.filter(function (x) { return x.code === '5100'; })[0].id); }, 'ملف الترحيل');
  throws('حساب مش موجود في الترحيل مرفوض', function () { T.savePostingMap_([{ key: 'salary', debitAccount: '8888', creditAccount: '2100' }]); }, 'مش موجود');
  var r = T.savePostingMap_([{ key: 'salary', debitAccount: '5100', creditAccount: '2100' }]);
  ok('حفظ الترحيل بيرجع عدد البنود', r.saved === 1);
})();

/* [2] القيد المحاسبي: متوازن */
(function testJournal() {
  console.log('\n[2] القيد المحاسبي لكشف الراتب');
  var env = makeEnv();
  var T = load(env);
  seedPayroll(env);
  var j = T.payrollJournal_('2027-01');
  ok('القيد متوازن', j.balanced, JSON.stringify(j.totals));
  ok('المدين = الدائن', Math.abs(j.totals.debit - j.totals.credit) < 0.01, JSON.stringify(j.totals));
  ok('إجمالي المدين = الإجمالي + حصة صاحب العمل', Math.abs(j.totals.debit - (10500 + 1968.75)) < 0.01, j.totals.debit);
  var byAcc = {};
  j.accounts.forEach(function (a) { byAcc[a.account] = a; });
  ok('حساب الرواتب مدين 10500', byAcc['5100'] && Math.abs(byAcc['5100'].debit - 10500) < 0.01);
  ok('صافي الرواتب دائن 9142.5', byAcc['2100'] && Math.abs(byAcc['2100'].credit - 9142.5) < 0.01, byAcc['2100'] && byAcc['2100'].credit);
  ok('التأمينات دائن 3123.75', byAcc['2200'] && Math.abs(byAcc['2200'].credit - 3123.75) < 0.01);
  throws('شهر بدون مسير مرفوض', function () { T.payrollJournal_('2026-01'); }, 'مفيش سطر');
})();

/* [3] ملف التأمينات */
(function testInsurance() {
  console.log('\n[3] ملف التأمينات الشهري');
  var env = makeEnv();
  var T = load(env);
  seedPayroll(env);
  var f = T.insuranceFile_('2027-01');
  ok('صفين في الملف', f.rows.length === 2, f.rows.length);
  ok('إجمالي حصة العامل 1155', Math.abs(f.totals.ee - 1155) < 0.01, f.totals.ee);
  ok('إجمالي حصة صاحب العمل 1968.75', Math.abs(f.totals.er - 1968.75) < 0.01, f.totals.er);
  ok('الإجمالي 3123.75', Math.abs(f.totals.total - 3123.75) < 0.01);
  ok('الرقم التأميني من ملف الموظف', f.rows.some(function (r) { return r.insuranceNo === 'INS-1'; }));
})();

/* [4] فحص الكشف */
(function testCheck() {
  console.log('\n[4] فحص كشف الراتب قبل الاعتماد');
  var env = makeEnv();
  var T = load(env);
  seedPayroll(env);
  var c = T.payrollCheck_('2027-01');
  ok('موظف نشط مش في المسير = ملاحظة مانعة', c.blockers === 1 && c.notes.some(function (n) { return n.code === 'missing_line'; }), JSON.stringify(c.notes));
  ok('خصم غياب يظهر كملاحظة للعلم', c.notes.some(function (n) { return n.code === 'absence' && n.severity === 'info'; }));
  ok('رقم تأمين ناقص يظهر للعلم', c.notes.some(function (n) { return n.code === 'no_insurance'; }));
  ok('حساب بنك ناقص يظهر للعلم', c.notes.some(function (n) { return n.code === 'no_bank'; }));
  var empty = T.payrollCheck_('2026-01');
  ok('شهر بدون مسير ملاحظة مانعة', empty.blockers === 1 && empty.notes[0].code === 'no_run');
})();

/* [5] منشئ التقارير */
(function testReports() {
  console.log('\n[5] منشئ التقارير وتعريفاته المحفوظة');
  var env = makeEnv();
  var T = load(env);
  seedPayroll(env);
  var b = T.reportBuilderData_();
  ok('خمسة مصادر بيانات', b.datasets.length === 5, b.datasets.length);
  ok('فيه تعريفات جاهزة', b.presets.length >= 6);
  var r = T.runReport_({ datasetId: 'payroll', columns: ['employeeName', 'net'], filters: {} });
  ok('تشغيل تقرير الرواتب بيرجع صفين', r.count === 2, r.count);
  ok('الأعمدة المطلوبة بس', r.columns.length === 2 && r.columns[0].key === 'employeeName');
  var f = T.runReport_({ datasetId: 'payroll', columns: ['employeeName'], filters: { status: 'approved' } });
  ok('فلتر الحالة بيصفّي', f.count === 0, f.count);
  throws('مصدر غير معروف مرفوض', function () { T.runReport_({ datasetId: 'nope' }); }, 'غير معروف');
  var d = T.saveReportDef_({ name: 'تقريري', datasetId: 'employees', columns: ['code', 'name'], filters: { status: 'active' } });
  ok('تعريف محفوظ اترجع', !!d.id && d.name === 'تقريري');
  ok('الأعمدة اتخزنت كنص', d.columns === 'code,name');
  var b2 = T.reportBuilderData_();
  ok('التعريف المحفوظ يظهر في القائمة', b2.defs.some(function (x) { return x.name === 'تقريري'; }));
  T.deleteReportDef_(d.id);
  ok('حذف التعريف', T.reportBuilderData_().defs.length === 0);
})();

/* [6] سجل الشاشات + الأجهزة */
(function testLogDevices() {
  console.log('\n[6] سجل الشاشات وأجهزة البصمة');
  var env = makeEnv();
  var T = load(env);
  env.props.ADMIN_PIN = '12345678';
  var res = T.logScreen_({ pin: '12345678', view: 'payroll', title: 'الرواتب' });
  ok('تسجيل شاشة ناجح', res.ok === true);
  var list = T.screenLogList_({});
  ok('السجل فيه صف واحد', list.total === 1 && list.rows[0].view === 'payroll', JSON.stringify(list));
  throws('تسجيل شاشة من غير جلسة مرفوض', function () { T.logScreen_({ view: 'payroll' }); }, 'الجلسة');
  var dv = T.saveDevice_({ name: 'ماكينة المدخل', serial: 'SN-001', branch: 'المقر' });
  ok('جهاز اتحفظ', !!dv.id && dv.serial === 'SN-001');
  throws('رقم تسلسلي مكرر مرفوض', function () { T.saveDevice_({ name: 'تانية', serial: 'SN-001' }); }, 'مسجل');
  throws('جهاز بدون تسلسلي مرفوض', function () { T.saveDevice_({ name: 'x' }); }, 'التسلسلي');
  ok('قراءة الأجهزة', T.devicesData_().devices.length === 1);
  T.deleteDevice_(dv.id);
  ok('حذف الجهاز', T.devicesData_().devices.length === 0);
})();

/* [7] كل الإجراءات الجديدة مصنّفة ومحمية */
(function testAuth() {
  console.log('\n[7] صلاحيات الإجراءات الجديدة');
  var env = makeEnv();
  var T = load(env);
  ['accountsData','saveAccount','deleteAccount','savePostingMap','payrollJournal','insuranceFile','payrollCheck',
   'reportBuilderData','runReport','saveReportDef','deleteReportDef','screenLogList','devicesData','saveDevice','deleteDevice'].forEach(function (a) {
    ok('الإجراء ' + a + ' مصنّف', !!T.ACTION_DOMAIN[a] && !!T.ACTION_GROUP[a]);
  });
  ok('مسؤول الرواتب يقرا التقارير', (T.ROLE_GROUPS.payroll_officer || []).indexOf('reports.read') >= 0);
  ok('مدير HR يكتب التقارير', (T.ROLE_GROUPS.hr_manager || []).indexOf('reports.write') >= 0);
  ok('الموظف مالوش صلاحيات إدارية', (T.ROLE_GROUPS.employee || []).length === 0);
})();

/* [8] قاعدة الغياب: مفيش خصم قبل التعيين أو قبل بدء العمل، والإجازة مش غياب */
(function testAbsenceRules() {
  console.log('\n[8] الغياب: التعيين وبدء العمل والإجازة');
  var env = makeEnv();
  var T = load(env);
  var ss = env.SpreadsheetApp.getActiveSpreadsheet();
  var es = ss.insertSheet('Employees');
  es.appendRow(['id','code','name','status','hireDate']);
  es.appendRow(['emp_1','MSR-010','أحمد','active','2027-01-10']);
  var at = ss.insertSheet('Attendance');
  at.appendRow(['id','employeeId','date','status']);
  at.appendRow(['a1','emp_1','2027-01-05','absent']);  /* قبل التعيين */
  at.appendRow(['a2','emp_1','2027-01-12','absent']);  /* بعد التعيين */
  at.appendRow(['a3','emp_1','2027-01-13','absent']);  /* عليه إجازة معتمدة */
  var lv = ss.insertSheet('Leaves');
  lv.appendRow(['id','employeeId','type','fromDate','toDate','days','status']);
  lv.appendRow(['l1','emp_1','annual','2027-01-13','2027-01-14',2,'approved']);
  var st = ss.insertSheet('Settings');
  st.appendRow(['key','value','label','note']);
  st.appendRow(['company.goLiveDate','2027-01-08','','']);
  var r = T.monthAttendanceFor_('emp_1','2027-01');
  ok('غياب قبل التعيين مش محسوب', r.absentDays === 1, JSON.stringify(r));
  ok('الإجازة المعتمدة مش غياب', r.absentDays === 1);
  ok('أيام الإجازة المدفوعة ظاهرة كسطر مستقل', r.paidLeaveDays === 2, r.paidLeaveDays);
  ok('بداية الاحتساب بعد بدء العمل والتعيين', r.countFrom === '2027-01-10', r.countFrom);
  ok('الفترة راجعة مع النتيجة', r.periodFrom === '2027-01-01' && r.periodTo === '2027-01-31', JSON.stringify(r));
  /* من غير تاريخ بدء عمل: التعيين كافي */
  st.rows[1][1] = '';
  var r2 = T.monthAttendanceFor_('emp_1','2027-01');
  ok('من غير بدء عمل: التعيين يمنع ما قبله', r2.absentDays === 1, JSON.stringify(r2));
})();

/* [9] المهام والمهارات */
(function testSkillsTasks() {
  console.log('\n[9] المهارات والمهام');
  var env = makeEnv();
  var T = load(env);
  var ss = env.SpreadsheetApp.getActiveSpreadsheet();
  var es = ss.insertSheet('Employees');
  es.appendRow(['id','code','name','status','jobTitle']);
  es.appendRow(['emp_1','MSR-010','أحمد','active','محاسب']);
  var d = T.skillsData_();
  ok('مقياس المستويات اتزرع 5 مستويات', d.scales.length === 5, d.scales.length);
  var sk = T.saveSkill_({ name: 'Excel', category: 'فنية' });
  ok('مهارة اتحفظت بكود تلقائي', !!sk.id && sk.code === 'SK001', sk.code);
  throws('مهارة مكررة مرفوضة', function () { T.saveSkill_({ name: 'Excel' }); }, 'موجودة');
  var sk2 = T.saveSkill_({ name: 'تحليل بيانات' });
  T.saveJobSkill_({ jobTitle: 'محاسب', skillId: sk.id, requiredLevel: 4 });
  var reqs = T.skillsData_().jobSkills;
  ok('متطلب وظيفة اتحفظ', reqs.length === 1 && reqs[0].requiredLevel === 4);
  throws('مستوى مطلوب خارج 1-5 مرفوض', function () { T.saveJobSkill_({ jobTitle: 'محاسب', skillId: sk2.id, requiredLevel: 9 }); }, 'من 1 إلى 5');
  T.saveEmployeeSkill_({ employeeId: 'emp_1', skillId: sk.id, level: 3 });
  var mine = T.skillsData_().employeeSkills;
  ok('مهارة الموظف اتحفظت', mine.length === 1 && mine[0].level === 3);
  T.saveEmployeeSkill_({ employeeId: 'emp_1', skillId: sk.id, level: 4 });
  ok('تعديل مستوى نفس المهارة بيحدّث مش يكرر', T.skillsData_().employeeSkills.length === 1 && T.skillsData_().employeeSkills[0].level === 4);
  throws('مستوى الموظف خارج 1-5 مرفوض', function () { T.saveEmployeeSkill_({ employeeId: 'emp_1', skillId: sk.id, level: 0 }); }, 'من 1 إلى 5');
  T.deleteSkill_(sk.id);
  ok('حذف المهارة بيشيل متطلباتها ومهارات الموظفين', T.skillsData_().jobSkills.length === 0 && T.skillsData_().employeeSkills.length === 0);
  var t = T.saveTask_({ title: 'مراجعة كشف الرواتب', assigneeId: 'emp_1', dueDate: '2027-01-10', priority: 'high' });
  ok('مهمة اتحفظت بحالة مفتوحة', !!t.id && t.status === 'open');
  throws('مهمة بدون عنوان مرفوضة', function () { T.saveTask_({ title: '' }); }, 'عنوان المهمة');
  var t2 = T.saveTask_({ id: t.id, title: t.title, status: 'done' });
  ok('تحديث حالة المهمة', t2.status === 'done');
  T.deleteTask_(t.id);
  ok('حذف المهمة', T.skillsData_().tasks.length === 0);
  ['skillsData','saveSkill','deleteSkill','saveSkillScale','saveEmployeeSkill','deleteEmployeeSkill','saveJobSkill','deleteJobSkill','saveTask','deleteTask'].forEach(function (a) {
    ok('الإجراء ' + a + ' مصنّف ومحمي', !!T.ACTION_DOMAIN[a] && !!T.ACTION_GROUP[a]);
  });
})();

/* [10] نماذج التقييم والعلاوات */
(function testPerf() {
  console.log('\n[10] نماذج التقييم والعلاوات');
  var env = makeEnv();
  var T = load(env);
  var ss = env.SpreadsheetApp.getActiveSpreadsheet();
  var es = ss.insertSheet('Employees');
  es.appendRow(['id','code','name','status']);
  es.appendRow(['emp_1','MSR-010','أحمد','active']);
  throws('نموذج بأوزان مش 100 مرفوض', function () { T.saveTemplate_({ name: 'ن', criteria: [{ name: 'أ', weight: 40 }, { name: 'ب', weight: 40 }] }); }, '100');
  var t = T.saveTemplate_({ name: 'أساسي', criteria: [{ name: 'أداء', weight: 60 }, { name: 'سلوك', weight: 40 }] });
  ok('نموذج بأوزان 100 اتحفظ', !!t.id && JSON.parse(t.criteria).length === 2);
  throws('عنصر بوزن صفر مرفوض', function () { T.saveTemplate_({ name: 'x', criteria: [{ name: 'أ', weight: 0 }] }); }, 'أكبر من صفر');
  ok('perfData بيرجع النماذج', T.perfData_().templates.length === 1);
  throws('مكافأة بدون قيمة مرفوضة', function () { T.saveReward_({ employeeId: 'emp_1', type: 'bonus', amount: 0 }); }, 'مطلوبة');
  var r = T.saveReward_({ employeeId: 'emp_1', type: 'bonus', amount: 500, reason: 'أداء' });
  ok('مقترح مكافأة اتحفظ بحالة مقترح', r.status === 'proposed');
  ok('ترقية بدون قيمة مقبولة', T.saveReward_({ employeeId: 'emp_1', type: 'promotion', amount: 0 }).id !== undefined);
  var r2 = T.decideReward_(r.id, 'applied');
  ok('تطبيق المقترح', r2.status === 'applied');
  throws('حالة غير معروفة مرفوضة', function () { T.decideReward_(r.id, 'weird'); }, 'غير معروفة');
  T.deleteReward_(r.id);
  ok('حذف المقترح', T.perfData_().rewards.length === 1);
  ['perfData','saveTemplate','deleteTemplate','saveReward','decideReward','deleteReward'].forEach(function (a) {
    ok('الإجراء ' + a + ' مصنّف', !!T.ACTION_DOMAIN[a] && !!T.ACTION_GROUP[a]);
  });
})();

/* [11] محرك التنبيهات */
(function testAlerts() {
  console.log('\n[11] قواعد التنبيهات');
  var env = makeEnv();
  var T = load(env);
  var d = T.alertsData_();
  ok('القواعد الافتراضية اتزرعت 6', d.rules.length === 6, d.rules.length);
  ok('كل القواعد معطّلة افتراضيًا', d.rules.every(function (r) { return String(r.enabled) === '0'; }));
  var r = T.saveAlertRule_({ key: 'contract', enabled: '1', recipients: 'manager', schedule: 'weekly', daysBefore: 45, email: '1', push: '0' });
  ok('حفظ قاعدة بيفعّلها', r.enabled === '1' && r.daysBefore === 45 && r.recipients === 'manager');
  ok('قاعدة مش موجودة مرفوضة', (function () { try { T.saveAlertRule_({ key: 'nope' }); return false; } catch (e) { return true; } })());
  throws('بريد اختبار غير صحيح مرفوض', function () { T.alertTest_({}, { to: 'x' }); }, 'بريد صحيح');
  throws('من غير MailApp بيرجع خطأ صريح', function () { T.alertTest_({}, { to: 'a@b.com' }); }, 'MailApp');
  var log = T.readAll_('AlertLog');
  ok('المحاولة الفاشلة بتتسجل في السجل', log.length === 1 && log[0].status === 'failed');
  ['alertsData','saveAlertRule','alertTest'].forEach(function (a) { ok('الإجراء ' + a + ' مصنّف', !!T.ACTION_DOMAIN[a] && !!T.ACTION_GROUP[a]); });
})();

/* [12] مواعيد التنبيهات */
(function testAlertSchedules() {
  console.log('\n[12] مواعيد التنبيهات');
  var env = makeEnv();
  var T = load(env);
  var d = T.alertsData_();
  ok('موعد افتراضي اتزرع', d.schedules.length === 1 && d.schedules[0].type === 'fixed_time');
  var s1 = T.saveAlertSchedule_({ name: 'بعد الوردية', type: 'after_shift_end', offsetMinutes: 15 });
  ok('موعد بعد الوردية اتحفظ', !!s1.id && s1.offsetMinutes === 15 && s1.time === '');
  throws('وقت ثابت بدون صيغة HH:MM مرفوض', function () { T.saveAlertSchedule_({ name: 'x', type: 'fixed_time', time: '8' }); }, 'HH:MM');
  throws('إزاحة أكبر من 720 مرفوضة', function () { T.saveAlertSchedule_({ name: 'x', type: 'after_shift_start', offsetMinutes: 900 }); }, '720');
  T.deleteAlertSchedule_(s1.id);
  ok('حذف الموعد', T.alertsData_().schedules.length === 1);
  ['saveAlertSchedule','deleteAlertSchedule'].forEach(function (a) { ok('الإجراء ' + a + ' مصنّف', !!T.ACTION_DOMAIN[a] && !!T.ACTION_GROUP[a]); });
})();

/* [13] إغلاق الفجوات: الورديات، البصمة اليدوية، الحركات، العملات */
(function testCloseGaps() {
  console.log('\n[13] الورديات والبصمة والحركات والعملات');
  var env = makeEnv();
  var T = load(env);
  var ss = env.SpreadsheetApp.getActiveSpreadsheet();
  var es = ss.insertSheet('Employees');
  es.appendRow(['id','code','name','status','jobTitle','basicSalary','allowances']);
  es.appendRow(['emp_1','MSR-010','أحمد','active','محاسب',5000,1000]);
  var sh = ss.insertSheet('Shifts');
  sh.appendRow(['id','name','startTime','endTime']);
  sh.appendRow(['sh_1','صباحية','08:00','16:00']);
  var rc = T.saveRosterCell_({ employeeId: 'emp_1', date: '2027-01-12', shiftId: 'sh_1' });
  ok('خلية جدول الورديات اتحفظت', rc.shiftId === 'sh_1');
  ok('تعديل نفس الخلية بيحدّث', T.saveRosterCell_({ employeeId: 'emp_1', date: '2027-01-12', shiftId: 'sh_1' }).id === rc.id);
  T.saveRosterCell_({ employeeId: 'emp_1', date: '2027-01-12', shiftId: '' });
  ok('مسح الوردية بيشيل الخلية', T.readAll_('Roster').length === 0);
  throws('تاريخ غلط مرفوض', function () { T.saveRosterCell_({ employeeId: 'emp_1', date: '12/1', shiftId: 'sh_1' }); }, 'YYYY-MM-DD');
  /* بصمة يدوية */
  throws('بصمة مستقبلية مرفوضة', function () { T.manualPunch_({ employeeId: 'emp_1', date: '2099-01-01', time: '08:00' }); }, 'مستقبلي');
  throws('بصمة بدون وقت مرفوضة', function () { T.manualPunch_({ employeeId: 'emp_1', date: '2027-01-05', time: '' }); }, 'HH:MM');
  var p1 = T.manualPunch_({ employeeId: 'emp_1', date: '2026-12-20', time: '08:05' });
  ok('أول بصمة حضور', p1.record.checkIn === '08:05');
  var p2 = T.manualPunch_({ employeeId: 'emp_1', date: '2026-12-20', time: '16:10' });
  ok('تاني بصمة انصراف', p2.record.checkOut === '16:10');
  throws('بصمة تالتة مرفوضة', function () { T.manualPunch_({ employeeId: 'emp_1', date: '2026-12-20', time: '17:00' }); }, 'بالفعل');
  /* حركات مستقلة */
  var tx = T.saveTransaction_({ employeeId: 'emp_1', type: 'bonus', date: '2027-01-10', month: '2027-01', amount: 500, note: 'مكافأة' });
  ok('حركة مكافأة اتحفظت', tx.amount === 500 && tx.month === '2027-01');
  throws('حركة بمبلغ صفر مرفوضة', function () { T.saveTransaction_({ employeeId: 'emp_1', type: 'bonus', date: '2027-01-10', amount: 0 }); }, 'أكبر من صفر');
  throws('نوع حركة غلط مرفوض', function () { T.saveTransaction_({ employeeId: 'emp_1', type: 'x', date: '2027-01-10', amount: 10 }); }, 'نوع الحركة');
  var imp = T.importTransactions_([{ code: 'MSR-010', type: 'overtime', date: '2027-01-11', month: '2027-01', amount: 200 }, { code: 'NOPE', type: 'bonus', date: '2027-01-11', amount: 10 }]);
  ok('استيراد حركات: واحد نجح وواحد اتخطى', imp.created === 1 && imp.skipped === 1, JSON.stringify(imp));
  var line = T.computePayrollLine_({ month: '2027-01', employeeId: 'emp_1', basic: 5000, allowances: 1000 });
  ok('المكافأة دخلت المسير', Math.abs(line.bonus - 500) < 0.01, line.bonus);
  ok('الإضافي دخل المسير', Math.abs(line.overtime - 200) < 0.01, line.overtime);
  /* عملات وأبعاد */
  var cu = T.saveCurrency_({ code: 'egp', name: 'جنيه مصري', rate: 1, isBase: '1' });
  ok('العملة اتحفظت بكود كبير', cu.code === 'EGP' && cu.isBase === '1');
  throws('عملة مكررة مرفوضة', function () { T.saveCurrency_({ code: 'EGP', name: 'x' }); }, 'موجودة');
  throws('حذف العملة الأساسية مرفوض', function () { T.deleteCurrency_(cu.id); }, 'الأساسية');
  var dm = T.saveDimension_({ name: 'مراكز التكلفة', type: 'cost_center', values: ['الإنتاج', 'المبيعات'] });
  ok('البُعد اتحفظ وقيمه اتخزنت', dm.values === 'الإنتاج,المبيعات');
  T.deleteDimension_(dm.id);
  ok('حذف البُعد', T.readAll_('Dimensions').length === 0);
  ['saveRosterCell','manualPunch','saveTransaction','deleteTransaction','importTransactions','saveCurrency','deleteCurrency','saveDimension','deleteDimension'].forEach(function (a) {
    ok('الإجراء ' + a + ' مصنّف', !!T.ACTION_DOMAIN[a] && !!T.ACTION_GROUP[a]);
  });
})();

console.log('\n' + pass + ' نجح، ' + fail + ' فشل');
process.exit(fail ? 1 : 0);
