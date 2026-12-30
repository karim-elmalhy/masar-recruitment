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
    'basicSalary','allowances','insuranceNo','status','documents','notes','createdAt','updatedAt'],
  Attendance: ['id','employeeId','date','status','checkIn','checkOut','minutesLate','note','createdAt','updatedAt'],
  Leaves: ['id','employeeId','type','fromDate','toDate','days','reason','status','decidedBy','decidedAt','note','createdAt',
    'managerStatus','managerBy','managerAt','hrStatus','hrBy','hrAt','history'],
  Settings: ['key','value'],
  /* ===== المرحلة الثانية ===== */
  Payroll: ['id','month','employeeId','employeeName','basic','allowances','overtime','bonus',
    'absenceDeduction','insurance','tax','otherDeductions','net','status','note','createdAt','updatedAt'],
  Reviews: ['id','employeeId','employeeName','cycle','period','scoreWork','scoreQuality','scoreTeamwork',
    'scoreInitiative','scoreDiscipline','total','rating','strengths','improvements','status','reviewer','createdAt','updatedAt',
    'selfToken','selfScoreWork','selfScoreQuality','selfScoreTeamwork','selfScoreInitiative','selfScoreDiscipline',
    'selfTotal','selfNote','selfSubmittedAt'],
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
    'serviceCode','currentStep','slaDue','closedAt','satisfaction','visibility','fields']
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
  var lock = LockService.getScriptLock();
  var locked = false;
  try {
    lock.waitLock(30000);
    locked = true;
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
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
      case 'deleteLeave':     requirePin_(body.pin); if (!deleteRow_('Leaves', body.id)) throw new Error('طلب الإجازة غير موجود'); return json_({ ok: true });
      case 'savePayroll':     requirePin_(body.pin); return json_({ ok: true, line: savePayroll_(body.line || {}) });
      case 'deletePayroll':   requirePin_(body.pin); if (!deleteRow_('Payroll', body.id)) throw new Error('سطر الراتب غير موجود'); return json_({ ok: true });
      case 'approvePayroll':  requirePin_(body.pin); return json_({ ok: true, month: approvePayroll_(body.month || '', body.status || 'approved') });
      case 'saveReview':      requirePin_(body.pin); return json_({ ok: true, review: saveReview_(body.review || {}) });
      case 'deleteReview':    requirePin_(body.pin); if (!deleteRow_('Reviews', body.id)) throw new Error('التقييم غير موجود'); return json_({ ok: true });
      case 'saveRequest':     requirePin_(body.pin); return json_({ ok: true, request: saveRequest_(body.request || {}, body.decision || '') });
      case 'deleteRequest':   requirePin_(body.pin); if (!deleteRow_('Requests', body.id)) throw new Error('الطلب غير موجود'); return json_({ ok: true });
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

function publicJob_(j) {
  return { id:j.id, title:j.title, department:j.department, location:j.location, type:j.type,
    headcount:j.headcount, salaryMin:j.salaryMin, salaryMax:j.salaryMax, salaryNote:j.salaryNote,
    status:j.status, description:j.description, requirements:j.requirements, customQuestion:j.customQuestion };
}

/* ---------- العمليات ---------- */
function apply_(candidate, cvFile) {
  // Honeypot: حقل مخفي لا يملؤه البشر؛ إن امتلأ نتظاهر بالنجاح ونرمي الطلب.
  if (candidate.website) return { ok: true, id: uid_() };
  checkApplyRate_();
  validateApplication_(candidate);
  var jobs = readAll_('Jobs');
  var job = null;
  for (var i = 0; i < jobs.length; i++) if (jobs[i].id === candidate.jobId) job = jobs[i];
  if (!job || job.status !== 'open' || (job.approvalStatus && job.approvalStatus !== 'approved')) throw new Error('هذه الوظيفة غير متاحة للتقديم حاليًا');

  var key = phoneKey_(candidate.phone);
  var existing = readAll_('Candidates');
  for (var k = 0; k < existing.length; k++) {
    if (existing[k].jobId === candidate.jobId && phoneKey_(existing[k].phone) === key) {
      throw new Error('لقد تقدمت بالفعل لهذه الوظيفة بنفس رقم الموبايل. سنتواصل معك قريبًا.');
    }
  }

  var cvUrl = candidate.cvUrl || '';
  if (cvUrl && !/^https?:\/\//i.test(cvUrl)) throw new Error('رابط CV يجب أن يبدأ بـ http:// أو https://');
  var cvFileName = '';
  if (cvFile && cvFile.base64) {
    var saved = saveCv_(cvFile, candidate.name);
    cvUrl = saved.url;
    cvFileName = saved.name;
  }

  var now = new Date().toISOString();
  var row = {
    id: uid_(), jobId: candidate.jobId, jobTitle: job.title,
    name: candidate.name, phone: candidate.phone, email: candidate.email || '',
    city: candidate.city || '', experienceYears: candidate.experienceYears || '',
    expectedSalary: candidate.expectedSalary || '', currentSalary: candidate.currentSalary || '',
    source: candidate.source || '', education: candidate.education || '',
    graduationYear: candidate.graduationYear || '', militaryStatus: candidate.militaryStatus || '',
    age: candidate.age || '', noticePeriod: candidate.noticePeriod || '',
    availableStart: candidate.availableStart || '', customAnswer: candidate.customAnswer || '',
    cvUrl: cvUrl, cvFileName: cvFileName,
    stage: 'new', contactAttempts: 0, interviewAt: '', interviewer: '',
    scoreTechnical: '', scoreCommunication: '', scoreExperience: '', scoreCulture: '',
    evaluationNotes: '', offerSalary: '', offerSentAt: '', offerStatus: '',
    reason: '', notes: '', createdAt: now, updatedAt: now,
    skills: candidate.skills || '', tags: '', screeningScore: '', screeningNotes: '',
    talentPool: '', scoreProblemSolving: '', scoreMotivation: '', recommendation: '',
    offerApprovalStatus: '', offerApprovedBy: '', onboardingStatus: '',
    onboardingChecklist: '', stageChangedAt: now
  };
  appendRow_('Candidates', row);
  addLog_(row, 'application', 'تم استلام طلب التقديم' + (cvFileName ? ' مع ملف CV: ' + cvFileName : ''));
  return { ok: true, id: row.id };
}

function saveJob_(job) {
  if (job.id) {
    var existingJob = findRow_('Jobs', job.id);
    if (existingJob) job = merge_(existingJob, job);
  }
  if (!job.title) throw new Error('المسمى الوظيفي إلزامي');
  if (!job.priority) job.priority = 'normal';
  if (!job.approvalStatus) job.approvalStatus = 'approved';
  if (['urgent','high','normal','low'].indexOf(job.priority) < 0) throw new Error('أولوية غير صحيحة');
  if (['approved','pending','rejected'].indexOf(job.approvalStatus) < 0) throw new Error('حالة اعتماد غير صحيحة');
  if (['open','paused','closed'].indexOf(job.status || 'open') < 0) throw new Error('حالة وظيفة غير صحيحة');
  checkRange_(job.headcount, 1, 100000, 'العدد المطلوب');
  checkRange_(job.salaryMin, 0, 10000000, 'الراتب الأدنى');
  checkRange_(job.salaryMax, 0, 10000000, 'الراتب الأقصى');
  if (job.salaryMin !== '' && job.salaryMax !== '' && job.salaryMin != null && job.salaryMax != null &&
      Number(job.salaryMin) > Number(job.salaryMax)) throw new Error('الراتب الأدنى أكبر من الراتب الأقصى');
  var now = new Date().toISOString();
  if (job.id) {
    var current = findRow_('Jobs', job.id);
    if (!current) throw new Error('الوظيفة غير موجودة');
    var merged = merge_(current, job); merged.updatedAt = now;
    updateRow_('Jobs', merged);
    // تحديث اسم الوظيفة لدى المرشحين المرتبطين بها
    readAll_('Candidates').forEach(function (c) {
      if (c.jobId === job.id && c.jobTitle !== job.title) { c.jobTitle = job.title; updateRow_('Candidates', c); }
    });
    return merged;
  }
  job.id = uid_(); job.createdAt = now; job.updatedAt = now;
  appendRow_('Jobs', job);
  return job;
}

function saveCandidate_(candidate, logNote, expectedUpdatedAt) {
  if (!candidate.id) throw new Error('معرّف المرشح مفقود');
  var current = findRow_('Candidates', candidate.id);
  if (!current) throw new Error('المرشح غير موجود');
  if (expectedUpdatedAt && current.updatedAt &&
      String(expectedUpdatedAt) !== String(current.updatedAt))
    throw new Error('المرشح اتعدّل من مكان تاني. حدّث الصفحة وراجع أحدث نسخة قبل الحفظ.');
  var merged = merge_(current, candidate);
  checkRange_(merged.screeningScore, 0, 100, 'درجة الفرز');
  if (Number(merged.quality90) !== 0) checkRange_(merged.quality90, 1, 5, 'جودة التعيين');
  if (!STAGE_LABELS[merged.stage]) throw new Error('مرحلة غير صحيحة');
  if (merged.recommendation && ['strong_hire','hire','hold','no_hire'].indexOf(merged.recommendation) < 0)
    throw new Error('توصية غير صحيحة');
  if (merged.offerApprovalStatus && ['pending','approved','rejected'].indexOf(merged.offerApprovalStatus) < 0)
    throw new Error('حالة اعتماد عرض غير صحيحة');
  if (merged.stage === 'offer_sent' && current.stage !== 'offer_sent' &&
      merged.offerApprovalStatus !== 'approved')
    throw new Error('اعتماد العرض مطلوب قبل إرساله');
  if (merged.stage === 'hired') {
    if (Number(merged.offerSalary) || merged.offerSentAt || merged.offerStatus) merged.offerStatus = 'accepted';
    if (!merged.onboardingStatus) merged.onboardingStatus = 'in_progress';
  }
  if (merged.stage === 'offer_sent' && !merged.offerSentAt)
    merged.offerSentAt = new Date().toISOString().slice(0, 10);
  var doneItems = String(merged.onboardingChecklist || '').split(',').filter(function (x) { return x.trim(); }).length;
  if (doneItems >= 6) merged.onboardingStatus = 'done';
  else if (merged.onboardingStatus === 'done') merged.onboardingStatus = 'in_progress';
  ['scoreTechnical','scoreCommunication','scoreExperience','scoreCulture','scoreProblemSolving','scoreMotivation']
    .forEach(function (f) { checkRange_(merged[f], 0, 5, 'درجة التقييم'); });
  if (current.stage !== merged.stage) merged.stageChangedAt = new Date().toISOString();
  else if (!merged.stageChangedAt) merged.stageChangedAt = current.stageChangedAt || current.updatedAt || '';
  var offerByStage = { offer_sent: 'sent', offer_accepted: 'accepted', offer_rejected: 'rejected' };
  if (offerByStage[merged.stage]) merged.offerStatus = offerByStage[merged.stage];
  if (merged.stage === 'no_reply' && !(Number(merged.contactAttempts) > 0)) merged.contactAttempts = 1;
  merged.updatedAt = new Date().toISOString();
  updateRow_('Candidates', merged);
  if (current.stage !== merged.stage) {
    addLog_(merged, 'stage', (STAGE_LABELS[current.stage] || current.stage) + ' ← ' + (STAGE_LABELS[merged.stage] || merged.stage));
  }
  if (logNote) addLog_(merged, 'followup', logNote);
  return merged;
}

function addLog_(candidate, type, note) {
  appendRow_('Logs', {
    id: uid_(), candidateId: candidate.id, candidateName: candidate.name,
    jobId: candidate.jobId, type: type, note: note, createdAt: new Date().toISOString()
  });
}

function saveCv_(cvFile, candidateName) {
  var byExt = {
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  };
  var ext = String(cvFile.name || '').split('.').pop().toLowerCase();
  var mime = byExt[ext];
  if (!mime) throw new Error('ملف CV يجب أن يكون PDF أو Word');
  if (cvFile.mimeType && cvFile.mimeType !== mime && cvFile.mimeType !== 'application/octet-stream') {
    throw new Error('نوع ملف CV لا يطابق امتداده');
  }
  cvFile.mimeType = mime;
  var bytes = Utilities.base64Decode(cvFile.base64);
  if (bytes.length > 5 * 1024 * 1024) throw new Error('حجم ملف CV أكبر من 5 ميجا');
  var folders = DriveApp.getFoldersByName('Masar CVs');
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder('Masar CVs');
  var safeName = String(candidateName || 'candidate').replace(/[\\/:*?"<>|]/g, '') + ' - ' + (cvFile.name || 'CV');
  var file = folder.createFile(Utilities.newBlob(bytes, cvFile.mimeType, safeName));
  // الرابط يعمل لمن يملكه فقط داخل حسابك؛ لا تجعله عامًا حفاظًا على خصوصية المرشحين.
  return { url: file.getUrl(), name: cvFile.name || safeName };
}

/* ---------- طبقة الشيت ---------- */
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
  var sh = sheet_(name);
  var headers = headers_(name, sh);
  sh.getRange(idx, 1, 1, headers.length)
    .setValues([headers.map(function (h) { return safeCell_(obj[h] !== undefined ? obj[h] : ''); })]);
}

function deleteRow_(name, id) {
  var idx = rowIndex_(name, id);
  if (idx <= 0) return false;
  sheet_(name).deleteRow(idx);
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

function validateApplication_(c) {
  if (!c.name || !c.phone || !c.jobId) throw new Error('الاسم ورقم الموبايل والوظيفة بيانات إلزامية');
  var key = phoneKey_(c.phone);
  if (key.length < 10 || key.length > 15) throw new Error('رقم الموبايل غير صحيح');
  if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) throw new Error('البريد الإلكتروني غير صحيح');
  checkRange_(c.age, 16, 80, 'السن');
  checkRange_(c.experienceYears, 0, 60, 'سنوات الخبرة');
  checkRange_(c.expectedSalary, 0, 10000000, 'الراتب المتوقع');
  checkRange_(c.currentSalary, 0, 10000000, 'الراتب الحالي');
  checkRange_(c.graduationYear, 1950, new Date().getFullYear() + 1, 'سنة التخرج');
}

function checkRange_(value, min, max, label) {
  if (value === '' || value === null || value === undefined) return;
  var n = Number(value);
  if (isNaN(n) || n < min || n > max) throw new Error(label + ' خارج النطاق المسموح');
}

function checkApplyRate_() {
  // حد تقريبي ضد إغراق النموذج العام: 120 تقديمًا في الساعة كحد أقصى.
  var cache = CacheService.getScriptCache();
  var bucket = 'apply_' + Utilities.formatDate(new Date(), 'GMT', 'yyyyMMddHH');
  var count = Number(cache.get(bucket) || 0) + 1;
  cache.put(bucket, String(count), 3700);
  if (count > 120) throw new Error('وصلنا عدد كبير من الطلبات حاليًا، حاول مرة أخرى بعد قليل');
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
    ok: true, schemaVersion: 8,
    employees: readAll_('Employees'),
    departments: readAll_('Departments'),
    attendance: readAll_('Attendance'),
    leaves: readAll_('Leaves'),
    payroll: readAll_('Payroll'),
    reviews: readAll_('Reviews'),
    requests: readAll_('Requests'),
    objectives: readAll_('Objectives'),
    settings: readAll_('Settings'),
    jobs: readAll_('Jobs'),
    candidates: readAll_('Candidates'),
    logs: readAll_('Logs'),
    capabilities: { hr: true, payroll: true, performance: true, requests: true, reports: true, objectives: true, selfReview: true, auth: true, cases: true, documents: true }
  };
}

function numOr0_(v) {
  var n = Number(String(v === undefined || v === null ? '' : v).replace(/[^\d.-]/g, ''));
  return isNaN(n) ? 0 : n;
}

function saveEmployee_(employee) {
  if (!employee.name) throw new Error('اسم الموظف مطلوب');
  var rec = merge_({}, employee);
  if (rec.basicSalary !== '' && numOr0_(rec.basicSalary) < 0) throw new Error('الراتب لا يمكن أن يكون سالبًا');
  if (!rec.status) rec.status = 'active';
  if (['active', 'on_leave', 'ended'].indexOf(rec.status) < 0) throw new Error('حالة موظف غير صحيحة');
  if (!rec.id) {
    rec.id = uid_();
    rec.code = rec.code || ('EMP-' + String(readAll_('Employees').length + 1).padStart(3, '0'));
    rec.createdAt = new Date().toISOString();
    rec.updatedAt = rec.createdAt;
    appendRow_('Employees', rec);
  } else {
    var current = findRow_('Employees', rec.id);
    if (!current) throw new Error('الموظف غير موجود');
    rec = merge_(current, employee);
    rec.updatedAt = new Date().toISOString();
    updateRow_('Employees', rec);
  }
  return rec;
}

function saveDepartment_(dept) {
  if (!dept.name) throw new Error('اسم الإدارة مطلوب');
  var rec = merge_({}, dept);
  if (!rec.id) {
    rec.id = uid_();
    rec.createdAt = new Date().toISOString();
    appendRow_('Departments', rec);
  } else {
    var current = findRow_('Departments', rec.id);
    if (!current) throw new Error('الإدارة غير موجودة');
    rec = merge_(current, dept);
    updateRow_('Departments', rec);
  }
  return rec;
}

/* سجل حضور واحد لكل موظف في اليوم: لو موجود بيتحدّث */
function saveAttendance_(record) {
  if (!record.employeeId) throw new Error('الموظف مطلوب');
  if (!record.date) throw new Error('التاريخ مطلوب');
  var allowed = ['present', 'late', 'absent', 'leave', 'holiday', 'remote'];
  if (allowed.indexOf(record.status) < 0) throw new Error('حالة حضور غير صحيحة');
  var existing = readAll_('Attendance').filter(function (r) {
    return r.employeeId === record.employeeId && String(r.date).slice(0, 10) === String(record.date).slice(0, 10);
  })[0];
  var rec = merge_(existing || {}, record);
  rec.minutesLate = numOr0_(rec.minutesLate);
  rec.updatedAt = new Date().toISOString();
  if (existing) {
    updateRow_('Attendance', rec);
  } else {
    rec.id = rec.id || uid_();
    rec.createdAt = rec.updatedAt;
    appendRow_('Attendance', rec);
  }
  return rec;
}

function saveLeave_(leave, decision, level) {
  var rec = merge_({}, leave);
  if (rec.id) {
    var current = findRow_('Leaves', rec.id);
    if (!current) throw new Error('طلب الإجازة غير موجود');
    rec = merge_(current, leave);
    rec.history = parseHistory_(current.history);
    if (decision) {
      if (['approved', 'rejected'].indexOf(decision) < 0) throw new Error('قرار غير صحيح');
      var lvl = (level === 'manager') ? 'manager' : 'hr';
      var now = new Date().toISOString();
      if (lvl === 'manager') {
        rec.managerStatus = decision;
        rec.managerBy = leave.decidedBy || 'المدير المباشر';
        rec.managerAt = now;
      } else {
        /* اعتماد HR من غير مرور المدير: بنسجّل إنه اتخطى عشان المسار يفضل واضح */
        if (!rec.managerStatus) {
          rec.managerStatus = 'approved';
          rec.managerBy = 'تخطّى المدير';
          rec.managerAt = now;
        }
        rec.hrStatus = decision;
        rec.hrBy = leave.decidedBy || 'HR';
        rec.hrAt = now;
      }
      rec.history.push({ level: lvl, status: decision, by: (lvl === 'manager' ? rec.managerBy : rec.hrBy), at: now });
      rec.status = leaveOverall_(rec);
      rec.decidedAt = rec.hrAt || rec.managerAt || now;
      rec.decidedBy = (rec.status === 'approved' ? (rec.hrBy || rec.managerBy) : (rec.managerStatus === 'rejected' ? rec.managerBy : rec.hrBy));
    }
    updateRow_('Leaves', rec);
    return rec;
  }
  if (!rec.employeeId) throw new Error('الموظف مطلوب');
  if (!rec.fromDate || !rec.toDate) throw new Error('تاريخ البداية والنهاية مطلوبين');
  var from = new Date(rec.fromDate), to = new Date(rec.toDate);
  if (isNaN(from.getTime()) || isNaN(to.getTime()) || to < from) throw new Error('تواريخ الإجازة غير صحيحة');
  rec.days = rec.days || Math.round((to - from) / 86400000) + 1;
  rec.status = 'pending';
  rec.managerStatus = 'pending';
  rec.hrStatus = 'pending';
  rec.history = [{ level: 'request', status: 'pending', by: 'الموظف', at: new Date().toISOString() }];
  rec.id = uid_();
  rec.createdAt = new Date().toISOString();
  appendRow_('Leaves', rec);
  return rec;
}

function parseHistory_(v) {
  if (!v) return [];
  if (typeof v === 'object') return v;
  try { var a = JSON.parse(String(v)); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}

/* الحالة النهائية: أي رفض بيقفل الطلب، والموافقة محتاجة المستويين */
function leaveOverall_(rec) {
  if (rec.managerStatus === 'rejected' || rec.hrStatus === 'rejected') return 'rejected';
  if (rec.managerStatus === 'approved' && rec.hrStatus === 'approved') return 'approved';
  return 'pending';
}

/* ---------- الأهداف SMART ---------- */
var OBJ_STATUS = ['not_started', 'in_progress', 'done', 'at_risk'];

function saveObjective_(obj) {
  if (!obj.employeeId) throw new Error('الموظف مطلوب');
  if (!obj.title) throw new Error('عنوان الهدف مطلوب');
  var rec = merge_({}, obj);
  rec.weight = numOr0_(rec.weight === '' || rec.weight === undefined ? 0 : rec.weight);
  rec.progress = numOr0_(rec.progress === '' || rec.progress === undefined ? 0 : rec.progress);
  if (rec.weight < 0 || rec.weight > 100) throw new Error('الوزن لازم يكون بين 0 و100');
  if (rec.progress < 0 || rec.progress > 100) throw new Error('نسبة الإنجاز لازم تكون بين 0 و100');
  rec.status = rec.status || 'not_started';
  if (OBJ_STATUS.indexOf(rec.status) < 0) throw new Error('حالة هدف غير صحيحة');
  rec.updatedAt = new Date().toISOString();
  if (rec.id) {
    var current = findRow_('Objectives', rec.id);
    if (!current) throw new Error('الهدف غير موجود');
    rec = merge_(current, obj);
    rec.updatedAt = new Date().toISOString();
    updateRow_('Objectives', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = rec.updatedAt;
    appendRow_('Objectives', rec);
  }
  return rec;
}

/* ---------- التقييم الذاتي ---------- */
function publicReview_(token) {
  if (!token) return { ok: false, error: 'الرابط غير صحيح' };
  var rv = readAll_('Reviews').filter(function (r) { return String(r.selfToken) === String(token); })[0];
  if (!rv) return { ok: false, error: 'الرابط غير صحيح أو انتهى' };
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(rv.employeeId); })[0];
  return {
    ok: true,
    employeeName: rv.employeeName || (emp ? emp.name : ''),
    jobTitle: emp ? (emp.jobTitle || '') : '',
    period: rv.period,
    cycle: rv.cycle,
    submitted: !!rv.selfSubmittedAt,
    scores: {
      scoreWork: rv.selfScoreWork, scoreQuality: rv.selfScoreQuality, scoreTeamwork: rv.selfScoreTeamwork,
      scoreInitiative: rv.selfScoreInitiative, scoreDiscipline: rv.selfScoreDiscipline
    },
    note: rv.selfNote || ''
  };
}

function submitSelfReview_(token, scores, note) {
  if (!token) return { ok: false, error: 'الرابط غير صحيح' };
  var rv = readAll_('Reviews').filter(function (r) { return String(r.selfToken) === String(token); })[0];
  if (!rv) return { ok: false, error: 'الرابط غير صحيح أو انتهى' };
  if (rv.selfSubmittedAt) return { ok: false, error: 'التقييم الذاتي اتسلّم بالفعل' };
  var keys = ['scoreWork', 'scoreQuality', 'scoreTeamwork', 'scoreInitiative', 'scoreDiscipline'];
  var sum = 0;
  keys.forEach(function (k) {
    var v = Number(scores[k]);
    if (isNaN(v) || v < 0 || v > 5) throw new Error('كل بند لازم يكون من 0 لـ 5');
    sum += v;
    rv['self' + k.charAt(0).toUpperCase() + k.slice(1)] = v;
  });
  rv.selfTotal = Math.round((sum / keys.length) * 100) / 100;
  rv.selfNote = String(note || '').slice(0, 2000);
  rv.selfSubmittedAt = new Date().toISOString();
  updateRow_('Reviews', rv);
  return { ok: true, total: rv.selfTotal };
}

/* =====================================================================
   المرحلة الثانية — الرواتب، التقييم، الطلبات
   ===================================================================== */
var PAYROLL_STATUS = ['draft', 'approved', 'paid'];

function savePayroll_(line) {
  if (!line.employeeId) throw new Error('الموظف مطلوب');
  if (!line.month) throw new Error('الشهر مطلوب');
  if (!/^\d{4}-\d{2}$/.test(String(line.month))) throw new Error('صيغة الشهر غير صحيحة (YYYY-MM)');
  var rec = merge_({}, line);
  ['basic', 'allowances', 'overtime', 'bonus', 'absenceDeduction', 'insurance', 'tax', 'otherDeductions']
    .forEach(function (k) {
      rec[k] = numOr0_(rec[k]);
      if (rec[k] < 0) throw new Error('المبالغ لا يمكن تكون سالبة');
    });
  rec.net = rec.basic + rec.allowances + rec.overtime + rec.bonus
    - rec.absenceDeduction - rec.insurance - rec.tax - rec.otherDeductions;
  rec.status = rec.status || 'draft';
  if (PAYROLL_STATUS.indexOf(rec.status) < 0) throw new Error('حالة سطر راتب غير صحيحة');
  var existing = readAll_('Payroll').filter(function (r) {
    return r.employeeId === rec.employeeId && String(r.month) === String(rec.month);
  })[0];
  rec.updatedAt = new Date().toISOString();
  if (existing) {
    if (existing.status === 'paid' && rec.status !== 'paid') throw new Error('الدورة اتصرفت — مينفعش تتعدل');
    rec = merge_(existing, rec);
    rec.net = numOr0_(rec.basic) + numOr0_(rec.allowances) + numOr0_(rec.overtime) + numOr0_(rec.bonus)
      - numOr0_(rec.absenceDeduction) - numOr0_(rec.insurance) - numOr0_(rec.tax) - numOr0_(rec.otherDeductions);
    updateRow_('Payroll', rec);
  } else {
    rec.id = rec.id || uid_();
    rec.createdAt = rec.updatedAt;
    appendRow_('Payroll', rec);
  }
  return rec;
}

/* اعتماد أو صرف دورة شهر كامل — بترجع عدد السطور اللي اتغيرت */
function approvePayroll_(month, status) {
  if (!/^\d{4}-\d{2}$/.test(String(month))) throw new Error('صيغة الشهر غير صحيحة (YYYY-MM)');
  if (['approved', 'paid', 'draft'].indexOf(status) < 0) throw new Error('حالة دورة غير صحيحة');
  var rows = readAll_('Payroll').filter(function (r) { return String(r.month) === String(month); });
  if (!rows.length) throw new Error('مفيش سطور رواتب للشهر ده');
  rows.forEach(function (r) {
    if (r.status === 'paid' && status !== 'paid') throw new Error('فيه سطور اتصرفت — مينفعش ترجع لمسودة');
    r.status = status;
    r.updatedAt = new Date().toISOString();
    updateRow_('Payroll', r);
  });
  return { month: month, status: status, count: rows.length };
}

function reviewTotal_(r) {
  var keys = ['scoreWork', 'scoreQuality', 'scoreTeamwork', 'scoreInitiative', 'scoreDiscipline'];
  var sum = 0;
  keys.forEach(function (k) {
    var v = Number(r[k] || 0);
    if (v < 0 || v > 5) throw new Error('التقييم من 0 لـ 5 في كل بند');
    sum += v;
  });
  return Math.round((sum / keys.length) * 100) / 100;
}

function saveReview_(review) {
  if (!review.employeeId) throw new Error('الموظف مطلوب');
  if (!review.period) throw new Error('فترة التقييم مطلوبة');
  var rec = merge_({}, review);
  rec.total = reviewTotal_(rec);
  rec.rating = rec.total >= 4.5 ? 'ممتاز' : rec.total >= 3.5 ? 'جيد جدًا' : rec.total >= 2.5 ? 'جيد' : 'محتاج تحسين';
  rec.status = rec.status === 'final' ? 'final' : 'draft';
  rec.updatedAt = new Date().toISOString();
  rec.selfToken = rec.selfToken || (uid_() + uid_());
  if (rec.id) {
    var current = findRow_('Reviews', rec.id);
    if (!current) throw new Error('التقييم غير موجود');
    rec = merge_(current, rec);
    rec.total = reviewTotal_(rec);
    updateRow_('Reviews', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = rec.updatedAt;
    appendRow_('Reviews', rec);
  }
  return rec;
}

function saveRequest_(request, decision) {
  var rec = merge_({}, request);
  var allowed = ['open', 'in_progress', 'done', 'rejected'];
  if (rec.id) {
    var current = findRow_('Requests', rec.id);
    if (!current) throw new Error('الطلب غير موجود');
    rec = merge_(current, request);
    if (decision) {
      if (allowed.indexOf(decision) < 0) throw new Error('حالة طلب غير صحيحة');
      rec.status = decision;
    }
    if (rec.status && allowed.indexOf(rec.status) < 0) throw new Error('حالة طلب غير صحيحة');
    rec.updatedAt = new Date().toISOString();
    updateRow_('Requests', rec);
    return rec;
  }
  if (!rec.employeeId) throw new Error('الموظف مطلوب');
  if (!rec.subject) throw new Error('موضوع الطلب مطلوب');
  rec.status = 'open';
  rec.priority = rec.priority || 'normal';
  if (['low', 'normal', 'high'].indexOf(rec.priority) < 0) throw new Error('أولوية غير صحيحة');
  rec.id = uid_();
  rec.createdAt = new Date().toISOString();
  rec.updatedAt = rec.createdAt;
  appendRow_('Requests', rec);
  return rec;
}

/* =====================================================================
   الحساب والأدوار — تسجيل دخول حقيقي بدل PIN واحد
   الأدوار: hr_admin (كل حاجة) / manager (فريقه) / employee (نفسه)
   ===================================================================== */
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
function meData_(token) {
  var ctx = requireUser_(token);
  var empId = ctx.user.employeeId;
  if (!empId) return { ok: false, error: 'الحساب مش مربوط بملف موظف' };
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(empId); })[0];
  if (!emp) return { ok: false, error: 'ملف الموظف مش موجود' };
  var month = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM');
  function mine(rows) { return rows.filter(function (r) { return String(r.employeeId) === String(empId); }); }
  return {
    ok: true, user: publicUser_(ctx.user), employee: emp,
    leaves: mine(readAll_('Leaves')),
    attendance: mine(readAll_('Attendance')).filter(function (r) { return String(r.date).indexOf(month) === 0; }),
    payroll: mine(readAll_('Payroll')),
    objectives: mine(readAll_('Objectives')),
    reviews: mine(readAll_('Reviews')).map(function (r) {
      return { id: r.id, period: r.period, cycle: r.cycle, total: r.total, rating: r.rating, status: r.status,
        selfSubmittedAt: r.selfSubmittedAt, selfToken: r.selfToken };
    }),
    requests: mine(readAll_('Requests'))
  };
}

/* ---------- فريق المدير ---------- */
function teamData_(token) {
  var ctx = requireUser_(token, ['manager', 'hr_admin']);
  var emps = readAll_('Employees').filter(function (e) { return String(e.status) === 'active'; });
  var team = ctx.role === 'hr_admin' ? emps : emps.filter(function (e) {
    return String(e.managerId) === String(ctx.user.employeeId) ||
      (ctx.user.scope && String(e.department) === String(ctx.user.scope));
  });
  var ids = team.map(function (e) { return String(e.id); });
  function inTeam(r) { return ids.indexOf(String(r.employeeId)) > -1; }
  return {
    ok: true, user: publicUser_(ctx.user),
    team: team.map(function (e) {
      return { id: e.id, name: e.name, code: e.code, jobTitle: e.jobTitle, department: e.department, status: e.status };
    }),
    pendingLeaves: readAll_('Leaves').filter(function (l) { return inTeam(l) && l.status === 'pending' && (l.managerStatus || 'pending') === 'pending'; }),
    pendingRequests: readAll_('Requests').filter(function (r) { return inTeam(r) && (r.status === 'open' || r.status === 'in_progress'); }),
    reviews: readAll_('Reviews').filter(inTeam)
  };
}

/* قرار إجازة من بوابة المدير أو الموظف نفسه (بالجلسة، مش بالـPIN) */
function decideLeave_(token, id, decision, level) {
  var ctx = requireUser_(token, ['manager', 'hr_admin']);
  var leave = readAll_('Leaves').filter(function (l) { return String(l.id) === String(id); })[0];
  if (!leave) return { ok: false, error: 'طلب الإجازة غير موجود' };
  if (ctx.role !== 'hr_admin') {
    var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(leave.employeeId); })[0];
    var mine = emp && (String(emp.managerId) === String(ctx.user.employeeId) ||
      (ctx.user.scope && String(emp.department) === String(ctx.user.scope)));
    if (!mine) return { ok: false, error: 'الطلب مش ضمن فريقك' };
  }
  var lvl = (ctx.role === 'hr_admin' && level === 'hr') ? 'hr' : 'manager';
  var out = saveLeave_({ id: id, decidedBy: ctx.user.name || (lvl === 'manager' ? 'المدير' : 'HR') }, decision, lvl);
  return { ok: true, leave: out };
}

/* =====================================================================
   كتالوج الخدمات والحالات — أي خدمة = صف في الكتالوج + حالة بخط زمني
   ===================================================================== */
var DEFAULT_SERVICES = [
  { code: 'leave', name: 'طلب إجازة', category: 'الإجازات', approverRole: 'manager', slaHours: 48,
    description: 'طلب إجازة سنوية أو عارضة أو مرضية', fulfillmentSteps: 'موافقة المدير|اعتماد HR|تسجيل في الحضور',
    fields: 'type,fromDate,toDate,reason', audience: 'employee', sortOrder: 1 },
  { code: 'salary_certificate', name: 'شهادة راتب', category: 'الخطابات', approverRole: 'hr_admin', slaHours: 24,
    description: 'خطاب تعريف بالراتب لجهة خارجية', fulfillmentSteps: 'مراجعة HR|إصدار الخطاب|تسليم',
    fields: 'purpose,addressedTo,language', audience: 'employee', sortOrder: 2 },
  { code: 'advance', name: 'سلفة', category: 'المالية', approverRole: 'hr_admin', slaHours: 72,
    description: 'سلفة على الراتب تُخصم على أقساط', fulfillmentSteps: 'موافقة المدير|اعتماد HR|صرف|خصم على أقساط',
    fields: 'amount,installments,reason', audience: 'employee', sortOrder: 3 },
  { code: 'data_change', name: 'تعديل بيانات', category: 'البيانات', approverRole: 'hr_admin', slaHours: 48,
    description: 'تعديل رقم أو عنوان أو بيانات بنكية', fulfillmentSteps: 'مراجعة HR|تحديث الملف',
    fields: 'field,newValue,reason', audience: 'employee', sortOrder: 4 },
  { code: 'complaint', name: 'شكوى', category: 'الشكاوى', approverRole: 'hr_admin', slaHours: 72,
    description: 'شكوى بسرية تامة مع مسار تصعيد', fulfillmentSteps: 'استلام HR|تحقيق|قرار وإغلاق',
    fields: 'subject,details,against', audience: 'employee', sortOrder: 5 },
  { code: 'attendance_fix', name: 'تصحيح حضور', category: 'الحضور', approverRole: 'manager', slaHours: 48,
    description: 'تصحيح تسجيل حضور أو انصراف', fulfillmentSteps: 'موافقة المدير|تعديل السجل',
    fields: 'date,correctStatus,reason', audience: 'employee', sortOrder: 6 }
];

function seedServices_() {
  var rows = readAll_('ServiceCatalog');
  if (rows.length) return rows;
  var now = new Date().toISOString();
  DEFAULT_SERVICES.forEach(function (sv) {
    var rec = merge_({ active: true, createdAt: now }, sv);
    appendRow_('ServiceCatalog', rec);
  });
  return readAll_('ServiceCatalog');
}

function serviceCatalog_(token) {
  var services = seedServices_().filter(function (sv) { return String(sv.active) !== 'false'; });
  var user = null;
  try { user = parseToken_(token); } catch (e) { user = null; }
  var role = user ? user.role : 'employee';
  return {
    ok: true,
    services: services
      .filter(function (sv) { return !sv.audience || sv.audience === 'all' || sv.audience === 'employee' || role !== 'employee'; })
      .sort(function (a, b) { return Number(a.sortOrder || 0) - Number(b.sortOrder || 0); })
      .map(function (sv) {
        return {
          code: sv.code, name: sv.name, category: sv.category, description: sv.description,
          approverRole: sv.approverRole, slaHours: Number(sv.slaHours || 48),
          steps: String(sv.fulfillmentSteps || '').split('|').filter(Boolean),
          fields: String(sv.fields || '').split(',').map(function (f) { return String(f).trim(); }).filter(Boolean)
        };
      })
  };
}

function addCaseEvent_(caseId, actor, action, note, visibility) {
  appendRow_('CaseEvents', {
    id: uid_(), caseId: caseId, at: new Date().toISOString(),
    actorId: actor.id || '', actorName: actor.name || '', action: action,
    note: String(note || '').slice(0, 2000), visibility: visibility || 'all'
  });
}

function createCase_(token, serviceCode, fields) {
  var ctx = requireUser_(token);
  if (!ctx.user.employeeId) return { ok: false, error: 'الحساب مش مربوط بملف موظف' };
  var svc = seedServices_().filter(function (sv) { return sv.code === serviceCode; })[0];
  if (!svc) return { ok: false, error: 'الخدمة غير موجودة' };
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(ctx.user.employeeId); })[0];
  if (!emp) return { ok: false, error: 'ملف الموظف مش موجود' };
  var f = fields || {};
  var subject = String(f.subject || f.purpose || svc.name).slice(0, 200);
  var details = Object.keys(f).map(function (k) { return k + ': ' + f[k]; }).join(' · ').slice(0, 2000);
  var now = new Date();
  var rec = {
    id: uid_(), employeeId: emp.id, employeeName: emp.name, type: svc.code,
    subject: subject, details: details, status: 'open', priority: f.priority || 'normal',
    assignedTo: '', response: '', serviceCode: svc.code, currentStep: svc.approverRole || 'hr_admin',
    slaDue: new Date(now.getTime() + Number(svc.slaHours || 48) * 3600 * 1000).toISOString(),
    closedAt: '', satisfaction: '', visibility: f.visibility || 'all',
    fields: JSON.stringify(f), createdAt: now.toISOString(), updatedAt: now.toISOString()
  };
  appendRow_('Requests', rec);
  addCaseEvent_(rec.id, { id: ctx.user.id, name: ctx.user.name }, 'created', svc.name, 'all');
  return { ok: true, case: rec };
}

function caseList_(token, scope) {
  var ctx = requireUser_(token);
  var all = readAll_('Requests');
  var rows;
  if (scope === 'team' && (ctx.role === 'manager' || ctx.role === 'hr_admin')) {
    var team = readAll_('Employees').filter(function (e) {
      return ctx.role === 'hr_admin' || String(e.managerId) === String(ctx.user.employeeId) ||
        (ctx.user.scope && String(e.department) === String(ctx.user.scope));
    }).map(function (e) { return String(e.id); });
    rows = all.filter(function (r) { return team.indexOf(String(r.employeeId)) > -1; });
  } else if (scope === 'all' && ctx.role === 'hr_admin') {
    rows = all;
  } else {
    if (!ctx.user.employeeId) return { ok: false, error: 'الحساب مش مربوط بملف موظف' };
    rows = all.filter(function (r) { return String(r.employeeId) === String(ctx.user.employeeId); });
  }
  var events = readAll_('CaseEvents');
  rows = rows.slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  return {
    ok: true,
    cases: rows.map(function (r) {
      return merge_(r, {
        timeline: events.filter(function (e) { return String(e.caseId) === String(r.id); })
          .sort(function (a, b) { return String(a.at).localeCompare(String(b.at)); })
      });
    })
  };
}

function caseDecision_(token, id, decision, note) {
  var ctx = requireUser_(token, ['manager', 'hr_admin']);
  var rec = readAll_('Requests').filter(function (r) { return String(r.id) === String(id); })[0];
  if (!rec) return { ok: false, error: 'الطلب غير موجود' };
  if (['approved', 'rejected', 'in_progress', 'done'].indexOf(decision) < 0) return { ok: false, error: 'قرار غير صحيح' };
  if (ctx.role === 'manager') {
    var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(rec.employeeId); })[0];
    var mine = emp && (String(emp.managerId) === String(ctx.user.employeeId) ||
      (ctx.user.scope && String(emp.department) === String(ctx.user.scope)));
    if (!mine) return { ok: false, error: 'الطلب مش ضمن فريقك' };
  }
  if (decision === 'approved') {
    rec.status = 'in_progress';
    rec.currentStep = rec.currentStep === 'manager' ? 'hr_admin' : 'done';
  } else if (decision === 'rejected') {
    rec.status = 'rejected';
    rec.closedAt = new Date().toISOString();
  } else if (decision === 'done') {
    rec.status = 'done';
    rec.closedAt = new Date().toISOString();
  } else {
    rec.status = 'in_progress';
  }
  rec.response = note ? String(note).slice(0, 1000) : rec.response;
  rec.assignedTo = ctx.user.name || '';
  rec.updatedAt = new Date().toISOString();
  updateRow_('Requests', rec);
  addCaseEvent_(rec.id, { id: ctx.user.id, name: ctx.user.name }, decision, note, 'all');
  return { ok: true, case: rec };
}

function caseComment_(token, id, note) {
  var ctx = requireUser_(token);
  var rec = readAll_('Requests').filter(function (r) { return String(r.id) === String(id); })[0];
  if (!rec) return { ok: false, error: 'الطلب غير موجود' };
  if (ctx.role === 'employee' && String(rec.employeeId) !== String(ctx.user.employeeId)) {
    return { ok: false, error: 'الطلب مش بتاعك' };
  }
  if (!note) return { ok: false, error: 'اكتب ملاحظة' };
  addCaseEvent_(rec.id, { id: ctx.user.id, name: ctx.user.name }, 'comment', note, 'all');
  rec.updatedAt = new Date().toISOString();
  updateRow_('Requests', rec);
  return { ok: true };
}

/* =====================================================================
   المستندات — عقد، شهادة، إنذار، سياسة؛ مع تواريخ انتهاء وتنبيه
   ===================================================================== */
var DOC_TYPES = ['contract', 'certificate', 'id', 'policy', 'warning', 'other'];

function saveDocument_(doc) {
  if (!doc.employeeId) throw new Error('الموظف مطلوب');
  if (!doc.title) throw new Error('عنوان المستند مطلوب');
  var rec = merge_({}, doc);
  rec.type = rec.type || 'other';
  if (DOC_TYPES.indexOf(rec.type) < 0) throw new Error('نوع مستند غير صحيح');
  if (rec.id) {
    var cur = findRow_('Documents', rec.id);
    if (!cur) throw new Error('المستند غير موجود');
    rec = merge_(cur, doc);
    updateRow_('Documents', rec);
  } else {
    rec.id = uid_();
    rec.uploadedBy = rec.uploadedBy || 'HR';
    rec.createdAt = new Date().toISOString();
    appendRow_('Documents', rec);
  }
  return rec;
}

function myDocuments_(token) {
  var ctx = requireUser_(token);
  if (!ctx.user.employeeId) return { ok: false, error: 'الحساب مش مربوط بملف موظف' };
  var todayStr = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd');
  var rows = readAll_('Documents').filter(function (d) { return String(d.employeeId) === String(ctx.user.employeeId); });
  return {
    ok: true,
    documents: rows.map(function (d) {
      var exp = String(d.expiresAt || '').slice(0, 10);
      return merge_(d, {
        expired: exp ? exp < todayStr : false,
        expiringSoon: exp ? (exp >= todayStr && exp <= addDays_(todayStr, 60)) : false
      });
    })
  };
}

function addDays_(isoDate, days) {
  var d = new Date(isoDate + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return Utilities.formatDate(d, 'UTC', 'yyyy-MM-dd');
}
