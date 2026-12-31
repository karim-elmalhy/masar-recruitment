/**
 * مسار – منصة التوظيف | Google Apps Script Backend
 *
 * الإعداد (مرة واحدة):
 * 1) أنشئ Google Sheet جديدًا، ثم Extensions > Apps Script والصق هذا الملف كاملًا.
 * 2) من Project Settings > Script Properties أضف خاصية:
 *      ADMIN_PIN = كلمة مرور لوحة التحكم التي تختارها
 * 3) Deploy > New deployment > Web app
 *      Execute as: Me
 *      Who has access: Anyone
 * 4) انسخ رابط الـ Web App (ينتهي بـ /exec) والصقه في CONFIG.webAppUrl داخل صفحة الموقع.
 *
 * الأوراق Jobs / Candidates / Logs تُنشأ تلقائيًا عند أول استخدام.
 * ملفات CV تُحفظ في مجلد Drive باسم "Masar CVs".
 * التحقق من PIN يتم هنا في الخادم، ولا يظهر PIN الحقيقي في كود الموقع.
 */
var SHEETS = {
  Jobs: ['id','title','department','location','type','headcount','salaryMin','salaryMax','salaryNote','status','description','requirements','customQuestion','createdAt','updatedAt','priority','hiringManager','targetDate','approvalStatus','competencies'],
  Candidates: ['id','jobId','jobTitle','name','phone','email','city','experienceYears','expectedSalary','currentSalary','source','education','graduationYear','militaryStatus','age','noticePeriod','availableStart','customAnswer','cvUrl','cvFileName','stage','contactAttempts','interviewAt','interviewer','scoreTechnical','scoreCommunication','scoreExperience','scoreCulture','evaluationNotes','offerSalary','offerSentAt','offerStatus','reason','notes','createdAt','updatedAt','skills','tags','screeningScore','screeningNotes','talentPool','scoreProblemSolving','scoreMotivation','recommendation','offerApprovalStatus','offerApprovedBy','onboardingStatus','onboardingChecklist','stageChangedAt','quality90','retained90'],
  Logs: ['id','candidateId','candidateName','jobId','type','note','createdAt'],
  /* ===== وحدات نظام HR ===== */
  Departments: ['id','name','managerId','parentId','notes','createdAt'],
  Employees: ['id','code','name','phone','email','nationalId','birthDate','gender','address',
    'department','jobTitle','grade','managerId','hireDate','contractType','contractEnd','contractStatus',
    'basicSalary','allowances','insuranceNo','bankAccount','status','documents','notes','createdAt','updatedAt'],
  Attendance: ['id','employeeId','date','status','checkIn','checkOut','minutesLate','note','createdAt','updatedAt'],
  Leaves: ['id','employeeId','type','fromDate','toDate','days','reason','status','decidedBy','decidedAt','note','createdAt',
    'managerStatus','managerBy','managerAt','hrStatus','hrBy','hrAt','history'],
  Settings: ['key','value','label','note','updatedAt'],
  /* ===== المرحلة الثانية ===== */
  Payroll: ['id','month','employeeId','employeeName','basic','allowances','overtime','bonus',
    'absenceDeduction','insurance','tax','otherDeductions','net','status','note','createdAt','updatedAt',
    'gross','insuranceBase','employeeInsurance','employerInsurance','taxBase','martyrsFund',
    'loanDeduction','loanIds','absentDays','unpaidLeaveDays','computedAt'],
  Loans: ['id','employeeId','employeeName','amount','installments','monthlyDeduction','paidInstallments',
    'remaining','startMonth','status','note','createdAt','updatedAt'],
  Reviews: ['id','employeeId','employeeName','cycleId','cycle','period','scoreWork','scoreQuality','scoreTeamwork',
    'scoreInitiative','scoreDiscipline','total','rating','strengths','improvements','status','reviewer','createdAt','updatedAt',
    'selfToken','selfScoreWork','selfScoreQuality','selfScoreTeamwork','selfScoreInitiative','selfScoreDiscipline',
    'selfTotal','selfNote','selfSubmittedAt','managerNote','managerSubmittedAt','acknowledgedAt','acknowledgedBy','employeeComment'],
  Objectives: ['id','employeeId','employeeName','title','description','measure','target','weight','progress',
    'dueDate','status','createdAt','updatedAt'],
  Users: ['id','employeeId','name','email','phone','role','scope','authMethod','passHash','salt',
    'active','lastLoginAt','createdAt','updatedAt'],
  ServiceCatalog: ['code','name','category','description','approverRole','slaHours','fulfillmentSteps',
    'fields','audience','active','sortOrder'],
  CaseEvents: ['id','caseId','at','actorId','actorName','action','note','visibility'],
  Documents: ['id','employeeId','type','title','number','issuedAt','expiresAt','fileUrl','note','uploadedBy','createdAt'],
  Requests: ['id','employeeId','employeeName','type','subject','details','status','priority',
    'assignedTo','response','createdAt','updatedAt',
    'serviceCode','currentStep','slaDue','closedAt','satisfaction','visibility','fields'],
  /* ===== المرحلة الرابعة: سياسات الإجازات ===== */
  LeaveTypes: ['id','code','name','paid','daysPerYear','carryoverMax','requiresDoc','minServiceMonths',
    'noticeDays','maxTimes','oncePerService','active','sortOrder','note','createdAt','updatedAt'],
  LeaveBalances: ['id','employeeId','year','typeCode','entitled','carried','adjusted','note','createdAt','updatedAt'],
  Holidays: ['id','name','date','type','recurring','note','createdAt'],
  ApprovalSteps: ['id','scope','key','minDays','maxDays','steps','slaHours','active','note','createdAt'],
  /* ===== المرحلة السادسة: الخطابات ===== */
  LetterTemplates: ['id','code','name','subject','body','audience','language','active','sortOrder','note','createdAt'],
  Letters: ['id','serial','employeeId','employeeName','templateId','templateCode','subject','body',
    'issuedAt','issuedBy','status','note','createdAt'],
  /* ===== المرحلة السابعة: دورات التقييم ===== */
  DemoRequests: ['id','name','company','phone','email','employees','message','source','status','createdAt'],
  ReviewCycles: ['id','name','year','type','startDate','endDate','selfFrom','selfTo','managerFrom','managerTo',
    'status','note','openedAt','closedAt','createdAt']
};

var STAGE_LABELS = {
  new:'جديد', contacted:'تم التواصل', replied:'رد', no_reply:'مردش',
  interview_scheduled:'مقابلة مجدولة', interview_attended:'حضر المقابلة',
  no_show:'نوشو (لم يحضر)', evaluated:'تم التقييم', offer_sent:'عرض مرسل',
  offer_accepted:'قبل العرض', offer_rejected:'رفض العرض', hired:'تم التعيين',
  rejected:'مرفوض', withdrawn:'انسحب'
};

function doGet() {
  return json_({ ok: true, service: 'Masar Recruitment API', hint: 'POST JSON with an action field.' });
}

function doPost(e) {
  cacheClear_();
  var lock = LockService.getScriptLock();
  var locked = false;
  try {
    lock.waitLock(30000);
    locked = true;
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (typeof setAuditActor_ === 'function') setAuditActor_(actorFromBody_(body));
    switch (body.action) {
      case 'publicJobs':    return json_({ ok: true, jobs: readAll_('Jobs').filter(function (j) { return j.status === 'open' && (!j.approvalStatus || j.approvalStatus === 'approved'); }).map(publicJob_) });
      case 'apply':         return json_(apply_(body.candidate || {}, body.cvFile || null));
      case 'adminData':     requirePin_(body.pin); return json_({ ok: true, schemaVersion: 3, jobs: readAll_('Jobs'), candidates: readAll_('Candidates'), logs: readAll_('Logs') });
      case 'saveJob':       requirePin_(body.pin); return json_({ ok: true, job: saveJob_(body.job || {}) });
      case 'deleteJob':     requirePin_(body.pin); if (!deleteRow_('Jobs', body.id)) throw new Error('الوظيفة غير موجودة'); return json_({ ok: true });
      case 'saveCandidate': requirePin_(body.pin); return json_({ ok: true, candidate: saveCandidate_(body.candidate || {}, body.logNote || '', body.expectedUpdatedAt || '') });
      case 'deleteCandidate': requirePin_(body.pin); if (!deleteRow_('Candidates', body.id)) throw new Error('المرشح غير موجود'); return json_({ ok: true });
      /* ===== نظام HR ===== */
      case 'hrData':          requirePin_(body.pin); return json_(hrData_());
      case 'saveEmployee':    requirePin_(body.pin); return json_({ ok: true, employee: saveEmployee_(body.employee || {}) });
      case 'deleteEmployee':  requirePin_(body.pin); if (!deleteRow_('Employees', body.id)) throw new Error('الموظف غير موجود'); return json_({ ok: true });
      case 'saveDepartment':  requirePin_(body.pin); return json_({ ok: true, department: saveDepartment_(body.department || {}) });
      case 'deleteDepartment':requirePin_(body.pin); if (!deleteRow_('Departments', body.id)) throw new Error('الإدارة غير موجودة'); return json_({ ok: true });
      case 'saveAttendance':  requirePin_(body.pin); return json_({ ok: true, record: saveAttendance_(body.record || {}) });
      case 'saveLeave':       requirePin_(body.pin); return json_({ ok: true, leave: saveLeave_(body.leave || {}, body.decision || '', body.level || 'hr') });
      case 'login':           return json_(login_(body.identity || '', body.password || ''));
      case 'meData':          return json_(meData_(body.token || ''));
      case 'teamData':        return json_(teamData_(body.token || ''));
      case 'saveUser':        requirePin_(body.pin); return json_({ ok: true, user: saveUser_(body.user || {}) });
      case 'decideLeave':     return json_(decideLeave_(body.token || '', body.id || '', body.decision || '', body.level || 'manager'));
      case 'serviceCatalog':  return json_(serviceCatalog_(body.token || ''));
      case 'createCase':      return json_(createCase_(body.token || '', body.serviceCode || '', body.fields || {}));
      case 'caseList':        return json_(caseList_(body.token || '', body.scope || 'mine'));
      case 'caseDecision':    return json_(caseDecision_(body.token || '', body.id || '', body.decision || '', body.note || ''));
      case 'caseComment':     return json_(caseComment_(body.token || '', body.id || '', body.note || ''));
      case 'saveDocument':    requirePin_(body.pin); return json_({ ok: true, document: saveDocument_(body.document || {}) });
      case 'deleteDocument':  requirePin_(body.pin); if (!deleteRow_('Documents', body.id)) throw new Error('المستند غير موجود'); return json_({ ok: true });
      case 'myDocuments':     return json_(myDocuments_(body.token || ''));
      case 'listUsers':       requirePin_(body.pin); return json_({ ok: true, users: readAll_('Users').map(publicUser_) });
      case 'publicReview':    return json_(publicReview_(body.token || ''));
      case 'submitSelfReview':return json_(submitSelfReview_(body.token || '', body.scores || {}, body.note || ''));
      case 'saveObjective':   requirePin_(body.pin); return json_({ ok: true, objective: saveObjective_(body.objective || {}) });
      case 'deleteObjective': requirePin_(body.pin); if (!deleteRow_('Objectives', body.id)) throw new Error('الهدف غير موجود'); return json_({ ok: true });
      case 'deleteLeave':     requirePin_(body.pin); if (!deleteRow_('Leaves', body.id)) throw new Error('طلب الإجازة غير موجود'); cacheClear_(); return json_({ ok: true });
      case 'savePayroll':     requirePin_(body.pin); return json_({ ok: true, line: savePayroll_(body.line || {}) });
      case 'deletePayroll':   requirePin_(body.pin); if (!deleteRow_('Payroll', body.id)) throw new Error('سطر الراتب غير موجود'); return json_({ ok: true });
      case 'approvePayroll':  requirePin_(body.pin); return json_({ ok: true, month: approvePayroll_(body.month || '', body.status || 'approved') });
      /* ===== المرحلة الخامسة: امتثال الرواتب ===== */
      case 'payrollSettings': requirePin_(body.pin); seedPayrollSettings_(); return json_({ ok: true, settings: settingRows_().filter(function (r) { return String(r.key).indexOf('payroll.') === 0; }), runs: payrollRuns_() });
      case 'runPayroll':      requirePin_(body.pin); return json_(runPayroll_(body.month || ''));
      case 'payslip':         return json_(payslipFor_(body.month || '', body.employeeId || ''));
      case 'bankFile':        requirePin_(body.pin); return json_(bankFileFor_(body.month || ''));
      case 'saveLoan':        requirePin_(body.pin); return json_({ ok: true, loan: saveLoan_(body.loan || {}) });
      case 'deleteLoan':      requirePin_(body.pin); if (!deleteRow_('Loans', body.id)) throw new Error('السلفة غير موجودة'); cacheClear_(); return json_({ ok: true });
      case 'saveReview':      requirePin_(body.pin); return json_({ ok: true, review: saveReview_(body.review || {}) });
      case 'deleteReview':    requirePin_(body.pin); if (!deleteRow_('Reviews', body.id)) throw new Error('التقييم غير موجود'); return json_({ ok: true });
      case 'saveRequest':     requirePin_(body.pin); return json_({ ok: true, request: saveRequest_(body.request || {}, body.decision || '') });
      case 'deleteRequest':   requirePin_(body.pin); if (!deleteRow_('Requests', body.id)) throw new Error('الطلب غير موجود'); return json_({ ok: true });
      /* ===== المرحلة التاسعة: سجل التغييرات والإشعارات ===== */
      case 'auditList':       requirePin_(body.pin); return json_(auditList_(body.params || {}));
      case 'auditTrail':      requirePin_(body.pin); return json_(auditTrail_(body.entity || '', body.entityId || ''));
      case 'auditSummary':    requirePin_(body.pin); return json_(auditSummary_(body.limit || 20));
      case 'auditPurge':      requirePin_(body.pin); return json_(auditPurge_());
      case 'auditSettings':   requirePin_(body.pin); return json_({ ok: true, settings: seedAuditSettings_() });
      case 'myNotifications': return json_(myNotifications_(body.token || '', body.params || {}));
      case 'readNotification':return json_(markNotificationRead_(body.token || '', body.id || ''));
      case 'readAllNotifications': return json_(markAllNotificationsRead_(body.token || ''));
      case 'listNotifications': requirePin_(body.pin); return json_(listNotifications_(body.params || {}));
      case 'sendNotification': requirePin_(body.pin); return json_({ ok: true, notification: notify_(body.notification || {}) });
      case 'runExpiryNotices': requirePin_(body.pin); return json_(notifyExpiring_());
      /* ===== المرحلة الرابعة: سياسات الإجازات والأرصدة والعطلات ===== */
      case 'leavePolicy':     requirePin_(body.pin); return json_(leavePolicy_(body.year || ''));
      case 'saveLeaveType':   requirePin_(body.pin); return json_({ ok: true, type: saveLeaveType_(body.type || {}) });
      case 'deleteLeaveType': requirePin_(body.pin); if (!deleteRow_('LeaveTypes', body.id)) throw new Error('النوع غير موجود'); cacheClear_(); return json_({ ok: true });
      case 'saveHoliday':     requirePin_(body.pin); return json_({ ok: true, holiday: saveHoliday_(body.holiday || {}) });
      case 'deleteHoliday':   requirePin_(body.pin); if (!deleteRow_('Holidays', body.id)) throw new Error('العطلة غير موجودة'); cacheClear_(); return json_({ ok: true });
      case 'saveApprovalStep':requirePin_(body.pin); return json_({ ok: true, rule: saveApprovalStep_(body.rule || {}) });
      case 'deleteApprovalStep': requirePin_(body.pin); if (!deleteRow_('ApprovalSteps', body.id)) throw new Error('المسار غير موجود'); cacheClear_(); return json_({ ok: true });
      case 'saveSetting':     requirePin_(body.pin); return json_({ ok: true, setting: saveSetting_(body.key || '', body.value) });
      case 'saveSettings':    requirePin_(body.pin); (body.settings || []).forEach(function (s) { saveSetting_(s.key, s.value); }); return json_({ ok: true, count: (body.settings || []).length });
      case 'adjustBalance':   requirePin_(body.pin); return json_({ ok: true, balance: saveBalanceAdjust_(body.balance || {}) });
      case 'generateBalances':requirePin_(body.pin); return json_(generateBalances_(body.year || ''));
      case 'myLeave':         return json_(myLeave_(body.token || ''));
      /* ===== المرحلة السادسة: الخطابات وتنبيهات الانتهاء ===== */
      case 'lettersData':     requirePin_(body.pin); return json_(lettersData_(body.year || ''));
      case 'saveLetterTemplate': requirePin_(body.pin); return json_({ ok: true, template: saveLetterTemplate_(body.template || {}) });
      case 'issueLetter':     requirePin_(body.pin); return json_({ ok: true, letter: issueLetter_(body.letter || {}) });
      case 'deleteLetter':    requirePin_(body.pin); if (!deleteRow_('Letters', body.id)) throw new Error('الخطاب غير موجود'); cacheClear_(); return json_({ ok: true });
      case 'expiryAlerts':    requirePin_(body.pin); return json_(expiryAlerts_(body.days || 60));
      case 'myLetters':       return json_(myLetters_(body.token || ''));
      /* ===== المرحلة السابعة: دورات التقييم والأهداف ===== */
      case 'requestDemo':     return json_(requestDemo_(body.demo || {}));
      case 'cyclesData':      requirePin_(body.pin); return json_(cyclesData_());
      case 'saveReviewCycle': requirePin_(body.pin); return json_({ ok: true, cycle: saveReviewCycle_(body.cycle || {}) });
      case 'openCycle':       requirePin_(body.pin); return json_(openReviewCycle_(body.id || ''));
      case 'closeCycle':      requirePin_(body.pin); return json_({ ok: true, cycle: saveReviewCycle_(merge_({ id: body.id }, { status: 'closed', closedAt: new Date().toISOString() })) });
      case 'submitManagerReview': requirePin_(body.pin); return json_({ ok: true, review: submitManagerReview_(body.id || '', body.scores || {}, body.note || '', body.reviewer || '') });
      case 'ackReview':       return json_(acknowledgeReview_(body.token || '', body.id || '', body.comment || ''));
      default:              return json_({ ok: false, error: 'إجراء غير معروف: ' + body.action });
    }
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    if (locked) lock.releaseLock();
  }
}

/* ---------- الأمان ---------- */

function requirePin_(pin) {
  var expected = PropertiesService.getScriptProperties().getProperty('ADMIN_PIN');
  if (!expected) throw new Error('لم يتم ضبط ADMIN_PIN في Script Properties بعد. راجع دليل الإعداد.');
  if (String(expected).length < 8) throw new Error('كلمة مرور لوحة التحكم قصيرة جدًا؛ اجعل ADMIN_PIN ثمانية أحرف على الأقل ويفضل ألا تكون أرقامًا فقط.');
  if (String(pin || '') !== String(expected)) {
    Utilities.sleep(1500); // إبطاء محاولات التخمين المتتالية
    throw new Error('كلمة المرور غير صحيحة');
  }
}

function sheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  var wanted = SHEETS[name];
  if (sh.getLastRow() === 0) {
    sh.appendRow(wanted);
  } else {
    /* توافق خلفي: نضيف الأعمدة الجديدة في النهاية فقط، دون إعادة ترتيب
       أو الكتابة فوق عناوين/بيانات قديمة. */
    var lastCol = Math.max(sh.getLastColumn(), 1);
    var current = sh.getRange(1, 1, 1, lastCol).getValues()[0]
      .map(function (h) { return String(h || ''); });
    var missing = wanted.filter(function (h) { return current.indexOf(h) < 0; });
    if (missing.length) {
      sh.getRange(1, current.length + 1, 1, missing.length).setValues([missing]);
      current = current.concat(missing);
    }
  }
  sh.setFrozenRows(1);
  var headers = headers_(name, sh);
  ['phone', 'availableStart', 'offerSentAt', 'targetDate'].forEach(function (field) {
    var col = headers.indexOf(field);
    if (col >= 0) sh.getRange(2, col + 1, Math.max(sh.getMaxRows() - 1, 1), 1).setNumberFormat('@');
  });
  return sh;
}

function headers_(name, sh) {
  sh = sh || sheet_(name);
  var lastCol = Math.max(sh.getLastColumn(), 1);
  /* لا نحذف العناوين الفارغة حتى لا تنزاح الأعمدة عند الكتابة */
  return sh.getRange(1, 1, 1, lastCol).getValues()[0]
    .map(function (h) { return String(h || ''); });
}

function safeCell_(v) {
  // منع Formula Injection: قيمة تبدأ بـ = + - @ تُكتب كنص لا كمعادلة
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(v)) return "'" + v;
  return v;
}

function readAll_(name) {
  var sh = sheet_(name);
  var values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  var headers = values[0];
  var out = [];
  for (var r = 1; r < values.length; r++) {
    if (!values[r][0]) continue;
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      var v = values[r][c];
      if (headers[c]) obj[headers[c]] = (v instanceof Date) ? v.toISOString() : v;
    }
    out.push(obj);
  }
  // الأحدث أولًا للمرشحين والسجلات
  if (name !== 'Jobs') out.reverse();
  return out;
}

function appendRow_(name, obj) {
  var sh = sheet_(name);
  var headers = headers_(name, sh);
  sh.appendRow(headers.map(function (h) { return safeCell_(obj[h] !== undefined ? obj[h] : ''); }));
  if (typeof auditHook_ === 'function') auditHook_(name, 'create', null, obj, null);
}

function findRow_(name, id) {
  var rows = readAll_(name);
  for (var i = 0; i < rows.length; i++) if (String(rows[i].id) === String(id)) return rows[i];
  return null;
}

function rowIndex_(name, id) {
  var sh = sheet_(name);
  var idCol = headers_(name, sh).indexOf('id');
  if (idCol < 0) return -1;
  var ids = sh.getRange(1, idCol + 1, sh.getLastRow(), 1).getValues();
  for (var r = 1; r < ids.length; r++) if (String(ids[r][0]) === String(id)) return r + 1;
  return -1;
}

function updateRow_(name, obj) {
  var idx = rowIndex_(name, obj.id);
  if (idx < 0) throw new Error('السجل غير موجود في الشيت');
  var before_ = (typeof auditHook_ === 'function') ? findRow_(name, obj.id) : null;
  var sh = sheet_(name);
  var headers = headers_(name, sh);
  sh.getRange(idx, 1, 1, headers.length)
    .setValues([headers.map(function (h) { return safeCell_(obj[h] !== undefined ? obj[h] : ''); })]);
  if (typeof auditHook_ === 'function') auditHook_(name, 'update', before_, obj, null);
}

function deleteRow_(name, id) {
  var idx = rowIndex_(name, id);
  if (idx <= 0) return false;
  var before_ = (typeof auditHook_ === 'function') ? findRow_(name, id) : null;
  sheet_(name).deleteRow(idx);
  if (typeof auditHook_ === 'function') auditHook_(name, 'delete', before_, null, null);
  return true;
}

/* ---------- أدوات ---------- */

function merge_(base, patch) {
  var out = {};
  Object.keys(base).forEach(function (k) { out[k] = base[k]; });
  Object.keys(patch).forEach(function (k) { if (patch[k] !== undefined) out[k] = patch[k]; });
  return out;
}

function phoneKey_(phone) {
  var p = String(phone || '')
    .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
    .replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
    .replace(/\D/g, '');
  if (p.indexOf('00') === 0) p = p.slice(2);
  if (p.indexOf('0') === 0) p = p.slice(1); // 01x.. أو 0201x..
  if (p.length === 10 && p.indexOf('1') === 0) p = '20' + p;
  return p;
}

function checkRange_(value, min, max, label) {
  if (value === '' || value === null || value === undefined) return;
  var n = Number(value);
  if (isNaN(n) || n < min || n > max) throw new Error(label + ' خارج النطاق المسموح');
}

function uid_() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}


/* =====================================================================
   نظام HR — الموظفين، الإدارات، الحضور، الإجازات
   نفس أسلوب الملف: كل البيانات في الشيت، والتحقق هنا.
   ===================================================================== */

function hrData_() {
  return {
    ok: true, schemaVersion: 9,
    employees: readAll_('Employees'),
    departments: readAll_('Departments'),
    attendance: readAll_('Attendance'),
    leaves: readAll_('Leaves'),
    payroll: readAll_('Payroll'),
    reviews: readAll_('Reviews'),
    requests: readAll_('Requests'),
    objectives: readAll_('Objectives'),
    leaveTypes: leaveTypeRows_(),
    leaveBalances: readAll_('LeaveBalances'),
    holidays: holidayRows_(),
    approvalSteps: approvalRows_(),
    loans: readAll_('Loans'),
    letterTemplates: letterTemplateRows_(),
    letters: readAll_('Letters'),
    reviewCycles: reviewCycleRows_(),
    settings: settingRows_(),
    jobs: readAll_('Jobs'),
    candidates: readAll_('Candidates'),
    logs: readAll_('Logs'),
    capabilities: { reviewCycles: true, letters: true, expiryAlerts: true, payrollCompliance: true, loans: true, hr: true, payroll: true, performance: true, requests: true, reports: true, objectives: true, selfReview: true, auth: true, cases: true, documents: true, leavePolicy: true, balances: true, holidays: true, approvals: true }
  };
}

function numOr0_(v) {
  var n = Number(String(v === undefined || v === null ? '' : v).replace(/[^\d.-]/g, ''));
  return isNaN(n) ? 0 : n;
}

var ROLES = ['hr_admin', 'manager', 'employee'];

function authSecret_() {
  var props = PropertiesService.getScriptProperties();
  var s = props.getProperty('AUTH_SECRET');
  if (!s) {
    s = Utilities.getUuid() + Utilities.getUuid();
    props.setProperty('AUTH_SECRET', s);
  }
  return s;
}

function hashPass_(password, salt) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(salt) + '|' + String(password), Utilities.Charset.UTF_8);
  return raw.map(function (b) { return ('0' + (b & 0xFF).toString(16)).slice(-2); }).join('');
}

function makeToken_(userId, role) {
  var exp = Date.now() + 1000 * 60 * 60 * 12; /* 12 ساعة */
  var payload = userId + '.' + role + '.' + exp;
  var sig = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, payload + '|' + authSecret_(), Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 0xFF).toString(16)).slice(-2); }).join('').slice(0, 32);
  return payload + '.' + sig;
}

function parseToken_(token) {
  var parts = String(token || '').split('.');
  if (parts.length !== 4) return null;
  var userId = parts[0], role = parts[1], exp = Number(parts[2]), sig = parts[3];
  if (!userId || !exp || Date.now() > exp) return null;
  var payload = userId + '.' + role + '.' + exp;
  var want = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, payload + '|' + authSecret_(), Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 0xFF).toString(16)).slice(-2); }).join('').slice(0, 32);
  if (sig !== want) return null;
  var user = readAll_('Users').filter(function (u) { return String(u.id) === String(userId); })[0];
  if (!user || String(user.active) === 'false' || user.active === false) return null;
  return { user: user, role: user.role || role };
}

function requireUser_(token, roles) {
  var ctx = parseToken_(token);
  if (!ctx) throw new Error('الجلسة انتهت. سجّل دخول تاني.');
  if (roles && roles.length && roles.indexOf(ctx.role) < 0) throw new Error('مالكش صلاحية للعملية دي.');
  return ctx;
}

function publicUser_(u) {
  return {
    id: u.id, employeeId: u.employeeId, name: u.name, email: u.email, phone: u.phone,
    role: u.role, scope: u.scope, active: String(u.active) !== 'false', lastLoginAt: u.lastLoginAt
  };
}

/* أول تشغيل: بنعمل حساب HR من ADMIN_PIN الموجود، وكلمة السر مؤقتة يغيّرها */

function ensureAdminUser_() {
  var users = readAll_('Users');
  if (users.length) return users;
  var pin = PropertiesService.getScriptProperties().getProperty('ADMIN_PIN') || '';
  var salt = Utilities.getUuid();
  var u = {
    id: uid_(), employeeId: '', name: 'مدير النظام', email: '', phone: '',
    role: 'hr_admin', scope: 'all', authMethod: 'password',
    passHash: hashPass_(pin, salt), salt: salt, active: true,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
  };
  appendRow_('Users', u);
  return [u];
}

function login_(identity, password) {
  if (!identity || !password) return { ok: false, error: 'اكتب البريد (أو الموبايل) وكلمة السر' };
  ensureAdminUser_();
  var key = String(identity).trim().toLowerCase();
  var user = readAll_('Users').filter(function (u) {
    return (String(u.email || '').toLowerCase() === key) || (phoneKey_(u.phone) && phoneKey_(u.phone) === phoneKey_(key));
  })[0];
  if (!user) return { ok: false, error: 'بيانات الدخول غير صحيحة' };
  if (String(user.active) === 'false' || user.active === false) return { ok: false, error: 'الحساب موقوف. كلّم HR' };
  var ok = hashPass_(password, user.salt) === user.passHash;
  if (!ok) {
    /* توافق خلفي: أول دخول لحساب HR ممكن يكون بالـ PIN القديم */
    if (user.role === 'hr_admin') {
      var pin = PropertiesService.getScriptProperties().getProperty('ADMIN_PIN') || '';
      if (pin && String(password) === pin) ok = true;
    }
  }
  if (!ok) return { ok: false, error: 'بيانات الدخول غير صحيحة' };
  user.lastLoginAt = new Date().toISOString();
  updateRow_('Users', user);
  return { ok: true, token: makeToken_(user.id, user.role), user: publicUser_(user) };
}

function saveUser_(u) {
  if (!u.name) throw new Error('اسم المستخدم مطلوب');
  if (ROLES.indexOf(u.role) < 0) throw new Error('دور غير صحيح');
  var rec = merge_({}, u);
  rec.updatedAt = new Date().toISOString();
  if (rec.password) {
    rec.salt = rec.salt || Utilities.getUuid();
    rec.passHash = hashPass_(rec.password, rec.salt);
    delete rec.password;
  }
  if (rec.id) {
    var cur = findRow_('Users', rec.id);
    if (!cur) throw new Error('المستخدم غير موجود');
    rec = merge_(cur, rec);
    if (u.password) { rec.salt = rec.salt || Utilities.getUuid(); rec.passHash = hashPass_(u.password, rec.salt); }
    updateRow_('Users', rec);
  } else {
    if (!rec.email && !rec.phone) throw new Error('لازم بريد أو موبايل للدخول');
    if (!rec.password) throw new Error('كلمة السر مطلوبة للمستخدم الجديد');
    rec.id = uid_();
    rec.salt = Utilities.getUuid();
    rec.passHash = hashPass_(rec.password, rec.salt);
    delete rec.password;
    rec.active = true;
    rec.createdAt = rec.updatedAt;
    appendRow_('Users', rec);
  }
  return publicUser_(rec);
}

/* ---------- بيانات الموظف نفسه ---------- */

function addDays_(isoDate, days) {
  var d = new Date(isoDate + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return Utilities.formatDate(d, 'UTC', 'yyyy-MM-dd');
}

/* =====================================================================
   المرحلة الرابعة — سياسات الإجازات والأرصدة والعطلات ومسار الاعتماد
   قاعدة ثابتة: كل رقم قانوني هنا قيمة في شيت Settings، مش ثابت في الكود،
   ومكتوب جنبه «محتاج تأكيد محاسب» لحد ما محاسب الشركة يراجعه.
   ===================================================================== */

var CACHE_ = {};

function cacheGet_(key, fn) {
  if (CACHE_[key] === undefined) CACHE_[key] = fn();
  return CACHE_[key];
}

function cacheClear_() { CACHE_ = {}; }
