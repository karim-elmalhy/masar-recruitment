/* ============================================================
   اختبارات طبقة الشيت (القراءة والكتابة) من غير Google Sheets:
   SpreadsheetApp وهمي بيحفظ الصفوف في مصفوفة.
   التشغيل:  node tests/run-sheets-tests.js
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

/* ---- SpreadsheetApp وهمي ---- */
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
    '\n;globalThis.__T = { SHEETS: SHEETS, readAll_: readAll_, sheet_: sheet_,' +
    ' archiveEmployee_: archiveEmployee_, saveEmployee_: saveEmployee_, deleteRow_: deleteRow_,' +
    ' requireAction_: requireAction_, makeToken_: makeToken_, ACTION_DOMAIN: ACTION_DOMAIN, hrData_: hrData_, hrDataAll_: hrDataAll_, savePenalty_: savePenalty_, penaltyDeductionFor_: penaltyDeductionFor_, saveGrievance_: saveGrievance_, decideGrievance_: decideGrievance_, saveTraining_: saveTraining_, enrollTraining_: enrollTraining_, setEnrollmentStatus_: setEnrollmentStatus_, saveCustody_: saveCustody_, returnCustody_: returnCustody_, saveOnboardingTask_: saveOnboardingTask_, onboardingData_: onboardingData_, mySpace_: mySpace_, orgTree_: orgTree_, ACTION_GROUP: ACTION_GROUP, ROLE_GROUPS: ROLE_GROUPS, saveCv_: saveCv_, login_: login_, hashPass_: hashPass_, runPayroll_: runPayroll_,' +
    ' ROLE_DOMAINS: ROLE_DOMAINS, ROLE_EXTRA_ACTIONS: ROLE_EXTRA_ACTIONS, ROLE_LABEL_AR: ROLE_LABEL_AR, auditActor: function () { return AUDIT_ACTOR_; },' +
    ' saveLeave_: saveLeave_, ensureCasualDeduction_: ensureCasualDeduction_, leaveTypeRows_: leaveTypeRows_, leaveTypeOf_: leaveTypeOf_ };';
  var ctx = vm.createContext(Object.assign({ console: console, Date: Date }, env));
  vm.runInContext(src, ctx);
  return ctx.__T;
}

/* شيت موظفين بعناوين ناقصة: مفيش عمود id خالص، وصف أول عموده فاضي */
(function testSyntheticIds() {
  console.log('\n[1] موظفين من غير عمود id');
  var env = makeEnv();
  var T = load(env);
  var headers = ['code', 'name', 'status', 'department'];
  var rows = [
    headers,
    ['MSR-001', 'سلمى فتحي', 'active', 'dept_1'],
    ['', 'من غير كود', 'active', 'dept_1'],          /* أول عمود فاضي: لازم يتقرأ */
    ['', '', '', ''],                                 /* صف فاضي تمامًا: يتخطى */
    ['MSR-004', 'حسن علي', 'ended', 'dept_2']
  ];
  var sh = env.SpreadsheetApp.getActiveSpreadsheet().insertSheet('Employees');
  rows.forEach(function (r) { sh.appendRow(r); });

  var list = T.readAll_('Employees');
  ok('عدد الصفوف المقروءة 3 (الصف الفاضي اتخطى)', list.length === 3, 'المقاس: ' + list.length);
  ok('الكل عليه id', list.every(function (e) { return !!e.id; }), JSON.stringify(list.map(function (e) { return e.id; })));
  ok('الكود بيبقى جزء من الـ id', list.some(function (e) { return e.id === 'emp_MSR-001'; }), JSON.stringify(list.map(function (e) { return e.id; })));
  ok('الصف من غير كود أخد id من رقم الصف', list.some(function (e) { return /^emp_row\d+$/.test(e.id); }), JSON.stringify(list.map(function (e) { return e.id; })));
  ok('العلم __syntheticId موجود', list.every(function (e) { return e.__syntheticId === true; }));
  ok('اسم الصف من غير كود محفوظ', list.some(function (e) { return e.name === 'من غير كود'; }));
  ok('الترتيب الأحدث أولًا', list[0].name === 'حسن علي', list[0].name);
})();

/* الأرشفة والاسترجاع: الصف يفضل موجود والحالة بس تتغير */
(function testArchive() {
  console.log('\n[2] أرشفة الموظف واسترجاعه');
  var env = makeEnv();
  var T = load(env);
  var sh = env.SpreadsheetApp.getActiveSpreadsheet().insertSheet('Employees');
  sh.appendRow(['id', 'code', 'name', 'status', 'archivedAt']);
  sh.appendRow(['emp_1', 'MSR-001', 'سلمى فتحي', 'active', '']);

  var before = T.readAll_('Employees').length;
  var rec = T.archiveEmployee_('emp_1', 'archived');
  ok('الحالة بقت ended', rec.status === 'ended', rec.status);
  ok('archivedAt اتسجل', !!rec.archivedAt);
  ok('الصف لسه في الشيت', sh.getLastRow() === 2, 'الصفوف: ' + sh.getLastRow());
  ok('عدد الموظفين زي ما هو', T.readAll_('Employees').length === before);
  ok('الاسم لسه موجود', T.readAll_('Employees')[0].name === 'سلمى فتحي');

  var back = T.archiveEmployee_('emp_1', 'active');
  ok('الاسترجاع بيرجّع active', back.status === 'active', back.status);
  ok('archivedAt اتفضى', !back.archivedAt);
  ok('الصف لسه واحد', T.readAll_('Employees').length === 1);

  var threw = false;
  try { T.archiveEmployee_('emp_999', 'archived'); } catch (e) { threw = true; }
  ok('أرشفة موظف مش موجود بترجع خطأ', threw);
})();

/* ---- 5) صلاحيات الأدوار فوق الـ PIN ---- */
(function testPermissions() {
  console.log('\n[5] صلاحيات الأدوار');
  var env = makeEnv();
  var T = load(env);
  var ss = env.SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.insertSheet('Users');
  sh.appendRow(T.SHEETS.Users);
  var cols = T.SHEETS.Users;
  function addUser(u) {
    var row = cols.map(function (c) { return u[c] === undefined ? '' : u[c]; });
    sh.appendRow(row);
  }
  addUser({ id: 'usr_1', name: 'هدى', email: 'hoda@masar.example', role: 'hr_manager', active: 'true', employeeId: 'emp_1' });
  addUser({ id: 'usr_2', name: 'منى', email: 'mona@masar.example', role: 'payroll_officer', active: 'true', employeeId: 'emp_2' });
  addUser({ id: 'usr_3', name: 'طارق', email: 'tarek@masar.example', role: 'recruiter', active: 'true', employeeId: 'emp_3' });
  addUser({ id: 'usr_4', name: 'سامي', email: 'sami@masar.example', role: 'manager', active: 'true', employeeId: 'emp_4' });

  var hr = T.makeToken_('usr_1', 'hr_manager');
  var pay = T.makeToken_('usr_2', 'payroll_officer');
  var rec = T.makeToken_('usr_3', 'recruiter');
  var mgr = T.makeToken_('usr_4', 'manager');

  function allowed(tok, action) {
    try { T.requireAction_({ token: tok }, action); return true; } catch (e) { return false; }
  }
  function errOf(tok, action) {
    try { T.requireAction_({ token: tok }, action); return ''; } catch (e) { return String(e.message); }
  }

  ok('مدير HR بيضيف موظف', allowed(hr, 'saveEmployee'));
  ok('مدير HR بيدير الإجازات والحضور', allowed(hr, 'saveLeave') && allowed(hr, 'saveAttendance'));
  ok('مدير HR ممنوع من الرواتب', !allowed(hr, 'savePayroll'), errOf(hr, 'savePayroll'));
  ok('مدير HR ممنوع من المستخدمين', !allowed(hr, 'saveUser'));
  ok('مدير HR ممنوع من سجل التغييرات', !allowed(hr, 'auditPurge'));

  ok('مسؤول الرواتب بيعمل راتب', allowed(pay, 'savePayroll') && allowed(pay, 'runPayroll'));
  ok('مسؤول الرواتب ممنوع من أرشفة موظف', !allowed(pay, 'archiveEmployee'), errOf(pay, 'archiveEmployee'));
  ok('مسؤول الرواتب ممنوع من الإعدادات', !allowed(pay, 'saveSetting'));
  ok('مسؤول الرواتب بيصدر خطاب بس مش بيعدّل قوالبه', allowed(pay, 'issueLetter') && !allowed(pay, 'saveLetterTemplate'));

  ok('مسؤول التوظيف بيضيف وظيفة', allowed(rec, 'saveJob'));
  ok('مسؤول التوظيف ممنوع من الموظفين', !allowed(rec, 'saveEmployee'));

  /* سياسة المدير المباشر بعد قرار المالك: يقرا اللوحة ويوافق على إجازات وأذونات وطلبات فريقه بس */
  ok('المدير المباشر بيقرا اللوحة', allowed(mgr, 'hrData'));
  ok('المدير المباشر بيوافق على إجازة', allowed(mgr, 'saveLeave'));
  ok('المدير المباشر بيوافق على إذن', allowed(mgr, 'decidePermission'));
  ok('المدير المباشر بيقفل طلب', allowed(mgr, 'saveRequest'));
  ok('المدير المباشر ممنوع من تعديل الموظفين', !allowed(mgr, 'saveEmployee'), errOf(mgr, 'saveEmployee'));
  ok('المدير المباشر ممنوع من الرواتب', !allowed(mgr, 'savePayroll'));
  ok('المدير المباشر ممنوع من الأرشفة', !allowed(mgr, 'archiveEmployee'));
  ok('المدير المباشر ممنوع من الجزاءات', !allowed(mgr, 'savePenalty'));
  ok('من غير توكن مرفوض', !allowed('', 'saveEmployee'));
  ok('رسالة الرفض بتوضح الدور', errOf(hr, 'savePayroll').indexOf('مدير موارد بشرية') >= 0, errOf(hr, 'savePayroll'));

  /* المالك بالـ PIN */
  env.PropertiesService.getScriptProperties().setProperty('ADMIN_PIN', '12345678');
  var ownerOk = true;
  ['saveUser', 'auditPurge', 'saveSetting', 'savePayroll', 'saveEmployee'].forEach(function (a) {
    try { T.requireAction_({ pin: '12345678' }, a); } catch (e) { ownerOk = false; }
  });
  ok('المالك بيعمل أي حاجة بالـ PIN', ownerOk);
  ok('الفاعل بيتسجل باسم المالك', T.auditActor().name === 'المالك', T.auditActor().name);

  /* الفاعل بيتسجل باسم المستخدم */
  T.requireAction_({ token: hr }, 'saveEmployee');
  ok('الفاعل بيتسجل باسم المستخدم', T.auditActor().name === 'هدى', T.auditActor().name);

  /* كل نطاق لازم يكون له دور، إلا اللي للمالك بس */
  var domains = {};
  Object.keys(T.ACTION_DOMAIN).forEach(function (a) { domains[T.ACTION_DOMAIN[a]] = true; });
  var ownerOnly = Object.keys(domains).filter(function (d) {
    return Object.keys(T.ROLE_DOMAINS).every(function (r) { return T.ROLE_DOMAINS[r].indexOf(d) < 0; });
  }).sort();
  ok('نطاقات المالك بس هي: audit, settings, users', ownerOnly.join(',') === 'audit,settings,users', ownerOnly.join(','));
  ok('كل دور إداري له اسم عربي', ['hr_admin', 'hr_manager', 'payroll_officer', 'recruiter'].every(function (r) { return !!T.ROLE_LABEL_AR[r]; }));
})();

/* ---- 6) تقليم hrData حسب الدور ---- */
(function testHrDataTrim() {
  console.log('\n[6] بيانات اللوحة بتتقلّم حسب الدور');
  var env = makeEnv();
  var T = load(env);
  var ss = env.SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.insertSheet('Users');
  sh.appendRow(T.SHEETS.Users);
  function addUser(u) { sh.appendRow(T.SHEETS.Users.map(function (c) { return u[c] === undefined ? '' : u[c]; })); }
  addUser({ id: 'usr_1', name: 'هدى', role: 'hr_manager', active: 'true', employeeId: 'emp_1' });
  addUser({ id: 'usr_2', name: 'منى', role: 'payroll_officer', active: 'true', employeeId: 'emp_2' });
  addUser({ id: 'usr_3', name: 'طارق', role: 'recruiter', active: 'true', employeeId: 'emp_3' });

  var full = Object.keys(T.hrDataAll_());
  var owner = T.hrData_({ role: 'hr_admin', owner: true });
  ok('المالك بياخد كل المفاتيح', Object.keys(owner).length >= full.length, Object.keys(owner).length + '/' + full.length);

  var hr = T.hrData_(T.requireAction_({ token: T.makeToken_('usr_1', 'hr_manager') }, 'hrData'));
  ok('مدير HR مبياخدش الرواتب', hr.payroll === undefined && hr.loans === undefined);
  ok('مدير HR مبياخدش الإعدادات', hr.settings === undefined);
  ok('مدير HR بياخد الموظفين والإجازات', !!hr.employees && !!hr.leaves);

  var pay = T.hrData_(T.requireAction_({ token: T.makeToken_('usr_2', 'payroll_officer') }, 'hrData'));
  ok('مسؤول الرواتب بياخد الرواتب', !!pay.payroll && !!pay.loans);
  ok('مسؤول الرواتب بياخد الموظفين للعرض', !!pay.employees);
  ok('مسؤول الرواتب مبياخدش التقييمات ولا الطلبات', pay.reviews === undefined && pay.requests === undefined);
  ok('مسؤول الرواتب مبياخدش المرشحين', pay.candidates === undefined);

  var rec = T.hrData_(T.requireAction_({ token: T.makeToken_('usr_3', 'recruiter') }, 'hrData'));
  ok('مسؤول التوظيف بياخد الوظائف والمرشحين', !!rec.jobs && !!rec.candidates);
  ok('مسؤول التوظيف مبياخدش الرواتب ولا الموظفين', rec.payroll === undefined && rec.employees === undefined);

  ok('الرد بيقول اتقلّم لأي دور', rec.trimmedForRole === 'recruiter', String(rec.trimmedForRole));
})();

/* ---- 7) الجزاءات (v10) ---- */
(function testPenalties() {
  console.log('\n[7] الجزاءات');
  var env = makeEnv();
  var T = load(env);
  var ss = env.SpreadsheetApp.getActiveSpreadsheet();
  var es = ss.insertSheet('Employees');
  es.appendRow(T.SHEETS.Employees);
  var ecols = T.SHEETS.Employees;
  es.appendRow(ecols.map(function (c) { return ({ id: 'emp_1', code: 'MSR-001', name: 'سلمى فتحي', status: 'active' })[c] || ''; }));
  var us = ss.insertSheet('Users');
  us.appendRow(T.SHEETS.Users);
  us.appendRow(T.SHEETS.Users.map(function (c) { return ({ id: 'usr_1', name: 'هدى', role: 'hr_manager', active: 'true', employeeId: 'emp_9' })[c] || ''; }));
  us.appendRow(T.SHEETS.Users.map(function (c) { return ({ id: 'usr_2', name: 'منى', role: 'payroll_officer', active: 'true', employeeId: 'emp_8' })[c] || ''; }));
  var ctxHr = T.requireAction_({ token: T.makeToken_('usr_1', 'hr_manager') }, 'savePenalty');

  var rec = T.savePenalty_(ctxHr, { employeeId: 'emp_1', type: 'deduction', reason: 'تأخير متكرر', amount: 250, effectiveDate: '2026-12-01', status: 'approved' });
  ok('الجزاء اتحفظ بمعرّف', !!rec.id && String(rec.id).length > 5, rec.id);
  ok('اسم الموظف اتنسخ من ملفه', rec.employeeName === 'سلمى فتحي', rec.employeeName);
  ok('القيمة رقم', rec.amount === 250, String(rec.amount));
  ok('الفاعل اتسجل', rec.issuedBy === 'هدى', rec.issuedBy);
  ok('الحالة approved', rec.status === 'approved', rec.status);

  var list = T.readAll_('Penalties');
  ok('الجزاء ظاهر في الجدول', list.length === 1 && list[0].reason === 'تأخير متكرر');

  function bad(label, payload, match) {
    try { T.savePenalty_(ctxHr, payload); ok(label, false, 'مفيش خطأ'); }
    catch (e) { ok(label, String(e.message).indexOf(match) >= 0, String(e.message)); }
  }
  bad('من غير موظف مرفوض', { reason: 'x' }, 'الموظف مطلوب');
  bad('موظف مش موجود مرفوض', { employeeId: 'emp_999', reason: 'x' }, 'مش موجود');
  bad('من غير سبب مرفوض', { employeeId: 'emp_1' }, 'سبب الجزاء مطلوب');
  bad('خصم بقيمة صفر مرفوض', { employeeId: 'emp_1', reason: 'x', type: 'deduction', amount: 0 }, 'لازم يكون ليه قيمة');
  bad('قيمة كبيرة مرفوضة', { employeeId: 'emp_1', reason: 'x', amount: 500000 }, 'كبيرة');

  ok('مسؤول الرواتب ممنوع من الجزاءات', (function () {
    try { T.requireAction_({ token: T.makeToken_('usr_2', 'payroll_officer') }, 'savePenalty'); return false; }
    catch (e) { return true; }
  })());

  var hrData = T.hrData_(ctxHr);
  ok('الجزاءات بقت في بيانات اللوحة', Array.isArray(hrData.penalties) && hrData.penalties.length === 1);
  ok('الجداول الجديدة موجودة كمان', !!hrData.trainings && !!hrData.custody && !!hrData.onboardingTasks);
  ok('مسؤول الرواتب مبياخدش الجزاءات', (function () {
    var d = T.hrData_(T.requireAction_({ token: T.makeToken_('usr_2', 'payroll_officer') }, 'hrData'));
    return d.penalties === undefined;
  })());
})();

/* ---- 8) خصم الجزاءات في مسير الرواتب ---- */
(function testPenaltyInPayroll() {
  console.log('\n[8] الجزاءات في الرواتب');
  var env = makeEnv();
  var T = load(env);
  var pens = [
    { id: 'pen_1', employeeId: 'emp_1', amount: 250, status: 'approved', effectiveDate: '2026-12-05' },
    { id: 'pen_2', employeeId: 'emp_1', amount: 100, status: 'approved', effectiveDate: '2026-12-20' },
    { id: 'pen_3', employeeId: 'emp_1', amount: 999, status: 'approved', effectiveDate: '2026-11-30' },
    { id: 'pen_4', employeeId: 'emp_1', amount: 400, status: 'draft', effectiveDate: '2026-12-10' },
    { id: 'pen_5', employeeId: 'emp_1', amount: 500, status: 'cancelled', effectiveDate: '2026-12-11' },
    { id: 'pen_6', employeeId: 'emp_2', amount: 700, status: 'approved', effectiveDate: '2026-12-15' }
  ];
  var d = T.penaltyDeductionFor_(pens, 'emp_1', '2026-12');
  ok('بيجمع المعتمد في الشهر بس', d.total === 350, String(d.total));
  ok('بيعدّ الجزاءات', d.count === 2, String(d.count));
  ok('شهر تاني مالوش خصم', T.penaltyDeductionFor_(pens, 'emp_1', '2027-01').total === 0);
  ok('موظف تاني ليه حسابه', T.penaltyDeductionFor_(pens, 'emp_2', '2026-12').total === 700);
  ok('من غير جزاءات = صفر', T.penaltyDeductionFor_([], 'emp_1', '2026-12').total === 0);

  /* المسير نفسه بيستخدم الخصم */
  var ss = env.SpreadsheetApp.getActiveSpreadsheet();
  var es = ss.insertSheet('Employees');
  es.appendRow(T.SHEETS.Employees);
  es.appendRow(T.SHEETS.Employees.map(function (c) {
    return ({ id: 'emp_1', code: 'MSR-001', name: 'سلمى فتحي', status: 'active', basicSalary: 14500, allowances: 1000 })[c] || '';
  }));
  var ps = ss.insertSheet('Penalties');
  ps.appendRow(T.SHEETS.Penalties);
  pens.forEach(function (p) {
    ps.appendRow(T.SHEETS.Penalties.map(function (c) { return p[c] === undefined ? '' : p[c]; }));
  });
  var run = T.runPayroll_('2026-12');
  ok('المسير عمل سطر واحد', run.created === 1, JSON.stringify(run));
  var line = T.readAll_('Payroll')[0];
  ok('الخصم دخل في السطر', Number(line.otherDeductions) === 350, String(line.otherDeductions));
  ok('ملاحظة الخصم مكتوبة', String(line.note || '').indexOf('جزاء') >= 0, String(line.note));
  ok('الصافي أقل من الأساسي', Number(line.net) < 14500, String(line.net));
  ok('السطر عارف المسير اللي عمله', !!line.runId && String(line.runId).indexOf('run_2026-12') === 0, String(line.runId));

  /* تعليم الجزاءات بالشهر */
  var after = T.readAll_('Penalties');
  var p1 = after.filter(function (x) { return x.id === 'pen_1'; })[0];
  var p2 = after.filter(function (x) { return x.id === 'pen_2'; })[0];
  var p3 = after.filter(function (x) { return x.id === 'pen_3'; })[0];
  ok('الجزاء المخصوم عليه الشهر', p1.appliedMonth === '2026-12', String(p1.appliedMonth));
  ok('ومعاه رقم المسير', p1.appliedRunId === line.runId, String(p1.appliedRunId));
  ok('حالته فضلت approved', p1.status === 'approved', p1.status);
  ok('الجزاء التاني اتعلّم كمان', p2.appliedMonth === '2026-12');
  ok('جزاء شهر تاني مااتلمسش', !p3.appliedMonth, String(p3.appliedMonth));

  /* إعادة تشغيل المسير بعد حذف السطر: مايتخصمش تاني */
  T.deleteRow_('Payroll', line.id);
  var run2 = T.runPayroll_('2026-12');
  ok('المسير اتعمل تاني', run2.created === 1, JSON.stringify(run2));
  var line2 = T.readAll_('Payroll')[0];
  ok('مفيش خصم مكرر', Number(line2.otherDeductions) === 0, String(line2.otherDeductions));
  ok('مسير تاني = رقم تاني', line2.runId !== line.runId);
})();

/* ---- 9) التظلمات ---- */
(function testGrievances() {
  console.log('\n[9] التظلمات');
  var env = makeEnv();
  var T = load(env);
  var ss = env.SpreadsheetApp.getActiveSpreadsheet();
  var es = ss.insertSheet('Employees');
  es.appendRow(T.SHEETS.Employees);
  [['emp_1', 'سلمى فتحي'], ['emp_2', 'حسن علي']].forEach(function (e) {
    es.appendRow(T.SHEETS.Employees.map(function (c) { return ({ id: e[0], name: e[1], status: 'active' })[c] || ''; }));
  });
  var us = ss.insertSheet('Users');
  us.appendRow(T.SHEETS.Users);
  [['usr_1', 'هدى', 'hr_manager', 'emp_9'], ['usr_2', 'سامي', 'manager', 'emp_2'], ['usr_3', 'منى', 'payroll_officer', 'emp_8']].forEach(function (u) {
    us.appendRow(T.SHEETS.Users.map(function (c) { return ({ id: u[0], name: u[1], role: u[2], active: 'true', employeeId: u[3] })[c] || ''; }));
  });
  env.PropertiesService.getScriptProperties().setProperty('ADMIN_PIN', '12345678');
  var hrTok = T.makeToken_('usr_1', 'hr_manager');
  var mgrTok = T.makeToken_('usr_2', 'manager');

  /* الموظف/المدير بيقدّم لنفسه */
  var g = T.saveGrievance_({ token: mgrTok, grievance: { subject: 'اعتراض على جزاء', details: 'الجزاء مش مبرر' } });
  ok('التظلم اتحفظ', !!g.grievance.id && g.grievance.status === 'open', g.grievance.status);
  ok('الملف اتربط بصاحب التوكن', g.grievance.employeeId === 'emp_2', g.grievance.employeeId);
  ok('اسم الموظف اتنسخ', g.grievance.employeeName === 'حسن علي', g.grievance.employeeName);

  /* محاولة تقديم تظلم على ملف حد تاني */
  var blocked = false;
  try { T.saveGrievance_({ token: mgrTok, grievance: { employeeId: 'emp_1', subject: 'x', details: 'y' } }); }
  catch (e) { blocked = String(e.message).indexOf('ملفك انت') >= 0; }
  ok('مش بيقدر يقدّم باسم حد تاني', blocked);

  /* HR بيقرر */
  var dec = T.decideGrievance_(T.requireAction_({ pin: '12345678' }, 'decideGrievance'), g.grievance.id, 'accepted', 'اتلغى الجزاء');
  ok('القرار اتسجل', dec.grievance.status === 'accepted', dec.grievance.status);
  ok('مين قرر اتسجل', dec.grievance.decidedBy === 'المالك', dec.grievance.decidedBy);

  /* مين ممنوع من القرار */
  ok('مسؤول الرواتب ممنوع من القرار', (function () {
    try { T.requireAction_({ token: T.makeToken_('usr_3', 'payroll_officer') }, 'decideGrievance'); return false; }
    catch (e) { return true; }
  })());
  ok('من غير جلسة مرفوض', (function () {
    try { T.saveGrievance_({ grievance: { subject: 'x', details: 'y' } }); return false; }
    catch (e) { return String(e.message).indexOf('الجلسة') >= 0; }
  })());

  /* الموظف مايغيّرش حالة تظلمه */
  var edit = T.saveGrievance_({ token: mgrTok, grievance: { id: g.grievance.id, subject: 'اعتراض على جزاء', details: 'تفاصيل محدثة', status: 'accepted' } });
  ok('تعديل الموظف مايغيّرش القرار', edit.grievance.status === 'accepted', edit.grievance.status);
  ok('التفاصيل اتحدثت', edit.grievance.details === 'تفاصيل محدثة', edit.grievance.details);

  function bad(label, payload, match) {
    try { T.saveGrievance_(payload); ok(label, false, 'مفيش خطأ'); }
    catch (e) { ok(label, String(e.message).indexOf(match) >= 0, String(e.message)); }
  }
  bad('من غير موضوع مرفوض', { token: mgrTok, grievance: { details: 'x' } }, 'موضوع التظلم مطلوب');
  bad('من غير تفاصيل مرفوض', { token: mgrTok, grievance: { subject: 'x' } }, 'تفاصيل التظلم');
})();

/* ---- 10) التدريب والعهد والتأهيل ---- */
(function testTrainingCustodyOnboarding() {
  console.log('\n[10] التدريب والعهد والتأهيل');
  var env = makeEnv();
  var T = load(env);
  var ss = env.SpreadsheetApp.getActiveSpreadsheet();
  var es = ss.insertSheet('Employees');
  es.appendRow(T.SHEETS.Employees);
  es.appendRow(T.SHEETS.Employees.map(function (c) { return ({ id: 'emp_1', name: 'سلمى فتحي', status: 'active' })[c] || ''; }));
  var us = ss.insertSheet('Users');
  us.appendRow(T.SHEETS.Users);
  us.appendRow(T.SHEETS.Users.map(function (c) { return ({ id: 'usr_1', name: 'هدى', role: 'hr_manager', active: 'true', employeeId: 'emp_9' })[c] || ''; }));
  env.PropertiesService.getScriptProperties().setProperty('ADMIN_PIN', '12345678');
  var ctx = T.requireAction_({ token: T.makeToken_('usr_1', 'hr_manager') }, 'saveTraining');

  var tr = T.saveTraining_(ctx, { title: 'أساسيات الأمن السيبراني', provider: 'ITI', cost: '3000', hours: '12', mode: 'online' });
  ok('البرنامج اتحفظ', !!tr.id && tr.status === 'planned', tr.status);
  ok('التكلفة رقم', tr.cost === 3000, String(tr.cost));
  ok('مين أنشأه اتسجل', tr.createdBy === 'هدى', tr.createdBy);
  ok('اسم البرنامج مطلوب', (function () { try { T.saveTraining_(ctx, {}); return false; } catch (e) { return String(e.message).indexOf('اسم البرنامج') >= 0; } })());

  var en = T.enrollTraining_(ctx, { trainingId: tr.id, employeeId: 'emp_1' });
  ok('الترشيح اتحفظ', !!en.id && en.status === 'nominated', en.status);
  ok('اسم الموظف اتنسخ', en.employeeName === 'سلمى فتحي', en.employeeName);
  ok('مفيش ترشيح مكرر', (function () { try { T.enrollTraining_(ctx, { trainingId: tr.id, employeeId: 'emp_1' }); return false; } catch (e) { return String(e.message).indexOf('بالفعل') >= 0; } })());
  ok('برنامج مش موجود مرفوض', (function () { try { T.enrollTraining_(ctx, { trainingId: 'trn_x', employeeId: 'emp_1' }); return false; } catch (e) { return String(e.message).indexOf('البرنامج مش موجود') >= 0; } })());

  var done = T.setEnrollmentStatus_(ctx, en.id, 'completed', 92, 'https://example.invalid/cert.pdf');
  ok('الحالة اتحدثت', done.status === 'completed', done.status);
  ok('الدرجة اتسجلت', done.score === 92, String(done.score));
  ok('تاريخ الإتمام اتسجل', !!done.completedAt);
  ok('درجة بره النطاق مرفوضة', (function () { try { T.setEnrollmentStatus_(ctx, en.id, 'completed', 140); return false; } catch (e) { return String(e.message).indexOf('من 0 لـ 100') >= 0; } })());

  var cu = T.saveCustody_(ctx, { employeeId: 'emp_1', itemType: 'laptop', itemName: 'لابتوب Dell', value: '25000', serial: 'SN-1' });
  ok('العهدة اتحفظت', !!cu.id && cu.status === 'handed', cu.status);
  ok('تاريخ التسليم افتراضي', /^\d{4}-\d{2}-\d{2}$/.test(String(cu.handedAt)), String(cu.handedAt));
  var ret = T.returnCustody_(ctx, cu.id, 'اتسلمت بحالة كويسة');
  ok('الاسترداد غيّر الحالة', ret.status === 'returned', ret.status);
  ok('تاريخ الاسترداد اتسجل', !!ret.returnedAt);
  ok('مفيش استرداد مرتين', (function () { try { T.returnCustody_(ctx, cu.id); return false; } catch (e) { return String(e.message).indexOf('بالفعل') >= 0; } })());

  var ot = T.saveOnboardingTask_(ctx, { employeeId: 'emp_1', task: 'توقيع العقد', owner: 'HR', dueDate: '2026-12-31' });
  ok('مهمة التأهيل اتحفظت', !!ot.id && ot.done === false);
  var ot2 = T.saveOnboardingTask_(ctx, { id: ot.id, employeeId: 'emp_1', task: 'توقيع العقد', done: 'true' });
  ok('المهمة اتقفلت', ot2.done === true && !!ot2.doneAt, String(ot2.done));
  var od = T.onboardingData_(ctx);
  ok('ملخص التأهيل بيعدّ صح', od.summary.open === 0 && od.summary.done === 1, JSON.stringify(od.summary));

  /* الصلاحيات */
  ok('مسؤول الرواتب ممنوع من التدريب', (function () {
    us.appendRow(T.SHEETS.Users.map(function (c) { return ({ id: 'usr_2', name: 'منى', role: 'payroll_officer', active: 'true', employeeId: 'emp_8' })[c] || ''; }));
    try { T.requireAction_({ token: T.makeToken_('usr_2', 'payroll_officer') }, 'saveTraining'); return false; }
    catch (e) { return true; }
  })());
})();

/* ---- 11) الخدمة الذاتية والشجرة التنظيمية ---- */
(function testMySpaceAndOrg() {
  console.log('\n[11] الخدمة الذاتية والشجرة');
  var env = makeEnv();
  var T = load(env);
  var ss = env.SpreadsheetApp.getActiveSpreadsheet();
  function sheetOf(name, rows) {
    var sh = ss.insertSheet(name);
    sh.appendRow(T.SHEETS[name]);
    rows.forEach(function (r) { sh.appendRow(T.SHEETS[name].map(function (c) { return r[c] === undefined ? '' : r[c]; })); });
    return sh;
  }
  sheetOf('Employees', [
    { id: 'emp_1', code: 'MSR-001', name: 'سلمى فتحي', status: 'active', department: 'dept_1', jobTitle: 'محاسب', basicSalary: 14500, managerId: 'emp_2' },
    { id: 'emp_2', code: 'MSR-002', name: 'حسن علي', status: 'active', department: 'dept_1', jobTitle: 'مدير مالي' },
    { id: 'emp_3', code: 'MSR-003', name: 'منى سمير', status: 'active', department: 'dept_2', jobTitle: 'مسؤول توظيف' }
  ]);
  sheetOf('Departments', [{ id: 'dept_1', name: 'المالية', managerId: 'emp_2' }, { id: 'dept_2', name: 'التوظيف' }]);
  sheetOf('Users', [
    { id: 'usr_1', name: 'سلمى', role: 'employee', active: 'true', employeeId: 'emp_1' },
    { id: 'usr_2', name: 'حسن', role: 'manager', active: 'true', employeeId: 'emp_2' },
    { id: 'usr_3', name: 'هدى', role: 'hr_manager', active: 'true', employeeId: 'emp_9' },
    { id: 'usr_4', name: 'بلا ملف', role: 'employee', active: 'true' }
  ]);
  sheetOf('Leaves', [
    { id: 'lv_1', employeeId: 'emp_1', type: 'annual', status: 'pending', days: 2 },
    { id: 'lv_2', employeeId: 'emp_2', type: 'annual', status: 'approved', days: 5 }
  ]);
  sheetOf('Payroll', [
    { id: 'pay_1', employeeId: 'emp_1', month: '2026-11', net: 13000, basic: 14500, status: 'approved' },
    { id: 'pay_2', employeeId: 'emp_1', month: '2026-12', net: 14000, basic: 14500, status: 'approved' },
    { id: 'pay_3', employeeId: 'emp_2', month: '2026-12', net: 20000, basic: 21000, status: 'approved' }
  ]);
  sheetOf('Custody', [
    { id: 'cus_1', employeeId: 'emp_1', itemName: 'لابتوب', status: 'handed' },
    { id: 'cus_2', employeeId: 'emp_1', itemName: 'موبايل قديم', status: 'returned' }
  ]);

  var space = T.mySpace_(T.makeToken_('usr_1', 'employee'));
  ok('بياناتي: الملف صح', space.employee.id === 'emp_1', space.employee.id);
  ok('بياناتي: إجازاتي بس', space.leaves.length === 1 && space.leaves[0].id === 'lv_1', String(space.leaves.length));
  ok('بياناتي: آخر قسيمة هي الأحدث', space.lastPayslip && space.lastPayslip.month === '2026-12', space.lastPayslip && space.lastPayslip.month);
  ok('بياناتي: العهد المستردة مش ظاهرة', space.custody.length === 1 && space.custody[0].itemName === 'لابتوب');
  ok('بياناتي: مفيش رواتب حد تاني', space.lastPayslip.net === 14000, String(space.lastPayslip.net));
  ok('حساب من غير ملف موظف بيترفض', (function () {
    try { T.mySpace_(T.makeToken_('usr_4', 'employee')); return false; }
    catch (e) { return String(e.message).indexOf('مش مربوط') >= 0; }
  })());
  ok('من غير توكن مرفوض', (function () { try { T.mySpace_(''); return false; } catch (e) { return true; } })());

  var all = T.orgTree_({ token: T.makeToken_('usr_3', 'hr_manager') });
  ok('الشجرة: HR بيشوف الكل', all.nodes.length === 3, String(all.nodes.length));
  ok('الشجرة: الإدارات بعدد أفرادها', all.departments.filter(function (d) { return d.id === 'dept_1'; })[0].headcount === 2);
  ok('الشجرة: الجذور من غير مدير', all.roots.length === 2, JSON.stringify(all.roots));
  ok('الشجرة: المناصب متجمعة', all.positions.length === 3, String(all.positions.length));

  var mgr = T.orgTree_({ token: T.makeToken_('usr_2', 'manager') });
  ok('الشجرة: المدير بيشوف إدارته بس', mgr.nodes.every(function (n) { return n.department === 'dept_1'; }), JSON.stringify(mgr.nodes.map(function (n) { return n.department; })));
  ok('الشجرة: نطاق المدير متسجل', mgr.scope === 'dept_1', mgr.scope);
  ok('الشجرة: الموظف ممنوع', (function () { try { T.orgTree_({ token: T.makeToken_('usr_1', 'employee') }); return false; } catch (e) { return true; } })());
  ok('schemaVersion بقى 10', (function () {
    var d = T.hrDataAll_();
    return d.schemaVersion === 10;
  })(), String(T.hrDataAll_().schemaVersion));
})();

/* ---- 12) مجموعات الصلاحيات الأدق + سجل الدخول + حدود الـ CV ---- */
(function testGroupsAuditCv() {
  console.log('\n[12] مجموعات الصلاحيات وسجل الدخول وحدود الـ CV');
  var env = makeEnv();
  var T = load(env);
  var ss = env.SpreadsheetApp.getActiveSpreadsheet();
  var us = ss.insertSheet('Users');
  us.appendRow(T.SHEETS.Users);
  function addUser(u) { us.appendRow(T.SHEETS.Users.map(function (c) { return u[c] === undefined ? '' : u[c]; })); }
  addUser({ id: 'usr_1', name: 'هدى', email: 'hoda@masar.example', role: 'hr_manager', active: 'true', employeeId: 'emp_9' });
  addUser({ id: 'usr_2', name: 'منى', email: 'mona@masar.example', role: 'payroll_officer', active: 'true', employeeId: 'emp_8' });
  addUser({ id: 'usr_3', name: 'هدى+', email: 'hoda2@masar.example', role: 'hr_manager', active: 'true', employeeId: 'emp_7', grants: 'employees.archive, audit.read' });
  env.PropertiesService.getScriptProperties().setProperty('ADMIN_PIN', '12345678');

  function can(tok, action) { try { T.requireAction_({ token: tok }, action); return true; } catch (e) { return false; } }
  var hr = T.makeToken_('usr_1', 'hr_manager');
  var hrPlus = T.makeToken_('usr_3', 'hr_manager');
  var pay = T.makeToken_('usr_2', 'payroll_officer');

  ok('HR بيضيف موظف', can(hr, 'saveEmployee'));
  ok('HR ممنوع من الأرشفة افتراضيًا', !can(hr, 'archiveEmployee'));
  ok('HR ممنوع من حذف موظف', !can(hr, 'deleteEmployee'));
  ok('HR ممنوع من اعتماد الرواتب', !can(hr, 'approvePayroll'));
  ok('HR ممنوع من ملف البنك', !can(hr, 'bankFile'));
  ok('HR ممنوع من المستخدمين', !can(hr, 'saveUser'));
  ok('HR ممنوع من مسح السجل', !can(hr, 'auditPurge'));
  ok('HR ممنوع من قراءة السجل افتراضيًا', !can(hr, 'auditList'));
  ok('بالمنح بيقرا السجل', can(hrPlus, 'auditList'));

  ok('بالمنح الصريح HR بيأرشف', can(hrPlus, 'archiveEmployee'));
  ok('والمجموعة الزيادة مش بتفتح الرواتب', !can(hrPlus, 'approvePayroll'));
  ok('مسؤول الرواتب بيعمل مسير', can(pay, 'runPayroll') && can(pay, 'bankFile'));
  ok('مسؤول الرواتب ممنوع من الموظفين', !can(pay, 'saveEmployee'));

  ok('hrData بيرجّع صلاحيات الجلسة', (function () {
    var d = T.hrData_(T.requireAction_({ token: hr }, 'hrData'));
    return Object.prototype.toString.call(d.myPermissions) === '[object Array]' && d.myPermissions.indexOf('employees.write') >= 0;
  })());
  ok('المالك صلاحياته *', (function () {
    var d = T.hrData_(T.requireAction_({ pin: '12345678' }, 'hrData'));
    return d.myPermissions && d.myPermissions[0] === '*';
  })());

  /* حدود الـ CV */
  ok('CV من نوع غلط مرفوض', (function () {
    try { T.saveCv_({ name: 'cv.txt', base64: 'AAA' }, 'x'); return false; }
    catch (e) { return String(e.message).indexOf('PDF أو Word') >= 0; }
  })());
  ok('CV أكبر من 5 ميجا مرفوض', (function () {
    var big = { length: 6 * 1024 * 1024 };
    var origDecode = env.Utilities.base64Decode;
    env.Utilities.base64Decode = function () { return big; };
    try { T.saveCv_({ name: 'cv.pdf', base64: 'AAA' }, 'x'); return false; }
    catch (e) { return String(e.message).indexOf('5 ميجا') >= 0; }
    finally { env.Utilities.base64Decode = origDecode; }
  })());
  ok('امتداد ونوع مش متطابقين مرفوض', (function () {
    try { T.saveCv_({ name: 'cv.pdf', mimeType: 'image/png', base64: 'AAA' }, 'x'); return false; }
    catch (e) { return String(e.message).indexOf('يطابق') >= 0; }
  })());

  /* سجل محاولات الدخول */
  var res = T.login_('hoda@masar.example', 'wrong-pass');
  ok('الدخول بكلمة سر غلط بيرجع خطأ', res.ok === false);
  var log = T.readAll_('AuditLog').filter(function (r) { return String(r.action).indexOf('login') === 0; });
  ok('المحاولة الفاشلة اتسجلت في السجل', log.length >= 1 && log[0].action === 'login_failed', JSON.stringify(log.slice(0, 1)));
  ok('السجل فيه مصدر الدخول', log[0].source === 'login', String(log[0].source));
})();

/* ---- 13) شيت Users قديم من غير عمود grants ---- */
(function testOldUsersSheet() {
  console.log('\n[13] توافق الشيت القديم (مفيش عمود grants)');
  var env = makeEnv();
  var T = load(env);
  var ss = env.SpreadsheetApp.getActiveSpreadsheet();
  var us = ss.insertSheet('Users');
  /* رؤوس v9 بالحرف، من غير grants */
  us.appendRow(['id','employeeId','name','email','phone','role','scope','authMethod','passHash','salt','active','lastLoginAt','createdAt','updatedAt']);
  var salt = 'salt1';
  us.appendRow(['usr_1','emp_1','هدى','hoda@masar.example','','hr_manager','all','password',T.hashPass_('pass1234', salt), salt,'true','','','']);
  env.PropertiesService.getScriptProperties().setProperty('ADMIN_PIN', '12345678');

  var res = T.login_('hoda@masar.example', 'pass1234');
  ok('الدخول شغال على شيت قديم', res.ok === true && !!res.token, JSON.stringify(res).slice(0, 80));
  ok('الأكشنز شغالة', (function () {
    try { T.requireAction_({ token: res.token }, 'saveEmployee'); return true; } catch (e) { return false; }
  })());
  ok('العمود grants اتضاف لوحده', (function () {
    var hdr = us.getRange(1, 1, 1, us.getLastColumn()).getValues()[0].map(String);
    return hdr.indexOf('grants') >= 0;
  })(), JSON.stringify(us.getRange(1, 1, 1, us.getLastColumn()).getValues()[0]));
})();

/* ---- العارضة بتتخصم من السنوي عند الاعتماد ---- */
(function testCasualDeduction() {
  console.log('\n[خصم العارضة من السنوي]');
  var env = makeEnv();
  var T = load(env);
  var ss = env.SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.insertSheet('Employees');
  sh.appendRow(T.SHEETS.Employees);
  sh.appendRow(T.SHEETS.Employees.map(function (h) {
    return ({ id: 'emp_1', code: 'MSR-001', name: 'سلمى فتحي', status: 'active', hireDate: '2020-01-01', gender: 'female' })[h] || '';
  }));
  T.leaveTypeRows_();
  ok('أنواع الإجازات الافتراضية اتزرعت', T.leaveTypeRows_().length >= 6, String(T.leaveTypeRows_().length));
  T.saveLeave_({ employeeId: 'emp_1', type: 'casual', fromDate: '2026-03-02', toDate: '2026-03-03', substitute: 'زميل' });
  var lv = T.readAll_('Leaves')[0];
  T.saveLeave_({ id: lv.id, decidedBy: 'HR' }, 'approved', 'manager');
  T.saveLeave_({ id: lv.id, decidedBy: 'HR' }, 'approved', 'hr');
  var approved = T.readAll_('Leaves').filter(function (l) { return l.id === lv.id; })[0];
  ok('الطلب بقى معتمد', approved.status === 'approved', approved.status);
  var moves = T.readAll_('LeaveMovements');
  ok('حركة إجازة العارضة اتسجلت', moves.some(function (m) { return String(m.refId) === lv.id; }));
  var deduct = moves.filter(function (m) { return String(m.refId) === 'casual:' + lv.id; })[0];
  ok('حركة خصم على السنوي اتسجلت', !!deduct && deduct.typeCode === 'annual' && deduct.days < 0, deduct ? JSON.stringify(deduct) : 'مفيش');
  T.ensureCasualDeduction_(approved);
  ok('تشغيل الخصم تاني ما بيكرّرش الحركة',
    T.readAll_('LeaveMovements').filter(function (m) { return String(m.refId) === 'casual:' + lv.id; }).length === 1);
})();

/* ---- الوضع: 45 يومًا بعد الولادة ---- */
(function testMaternityFloor() {
  console.log('\n[الوضع — 45 يومًا بعد الولادة]');
  var env = makeEnv();
  var T = load(env);
  var ss = env.SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.insertSheet('Employees');
  sh.appendRow(T.SHEETS.Employees);
  sh.appendRow(T.SHEETS.Employees.map(function (h) {
    return ({ id: 'emp_1', code: 'MSR-001', name: 'سلمى فتحي', status: 'active', hireDate: '2020-01-01', gender: 'female' })[h] || '';
  }));
  T.leaveTypeRows_();
  function trySave(l) { try { T.saveLeave_(l); return 'OK'; } catch (e) { return String(e.message || e); } }
  var shortOne = trySave({ employeeId: 'emp_1', type: 'maternity', fromDate: '2026-03-01', toDate: '2026-03-20', substitute: 'x' });
  ok('وضع 20 يوم اترفض', shortOne !== 'OK' && shortOne.indexOf('45') > -1, shortOne);
  var badEnd = trySave({ employeeId: 'emp_1', type: 'maternity', fromDate: '2026-03-01', toDate: '2026-04-10', deliveryDate: '2026-04-01', substitute: 'x' });
  ok('نهاية قبل 45 يوم من الولادة اترفضت', badEnd !== 'OK' && badEnd.indexOf('45') > -1, badEnd);
})();

console.log('\n' + pass + ' نجح، ' + fail + ' فشل');
process.exit(fail ? 1 : 0);
