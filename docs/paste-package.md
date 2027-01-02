# حزمة اللصقة — ملف واحد

آخر بناء: 2027-01-02 18:00 · كل البصمات دي محسوبة من الملفات اللي في الريبو دلوقتي.

الملف ده فيه كل حاجة: **الواجهة** (الملفات وبصماتها) + **الباك-إند** كامل جاهز للّصق + **SHA1** + **خطوات النشر**.

---

## 1) الباك-إند (إجباري — من غيره الشاشات الجديدة مش هتشتغل)

- الملف: `apps-script/masar-backend.js`
- **SHA1: `bfe29cdcadf9e0afd4c5678305887f69b7d11e03`**
- عدد الأسطر: **7533**

### الخطوات (5 دقايق)

1. افتح Apps Script بتاع المشروع → الملف اللي فيه الباك-إند (اسمه غالبًا `Code.gs`).
2. امسح كل اللي جواه، وبعدين الصق الكود اللي تحت (من أول `/**` لآخر `}`) — **بدون** علامات ``` .
3. اتأكد إن أول سطر بعد اللصق فيه `MASAR` أو `function doPost` (لو فيه ``` اتشال).
4. `Deploy` → `Manage deployments` → القلم ✏️ على آخر نشر → `Version: New version` → `Deploy`.
   (مهم: `New version` مش `Save` — من غيره الرابط القديم يفضل شغال بالكود القديم.)
5. انسخ رابط الـ`/exec` اللي بيظهر، وتأكد إنه نفس الرابط اللي في `config.js` (`webAppUrl`).
6. افتح `dashboard.html` → دخول → أول طلب لازم ينجح. لو ظهرت رسالة «الباك-إند محتاج تحديث» يبقى اللصق أو النشر مش مكتمل.

### فحص سريع بعد اللصق (5 دقايق)

1. الرواتب: مسير شهر فيه سلفة → الخصم مرة واحدة، وإعادة المسير ما بتضاعفش.
2. سلفة بعد مسير شهرين → «المدفوع» زاد و«المتبقي» نقص.
3. تسوية خروج لموظف عليه سلفة → المخصوم = المتبقي بس.
4. ملف موظف عنده تدريب → التكلفة والساعات بيّنة.
5. ملف الموظف بيفتح وفيه: المستندات + الأرصدة + الحضور + الرواتب (مش فاضي).
6. جدول الموظفين: الفوتر بيقول «صفحة 1 من N · عدد الموظفين» — وده معناه الترقيم من السيرفر شغال.
7. **فحص الأمان:** افتح رابط `/exec` في تاب متخفّي من غير تسجيل دخول → لازم يرفض، ومفيش بيانات.

---

## 2) الواجهة

الواجهة بتتنشر لوحدها على GitHub Pages مع أي push على `main`. ملفات النشر والبصمات:

| الملف | SHA1 (أول 12) | أسطر |
|---|---|---|
| `dashboard.html` | 2e1fd920b103… | 182 |
| `index.html` | 50106504dd08… | 317 |
| `login.html` | 1651782b0079… | 153 |
| `config.js` | 4e9f188ae170… | 15 |
| `assets/arabic-amount.js` | 674fdc1ac58d… | 97 |
| `assets/brand-guide-v1.css` | 32af41ac4e37… | 384 |
| `assets/compliance-refs-v1.js` | 0eb6e8dab5f9… | 41 |
| `assets/count-ar-v1.js` | 11cb35b12ea6… | 79 |
| `assets/dash-alerts-v1.js` | fb4c0e0a2fb5… | 163 |
| `assets/dash-approvals-v1.js` | 72ce813e5274… | 124 |
| `assets/dash-att-import-v1.js` | 734c1dbb720d… | 329 |
| `assets/dash-audit-v1.js` | f91aee506a23… | 263 |
| `assets/dash-compliance-v1.js` | d9aff85fc4f8… | 398 |
| `assets/dash-core-v13.js` | 21ffe101f849… | 2873 |
| `assets/dash-cycles-v2.js` | 6bf9ca99676d… | 322 |
| `assets/dash-docs-v2.js` | aa16bd37c20f… | 244 |
| `assets/dash-enterprise-v1.js` | c1e78a65d26f… | 1549 |
| `assets/dash-file.js` | 8171b1d3ab56… | 464 |
| `assets/dash-forms.js` | 3ac24c2ce264… | 609 |
| `assets/dash-hr-leave.js` | 72ce05555551… | 945 |
| `assets/dash-hr-penalties.js` | 7311242debc6… | 181 |
| `assets/dash-hr-v10.js` | 6681314451f3… | 417 |
| `assets/dash-hr-v9.js` | 448aa93028af… | 3379 |
| `assets/dash-kpi-v1.js` | 9e7c5c45b04b… | 167 |
| `assets/dash-letters-v1.js` | 4f71c765a256… | 195 |
| `assets/dash-modules-v1.js` | 6f0becc6ad58… | 340 |
| `assets/dash-offboarding-v1.js` | 13515b11a947… | 179 |
| `assets/dash-payroll-v2.js` | c3fcdaa5683f… | 708 |
| `assets/dash-permissions-v1.js` | ecd5fd2e9d6d… | 140 |
| `assets/dash-reports-hub-v1.js` | f1ce494fb984… | 173 |
| `assets/dash-settings-v2.js` | 1fbc0d6f8c66… | 690 |
| `assets/dash-setup-v1.js` | 15bc49ab9eb3… | 469 |
| `assets/dash-users-v1.js` | b9d1f783f6ed… | 163 |
| `assets/dash-v3-screens.js` | 3de78ae849e3… | 751 |
| `assets/dash-views.js` | 8081bf555cd5… | 545 |
| `assets/dashboard.css` | b0997078d896… | 443 |
| `assets/demo-portal-v1.js` | c46816f125bc… | 181 |
| `assets/ds-brand-v2.css` | 5889bb608248… | 217 |
| `assets/ds-c-nav-v1.css` | 53859c0cf20a… | 23 |
| `assets/ds-c-portal-v3.css` | 8a5a0f4f84c3… | 238 |
| `assets/ds-c-restore-v2.css` | 9fa681437282… | 81 |
| `assets/ds-c-v1.css` | 9fd416acc11e… | 540 |
| `assets/ds-olive-site-v1.css` | dea787e19b0f… | 112 |
| `assets/ds-olive-v4.css` | 1fae6620d635… | 283 |
| `assets/ds-rebuild-v1.css` | 4815286f14d8… | 259 |
| `assets/ds-v3-site.css` | 05b9ed27d747… | 122 |
| `assets/ds-v3-site.js` | c446475559b6… | 29 |
| `assets/ds-v3.css` | 2d0c29d27fb5… | 396 |
| `assets/emp-file-v1.css` | 83cee96720a4… | 114 |
| `assets/emp-file-v1.js` | 0500b8987570… | 336 |
| `assets/export-v1.js` | 0d7bbc6a43dd… | 75 |
| `assets/fonts.css` | c3726e99f883… | 17 |
| `assets/leave-math.js` | 812a9a8d5012… | 27 |
| `assets/letters-v1.css` | fbd472c8d38a… | 227 |
| `assets/letters-v1.js` | ff3fa11781cd… | 134 |
| `assets/masar-icons-v1.js` | 63692203a5d2… | 85 |
| `assets/masar.css` | 30abf228fed8… | 528 |
| `assets/masar.js` | 2c044b205bc4… | 619 |
| `assets/money-ar-v1.js` | 7e9eda540207… | 31 |
| `assets/portal-nav-v1.js` | 87ef8a61a9d0… | 77 |
| `assets/session-guard-v1.js` | 58fa15b1e27f… | 58 |
| `assets/shell-drawer-v1.js` | 67353ede2751… | 106 |
| `assets/tabstrip-v1.js` | c864d19da180… | 28 |
| `assets/css/masar-motion.css` | 4d50ee159019… | 103 |
| `assets/css/masar-tokens.css` | a1b6a997eba5… | 59 |

للتأكد إن اللايف مطابق للملفات المحلية:

```bash
curl -s https://karim-elmalhy.github.io/masar-recruitment/dashboard.html | shasum
shasum dashboard.html
```

الرقمين لازم يتطابقوا. لو مختلفين، Pages لسه بيبني — استنى دقيقة وجرّب تاني.

---

## 3) كود الباك-إند كامل (الصقه كله في Apps Script)

```javascript
/**
 * مسار — نظام موارد بشرية كامل | Google Apps Script Backend (ملف واحد)
 * =====================================================================
 * ده الملف الوحيد اللي بيتحط في مشروع Apps Script.
 * كل الملفات القديمة — وأي ملف تاني في المشروع، بما فيهم Code.gs الأصلي —
 * لازم تتمسح الأول، لأن Code.gs فيه doGet/doPost بتوعه ولو فضل هيعمل تعارض.
 *
 * v10 فوق v9 (كله إضافي — مفيش حاجة اتشالت أو اتغيّر اسمها):
 *   + جداول: Penalties, Grievances, Trainings, TrainingEnrollments, Custody, OnboardingTasks
 *   + أعمدة: Penalties.appliedMonth / appliedRunId، Payroll.runId
 *   + أكشنز: savePenalty, deletePenalty, saveGrievance, decideGrievance, saveTraining, deleteTraining,
 *            enrollTraining, setEnrollmentStatus, saveCustody, returnCustody, saveOnboardingTask,
 *            onboardingData, mySpace, orgTree
 *   + صلاحيات: requireAction_ فوق الـ PIN — أدوار hr_manager / payroll_officer / recruiter بنطاقات،
 *            والمالك (PIN) بس هو اللي بيوصل لـ audit / settings / users
 *   + أمان: قفل PIN بعد 5 محاولات (15 دقيقة)، حد محاولات دخول، تصريح كشف الراتب، تقليم hrData حسب الدور
 *   + الرواتب: الجزاء المعتمد بيتخصم في المسير مرة واحدة لكل شهر
 *
 * الإعداد (مرة واحدة):
 *   1) Project Settings > Script Properties: أضف ADMIN_PIN = كلمة السر اللي تختارها
 *   2) Deploy > New deployment > Web app
 *        Execute as: Me      |      Who has access: Anyone
 *   3) انسخ رابط /exec وحطه في CONFIG.webAppUrl في الموقع (config.js)
 *
 * المحتويات:
 *   1. الأساس: الشيتات، الاتصال، التوكن، الصلاحيات           (masar-core)
 *   2. الموظفين والإدارات والحضور                            (masar-people)
 *   3. الإجازات والأرصدة والعطلات ومسار الاعتماد              (masar-leave)
 *   4. الرواتب والامتثال والسلف                              (masar-payroll)
 *   5. التقييمات والأهداف                                    (masar-reviews)
 *   6. الطلبات والخدمات                                      (masar-requests)
 *   7. الخطابات والمستندات                                   (masar-letters)
 *   8. دورات التقييم                                         (masar-cycles)
 *   9. التوظيف والمرشحين وطلب العرض التجريبي                  (masar-recruit)
 *  10. سجل التغييرات والإشعارات                              (masar-audit)
 */

/* ==================== masar-core.js ==================== */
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
  Candidates: ['id','jobId','jobTitle','name','phone','email','city','experienceYears','expectedSalary','currentSalary','source','education','graduationYear','militaryStatus','age','noticePeriod','availableStart','customAnswer','cvUrl','cvFileName','stage','contactAttempts','interviewAt','interviewer','scoreTechnical','scoreCommunication','scoreExperience','scoreCulture','evaluationNotes','offerSalary','offerSentAt','offerStatus','reason','notes','createdAt','updatedAt','skills','tags','screeningScore','screeningNotes','talentPool','scoreProblemSolving','scoreMotivation','recommendation','offerApprovalStatus','offerApprovedBy','onboardingStatus','onboardingChecklist','stageChangedAt','quality90','retained90','consentAt','consentVersion'],
  Logs: ['id','candidateId','candidateName','jobId','type','note','createdAt'],
  /* ===== وحدات نظام HR ===== */
  Departments: ['id','name','managerId','parentId','notes','createdAt'],
  Employees: ['id','code','name','phone','email','nationalId','birthDate','gender','address',
    'department','jobTitle','grade','managerId','hireDate','contractType','contractEnd','contractStatus',
    'basicSalary','allowances','insuranceNo','bankAccount','leaveGroupCode',
    'phonePunchAllowed','phonePunchLocationId','phonePunchDeviceId',
    'status','documents','notes','createdAt','updatedAt',
    'shiftId','weeklyOff','workNature','disabilityStatus','probationMonths','endDate','exitReason','photoUrl',
    'religion','maritalStatus','nationality'],
  /* ===== v10: جداول إضافية ===== */
  Penalties: ['id','employeeId','employeeName','type','reason','amount','effectiveDate','status','issuedBy','issuedAt','note','appliedMonth','appliedRunId','createdAt','updatedAt'],
  Grievances: ['id','employeeId','employeeName','subject','details','against','status','decision','decidedBy','decidedAt','createdAt','updatedAt'],
  Trainings: ['id','title','provider','mode','startDate','endDate','cost','hours','capacity','status','skills','description','createdAt','updatedAt'],
  TrainingEnrollments: ['id','trainingId','employeeId','employeeName','status','score','certificateUrl','completedAt','note','createdAt','updatedAt'],
  Custody: ['id','employeeId','employeeName','itemType','itemName','serial','value','handedAt','dueBack','returnedAt','status','note','createdAt','updatedAt'],
  OnboardingTasks: ['id','employeeId','candidateId','employeeName','task','owner','dueDate','done','doneAt','note','createdAt','updatedAt'],
  Attendance: ['id','employeeId','date','status','checkIn','checkOut','minutesLate','overtimeMinutes','note','createdAt','updatedAt'],
  /* بنود المرتب: مصدر واحد للإجمالي والتأمينات وحصة صاحب العمل */
  SalaryItems: ['id','employeeId','name','kind','amount','insurable','active','note','sortOrder','createdAt','updatedAt'],
  Leaves: ['id','employeeId','type','fromDate','toDate','days','reason','status','decidedBy','decidedAt','note','createdAt','deliveryDate',
    'managerStatus','managerBy','managerAt','hrStatus','hrBy','hrAt','history','substitute','substituteName'],
  Settings: ['key','value','label','note','updatedAt'],
  /* ===== المرحلة الثانية ===== */
  Payroll: ['id','month','employeeId','employeeName','basic','allowances','overtime','bonus',
    'absenceDeduction','insurance','tax','otherDeductions','net','status','note','runId','createdAt','updatedAt',
    'gross','insuranceBase','employeeInsurance','employerInsurance','taxBase','martyrsFund',
    'loanDeduction','loanIds','absentDays','unpaidLeaveDays','computedAt','costToCompany','itemsJson',
    /* خصم التأخير كان بيتحسب في الصافي ومش بيتخزن — يعني القسيمة بتقل من غير سطر يفسرها */
    'lateMinutes','lateDeduction','lateBracket','partial','workedDays','paidLeaveDays','periodFrom','periodTo'],
  Loans: ['id','employeeId','employeeName','amount','installments','monthlyDeduction','paidInstallments','appliedMonths',
    'remaining','startMonth','status','note','createdAt','updatedAt'],
  Reviews: ['id','employeeId','employeeName','cycleId','cycle','period','scoreWork','scoreQuality','scoreTeamwork',
    'scoreInitiative','scoreDiscipline','total','rating','strengths','improvements','status','reviewer','createdAt','updatedAt',
    'selfToken','selfScoreWork','selfScoreQuality','selfScoreTeamwork','selfScoreInitiative','selfScoreDiscipline',
    'selfTotal','selfNote','selfSubmittedAt','managerNote','managerSubmittedAt','acknowledgedAt','acknowledgedBy','employeeComment'],
  Objectives: ['id','employeeId','employeeName','title','description','measure','target','weight','progress',
    'dueDate','status','createdAt','updatedAt'],
  Users: ['id','employeeId','name','email','phone','role','scope','authMethod','passHash','salt',
    'active','lastLoginAt','createdAt','updatedAt','grants'],
  ServiceCatalog: ['code','name','category','description','approverRole','slaHours','fulfillmentSteps',
    'fields','audience','active','sortOrder'],
  CaseEvents: ['id','caseId','at','actorId','actorName','action','note','visibility'],
  Documents: ['id','employeeId','type','title','number','issuedAt','expiresAt','fileUrl','fileName','mimeType','size','note','uploadedBy','createdAt'],
  /* ===== المرحلة العاشرة: ورديات، أذونات، مأموريات ===== */
  Shifts: ['id','name','startTime','endTime','graceMinutes','breakStart','breakEnd','breakMinutes','workDays','active','note','patternHours','createdAt','updatedAt'],
  Permissions: ['id','employeeId','employeeName','date','type','fromTime','toTime','minutes','reason','status','decidedBy','decidedAt','note','createdAt','updatedAt'],
  Missions: ['id','employeeId','employeeName','scope','destination','purpose','fromDate','toDate','days','status','decidedBy','decidedAt','note','createdAt','updatedAt'],
  Requests: ['id','employeeId','employeeName','type','subject','details','status','priority',
    'assignedTo','response','createdAt','updatedAt',
    'serviceCode','currentStep','slaDue','closedAt','satisfaction','visibility','fields'],
  /* ===== المرحلة الرابعة: سياسات الإجازات ===== */
  LeaveTypes: ['id','code','name','paid','daysPerYear','accrual','carryoverMax','carryoverExpiryMonths','requiresDoc','minServiceMonths',
    'noticeDays','maxTimes','oncePerService','countMode','gender','minDaysPerRequest','maxDaysPerRequest','maxRequestsPerMonth',
    'deductFrom','postDeliveryMinDays',
    'allowNegative','active','sortOrder','note','createdAt','updatedAt'],
  /* مجموعات الإجازات: كل موظف بيشوف أنواع مجموعته بس */
  LeaveGroups: ['id','code','name','typeCodes','note','active','createdAt','updatedAt'],
  /* مواقع البصمة من الموبايل: نقطة ونطاق، والموظف مربوط بموقع وجهاز */
  PunchLocations: ['id','name','lat','lng','radiusMeters','active','note','createdAt','updatedAt'],
  /* شرائح التأخير: من دقيقة، لدقيقة، معادلة الخصم (فاضية = بدون خصم) */
  LateBrackets: ['id','fromMinute','toMinute','formula','note','active','sortOrder','createdAt','updatedAt'],
  /* حركات الرصيد: كل زيادة أو نقص بيتسجل هنا، والرصيد = مجموع الحركات */
  LeaveMovements: ['id','employeeId','employeeName','year','typeCode','kind','days','effectiveDate','note','refId','createdBy','createdAt'],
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
    'status','note','openedAt','closedAt','createdAt'],
  /* ===== v11: الحسابات والقيد المحاسبي، منشئ التقارير، سجل الشاشات، أجهزة البصمة ===== */
  Accounts: ['id','code','name','type','parentCode','active','note','createdAt','updatedAt'],
  PostingMap: ['id','key','label','debitAccount','creditAccount','active','note','updatedAt'],
  ReportDefs: ['id','name','datasetId','columns','filters','sort','note','createdAt','updatedAt'],
  Devices: ['id','name','serial','branch','locationId','status','lastSyncAt','note','createdAt','updatedAt'],
  DeviceSyncLog: ['id','deviceId','at','by','count','note'],
  ScreenLog: ['id','at','userId','userName','role','view','title'],
  /* ===== v12: المهام والمهارات ===== */
  Skills: ['id','code','name','category','description','active','createdAt','updatedAt'],
  SkillScales: ['id','level','label','description','updatedAt'],
  EmployeeSkills: ['id','employeeId','skillId','level','note','updatedAt'],
  JobSkills: ['id','jobTitle','skillId','requiredLevel','note','updatedAt'],
  Tasks: ['id','title','description','assigneeId','dueDate','status','priority','createdAt','updatedAt'],
  /* ===== v13: نماذج التقييم والعلاوات ===== */
  EvalTemplates: ['id','name','criteria','active','createdAt','updatedAt'],
  Rewards: ['id','employeeId','employeeName','type','amount','reason','status','reviewId','createdAt','updatedAt'],
  /* ===== v14: محرك التنبيهات ===== */
  AlertRules: ['id','key','label','enabled','recipients','schedule','daysBefore','email','push','updatedAt'],
  AlertLog: ['id','at','ruleKey','recipient','channel','status','note','by'],
  AlertSchedules: ['id','name','type','time','offsetMinutes','active','note','createdAt','updatedAt'],
  /* ===== v15 ===== */
  Roster: ['id','employeeId','date','shiftId','note','updatedAt'],
  Transactions: ['id','employeeId','employeeName','type','date','month','qty','amount','note','status','createdAt','updatedAt'],
  Currencies: ['id','code','name','symbol','rate','isBase','active','createdAt','updatedAt'],
  Dimensions: ['id','name','type','values','active','createdAt','updatedAt']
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

/* أرشفة/استرجاع موظف: بيغيّر الحالة بس، السطر بيفضل في الشيت */
function archiveEmployee_(id, status) {
  if (!id) throw new Error('الموظف مطلوب');
  var rec = findRow_('Employees', id);
  if (!rec) throw new Error('الموظف مش موجود');
  rec.status = status === 'active' ? 'active' : 'ended';
  rec.archivedAt = status === 'active' ? '' : new Date().toISOString();
  updateRow_('Employees', rec);
  cacheClear_();
  return rec;
}

/* إجراءات قراءة بحتة: من غير قفل — القفل للكتابة بس */
var READ_ACTIONS_ = {
  publicJobs: 1, adminData: 1, hrData: 1, listPage: 1, driveImportList: 1, meData: 1, teamData: 1,
  serviceCatalog: 1, caseList: 1, employeeDocuments: 1, settlement: 1, listUsers: 1,
  publicReview: 1, payslip: 1, salaryItems: 1, onboardingData: 1, myAttendance: 1,
  myProfile: 1, mySpace: 1, orgTree: 1, auditList: 1, auditTrail: 1, auditSummary: 1, auditSettings: 1,
  myNotifications: 1, listNotifications: 1, leavePolicy: 1, leaveGroups: 1, lateBrackets: 1,
  punchLocations: 1, leaveMovements: 1, balanceStatement: 1, myLeave: 1, lettersData: 1,
  expiryAlerts: 1, companyInfo: 1, cyclesData: 1, accountsData: 1,
  payrollJournal: 1, insuranceFile: 1, payrollCheck: 1, reportBuilderData: 1, runReport: 1,
  screenLogList: 1, devicesData: 1, skillsData: 1, perfData: 1, alertsData: 1
};

/* كاش قصير للقراءات الساخنة — بيتفضّى بعد أي كتابة ناجحة */
var EXT_CACHE_KEYS_ = ['pubjobs'];
function extCacheGet_(key, secs, fn) {
  try {
    var c = CacheService.getScriptCache();
    var hit = c.get(key);
    if (hit) return JSON.parse(hit);
    var val = fn();
    try { c.put(key, JSON.stringify(val), secs); } catch (e2) {}
    return val;
  } catch (e) { return fn(); }
}
function extCachePurge_() {
  try {
    var c = CacheService.getScriptCache();
    if (c.remove) c.remove(EXT_CACHE_KEYS_);
    else EXT_CACHE_KEYS_.forEach(function (k) { c.put(k, '', 1); });
  } catch (e) {}
}

/* ===== بيانات تجريبية: كل سجل عليها testData=true وtestBatch ===== */
var TEST_TABLES_ = ['Employees', 'Departments', 'Shifts', 'Attendance', 'Leaves', 'Requests', 'Loans', 'Payroll', 'Jobs', 'Candidates'];
TEST_TABLES_.forEach(function (t) { if (SHEETS[t] && SHEETS[t].indexOf('testData') < 0) SHEETS[t] = SHEETS[t].concat(['testData', 'testBatch']); });
function seedTestData_(body) {
  var batch = 'test_' + uid_();
  var now = new Date().toISOString();
  function tag(o) { o.testData = true; o.testBatch = batch; return o; }
  var made = {};
  var depts = ['إدارة تجريبية أ', 'إدارة تجريبية ب'];
  depts.forEach(function (nm) { appendRow_('Departments', tag({ id: uid_(), name: nm, createdAt: now })); made.Departments = (made.Departments || 0) + 1; });
  var shiftId = uid_();
  appendRow_('Shifts', tag({ id: shiftId, name: 'وردية تجريبية صباحية', startTime: '08:00', endTime: '16:00', graceMinutes: 10, breakStart: '12:00', breakEnd: '12:30', breakMinutes: 30, workDays: '0,1,2,3,4', patternHours: 8, active: 'true', createdAt: now })); made.Shifts = 1;
  var emps = [];
  for (var i = 1; i <= 8; i++) {
    var id = uid_();
    emps.push(id);
    appendRow_('Employees', tag({ id: id, code: 'TEST-' + i, name: 'موظف تجريبي ' + i, status: 'active', department: depts[i % 2], jobTitle: 'وظيفة تجريبية', grade: 'G1', basicSalary: 6000 + i * 250, allowances: 500, hireDate: '2024-0' + ((i % 9) + 1) + '-01', contractEnd: '2028-01-01', phone: '0100000000' + i, email: 'test' + i + '@example.invalid', shiftId: shiftId, createdAt: now }));
    made.Employees = (made.Employees || 0) + 1;
  }
  var m = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM');
  emps.forEach(function (eid, k) {
    for (var d = 1; d <= 4; d++) {
      appendRow_('Attendance', tag({ id: uid_(), employeeId: eid, date: m + '-0' + d, status: d === 4 && k % 2 ? 'late' : 'present', checkIn: '09:00', checkOut: '17:00', minutesLate: d === 4 && k % 2 ? 10 : 0, createdAt: now }));
      made.Attendance = (made.Attendance || 0) + 1;
    }
    appendRow_('Leaves', tag({ id: uid_(), employeeId: eid, type: 'annual', fromDate: m + '-10', toDate: m + '-11', days: 2, status: k % 2 ? 'approved' : 'pending', createdAt: now }));
    made.Leaves = (made.Leaves || 0) + 1;
    appendRow_('Requests', tag({ id: uid_(), employeeId: eid, type: 'letter', subject: 'طلب تجريبي', status: k % 3 ? 'open' : 'closed', createdAt: now }));
    made.Requests = (made.Requests || 0) + 1;
    if (k < 3) { appendRow_('Loans', tag({ id: uid_(), employeeId: eid, amount: 6000, monthlyDeduction: 500, remaining: 3000, status: 'active', createdAt: now })); made.Loans = (made.Loans || 0) + 1; }
    appendRow_('Payroll', tag({ id: uid_(), month: m, employeeId: eid, employeeName: 'موظف تجريبي ' + (k + 1), basic: 6000 + (k + 1) * 250, allowances: 500, gross: 6500 + (k + 1) * 250, employeeInsurance: 0, tax: 0, martyrsFund: 0, net: 6500 + (k + 1) * 250, status: 'draft', createdAt: now }));
    made.Payroll = (made.Payroll || 0) + 1;
  });
  for (var j = 1; j <= 3; j++) {
    appendRow_('Jobs', tag({ id: uid_(), title: 'وظيفة تجريبية ' + j, department: depts[0], status: 'open', createdAt: now })); made.Jobs = (made.Jobs || 0) + 1;
    appendRow_('Candidates', tag({ id: uid_(), name: 'مرشح تجريبي ' + j, stage: ['new', 'interview', 'offer'][j - 1], createdAt: now })); made.Candidates = (made.Candidates || 0) + 1;
  }
  cacheClear_();
  return { ok: true, batch: batch, made: made, total: Object.keys(made).reduce(function (a, k) { return a + made[k]; }, 0) };
}
function purgeTestData_() {
  var removed = {};
  TEST_TABLES_.forEach(function (t) {
    var rows = readAll_(t);
    var n = 0;
    rows.forEach(function (r) {
      if (String(r.testData) !== 'true' && r.testData !== true) return;
      if (deleteRow_(t, r.id)) n++;
    });
    if (n) removed[t] = n;
  });
  cacheClear_();
  return { ok: true, removed: removed, total: Object.keys(removed).reduce(function (a, k) { return a + removed[k]; }, 0) };
}

function doPost(e) {
  cacheClear_();
  var body = {};
  var action = '';
  var isRead = false;
  var lock = null;
  var locked = false;
  try {
    var rawBody = (e && e.postData && e.postData.contents) || '{}';
    try {
      body = JSON.parse(rawBody);
    } catch (parseErr) {
      throw new Error('صيغة الطلب غير صحيحة. أرسل JSON صالحًا.');
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new Error('محتوى الطلب يجب أن يكون كائن JSON صالحًا.');
    }
    action = String(body.action || '');
    isRead = !!READ_ACTIONS_[action];
    lock = isRead ? null : LockService.getScriptLock();
    if (lock) { lock.waitLock(30000); locked = true; }
    if (typeof setAuditActor_ === 'function') setAuditActor_(actorFromBody_(body));
    switch (body.action) {
      case 'bootstrap': {
        /* طلب واحد لأول رسم للوحة: بيانات الإدارة + HR + سياسة الإجازات */
        var bctx = requireAction_(body, 'hrData');
        var badm = body.withAdmin ? { ok: true, schemaVersion: 3, jobs: readAll_('Jobs'), candidates: readAll_('Candidates'), logs: readAll_('Logs') } : null;
        var bhr = hrData_(bctx, body.parts || ['employees', 'departments', 'settings', 'attendance', 'leaves', 'payroll', 'leaveTypes', 'leaveGroups']);
        var blp = leavePolicy_(body.year || '');
        return json_({ ok: true, admin: badm, hr: bhr, leavePolicy: blp });
      }
      case 'uploadPhoto': {
        requireAction_(body, 'uploadPhoto');
        var pemp = findEmp_(body.employeeId || '');
        if (!pemp) throw new Error('الموظف مش موجود');
        var pdata = String(body.dataUrl || '');
        var pm = pdata.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/);
        if (!pm) return json_({ ok: false, error: 'الملف مش صورة صالحة (PNG أو JPG).' });
        var pbytes = Utilities.base64Decode(pm[2]);
        if (pbytes.length > 2 * 1024 * 1024) return json_({ ok: false, error: 'حجم الصورة أكبر من 2 ميجا.' });
        var pext = (pm[1].split('/')[1] || 'png').replace('jpeg', 'jpg');
        var pfile = DriveApp.createFile(Utilities.newBlob(pbytes, pm[1], 'emp-' + pemp.code + '.' + pext));
        try { pfile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
        var purl = 'https://drive.google.com/uc?export=view&id=' + pfile.getId();
        saveEmployee_({ id: pemp.id, name: pemp.name, code: pemp.code, photoUrl: purl });
        return json_({ ok: true, url: purl });
      }
      case 'seedTestData':   requireAction_(body, 'seedTestData'); return json_(seedTestData_(body));
      case 'purgeTestData':  requireAction_(body, 'purgeTestData'); return json_(purgeTestData_());
      case 'publicJobs':    return json_({ ok: true, jobs: readAll_('Jobs').filter(function (j) { return j.status === 'open' && (!j.approvalStatus || j.approvalStatus === 'approved'); }).map(publicJob_) });
      case 'apply':         return json_(apply_(body.candidate || {}, body.cvFile || null));
      case 'adminData':     requireAction_(body, 'adminData'); return json_({ ok: true, schemaVersion: 3, jobs: readAll_('Jobs'), candidates: readAll_('Candidates'), logs: readAll_('Logs') });
      case 'saveJob':       requireAction_(body, 'saveJob'); return json_({ ok: true, job: saveJob_(body.job || {}) });
      case 'deleteJob':     requireAction_(body, 'deleteJob'); if (!deleteRow_('Jobs', body.id)) throw new Error('الوظيفة غير موجودة'); return json_({ ok: true });
      case 'saveCandidate': requireAction_(body, 'saveCandidate'); return json_({ ok: true, candidate: saveCandidate_(body.candidate || {}, body.logNote || '', body.expectedUpdatedAt || '') });
      case 'deleteCandidate': requireAction_(body, 'deleteCandidate'); if (!deleteRow_('Candidates', body.id)) throw new Error('المرشح غير موجود'); return json_({ ok: true });
      /* ===== نظام HR ===== */
      case 'hrData':          return json_(hrData_(requireAction_(body, 'hrData'), body.parts || null));
      case 'listPage':        return json_(listPage_(requireAction_(body, 'listPage'), body));
      case 'driveImportList': {
        requireAction_(body, 'driveImportList');
        var fit = DriveApp.getFiles();
        var flist = [], guard = 0;
        while (fit.hasNext() && guard < 500 && flist.length < 50) {
          guard++;
          var f = fit.next();
          var nm = String(f.getName() || '');
          var mt = String(f.getMimeType() || '');
          if (/\.(xlsx|xls|csv)$/i.test(nm) || mt === 'text/csv' || mt === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
            flist.push({ id: f.getId(), name: nm, mime: mt, size: f.getSize(), modified: f.getLastUpdated().toISOString() });
          }
        }
        return json_({ ok: true, files: flist });
      }
      case 'driveImportFile': {
        requireAction_(body, 'driveImportFile');
        var df = DriveApp.getFileById(String(body.fileId || ''));
        var blob = df.getBlob();
        if (blob.getBytes().length > 5 * 1024 * 1024) throw new Error('الملف أكبر من 5 ميجا');
        return json_({ ok: true, name: df.getName(), mime: blob.getContentType(), base64: Utilities.base64Encode(blob.getBytes()) });
      }
      case 'saveEmployee': {
        requireAction_(body, 'saveEmployee');
        var seRes = saveEmployee_(body.employee || {});
        return json_({ ok: true, employee: seRes.employee, warnings: seRes.warnings || [] });
      }
      /* حذف ناعم: بنأرشف بدل ما نمسح السطر — البيانات تفضل والرجوع ممكن */
      case 'deleteEmployee':  requireAction_(body, 'deleteEmployee'); return json_({ ok: true, employee: archiveEmployee_(body.id, 'archived') });
      case 'archiveEmployee': requireAction_(body, 'archiveEmployee'); return json_({ ok: true, employee: archiveEmployee_(body.id, 'archived') });
      case 'restoreEmployee': requireAction_(body, 'restoreEmployee'); return json_({ ok: true, employee: archiveEmployee_(body.id, 'active') });
      case 'saveDepartment':  requireAction_(body, 'saveDepartment'); return json_({ ok: true, department: saveDepartment_(body.department || {}) });
      case 'deleteDepartment':requireAction_(body, 'deleteDepartment'); if (!deleteRow_('Departments', body.id)) throw new Error('الإدارة غير موجودة'); return json_({ ok: true });
      case 'saveAttendance':  requireAction_(body, 'saveAttendance'); return json_({ ok: true, record: saveAttendance_(body.record || {}) });
      case 'importAttendance': requireAction_(body, 'importAttendance'); return json_(importAttendance_(body.rows || [], body.source || 'import'));
      case 'saveLeave':       requireAction_(body, 'saveLeave'); return json_({ ok: true, leave: saveLeave_(body.leave || {}, body.decision || '', body.level || 'hr') });
      case 'login':           return json_(login_(body.identity || '', body.password || ''));
      case 'meData':          return json_(meData_(body.token || ''));
      case 'teamData':        return json_(teamData_(body.token || ''));
      case 'saveUser':        requireAction_(body, 'saveUser'); return json_({ ok: true, user: saveUser_(body.user || {}) });
      case 'decideLeave':     return json_(decideLeave_(body.token || '', body.id || '', body.decision || '', body.level || 'manager'));
      case 'serviceCatalog':  requireSession_(body); return json_(serviceCatalog_(body.token || ''));
      case 'createCase':      return json_(createCase_(body.token || '', body.serviceCode || '', body.fields || {}));
      case 'caseList':        return json_(caseList_(body.token || '', body.scope || 'mine'));
      case 'caseDecision':    return json_(caseDecision_(body.token || '', body.id || '', body.decision || '', body.note || ''));
      case 'caseComment':     return json_(caseComment_(body.token || '', body.id || '', body.note || ''));
      case 'saveDocument':    requireAction_(body, 'saveDocument'); return json_({ ok: true, document: saveDocument_(body.document || {}) });
      case 'deleteDocument':  requireAction_(body, 'deleteDocument'); if (!deleteRow_('Documents', body.id)) throw new Error('المستند غير موجود'); return json_({ ok: true });
      case 'myDocuments':     return json_(myDocuments_(body.token || ''));
      case 'employeeDocuments': requireAction_(body, 'employeeDocuments'); return json_(documentsFor_(body.employeeId || ''));
      /* تسوية نهاية الخدمة: كل الأرقام بتتحسب هنا، والشاشة بتعرضها زي ما هي */
      case 'settlement':      requireAction_(body, 'settlement'); return json_(settlementFor_(body.employeeId || '', body.endDate || ''));
      case 'saveShift':       requireAction_(body, 'saveShift'); return json_({ ok: true, shift: saveShift_(body.shift || {}) });
      case 'deleteShift':     requireAction_(body, 'deleteShift'); if (!deleteRow_('Shifts', body.id)) throw new Error('الوردية غير موجودة'); return json_({ ok: true });
      case 'savePermission':  requireAction_(body, 'savePermission'); return json_({ ok: true, permission: savePermission_(body.permission || {}) });
      case 'decidePermission':requireAction_(body, 'decidePermission'); return json_(decidePermission_(body.id, body.decision, body.note || '', body.by || 'HR'));
      case 'saveMission':     requireAction_(body, 'saveMission'); return json_({ ok: true, mission: saveMission_(body.mission || {}) });
      case 'decideMission':   requireAction_(body, 'decideMission'); return json_(decideMission_(body.id, body.decision, body.note || '', body.by || 'HR'));
      case 'listUsers':       requireAction_(body, 'listUsers'); return json_({ ok: true, users: readAll_('Users').map(publicUser_) });
      case 'publicReview':    return json_(publicReview_(body.token || ''));
      case 'submitSelfReview':return json_(submitSelfReview_(body.token || '', body.scores || {}, body.note || ''));
      case 'saveObjective':   requireAction_(body, 'saveObjective'); return json_({ ok: true, objective: saveObjective_(body.objective || {}) });
      case 'deleteObjective': requireAction_(body, 'deleteObjective'); if (!deleteRow_('Objectives', body.id)) throw new Error('الهدف غير موجود'); return json_({ ok: true });
      case 'deleteLeave':     requireAction_(body, 'deleteLeave');
        if (!deleteRow_('Leaves', body.id)) throw new Error('طلب الإجازة غير موجود');
        readAll_('LeaveMovements').filter(function (m) { return String(m.refId) === String(body.id); })
          .forEach(function (m) { deleteRow_('LeaveMovements', m.id); });
        cacheClear_(); return json_({ ok: true });
      case 'savePayroll':     requireAction_(body, 'savePayroll'); return json_({ ok: true, line: savePayroll_(body.line || {}) });
      case 'deletePayroll':   requireAction_(body, 'deletePayroll'); if (!deleteRow_('Payroll', body.id)) throw new Error('سطر الراتب غير موجود'); return json_({ ok: true });
      case 'deletePayrollRun': {
        requireAction_(body, 'deletePayrollRun');
        var dpr = readAll_('Payroll').filter(function (r) { return String(r.month) === String(body.month || ''); });
        if (!dpr.length) throw new Error('مفيش مسير للشهر ده');
        if (dpr.some(function (r) { return r.status === 'approved' || r.status === 'paid'; })) throw new Error('المسير معتمد أو مصروف — مش ممكن يتحذف');
        dpr.forEach(function (r) { deleteRow_('Payroll', r.id); });
        cacheClear_();
        return json_({ ok: true, deleted: dpr.length });
      }
      case 'approvePayroll':  requireAction_(body, 'approvePayroll'); return json_({ ok: true, month: approvePayroll_(body.month || '', body.status || 'approved') });
      /* ===== المرحلة الخامسة: امتثال الرواتب ===== */
      case 'payrollSettings': requireAction_(body, 'payrollSettings'); seedPayrollSettings_(); return json_({ ok: true, settings: settingRows_().filter(function (r) { return String(r.key).indexOf('payroll.') === 0; }), runs: payrollRuns_() });
      case 'runPayroll':      requireAction_(body, 'runPayroll'); return json_(runPayroll_(body.month || ''));
      case 'payslip': {
        /* كان مفتوح لأي حد: لازم جلسة + الكشف بتاعه هو أو بتاع فريقه */
        var pctx = requireUser_(body.token || '');
        var pemp = readAll_('Employees').filter(function (e) { return String(e.id) === String(body.employeeId || ''); })[0];
        if (!pemp) throw new Error('الموظف غير موجود');
        if (!payslipAllowed_(pctx, pemp)) throw new Error('مالكش صلاحية تشوف كشف الراتب ده');
        var pline = readAll_('Payroll').filter(function (r) { return String(r.employeeId) === String(body.employeeId || '') && String(r.month) === String(body.month || ''); })[0];
        if (pline && !payslipVisible_(pctx, pline)) throw new Error('القسيمة لسه مسودة — مش متاحة قبل الاعتماد');
        return json_(payslipFor_(body.month || '', body.employeeId || ''));
      }
      case 'bankFile':        requireAction_(body, 'bankFile'); return json_(bankFileFor_(body.month || ''));
      /* ===== بنود المرتب ===== */
      case 'salaryItems': {
        /* بنود مرتبات موظف واحد: لازم صلاحية، والموظف العادي بيشوف بنود نفسه بس */
        var ctxSal = requireAction_(body, 'salaryItems');
        var wantEmp = String(body.employeeId || '');
        var isAdmin = !!(ctxSal && ctxSal.owner) || String((ctxSal && ctxSal.role) || '') === 'hr_admin' || String((ctxSal && ctxSal.role) || '') === 'payroll_officer';
        if (!isAdmin) {
          var ownEmp = String((ctxSal && ctxSal.user && ctxSal.user.employeeId) || '');
          if (!ownEmp) throw new Error('مالكش صلاحية تشوف بنود المرتبات');
          if (wantEmp && wantEmp !== ownEmp) throw new Error('مالكش صلاحية تشوف بنود موظف تاني');
          wantEmp = ownEmp;
        }
        return json_(salaryItemsPayload_(wantEmp));
      }
      case 'saveSalaryItem':  requireAction_(body, 'saveSalaryItem'); return json_({ ok: true, item: saveSalaryItem_(body.item || {}) });
      case 'deleteSalaryItem': requireAction_(body, 'deleteSalaryItem'); return json_(deleteSalaryItem_(body.id || ''));
      case 'seedSalaryItems': requireAction_(body, 'seedSalaryItems'); return json_(seedSalaryItems_());
      case 'saveLoan':        requireAction_(body, 'saveLoan'); return json_({ ok: true, loan: saveLoan_(body.loan || {}) });
      case 'deleteLoan':      requireAction_(body, 'deleteLoan'); if (!deleteRow_('Loans', body.id)) throw new Error('السلفة غير موجودة'); cacheClear_(); return json_({ ok: true });
      case 'saveReview':      requireAction_(body, 'saveReview'); return json_({ ok: true, review: saveReview_(body.review || {}) });
      case 'deleteReview':    requireAction_(body, 'deleteReview'); if (!deleteRow_('Reviews', body.id)) throw new Error('التقييم غير موجود'); return json_({ ok: true });
      /* ===== v10: الجزاءات ===== */
      case 'savePenalty':     return json_({ ok: true, penalty: savePenalty_(requireAction_(body, 'savePenalty'), body.penalty || {}) });
      case 'deletePenalty':   requireAction_(body, 'deletePenalty'); if (!deleteRow_('Penalties', body.id)) throw new Error('الجزاء غير موجود'); return json_({ ok: true });
      /* ===== v10: التظلمات — الموظف بقدّم لنفسه، وHR بيقرر ===== */
      case 'saveGrievance':   return json_(saveGrievance_(body));
      case 'decideGrievance': return json_(decideGrievance_(requireAction_(body, 'decideGrievance'), body.id || '', body.decision || '', body.note || ''));
      /* ===== v10: التدريب والعهد والتأهيل ===== */
      case 'saveTraining':    return json_(saveTraining_(requireAction_(body, 'saveTraining'), body.training || {}));
      case 'deleteTraining':  requireAction_(body, 'deleteTraining'); if (!deleteRow_('Trainings', body.id)) throw new Error('البرنامج مش موجود'); return json_({ ok: true });
      case 'enrollTraining':  return json_(enrollTraining_(requireAction_(body, 'enrollTraining'), body.enrollment || {}));
      case 'setEnrollmentStatus': return json_(setEnrollmentStatus_(requireAction_(body, 'setEnrollmentStatus'), body.id || '', body.status || '', body.score, body.certificateUrl || ''));
      case 'saveCustody':     return json_(saveCustody_(requireAction_(body, 'saveCustody'), body.custody || {}));
      case 'returnCustody':   return json_(returnCustody_(requireAction_(body, 'returnCustody'), body.id || '', body.note || ''));
      case 'saveOnboardingTask': return json_(saveOnboardingTask_(requireAction_(body, 'saveOnboardingTask'), body.task || {}));
      case 'onboardingData':  return json_(onboardingData_(requireAction_(body, 'onboardingData')));
      /* ===== v10: الخدمة الذاتية والشجرة التنظيمية ===== */
      case 'myAttendance':   return json_(myAttendance_(body.token || '', body.month || ''));
      case 'myProfile':      return json_(myProfile_(body.token || ''));
      case 'requestDataChange': return json_(requestDataChange_(body.token || '', body.fields || {}, body.note || ''));
      case 'mySpace':         return json_(mySpace_(body.token || ''));
      case 'orgTree':         return json_(orgTree_(body));
      case 'saveRequest':     requireAction_(body, 'saveRequest'); return json_({ ok: true, request: saveRequest_(body.request || {}, body.decision || '') });
      case 'deleteRequest':   requireAction_(body, 'deleteRequest'); if (!deleteRow_('Requests', body.id)) throw new Error('الطلب غير موجود'); return json_({ ok: true });
      /* ===== المرحلة التاسعة: سجل التغييرات والإشعارات ===== */
      case 'auditList':       requireAction_(body, 'auditList'); return json_(auditList_(body.params || {}));
      case 'auditTrail':      requireAction_(body, 'auditTrail'); return json_(auditTrail_(body.entity || '', body.entityId || ''));
      case 'auditSummary':    requireAction_(body, 'auditSummary'); return json_(auditSummary_(body.limit || 20));
      case 'auditPurge':      requireAction_(body, 'auditPurge'); return json_(auditPurge_());
      case 'auditSettings':   requireAction_(body, 'auditSettings'); return json_({ ok: true, settings: seedAuditSettings_() });
      case 'myNotifications': return json_(myNotifications_(body.token || '', body.params || {}));
      case 'readNotification':return json_(markNotificationRead_(body.token || '', body.id || ''));
      case 'readAllNotifications': return json_(markAllNotificationsRead_(body.token || ''));
      case 'listNotifications': requireAction_(body, 'listNotifications'); return json_(listNotifications_(body.params || {}));
      case 'sendNotification': requireAction_(body, 'sendNotification'); return json_({ ok: true, notification: notify_(body.notification || {}) });
      case 'runExpiryNotices': requireAction_(body, 'runExpiryNotices'); return json_(notifyExpiring_());
      /* ===== المرحلة الرابعة: سياسات الإجازات والأرصدة والعطلات ===== */
      case 'leavePolicy':     requireAction_(body, 'leavePolicy'); return json_(leavePolicy_(body.year || ''));
      case 'saveLeaveType':   requireAction_(body, 'saveLeaveType'); return json_({ ok: true, type: saveLeaveType_(body.type || {}) });
      case 'deleteLeaveType': requireAction_(body, 'deleteLeaveType'); if (!deleteRow_('LeaveTypes', body.id)) throw new Error('النوع غير موجود'); cacheClear_(); return json_({ ok: true });
      case 'leaveGroups':     requireSession_(body); return json_(leaveGroupsData_());
      case 'assignLeaveGroup': requireAction_(body, 'assignLeaveGroup'); return json_(assignLeaveGroup_(body.employeeIds || [], body.groupCode || '', body.changeDate || ''));
      case 'lateBrackets':    requireSession_(body); return json_({ ok: true, brackets: lateBracketRows_(), period: payrollPeriod_(body.month || '') });
      case 'punchLocations':  requireSession_(body); return json_({ ok: true, locations: punchLocationRows_(), defaultRadius: PUNCH_DEFAULT_RADIUS });
      case 'savePunchLocation': return json_({ ok: true, location: savePunchLocation_(requireAction_(body, 'savePunchLocation'), body.location || {}) });
      case 'deletePunchLocation': requireAction_(body, 'deletePunchLocation'); return json_(deletePunchLocation_(body.id || ''));
      case 'saveLateBracket': return json_({ ok: true, bracket: saveLateBracket_(requireAction_(body, 'saveLateBracket'), body.bracket || {}) });
      case 'deleteLateBracket': requireAction_(body, 'deleteLateBracket'); return json_(deleteLateBracket_(body.id || ''));
      case 'leaveMovements':  requireAction_(body, 'leaveMovements'); return json_({ ok: true, movements: readAll_('LeaveMovements'), kinds: LEAVE_MOVE_KINDS });
      case 'saveLeaveMovement': return json_({ ok: true, movement: saveLeaveMovement_(requireAction_(body, 'saveLeaveMovement'), body.movement || {}) });
      case 'deleteLeaveMovement': requireAction_(body, 'deleteLeaveMovement'); return json_(deleteLeaveMovement_(body.id || ''));
      case 'balanceStatement': requireAction_(body, 'balanceStatement'); return json_(balanceStatement_(body.employeeId || '', body.year || '', body.typeCode || 'annual'));
      case 'seedLeaveMovements': requireAction_(body, 'seedLeaveMovements'); return json_(seedLeaveMovements_(body.year || ''));
      case 'runMonthlyAccrual': requireAction_(body, 'runMonthlyAccrual'); return json_(runMonthlyAccrual_(body.month || ''));
      case 'saveLeaveGroup':  return json_({ ok: true, group: saveLeaveGroup_(requireAction_(body, 'saveLeaveGroup'), body.group || {}) });
      case 'deleteLeaveGroup': requireAction_(body, 'deleteLeaveGroup'); return json_(deleteLeaveGroup_(body.id || ''));
      case 'saveHoliday':     requireAction_(body, 'saveHoliday'); return json_({ ok: true, holiday: saveHoliday_(body.holiday || {}) });
      case 'deleteHoliday':   requireAction_(body, 'deleteHoliday'); if (!deleteRow_('Holidays', body.id)) throw new Error('العطلة غير موجودة'); cacheClear_(); return json_({ ok: true });
      case 'saveApprovalStep':requireAction_(body, 'saveApprovalStep'); return json_({ ok: true, rule: saveApprovalStep_(body.rule || {}) });
      case 'deleteApprovalStep': requireAction_(body, 'deleteApprovalStep'); if (!deleteRow_('ApprovalSteps', body.id)) throw new Error('المسار غير موجود'); cacheClear_(); return json_({ ok: true });
      case 'saveSetting':     requireAction_(body, 'saveSetting'); return json_({ ok: true, setting: saveSetting_(body.key || '', body.value) });
      case 'saveSettings':    requireAction_(body, 'saveSettings'); (body.settings || []).forEach(function (s) { saveSetting_(s.key, s.value); }); return json_({ ok: true, count: (body.settings || []).length });
      /* رفع اللوجو: بيحفظ الصورة في Drive ويسجّل الرابط في الإعدادات —
         كل المستندات والترويسات بتقرا الرابط ده وقت الرسم */
      case 'uploadLogo': {
        requireAction_(body, 'uploadLogo');
        var dataUrl = String(body.dataUrl || '');
        var mm = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/);
        if (!mm) return json_({ ok: false, error: 'الملف مش صورة صالحة (PNG أو JPG).' });
        var bytes = Utilities.base64Decode(mm[2]);
        if (bytes.length > 2 * 1024 * 1024) return json_({ ok: false, error: 'حجم اللوجو أكبر من 2 ميجا.' });
        var ext = (mm[1].split('/')[1] || 'png').replace('jpeg', 'jpg');
        var file = DriveApp.createFile(Utilities.newBlob(bytes, mm[1], 'masar-logo.' + ext));
        try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
        var logoUrl = 'https://drive.google.com/uc?export=view&id=' + file.getId();
        saveSetting_('company.logoUrl', logoUrl);
        return json_({ ok: true, url: logoUrl });
      }
      case 'adjustBalance':   requireAction_(body, 'adjustBalance'); return json_(merge_({ ok: true }, saveBalanceAdjust_(body.balance || {})));
      case 'generateBalances':requireAction_(body, 'generateBalances'); return json_(generateBalances_(body.year || ''));
      case 'myLeave':         return json_(myLeave_(body.token || ''));
      /* ===== المرحلة السادسة: الخطابات وتنبيهات الانتهاء ===== */
      case 'lettersData':     requireAction_(body, 'lettersData'); return json_(lettersData_(body.year || ''));
      case 'saveLetterTemplate': requireAction_(body, 'saveLetterTemplate'); return json_({ ok: true, template: saveLetterTemplate_(body.template || {}) });
      case 'issueLetter':     requireAction_(body, 'issueLetter'); return json_({ ok: true, letter: issueLetter_(body.letter || {}) });
      case 'deleteLetter':    requireAction_(body, 'deleteLetter'); if (!deleteRow_('Letters', body.id)) throw new Error('الخطاب غير موجود'); cacheClear_(); return json_({ ok: true });
      case 'expiryAlerts':    requireAction_(body, 'expiryAlerts'); return json_(expiryAlerts_(body.days || 60));
      case 'myLetters':       return json_(myLetters_(body.token || ''));
      case 'companyInfo':     requireUser_(body.token || ''); return json_(companyIdentity_());
      case 'payslipDetail':   return json_(payslipDetail_(body.token || '', body.id || ''));
      /* ===== المرحلة السابعة: دورات التقييم والأهداف ===== */
      case 'requestDemo':     checkDemoRate_(); return json_(requestDemo_(body.demo || {}));
      case 'cyclesData':      requireAction_(body, 'cyclesData'); return json_(cyclesData_());
      case 'saveReviewCycle': requireAction_(body, 'saveReviewCycle'); return json_({ ok: true, cycle: saveReviewCycle_(body.cycle || {}) });
      case 'openCycle':       requireAction_(body, 'openCycle'); return json_(openReviewCycle_(body.id || ''));
      case 'closeCycle':      requireAction_(body, 'closeCycle'); return json_({ ok: true, cycle: saveReviewCycle_(merge_({ id: body.id }, { status: 'closed', closedAt: new Date().toISOString() })) });
      case 'submitManagerReview': requireAction_(body, 'submitManagerReview'); return json_({ ok: true, review: submitManagerReview_(body.id || '', body.scores || {}, body.note || '', body.reviewer || '') });
      /* ===== v11: الحسابات والقيد المحاسبي، التأمينات، فحص الكشف، منشئ التقارير، سجل الشاشات، الأجهزة ===== */
      case 'accountsData':    requireAction_(body, 'accountsData'); return json_(accountsData_());
      case 'saveAccount':     requireAction_(body, 'saveAccount'); return json_({ ok: true, account: saveAccount_(body.account || {}) });
      case 'deleteAccount':   requireAction_(body, 'deleteAccount'); return json_(deleteAccount_(body.id || ''));
      case 'savePostingMap':  requireAction_(body, 'savePostingMap'); return json_(savePostingMap_(body.rows || []));
      case 'payrollJournal':  requireAction_(body, 'payrollJournal'); return json_(payrollJournal_(body.month || ''));
      case 'insuranceFile':   requireAction_(body, 'insuranceFile'); return json_(insuranceFile_(body.month || ''));
      case 'payrollCheck':    requireAction_(body, 'payrollCheck'); return json_(payrollCheck_(body.month || ''));
      case 'reportBuilderData': requireAction_(body, 'reportBuilderData'); return json_(reportBuilderData_());
      case 'runReport':       requireAction_(body, 'runReport'); return json_(runReport_(body));
      case 'saveReportDef':   requireAction_(body, 'saveReportDef'); return json_({ ok: true, def: saveReportDef_(body.def || {}) });
      case 'deleteReportDef': requireAction_(body, 'deleteReportDef'); return json_(deleteReportDef_(body.id || ''));
      case 'screenLogList':   requireAction_(body, 'screenLogList'); return json_(screenLogList_(body.params || {}));
      case 'logScreen':       return json_(logScreen_(body));
      case 'devicesData':     requireAction_(body, 'devicesData'); return json_(devicesData_());
      case 'saveDevice':      requireAction_(body, 'saveDevice'); return json_({ ok: true, device: saveDevice_(body.device || {}) });
      case 'deleteDevice':    requireAction_(body, 'deleteDevice'); return json_(deleteDevice_(body.id || ''));
      /* ===== v12: المهام والمهارات ===== */
      case 'skillsData':      requireAction_(body, 'skillsData'); return json_(skillsData_());
      case 'saveSkill':       requireAction_(body, 'saveSkill'); return json_({ ok: true, skill: saveSkill_(body.skill || {}) });
      case 'deleteSkill':     requireAction_(body, 'deleteSkill'); return json_(deleteSkill_(body.id || ''));
      case 'saveSkillScale':  requireAction_(body, 'saveSkillScale'); return json_({ ok: true, scale: saveSkillScale_(body.scale || {}) });
      case 'saveEmployeeSkill': requireAction_(body, 'saveEmployeeSkill'); return json_({ ok: true, item: saveEmployeeSkill_(body.item || {}) });
      case 'deleteEmployeeSkill': requireAction_(body, 'deleteEmployeeSkill'); return json_(deleteEmployeeSkill_(body.id || ''));
      case 'saveJobSkill':    requireAction_(body, 'saveJobSkill'); return json_({ ok: true, item: saveJobSkill_(body.item || {}) });
      case 'deleteJobSkill':  requireAction_(body, 'deleteJobSkill'); return json_(deleteJobSkill_(body.id || ''));
      case 'saveTask':        requireAction_(body, 'saveTask'); return json_({ ok: true, task: saveTask_(body.task || {}) });
      case 'deleteTask':      requireAction_(body, 'deleteTask'); return json_(deleteTask_(body.id || ''));
      /* ===== v13: نماذج التقييم والعلاوات ===== */
      case 'perfData':        requireAction_(body, 'perfData'); return json_(perfData_());
      case 'saveTemplate':    requireAction_(body, 'saveTemplate'); return json_({ ok: true, template: saveTemplate_(body.template || {}) });
      case 'deleteTemplate':  requireAction_(body, 'deleteTemplate'); return json_(deleteTemplate_(body.id || ''));
      case 'saveReward':      requireAction_(body, 'saveReward'); return json_({ ok: true, reward: saveReward_(body.reward || {}) });
      case 'decideReward':    requireAction_(body, 'decideReward'); return json_({ ok: true, reward: decideReward_(body.id || '', body.status || '') });
      case 'deleteReward':    requireAction_(body, 'deleteReward'); return json_(deleteReward_(body.id || ''));
      /* ===== v14: التنبيهات ===== */
      case 'alertsData':      requireAction_(body, 'alertsData'); return json_(alertsData_());
      case 'saveAlertRule':   requireAction_(body, 'saveAlertRule'); return json_({ ok: true, rule: saveAlertRule_(body.rule || {}) });
      case 'alertTest':       return json_(alertTest_(requireAction_(body, 'alertTest'), body));
      case 'saveAlertSchedule':   requireAction_(body, 'saveAlertSchedule'); return json_({ ok: true, schedule: saveAlertSchedule_(body.schedule || {}) });
      case 'deleteAlertSchedule': requireAction_(body, 'deleteAlertSchedule'); return json_(deleteAlertSchedule_(body.id || ''));
      /* ===== v15 ===== */
      case 'saveRosterCell':  requireAction_(body, 'saveRosterCell'); return json_(saveRosterCell_(body.cell || {}));
      case 'manualPunch':     requireAction_(body, 'manualPunch'); return json_(manualPunch_(body.punch || {}));
      case 'saveTransaction': requireAction_(body, 'saveTransaction'); return json_({ ok: true, transaction: saveTransaction_(body.transaction || {}) });
      case 'deleteTransaction': requireAction_(body, 'deleteTransaction'); return json_(deleteTransaction_(body.id || ''));
      case 'importTransactions': requireAction_(body, 'importTransactions'); return json_(importTransactions_(body.rows || []));
      case 'saveCurrency':    requireAction_(body, 'saveCurrency'); return json_({ ok: true, currency: saveCurrency_(body.currency || {}) });
      case 'deleteCurrency':  requireAction_(body, 'deleteCurrency'); return json_(deleteCurrency_(body.id || ''));
      case 'saveDimension':   requireAction_(body, 'saveDimension'); return json_({ ok: true, dimension: saveDimension_(body.dimension || {}) });
      case 'deleteDimension': requireAction_(body, 'deleteDimension'); return json_(deleteDimension_(body.id || ''));
      case 'ackReview':       return json_(acknowledgeReview_(body.token || '', body.id || '', body.comment || ''));
      default:              return json_({ ok: false, error: 'إجراء غير معروف: ' + body.action });
    }
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    if (locked) lock.releaseLock();
    if (!isRead) extCachePurge_();
  }
}

/* ---------- الأمان ---------- */

/* ---- حماية كلمة مرور اللوحة: عدّاد محاولات + قفل مؤقت ----
   المحاولات الفاشلة تتسجّل في Script Properties، وبعد PIN_MAX_TRIES
   محاولة يتقفل الدخول PIN_LOCK_MINUTES دقيقة. المحاولة الناجحة تصفّر العدّاد. */
var PIN_MAX_TRIES = 5;
var PIN_LOCK_MINUTES = 15;

function pinProps_() { return PropertiesService.getScriptProperties(); }

function pinLockLeftMs_() {
  var until = Number(pinProps_().getProperty('PIN_LOCK_UNTIL') || 0);
  var left = until - Date.now();
  return left > 0 ? left : 0;
}

/* عدّاد محاولات الـ PIN مشترك بين بوابة اللوحة ومسار الدخول،
   عشان مسار الدخول ما يبقاش باب خلفي يعدّي المحاولات من غير عدّ */
function pinFailOnce_() {
  var props = pinProps_();
  var fails = Number(props.getProperty('PIN_FAILS') || 0) + 1;
  if (fails >= PIN_MAX_TRIES) {
    props.setProperty('PIN_FAILS', '0');
    props.setProperty('PIN_LOCK_UNTIL', String(Date.now() + PIN_LOCK_MINUTES * 60000));
    return -1;
  }
  props.setProperty('PIN_FAILS', String(fails));
  return fails;
}

function requirePin_(pin) {
  var props = pinProps_();
  var expected = props.getProperty('ADMIN_PIN');
  if (!expected) throw new Error('لم يتم ضبط ADMIN_PIN في Script Properties بعد. راجع دليل الإعداد.');
  if (String(expected).length < 8) throw new Error('كلمة مرور لوحة التحكم قصيرة جدًا؛ اجعل ADMIN_PIN ثمانية أحرف على الأقل ويفضل ألا تكون أرقامًا فقط.');

  var leftMs = pinLockLeftMs_();
  if (leftMs > 0) {
    var mins = Math.ceil(leftMs / 60000);
    throw new Error('الدخول مقفول مؤقتًا بعد محاولات خاطئة متكررة. جرّب تاني بعد ' + mins + ' دقيقة.');
  }

  if (String(pin || '') !== String(expected)) {
    var fails = pinFailOnce_();
    if (fails === -1) {
      Utilities.sleep(1500); // إبطاء محاولات التخمين المتتالية
      throw new Error('الدخول اتقفل ' + PIN_LOCK_MINUTES + ' دقيقة بعد ' + PIN_MAX_TRIES + ' محاولات خاطئة.');
    }
    Utilities.sleep(1500);
    var rem = PIN_MAX_TRIES - fails;
    var remTxt = rem === 1 ? 'باقي محاولة واحدة' : rem === 2 ? 'باقي محاولتان' : 'باقي ' + rem + ' محاولات';
    throw new Error('كلمة المرور غير صحيحة (' + remTxt + ' قبل القفل)');
  }

  props.setProperty('PIN_FAILS', '0');
  props.deleteProperty('PIN_LOCK_UNTIL');
}

function sheet_(name) {
  if (CACHE_['sh:' + name]) return CACHE_['sh:' + name];
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  var wanted = SHEETS[name];
  if (sh.getLastRow() === 0) {
    sh.appendRow(wanted);
    CACHE_['hdr:' + name] = wanted.slice();
    CACHE_['vals:' + name] = [wanted.slice()];
  } else {
    /* قراءة واحدة لكل شيت: العناوين من الصف الأول، والبيانات تتحفظ للطلب كله */
    var values = sh.getDataRange().getValues();
    CACHE_['vals:' + name] = values;
    var current = (values[0] || []).map(function (h) { return String(h || ''); });
    var missing = wanted.filter(function (h) { return current.indexOf(h) < 0; });
    if (missing.length) {
      sh.getRange(1, current.length + 1, 1, missing.length).setValues([missing]);
      current = current.concat(missing);
      CACHE_['vals:' + name] = [current].concat(values.slice(1));
    }
    CACHE_['hdr:' + name] = current;
  }
  sh.setFrozenRows(1);
  var headers = CACHE_['hdr:' + name] || headers_(name, sh);
  ['phone', 'availableStart', 'offerSentAt', 'targetDate'].forEach(function (field) {
    var col = headers.indexOf(field);
    if (col >= 0) sh.getRange(2, col + 1, Math.max(sh.getMaxRows() - 1, 1), 1).setNumberFormat('@');
  });
  CACHE_['sh:' + name] = sh;
  return sh;
}

function headers_(name, sh) {
  if (CACHE_['hdr:' + name]) return CACHE_['hdr:' + name];
  sh = sh || sheet_(name);
  var lastCol = Math.max(sh.getLastColumn(), 1);
  /* لا نحذف العناوين الفارغة حتى لا تنزاح الأعمدة عند الكتابة */
  var hs = sh.getRange(1, 1, 1, lastCol).getValues()[0]
    .map(function (h) { return String(h || ''); });
  CACHE_['hdr:' + name] = hs;
  return hs;
}

function safeCell_(v) {
  // منع Formula Injection: قيمة تبدأ بـ = + - @ تُكتب كنص لا كمعادلة
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(v)) return "'" + v;
  return v;
}

/* بادئة المعرّف البديل لكل جدول بيوصل منه الواجهة لسجل واحد */
var ID_PREFIX = {
  Employees: 'emp_', Departments: 'dept_', Jobs: 'job_', Candidates: 'cand_',
  Penalties: 'pen_', Grievances: 'grv_', Trainings: 'trn_', TrainingEnrollments: 'enr_', Custody: 'cus_', OnboardingTasks: 'onb_',
  Leaves: 'leave_', Attendance: 'att_', Payroll: 'pay_', Loans: 'loan_',
  Reviews: 'rev_', Objectives: 'obj_', Documents: 'doc_', Requests: 'req_',
  Letters: 'ltr_', Shifts: 'shift_', Permissions: 'perm_', Missions: 'mis_',
  Penalties: 'pen_', Grievances: 'grv_', Trainings: 'trn_', TrainingEnrollments: 'enr_',
  Custody: 'cus_', OnboardingTasks: 'onb_', Users: 'usr_', ReviewCycles: 'cyc_',
  Accounts: 'acc_', PostingMap: 'pm_', ReportDefs: 'rpt_', Devices: 'dev_', ScreenLog: 'sl_',
  Skills: 'skl_', EmployeeSkills: 'esk_', JobSkills: 'jsk_', Tasks: 'tsk_',
  EvalTemplates: 'tpl_', Rewards: 'rwd_', AlertRules: 'alr_', AlertLog: 'all_', AlertSchedules: 'als_',
  Roster: 'rst_', Transactions: 'txn_', Currencies: 'cur_', Dimensions: 'dim_'
};

/* معرّف بديل ثابت لسطر مش عنده id: بيعتمد على الكود أو رقم الصف في الشيت،
   فبيفضل نفسه في كل قراءة، والضغط على السطر وبعد كده الحفظ بيرجعوا لنفس السجل */
function syntheticId_(name, row, obj, sheetRow) {
  var prefix = ID_PREFIX[name] || (String(name).toLowerCase() + '_');
  var code = obj.code || obj.key || obj.employeeId || obj.id;
  if (code) return prefix + String(code).replace(/\s+/g, '');
  return prefix + 'row' + sheetRow;
}

function readAll_(name) {
  /* الشيت بيتقرا مرة واحدة في الطلب الواحد — أي كتابة بتلغي النسخة المحفوظة */
  if (CACHE_['rows:' + name]) return CACHE_['rows:' + name];
  var sh = sheet_(name);
  var values = CACHE_['vals:' + name];
  if (!values) {
    values = sh.getDataRange().getValues();
    CACHE_['vals:' + name] = values;
    if (values.length) CACHE_['hdr:' + name] = values[0].map(function (h) { return String(h || ''); });
  }
  if (values.length < 2) { CACHE_['rows:' + name] = []; return []; }
  var headers = values[0];
  var out = [];
  for (var r = 1; r < values.length; r++) {
    /* تخطّي الصفوف الفاضية بالكامل فقط — مش أي صف أول عمود فيه فاضي */
    var empty = true;
    for (var e = 0; e < values[r].length; e++) {
      if (values[r][e] !== '' && values[r][e] !== null && values[r][e] !== undefined) { empty = false; break; }
    }
    if (empty) continue;
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      var v = values[r][c];
      if (headers[c]) obj[headers[c]] = (v instanceof Date) ? v.toISOString() : v;
    }
    if (obj.id === undefined || obj.id === '' || obj.id === null) {
      obj.id = syntheticId_(name, r, obj, r + 1);
      obj.__syntheticId = true;   /* الواجهة بتعرف بيه إنه مش من الشيت */
    }
    out.push(obj);
  }
  // الأحدث أولًا للمرشحين والسجلات
  if (name !== 'Jobs') out.reverse();
  CACHE_['rows:' + name] = out;
  return out;
}
function dropRows_(name) { delete CACHE_['rows:' + name]; delete CACHE_['vals:' + name]; }

function appendRow_(name, obj) {
  var sh = sheet_(name);
  var headers = headers_(name, sh);
  sh.appendRow(headers.map(function (h) { return safeCell_(obj[h] !== undefined ? obj[h] : ''); }));
  dropRows_(name);
  if (typeof auditHook_ === 'function') auditHook_(name, 'create', null, obj, null);
}

function findRow_(name, id) {
  var rows = readAll_(name);
  for (var i = 0; i < rows.length; i++) if (String(rows[i].id) === String(id)) return rows[i];
  return null;
}

function rowIndex_(name, id) {
  var sh = sheet_(name);
  var hs = headers_(name, sh);
  var idCol = hs.indexOf('id');
  var last = sh.getLastRow();
  if (last < 2) return -1;
  /* 1) البحث بالعمود id لو موجود */
  if (idCol >= 0) {
    var ids = sh.getRange(2, idCol + 1, last - 1, 1).getValues();
    for (var r = 0; r < ids.length; r++) if (String(ids[r][0]) === String(id)) return r + 2;
  }
  /* 2) البحث بالمعرّف البديل (سطر من غير id) — نفس القاعدة اللي readAll_ بتستخدمها */
  var values = sh.getRange(2, 1, last - 1, hs.length).getValues();
  for (var i = 0; i < values.length; i++) {
    var obj = {};
    for (var c = 0; c < hs.length; c++) {
      if (hs[c]) obj[hs[c]] = (values[i][c] instanceof Date) ? values[i][c].toISOString() : values[i][c];
    }
    if (obj.id !== undefined && obj.id !== '' && obj.id !== null) continue;  /* عنده id أصلي */
    if (String(syntheticId_(name, i + 1, obj, i + 2)) === String(id)) return i + 2;
  }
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
  dropRows_(name);
  if (typeof auditHook_ === 'function') auditHook_(name, 'update', before_, obj, null);
}

function deleteRow_(name, id) {
  var idx = rowIndex_(name, id);
  if (idx <= 0) return false;
  var before_ = (typeof auditHook_ === 'function') ? findRow_(name, id) : null;
  sheet_(name).deleteRow(idx);
  dropRows_(name);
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

/* كل مفتاح في hrData وبيتاح لمين — بيتستخدم في التقليم حسب الدور */
var HRDATA_KEY_DOMAIN = {
  employees: 'employees', departments: 'departments',
  attendance: 'attendance', shifts: 'shifts', permissions: 'permissions', missions: 'missions',
  leaves: 'leaves', leaveTypes: 'leaveTypes', leaveGroups: 'leaveTypes', leaveBalances: 'leaveBalances',
  holidays: 'holidays', approvalSteps: 'approvalSteps',
  payroll: 'payroll', loans: 'loans',
  reviews: 'reviews', objectives: 'objectives', reviewCycles: 'reviewCycles',
  letters: 'letters', letterTemplates: 'letterTemplates',
  documents: 'documents', requests: 'requests',
  penalties: 'relations', grievances: 'relations', trainings: 'training',
  trainingEnrollments: 'training', custody: 'assets', onboardingTasks: 'onboarding',
  jobs: 'jobs', candidates: 'candidates', logs: 'logs',
  settings: 'settings',
  accounts: 'settings', postingMap: 'settings', reportDefs: 'reports',
  devices: 'attendance', deviceSyncLog: 'attendance',
  skills: 'performance', skillScales: 'performance', employeeSkills: 'performance',
  jobSkills: 'performance', tasks: 'performance',
  evalTemplates: 'performance', rewards: 'performance',
  alertRules: 'audit', alertLog: 'audit', alertSchedules: 'audit',
  roster: 'attendance', transactions: 'payroll', currencies: 'settings', dimensions: 'settings',
  /* بنود الراتب: بيانات رواتب — تخرج لأصحاب payroll بس (والمالك)، وتتشال من رد أي دور تاني */
  salaryItems: 'payroll'
};

/* جزاء: بيتحفظ كمسودة أو معتمد. المعتمد بس هو اللي بيتخصم في الرواتب. */
var PENALTY_TYPES = ['warning', 'deduction', 'suspension', 'termination'];
var PENALTY_STATUS = ['draft', 'approved', 'applied', 'cancelled'];

function savePenalty_(ctx, p) {
  var empId = String(p.employeeId || '');
  if (!empId) throw new Error('الموظف مطلوب');
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === empId; })[0];
  if (!emp) throw new Error('الموظف مش موجود');
  if (!p.reason) throw new Error('سبب الجزاء مطلوب');
  var type = PENALTY_TYPES.indexOf(p.type) >= 0 ? p.type : 'warning';
  var amount = Number(p.amount || 0);
  if (isNaN(amount) || amount < 0) throw new Error('قيمة الجزاء لازم تكون صفر أو أكتر');
  if (type === 'deduction' && amount <= 0) throw new Error('جزاء الخصم لازم يكون ليه قيمة');
  if (amount > 100000) throw new Error('قيمة الجزاء كبيرة بشكل غير معتاد — راجع الرقم');
  var status = PENALTY_STATUS.indexOf(p.status) >= 0 ? p.status : 'draft';
  var rec = merge_({}, p);
  rec.employeeId = empId;
  rec.employeeName = emp.name || p.employeeName || '';
  rec.type = type;
  rec.amount = amount;
  rec.status = status;
  rec.issuedBy = (ctx && ctx.user && (ctx.user.name || ctx.user.id)) || 'المالك';
  rec.issuedAt = rec.issuedAt || nowIso_();
  rec.updatedAt = nowIso_();
  if (rec.id) {
    var cur = findRow_('Penalties', rec.id);
    if (!cur) throw new Error('الجزاء غير موجود');
    rec = merge_(cur, rec);
    rec.amount = amount; rec.status = status; rec.type = type;
    updateRow_('Penalties', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = rec.updatedAt;
    appendRow_('Penalties', rec);
  }
  cacheClear_();
  return rec;
}

/* تظلم: الموظف بقدّمه لنفسه (توكن)، وHR بيقدّمه لأي حد أو يقرر فيه.
   الحالة: open | under_review | accepted | rejected */
var GRIEVANCE_STATUS = ['open', 'under_review', 'accepted', 'rejected'];

function saveGrievance_(body) {
  var g = merge_({}, body.grievance || {});
  var ctx = null;
  if (body.pin) {
    ctx = requireAction_(body, 'saveGrievance');
  } else {
    ctx = requireUser_(body.token || '', ['employee', 'manager', 'hr_admin']);
    /* الموظف/المدير بيقدّم لنفسه بس — أي employeeId تاني بيترفض */
    var me = String((ctx.user && ctx.user.employeeId) || '');
    if (ctx.role !== 'hr_admin') {
      if (!me) throw new Error('حسابك مش مربوط بملف موظف. كلّم HR.');
      if (g.employeeId && String(g.employeeId) !== me) throw new Error('تقدر تقدّم تظلم على ملفك انت بس');
      g.employeeId = me;
    }
  }
  if (!g.employeeId) throw new Error('الموظف مطلوب');
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(g.employeeId); })[0];
  if (!emp) throw new Error('الموظف مش موجود');
  if (!g.subject) throw new Error('موضوع التظلم مطلوب');
  if (!g.details) throw new Error('اكتب تفاصيل التظلم');
  if (g.status && GRIEVANCE_STATUS.indexOf(g.status) < 0) throw new Error('حالة غير معروفة');
  var rec = g;
  rec.employeeName = emp.name || g.employeeName || '';
  rec.details = String(g.details).slice(0, 4000);
  rec.updatedAt = nowIso_();
  if (rec.id) {
    var cur = findRow_('Grievances', rec.id);
    if (!cur) throw new Error('التظلم مش موجود');
    /* الموظف مايغيّرش حالة تظلمه بنفسه */
    if (ctx.role !== 'hr_admin' && String(rec.status || '') !== String(cur.status || '')) rec.status = cur.status;
    rec = merge_(cur, rec);
    updateRow_('Grievances', rec);
  } else {
    rec.id = uid_();
    rec.status = ctx.role === 'hr_admin' && rec.status ? rec.status : 'open';
    rec.createdAt = rec.updatedAt;
    appendRow_('Grievances', rec);
  }
  cacheClear_();
  return { ok: true, grievance: rec };
}

function decideGrievance_(ctx, id, decision, note) {
  if (!id) throw new Error('التظلم مطلوب');
  if (['under_review', 'accepted', 'rejected'].indexOf(String(decision)) < 0) throw new Error('قرار غير معروف');
  var rec = findRow_('Grievances', id);
  if (!rec) throw new Error('التظلم مش موجود');
  rec.status = String(decision);
  rec.decision = String(note || '').slice(0, 2000);
  rec.decidedBy = (ctx && ctx.user && (ctx.user.name || ctx.user.id)) || 'المالك';
  rec.decidedAt = nowIso_();
  rec.updatedAt = rec.decidedAt;
  updateRow_('Grievances', rec);
  cacheClear_();
  return { ok: true, grievance: rec };
}

/* ---------- v10: التدريب والعهد والتأهيل ---------- */
var TRAINING_STATUS = ['planned', 'open', 'running', 'done', 'cancelled'];
var ENROLL_STATUS = ['nominated', 'enrolled', 'attended', 'completed', 'dropped'];
var CUSTODY_STATUS = ['handed', 'returned', 'lost'];

function findEmp_(id) {
  return readAll_('Employees').filter(function (e) { return String(e.id) === String(id); })[0] || null;
}

function saveTraining_(ctx, t) {
  var rec = merge_({}, t);
  if (!rec.title) throw new Error('اسم البرنامج مطلوب');
  if (rec.status && TRAINING_STATUS.indexOf(rec.status) < 0) throw new Error('حالة برنامج غير معروفة');
  rec.status = rec.status || 'planned';
  rec.cost = numOr0_(rec.cost);
  rec.hours = numOr0_(rec.hours);
  rec.updatedAt = nowIso_();
  if (rec.id) {
    var cur = findRow_('Trainings', rec.id);
    if (!cur) throw new Error('البرنامج مش موجود');
    rec = merge_(cur, rec);
    updateRow_('Trainings', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = rec.updatedAt;
    rec.createdBy = (ctx && ctx.user && (ctx.user.name || ctx.user.id)) || 'المالك';
    appendRow_('Trainings', rec);
  }
  cacheClear_();
  return rec;
}

function enrollTraining_(ctx, e) {
  if (!e.trainingId) throw new Error('البرنامج مطلوب');
  if (!e.employeeId) throw new Error('الموظف مطلوب');
  var tr = readAll_('Trainings').filter(function (x) { return String(x.id) === String(e.trainingId); })[0];
  if (!tr) throw new Error('البرنامج مش موجود');
  var emp = findEmp_(e.employeeId);
  if (!emp) throw new Error('الموظف مش موجود');
  var dup = readAll_('TrainingEnrollments').filter(function (x) {
    return String(x.trainingId) === String(e.trainingId) && String(x.employeeId) === String(e.employeeId);
  })[0];
  if (dup) throw new Error('الموظف مرحّل على البرنامج ده بالفعل');
  var rec = merge_({}, e);
  rec.id = uid_();
  rec.employeeName = emp.name || '';
  rec.status = ENROLL_STATUS.indexOf(rec.status) >= 0 ? rec.status : 'nominated';
  rec.createdAt = rec.updatedAt = nowIso_();
  appendRow_('TrainingEnrollments', rec);
  cacheClear_();
  return rec;
}

function setEnrollmentStatus_(ctx, id, status, score, certUrl) {
  if (!id) throw new Error('الترشيح مطلوب');
  if (ENROLL_STATUS.indexOf(String(status)) < 0) throw new Error('حالة ترشيح غير معروفة');
  var rec = findRow_('TrainingEnrollments', id);
  if (!rec) throw new Error('الترشيح مش موجود');
  rec.status = String(status);
  if (score !== undefined && score !== null && score !== '') {
    var sc = Number(score);
    if (isNaN(sc) || sc < 0 || sc > 100) throw new Error('الدرجة لازم تكون من 0 لـ 100');
    rec.score = sc;
  }
  if (certUrl) rec.certificateUrl = String(certUrl);
  if (String(status) === 'completed') rec.completedAt = nowIso_();
  rec.updatedAt = nowIso_();
  updateRow_('TrainingEnrollments', rec);
  cacheClear_();
  return rec;
}

function saveCustody_(ctx, c) {
  var rec = merge_({}, c);
  if (!rec.employeeId) throw new Error('الموظف مطلوب');
  if (!rec.itemName) throw new Error('اسم العهدة مطلوب');
  var emp = findEmp_(rec.employeeId);
  if (!emp) throw new Error('الموظف مش موجود');
  rec.employeeName = emp.name || '';
  rec.value = numOr0_(rec.value);
  if (rec.status && CUSTODY_STATUS.indexOf(rec.status) < 0) throw new Error('حالة عهدة غير معروفة');
  rec.status = rec.status || 'handed';
  rec.handedAt = rec.handedAt || nowIso_().slice(0, 10);
  rec.updatedAt = nowIso_();
  if (rec.id) {
    var cur = findRow_('Custody', rec.id);
    if (!cur) throw new Error('العهدة مش موجودة');
    rec = merge_(cur, rec);
    updateRow_('Custody', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = rec.updatedAt;
    appendRow_('Custody', rec);
  }
  cacheClear_();
  return rec;
}

function returnCustody_(ctx, id, note) {
  if (!id) throw new Error('العهدة مطلوبة');
  var rec = findRow_('Custody', id);
  if (!rec) throw new Error('العهدة مش موجودة');
  if (String(rec.status) === 'returned') throw new Error('العهدة مستردة بالفعل');
  rec.status = 'returned';
  rec.returnedAt = nowIso_().slice(0, 10);
  if (note) rec.note = String(note).slice(0, 1000);
  rec.updatedAt = nowIso_();
  updateRow_('Custody', rec);
  cacheClear_();
  return rec;
}

function saveOnboardingTask_(ctx, t) {
  var rec = merge_({}, t);
  if (!rec.employeeId) throw new Error('الموظف مطلوب');
  if (!rec.task) throw new Error('اسم المهمة مطلوب');
  var emp = findEmp_(rec.employeeId);
  if (!emp) throw new Error('الموظف مش موجود');
  rec.employeeName = emp.name || '';
  rec.done = String(rec.done) === 'true' || rec.done === true;
  if (rec.done) rec.doneAt = rec.doneAt || nowIso_().slice(0, 10);
  rec.updatedAt = nowIso_();
  if (rec.id) {
    var cur = findRow_('OnboardingTasks', rec.id);
    if (!cur) throw new Error('المهمة مش موجودة');
    rec = merge_(cur, rec);
    updateRow_('OnboardingTasks', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = rec.updatedAt;
    appendRow_('OnboardingTasks', rec);
  }
  cacheClear_();
  return rec;
}

function onboardingData_(ctx) {
  var tasks = readAll_('OnboardingTasks');
  var emps = readAll_('Employees').filter(function (e) { return String(e.status) === 'active'; });
  return {
    ok: true,
    tasks: tasks,
    employees: emps.map(function (e) { return { id: e.id, code: e.code, name: e.name, jobTitle: e.jobTitle, hireDate: e.hireDate }; }),
    summary: {
      open: tasks.filter(function (t) { return !t.done; }).length,
      done: tasks.filter(function (t) { return !!t.done; }).length
    }
  };
}

/* ---------- v10: الخدمة الذاتية ----------
   كل حاجة هنا بتاعة صاحب التوكن بس — مفيش أي employeeId من الطلب. */
/* حضور الموظف نفسه — بيتقفل على employeeId من الجلسة، مش من الطلب */
/* ===== بياناتي: الموظف بيطلب تعديل، وHR بتوافق، والتعديل بيتطبق من السيرفر ===== */
var DATA_CHANGE_FIELDS = { phone: 'الموبايل', email: 'الإيميل', address: 'العنوان', bankAccount: 'الحساب البنكي', birthDate: 'تاريخ الميلاد' };

function myProfile_(token) {
  var ctx = requireUser_(token, ['employee', 'manager', 'hr_admin']);
  var empId = String((ctx.user && ctx.user.employeeId) || '');
  if (!empId) throw new Error('حسابك مش مربوط بملف موظف. كلّم HR.');
  var emp = findEmp_(empId);
  if (!emp) throw new Error('ملف الموظف مش موجود');
  var mine = readAll_('Requests').filter(function (r) {
    return String(r.employeeId) === empId && String(r.type) === 'data_change';
  }).sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
  var fields = {};
  Object.keys(DATA_CHANGE_FIELDS).forEach(function (k) { fields[k] = String(emp[k] === undefined || emp[k] === null ? '' : emp[k]); });
  return {
    ok: true,
    employeeId: empId,
    name: emp.name || '', code: emp.code || '',
    fields: fields,
    labels: DATA_CHANGE_FIELDS,
    requests: mine.slice(0, 20).map(function (r) {
      var asked = {};
      try { asked = JSON.parse(r.details || '{}'); } catch (e) { asked = {}; }
      return { id: r.id, status: r.status, createdAt: r.createdAt, note: r.note || '', response: r.response || '', fields: asked };
    })
  };
}

function requestDataChange_(token, fields, note) {
  var ctx = requireUser_(token, ['employee', 'manager', 'hr_admin']);
  var empId = String((ctx.user && ctx.user.employeeId) || '');
  if (!empId) throw new Error('حسابك مش مربوط بملف موظف. كلّم HR.');
  var emp = findEmp_(empId);
  if (!emp) throw new Error('ملف الموظف مش موجود');
  var asked = {};
  Object.keys(fields || {}).forEach(function (k) {
    if (!DATA_CHANGE_FIELDS[k]) return;
    var v = String(fields[k] === undefined || fields[k] === null ? '' : fields[k]).trim();
    if (!v) return;
    if (String(emp[k] || '') === v) return; /* مفيش تغيير فعلي */
    asked[k] = v;
  });
  if (!Object.keys(asked).length) throw new Error('مفيش تغيير في البيانات — عدّل حقل واحد على الأقل');
  var pending = readAll_('Requests').filter(function (r) {
    return String(r.employeeId) === empId && String(r.type) === 'data_change' && r.status !== 'done' && r.status !== 'rejected';
  });
  if (pending.length) throw new Error('عندك طلب تعديل بيانات لسه مفتوح — استنى قراره');
  var now = new Date().toISOString();
  var rec = {
    id: uid_(), employeeId: empId, employeeName: emp.name, type: 'data_change',
    subject: 'تعديل بيانات: ' + Object.keys(asked).map(function (k) { return DATA_CHANGE_FIELDS[k]; }).join('، '),
    details: JSON.stringify(asked), status: 'pending', priority: 'normal',
    currentStep: 'hr_admin', note: String(note || '').slice(0, 500),
    visibility: 'hr', createdAt: now, updatedAt: now
  };
  appendRow_('Requests', rec);
  cacheClear_();
  return { ok: true, request: rec };
}

/* بيتنادى من قرار HR: بيطبّق التعديل على ملف الموظف */
function applyDataChange_(rec) {
  if (!rec || String(rec.type) !== 'data_change') return null;
  var asked = {};
  try { asked = JSON.parse(rec.details || '{}'); } catch (e) { return null; }
  var emp = findRow_('Employees', rec.employeeId);
  if (!emp) throw new Error('ملف الموظف مش موجود');
  var patch = {};
  Object.keys(asked).forEach(function (k) {
    if (!DATA_CHANGE_FIELDS[k]) return;
    patch[k] = asked[k];
  });
  patch.updatedAt = new Date().toISOString();
  updateRow_('Employees', merge_(emp, patch));
  cacheClear_();
  return patch;
}

function myAttendance_(token, month) {
  var ctx = requireUser_(token, ['employee', 'manager', 'hr_admin']);
  var empId = String((ctx.user && ctx.user.employeeId) || '');
  if (!empId) throw new Error('حسابك مش مربوط بملف موظف. كلّم HR.');
  var emp = findEmp_(empId);
  if (!emp) throw new Error('ملف الموظف مش موجود');
  var m = String(month || new Date().toISOString().slice(0, 7)).slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(m)) throw new Error('الشهر مطلوب بصيغة YYYY-MM');
  var shift = readAll_('Shifts').filter(function (sh) { return String(sh.id) === String(emp.shiftId); })[0] || null;
  var raw = {};
  readAll_('Attendance').forEach(function (r) {
    if (String(r.employeeId) !== empId) return;
    if (String(r.date).slice(0, 7) !== m) return;
    raw[String(r.date).slice(0, 10)] = r;
  });
  /* كل أيام الشهر: اللي ملهوش بصمة بياخد حالته الحقيقية (راحة أسبوعية/عطلة/مفيش سجل) */
  var hm = holidayMap_();
  var ww = String(settingVal_('leave.workWeek', 'sun-thu'));
  /* الإجازات المعتمدة في الشهر: عشان يوم الإجازة ما يبانش «مفيش بصمات» */
  var leaveDays = {};
  readAll_('Leaves').forEach(function (l) {
    if (String(l.employeeId) !== empId || l.status !== 'approved') return;
    var from = String(l.fromDate || '').slice(0, 10), to = String(l.toDate || l.fromDate || '').slice(0, 10);
    if (!from || from > (m + '-31') || to < (m + '-01')) return;
    var t = leaveTypeOf_(l.type);
    var label = (t && t.name) || l.type || 'إجازة';
    var dcur = new Date(from + 'T00:00:00Z');
    var dend = new Date(to + 'T00:00:00Z');
    for (var k = 0; k < 40 && dcur <= dend; k++) {
      var isoL = Utilities.formatDate(dcur, 'UTC', 'yyyy-MM-dd');
      if (isoL.slice(0, 7) === m) leaveDays[isoL] = label;
      dcur.setUTCDate(dcur.getUTCDate() + 1);
    }
  });
  var y0 = Number(m.slice(0, 4)), mo0 = Number(m.slice(5, 7));
  var lastDay = new Date(Date.UTC(y0, mo0, 0)).getUTCDate();
  var rows = [];
  for (var d = 1; d <= lastDay; d++) {
    var iso = m + '-' + (d < 10 ? '0' : '') + d;
    var rec = raw[iso];
    if (rec) {
      rows.push({
        date: iso, status: rec.status || '', checkIn: rec.checkIn || '', checkOut: rec.checkOut || '',
        minutesLate: numOr0_(rec.minutesLate), note: rec.note || ''
      });
      continue;
    }
    var dt = new Date(iso + 'T00:00:00Z');
    if (leaveDays[iso]) rows.push({ date: iso, status: 'leave', checkIn: '', checkOut: '', minutesLate: 0, note: leaveDays[iso] });
    else if (hm[iso]) rows.push({ date: iso, status: 'holiday', checkIn: '', checkOut: '', minutesLate: 0, note: hm[iso] });
    else if (isWeekend_(dt, ww)) rows.push({ date: iso, status: 'weekly_off', checkIn: '', checkOut: '', minutesLate: 0 });
    else rows.push({ date: iso, status: 'no_record', checkIn: '', checkOut: '', minutesLate: 0 });
  }
  /* العدادات لازم تجمع على أيام الشهر بالظبط */
  var counts = { present: 0, late: 0, absent: 0, leave: 0, off: 0, no_record: 0, other: 0 };
  rows.forEach(function (r) {
    if (r.status === 'present') counts.present++;
    else if (r.status === 'late') counts.late++;
    else if (r.status === 'absent') counts.absent++;
    else if (r.status === 'leave') counts.leave++;
    else if (r.status === 'weekly_off' || r.status === 'holiday') counts.off++;
    else if (r.status === 'no_record' || !r.status) counts.no_record++;
    else counts.other++;
  });
  counts.total = rows.length;
  return {
    ok: true, month: m, employeeName: emp.name,
    shift: shift ? { name: shift.name, startTime: shift.startTime, endTime: shift.endTime, graceMinutes: numOr0_(shift.graceMinutes) } : null,
    rows: rows, counts: counts
  };
}

function mySpace_(token) {
  var ctx = requireUser_(token, ['employee', 'manager', 'hr_admin']);
  var empId = String((ctx.user && ctx.user.employeeId) || '');
  if (!empId) throw new Error('حسابك مش مربوط بملف موظف. كلّم HR.');
  var emp = findEmp_(empId);
  if (!emp) throw new Error('ملف الموظف مش موجود');
  var mine = function (rows) {
    return (rows || []).filter(function (r) { return String(r.employeeId) === empId; });
  };
  /* الموظف ميشوفش القسيمة وهي مسودة — تبان بعد الاعتماد بس */
  var payslips = mine(readAll_('Payroll')).filter(function (r) { return String(r.status || 'draft') !== 'draft'; }).sort(function (a, b) { return String(b.month).localeCompare(String(a.month)); });
  var balances = mine(readAll_('LeaveBalances'));
  var enrollments = mine(readAll_('TrainingEnrollments'));
  var trainings = readAll_('Trainings');
  return {
    ok: true,
    employee: {
      id: emp.id, code: emp.code, name: emp.name, jobTitle: emp.jobTitle, department: emp.department,
      hireDate: emp.hireDate, contractType: emp.contractType, contractEnd: emp.contractEnd, managerId: emp.managerId,
      phone: emp.phone, email: emp.email
    },
    leaves: mine(readAll_('Leaves')).slice(0, 50),
    balances: balances,
    lastPayslip: payslips[0] || null,
    penalties: mine(readAll_('Penalties')),
    grievances: mine(readAll_('Grievances')),
    trainings: enrollments.map(function (en) {
      var t = trainings.filter(function (x) { return String(x.id) === String(en.trainingId); })[0] || {};
      return {
        id: en.id, trainingId: en.trainingId, title: t.title || '', provider: t.provider || '',
        startDate: t.startDate || '', endDate: t.endDate || '', status: en.status,
        score: en.score, certificateUrl: en.certificateUrl || ''
      };
    }),
    custody: mine(readAll_('Custody')).filter(function (c) { return String(c.status) !== 'returned'; }),
    onboarding: mine(readAll_('OnboardingTasks')),
    documents: mine(readAll_('Documents')).slice(0, 50)
  };
}

/* ---------- v10: الشجرة التنظيمية ----------
   الإدارات + خطوط الإدارة + المناصب. المدير بيشوف إدارته، HR بيشوف الكل. */
function orgTree_(body) {
  var ctx;
  if (body && body.pin) {
    ctx = requireAction_(body, 'hrData');
  } else {
    ctx = requireUser_(body && body.token || '', ['hr_admin', 'hr_manager', 'manager', 'recruiter']);
  }
  var emps = readAll_('Employees').filter(function (e) { return String(e.status) === 'active'; });
  var depts = readAll_('Departments');
  var me = String((ctx.user && ctx.user.employeeId) || '');
  var myDept = '';
  if (ctx.role === 'manager' && me) {
    var mine = emps.filter(function (e) { return String(e.id) === me; })[0];
    myDept = mine ? String(mine.department || '') : '';
    if (myDept) emps = emps.filter(function (e) { return String(e.department) === myDept || String(e.managerId) === me; });
  }
  var nodes = emps.map(function (e) {
    return {
      id: e.id, name: e.name, code: e.code, jobTitle: e.jobTitle, grade: e.grade,
      department: e.department, managerId: e.managerId || '', isManager: emps.some(function (x) { return String(x.managerId) === String(e.id); })
    };
  });
  var roots = nodes.filter(function (n) { return !n.managerId || !nodes.some(function (x) { return String(x.id) === String(n.managerId); }); });
  return {
    ok: true,
    scope: ctx.role === 'manager' ? (myDept || 'team') : 'all',
    departments: depts.map(function (d) {
      return {
        id: d.id, name: d.name, managerId: d.managerId || '',
        headcount: nodes.filter(function (n) { return String(n.department) === String(d.id); }).length
      };
    }),
    nodes: nodes,
    roots: roots.map(function (r) { return r.id; }),
    positions: (function () {
      var byTitle = {};
      nodes.forEach(function (n) { var t = n.jobTitle || 'بدون مسمى'; byTitle[t] = (byTitle[t] || 0) + 1; });
      return Object.keys(byTitle).map(function (t) { return { title: t, count: byTitle[t] }; })
        .sort(function (a, b) { return b.count - a.count; });
    })()
  };
}

/* فريق المدير المباشر: نفسه + كل موظف managerId بتاعه = هو.
   لو مفيش خط إدارة متسجل، الفريق = نفسه بس — مش بنخترع خط إدارة. */
function teamIds_(employees, managerEmpId) {
  var me = String(managerEmpId || '');
  var ids = {};
  if (!me) return ids;
  ids[me] = 1;
  (employees || []).forEach(function (e) {
    if (String(e.managerId || '') === me) ids[String(e.id)] = 1;
  });
  return ids;
}

/* ===== قراءة صفحة واحدة من جدول كبير =====
   الشاشات اللي بتكبر (الموظفين، الأرصدة، الحضور، المرتبات، الطلبات) مش لازم
   تستقبل الجدول كله: السيرفر بيقصّ الصفحة ويبعت الإجمالي، والواجهة بتطلب
   اللي بعده لما المستخدم يدوس. الفلترة والفرز بيحصلوا هنا عشان الترتيب
   والعدد يفضلوا صح على كل الصفوف مش على الصفحة المعروضة بس. */
var PAGE_TABLES_ = {
  employees: 'Employees', leaveBalances: 'LeaveBalances', attendance: 'Attendance',
  payroll: 'Payroll', leaves: 'Leaves', requests: 'Requests', custody: 'Custody', documents: 'Documents'
};

function listPage_(ctx, body) {
  body = body || {};
  var key = String(body.table || '');
  var sheet = PAGE_TABLES_[key];
  if (!sheet) throw new Error('جدول غير معروف للترقيم: ' + key);
  var rows = readAll_(sheet);
  var q = String(body.q || '').trim().toLowerCase();

  /* نطاق المدير: فريقه بس — نفس قاعدة hrData */
  if (ctx && ctx.role === 'manager' && key !== 'employees') {
    var ids = teamIds_(readAll_('Employees'), ctx.user && ctx.user.employeeId);
    rows = rows.filter(function (r) { return ids[String(r.employeeId)]; });
  }

  if (body.employeeId) rows = rows.filter(function (r) { return String(r.employeeId) === String(body.employeeId); });

  if (key === 'employees') {
    /* الحالة الفعلية: الشيت ممكن يسيب status فاضي — المنتهي له endDate أو archivedAt.
       الفلتر لازم يعدّ بنفس القاعدة اللي الشاشة بتعرض بيها، وإلا العدد يطلع غلط. */
    var effStatus = function (e) {
      var st = String(e.status || '');
      if (st) return st;
      return (String(e.archivedAt || '') || String(e.endDate || '')) ? 'ended' : 'active';
    };
    /* اسم الإدارة للبحث والفرز — الجدول ممكن يخزّن id بس */
    var deptName = {};
    readAll_('Departments').forEach(function (d) { deptName[String(d.id)] = String(d.name || d.id || ''); });
    if (ctx && ctx.role === 'manager') {
      var tids = teamIds_(rows, ctx.user && ctx.user.employeeId);
      rows = rows.filter(function (e) { return tids[String(e.id)]; });
    }
    if (body.department) rows = rows.filter(function (e) { return String(e.department || '') === String(body.department); });
    if (body.status) rows = rows.filter(function (e) { return effStatus(e) === String(body.status); });
    if (body.excludeEnded) rows = rows.filter(function (e) { return effStatus(e) !== 'ended'; });
    if (q) {
      rows = rows.filter(function (e) {
        return [e.name, e.code, e.nationalId, e.phone, e.email, e.jobTitle,
          deptName[String(e.department || '')] || e.department].join(' ').toLowerCase().indexOf(q) >= 0;
      });
    }
  } else {
    if (body.month) {
      var m = String(body.month);
      rows = rows.filter(function (r) {
        return String(r.month || r.date || r.fromDate || '').slice(0, 7) === m;
      });
    }
    if (body.year) rows = rows.filter(function (r) { return String(r.year || '') === String(body.year); });
    if (body.typeCode) rows = rows.filter(function (r) { return String(r.typeCode || r.type || '') === String(body.typeCode); });
    if (body.status) rows = rows.filter(function (r) { return String(r.status || '') === String(body.status); });
    if (q) {
      rows = rows.filter(function (r) {
        return [r.employeeName, r.employeeId, r.note, r.subject, r.title, r.reason].join(' ').toLowerCase().indexOf(q) >= 0;
      });
    }
  }

  /* الفرز: مفتاح واحد واتجاه، ولو المفتاح مش موجود نرجع للترتيب الأصلي */
  var sortKey = String(body.sort || '').trim();
  if (sortKey) {
    var dir = String(body.dir || 'asc').toLowerCase() === 'desc' ? -1 : 1;
    /* الفرز على اسم الإدارة مش على الـid، والحالة على الحالة الفعلية */
    var deptMap = {};
    if (key === 'employees' && (sortKey === 'department' || sortKey === 'status')) {
      readAll_('Departments').forEach(function (d) { deptMap[String(d.id)] = String(d.name || d.id || ''); });
    }
    var sortVal = function (r) {
      if (sortKey === 'department') return deptMap[String(r.department || '')] || String(r.department || '');
      if (sortKey === 'status') {
        var st = String(r.status || '');
        return st || ((String(r.archivedAt || '') || String(r.endDate || '')) ? 'ended' : 'active');
      }
      return r[sortKey];
    };
    rows = rows.slice().sort(function (a, b) {
      var x = sortVal(a), y = sortVal(b);
      if (typeof x === 'number' || typeof y === 'number') return (Number(x) || 0) - (Number(y) || 0) > 0 ? dir : ((Number(x) || 0) - (Number(y) || 0) < 0 ? -dir : 0);
      var sx = String(x == null ? '' : x), sy = String(y == null ? '' : y);
      return sx.localeCompare(sy) * dir;
    });
  }

  var total = rows.length;
  var size = Number(body.pageSize) || 50;
  if (!isFinite(size) || size < 5) size = 50;
  if (size > 200) size = 200;
  var pages = Math.max(1, Math.ceil(total / size));
  var page = Number(body.page) || 1;
  if (!isFinite(page) || page < 1) page = 1;
  if (page > pages) page = pages;
  var start = (page - 1) * size;

  var out = rows.slice(start, start + size);
  /* نفس حجب الرواتب اللي في hrData: المدير والموظف مايشوفوش رواتب غيرهم */
  if (key === 'employees' && ctx && (ctx.role === 'manager' || ctx.role === 'employee')) {
    var meId = String((ctx.user && ctx.user.employeeId) || '');
    out = out.map(function (e) {
      if (String(e.id) === meId) return e;
      var c = {};
      Object.keys(e).forEach(function (k) { if (['basicSalary', 'allowances', 'bankAccount', 'salary'].indexOf(k) < 0) c[k] = e[k]; });
      return c;
    });
  }

  return { ok: true, table: key, page: page, pageSize: size, pages: pages, total: total, rows: out, schemaVersion: 10 };
}

function hrData_(ctx, parts) {
  var data = hrDataAll_(parts);
  /* صلاحيات الجلسة — باسم مختلف عن جدول Permissions اللي بيرجع في نفس الرد */
  if (ctx && ctx.owner) data.myPermissions = ['*'];
  else if (ctx && ctx.role) data.myPermissions = (ROLE_GROUPS[ctx.role] || []).concat(userGrants_(ctx.user));
  /* مصفوفة الأدوار — سياسة، مش بيانات موظفين: عشان شاشة الصلاحيات تقراها من السيرفر
     بدل ما تكررها في الواجهة وتفترق عنها مع الوقت */
  data.roleMatrix = { labels: ROLE_LABEL_AR, roles: ROLE_GROUPS, myRole: (ctx && ctx.role) || "owner" };
  if (!ctx || !ctx.role || ctx.owner) return data;
  var allow = ROLE_DATA[ctx.role] || [];
  if (allow.indexOf('*') >= 0) return data;
  Object.keys(HRDATA_KEY_DOMAIN).forEach(function (k) {
    if (allow.indexOf(HRDATA_KEY_DOMAIN[k]) < 0) delete data[k];
  });
  data.trimmedForRole = ctx.role;
  /* المدير المباشر بيشوف فريقه بس — نفس القاعدة على كل جدول بيخص الموظف */
  if (ctx.role === 'manager') {
    var ids = teamIds_(data.employees || [], ctx.user && ctx.user.employeeId);
    var keep = function (x) { return ids[String(x.employeeId)]; };
    data.employees = (data.employees || []).filter(function (e) { return ids[String(e.id)]; });
    ['leaves', 'permissions', 'missions', 'requests', 'attendance', 'documents', 'custody',
      'trainingEnrollments', 'reviews', 'objectives', 'onboardingTasks', 'leaveBalances'].forEach(function (k) {
      if (data[k]) data[k] = data[k].filter(keep);
    });
    data.scope = { role: 'manager', employeeId: (ctx.user && ctx.user.employeeId) || '', teamSize: Object.keys(ids).length };
  }
  /* المدير والموظف: بيانات الراتب المالية مش بتوصلهم في hrData — بس سجلهم هم */
  if (ctx.role === 'manager' || ctx.role === 'employee') {
    var meId = String((ctx.user && ctx.user.employeeId) || '');
    var SALARY_COLS = ['basicSalary', 'allowances', 'bankAccount', 'salary'];
    (data.employees || []).forEach(function (e) {
      if (String(e.id) === meId) return;
      SALARY_COLS.forEach(function (k) { if (e[k] !== undefined) delete e[k]; });
    });
  }
  return data;
}

function hrDataAll_(parts) {
  var want = null;
  if (parts && parts.length) { want = {}; parts.forEach(function (k) { want[String(k)] = true; }); }
  function w(k) { return !want || want[k]; }
  var emps = (w('employees') || w('departments')) ? readAll_('Employees') : [];
  var depts = (w('employees') || w('departments')) ? readAll_('Departments') : [];
  /* جدول الإدارات فاضي والموظفين فيهم أسماء أقسام: نبني الإدارات من الأسماء
     عشان التوزيع والفلتر والتقارير يقرأوا من نفس المصدر */
  if (!depts.length) {
    var seen = {}, out = [];
    emps.forEach(function (e) {
      var nm = String(e.department || '').trim();
      if (!nm || seen[nm]) return;
      seen[nm] = true;
      out.push({ id: nm, name: nm, derived: true, employeesCount: 0 });
    });
    if (out.length) {
      emps.forEach(function (e) {
        var d = out.filter(function (x) { return x.id === String(e.department || '').trim(); })[0];
        if (d) d.employeesCount++;
      });
      /* مزامنة: نزرع الإدارات في الشيت مرة واحدة عشان الاختيارات والفلتر يشتغلوا */
      try {
        out.forEach(function (d) {
          appendRow_('Departments', { id: d.id, name: d.name, managerId: '', parentId: '', notes: 'اتبنى من أقسام الموظفين', createdAt: new Date().toISOString() });
        });
      } catch (e) {}
      depts = out;
    }
  }
  var out = { ok: true, schemaVersion: 10 };
  function put(k, fn) { if (w(k)) out[k] = fn(); }
  put('employees', function () { return emps; });
  put('departments', function () { return depts; });
  put('attendance', function () { return readAll_('Attendance'); });
  put('leaves', function () { return readAll_('Leaves'); });
  put('payroll', function () { return readAll_('Payroll'); });
  put('reviews', function () { return readAll_('Reviews'); });
  put('requests', function () { return readAll_('Requests'); });
  put('penalties', function () { return readAll_('Penalties'); });
  put('grievances', function () { return readAll_('Grievances'); });
  put('trainings', function () { return readAll_('Trainings'); });
  put('trainingEnrollments', function () { return readAll_('TrainingEnrollments'); });
  put('custody', function () { return readAll_('Custody'); });
  put('onboardingTasks', function () { return readAll_('OnboardingTasks'); });
  put('objectives', function () { return readAll_('Objectives'); });
  put('leaveTypes', function () { return leaveTypeRows_(); });
  put('leaveGroups', function () { return leaveGroupRows_(); });
  put('leaveBalances', function () { return readAll_('LeaveBalances'); });
  put('holidays', function () { return holidayRows_(); });
  put('approvalSteps', function () { return approvalRows_(); });
  put('loans', function () { return readAll_('Loans'); });
  put('letterTemplates', function () { return letterTemplateRows_(); });
  put('letters', function () { return readAll_('Letters'); });
  put('reviewCycles', function () { return reviewCycleRows_().map(function (c) { return merge_(c, { progress: cycleProgress_(c.id) }); }); });
  put('settings', function () { return settingRows_(); });
  put('shifts', function () { return shiftRows_(); });
  put('permissions', function () { return readAll_('Permissions'); });
  put('missions', function () { return readAll_('Missions'); });
  put('documents', function () { return readAll_('Documents'); });
  put('jobs', function () { return readAll_('Jobs'); });
  put('candidates', function () { return readAll_('Candidates'); });
  put('logs', function () { return readAll_('Logs'); });
  put('accounts', function () { seedAccounts_(); return readAll_('Accounts'); });
  put('postingMap', function () { return readAll_('PostingMap'); });
  put('reportDefs', function () { return readAll_('ReportDefs'); });
  put('devices', function () { return readAll_('Devices'); });
  put('deviceSyncLog', function () { return readAll_('DeviceSyncLog'); });
  put('skills', function () { seedSkills_(); return readAll_('Skills'); });
  put('skillScales', function () { seedSkills_(); return readAll_('SkillScales'); });
  put('employeeSkills', function () { return readAll_('EmployeeSkills'); });
  put('jobSkills', function () { return readAll_('JobSkills'); });
  put('tasks', function () { return readAll_('Tasks'); });
  put('evalTemplates', function () { return readAll_('EvalTemplates'); });
  put('rewards', function () { return readAll_('Rewards'); });
  put('alertRules', function () { seedAlertRules_(); return readAll_('AlertRules'); });
  put('alertLog', function () { return readAll_('AlertLog').slice(0, 200); });
  put('alertSchedules', function () { seedAlertSchedules_(); return readAll_('AlertSchedules'); });
  put('roster', function () { return readAll_('Roster'); });
  put('transactions', function () { return readAll_('Transactions'); });
  put('currencies', function () { return readAll_('Currencies'); });
  put('dimensions', function () { return readAll_('Dimensions'); });
  out.capabilities = { reviewCycles: true, letters: true, expiryAlerts: true, payrollCompliance: true, loans: true, hr: true, payroll: true, performance: true, requests: true, reports: true, objectives: true, selfReview: true, auth: true, cases: true, documents: true, leavePolicy: true, balances: true, holidays: true, approvals: true };
  return out;
}

function numOr0_(v) {
  var n = Number(String(v === undefined || v === null ? '' : v).replace(/[^\d.-]/g, ''));
  return isNaN(n) ? 0 : n;
}

var ROLES = ['hr_admin', 'hr_manager', 'payroll_officer', 'recruiter', 'manager', 'employee'];
/* تصنيف كل أكشن إداري على نطاق صلاحية — بيستخدمه requireAction_ */
var ACTION_DOMAIN = {
  adminData: 'core',
  saveJob: 'recruitment',
  deleteJob: 'recruitment',
  saveCandidate: 'recruitment',
  deleteCandidate: 'recruitment',
  hrData: 'core',
  listPage: 'core',
  saveEmployee: 'employees',
  driveImportList: 'employees',
  driveImportFile: 'employees',
  deleteEmployee: 'employees',
  archiveEmployee: 'employees',
  restoreEmployee: 'employees',
  saveDepartment: 'departments',
  deleteDepartment: 'departments',
  saveAttendance: 'attendance',
  importAttendance: 'attendance',
  saveLeave: 'leaves',
  saveUser: 'users',
  saveDocument: 'documents',
  deleteDocument: 'documents',
  employeeDocuments: 'employees',
  settlement: 'employees',
  saveShift: 'attendance',
  deleteShift: 'attendance',
  savePermission: 'attendance',
  decidePermission: 'attendance',
  saveMission: 'attendance',
  decideMission: 'attendance',
  listUsers: 'users',
  saveObjective: 'performance',
  deleteObjective: 'performance',
  deleteLeave: 'leaves',
  savePayroll: 'payroll',
  saveSalaryItem: 'payroll',
  salaryItems: 'payroll',
  deleteSalaryItem: 'payroll',
  seedSalaryItems: 'payroll',
  deletePayroll: 'payroll',
  deletePayrollRun: 'payroll',
  approvePayroll: 'payroll',
  payrollSettings: 'payroll',
  runPayroll: 'payroll',
  bankFile: 'payroll',
  saveLoan: 'payroll',
  deleteLoan: 'payroll',
  saveReview: 'performance',
  deleteReview: 'performance',
  savePenalty: 'relations', deletePenalty: 'relations', decideGrievance: 'relations', saveGrievance: 'relations',
  saveTraining: 'training', deleteTraining: 'training', enrollTraining: 'training', setEnrollmentStatus: 'training',
  saveCustody: 'assets', returnCustody: 'assets',
  saveOnboardingTask: 'onboarding', onboardingData: 'onboarding',
  saveRequest: 'requests',
  deleteRequest: 'requests',
  auditList: 'audit',
  auditTrail: 'audit',
  auditSummary: 'audit',
  auditPurge: 'audit',
  auditSettings: 'audit',
  listNotifications: 'audit',
  sendNotification: 'audit',
  runExpiryNotices: 'audit',
  leavePolicy: 'leaves',
  saveLeaveType: 'leaves',
  leaveGroups: 'leaves',
  assignLeaveGroup: 'leaves',
  punchLocations: 'attendance',
  savePunchLocation: 'attendance',
  deletePunchLocation: 'attendance',
  lateBrackets: 'payroll',
  saveLateBracket: 'payroll',
  deleteLateBracket: 'payroll',
  leaveMovements: 'leaves',
  saveLeaveMovement: 'leaves',
  leaveMovements: 'leaves',
  deleteLeaveMovement: 'leaves',
  balanceStatement: 'leaves',
  seedLeaveMovements: 'leaves',
  runMonthlyAccrual: 'leaves',
  saveLeaveGroup: 'leaves',
  deleteLeaveGroup: 'leaves',
  deleteLeaveType: 'leaves',
  saveHoliday: 'leaves',
  deleteHoliday: 'leaves',
  saveApprovalStep: 'leaves',
  deleteApprovalStep: 'leaves',
  saveSetting: 'settings',
  saveSettings: 'settings',
  uploadLogo: 'settings',
  uploadPhoto: 'employees',
  seedTestData: 'settings',
  purgeTestData: 'settings',
  adjustBalance: 'leaves',
  generateBalances: 'leaves',
  lettersData: 'letters',
  saveLetterTemplate: 'letters',
  issueLetter: 'letters',
  deleteLetter: 'letters',
  expiryAlerts: 'settings',
  cyclesData: 'performance',
  saveReviewCycle: 'performance',
  openCycle: 'performance',
  closeCycle: 'performance',
  submitManagerReview: 'performance',
  /* v11 */
  accountsData: 'settings', saveAccount: 'settings', deleteAccount: 'settings', savePostingMap: 'settings',
  payrollJournal: 'payroll', insuranceFile: 'payroll', payrollCheck: 'payroll',
  reportBuilderData: 'core', runReport: 'core', saveReportDef: 'core', deleteReportDef: 'core',
  screenLogList: 'audit', devicesData: 'attendance', saveDevice: 'attendance', deleteDevice: 'attendance',
  skillsData: 'performance', saveSkill: 'performance', deleteSkill: 'performance', saveSkillScale: 'performance',
  saveEmployeeSkill: 'performance', deleteEmployeeSkill: 'performance',
  saveJobSkill: 'performance', deleteJobSkill: 'performance',
  saveTask: 'performance', deleteTask: 'performance',
  perfData: 'performance', saveTemplate: 'performance', deleteTemplate: 'performance',
  saveReward: 'performance', decideReward: 'performance', deleteReward: 'performance',
  alertsData: 'audit', saveAlertRule: 'audit', alertTest: 'audit',
  saveAlertSchedule: 'audit', deleteAlertSchedule: 'audit',
  saveRosterCell: 'attendance', manualPunch: 'attendance',
  saveTransaction: 'payroll', deleteTransaction: 'payroll', importTransactions: 'payroll',
  saveCurrency: 'settings', deleteCurrency: 'settings', saveDimension: 'settings', deleteDimension: 'settings'
};

/* ---- الأدوار الإدارية فوق الـ PIN ----
   المالك (كلمة مرور اللوحة) = كل الصلاحيات.
   المستخدمون بأسماء (Users) بياخدوا نطاقات محددة بس.
   الأدوار الذاتية manager/employee مالهاش أي وصول لأكشنز اللوحة. */
var ROLE_DOMAINS = {
  hr_admin: ['*'],
  hr_manager: ['core', 'recruitment', 'employees', 'departments', 'attendance', 'leaves',
    'documents', 'requests', 'performance', 'letters', 'relations', 'training', 'assets', 'onboarding'],
  payroll_officer: ['core', 'payroll'],
  recruiter: ['core', 'recruitment'],
  manager: [],
  employee: []
};
/* ---- مجموعات الأكشنز: أدق من النطاق ----
   كل أكشن ليه مجموعة (مثال employees.write)، والدور بياخد مجموعات،
   والمستخدم ممكن يتأخدله مجموعة زيادة في عمود grants في جدول Users.
   الافتراضي إن HR مايقدرش يؤرشف أو يلمس الرواتب أو الإعدادات إلا بمنح صريح. */
var ACTION_GROUP = {};
var GROUP_OVERRIDE = {
  adminData: 'core.read', hrData: 'core.read', listPage: 'core.read', employeeDocuments: 'employees.read',
  driveImportList: 'employees.read', driveImportFile: 'employees.read',
  listUsers: 'users.read', saveUser: 'users.write',
  auditList: 'audit.read', auditTrail: 'audit.read', auditSummary: 'audit.read', auditSettings: 'audit.read',
  listNotifications: 'audit.read', sendNotification: 'audit.write', runExpiryNotices: 'audit.write',
  auditPurge: 'audit.purge',
  deleteEmployee: 'employees.archive', archiveEmployee: 'employees.archive', restoreEmployee: 'employees.archive',
  approvePayroll: 'payroll.approve', runPayroll: 'payroll.run', bankFile: 'payroll.bank', payrollSettings: 'payroll.settings',
  saveSetting: 'settings.write', saveSettings: 'settings.write', uploadLogo: 'settings.write', expiryAlerts: 'settings.read',
  leavePolicy: 'leaves.read', lettersData: 'letters.read', cyclesData: 'performance.read',
  settlement: 'employees.read',
  salaryItems: 'payroll.read', leaveMovements: 'leaves.read',
  accountsData: 'settings.read', payrollJournal: 'payroll.read', insuranceFile: 'payroll.read', payrollCheck: 'payroll.read',
  reportBuilderData: 'reports.read', runReport: 'reports.read', saveReportDef: 'reports.write', deleteReportDef: 'reports.write',
  screenLogList: 'audit.read', devicesData: 'attendance.read',
  skillsData: 'performance.read', perfData: 'performance.read',
  alertsData: 'audit.read'
};
Object.keys(ACTION_DOMAIN).forEach(function (a) {
  ACTION_GROUP[a] = GROUP_OVERRIDE[a] || (ACTION_DOMAIN[a] + '.write');
});

var ROLE_GROUPS = {
  hr_admin: ['*'],
  hr_manager: ['core.read', 'recruitment.write', 'employees.read', 'employees.write', 'departments.write',
    'attendance.write', 'leaves.write', 'leaves.read', 'documents.write', 'requests.write',
    'performance.write', 'performance.read', 'letters.write', 'letters.read',
    'relations.write', 'training.write', 'assets.write', 'onboarding.write',
    'reports.read', 'reports.write', 'attendance.read'],
  payroll_officer: ['core.read', 'employees.read', 'payroll.write', 'payroll.run', 'payroll.bank',
    'letters.read', 'payroll.read', 'reports.read', 'attendance.read'],
  recruiter: ['core.read', 'recruitment.write', 'employees.read'],
  /* المدير المباشر: بيقرا اللوحة، وبيوافق على إجازات وأذونات وطلبات فريقه بس.
     مفيش جزاءات ولا رواتب ولا إعدادات — دي قرارات مالك/HR. */
  manager: ['core.read', 'employees.read', 'leaves.write', 'attendance.write', 'requests.write'],
  employee: []
};

/* grants المستخدم: نص مفصول بفواصل أو JSON array */
function userGrants_(user) {
  var raw = user && user.grants;
  if (!raw) return [];
  if (Object.prototype.toString.call(raw) === '[object Array]') return raw.map(String);
  var txt = String(raw).trim();
  if (!txt) return [];
  if (txt.charAt(0) === '[') { try { return JSON.parse(txt).map(String); } catch (e) { return []; } }
  return txt.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
}

/* استثناءات فردية: أكشن معيّن يتضاف لدور من غير ما يفتح النطاق كله */
var ROLE_EXTRA_ACTIONS = {
  payroll_officer: ['lettersData', 'issueLetter'],
  recruiter: ['employeeDocuments']
};
/* قراءة بيانات اللوحة: كل دور بيشوف المفاتيح اللي محتاجها بس.
   ده منفصل عن صلاحية الكتابة — مسؤول الرواتب بيقرا الموظفين لكن مايعدّلهمش. */
var ROLE_DATA = {
  hr_admin: ['*'],
  hr_manager: ['employees', 'departments', 'attendance', 'shifts', 'permissions', 'missions',
    'leaves', 'leaveTypes', 'leaveBalances', 'holidays', 'approvalSteps',
    'reviews', 'objectives', 'reviewCycles', 'letters', 'letterTemplates',
    'documents', 'requests', 'jobs', 'candidates', 'logs', 'relations', 'training', 'assets', 'onboarding',
    'accounts', 'postingMap', 'reportDefs', 'devices', 'deviceSyncLog',
    'skills', 'skillScales', 'employeeSkills', 'jobSkills', 'tasks', 'evalTemplates', 'rewards',
    'roster', 'transactions', 'currencies', 'dimensions'],
  payroll_officer: ['employees', 'departments', 'attendance', 'payroll', 'loans', 'letters', 'letterTemplates',
    'accounts', 'postingMap', 'reportDefs'],
  recruiter: ['jobs', 'candidates', 'logs', 'departments'],
  manager: ['employees', 'departments', 'leaves', 'permissions', 'missions', 'requests',
    'attendance', 'leaveTypes', 'leaveBalances', 'approvalSteps', 'shifts', 'holidays', 'settings'],
  employee: []
};

var ROLE_LABEL_AR = {
  hr_admin: 'المالك', hr_manager: 'مدير موارد بشرية', payroll_officer: 'مسؤول رواتب',
  recruiter: 'مسؤول توظيف', manager: 'مدير مباشر', employee: 'موظف'
};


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

/* قراءات محتاجة «أي جلسة»: PIN المالك أو توكن مستخدم مسجّل — الزائر لأ */
function requireSession_(body) {
  if (body && body.pin) {
    requirePin_(body.pin);
    return { owner: true, role: 'hr_admin', user: { id: 'owner', name: 'المالك' } };
  }
  return requireUser_(body && body.token || '');
}

/* بوابة الأكشنز الإدارية: PIN المالك أو توكن مستخدم بنطاق يسمح بالإجراء.
   وبتسجّل الفاعل عشان سجل التغييرات يعرف مين عمل إيه. */
function requireAction_(body, action) {
  var domain = ACTION_DOMAIN[action];
  if (!domain) throw new Error('إجراء من غير تصنيف صلاحية: ' + action);
  if (body && body.pin) {
    requirePin_(body.pin);
    setAuditActor_({ id: 'owner', name: 'المالك', role: 'hr_admin' });
    return { owner: true, role: 'hr_admin', user: { id: 'owner', name: 'المالك' } };
  }
  var ctx = parseToken_(body && body.token || '');
  if (!ctx) throw new Error('الجلسة انتهت. سجّل دخول تاني.');
  var group = ACTION_GROUP[action] || domain;
  var allowed = (ROLE_GROUPS[ctx.role] || []).concat(userGrants_(ctx.user));
  var extra = ROLE_EXTRA_ACTIONS[ctx.role] || [];
  if (allowed.indexOf('*') < 0 && allowed.indexOf(group) < 0 && allowed.indexOf(domain) < 0 && extra.indexOf(action) < 0) {
    throw new Error('مالكش صلاحية للعملية دي (' + (ROLE_LABEL_AR[ctx.role] || ctx.role) + ' — ' + group + ').');
  }
  setAuditActor_({ id: ctx.user.id, name: ctx.user.name || ctx.user.email || '', role: ctx.role });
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

/* حد لمحاولات الدخول: 8 محاولات لكل حساب في ربع ساعة، و300 محاولة للساعة
   على مستوى الموقع كله. المفتاح عبارة عن بصمة مختصرة للهوية، مش البريد نفسه. */
function loginKey_(identity) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(identity || '').trim().toLowerCase(), Utilities.Charset.UTF_8);
  return raw.map(function (b) { return ('0' + (b & 0xFF).toString(16)).slice(-2); }).join('').slice(0, 16);
}

function checkLoginRate_(identity) {
  var cache = CacheService.getScriptCache();
  var k = 'login_' + loginKey_(identity);
  var n = Number(cache.get(k) || 0) + 1;
  cache.put(k, String(n), 900);
  if (n > 8) throw new Error('محاولات دخول كتير على نفس الحساب. استنى ربع ساعة وجرّب تاني.');
  var bucket = 'login_all_' + Utilities.formatDate(new Date(), 'GMT', 'yyyyMMddHH');
  var total = Number(cache.get(bucket) || 0) + 1;
  cache.put(bucket, String(total), 3700);
  if (total > 300) throw new Error('محاولات دخول كتير حاليًا. جرّب بعد شوية.');
}

function login_(identity, password) {
  if (!identity || !password) return { ok: false, error: 'اكتب البريد (أو الموبايل) وكلمة السر' };
  checkLoginRate_(identity);
  ensureAdminUser_();
  var key = String(identity).trim().toLowerCase();
  var user = readAll_('Users').filter(function (u) {
    return (String(u.email || '').toLowerCase() === key) || (phoneKey_(u.phone) && phoneKey_(u.phone) === phoneKey_(key));
  })[0];
  if (!user) {
    logAuthEvent_('login_failed', key, 'مستخدم غير موجود');
    return { ok: false, error: 'بيانات الدخول غير صحيحة' };
  }
  if (String(user.active) === 'false' || user.active === false) return { ok: false, error: 'الحساب موقوف. كلّم HR' };
  var ok = hashPass_(password, user.salt) === user.passHash;
  if (!ok) {
    /* توافق خلفي محدود: الـ PIN القديم بيفتح **أول دخول بس** لحساب HR اللي لسه
       ملوش كلمة سر أو ما دخلش قبل كده. بعد كده الحساب بيتقفل على كلمة السر. */
    var firstLogin = user.role === 'hr_admin' && !user.passHash && !user.lastLoginAt;
    if (firstLogin) {
      var pin = PropertiesService.getScriptProperties().getProperty('ADMIN_PIN') || '';
      if (pin) {
        var lockLeft = pinLockLeftMs_();
        if (lockLeft > 0) return { ok: false, error: 'الدخول مقفول مؤقتًا بعد محاولات خاطئة متكررة. جرّب تاني بعد ' + Math.ceil(lockLeft / 60000) + ' دقيقة.' };
        if (String(password) === pin) ok = true;
        else if (pinFailOnce_() === -1) {
          return { ok: false, error: 'الدخول اتقفل ' + PIN_LOCK_MINUTES + ' دقيقة بعد ' + PIN_MAX_TRIES + ' محاولات خاطئة.' };
        }
      }
    }
  }
  if (!ok) {
    logAuthEvent_('login_failed', key, 'كلمة سر غلط');
    return { ok: false, error: 'بيانات الدخول غير صحيحة' };
  }
  user.lastLoginAt = new Date().toISOString();
  updateRow_('Users', user);
  logAuthEvent_('login_ok', key, 'دخول ناجح');
  return { ok: true, token: makeToken_(user.id, user.role), user: publicUser_(user) };
}

/* سجل محاولات الدخول: بيتكتب في AuditLog بنفس آلية auditHook_ */
function logAuthEvent_(action, identity, note) {
  try {
    setAuditActor_({ id: 'auth', name: String(identity || '').slice(0, 80), role: 'auth' });
    auditHook_('Users', action, null, { id: loginKey_(identity), key: loginKey_(identity) },
      { source: 'login', note: String(note || '') });
  } catch (e) { /* السجل مايوقفش الدخول */ }
  finally { setAuditActor_(null); }
}

function saveUser_(u) {
  if (!u.name) throw new Error('اسم المستخدم مطلوب');
  if (ROLES.indexOf(u.role) < 0) throw new Error('دور غير صحيح');
  /* كلمة السر بتتحول لـhash قبل أي حذف — الكود القديم كان بيمسح rec.password الأول
     وبعدها بيقول «كلمة السر مطلوبة للمستخدم الجديد»، فمكانش ينفع يتعمل حساب جديد أصلًا. */
  var rawPass = u.password ? String(u.password) : '';
  var rec = merge_({}, u);
  delete rec.password;
  rec.updatedAt = new Date().toISOString();
  if (rec.id) {
    var cur = findRow_('Users', rec.id);
    if (!cur) throw new Error('المستخدم غير موجود');
    rec = merge_(cur, rec);
    if (rawPass) {
      rec.salt = rec.salt || Utilities.getUuid();
      rec.passHash = hashPass_(rawPass, rec.salt);
    }
    updateRow_('Users', rec);
  } else {
    if (!rec.email && !rec.phone) throw new Error('لازم بريد أو موبايل للدخول');
    if (!rawPass) throw new Error('كلمة السر مطلوبة للمستخدم الجديد');
    rec.id = uid_();
    rec.salt = Utilities.getUuid();
    rec.passHash = hashPass_(rawPass, rec.salt);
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
   ومكتوب جنبه «محتاج مراجعة من محاسب» لحد ما محاسب الشركة يراجعه.
   ===================================================================== */

var CACHE_ = {};

function cacheGet_(key, fn) {
  if (CACHE_[key] === undefined) CACHE_[key] = fn();
  return CACHE_[key];
}

function cacheClear_() { CACHE_ = {}; }

/* ==================== masar-people.js ==================== */
/* ===== مسار — الموظفين والإدارات والحضور + بيانات الموظف وفريق المدير =====
   ملف من مجموعة ملفات الباك-إند. كل الملفات بتتحط في نفس مشروع
   Apps Script وبتشارك نفس النطاق العام، فترتيب اللصق مش مهم. */

/* ===== تسوية نهاية الخدمة =====
   الأرقام كلها من الإعدادات: مكافأة (شهور × أجر شهري) + بدل إجازات متبقية
   + مرتب الشهر الأخير بالتناسب − السلف المتبقية. الشاشة بتعرض البنود زي ما هي. */
function settlementFor_(employeeId, endDate) {
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(employeeId); })[0];
  if (!emp) throw new Error('الموظف غير موجود');
  var end = String(endDate || emp.endDate || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(end)) throw new Error('تاريخ نهاية الخدمة مطلوب بصيغة YYYY-MM-DD');
  var hire = String(emp.hireDate || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(hire)) throw new Error('تاريخ التعيين مش مسجل — من غيره مفيش خدمة تتحسب');
  if (end < hire) throw new Error('تاريخ نهاية الخدمة قبل تاريخ التعيين');

  function r2(n) { return Math.round(n * 100) / 100; }

  /* الأجر الشهري: من بنود المرتب لو فيها بند أساسي، وإلا من ملف الموظف */
  var items = salaryItemsFor_(employeeId);
  var hasBasic = items.some(function (it) { return String(it.kind) === 'basic'; });
  var totals = hasBasic ? salaryTotalsFromItems_(items) : null;
  var basic = hasBasic ? totals.basic : numOr0_(emp.basicSalary);
  var allowances = hasBasic ? totals.allowances : numOr0_(emp.allowances);
  var monthly = r2(basic + allowances);

  /* الخدمة: سنين كاملة (الكسر مش بيدخل في المكافأة) */
  var years = (new Date(end + 'T00:00:00Z') - new Date(hire + 'T00:00:00Z')) / (365.25 * 86400000);
  var fullYears = Math.floor(years);

  var first5 = settingNum_('settlement.gratuity.first5Months', 0.5);
  var after5 = settingNum_('settlement.gratuity.after5Months', 1);
  var minYears = settingNum_('settlement.gratuity.minYears', 1);
  var gratuityMonths = 0;
  if (fullYears >= minYears) {
    gratuityMonths = Math.min(fullYears, 5) * first5 + Math.max(0, fullYears - 5) * after5;
  }
  var gratuity = r2(gratuityMonths * monthly);

  /* بدل الإجازات المتبقية (السنوي) بأجر اليوم */
  var year = end.slice(0, 4);
  var bal = balanceFor_(employeeId, year, 'annual') || {};
  var leaveDays = numOr0_(bal.remaining);
  var basis = settingNum_('settlement.dailyWageBasis', 30) || 30;
  var dailyWage = r2(monthly / basis);
  var leavePayout = r2(leaveDays * monthly / basis);

  /* السلف المتبقية */
  var loanOutstanding = 0, loanIds = [];
  readAll_('Loans').filter(function (l) {
    return String(l.employeeId) === String(employeeId) && String(l.status) === 'active';
  }).forEach(function (l) {
    var amount = numOr0_(l.amount);
    var count = numOr0_(l.installments);
    var paid = numOr0_(l.paidInstallments);
    var monthlyInst = numOr0_(l.monthlyDeduction) || (count ? amount / count : 0);
    var left = Math.max(0, amount - (paid * monthlyInst));
    if (left > 0) { loanOutstanding += left; loanIds.push(l.id); }
  });
  loanOutstanding = r2(loanOutstanding);

  /* مرتب الشهر الأخير بالتناسب: لو نهاية الخدمة في نص الشهر */
  var month = end.slice(0, 7);
  var monthEnd = (function (m) {
    var p = m.split('-');
    var d = new Date(Date.UTC(Number(p[0]), Number(p[1]), 0));
    return Utilities.formatDate(d, 'UTC', 'yyyy-MM-dd');
  })(month);
  var workDaysPerMonth = payrollNum_('payroll.workDaysPerMonth', 26) || 26;
  var partial = end < monthEnd;
  var workedDays = partial ? workingDays_(month + '-01', end).days : workDaysPerMonth;
  /* مرتب الشهر الأخير بيتصرف من مسير الشهر نفسه (سطر بالتناسب)، مش من التسوية —
     عشان ما يتدفعش مرتين. التسوية بتقول الشهر اللي بيتصرف فيه. */
  var payrollHasLine = readAll_('Payroll').some(function (r) {
    return String(r.employeeId) === String(employeeId) && String(r.month) === month;
  });

  var total = r2(gratuity + leavePayout - loanOutstanding);
  return {
    ok: true, employeeId: emp.id, employeeName: emp.name, employeeCode: emp.code || '',
    hireDate: hire, endDate: end,
    serviceYears: Math.round(years * 100) / 100, fullYears: fullYears,
    monthlyWage: monthly, basic: r2(basic), allowances: r2(allowances), dailyWage: dailyWage,
    gratuityMonths: gratuityMonths, gratuity: gratuity,
    leaveDays: leaveDays, leavePayout: leavePayout,
    partialMonth: partial ? month : '', workedDays: partial ? workedDays : 0,
    workDaysPerMonth: workDaysPerMonth,
    payrollMonth: month, payrollHasLine: payrollHasLine,
    loanOutstanding: loanOutstanding, loanIds: loanIds,
    total: total,
    rule: 'مكافأة نهاية الخدمة: ' + (first5 === 1 ? 'شهر' : first5 + ' شهر') + ' عن كل سنة من أول 5 سنين' +
      ' + ' + (after5 === 1.5 ? 'شهر ونص' : after5 + ' شهر') + ' عن كل سنة بعدها. القاعدة دي من إعدادات الشركة — راجعها مع محاسب',
    note: (partial
      ? 'مرتب الشهر الأخير (' + workedDays + ' يوم عمل من ' + workDaysPerMonth + ') بيتصرف من مسير ' + month + '، مش من التسوية — عشان ما يتدفعش مرتين'
      : 'الشهر الأخير كامل — مفيش مرتب جزئي')
  };
}

function saveEmployee_(employee) {
  if (!employee.name) throw new Error('اسم الموظف مطلوب');
  var rec = merge_({}, employee);
  if (rec.basicSalary !== '' && numOr0_(rec.basicSalary) < 0) throw new Error('الراتب لا يمكن أن يكون سالبًا');
  if (!rec.status) rec.status = 'active';
  if (['active', 'on_leave', 'ended'].indexOf(rec.status) < 0) throw new Error('حالة موظف غير صحيحة');
  if (rec.exitReason && ['resignation', 'termination', 'contract_end'].indexOf(String(rec.exitReason)) < 0) throw new Error('سبب إنهاء الخدمة غير صحيح');
  var allEmp = readAll_('Employees');
  var selfId = String(rec.id || '');
  function other(fn) {
    return allEmp.filter(function (x) { return String(x.id) !== selfId && fn(x); })[0];
  }
  /* الكود: مطلوب وفريد — الكود القديم كان EMP-<عدد الصفوف> وكان بيتصادم مع MSR-### */
  var code = String(rec.code || '').trim();
  if (!code && selfId) code = String((findRow_('Employees', selfId) || {}).code || '');
  if (!code) throw new Error('كود الموظف مطلوب');
  rec.code = code;
  var codeClash = other(function (x) { return String(x.code || '').trim().toLowerCase() === code.toLowerCase(); });
  if (codeClash) throw new Error('الكود ' + code + ' مستخدم بالفعل للموظف ' + codeClash.name);
  /* الرقم القومي فريد */
  if (String(rec.nationalId || '').trim()) {
    var natClash = other(function (x) { return String(x.nationalId || '').trim() === String(rec.nationalId).trim(); });
    if (natClash) throw new Error('الرقم القومي مسجل بالفعل للموظف ' + natClash.name);
  }
  /* الموبايل والإيميل: تحذير مش منع */
  var warns = [];
  if (String(rec.phone || '').trim()) {
    var ph = other(function (x) { return String(x.phone || '').trim() === String(rec.phone).trim(); });
    if (ph) warns.push('الموبايل ده مسجل للموظف ' + ph.name);
  }
  if (String(rec.email || '').trim()) {
    var em = other(function (x) { return String(x.email || '').trim().toLowerCase() === String(rec.email).trim().toLowerCase(); });
    if (em) warns.push('الإيميل ده مسجل للموظف ' + em.name);
  }
  if (!rec.id) {
    rec.id = uid_();
    rec.createdAt = new Date().toISOString();
    rec.updatedAt = rec.createdAt;
    appendRow_('Employees', rec);
  } else {
    var current = findRow_('Employees', rec.id);
    if (!current) throw new Error('الموظف غير موجود');
    var oldGroupCode = String(current.leaveGroupCode || '');
    rec = merge_(current, employee);
    rec.updatedAt = new Date().toISOString();
    updateRow_('Employees', rec);
    /* تغيير المجموعة وسط السنة بيقسّم الاستحقاق */
    if (String(rec.leaveGroupCode || '') !== oldGroupCode) {
      var split = splitLeaveGroupAccrual_(rec, oldGroupCode, rec.leaveGroupCode, employee.groupChangeDate || rec.groupChangeDate || '');
      if (split.created) warns.push('اتسجل استحقاق جزئي لـ' + split.created + ' نوع بعد تغيير المجموعة');
    }
  }
  return { employee: rec, warnings: warns };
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

/* الإضافي من نمط الوردية: أي شغل أطول من النمط (8/9/12) بيتحسب دقايق إضافي */
function minutesOfTime_(t) {
  var m = String(t || '').match(/^(\d{1,2}):(\d{2})/);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}
function overtimeMinutesFor_(shift, checkIn, checkOut) {
  var a = minutesOfTime_(checkIn), b = minutesOfTime_(checkOut);
  if (a === null || b === null) return 0;
  if (b <= a) b += 24 * 60; /* وردية ليلية */
  var worked = b - a - numOr0_(shift && shift.breakMinutes);
  var pattern = numOr0_(shift && shift.patternHours) || 8;
  var extra = worked - pattern * 60;
  return extra > 0 ? Math.round(extra) : 0;
}
/* الشيت بيحوّل «16:00» لقيمة وقت، وبترجع لنا ISO تاريخ 1899 — لازم نرجّعها HH:MM
   بتوقيت الشيت نفسه (توقيت القاهرة) عشان الشاشة ما تعرضش 1899-12-30T13:54:51Z. */
function timeStr_(v) {
  if (v === null || v === undefined || v === '') return '';
  var s = String(v);
  if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(s)) return ('0' + s).slice(-5).slice(0, 5);
  var iso = s.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!iso) return s;
  var tz = 'Africa/Cairo';
  try {
    if (typeof Session !== 'undefined' && Session && Session.getScriptTimeZone) {
      var maybeTz = Session.getScriptTimeZone();
      if (typeof maybeTz === 'string' && /^[A-Za-z]+\/[A-Za-z_]+$/.test(maybeTz)) tz = maybeTz;
    }
  } catch (e) {}
  var d = new Date(s);
  /* Intl الأول: بيحسب فرق التوقيت التاريخي صح (القاهرة 1899 = +2:05:09) وبيشتغل في V8 وNode */
  try {
    var intl = d.toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false });
    if (/^\d{2}:\d{2}$/.test(String(intl))) return String(intl);
  } catch (e) {}
  try {
    var out = Utilities.formatDate(d, tz, 'HH:mm');
    if (/^\d{2}:\d{2}$/.test(String(out))) return String(out);
  } catch (e) {}
  /* لو مفيش Utilities (اختبارات) نرجّع الوقت زي ما هو بدل ما نكسر الشاشة */
  return s;
}
function shiftRows_() {
  return readAll_('Shifts').map(function (row) {
    var c = merge_({}, row);
    ['startTime', 'endTime', 'breakStart', 'breakEnd'].forEach(function (k) {
      if (c[k] !== undefined && c[k] !== '') c[k] = timeStr_(c[k]);
    });
    return c;
  });
}

function shiftOfEmp_(emp) {
  var sh = shiftRows_().filter(function (x) { return String(x.id) === String(emp && emp.shiftId); })[0];
  return sh || null;
}

/* المواعيد المتوقعة من الوردية المسندة: بداية ونهاية الدوام + سماح التأخير.
   الوردية اللي بتعدي منتصف الليل (16:00–00:00 أو 00:00–08:00) نهايتها بتتحسب
   في اليوم اللي بعده، عشان ما تتحسبش يومين ولا تتقال عليها «خروج مبكر». */
function shiftExpect_(shift) {
  if (!shift) return null;
  var st = minutesOfTime_(shift.startTime), en = minutesOfTime_(shift.endTime);
  if (st === null || en === null) return null;
  var endNextDay = en <= st;
  if (endNextDay) en += 24 * 60;
  return { start: st, end: en, endNextDay: endNextDay, grace: numOr0_(shift.graceMinutes), breakMinutes: numOr0_(shift.breakMinutes) };
}

/* التأخير = الحضور بعد (بداية الوردية + السماح). الخروج المبكر = الانصراف قبل نهاية الوردية. */
function attendanceAgainstShift_(shift, checkIn, checkOut) {
  var ex = shiftExpect_(shift);
  var out = { minutesLate: 0, earlyLeaveMinutes: 0, expectedStart: '', expectedEnd: '', shiftName: (shift && shift.name) || '' };
  if (!ex) return out;
  out.expectedStart = String(shift.startTime || '');
  out.expectedEnd = String(shift.endTime || '');
  var a = minutesOfTime_(checkIn);
  if (a !== null) {
    var late = a - (ex.start + ex.grace);
    out.minutesLate = late > 0 ? Math.round(late) : 0;
  }
  var b = minutesOfTime_(checkOut);
  if (b !== null) {
    /* الانصراف بعد منتصف الليل بس هو اللي بيتزاد له يوم (00:20 لوردية 16–00).
       انصراف 23:30 مش بعد منتصف الليل — ده خروج مبكر 30 دقيقة. */
    if (b < ex.start) b += 24 * 60;
    var early = ex.end - b;
    out.earlyLeaveMinutes = early > 0 ? Math.round(early) : 0;
  }
  return out;
}

function saveAttendance_(record) {
  if (!record.employeeId) throw new Error('الموظف مطلوب');
  if (!record.date) throw new Error('التاريخ مطلوب');
  var allowed = ['present', 'late', 'absent', 'leave', 'holiday', 'remote', 'permission', 'mission'];
  if (allowed.indexOf(record.status) < 0) throw new Error('حالة حضور غير صحيحة');
  var existing = readAll_('Attendance').filter(function (r) {
    return r.employeeId === record.employeeId && String(r.date).slice(0, 10) === String(record.date).slice(0, 10);
  })[0];
  var rec = merge_(existing || {}, record);
  rec.minutesLate = numOr0_(rec.minutesLate);
  try {
    var aemp = findEmp_(rec.employeeId);
    var ash = shiftOfEmp_(aemp);
    var worked = (rec.status === 'present' || rec.status === 'late' || rec.status === 'remote');
    rec.overtimeMinutes = worked ? overtimeMinutesFor_(ash, rec.checkIn, rec.checkOut) : 0;
    /* التأخير والخروج المبكر على مواعيد الوردية المسندة، مش على 9–5 ثابتة */
    if (worked && ash) {
      var exp = attendanceAgainstShift_(ash, rec.checkIn, rec.checkOut);
      rec.expectedStart = exp.expectedStart;
      rec.expectedEnd = exp.expectedEnd;
      rec.shiftName = exp.shiftName;
      rec.minutesLate = exp.minutesLate;
      rec.earlyLeaveMinutes = exp.earlyLeaveMinutes;
      if (rec.minutesLate > 0 && rec.status === 'present') rec.status = 'late';
    }
  } catch (e) {}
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

/* ---------- استيراد حضور بالجملة (ملف البصمة) ----------
   بياخد صفوف جاهزة من الشاشة، بيتحقق منها ويشيل التكرار على السيرفر،
   وبيكتب الجديد في كتابة واحدة. بيرجع نفس الأرقام اللي الشاشة بتعرضها:
   added / skipped / failed + قائمة الصفوف الفاشلة بأسبابها. */
function classifyAttendanceRows_(rows, employees, existingList, source) {
  var allowed = ['present', 'late', 'absent', 'leave', 'holiday', 'remote', 'permission', 'mission'];
  var byId = {}, byCode = {};
  (employees || []).forEach(function (e) {
    byId[String(e.id)] = e;
    if (e.code) byCode[String(e.code).trim().toLowerCase()] = e;
  });
  var existing = {};
  (existingList || []).forEach(function (r) {
    existing[String(r.employeeId) + '|' + String(r.date).slice(0, 10)] = r;
  });
  var seen = {};
  var adds = [], failures = [], skipped = 0, failed = 0;
  var now = new Date().toISOString();

  (rows || []).forEach(function (row, i) {
    var line = (row && row.line) || (i + 1);
    var code = String((row && row.code) || '').trim();
    var emp = byId[String((row && row.employeeId) || '')] || byCode[code.toLowerCase()] || null;
    var date = String((row && row.date) || '').slice(0, 10);
    var status = String((row && row.status) || 'present');
    var reason = '';
    if (!emp) reason = 'الكود مش مطابق لموظف: ' + (code || '—');
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) reason = 'تاريخ غير صحيح: ' + (date || '—');
    else if (allowed.indexOf(status) < 0) reason = 'حالة حضور غير معروفة: ' + status;
    else if (existing[emp.id + '|' + date]) reason = 'مسجل قبل كده — اتخطى';
    else if (seen[emp.id + '|' + date]) reason = 'مكرر جوه نفس الملف — اتخطى';

    if (reason) {
      if (reason.indexOf('اتخطى') >= 0) skipped++;
      else { failed++; failures.push({ line: line, code: code, date: date, reason: reason }); }
      return;
    }
    seen[emp.id + '|' + date] = 1;
    adds.push({
      id: uid_(), employeeId: emp.id, date: date, status: status,
      checkIn: String((row && row.checkIn) || ''), checkOut: String((row && row.checkOut) || ''),
      source: source || 'import', createdAt: now, updatedAt: now
    });
  });
  return { adds: adds, skipped: skipped, failed: failed, failures: failures, received: (rows || []).length };
}

/* ---------- استيراد حضور بالجملة (ملف البصمة) ----------
   بياخد صفوف جاهزة من الشاشة، بيتحقق منها ويشيل التكرار على السيرفر،
   وبيكتب الجديد في كتابة واحدة. بيرجع نفس الأرقام اللي الشاشة بتعرضها:
   added / skipped / failed + قائمة الصفوف الفاشلة بأسبابها. */
function importAttendance_(rows, source) {
  rows = (rows || []).slice(0, 1000);           /* سقف أمان لكل نداء */
  var res = classifyAttendanceRows_(rows, readAll_('Employees'), readAll_('Attendance'), source);
  if (res.adds.length) {
    var sh = sheet_('Attendance');
    var headers = headers_('Attendance', sh);
    var start = Math.max(sh.getLastRow() + 1, 2);
    sh.getRange(start, 1, res.adds.length, headers.length).setValues(res.adds.map(function (rec) {
      return headers.map(function (h) { return safeCell_(rec[h] !== undefined ? rec[h] : ''); });
    }));
  }
  cacheClear_();
  /* أثر واحد لكل نداء استيراد — مش سطر لكل صف، عشان الشيت مايتضخمش */
  auditHook_('Attendance', 'import', null,
    { id: 'attimp_' + Date.now(), key: 'import', code: 'import' },
    { source: source || 'import',
      note: 'استيراد حضور: ' + res.adds.length + ' اتضاف · ' + res.skipped + ' اتخطى · ' + res.failed + ' فشل · ' +
        'المصدر: ' + (source || 'import') + ' · اتقرأ ' + res.received });
  /* لازم نرجّع النتيجة: من غيرها السطور بتتكتب في الشيت والرد بيطلع فاضي،
     فالواجهة بتقول «0 اتضاف» بعد ترحيل ناجح. */
  return {
    ok: true,
    adds: res.adds,
    added: res.adds.length,
    skipped: res.skipped,
    failed: res.failed,
    failures: res.failures || [],
    received: res.received
  };
}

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
    payroll: mine(readAll_('Payroll')).filter(function (r) { return String(r.status || 'draft') !== 'draft'; }),
    objectives: mine(readAll_('Objectives')),
    reviews: mine(readAll_('Reviews')).map(function (r) {
      return { id: r.id, period: r.period, cycle: r.cycle, cycleId: r.cycleId, total: r.total, rating: r.rating, status: r.status,
        selfSubmittedAt: r.selfSubmittedAt, selfToken: r.selfToken, selfTotal: r.selfTotal,
        managerSubmittedAt: r.managerSubmittedAt, managerNote: r.managerNote,
        acknowledgedAt: r.acknowledgedAt, employeeComment: r.employeeComment };
    }),
    requests: mine(readAll_('Requests')),
    leaveTypes: leaveTypeRows_().filter(function (t) { return String(t.active) !== 'false'; }),
    balances: (function () {
      var y = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy');
      return leaveTypeRows_().filter(function (t) { return String(t.active) !== 'false'; })
        .map(function (t) { return balanceFor_(empId, y, t.code); }).filter(Boolean);
    })(),
    holidays: holidayRows_().filter(function (h) {
      return String(h.date).slice(0, 4) === Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy');
    })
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
    pendingLeaves: readAll_('Leaves').filter(function (l) {
      if (!inTeam(l) || l.status !== 'pending') return false;
      var ch = chainOf_(l);
      return ch[stepIndexOf_(l)] === 'manager';
    }),
    pendingRequests: readAll_('Requests').filter(function (r) { return inTeam(r) && (r.status === 'open' || r.status === 'in_progress'); }),
    reviews: readAll_('Reviews').filter(inTeam)
  };
}

/* قرار إجازة من بوابة المدير أو الموظف نفسه (بالجلسة، مش بالـPIN) */

/* ==================== masar-leave.js ==================== */
/* ===== مسار — سياسات الإجازات: الأنواع، الأرصدة، العطلات، مسار الاعتماد، الإعدادات القانونية =====
   ملف من مجموعة ملفات الباك-إند. كل الملفات بتتحط في نفس مشروع
   Apps Script وبتشارك نفس النطاق العام، فترتيب اللصق مش مهم. */

function saveLeave_(leave, decision, level) {
  var rec = merge_({}, leave);
  if (!rec.id && !String(rec.substitute || '').trim()) {
    throw new Error('اختار من ينوب عنك في العمل قبل حفظ الطلب');
  }
  if (rec.id) {
    var current = findRow_('Leaves', rec.id);
    if (!current) throw new Error('طلب الإجازة غير موجود');
    rec = merge_(current, leave);
    rec.history = parseHistory_(current.history);
    if (decision) {
      if (['approved', 'rejected'].indexOf(decision) < 0) throw new Error('قرار غير صحيح');
      var chain = chainOf_(rec);
      var idx = stepIndexOf_(rec);
      if (idx >= chain.length) throw new Error('الطلب مقفول خلاص');
      var step = chain[idx];
      var now = new Date().toISOString();
      var actor = leave.decidedBy || stepLabel_(step);
      if (decision === 'rejected') {
        rec.status = 'rejected';
        rec.rejectedAt = now;
        rec.rejectedBy = actor;
        rec.rejectedStep = step;
        if (step === 'manager') { rec.managerStatus = 'rejected'; rec.managerBy = actor; rec.managerAt = now; }
        else { rec.hrStatus = 'rejected'; rec.hrBy = actor; rec.hrAt = now; }
        rec.decidedAt = now;
        rec.decidedBy = actor;
        rec.currentStep = '';
      } else {
        if (step === 'manager') { rec.managerStatus = 'approved'; rec.managerBy = actor; rec.managerAt = now; }
        else { rec.hrStatus = 'approved'; rec.hrBy = actor; rec.hrAt = now; }
        rec.stepIndex = idx + 1;
        rec.status = rec.stepIndex >= chain.length ? 'approved' : 'pending';
        rec.currentStep = rec.status === 'pending' ? (chain[rec.stepIndex] || '') : '';
        if (rec.status === 'approved') { rec.decidedAt = now; rec.decidedBy = actor; }
      }
      rec.steps = chain.join('|');
      rec.history.push({ level: step, status: decision, by: actor, at: now, step: idx + 1 });
      updateRow_('Leaves', rec);
      if (rec.status === 'approved') { ensureLeaveMovement_(rec); ensureCasualDeduction_(rec); }
      cacheClear_();
      return rec;
    }
    updateRow_('Leaves', rec);
    return rec;
  }
  if (!rec.employeeId) throw new Error('الموظف مطلوب');
  if (!rec.fromDate || !rec.toDate) throw new Error('تاريخ البداية والنهاية مطلوبين');
  var type = leaveTypeOf_(rec.type || 'annual');
  if (!type) throw new Error('نوع إجازة غير معروف');
  if (String(type.active) === 'false') throw new Error('نوع الإجازة ده موقوف');
  /* الموظف بيشوف أنواع مجموعته بس */
  var emp = findEmp_(rec.employeeId);
  var allowedTypes = leaveTypesForEmployee_(emp).map(function (t) { return String(t.code); });
  if (allowedTypes.length && allowedTypes.indexOf(String(type.code)) < 0) {
    throw new Error('نوع الإجازة ده مش ضمن مجموعة إجازاتك — كلّم HR');
  }
  /* الأيام: أيام عمل بعد استبعاد الراحة والعطلات، أو أيام تقويمية حسب إعداد النوع */
  var calc = workingDays_(rec.fromDate, rec.toDate);
  var counted = leaveDaysFor_(type, calc);
  if (counted <= 0) throw new Error('المدة كلها عطلات أو راحة أسبوعية — مفيش يوم يتحسب');
  rec.workDays = calc.days;
  rec.calendarDays = calc.calendar;
  rec.days = counted;
  rec.type = type.code;
  /* حد المرات في الخدمة (وضع / حج) */
  var maxTimes = numOr0_(type.maxTimes);
  if (maxTimes) {
    var prevSame = readAll_('Leaves').filter(function (l) {
      return String(l.employeeId) === String(rec.employeeId) && String(l.type) === String(type.code) && l.status === 'approved';
    }).length;
    if (prevSame >= maxTimes) throw new Error('النوع ده اتاخد ' + prevSame + ' مرة، والحد الأقصى ' + maxTimes);
  }
  /* شروط النوع: الجنس، أقل/أقصى مدة، عدد الطلبات في الشهر، والرصيد السالب */
  var bal = balanceFor_(rec.employeeId, String(rec.fromDate).slice(0, 4), type.code);
  var monthKey = String(rec.fromDate).slice(0, 7);
  var requestsThisMonth = readAll_('Leaves').filter(function (l) {
    return String(l.employeeId) === String(rec.employeeId) && String(l.type) === String(type.code) &&
      l.status !== 'rejected' && String(l.fromDate).slice(0, 7) === monthKey;
  }).length;
  var gate = leaveTypeAllows_(type, {
    days: counted,
    gender: emp ? emp.gender : '',
    requestsThisMonth: requestsThisMonth,
    available: (bal && String(type.paid) === 'true' && type.code !== 'sick') ? bal.available : null,
    allowNegative: String(settingVal_('leave.allowNegative', 'false')) === 'true'
  });
  if (!gate.ok) throw new Error(gate.error);
  /* الوضع: 45 يومًا على الأقل بعد الولادة — الطلب بيترفض لو النهاية قبل كده */
  if (String(type.code) === 'maternity') {
    var postMin = numOr0_(type.postDeliveryMinDays) || settingNum_('leave.maternity.postDeliveryMinDays', 45);
    var delivery = String(rec.deliveryDate || '').slice(0, 10);
    if (delivery) {
      var minEnd = addDays_(delivery, postMin - 1);
      if (String(rec.toDate).slice(0, 10) < minEnd) {
        throw new Error('الوضع لازم يستمر ' + postMin + ' يومًا على الأقل بعد الولادة — آخر يوم مسموح من ' + minEnd + ' ولو مش ممكن، عدّل تاريخ النهاية');
      }
    } else if (counted < postMin) {
      throw new Error('مدة الوضع لازم تكون ' + postMin + ' يومًا على الأقل (المدة الحالية ' + counted + ')');
    }
  }
  /* مسار الاعتماد بيتحدد من جدول ApprovalSteps حسب النوع وعدد الأيام */
  var chain = approvalChain_('leave', type.code, calc.days);
  rec.steps = chain.steps.join('|');
  rec.stepIndex = 0;
  rec.currentStep = chain.steps[0];
  rec.slaHours = chain.slaHours;
  rec.slaDue = new Date(Date.now() + chain.slaHours * 3600000).toISOString();
  rec.approvalRule = chain.rule || '';
  rec.status = 'pending';
  rec.managerStatus = 'pending';
  rec.hrStatus = 'pending';
  rec.history = [{ level: 'request', status: 'pending', by: 'الموظف', at: new Date().toISOString() }];
  rec.id = uid_();
  rec.createdAt = new Date().toISOString();
  appendRow_('Leaves', rec);
  cacheClear_();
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

function decideLeave_(token, id, decision, level) {
  var ctx = requireUser_(token, ['manager', 'hr_admin']);
  var leave = readAll_('Leaves').filter(function (l) { return String(l.id) === String(id); })[0];
  if (!leave) return { ok: false, error: 'طلب الإجازة غير موجود' };
  if (leave.status === 'approved' || leave.status === 'rejected') return { ok: false, error: 'الطلب مقفول خلاص' };
  var chain = chainOf_(leave);
  var idx = stepIndexOf_(leave);
  if (idx >= chain.length) return { ok: false, error: 'الطلب مقفول خلاص' };
  var step = chain[idx];
  var actor = ctx.user.name || stepLabel_(step);
  if (ctx.role !== 'hr_admin') {
    var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(leave.employeeId); })[0];
    var mine = emp && (String(emp.managerId) === String(ctx.user.employeeId) ||
      (ctx.user.scope && String(emp.department) === String(ctx.user.scope)));
    if (!mine) return { ok: false, error: 'الطلب مش ضمن فريقك' };
    if (step !== 'manager') return { ok: false, error: 'الدور ده مش دورك — الطلب عند HR' };
  }
  /* HR يقدر يعتمد مكان المدير؛ بنسجّل إنه اتخطى عشان المسار يفضل مقروء */
  if (ctx.role === 'hr_admin' && step === 'manager' && decision === 'approved') {
    saveLeave_({ id: id, decidedBy: 'تخطّى المدير (' + actor + ')' }, 'approved', 'manager');
    var next = readAll_('Leaves').filter(function (l) { return String(l.id) === String(id); })[0];
    if (next && stepIndexOf_(next) < chainOf_(next).length) {
      return { ok: true, leave: saveLeave_({ id: id, decidedBy: actor }, decision, 'hr') };
    }
    return { ok: true, leave: next };
  }
  return { ok: true, leave: saveLeave_({ id: id, decidedBy: actor }, decision, step) };
}

/* =====================================================================
   كتالوج الخدمات والحالات — أي خدمة = صف في الكتالوج + حالة بخط زمني
   ===================================================================== */

var LEAVE_TYPE_DEFAULTS = [
  { code: 'annual', name: 'سنوية', paid: 'true', daysPerYear: 21, carryoverMax: 14, requiresDoc: 'false',
    minServiceMonths: 0, noticeDays: 0, maxTimes: 0, oncePerService: 'false', active: 'true', sortOrder: 1,
    note: 'ق. العمل 14/2025: 15 يومًا أول سنة (بتناسب بعد 6 شهور)، 21 من السنة التانية، 30 من 10 سنين أو سن 50، و45 لأصحاب الإعاقة. الشرائح في الإعدادات.' },
  { code: 'casual', name: 'عارضة', paid: 'true', daysPerYear: 7, carryoverMax: 0, requiresDoc: 'false',
    minServiceMonths: 0, noticeDays: 0, maxTimes: 0, oncePerService: 'false', active: 'true', sortOrder: 2,
    maxDaysPerRequest: 2, deductFrom: 'annual',
    note: 'ق. العمل 14/2025: 7 أيام في السنة، بحد أقصى يومين في المرة، وبتتخصم من الرصيد السنوي.' },
  { code: 'sick', name: 'مرضية', paid: 'true', daysPerYear: 360, carryoverMax: 0, requiresDoc: 'true',
    minServiceMonths: 3, noticeDays: 0, maxTimes: 0, oncePerService: 'false', active: 'true', sortOrder: 3,
    note: 'ق. العمل 14/2025: 3 شهور بأجر كامل، 6 شهور بـ85%، 3 شهور بـ75% لكل دورة 3 سنين خدمة. الشرائح في الإعدادات.' },
  { code: 'maternity', name: 'وضع', paid: 'true', daysPerYear: 120, carryoverMax: 0, requiresDoc: 'true',
    minServiceMonths: 0, noticeDays: 0, maxTimes: 3, oncePerService: 'false', active: 'true', sortOrder: 4,
    gender: 'female', postDeliveryMinDays: 45,
    note: 'ق. العمل 14/2025: 4 شهور (120 يومًا)، منها 45 يومًا على الأقل بعد الولادة، بشهادة طبية، وبحد أقصى 3 مرات.' },
  { code: 'paternity', name: 'أبوة', paid: 'true', daysPerYear: 1, carryoverMax: 0, requiresDoc: 'false',
    minServiceMonths: 0, noticeDays: 0, maxTimes: 3, oncePerService: 'false', active: 'true', sortOrder: 5, deductFrom: '',
    note: 'ق. العمل 14/2025: يوم واحد بأجر كامل، بحد أقصى 3 مرات، وما بيتخصمش من السنوي.' },
  { code: 'hajj', name: 'حج', paid: 'true', daysPerYear: 30, carryoverMax: 0, requiresDoc: 'true',
    minServiceMonths: 60, noticeDays: 30, maxTimes: 0, oncePerService: 'true', active: 'true', sortOrder: 6,
    note: 'سياسة شركة — مش حق قانوني في ق. العمل 14/2025. 30 يومًا مرة واحدة في الخدمة بعد 5 سنين.' },
  { code: 'exam', name: 'امتحانات', paid: 'true', daysPerYear: 10, carryoverMax: 0, requiresDoc: 'true',
    minServiceMonths: 12, noticeDays: 7, maxTimes: 0, oncePerService: 'false', active: 'true', sortOrder: 7,
    note: 'أيام امتحان للعاملين الدارسين. محتاج مراجعة من محاسب.' },
  { code: 'unpaid', name: 'بدون راتب', paid: 'false', daysPerYear: 0, carryoverMax: 0, requiresDoc: 'false',
    minServiceMonths: 0, noticeDays: 7, maxTimes: 0, oncePerService: 'false', active: 'true', sortOrder: 8,
    note: 'بموافقة صاحب العمل، مش حق تلقائي — بيخصم من الراتب. محتاج مراجعة من محاسب.' }
];

var APPROVAL_DEFAULTS = [
  { id: 'AP-leave-short', scope: 'leave', key: 'annual', minDays: 0, maxDays: 3, steps: 'manager', slaHours: 24, active: 'true',
    note: 'سنوية لحد 3 أيام: المدير المباشر بس.' },
  { id: 'AP-leave-long', scope: 'leave', key: 'annual', minDays: 4, maxDays: 0, steps: 'manager|hr', slaHours: 48, active: 'true',
    note: 'سنوية أكتر من 3 أيام: المدير المباشر ثم HR.' },
  { id: 'AP-leave-casual', scope: 'leave', key: 'casual', minDays: 0, maxDays: 0, steps: 'manager', slaHours: 24, active: 'true',
    note: 'عارضة: المدير المباشر بس.' },
  { id: 'AP-leave-sick', scope: 'leave', key: 'sick', minDays: 0, maxDays: 0, steps: 'manager|hr', slaHours: 24, active: 'true',
    note: 'مرضية: المدير ثم HR (شهادة طبية مطلوبة).' },
  { id: 'AP-leave-default', scope: 'leave', key: '', minDays: 0, maxDays: 0, steps: 'manager|hr', slaHours: 48, active: 'true',
    note: 'الافتراضي لأي نوع إجازة تاني.' }
];

var HOLIDAY_DEFAULTS = [
  { name: 'عيد الميلاد المجيد', date: '2026-01-07', type: 'official' },
  { name: 'عيد الشرطة', date: '2026-01-25', type: 'official' },
  { name: 'عيد تحرير سيناء', date: '2026-04-25', type: 'official' },
  { name: 'عيد العمال', date: '2026-05-01', type: 'official' },
  { name: 'عيد ثورة 30 يونيو', date: '2026-06-30', type: 'official' },
  { name: 'عيد الثورة', date: '2026-07-23', type: 'official' },
  { name: 'عيد القوات المسلحة', date: '2026-10-06', type: 'official' }
];

var SETTING_DEFAULTS = [
  { key: 'leave.workWeek', value: 'sun-thu', label: 'أسبوع العمل', note: 'الجمعة والسبت راحة أسبوعية. لو الشركة بتشتغل غير كده غيّرها هنا.' },
  /* قانون العمل 14/2025 (نافذ من 1 سبتمبر 2025) بدل 12/2003 — الشرائح دي بيانات مش كود،
     وHR تقدر تحط شرط تعاقدي أحسن من الحد القانوني من غير ما تلمس البرنامج. */
  { key: 'leave.annual.effectiveFrom', value: '2025-09-01', label: 'تاريخ نفاذ قواعد الإجازة السنوية', note: 'قانون العمل 14/2025.' },
  { key: 'leave.annual.tier1Days', value: 15, label: 'السنوية في أول سنة خدمة', note: 'ق. العمل 14/2025.' },
  { key: 'leave.annual.tier2Days', value: 21, label: 'السنوية من السنة التانية', note: 'ق. العمل 14/2025.' },
  { key: 'leave.annual.tier2FromYear', value: 2, label: 'بداية شريحة 21 يومًا (سنة الخدمة)', note: '' },
  { key: 'leave.annual.tier3Days', value: 30, label: 'السنوية من 10 سنين أو سن 50', note: 'ق. العمل 14/2025.' },
  { key: 'leave.annual.tier3FromYear', value: 10, label: 'بداية شريحة 30 يومًا (سنة الخدمة)', note: '' },
  { key: 'leave.annual.tier3FromAge', value: 50, label: 'بداية شريحة 30 يومًا (السن)', note: '' },
  { key: 'leave.annual.disabilityDays', value: 45, label: 'السنوية لأصحاب الإعاقة أو القزامة', note: 'ق. العمل 14/2025.' },
  { key: 'leave.annual.hazardExtraDays', value: 7, label: 'أيام إضافية للأعمال الخطرة/الضارة/النائية', note: 'ق. العمل 14/2025.' },
  { key: 'leave.annual.proRataMinMonths', value: 6, label: 'أقل مدة خدمة لقبول إجازة بالتناسب في أول سنة', note: 'أقل من كده مفيش استحقاق.' },
  { key: 'leave.annual.mustTakeDays', value: 15, label: 'أقل أيام لازم تاخد في السنة (منها 6 متصلة)', note: 'الموظف ما يقدرش يتنازل عن إجازته.' },
  { key: 'leave.annual.settleEveryYears', value: 3, label: 'أقصى مدة قبل تسوية الرصيد أو صرفه', note: '' },
  { key: 'leave.annual.days', value: 21, label: 'أيام الإجازة السنوية (مرجع قديم)', note: 'بيُستخدم لو الشرائح فوق مش مضبوطة.' },
  { key: 'leave.annual.longServiceYears', value: 10, label: 'سنين الخدمة اللي بترفع السنوية', note: 'محتاج مراجعة من محاسب.' },
  { key: 'leave.annual.daysLongService', value: 30, label: 'السنوية بعد المدة الطويلة أو سن 50', note: 'محتاج مراجعة من محاسب.' },
  { key: 'leave.carryover.max', value: 14, label: 'أقصى ترحيل إجازات للسنة الجديدة', note: 'محتاج مراجعة من محاسب.' },
  /* المرضية — ق. العمل 14/2025: 3 شهور بأجر كامل، 6 بـ85%، 3 بـ75% في دورة 3 سنين خدمة */
  { key: 'leave.sick.fullPayMonths', value: 3, label: 'شهور المرضية بأجر كامل', note: 'ق. العمل 14/2025.' },
  { key: 'leave.sick.partialPayMonths', value: 6, label: 'شهور المرضية بـ85%', note: 'ق. العمل 14/2025.' },
  { key: 'leave.sick.lowPayMonths', value: 3, label: 'شهور المرضية بـ75%', note: 'ق. العمل 14/2025.' },
  { key: 'leave.sick.lowPayPercent', value: 75, label: 'نسبة الأجر في الشريحة التالتة %', note: '' },
  { key: 'leave.sick.cycleYears', value: 3, label: 'دورة احتساب شرائح المرضية (سنين خدمة)', note: '' },
  { key: 'leave.sick.fullPayDays', value: 90, label: 'أيام المرضية بأجر كامل (مرجع قديم)', note: 'بيُستخدم لو الشهور فوق مش مضبوطة.' },
  { key: 'leave.sick.partialPayDays', value: 90, label: 'أيام المرضية بأجر جزئي (مرجع قديم)', note: '' },
  { key: 'leave.sick.partialPayPercent', value: 85, label: 'نسبة الأجر في المرضية الجزئية %', note: '' },
  { key: 'leave.bonus.percent', value: 3, label: 'نسبة العلاوة السنوية من أجر التأمين %', note: 'ق. العمل 14/2025: 3% على الأقل، تستحق بعد سنة من التعيين وكل سنة.' },
  { key: 'leave.casual.deductFromAnnual', value: 'true', label: 'العارضة بتتخصم من الرصيد السنوي', note: 'ق. العمل 14/2025.' },
  { key: 'leave.maternity.postDeliveryMinDays', value: 45, label: 'أقل أيام بعد الولادة قبل الرجوع', note: 'ق. العمل 14/2025.' },
  { key: 'leave.maternity.days', value: 120, label: 'أيام إجازة الوضع', note: 'محتاج مراجعة من محاسب — م.71.' },
  { key: 'leave.maternity.maxTimes', value: 3, label: 'أقصى مرات لإجازة الوضع', note: 'محتاج مراجعة من محاسب.' },
  { key: 'leave.paternity.days', value: 1, label: 'أيام إجازة الأبوة', note: 'محتاج مراجعة من محاسب.' },
  { key: 'leave.hajj.days', value: 30, label: 'أيام إجازة الحج', note: 'محتاج مراجعة من محاسب — م.74، مرة واحدة في الخدمة.' },
  { key: 'leave.notice.days', value: 7, label: 'أقل مدة إخطار قبل الإجازة (يوم)', note: 'سياسة داخلية قابلة للتغيير.' },
  { key: 'leave.allowNegative', value: 'false', label: 'السماح برصيد سالب', note: 'لو true، الطلب بيتقبل حتى لو الرصيد خلص — بيتسجل سالب.' },
  { key: 'leave.autoCarryover', value: 'true', label: 'ترحيل الرصيد المتبقي تلقائيًا', note: 'بيتنفّذ عند توليد أرصدة السنة الجديدة.' },
  { key: 'leave.carryover.expiryMonths', value: 0, label: 'صلاحية الترحيل (شهور من بداية سنة الإجازة)', note: '0 = بدون انتهاء صلاحية.' },
  { key: 'company.name', value: 'شركة الفيافي للصناعات الغذائية', label: 'الاسم القانوني للشركة (عربي) — ترويسة كل النماذج والخطابات', note: 'بيتغيّر من هنا، مش من الكود، وبيظهر في كل مستند فورًا.' },
  { key: 'company.nameEn', value: 'Virginia Olive', label: 'اسم الشركة بالإنجليزي', note: '' },
  { key: 'company.brandName', value: 'Virginia Olive', label: 'اسم البراند (تحت الاسم القانوني)', note: 'لو الشركة ليها براند مختلف عن الاسم القانوني.' },
  { key: 'company.address', value: '', label: 'عنوان الشركة', note: '' },
  { key: 'company.phone', value: '', label: 'تليفون الشركة', note: '' },
  { key: 'company.commercialRegister', value: '', label: 'رقم السجل التجاري', note: 'بيتطبع في تذييل كل مستند؛ لو فاضي بيطلع نقاط.' },
  { key: 'company.taxId', value: '', label: 'الرقم الضريبي', note: '' },
  { key: 'company.insuranceNo', value: '', label: 'الرقم التأميني للمنشأة', note: 'لو فاضي بيتطبع «تحت الإنشاء» ونقاط.' },
  { key: 'company.logoUrl', value: '', label: 'رابط اللوجو (Drive أو أي رابط مباشر)', note: 'بيتطبع بحجم الطباعة، مش مصغّر.' },
  { key: 'company.legalLine', value: '', label: 'سطر إضافي تحت اسم الشركة', note: '' },
  { key: 'company.goLiveDate', value: '', label: 'تاريخ بدء العمل على النظام', note: 'الأيام اللي قبل التاريخ ده مش محسوبة غياب في الرواتب. سيبه فاضي لو الشركة شغالة من زمان.' }
];

/* ---------- كاش داخل التشغيل الواحد (عشان القراءة من الشيت تبقى مرة واحدة) ---------- */

function settingRows_() {
  return cacheGet_('settings', function () {
    var rows = readAll_('Settings');
    var have = {};
    rows.forEach(function (r) { have[String(r.key)] = true; });
    var missing = SETTING_DEFAULTS.filter(function (s) { return !have[s.key]; });
    if (missing.length) {
      var now = new Date().toISOString();
      missing.forEach(function (s) {
        appendRow_('Settings', { key: s.key, value: s.value, label: s.label, note: s.note, updatedAt: now });
      });
      rows = readAll_('Settings');
    }
    return rows;
  });
}

function settingVal_(key, fallback) {
  var rows = settingRows_();
  var r = rows.filter(function (x) { return String(x.key) === key; })[0];
  if (!r) {
    var d = SETTING_DEFAULTS.filter(function (x) { return x.key === key; })[0];
    return d ? d.value : fallback;
  }
  var v = r.value;
  return (v === '' || v === undefined || v === null) ? fallback : v;
}

function settingNum_(key, fallback) {
  var v = settingVal_(key, fallback);
  var n = Number(String(v).replace(/[^\d.-]/g, ''));
  return isNaN(n) ? fallback : n;
}
/* شيت الإعدادات مفتاحه عمود key مش id، فبنكتب فيه بسطر مباشر */

function settingRowIndex_(key) {
  var sh = sheet_('Settings');
  var headers = headers_('Settings', sh);
  var keyCol = headers.indexOf('key');
  if (keyCol < 0) return -1;
  var last = Math.max(sh.getLastRow(), 1);
  var vals = sh.getRange(1, keyCol + 1, last, 1).getValues();
  for (var r = 1; r < vals.length; r++) if (String(vals[r][0]) === String(key)) return r + 1;
  return -1;
}

function saveSetting_(key, value) {
  if (!key) throw new Error('مفتاح الإعداد مطلوب');
  var sh = sheet_('Settings');
  var headers = headers_('Settings', sh);
  var rows = readAll_('Settings');
  var cur = rows.filter(function (r) { return String(r.key) === String(key); })[0];
  var rec = merge_(cur || { key: key }, { key: key, value: value, updatedAt: new Date().toISOString() });
  var idx = settingRowIndex_(key);
  if (idx > 0) {
    sh.getRange(idx, 1, 1, headers.length).setValues([headers.map(function (h) {
      return safeCell_(rec[h] !== undefined ? rec[h] : '');
    })]);
  } else {
    appendRow_('Settings', rec);
  }
  cacheClear_();
  return rec;
}

/* ---------- أنواع الإجازات ---------- */

/* ===== مجموعات الإجازات: الأنواع اللي كل موظف بيشوفها ===== */
function leaveGroupRows_() {
  var rows = readAll_('LeaveGroups');
  if (!rows.length) {
    /* مجموعة واحدة افتراضية بكل الأنواع، عشان مفيش موظف يفقد حقه في الترحيل */
    var now = new Date().toISOString();
    var rec = { id: 'LG-ALL', code: 'all', name: 'كل الأنواع', typeCodes: leaveTypeRows_().map(function (t) { return String(t.code); }).join(','),
      note: 'المجموعة الافتراضية — بتتعدل من شاشة سياسة الإجازات', active: 'true', createdAt: now, updatedAt: now };
    appendRow_('LeaveGroups', rec);
    cacheClear_();
    rows = readAll_('LeaveGroups');
  }
  return rows;
}

function leaveGroupOf_(emp) {
  var code = String((emp && emp.leaveGroupCode) || '').trim();
  if (!code) return null;
  return leaveGroupRows_().filter(function (g) { return String(g.code) === code; })[0] || null;
}

/* الأنواع المسموحة للموظف: مجموعة موظفه، أو الكل لو مش متحدد/المجموعة مقفولة */
function leaveTypesForEmployee_(emp) {
  var all = leaveTypeRows_().filter(function (t) { return String(t.active) !== 'false'; });
  var group = leaveGroupOf_(emp);
  if (!group || String(group.active) === 'false') return all;
  var codes = String(group.typeCodes || '').split(',').map(function (x) { return String(x).trim(); }).filter(Boolean);
  if (!codes.length) return all;
  return all.filter(function (t) { return codes.indexOf(String(t.code)) >= 0; });
}

/* شروط النوع — دالة نقية عشان تتختبر من غير شيتات */
function leaveTypeAllows_(type, ctx) {
  var c = ctx || {};
  var g = String((type && type.gender) || 'any');
  if (g !== 'any' && c.gender && String(c.gender) !== g) {
    return { ok: false, error: 'النوع ده متاح ' + (g === 'female' ? 'للنساء' : 'للرجال') + ' بس' };
  }
  var days = numOr0_(c.days);
  var minD = numOr0_(type.minDaysPerRequest);
  if (minD && days < minD) return { ok: false, error: 'أقل مدة للطلب ' + minD + ' يوم' };
  var maxD = numOr0_(type.maxDaysPerRequest);
  if (maxD && days > maxD) return { ok: false, error: 'أقصى مدة للطلب ' + maxD + ' يوم' };
  var maxM = numOr0_(type.maxRequestsPerMonth);
  if (maxM && numOr0_(c.requestsThisMonth) >= maxM) {
    return { ok: false, error: 'الحد الأقصى ' + maxM + ' طلب في الشهر للنوع ده' };
  }
  var allowNeg = String(type.allowNegative) === 'true' || c.allowNegative === true;
  if (c.available !== null && c.available !== undefined && days > numOr0_(c.available) && !allowNeg) {
    return { ok: false, error: 'الرصيد مش كافي: المتاح ' + numOr0_(c.available) + ' يوم والمطلوب ' + days };
  }
  return { ok: true, error: '' };
}

/* أجر المرضية بشرائح قانون 14/2025: 3 شهور كامل، 6 بـ85%، 3 بـ75% — الباقي بدون أجر.
   بيرجّع تقسيم الأيام ونسبة الأجر المرجّحة عشان الرواتب تستخدمها. */
function sickPayTier_(daysTaken) {
  var full = settingNum_('leave.sick.fullPayMonths', 3) * 30;
  var part = settingNum_('leave.sick.partialPayMonths', 6) * 30;
  var low = settingNum_('leave.sick.lowPayMonths', 3) * 30;
  var partPct = settingNum_('leave.sick.partialPayPercent', 85);
  var lowPct = settingNum_('leave.sick.lowPayPercent', 75);
  var d = Math.max(0, numOr0_(daysTaken));
  var inFull = Math.min(d, full);
  var inPart = Math.min(Math.max(d - full, 0), part);
  var inLow = Math.min(Math.max(d - full - part, 0), low);
  var unpaid = Math.max(d - full - part - low, 0);
  var paidEq = inFull + (inPart * partPct / 100) + (inLow * lowPct / 100);
  var tier = d <= full ? 'full' : d <= full + part ? 'partial' : d <= full + part + low ? 'low' : 'unpaid';
  return {
    days: d, fullDays: inFull, partialDays: inPart, lowDays: inLow, unpaidDays: unpaid,
    fullPayPercent: 100, partialPayPercent: partPct, lowPayPercent: lowPct,
    paidEquivalentDays: Math.round(paidEq * 100) / 100, tier: tier
  };
}

/* النوع بيتحسب بأيام العمل أو بالأيام التقويمية */
function leaveDaysFor_(type, calc) {
  var mode = String((type && type.countMode) || 'working');
  var c = calc || {};
  return mode === 'calendar' ? numOr0_(c.calendar) : numOr0_(c.days);
}

function leaveTypeRows_() {
  return cacheGet_('leaveTypes', function () {
    var rows = readAll_('LeaveTypes');
    if (!rows.length) {
      var now = new Date().toISOString();
      LEAVE_TYPE_DEFAULTS.forEach(function (t) {
        var rec = merge_({}, t);
        rec.id = 'LT-' + t.code;
        rec.createdAt = now;
        rec.updatedAt = now;
        appendRow_('LeaveTypes', rec);
      });
      rows = readAll_('LeaveTypes');
    }
    return rows;
  });
}

function leaveTypeOf_(code) {
  var rows = leaveTypeRows_();
  return rows.filter(function (t) { return String(t.code) === String(code); })[0] || null;
}

function saveLeaveType_(type) {
  if (!type.name) throw new Error('اسم نوع الإجازة مطلوب');
  var code = String(type.code || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
  if (!code) throw new Error('كود النوع مطلوب (حروف إنجليزي وأرقام)');
  var rec = merge_({}, type);
  rec.code = code;
  var existing = leaveTypeRows_().filter(function (t) { return String(t.code) === code; })[0];
  if (existing) {
    rec = merge_(existing, type);
    rec.code = code;
    rec.updatedAt = new Date().toISOString();
    updateRow_('LeaveTypes', rec);
  } else {
    rec.id = 'LT-' + code;
    rec.createdAt = new Date().toISOString();
    rec.updatedAt = rec.createdAt;
    appendRow_('LeaveTypes', rec);
  }
  cacheClear_();
  return rec;
}

/* ---------- العطلات الرسمية ---------- */

function holidayRows_() {
  return cacheGet_('holidays', function () {
    var rows = readAll_('Holidays');
    if (!rows.length) {
      var now = new Date().toISOString();
      HOLIDAY_DEFAULTS.forEach(function (h, i) {
        appendRow_('Holidays', { id: 'HD-' + String(i + 1).padStart(2, '0'), name: h.name, date: h.date,
          type: h.type, recurring: 'false', note: 'عطلة رسمية — راجعها كل سنة.', createdAt: now });
      });
      rows = readAll_('Holidays');
    }
    return rows;
  });
}

function holidayMap_() {
  return cacheGet_('holidayMap', function () {
    var map = {};
    holidayRows_().forEach(function (h) {
      var d = String(h.date || '').slice(0, 10);
      if (!d) return;
      if (String(h.recurring) === 'true') map[d.slice(5)] = h.name;
      else map[d] = h.name;
    });
    return map;
  });
}

function saveHoliday_(h) {
  if (!h.name) throw new Error('اسم العطلة مطلوب');
  var date = String(h.date || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('تاريخ العطلة غير صحيح');
  var rec = merge_({}, h);
  rec.date = date;
  rec.type = rec.type || 'official';
  if (rec.id) {
    var cur = findRow_('Holidays', rec.id);
    if (!cur) throw new Error('العطلة غير موجودة');
    rec = merge_(cur, h);
    rec.date = date;
    updateRow_('Holidays', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = new Date().toISOString();
    appendRow_('Holidays', rec);
  }
  cacheClear_();
  return rec;
}

/* ---------- مسار الاعتماد متعدد المستويات ---------- */

function approvalRows_() {
  return cacheGet_('approvals', function () {
    var rows = readAll_('ApprovalSteps');
    if (!rows.length) {
      var now = new Date().toISOString();
      APPROVAL_DEFAULTS.forEach(function (a) {
        var rec = merge_({}, a);
        rec.createdAt = now;
        appendRow_('ApprovalSteps', rec);
      });
      rows = readAll_('ApprovalSteps');
    }
    return rows;
  });
}

function approvalChain_(scope, key, days) {
  var rows = approvalRows_().filter(function (r) {
    return String(r.active) !== 'false' && String(r.scope || 'leave') === String(scope || 'leave');
  });
  var exact = rows.filter(function (r) { return String(r.key) === String(key); });
  var any = rows.filter(function (r) { return !r.key; });
  var pool = exact.length ? exact : any;
  var d = numOr0_(days);
  var match = pool.filter(function (r) {
    var min = numOr0_(r.minDays), max = numOr0_(r.maxDays);
    return d >= min && (!max || d <= max);
  }).sort(function (a, b) { return numOr0_(b.minDays) - numOr0_(a.minDays); })[0];
  if (!match && pool.length) match = pool[0];
  var steps = match ? String(match.steps || 'manager|hr').split('|').filter(Boolean) : ['manager', 'hr'];
  return { steps: steps, slaHours: match ? numOr0_(match.slaHours) : 48, rule: match ? match.id : '' };
}

function saveApprovalStep_(row) {
  var rec = merge_({}, row);
  rec.scope = rec.scope || 'leave';
  rec.steps = String(rec.steps || 'manager|hr').split('|').filter(Boolean).join('|');
  if (!rec.steps) throw new Error('لازم مستوى واحد على الأقل');
  if (rec.id) {
    var cur = findRow_('ApprovalSteps', rec.id);
    if (!cur) throw new Error('المسار غير موجود');
    rec = merge_(cur, row);
    rec.steps = String(rec.steps || 'manager|hr').split('|').filter(Boolean).join('|');
    updateRow_('ApprovalSteps', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = new Date().toISOString();
    appendRow_('ApprovalSteps', rec);
  }
  cacheClear_();
  return rec;
}

/* ---------- أيام العمل الفعلية ---------- */

function isWeekend_(d, ww) {
  var dow = d.getUTCDay(); // 0=الأحد ... 6=السبت
  if (ww === 'mon-fri') return dow === 0 || dow === 6;
  if (ww === 'sat-thu') return dow === 5;
  if (ww === 'all') return false;
  return dow === 5 || dow === 6; // sun-thu الافتراضي
}

function workingDays_(fromISO, toISO) {
  var f = String(fromISO || '').slice(0, 10), t = String(toISO || '').slice(0, 10);
  var from = new Date(f + 'T00:00:00Z'), to = new Date(t + 'T00:00:00Z');
  if (!f || !t || isNaN(from.getTime()) || isNaN(to.getTime()) || to < from) {
    return { days: 0, calendar: 0, holidays: 0, weekend: 0 };
  }
  var hm = holidayMap_();
  var ww = String(settingVal_('leave.workWeek', 'sun-thu'));
  var days = 0, calendar = 0, holidays = 0, weekend = 0;
  for (var d = new Date(from.getTime()); d <= to; d.setUTCDate(d.getUTCDate() + 1)) {
    calendar++;
    var iso = Utilities.formatDate(d, 'UTC', 'yyyy-MM-dd');
    if (isWeekend_(d, ww)) { weekend++; continue; }
    if (hm[iso] || hm[iso.slice(5)]) { holidays++; continue; }
    days++;
  }
  return { days: days, calendar: calendar, holidays: holidays, weekend: weekend };
}

/* ---------- رصيد الموظف في نوع إجازة لسنة معينة ---------- */

/* ===== حركات الرصيد: الرصيد = مجموع الحركات ===== */
var LEAVE_MOVE_KINDS = {
  opening: 'رصيد افتتاحي',
  accrual: 'استحقاق',
  carryover: 'مرحّل من السنة السابقة',
  settlement: 'تسوية',
  leave: 'إجازة مخصومة'
};

/* دالة نقية: بتجمع الحركات وترجع الرصيد — بتتختبر من غير شيتات */
function leaveMovementsSummary_(rows) {
  var s = { opening: 0, accrual: 0, carryover: 0, settlement: 0, leave: 0, total: 0, count: 0 };
  (rows || []).forEach(function (r) {
    var d = numOr0_(r && r.days);
    var k = String((r && r.kind) || 'settlement');
    if (s[k] === undefined) s[k] = 0;
    s[k] += d;
    s.total += d;
    s.count += 1;
  });
  s.used = Math.abs(s.leave);
  return s;
}

function leaveMovementsFor_(empId, year, typeCode) {
  var y = String(year || '');
  return readAll_('LeaveMovements').filter(function (m) {
    if (String(m.employeeId) !== String(empId)) return false;
    if (y && String(m.year) !== y) return false;
    if (typeCode && String(m.typeCode) !== String(typeCode)) return false;
    return true;
  });
}

function saveLeaveMovement_(m) {
  var rec = merge_({}, m);
  if (!rec.employeeId) throw new Error('الموظف مطلوب');
  var type = leaveTypeOf_(rec.typeCode || 'annual');
  if (!type) throw new Error('نوع الإجازة غير معروف');
  rec.typeCode = String(type.code);
  var kind = String(rec.kind || 'settlement');
  if (!LEAVE_MOVE_KINDS[kind]) throw new Error('نوع الحركة غير معروف');
  var days = numOr0_(rec.days);
  if (!days) throw new Error('الأيام مطلوبة (موجب زيادة، سالب نقص)');
  if (kind !== 'leave' && days < 0 && !rec.note) throw new Error('النقص لازم يكون معاه سبب في الملاحظة');
  rec.kind = kind;
  rec.days = days;
  rec.effectiveDate = String(rec.effectiveDate || new Date().toISOString().slice(0, 10)).slice(0, 10);
  rec.year = String(rec.year || rec.effectiveDate.slice(0, 4));
  var emp = findEmp_(rec.employeeId);
  rec.employeeName = emp ? emp.name : (rec.employeeName || '');
  if (rec.id) {
    var cur = findRow_('LeaveMovements', rec.id);
    if (!cur) throw new Error('الحركة مش موجودة');
    rec = merge_(cur, rec);
    updateRow_('LeaveMovements', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = new Date().toISOString();
    appendRow_('LeaveMovements', rec);
  }
  cacheClear_();
  return rec;
}

function deleteLeaveMovement_(id) {
  var row = findRow_('LeaveMovements', id);
  if (!row) throw new Error('الحركة مش موجودة');
  if (String(row.kind) === 'leave' && row.refId) throw new Error('حركة الإجازة بتتعدل من طلب الإجازة نفسه');
  if (!deleteRow_('LeaveMovements', id)) throw new Error('الحركة مش موجودة');
  cacheClear_();
  return { ok: true, id: id };
}

/* كل إجازة معتمدة بتسجل حركة خصم مرة واحدة بس */
/* العارضة بتتخصم من الرصيد السنوي: حركة تانية مربوطة بنفس الطلب.
   المفتاح refId = 'casual:' + id الطلب، فتشغيلها مرتين ما بيكرّرش الخصم. */
function ensureCasualDeduction_(leave) {
  if (!leave || leave.status !== 'approved') return null;
  var type = leaveTypeOf_(leave.type);
  if (!type || String(type.deductFrom) !== 'annual') return null;
  if (String(settingVal_('leave.casual.deductFromAnnual', 'true')) !== 'true') return null;
  var refId = 'casual:' + String(leave.id);
  var existing = readAll_('LeaveMovements').filter(function (m) { return String(m.refId) === refId; })[0];
  if (existing) return existing;
  ensureYearOpening_(leave.employeeId, String(leave.fromDate || '').slice(0, 4), 'annual');
  var emp = findEmp_(leave.employeeId);
  var days = numOr0_(leave.workDays || leave.days);
  if (!days) return null;
  var rec = {
    id: uid_(), employeeId: leave.employeeId, employeeName: emp ? emp.name : (leave.employeeName || ''),
    year: String(leave.fromDate || '').slice(0, 4), typeCode: 'annual', kind: 'leave',
    days: -Math.abs(days),
    effectiveDate: String(leave.fromDate || '').slice(0, 10),
    note: 'خصم عارضة من السنوي (' + (leave.fromDate || '') + ' → ' + (leave.toDate || '') + ')',
    refId: refId, createdAt: new Date().toISOString()
  };
  appendRow_('LeaveMovements', rec);
  cacheClear_();
  return rec;
}

/* استحقاق السنة كحركة افتتاحية: من غيره أي خصم إجازة بيخلي الرصيد يبدأ من صفر
   ويطلع بالسالب. مرة واحدة لكل موظف/سنة/نوع (refId ثابت)، وما بيتسجلش لو النوع
   بيتسجل له استحقاق شهري — عشان ما نضاعفش الاستحقاق. */
function ensureYearOpening_(empId, year, typeCode) {
  var y = String(year || '');
  var code = String(typeCode || '');
  if (!empId || !y || !code) return null;
  var rows = readAll_('LeaveMovements').filter(function (m) {
    return String(m.employeeId) === String(empId) && String(m.year) === y && String(m.typeCode) === code;
  });
  var hasOpening = false, hasAccrual = false;
  rows.forEach(function (m) {
    if (String(m.kind) === 'opening') hasOpening = true;
    if (String(m.kind) === 'accrual') hasAccrual = true;
  });
  if (hasOpening || hasAccrual) return null;
  var emp = findEmp_(empId);
  if (!emp) return null;
  var type = leaveTypeOf_(code);
  if (!type) return null;
  var days = code === 'annual' ? annualEntitlement_(emp, y + '-12-31').days : numOr0_(type.daysPerYear);
  if (!days) return null;
  var rec = {
    id: uid_(), employeeId: empId, employeeName: emp.name, year: y, typeCode: code,
    kind: 'opening', days: days, effectiveDate: y + '-01-01',
    note: 'استحقاق سنة ' + y + ' (' + days + ' يوم) — اتسجل أول ما اتعملت حركة على النوع ده',
    refId: 'open:' + y + ':' + code, createdAt: new Date().toISOString()
  };
  appendRow_('LeaveMovements', rec);
  cacheClear_();
  return rec;
}

function ensureLeaveMovement_(leave) {
  if (!leave || leave.status !== 'approved') return null;
  var existing = readAll_('LeaveMovements').filter(function (m) { return String(m.refId) === String(leave.id); })[0];
  if (existing) return existing;
  /* الاستحقاق قبل الخصم: الرصيد = استحقاق السنة − المستخدم، مش −المستخدم لوحده */
  ensureYearOpening_(leave.employeeId, String(leave.fromDate || '').slice(0, 4), leave.type);
  var emp = findEmp_(leave.employeeId);
  var rec = {
    id: uid_(), employeeId: leave.employeeId, employeeName: emp ? emp.name : (leave.employeeName || ''),
    year: String(leave.fromDate || '').slice(0, 4), typeCode: leave.type, kind: 'leave',
    days: -Math.abs(numOr0_(leave.workDays || leave.days)),
    effectiveDate: String(leave.fromDate || '').slice(0, 10),
    note: 'إجازة ' + (leave.fromDate || '') + ' → ' + (leave.toDate || ''),
    refId: leave.id, createdAt: new Date().toISOString()
  };
  appendRow_('LeaveMovements', rec);
  cacheClear_();
  return rec;
}

/* تغيير مجموعة الإجازات وسط السنة: الأنواع الجديدة بتاخد الجزء اللي فات من السنة،
   والأنواع القديمة اللي اتشالت مابيتضافلهاش حاجة (اللي استحق قبل كده بيفضل) */
function groupSwitchAccrualDays_(daysPerYear, monthsElapsed) {
  var m = Math.max(0, Math.min(12, Number(monthsElapsed) || 0));
  return Math.round((numOr0_(daysPerYear) / 12 * m) * 100) / 100;
}

function splitLeaveGroupAccrual_(emp, oldCode, newCode, changeDate) {
  if (String(oldCode || '') === String(newCode || '')) return { created: 0 };
  var when = String(changeDate || new Date().toISOString().slice(0, 10)).slice(0, 10);
  var year = when.slice(0, 4);
  var changeMonth = Number(when.slice(5, 7));
  var monthsElapsed = changeMonth - 1;
  var oldGroup = leaveGroupRows_().filter(function (g) { return String(g.code) === String(oldCode); })[0];
  var newGroup = leaveGroupRows_().filter(function (g) { return String(g.code) === String(newCode); })[0];
  if (!newGroup) return { created: 0 };
  var oldCodes = oldGroup ? String(oldGroup.typeCodes || '').split(',').map(function (x) { return String(x).trim(); }) : [];
  var newCodes = String(newGroup.typeCodes || '').split(',').map(function (x) { return String(x).trim(); }).filter(Boolean);
  var made = 0;
  newCodes.forEach(function (code) {
    if (oldCodes.indexOf(code) >= 0) return;
    var type = leaveTypeOf_(code);
    if (!type) return;
    var days = groupSwitchAccrualDays_(type.daysPerYear, monthsElapsed);
    if (!days) return;
    var refId = 'gswitch:' + year + ':' + code;
    var exists = readAll_('LeaveMovements').some(function (m) {
      return String(m.employeeId) === String(emp.id) && String(m.refId) === refId;
    });
    if (exists) return;
    appendRow_('LeaveMovements', {
      id: uid_(), employeeId: emp.id, employeeName: emp.name, year: year, typeCode: code,
      kind: 'accrual', days: days, effectiveDate: when,
      note: 'استحقاق جزئي بعد تغيير المجموعة (' + monthsElapsed + ' شهر)', refId: refId,
      createdAt: new Date().toISOString()
    });
    made++;
  });
  if (made) cacheClear_();
  return { created: made, monthsElapsed: monthsElapsed };
}

/* الاستحقاق الشهري: 1/12 من استحقاق النوع كل شهر، مرة واحدة لكل شهر */
function monthlyAccrualAmount_(daysPerYear) {
  return Math.round((numOr0_(daysPerYear) / 12) * 100) / 100;
}

function runMonthlyAccrual_(month) {
  var m = String(month || new Date().toISOString().slice(0, 7)).slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(m)) throw new Error('الشهر مطلوب بصيغة YYYY-MM');
  var y = m.slice(0, 4);
  var emps = readAll_('Employees').filter(function (e) { return String(e.status) !== 'ended'; });
  var made = 0, skipped = 0;
  emps.forEach(function (e) {
    leaveTypesForEmployee_(e).forEach(function (t) {
      if (String(t.accrual) !== 'monthly') return;
      var perYear = numOr0_(t.daysPerYear);
      if (String(t.code) === 'annual') perYear = annualEntitlement_(e, m + '-01').days;
      var amount = monthlyAccrualAmount_(perYear);
      if (!amount) return;
      /* لو فيه استحقاق افتتاحي للسنة دي، الشهر ما بيتسجلش تاني */
      var opened = readAll_('LeaveMovements').some(function (mv) {
        return String(mv.employeeId) === String(e.id) && String(mv.year) === y &&
          String(mv.typeCode) === String(t.code) && String(mv.kind) === 'opening';
      });
      if (opened) { skipped++; return; }
      var refId = 'accr:' + m + ':' + t.code;
      var exists = readAll_('LeaveMovements').some(function (mv) {
        return String(mv.employeeId) === String(e.id) && String(mv.refId) === refId;
      });
      if (exists) { skipped++; return; }
      appendRow_('LeaveMovements', {
        id: uid_(), employeeId: e.id, employeeName: e.name, year: y, typeCode: t.code,
        kind: 'accrual', days: amount, effectiveDate: m + '-01',
        note: 'استحقاق شهري (' + amount + ' يوم)', refId: refId, createdAt: new Date().toISOString()
      });
      made++;
    });
  });
  cacheClear_();
  return { ok: true, month: m, created: made, skipped: skipped };
}

/* ترحيل: أرصدة LeaveBalances والطلبات المعتمدة بتتحول حركات، عشان الكشف يطابق الرصيد */
function seedLeaveMovements_(year) {
  var y = String(year || new Date().getFullYear());
  var made = 0;
  var has = {};
  readAll_('LeaveMovements').forEach(function (m) {
    has[String(m.employeeId) + '|' + String(m.year) + '|' + String(m.typeCode)] = true;
  });
  readAll_('LeaveBalances').forEach(function (b) {
    if (String(b.year) !== y) return;
    var key = String(b.employeeId) + '|' + y + '|' + String(b.typeCode);
    if (has[key]) return;
    var emp = findEmp_(b.employeeId);
    var total = numOr0_(b.entitled) + numOr0_(b.carried) + numOr0_(b.adjusted);
    appendRow_('LeaveMovements', {
      id: uid_(), employeeId: b.employeeId, employeeName: emp ? emp.name : '',
      year: y, typeCode: b.typeCode, kind: 'opening', days: total,
      effectiveDate: y + '-01-01', note: 'رصيد افتتاحي مرحّل من الأرصدة القديمة',
      refId: '', createdAt: new Date().toISOString()
    });
    made += 1;
    has[key] = true;
  });
  /* شيت قديم فيه خصومات من غير استحقاق مرحّل: بنسجّل الاستحقاق للحركات الموجودة */
  readAll_('Employees').filter(function (e) { return String(e.status) !== 'ended'; }).forEach(function (e) {
    var codes = {};
    readAll_('LeaveMovements').forEach(function (m) {
      if (String(m.employeeId) === String(e.id) && String(m.year) === y) codes[String(m.typeCode)] = true;
    });
    Object.keys(codes).forEach(function (code) {
      if (ensureYearOpening_(e.id, y, code)) made += 1;
    });
  });
  readAll_('Leaves').filter(function (l) {
    return l.status === 'approved' && String(l.fromDate).slice(0, 4) === y;
  }).forEach(function (l) {
    /* ensureLeaveMovement_ بترجّع الصف الموجود كمان — بنعد الجديد بس */
    var had = readAll_('LeaveMovements').some(function (m) { return String(m.refId) === String(l.id); });
    if (ensureLeaveMovement_(l) && !had) made += 1;
  });
  cacheClear_();
  return { ok: true, created: made, year: y };
}

/* كشف الرصيد: الحركات بالترتيب مع الرصيد الجاري */
function balanceStatement_(empId, year, typeCode) {
  var emp = findEmp_(empId);
  if (!emp) throw new Error('الموظف مش موجود');
  var type = leaveTypeOf_(typeCode || 'annual');
  if (!type) throw new Error('نوع الإجازة غير معروف');
  var y = String(year || new Date().getFullYear());
  var rows = leaveMovementsFor_(empId, y, type.code).slice().sort(function (a, b) {
    return String(a.effectiveDate).localeCompare(String(b.effectiveDate)) || String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
  });
  var running = 0;
  var lines = rows.map(function (m) {
    running += numOr0_(m.days);
    return {
      id: m.id, date: m.effectiveDate, kind: m.kind, kindLabel: LEAVE_MOVE_KINDS[m.kind] || m.kind,
      days: numOr0_(m.days), note: m.note || '', refId: m.refId || '', balance: Math.round(running * 100) / 100
    };
  });
  /* تعديل يدوي على الرصيد: يظهر كسطر مستقل بسببِه ومَن عدّل وامتى */
  var balRec = readAll_('LeaveBalances').filter(function (b) {
    return String(b.employeeId) === String(empId) && String(b.year) === y && String(b.typeCode) === String(type.code);
  })[0];
  if (balRec && numOr0_(balRec.adjusted) !== 0) {
    lines.push({
      id: 'adj_' + balRec.id, date: String(balRec.adjustedAt || balRec.updatedAt || '').slice(0, 10),
      kind: 'settlement', kindLabel: 'تعديل يدوي', days: numOr0_(balRec.adjusted),
      note: String(balRec.note || '') + (balRec.adjustedBy ? ' — ' + balRec.adjustedBy : ''),
      refId: balRec.id, balance: Math.round((running + numOr0_(balRec.adjusted)) * 100) / 100
    });
  }
  var sum = leaveMovementsSummary_(rows);
  return {
    ok: true, employeeId: empId, employeeName: emp.name, year: y,
    typeCode: type.code, typeName: type.name, lines: lines, summary: sum,
    available: Math.round(sum.total * 100) / 100,
    balance: balanceFor_(empId, y, type.code)
  };
}

/* استحقاق الإجازة السنوية حسب قانون العمل 14/2025 — كله من الإعدادات، والقاعدة اللي
   اتحسب عليها الرصيد بترجع مع الرصيد عشان تتعرض للموظف وHR. */
function annualEntitlement_(emp, asOf) {
  var ref = asOf ? new Date(asOf) : new Date();
  if (isNaN(ref.getTime())) ref = new Date();
  function yearsBetween(from) {
    var f = new Date(String(from || '').slice(0, 10) + 'T00:00:00Z');
    if (isNaN(f.getTime())) return null;
    return (ref - f) / (365.25 * 86400000);
  }
  function monthsBetween(from) {
    var f = new Date(String(from || '').slice(0, 10) + 'T00:00:00Z');
    if (isNaN(f.getTime())) return null;
    return Math.floor((ref - f) / (30.44 * 86400000));
  }
  var years = yearsBetween(emp.hireDate);
  var age = yearsBetween(emp.birthDate);
  var months = monthsBetween(emp.hireDate);
  var t1 = settingNum_('leave.annual.tier1Days', 15);
  var t2 = settingNum_('leave.annual.tier2Days', 21);
  var t3 = settingNum_('leave.annual.tier3Days', 30);
  var dis = settingNum_('leave.annual.disabilityDays', 45);
  var hazard = settingNum_('leave.annual.hazardExtraDays', 7);
  var minMonths = settingNum_('leave.annual.proRataMinMonths', 6);
  var flag = String(emp.disabilityStatus || '').toLowerCase();
  var isDisabled = /disab|dwarf|إعاقة|اعاقة|قزامة/.test(flag);
  var isHazard = /hazard|خطرة|ضارة|نائية/.test(String(emp.workNature || '').toLowerCase());

  var days, rule;
  if (isDisabled) {
    days = dis; rule = 'إعاقة أو قزامة — ' + dis + ' يومًا (ق. العمل 14/2025)';
  } else if (years === null) {
    days = t2; rule = 'مفيش تاريخ تعيين — الشريحة الافتراضية ' + t2 + ' يومًا';
  } else if (years >= settingNum_('leave.annual.tier3FromYear', 10) ||
    (age !== null && age >= settingNum_('leave.annual.tier3FromAge', 50))) {
    days = t3; rule = 'خدمة 10 سنين أو أكثر أو سن 50 — ' + t3 + ' يومًا (ق. العمل 14/2025)';
  } else if (years >= settingNum_('leave.annual.tier2FromYear', 2)) {
    days = t2; rule = 'من السنة التانية — ' + t2 + ' يومًا (ق. العمل 14/2025)';
  } else {
    days = t1; rule = 'أول سنة خدمة — ' + t1 + ' يومًا (ق. العمل 14/2025)';
  }
  /* أول سنة: بتناسب بشرط 6 شهور خدمة على الأقل */
  if (!isDisabled && years !== null && years < 1) {
    if (months >= minMonths) {
      var prorated = Math.round((days * months / 12) * 100) / 100;
      rule += ' · محسوبة بالتناسب (' + months + ' شهر)';
      days = prorated;
    } else {
      rule += ' · الخدمة أقل من ' + minMonths + ' شهور: مفيش استحقاق';
      days = 0;
    }
  }
  if (isHazard) { days = Math.round((days + hazard) * 100) / 100; rule += ' + ' + hazard + ' أيام عمل خطرة'; }
  return { days: days, rule: rule, years: years, months: months, age: age };
}

function balanceFor_(empId, year, typeCode) {
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(empId); })[0];
  if (!emp) return null;
  var type = leaveTypeOf_(typeCode);
  if (!type) return null;
  var y = String(year || new Date().getFullYear());
  /* لو فيه حركات مسجلة، الرصيد = مجموع الحركات — نفس الرقم اللي كشف الرصيد بيوريه */
  var mv = leaveMovementsFor_(empId, y, typeCode);
  if (mv.length) {
    var ms = leaveMovementsSummary_(mv);
    var pend = 0, appr = 0;
    readAll_('Leaves').forEach(function (l) {
      if (String(l.employeeId) !== String(empId)) return;
      if (String(l.type) !== String(typeCode)) return;
      if (String(l.fromDate).slice(0, 4) !== y) return;
      if (l.status === 'pending') pend += numOr0_(l.workDays || l.days);
      if (l.status === 'approved') appr += 1;
    });
    return {
      employeeId: empId, employeeName: emp.name, year: y, typeCode: typeCode, typeName: type.name,
      paid: String(type.paid) === 'true',
      entitled: ms.accrual + ms.opening, carried: ms.carryover, adjusted: ms.settlement,
      used: ms.used, pending: pend, approvedCount: appr,
      remaining: Math.round(ms.total * 100) / 100,
      available: Math.round((ms.total - pend) * 100) / 100,
      source: 'movements', note: '',
      rule: String(typeCode) === 'annual' ? annualEntitlement_(emp, y + '-12-31').rule : ''
    };
  }
  var entitled = numOr0_(type.daysPerYear);
  var bonusNote = '';
  var ruleNote = '';
  if (String(typeCode) === 'annual') {
    var ent = annualEntitlement_(emp, y + '-12-31');
    entitled = ent.days;
    ruleNote = ent.rule;
  }
  var balRows = readAll_('LeaveBalances').filter(function (b) {
    return String(b.employeeId) === String(empId) && String(b.year) === y && String(b.typeCode) === String(typeCode);
  });
  var carried = 0, adjusted = 0;
  balRows.forEach(function (b) { carried += numOr0_(b.carried); adjusted += numOr0_(b.adjusted); });
  /* صلاحية الترحيل: لو الإعداد محدد بشهور وعدّت من بداية سنة الإجازة، الترحيل يسقط */
  var carryOn = String(settingVal_('leave.autoCarryover', 'true')) === 'true';
  var expMonths = settingNum_('leave.carryover.expiryMonths', 0);
  if (!carryOn) { carried = 0; }
  else if (carried > 0 && expMonths > 0) {
    var todayIso = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd');
    var exp = new Date(y + '-01-01T00:00:00Z');
    exp.setUTCMonth(exp.getUTCMonth() + Number(expMonths));
    if (todayIso > exp.toISOString().slice(0, 10)) carried = 0;
  }
  var used = 0, pending = 0, approvedCount = 0;
  readAll_('Leaves').forEach(function (l) {
    if (String(l.employeeId) !== String(empId)) return;
    if (String(l.type) !== String(typeCode)) return;
    if (String(l.fromDate).slice(0, 4) !== y) return;
    var d = numOr0_(l.workDays || l.days);
    if (l.status === 'approved') { used += d; approvedCount++; }
    else if (l.status === 'pending') { pending += d; }
  });
  var total = entitled + carried + adjusted;
  return {
    employeeId: empId, employeeName: emp.name, year: y, typeCode: typeCode, typeName: type.name,
    paid: String(type.paid) === 'true', entitled: entitled, carried: carried, adjusted: adjusted,
    used: used, pending: pending, approvedCount: approvedCount,
    remaining: total - used, available: total - used - pending, note: bonusNote, rule: ruleNote
  };
}

function allBalances_(year) {
  var y = String(year || new Date().getFullYear());
  var types = leaveTypeRows_().filter(function (t) { return String(t.active) !== 'false'; });
  var emps = readAll_('Employees').filter(function (e) { return String(e.status) !== 'ended'; });
  var out = [];
  emps.forEach(function (e) {
    types.forEach(function (t) {
      var b = balanceFor_(e.id, y, t.code);
      if (b) out.push(b);
    });
  });
  return out;
}

function saveBalanceAdjust_(row) {
  if (!row.employeeId || !row.typeCode) throw new Error('الموظف ونوع الإجازة مطلوبين');
  var reason = String(row.reason || row.note || '').trim();
  if (!reason) throw new Error('سبب التعديل اليدوي مطلوب');
  var y = String(row.year || new Date().getFullYear());
  var cur = readAll_('LeaveBalances').filter(function (b) {
    return String(b.employeeId) === String(row.employeeId) && String(b.year) === y && String(b.typeCode) === String(row.typeCode);
  })[0];
  var rec = merge_(cur || {}, row);
  rec.year = y;
  rec.adjusted = numOr0_(rec.adjusted);
  rec.carried = numOr0_(rec.carried);
  rec.note = reason;
  rec.adjustedBy = String(row.adjustedBy || '');
  rec.adjustedAt = new Date().toISOString();
  rec.updatedAt = rec.adjustedAt;
  if (cur) updateRow_('LeaveBalances', rec);
  else { rec.id = uid_(); rec.createdAt = rec.updatedAt; appendRow_('LeaveBalances', rec); }
  cacheClear_();
  /* تحذير لو الرصيد نزل تحت الحد القانوني — مش منع */
  var warn = '';
  try {
    var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(row.employeeId); })[0];
    var t = leaveTypeOf_(row.typeCode);
    if (emp && t && String(t.code) === 'annual') {
      var legal = annualEntitlement_(emp, y + '-12-31').days;
      var left = numOr0_(rec.entitled) + numOr0_(rec.carried) + numOr0_(rec.adjusted) - numOr0_(rec.used);
      if (left < 0 || (legal > 0 && left < 0)) warn = 'الرصيد أقل من الحد القانوني (' + legal + ' يومًا)';
    }
  } catch (e) {}
  return { balance: rec, warning: warn };
}

/* توليد أرصدة سنة جديدة لكل الموظفين، مع ترحيل المتبقي حسب الإعداد */

function generateBalances_(year) {
  var y = String(year || new Date().getFullYear());
  var prev = String(Number(y) - 1);
  var carry = String(settingVal_('leave.autoCarryover', 'true')) === 'true';
  var maxCarry = settingNum_('leave.carryover.max', 14);
  var types = leaveTypeRows_().filter(function (t) { return String(t.active) !== 'false'; });
  var emps = readAll_('Employees').filter(function (e) { return String(e.status) !== 'ended'; });
  var existing = readAll_('LeaveBalances');
  var made = 0, skipped = 0;
  emps.forEach(function (e) {
    types.forEach(function (t) {
      var has = existing.filter(function (b) {
        return String(b.employeeId) === String(e.id) && String(b.year) === y && String(b.typeCode) === String(t.code);
      })[0];
      if (has) { skipped++; return; }
      var carried = 0;
      if (carry && numOr0_(t.carryoverMax) > 0) {
        var b = balanceFor_(e.id, prev, t.code);
        var left = b ? Math.max(0, b.remaining) : 0;
        carried = Math.min(left, Math.min(numOr0_(t.carryoverMax), maxCarry));
      }
      var entDays = numOr0_(t.daysPerYear);
      var entRule = '';
      if (String(t.code) === 'annual') {
        var ent = annualEntitlement_(e, y + '-12-31');
        entDays = ent.days; entRule = ent.rule;
      }
      appendRow_('LeaveBalances', {
        id: uid_(), employeeId: e.id, year: y, typeCode: t.code,
        entitled: entDays, carried: carried, adjusted: 0,
        note: (carried ? 'مرحّل من ' + prev + ' · ' : 'رصيد سنة ' + y + ' · ') + entRule,
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
      });
      made++;
    });
  });
  cacheClear_();
  return { year: y, created: made, skipped: skipped };
}

/* ---------- مسار الاعتماد على طلب الإجازة ---------- */

function chainOf_(rec) {
  var steps = String(rec.steps || '').split('|').filter(Boolean);
  if (!steps.length) steps = ['manager', 'hr'];
  return steps;
}

function stepIndexOf_(rec) {
  if (rec.stepIndex !== undefined && rec.stepIndex !== null && rec.stepIndex !== '') return numOr0_(rec.stepIndex);
  var steps = chainOf_(rec), i = 0;
  while (i < steps.length) {
    var done = steps[i] === 'manager' ? rec.managerStatus === 'approved' : rec.hrStatus === 'approved';
    if (!done) break;
    i++;
  }
  return i;
}

function stepLabel_(step) {
  return step === 'manager' ? 'المدير المباشر' : step === 'hr' ? 'HR' : step;
}

/* ---------- إجراءات المرحلة الرابعة ---------- */

/* توزيع مجموعة على أكتر من موظف مرة واحدة، مع تقسيم الاستحقاق لكل واحد */
function assignLeaveGroup_(employeeIds, groupCode, changeDate) {
  var ids = Array.isArray(employeeIds) ? employeeIds : [];
  if (!ids.length) throw new Error('اختار موظف واحد على الأقل');
  var code = String(groupCode || '').trim();
  if (code) {
    var grp = leaveGroupRows_().filter(function (g) { return String(g.code) === code; })[0];
    if (!grp) throw new Error('المجموعة مش موجودة');
  }
  var when = String(changeDate || new Date().toISOString().slice(0, 10)).slice(0, 10);
  var moved = 0, splits = 0;
  ids.forEach(function (id) {
    var emp = findRow_('Employees', id);
    if (!emp) return;
    var oldCode = String(emp.leaveGroupCode || '');
    if (oldCode === code) return;
    var rec = merge_(emp, { leaveGroupCode: code, updatedAt: new Date().toISOString() });
    updateRow_('Employees', rec);
    var split = splitLeaveGroupAccrual_(rec, oldCode, code, when);
    splits += split.created || 0;
    moved++;
  });
  cacheClear_();
  return { ok: true, moved: moved, accrualMovements: splits };
}

function leaveGroupsData_() {
  return { ok: true, groups: leaveGroupRows_(), types: leaveTypeRows_() };
}

function saveLeaveGroup_(perm, group) {
  if (!group.name) throw new Error('اسم المجموعة مطلوب');
  var code = String(group.code || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
  if (!code) throw new Error('كود المجموعة مطلوب (حروف إنجليزي وأرقام)');
  var codes = Array.isArray(group.typeCodes) ? group.typeCodes : String(group.typeCodes || '').split(',');
  codes = codes.map(function (x) { return String(x).trim(); }).filter(Boolean);
  if (!codes.length) throw new Error('اختار نوع واحد على الأقل للمجموعة');
  var known = leaveTypeRows_().map(function (t) { return String(t.code); });
  codes.forEach(function (c) {
    if (known.indexOf(c) < 0) throw new Error('نوع غير معروف في المجموعة: ' + c);
  });
  var rec = merge_({}, group);
  rec.code = code;
  rec.typeCodes = codes.join(',');
  rec.active = String(group.active) === 'false' ? 'false' : 'true';
  var existing = leaveGroupRows_().filter(function (g) { return String(g.code) === code; })[0];
  if (existing) {
    rec = merge_(existing, rec);
    rec.updatedAt = new Date().toISOString();
    updateRow_('LeaveGroups', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = new Date().toISOString();
    rec.updatedAt = rec.createdAt;
    appendRow_('LeaveGroups', rec);
  }
  cacheClear_();
  return rec;
}

function deleteLeaveGroup_(id) {
  var g = leaveGroupRows_().filter(function (x) { return String(x.id) === String(id); })[0];
  if (!g) throw new Error('المجموعة مش موجودة');
  var used = readAll_('Employees').filter(function (e) { return String(e.leaveGroupCode) === String(g.code); });
  if (used.length) throw new Error('المجموعة مستخدمة عند ' + used.length + ' موظف — انقلهم الأول');
  if (!deleteRow_('LeaveGroups', id)) throw new Error('المجموعة مش موجودة');
  cacheClear_();
  return { ok: true, id: id };
}

function leavePolicy_(year) {
  var y = String(year || new Date().getFullYear());
  return {
    ok: true, year: y,
    types: leaveTypeRows_(),
    groups: leaveGroupRows_(),
    holidays: holidayRows_().slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }),
    approvalSteps: approvalRows_(),
    settings: settingRows_(),
    balances: allBalances_(y),
    capabilities: { leavePolicy: true, balances: true, holidays: true, approvals: true }
  };
}

function myLeave_(token) {
  var ctx = requireUser_(token);
  if (!ctx.user.employeeId) return { ok: false, error: 'الحساب مش مربوط بملف موظف' };
  var y = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy');
  var empForTypes = readAll_('Employees').filter(function (e) { return String(e.id) === String(ctx.user.employeeId); })[0];
  var types = leaveTypesForEmployee_(empForTypes).filter(function (t) {
    var g = String(t.gender || 'any');
    return g === 'any' || String((empForTypes && empForTypes.gender) || '') === g;
  });
  var myGroup = leaveGroupOf_(empForTypes);
  return {
    ok: true, year: y,
    group: myGroup ? myGroup.name : 'كل الأنواع',
    balances: types.map(function (t) { return balanceFor_(ctx.user.employeeId, y, t.code); }).filter(Boolean),
    types: types.map(function (t) {
      return { code: t.code, name: t.name, paid: t.paid, requiresDoc: t.requiresDoc, note: t.note };
    }),
    holidays: holidayRows_().filter(function (h) { return String(h.date).slice(0, 4) === y; })
  };
}

/* ==================== masar-payroll.js ==================== */
/* ===== مسار — الرواتب: السطور، الاعتماد، التصدير =====
   ملف من مجموعة ملفات الباك-إند. كل الملفات بتتحط في نفس مشروع
   Apps Script وبتشارك نفس النطاق العام، فترتيب اللصق مش مهم. */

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

/* =====================================================================
   المرحلة الخامسة — امتثال الرواتب المصري
   كل رقم (تأمينات، شرائح ضريبة، صندوق الشهداء، إضافي) قيمة في Settings
   ومكتوب جنبها «محتاج مراجعة من محاسب». مفيش رقم قانوني ثابت هنا.
   ===================================================================== */
var PAYROLL_SETTING_DEFAULTS = [
  { key: 'payroll.attendanceCutoffDay', value: 0, label: 'تاريخ قطع الحضور الشهري (0 = الشهر الميلادي)', note: 'مثلاً 25: الشهر المحاسبي من 26 الشهر اللي فات لحد 25. الحضور والغياب والتأخير بيتحسبوا على الفترة دي.' },
  { key: 'payroll.insurance.employeeRate', value: 11, label: 'حصة العامل في التأمينات %', note: 'محتاج مراجعة من محاسب — الحصة المعتادة 11%.' },
  { key: 'payroll.insurance.employerRate', value: 18.75, label: 'حصة صاحب العمل في التأمينات %', note: 'محتاج مراجعة من محاسب.' },
  { key: 'payroll.insurance.minWage', value: 2700, label: 'الأجر التأميني الأدنى (جنيه/شهر)', note: 'محتاج مراجعة من محاسب — بيتغير بقرار وزارى، راجعه كل يناير.' },
  { key: 'payroll.insurance.maxWage', value: 15900, label: 'الأجر التأميني الأقصى (جنيه/شهر)', note: 'محتاج مراجعة من محاسب — بيتغير بقرار وزارى، راجعه كل يناير.' },
  { key: 'payroll.tax.exemption', value: 20000, label: 'الإعفاء الضريبي السنوي (جنيه)', note: 'محتاج مراجعة من محاسب.' },
  { key: 'payroll.tax.brackets', value: '[[40000,0],[15000,10],[15000,15],[130000,20],[200000,22.5],[800000,25],[0,27.5]]',
    label: 'شرائح ضريبة الدخل (سنوية): [الشريحة, النسبة %]', note: 'محتاج مراجعة من محاسب — آخر شريحة بـ0 معناها «الباقي كله».' },
  { key: 'payroll.martyrs.fund', value: 0.05, label: 'صندوق الشهداء % من الأجر', note: 'محتاج مراجعة من محاسب.' },
  { key: 'payroll.overtime.rate', value: 1.5, label: 'معامل الأجر الإضافي', note: 'محتاج مراجعة من محاسب — 1.5× أجر الساعة.' },
  { key: 'payroll.loan.maxPercent', value: 20, label: 'أقصى خصم سلفة من الراتب %', note: 'سياسة داخلية.' },
  { key: 'payroll.workDaysPerMonth', value: 26, label: 'أيام العمل في الشهر (لحساب خصم الغياب)', note: 'سياسة داخلية — عرف السوق 26 يومًا، عدّلها لو شركتك 22.' },
  { key: 'payroll.currency', value: 'EGP', label: 'العملة', note: 'تظهر في كشف الراتب وملف البنك.' },
  /* تسوية نهاية الخدمة — الأرقام دي سياسة داخلية محتاجة تأكيد محاسب، مش فتوى قانونية */
  { key: 'settlement.gratuity.first5Months', value: 0.5, label: 'مكافأة نهاية الخدمة: شهور عن كل سنة (أول 5 سنين)', note: 'قانون العمل المصري 14/2025: نصف شهر عن كل سنة من الخمس سنين الأولى — رقم المادة يحتاج تأكيد من المراجعة القانونية.' },
  { key: 'settlement.gratuity.after5Months', value: 1, label: 'مكافأة نهاية الخدمة: شهور عن كل سنة (بعد 5 سنين)', note: 'قانون العمل المصري 14/2025: شهر كامل عن كل سنة بعد الخمس سنين — رقم المادة يحتاج تأكيد من المراجعة القانونية.' },
  { key: 'settlement.gratuity.minYears', value: 1, label: 'أقل مدة خدمة لاستحقاق المكافأة (سنين)', note: 'أقل من كده مفيش مكافأة.' },
  { key: 'settlement.dailyWageBasis', value: 30, label: 'أساس أجر اليوم (يوم/شهر)', note: 'بيستخدم في بدل الإجازات المتبقية — 30 يوم.' }
];

function seedPayrollSettings_() {
  var have = {};
  settingRows_().forEach(function (r) { have[String(r.key)] = r; });
  var now = new Date().toISOString();
  var changed = 0;
  PAYROLL_SETTING_DEFAULTS.forEach(function (s) {
    var cur = have[s.key];
    if (!cur) {
      appendRow_('Settings', { key: s.key, value: s.value, label: s.label, note: s.note, updatedAt: now });
      changed++;
      return;
    }
    /* سطر موجود من غير شرح (اتكتب بكود قديم) — بنكمّل الشرح والتنبيه */
    if (!String(cur.note || '').trim()) {
      var rec = merge_(cur, { label: s.label || cur.label, note: s.note, updatedAt: now });
      var sh = sheet_('Settings');
      var headers = headers_('Settings', sh);
      var idx = settingRowIndex_(s.key);
      if (idx > 0) {
        sh.getRange(idx, 1, 1, headers.length).setValues([headers.map(function (h) {
          return safeCell_(rec[h] !== undefined ? rec[h] : '');
        })]);
        changed++;
      }
    }
  });
  if (changed) cacheClear_();
  return changed;
}

function payrollNum_(key, fallback) {
  seedPayrollSettings_();
  var v = settingVal_(key, fallback);
  var n = Number(String(v).replace(/[^\d.-]/g, ''));
  return isNaN(n) ? fallback : n;
}
function taxBrackets_() {
  seedPayrollSettings_();
  var raw = String(settingVal_('payroll.tax.brackets', ''));
  var out = [];
  try {
    var arr = JSON.parse(raw);
    arr.forEach(function (b) {
      var width = Number(b[0]) || 0;
      var rate = Number(b[1]) || 0;
      out.push({ width: width, rate: rate });
    });
  } catch (e) { out = []; }
  if (!out.length) out = [{ width: 40000, rate: 0 }, { width: 0, rate: 20 }];
  return out;
}

/* الأجر التأميني: الأساس + البدلات، محصور بين الحد الأدنى والأقصى */
function insuranceBaseFor_(basic, allowances) {
  var base = numOr0_(basic) + numOr0_(allowances);
  var min = payrollNum_('payroll.insurance.minWage', 0);
  var max = payrollNum_('payroll.insurance.maxWage', 0);
  if (min && base < min) base = min;
  if (max && base > max) base = max;
  return Math.round(base * 100) / 100;
}
function insuranceFor_(basic, allowances) {
  var base = insuranceBaseFor_(basic, allowances);
  var empRate = payrollNum_('payroll.insurance.employeeRate', 11);
  var erRate = payrollNum_('payroll.insurance.employerRate', 18.75);
  return {
    base: base,
    employee: Math.round(base * empRate) / 100,
    employer: Math.round(base * erRate) / 100
  };
}

/* ضريبة الدخل: بنحسب سنوي بعد الإعفاء، وبعدين نقسم على 12 */
function annualTax_(annualTaxable) {
  var rest = Math.max(0, numOr0_(annualTaxable));
  var brackets = taxBrackets_();
  var tax = 0;
  for (var i = 0; i < brackets.length; i++) {
    var b = brackets[i];
    var slice = b.width > 0 ? Math.min(rest, b.width) : rest;
    if (slice <= 0) break;
    tax += slice * (b.rate / 100);
    rest -= slice;
    if (rest <= 0) break;
  }
  return Math.round(tax * 100) / 100;
}
function monthlyTaxFor_(monthlyTaxable) {
  var exemption = payrollNum_('payroll.tax.exemption', 0);
  var annual = numOr0_(monthlyTaxable) * 12;
  var taxable = Math.max(0, annual - exemption);
  return Math.round((annualTax_(taxable) / 12) * 100) / 100;
}

/* أيام الغياب والإجازات بدون راتب في الشهر */
function monthAttendanceFor_(employeeId, month) {
  var absent = 0, unpaidDays = 0, paidLeaveDays = 0;
  var period = payrollPeriod_(month);
  /* تاريخ بدء العمل على النظام: الأيام اللي قبله مش غياب — الشركة ما كانتش شغالة عليه */
  var goLive = String(settingVal_('company.goLiveDate', '') || '').slice(0, 10);
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(employeeId); })[0] || {};
  var hire = String(emp.hireDate || '').slice(0, 10);
  var start = period.from;
  if (goLive && goLive > start) start = goLive;
  if (hire && hire > start) start = hire;
  /* أيام الإجازات المعتمدة داخل الفترة: تمنع خصم الغياب في نفس اليوم */
  var leaveDays = {};
  var paidLeave = 0;
  readAll_('Leaves').forEach(function (l) {
    if (String(l.employeeId) !== String(employeeId)) return;
    if (l.status !== 'approved') return;
    var a = String(l.fromDate || '').slice(0, 10), b = String(l.toDate || a).slice(0, 10);
    if (!a) return;
    var d = new Date(a + 'T00:00:00Z'), end = new Date(b + 'T00:00:00Z');
    var guard = 0;
    while (d <= end && guard < 400) {
      var iso = d.toISOString().slice(0, 10);
      if (iso >= period.from && iso <= period.to) leaveDays[iso] = true;
      d.setUTCDate(d.getUTCDate() + 1); guard++;
    }
    if (String(l.type) === 'unpaid') {
      unpaidDays += numOr0_(l.workDays || l.days);
    } else {
      paidLeave += numOr0_(l.workDays || l.days);
    }
  });
  readAll_('Attendance').forEach(function (r) {
    if (String(r.employeeId) !== String(employeeId)) return;
    var d = String(r.date).slice(0, 10);
    if (d < start || d > period.to) return;
    if (r.status !== 'absent') return;
    if (leaveDays[d]) return;   /* إجازة معتمدة في نفس اليوم: مش غياب */
    absent++;
  });
  paidLeaveDays = paidLeave;
  return { absentDays: absent, unpaidDays: unpaidDays, paidLeaveDays: paidLeaveDays,
    periodFrom: period.from, periodTo: period.to, countFrom: start };
}

/* سلفة الموظف: القسط الشهري المستحق في الشهر ده */
function loanFor_(employeeId, month) {
  var loans = readAll_('Loans').filter(function (l) {
    return String(l.employeeId) === String(employeeId) && String(l.status) === 'active';
  });
  var total = 0;
  var ids = [];
  loans.forEach(function (l) {
    if (String(l.startMonth) > String(month)) return;
    var paid = numOr0_(l.paidInstallments);
    var count = numOr0_(l.installments);
    if (count && paid >= count) return;
    var monthly = numOr0_(l.monthlyDeduction);
    if (!monthly && count) monthly = Math.round((numOr0_(l.amount) / count) * 100) / 100;
    total += monthly;
    ids.push(l.id);
  });
  return { monthly: Math.round(total * 100) / 100, loanIds: ids };
}

/* الحساب الكامل لسطر راتب واحد */
/* ===== بنود المرتب ===== */
var SALARY_KINDS = {
  basic: 'أساسي', housing: 'بدل سكن', transport: 'بدل انتقال', mobile: 'بدل موبايل',
  variable: 'متغير', other: 'بند آخر'
};
function salaryItemActive_(r) { return String(r.active) !== '0' && String(r.active) !== 'false'; }
function salaryItemsFor_(employeeId) {
  return readAll_('SalaryItems').filter(function (r) {
    return String(r.employeeId) === String(employeeId) && salaryItemActive_(r);
  }).sort(function (a, b) {
    var ka = String(a.kind) === 'basic' ? 0 : 1, kb = String(b.kind) === 'basic' ? 0 : 1;
    if (ka !== kb) return ka - kb;
    return (numOr0_(a.sortOrder) - numOr0_(b.sortOrder)) || String(a.name).localeCompare(String(b.name));
  });
}
/* الإجمالي من البنود: الأساسي لوحده، والباقي بدلات، والتأمينات على البنود الخاضعة بس */
function salaryTotalsFromItems_(items) {
  var basic = 0, allowances = 0, insurable = 0, count = 0;
  (items || []).forEach(function (it) {
    var amt = numOr0_(it.amount);
    if (String(it.kind) === 'basic') basic += amt; else allowances += amt;
    var ins = it.insurable === true || String(it.insurable) === '1' || String(it.insurable).toLowerCase() === 'true';
    if (ins) insurable += amt;
    count++;
  });
  return {
    basic: Math.round(basic * 100) / 100,
    allowances: Math.round(allowances * 100) / 100,
    insurableBase: Math.round(insurable * 100) / 100,
    gross: Math.round((basic + allowances) * 100) / 100,
    count: count
  };
}
/* الأجر التأميني بيتحصر بين الحد الأدنى والأقصى */
function capInsuranceBase_(base) {
  var min = payrollNum_('payroll.insurance.minWage', 0);
  var max = payrollNum_('payroll.insurance.maxWage', 0);
  var b = numOr0_(base);
  if (min && b < min) b = min;
  if (max && b > max) b = max;
  return Math.round(b * 100) / 100;
}

/* ===== بصمة الموبايل: موديل البيانات بس — الشاشة مقفولة لحد ما يقرر ===== */
var PUNCH_DEFAULT_RADIUS = 150;

function punchLocationRows_() {
  return readAll_('PunchLocations');
}

/* دالة نقية: هل البصمة مقبولة؟ (فلاج الموظف + الموقع + النطاق + الجهاز) */
function phonePunchCheck_(emp, loc, ctx) {
  var c = ctx || {};
  var allowed = emp && (emp.phonePunchAllowed === true || String(emp.phonePunchAllowed) === 'true' || String(emp.phonePunchAllowed) === '1');
  if (!allowed) return { ok: false, reason: 'البصمة من الموبايل مش مفعّلة للموظف ده — HR بس اللي بيفعّلها' };
  if (!loc || String(loc.active) === 'false') return { ok: false, reason: 'الموقع مش متسجل أو موقوف' };
  var radius = numOr0_(loc.radiusMeters) || PUNCH_DEFAULT_RADIUS;
  var dist = Number(c.distanceMeters);
  if (isNaN(dist)) return { ok: false, reason: 'مفيش موقع مقروء من الجهاز' };
  if (dist > radius) return { ok: false, reason: 'أنت برة النطاق المسموح (' + Math.round(dist) + ' م من أصل ' + radius + ' م)' };
  var bound = String(emp.phonePunchDeviceId || '');
  var device = String(c.deviceId || '');
  if (bound && device && bound !== device) return { ok: false, reason: 'الجهاز ده مش الجهاز المعتمد للحساب' };
  return { ok: true, bindDevice: !bound && !!device, reason: '' };
}

function savePunchLocation_(perm, loc) {
  if (!loc.name) throw new Error('اسم الموقع مطلوب');
  var lat = Number(loc.lat), lng = Number(loc.lng);
  if (isNaN(lat) || isNaN(lng)) throw new Error('إحداثيات الموقع مطلوبة');
  var rec = merge_({}, loc);
  rec.lat = lat;
  rec.lng = lng;
  rec.radiusMeters = numOr0_(rec.radiusMeters) || PUNCH_DEFAULT_RADIUS;
  if (rec.radiusMeters < 50) throw new Error('أقل نطاق 50 متر — أقل من كده بيبقى غير دقيق');
  rec.active = String(rec.active) === 'false' ? 'false' : 'true';
  if (rec.id) {
    var cur = findRow_('PunchLocations', rec.id);
    if (!cur) throw new Error('الموقع مش موجود');
    rec = merge_(cur, rec);
    rec.updatedAt = new Date().toISOString();
    updateRow_('PunchLocations', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = new Date().toISOString();
    rec.updatedAt = rec.createdAt;
    appendRow_('PunchLocations', rec);
  }
  cacheClear_();
  return rec;
}

function deletePunchLocation_(id) {
  var used = readAll_('Employees').filter(function (e) { return String(e.phonePunchLocationId) === String(id); });
  if (used.length) throw new Error('الموقع مربوط بـ' + used.length + ' موظف — افصلهم الأول');
  if (!deleteRow_('PunchLocations', id)) throw new Error('الموقع مش موجود');
  cacheClear_();
  return { ok: true, id: id };
}

/* ===== شرائح التأخير: المعادلة بتتقيّم في الباك إند، والمسير بيستخدم نفس النتيجة ===== */
var LATE_BRACKET_DEFAULTS = [
  { fromMinute: 1, toMinute: 15, formula: '', note: 'سماح — بدون خصم', sortOrder: 1 },
  { fromMinute: 16, toMinute: 30, formula: 'minutes * 0.5', note: 'نص دقيقة عن كل دقيقة تأخير', sortOrder: 2 },
  { fromMinute: 31, toMinute: 60, formula: 'minutes', note: 'دقيقة بدقيقة', sortOrder: 3 },
  { fromMinute: 61, toMinute: 0, formula: 'minutes * 2', note: 'ضعف المدة', sortOrder: 4 }
];

function lateBracketRows_() {
  var rows = readAll_('LateBrackets');
  if (!rows.length) {
    var now = new Date().toISOString();
    LATE_BRACKET_DEFAULTS.forEach(function (b, i) {
      var rec = merge_({}, b);
      rec.id = 'LB-' + (i + 1);
      rec.active = 'true';
      rec.createdAt = now;
      rec.updatedAt = now;
      appendRow_('LateBrackets', rec);
    });
    cacheClear_();
    rows = readAll_('LateBrackets');
  }
  return rows.slice().sort(function (a, b) { return numOr0_(a.fromMinute) - numOr0_(b.fromMinute); });
}

/* تقييم معادلة بسيطة بأمان: أرقام ومتغيرات و+ - * / ( ) بس، من غير eval */
function evalLateFormula_(formula, vars) {
  var src = String(formula || '').trim();
  if (!src) return 0;
  var toks = [];
  var i = 0;
  var names = Object.keys(vars || {});
  while (i < src.length) {
    var ch = src.charAt(i);
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9.]/.test(ch)) {
      var numStr = '';
      while (i < src.length && /[0-9.]/.test(src.charAt(i))) { numStr += src.charAt(i); i++; }
      toks.push({ t: 'num', v: Number(numStr) });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      var name = '';
      while (i < src.length && /[a-zA-Z_0-9]/.test(src.charAt(i))) { name += src.charAt(i); i++; }
      if (names.indexOf(name) < 0) throw new Error('متغير غير معروف في المعادلة: ' + name);
      toks.push({ t: 'num', v: numOr0_(vars[name]) });
      continue;
    }
    if ('+-*/()'.indexOf(ch) >= 0) { toks.push({ t: ch }); i++; continue; }
    throw new Error('رمز غير مسموح في المعادلة: ' + ch);
  }
  var pos = 0;
  function peek() { return toks[pos] ? toks[pos].t : null; }
  function expr() {
    var v = term();
    while (peek() === '+' || peek() === '-') {
      var op = toks[pos].t; pos++;
      var r = term();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }
  function term() {
    var v = factor();
    while (peek() === '*' || peek() === '/') {
      var op = toks[pos].t; pos++;
      var r = factor();
      if (op === '*') v = v * r;
      else v = r === 0 ? 0 : v / r;
    }
    return v;
  }
  function factor() {
    if (peek() === '-') { pos++; return -factor(); }
    if (peek() === '(') {
      pos++;
      var v = expr();
      if (peek() !== ')') throw new Error('قوس مش مقفول في المعادلة');
      pos++;
      return v;
    }
    if (peek() === 'num') { var n = toks[pos].v; pos++; return n; }
    throw new Error('معادلة غير مكتملة');
  }
  var out = expr();
  if (pos !== toks.length) throw new Error('معادلة غير مفهومة: ' + src);
  return out;
}

/* دالة نقية: بتختار الشريحة وتحسب الخصم — بتتختبر من غير شيتات */
function lateDeductionFor_(minutes, brackets, ctx) {
  var m = numOr0_(minutes);
  if (!m) return { amount: 0, bracketId: '', label: '', matched: false };
  var list = (brackets || []).filter(function (b) { return String(b.active) !== 'false'; })
    .slice().sort(function (a, b) { return numOr0_(a.fromMinute) - numOr0_(b.fromMinute); });
  var hit = null;
  for (var i = 0; i < list.length; i++) {
    var from = numOr0_(list[i].fromMinute);
    var to = numOr0_(list[i].toMinute);
    if (m >= from && (!to || m <= to)) { hit = list[i]; break; }
  }
  if (!hit) return { amount: 0, bracketId: '', label: 'برة الشرائح — بدون خصم', matched: false };
  var vars = merge_({ minutes: m }, ctx || {});
  var amount = 0, invalid = '';
  try { amount = evalLateFormula_(hit.formula, vars); } catch (e) { amount = 0; invalid = String(e && e.message || e); }
  amount = Math.round(Math.max(0, amount) * 100) / 100;
  return { amount: amount, bracketId: hit.id, label: hit.note || '', matched: true, invalid: invalid };
}

/* دقايق التأخير في الشهر من سجلات الحضور */
function lateMinutesForMonth_(employeeId, month) {
  var total = 0;
  var period = payrollPeriod_(month);
  readAll_('Attendance').forEach(function (r) {
    if (String(r.employeeId) !== String(employeeId)) return;
    var d = String(r.date).slice(0, 10);
    if (d < period.from || d > period.to) return;
    total += numOr0_(r.minutesLate);
  });
  return total;
}

/* فترة الشهر المحاسبي: من يوم القطع لليوم اللي قبله في الشهر اللي بعده */
function payrollPeriod_(month) {
  var m = String(month || '').slice(0, 7);
  var cut = payrollNum_('payroll.attendanceCutoffDay', 0);
  if (!cut) return { from: m + '-01', to: m + '-31', cutoffDay: 0 };
  var y = Number(m.slice(0, 4)), mo = Number(m.slice(5, 7));
  var prevY = mo === 1 ? y - 1 : y, prevM = mo === 1 ? 12 : mo - 1;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var prevLast = new Date(Date.UTC(prevY, prevM, 0)).getUTCDate();
  var fromDay = Math.min(cut, prevLast) + 1;
  var from = prevY + '-' + pad(prevM) + '-' + pad(fromDay);
  var to = y + '-' + pad(mo) + '-' + pad(Math.min(cut, new Date(Date.UTC(y, mo, 0)).getUTCDate()));
  return { from: from, to: to, cutoffDay: cut };
}

function saveLateBracket_(perm, b) {
  var rec = merge_({}, b);
  rec.fromMinute = numOr0_(rec.fromMinute);
  rec.toMinute = numOr0_(rec.toMinute);
  if (!rec.fromMinute) throw new Error('من دقيقة مطلوبة (1 على الأقل)');
  if (rec.toMinute && rec.toMinute < rec.fromMinute) throw new Error('لحد دقيقة لازم يكون أكبر من من دقيقة');
  if (rec.formula) {
    /* بنتحقق إن المعادلة بتتقيّم قبل ما نحفظها */
    evalLateFormula_(rec.formula, { minutes: 10, hourly: 50, daily: 400 });
  }
  rec.formula = String(rec.formula || '').trim();
  rec.active = String(rec.active) === 'false' ? 'false' : 'true';
  if (rec.id) {
    var cur = findRow_('LateBrackets', rec.id);
    if (!cur) throw new Error('الشريحة مش موجودة');
    rec = merge_(cur, rec);
    rec.updatedAt = new Date().toISOString();
    updateRow_('LateBrackets', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = new Date().toISOString();
    rec.updatedAt = rec.createdAt;
    appendRow_('LateBrackets', rec);
  }
  cacheClear_();
  return rec;
}

function deleteLateBracket_(id) {
  if (!deleteRow_('LateBrackets', id)) throw new Error('الشريحة مش موجودة');
  cacheClear_();
  return { ok: true, id: id };
}

function computePayrollLine_(input) {
  var line = merge_({}, input);
  var items = line.employeeId ? salaryItemsFor_(line.employeeId) : [];
  /* شهر الخروج: الأساسي والبدلات بالتناسب مع أيام العمل الفعلية */
  var empRec = line.employeeId ? readAll_('Employees').filter(function (x) { return String(x.id) === String(line.employeeId); })[0] : null;
  var endMonth = empRec && empRec.endDate ? String(empRec.endDate).slice(0, 7) : '';
  var isPartial = !!(endMonth && String(line.month) === endMonth);
  /* البنود بتحكم المرتب بس لو فيها بند أساسي — غير كده بنرجع للأساسي
     والبدلات اللي على ملف الموظف بدل ما ندفع صفر */
  var hasBasicItem = items.some(function (it) { return String(it.kind) === 'basic'; });
  var useItems = items.length > 0 && hasBasicItem && line.useItems !== false;
  var itemTotals = useItems ? salaryTotalsFromItems_(items) : null;
  var basic = useItems ? itemTotals.basic : numOr0_(line.basic);
  var allowances = useItems ? itemTotals.allowances : numOr0_(line.allowances);
  var prorataWorkedDays = 0, prorataFullDays = payrollNum_('payroll.workDaysPerMonth', 26) || 26;
  if (isPartial) {
    prorataWorkedDays = workingDays_(String(line.month) + '-01', String(empRec.endDate).slice(0, 10)).days;
    var factor = Math.max(0, Math.min(1, prorataWorkedDays / prorataFullDays));
    basic = Math.round(basic * factor * 100) / 100;
    allowances = Math.round(allowances * factor * 100) / 100;
  }
  var overtime = numOr0_(line.overtime);
  var bonus = numOr0_(line.bonus);
  /* حركات مستقلة (إضافي/مكافأة/خصم) للشهر ده بتدخل السطر تلقائيًا */
  var txExtra = { overtime: 0, bonus: 0, deduction: 0 };
  if (line.employeeId) {
    readAll_('Transactions').forEach(function (tx) {
      if (String(tx.employeeId) !== String(line.employeeId)) return;
      if (String(tx.month) !== String(line.month)) return;
      if (tx.status === 'rejected') return;
      var amt = numOr0_(tx.amount);
      if (tx.type === 'overtime') txExtra.overtime += amt;
      else if (tx.type === 'bonus') txExtra.bonus += amt;
      else if (tx.type === 'deduction') txExtra.deduction += amt;
    });
  }
  overtime += txExtra.overtime;
  bonus += txExtra.bonus;
  var ins;
  if (useItems) {
    /* التأمينات على البنود الخاضعة للتأمينات بس، مش على الأساسي.
       وفي شهر الخروج بتتحسب على الأجر الجزئي — مش على الشهر الكامل. */
    var rawInsBase = itemTotals.insurableBase;
    if (isPartial) rawInsBase = Math.round(rawInsBase * Math.max(0, Math.min(1, prorataWorkedDays / prorataFullDays)) * 100) / 100;
    var insBase = capInsuranceBase_(rawInsBase);
    ins = {
      base: insBase,
      employee: Math.round(insBase * payrollNum_('payroll.insurance.employeeRate', 11)) / 100,
      employer: Math.round(insBase * payrollNum_('payroll.insurance.employerRate', 18.75)) / 100
    };
  } else {
    ins = insuranceFor_(basic, allowances);
  }
  var workDays = payrollNum_('payroll.workDaysPerMonth', 26) || 26;
  var dailyRate = Math.round(((basic + allowances) / workDays) * 100) / 100;
  var att = line.employeeId ? monthAttendanceFor_(line.employeeId, line.month) : { absentDays: 0, unpaidDays: 0 };
  var absenceDeduction = line.absenceDeduction !== undefined && line.absenceDeduction !== ''
    ? numOr0_(line.absenceDeduction)
    : Math.round(dailyRate * (att.absentDays + att.unpaidDays) * 100) / 100;
  var loan = line.employeeId ? loanFor_(line.employeeId, line.month) : { monthly: 0, loanIds: [] };
  var loanDeduction = line.loanDeduction !== undefined && line.loanDeduction !== ''
    ? numOr0_(line.loanDeduction) : loan.monthly;
  var martyrs = Math.round((basic + allowances) * payrollNum_('payroll.martyrs.fund', 0)) / 100;
  var gross = basic + allowances + overtime + bonus;
  var taxable = Math.max(0, gross - ins.employee);
  var tax = line.tax !== undefined && line.tax !== '' ? numOr0_(line.tax) : monthlyTaxFor_(taxable);
  var other = numOr0_(line.otherDeductions) + txExtra.deduction;
  /* خصم التأخير: دقايق الشهر × شرائح التأخير — نفس القاعدة اللي في شاشة الحضور */
  var lateMinutes = line.employeeId ? lateMinutesForMonth_(line.employeeId, line.month) : 0;
  var lateCalc = lateDeductionFor_(lateMinutes, lateBracketRows_(), {
    hourly: Math.round((dailyRate / 8) * 100) / 100, daily: dailyRate
  });
  var lateDeduction = line.lateDeduction !== undefined && line.lateDeduction !== ''
    ? numOr0_(line.lateDeduction) : lateCalc.amount;
  var net = Math.round((gross - absenceDeduction - ins.employee - tax - martyrs - loanDeduction - other - lateDeduction) * 100) / 100;
  var costToCompany = Math.round((gross + ins.employer) * 100) / 100;
  return merge_(line, {
    basic: basic, allowances: allowances, overtime: overtime, bonus: bonus,
    gross: Math.round(gross * 100) / 100,
    insuranceBase: ins.base, employeeInsurance: ins.employee, employerInsurance: ins.employer,
    insurance: ins.employee,
    taxBase: Math.round(taxable * 100) / 100, tax: tax,
    martyrsFund: martyrs,
    loanDeduction: loanDeduction, loanIds: loan.loanIds.join(','),
    absenceDeduction: absenceDeduction,
    lateMinutes: lateMinutes, lateDeduction: lateDeduction, lateBracket: lateCalc.bracketId || '',
    partial: isPartial ? '1' : '0', workedDays: isPartial ? prorataWorkedDays : workDays,
    absentDays: att.absentDays, unpaidLeaveDays: att.unpaidDays, paidLeaveDays: att.paidLeaveDays || 0,
    periodFrom: att.periodFrom || '', periodTo: att.periodTo || '',
    net: net,
    costToCompany: costToCompany,
    itemsJson: useItems ? JSON.stringify(items.map(function (it) {
      return { name: it.name, kind: it.kind, amount: numOr0_(it.amount), insurable: salaryItemActive_(it) && (it.insurable === true || String(it.insurable) === '1' || String(it.insurable).toLowerCase() === 'true') };
    })) : '',
    computedAt: new Date().toISOString()
  });
}

/* القسط اللي اتخصم في مسير الشهر بيتسجل على السلفة مرة واحدة بس.
   من غير كده السلفة بتفضل تخصم كل شهر و«المتبقي» ما بينقصش، فالتسوية
   بتخصم سلفة اتسدّدت خلاص. */
function applyLoanInstallments_(employeeId, month, loanIds) {
  var made = 0;
  (loanIds || []).forEach(function (id) {
    if (!id) return;
    var l = findRow_('Loans', id);
    if (!l) return;
    if (String(l.employeeId) !== String(employeeId)) return;
    var months = String(l.appliedMonths || '').split(',').map(function (x) { return String(x).trim(); }).filter(Boolean);
    if (months.indexOf(String(month)) >= 0) return;
    var paid = numOr0_(l.paidInstallments) + 1;
    var monthly = numOr0_(l.monthlyDeduction) ||
      (numOr0_(l.installments) ? Math.round((numOr0_(l.amount) / numOr0_(l.installments)) * 100) / 100 : 0);
    var amount = numOr0_(l.amount);
    l.paidInstallments = paid;
    l.remaining = Math.max(0, Math.round((amount - paid * monthly) * 100) / 100);
    if (l.remaining <= 0 || (numOr0_(l.installments) && paid >= numOr0_(l.installments))) {
      l.remaining = 0;
      l.status = 'closed';
    }
    l.appliedMonths = months.concat([String(month)]).join(',');
    l.updatedAt = new Date().toISOString();
    updateRow_('Loans', l);
    made++;
  });
  if (made) cacheClear_();
  return made;
}

function savePayrollLine_(line) {
  if (!line.employeeId) throw new Error('الموظف مطلوب');
  if (!line.month || !/^\d{4}-\d{2}$/.test(String(line.month))) throw new Error('الشهر مطلوب بصيغة YYYY-MM');
  var rec = computePayrollLine_(line);
  var existing = readAll_('Payroll').filter(function (r) {
    return String(r.employeeId) === String(rec.employeeId) && String(r.month) === String(rec.month);
  })[0];
  rec.updatedAt = new Date().toISOString();
  if (existing) {
    rec.id = existing.id;
    if (existing.status === 'approved' || existing.status === 'paid') {
      throw new Error('سطر معتمد أو مصروف — مش بيتعدل. اعمل تسوية بدل التعديل.');
    }
    rec.createdAt = existing.createdAt;
    rec.status = existing.status || 'draft';
    updateRow_('Payroll', rec);
  } else {
    rec.id = uid_();
    rec.status = rec.status || 'draft';
    rec.createdAt = rec.updatedAt;
    appendRow_('Payroll', rec);
  }
  /* القسط اللي اتخصم في السطر ده بيتسجل على السلفة (مرة واحدة لكل شهر) */
  if (numOr0_(rec.loanDeduction) > 0) {
    var loanIds = String(rec.loanIds || '').split(',').map(function (x) { return String(x).trim(); }).filter(Boolean);
    applyLoanInstallments_(rec.employeeId, rec.month, loanIds);
  }
  cacheClear_();
  return rec;
}

/* تشغيل رواتب الشهر لكل الموظفين النشطين */
/* خصم الجزاءات في المسير: المعتمد بس، واللي تاريخ سريانه في نفس الشهر.
   دالة مستقلة عشان تتختبر لوحدها قبل ما تدخل في حساب الرواتب. */
function penaltyDeductionFor_(penalties, employeeId, month) {
  var m = String(month || '');
  var list = (penalties || []).filter(function (p) {
    return String(p.employeeId) === String(employeeId) &&
      String(p.status) === 'approved' &&
      String(p.effectiveDate || '').slice(0, 7) === m &&
      /* اللي اتخصم قبل كده في نفس الشهر مايتخصمش تاني */
      String(p.appliedMonth || '') !== m;
  });
  var total = list.reduce(function (a, p) { return a + numOr0_(p.amount); }, 0);
  return { total: Math.round(total * 100) / 100, count: list.length, ids: list.map(function (p) { return p.id; }) };
}

function runPayroll_(month) {
  if (!/^\d{4}-\d{2}$/.test(String(month))) throw new Error('الشهر مطلوب بصيغة YYYY-MM');
  /* الموظف اللي آخر يوم عمله في الشهر ده ليه سطر في مسير الشهر ده —
     عشان ما يتدفعش مرتين (تسوية + مسير) ولا يضيع (مفيش حد بيدفعه) */
  var emps = readAll_('Employees').filter(function (e) {
    if (String(e.status) === 'active') return true;
    return String(e.endDate || '').slice(0, 7) === String(month);
  });
  if (!emps.length) throw new Error('مفيش موظفين نشطين');
  var penaltiesAll = readAll_('Penalties');
  var attMonth = readAll_('Attendance').filter(function (a) { return String(a.date || '').slice(0, 7) === String(month); });
  var shiftsAll = readAll_('Shifts');
  var otRate = settingNum_('payroll.overtime.rate', 1.5);
  var runId = 'run_' + month + '_' + Date.now().toString(36);
  var made = 0, skipped = 0, total = 0;
  emps.forEach(function (e) {
    var existing = readAll_('Payroll').filter(function (r) {
      return String(r.employeeId) === String(e.id) && String(r.month) === String(month);
    })[0];
    if (existing) { skipped++; total += numOr0_(existing.net); return; }
    var pen = penaltyDeductionFor_(penaltiesAll, e.id, month);
    /* إضافي الشهر من الحضور: مجموع الدقايق الزيادة عن نمط الوردية */
    var otMin = 0;
    var esh = shiftsAll.filter(function (x) { return String(x.id) === String(e.shiftId); })[0] || null;
    attMonth.forEach(function (a) {
      if (String(a.employeeId) !== String(e.id)) return;
      if (['present', 'late', 'remote'].indexOf(String(a.status)) < 0) return;
      otMin += numOr0_(a.overtimeMinutes) || overtimeMinutesFor_(esh, a.checkIn, a.checkOut);
    });
    var hourly = (numOr0_(e.basicSalary) + numOr0_(e.allowances)) / 30 / 8;
    var otAmount = Math.round((otMin / 60) * hourly * otRate * 100) / 100;
    var line = savePayrollLine_({
      month: month, employeeId: e.id, employeeName: e.name,
      basic: e.basicSalary, allowances: e.allowances, overtime: otAmount, bonus: 0,
      otherDeductions: pen.total,
      note: pen.count ? 'خصم ' + pen.count + ' جزاء معتمد بقيمة ' + pen.total : '',
      runId: runId
    });
    /* بنعلّم الجزاءات إنها اتخصمت في الشهر ده — الحالة بتفضل approved */
    if (pen.count) {
      pen.ids.forEach(function (pid) {
        var prow = findRow_('Penalties', pid);
        if (!prow) return;
        prow.appliedMonth = month;
        prow.appliedRunId = runId;
        prow.updatedAt = nowIso_();
        updateRow_('Penalties', prow);
      });
    }
    made++;
    total += numOr0_(line.net);
  });
  return { month: month, runId: runId, created: made, skipped: skipped, totalNet: Math.round(total * 100) / 100, period: payrollPeriod_(month) };
}

function payrollRuns_(month) {
  var rows = readAll_('Payroll').filter(function (r) { return !month || String(r.month) === String(month); });
  var byMonth = {};
  rows.forEach(function (r) {
    var m = String(r.month);
    if (!byMonth[m]) byMonth[m] = { month: m, count: 0, net: 0, gross: 0, insurance: 0, tax: 0, status: 'draft' };
    var b = byMonth[m];
    b.count++;
    b.net += numOr0_(r.net);
    b.gross += numOr0_(r.gross);
    b.insurance += numOr0_(r.employeeInsurance || r.insurance);
    b.tax += numOr0_(r.tax);
    if (r.status === 'approved') b.status = 'approved';
    if (r.status === 'paid') b.status = 'paid';
  });
  return Object.keys(byMonth).sort().reverse().map(function (k) {
    var b = byMonth[k];
    b.net = Math.round(b.net * 100) / 100;
    b.gross = Math.round(b.gross * 100) / 100;
    b.insurance = Math.round(b.insurance * 100) / 100;
    b.tax = Math.round(b.tax * 100) / 100;
    return b;
  });
}

/* كشف راتب قابل للطباعة */
/* مين مسموح له يشوف كشف راتب: صاحب الكشف، أو مديره المباشر، أو HR.
   الفحص في دالة مستقلة عشان يتختبر لوحده. */
function payslipAllowed_(ctx, emp) {
  if (!ctx || !emp) return false;
  if (ctx.owner || ctx.role === 'hr_admin' || ctx.role === 'payroll_officer') return true;
  var me = String((ctx.user && ctx.user.employeeId) || '');
  if (!me) return false;
  /* المدير المباشر ممنوع يشوف كشف راتب أي موظف في فريقه — بس كشفه هو */
  return String(emp.id) === me;
}

/* هل القسيمة تبان لصاحب الصلاحية؟ المسودة للمدير/HR بس، والموظف يشوفها بعد الاعتماد */
function payslipVisible_(ctx, row) {
  if (!row) return false;
  var privileged = !!(ctx && (ctx.owner || ctx.role === 'hr_admin' || ctx.role === 'payroll_officer' || ctx.role === 'manager'));
  if (privileged) return true;
  return String(row.status || 'draft') !== 'draft';
}

/* ===== بنود المرتب: قراءة وحفظ وحذف وترحيل ===== */
function salaryItemsPayload_(employeeId) {
  var items = employeeId ? salaryItemsFor_(employeeId) : readAll_('SalaryItems').filter(salaryItemActive_);
  var totals = salaryTotalsFromItems_(items);
  return {
    ok: true,
    kinds: SALARY_KINDS,
    items: items.map(function (r) {
      return {
        id: r.id, employeeId: r.employeeId, name: r.name, kind: r.kind || 'other',
        kindLabel: SALARY_KINDS[r.kind] || 'بند آخر',
        amount: numOr0_(r.amount),
        insurable: r.insurable === true || String(r.insurable) === '1' || String(r.insurable).toLowerCase() === 'true',
        note: r.note || ''
      };
    }),
    totals: totals
  };
}

function saveSalaryItem_(item) {
  if (!item || !item.employeeId) throw new Error('الموظف مطلوب');
  var name = String(item.name || '').trim();
  if (!name) throw new Error('اسم البند مطلوب');
  var kind = SALARY_KINDS[item.kind] ? item.kind : 'other';
  var amount = numOr0_(item.amount);
  if (amount < 0) throw new Error('المبلغ ما ينفعش يكون سالب');
  var existing = item.id ? findRow_('SalaryItems', item.id) : null;
  if (kind === 'basic') {
    var otherBasic = readAll_('SalaryItems').filter(function (r) {
      return String(r.employeeId) === String(item.employeeId) && String(r.kind) === 'basic' &&
        String(r.id) !== String(item.id || '') && salaryItemActive_(r);
    });
    if (otherBasic.length) throw new Error('الموظف عنده بند أساسي بالفعل — عدّله بدل ما تضيف واحد تاني');
  }
  /* من غير بند أساسي، المسير بيقرا البنود وبيلاقي أساسي صفر — يعني مرتب ناقص.
     الأساسي الأول إجباري قبل أي بدل. */
  if (kind !== 'basic') {
    var hasBasic = readAll_('SalaryItems').some(function (r) {
      return String(r.employeeId) === String(item.employeeId) && String(r.kind) === 'basic' && salaryItemActive_(r);
    });
    if (!hasBasic) throw new Error('ضيف بند «أساسي» الأول — المسير بيقرا البنود، ومن غير أساسي المرتب بيطلع ناقص');
  }
  var insurable = item.insurable === true || String(item.insurable) === '1' || String(item.insurable).toLowerCase() === 'true';
  var rec = merge_(existing || {}, {
    employeeId: item.employeeId, name: name, kind: kind, amount: amount,
    insurable: insurable ? '1' : '0',
    active: existing ? String(existing.active === undefined ? '1' : existing.active) : '1',
    note: item.note || '',
    sortOrder: item.sortOrder === undefined ? numOr0_(existing && existing.sortOrder) : numOr0_(item.sortOrder),
    updatedAt: new Date().toISOString()
  });
  if (existing) { updateRow_('SalaryItems', rec); }
  else {
    rec.id = uid_();
    rec.createdAt = rec.updatedAt;
    appendRow_('SalaryItems', rec);
  }
  cacheClear_();
  return rec;
}

function deleteSalaryItem_(id) {
  var row = findRow_('SalaryItems', id);
  if (!row) throw new Error('البند مش موجود');
  /* الموظف لازم يفضل عنده بند أساسي واحد على الأقل */
  if (String(row.kind) === 'basic') {
    var basics = readAll_('SalaryItems').filter(function (r) {
      return String(r.employeeId) === String(row.employeeId) && String(r.kind) === 'basic' && salaryItemActive_(r) && String(r.id) !== String(id);
    });
    if (!basics.length) throw new Error('ما ينفعش تمسح البند الأساسي الوحيد — الموظف لازم يكون عنده أساسي');
  }
  deleteRow_('SalaryItems', id);
  cacheClear_();
  return { ok: true, id: id };
}

/* ترحيل: كل موظف ليه بنود مش موجودة، بنعملها من الأساسي والبدلات القديمة */
function seedSalaryItems_() {
  var emps = readAll_('Employees');
  var created = 0, employees = 0;
  emps.forEach(function (e) {
    var mine = readAll_('SalaryItems').filter(function (r) { return String(r.employeeId) === String(e.id) && salaryItemActive_(r); });
    if (mine.length) return;
    var basic = numOr0_(e.basicSalary);
    var allow = numOr0_(e.allowances);
    if (!basic && !allow) return;
    if (basic) {
      saveSalaryItem_({ employeeId: e.id, name: 'الراتب الأساسي', kind: 'basic', amount: basic, insurable: true, sortOrder: 0 });
      created++;
    }
    if (allow) {
      saveSalaryItem_({ employeeId: e.id, name: 'بدلات', kind: 'other', amount: allow, insurable: true, sortOrder: 1 });
      created++;
    }
    employees++;
  });
  return { ok: true, created: created, employees: employees };
}

function payslipFor_(month, employeeId) {
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(employeeId); })[0];
  if (!emp) throw new Error('الموظف غير موجود');
  var line = readAll_('Payroll').filter(function (r) {
    return String(r.employeeId) === String(employeeId) && String(r.month) === String(month);
  })[0];
  if (!line) throw new Error('مفيش سطر راتب للشهر ده — شغّل الرواتب الأول');
  var dept = readAll_('Departments').filter(function (d) { return String(d.id) === String(emp.department); })[0];
  return {
    ok: true,
    month: month,
    currency: settingVal_('payroll.currency', 'EGP'),
    employee: { id: emp.id, name: emp.name, code: emp.code, jobTitle: emp.jobTitle, department: dept ? dept.name : '', insuranceNo: emp.insuranceNo, hireDate: emp.hireDate },
    earnings: (function () {
      var out = [];
      var snap = [];
      try { snap = JSON.parse(line.itemsJson || '[]'); } catch (e) { snap = []; }
      if (snap && snap.length) {
        snap.forEach(function (it) { out.push({ label: it.name || (SALARY_KINDS[it.kind] || 'بند'), amount: numOr0_(it.amount), kind: it.kind, insurable: !!it.insurable }); });
      } else {
        out.push({ label: 'الراتب الأساسي', amount: numOr0_(line.basic) });
        out.push({ label: 'بدلات', amount: numOr0_(line.allowances) });
      }
      if (numOr0_(line.overtime)) out.push({ label: 'أجر إضافي', amount: numOr0_(line.overtime) });
      if (numOr0_(line.bonus)) out.push({ label: 'مكافأة', amount: numOr0_(line.bonus) });
      return out;
    })(),
    deductions: [
      { label: 'غياب', amount: numOr0_(line.absenceDeduction) },
      { label: 'تأخير' + (numOr0_(line.lateMinutes) ? ' (' + numOr0_(line.lateMinutes) + ' دقيقة)' : ''), amount: numOr0_(line.lateDeduction) },
      { label: 'تأمينات اجتماعية (حصة العامل)', amount: numOr0_(line.employeeInsurance || line.insurance) },
      { label: 'ضريبة دخل', amount: numOr0_(line.tax) },
      { label: 'صندوق الشهداء', amount: numOr0_(line.martyrsFund) },
      { label: 'سلفة', amount: numOr0_(line.loanDeduction) },
      { label: 'خصومات أخرى', amount: numOr0_(line.otherDeductions) }
    ],
    gross: numOr0_(line.gross) || numOr0_(line.basic) + numOr0_(line.allowances) + numOr0_(line.overtime) + numOr0_(line.bonus),
    totalDeductions: Math.round((
      numOr0_(line.absenceDeduction) + numOr0_(line.lateDeduction) + numOr0_(line.employeeInsurance || line.insurance) + numOr0_(line.tax) +
      numOr0_(line.martyrsFund) + numOr0_(line.loanDeduction) + numOr0_(line.otherDeductions)) * 100) / 100,
    net: numOr0_(line.net),
    employerInsurance: numOr0_(line.employerInsurance),
    costToCompany: numOr0_(line.costToCompany) || Math.round((numOr0_(line.gross) + numOr0_(line.employerInsurance)) * 100) / 100,
    insuranceBase: numOr0_(line.insuranceBase),
    attendance: {
      absentDays: numOr0_(line.absentDays), paidLeaveDays: numOr0_(line.paidLeaveDays),
      unpaidLeaveDays: numOr0_(line.unpaidLeaveDays), periodFrom: line.periodFrom || '', periodTo: line.periodTo || ''
    },
    status: line.status
  };
}

/* جمع عربي صح للعدّ: 1 صف واحد، 2 صفّان، 3-10 صفوف، 11+ صف */
function arRows_(n) {
  var k = numOr0_(n);
  if (k === 1) return 'صف واحد';
  if (k === 2) return 'صفّان';
  if (k >= 3 && k <= 10) return k + ' صفوف';
  return k + ' صف';
}

/* شكل الحساب البنكي: IBAN مصري EG + رقمين تحقق + 25 رقم، أو حساب محلي 24 رقم.
   أي صف من غير حساب سليم ما ينفعش يتحوّل، فبيتستثنى من الملف بدل ما يتبعت فاضي. */
function bankAccountState_(v) {
  var s = String(v === undefined || v === null ? '' : v).replace(/[\s\-]/g, '').toUpperCase();
  if (!s) return { ok: false, reason: 'مفيش حساب بنكي' };
  if (/^EG\d{27}$/.test(s)) return { ok: true, value: s, kind: 'iban' };
  if (/^\d{24}$/.test(s)) return { ok: true, value: s, kind: 'local' };
  return { ok: false, reason: 'شكل الحساب مش صحيح (IBAN مصري 29 خانة يبدأ بـEG، أو 24 رقم)' };
}

/* ملف تحويل بنكي CSV (يبقى نص، وبيتنزّل من المتصفح).
   الصفوف اللي مفيهاش حساب سليم بتتستثنى وبتترجع في الرد مع السبب،
   لأن صف بحساب فاضي بيترفض في البنك أو يتحوّل لحساب غلط. */
function bankFileFor_(month) {
  var rows = readAll_('Payroll').filter(function (r) {
    return String(r.month) === String(month) && (r.status === 'approved' || r.status === 'paid');
  });
  if (!rows.length) throw new Error('مفيش سطور معتمدة للشهر ده — اعتمد الرواتب الأول');
  var emps = readAll_('Employees');
  var lines = ['employeeCode,employeeName,bankAccount,amount,currency,reference'];
  var ready = 0, excluded = [];
  rows.forEach(function (r) {
    var emp = emps.filter(function (e) { return String(e.id) === String(r.employeeId); })[0] || {};
    var acc = bankAccountState_(emp.bankAccount);
    if (!acc.ok) {
      excluded.push({ employeeCode: emp.code || '', employeeName: r.employeeName || emp.name || '', reason: acc.reason });
      return;
    }
    ready++;
    lines.push([
      csvCell_(emp.code || ''), csvCell_(r.employeeName || emp.name || ''),
      csvCell_(acc.value), numOr0_(r.net), settingVal_('payroll.currency', 'EGP'),
      csvCell_(month + '-' + (emp.code || r.employeeId))
    ].join(','));
  });
  if (!ready) throw new Error('مفيش صف بحساب بنكي سليم — صحّح الحسابات الأول (' + excluded.length + ' صف مستثنى)');
  return {
    ok: true, month: month, count: ready, excludedCount: excluded.length, excluded: excluded,
    note: 'جاهز للتحويل: ' + arRows_(ready) + (excluded.length ? ' · مستثنى: ' + arRows_(excluded.length) + ' (نقص الحساب أو شكله)' : ''),
    filename: 'masar-payroll-' + month + '.csv', content: lines.join('\n')
  };
}
function csvCell_(v) {
  var s = String(v === undefined || v === null ? '' : v);
  if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

/* السلف */
function saveLoan_(loan) {
  if (!loan.employeeId) throw new Error('الموظف مطلوب');
  var amount = numOr0_(loan.amount);
  if (amount <= 0) throw new Error('قيمة السلفة لازم تكون أكبر من صفر');
  var count = numOr0_(loan.installments) || 1;
  var rec = merge_({}, loan);
  rec.amount = amount;
  rec.installments = count;
  rec.monthlyDeduction = numOr0_(rec.monthlyDeduction) || Math.round((amount / count) * 100) / 100;
  rec.paidInstallments = numOr0_(rec.paidInstallments);
  rec.remaining = Math.max(0, Math.round((amount - rec.paidInstallments * rec.monthlyDeduction) * 100) / 100);
  rec.status = rec.status || 'active';
  if (rec.id) {
    var cur = findRow_('Loans', rec.id);
    if (!cur) throw new Error('السلفة غير موجودة');
    rec = merge_(cur, loan);
    rec.amount = amount; rec.installments = count;
    rec.monthlyDeduction = numOr0_(rec.monthlyDeduction) || Math.round((amount / count) * 100) / 100;
    rec.remaining = Math.max(0, Math.round((rec.amount - numOr0_(rec.paidInstallments) * rec.monthlyDeduction) * 100) / 100);
    updateRow_('Loans', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = new Date().toISOString();
    appendRow_('Loans', rec);
  }
  cacheClear_();
  return rec;
}

/* ==================== masar-reviews.js ==================== */
/* ===== مسار — التقييم والأداء والأهداف والتقييم الذاتي =====
   ملف من مجموعة ملفات الباك-إند. كل الملفات بتتحط في نفس مشروع
   Apps Script وبتشارك نفس النطاق العام، فترتيب اللصق مش مهم. */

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
    note: rv.selfNote || '',
    /* اسم جهة العمل ولوجوها — المستند بيطلع باسم الشركة، مش باسم المنتج.
       الحقول دي بس (مش العنوان ولا السجل التجاري) لأن الصفحة عامة بلينك. */
    company: (function () {
      var ci = companyIdentity_();
      return { name: ci.name || ci.brandName || '', logoUrl: ci.logoUrl || '' };
    })()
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

/* ==================== masar-requests.js ==================== */
/* ===== مسار — كتالوج الخدمات والحالات والمستندات والطلبات =====
   ملف من مجموعة ملفات الباك-إند. كل الملفات بتتحط في نفس مشروع
   Apps Script وبتشارك نفس النطاق العام، فترتيب اللصق مش مهم. */

function saveRequest_(request, decision) {
  var rec = merge_({}, request);
  var allowed = ['open', 'in_progress', 'done', 'rejected'];
  if (rec.id) {
    var current = findRow_('Requests', rec.id);
    if (!current) throw new Error('الطلب غير موجود');
    rec = merge_(current, request);
    if (decision) {
      /* «موافقة» من اللوحة معناها الطلب دخل التنفيذ، مش حالة خامسة */
      if (String(decision) === 'approved') decision = 'in_progress';
      if (allowed.indexOf(decision) < 0) throw new Error('حالة طلب غير صحيحة');
      rec.status = decision;
    }
    if (String(rec.status) === 'approved') rec.status = 'in_progress';
    if (rec.status && allowed.indexOf(rec.status) < 0) throw new Error('حالة طلب غير صحيحة');
    /* تعديل بيانات: التطبيق على الملف وقت «تم» بس — نفس قاعدة caseDecision_ */
    if (String(rec.status) === 'done' && String(rec.type) === 'data_change' && !rec.appliedAt) {
      applyDataChange_(rec);
      rec.appliedAt = new Date().toISOString();
    }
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

var DEFAULT_SERVICES = [
  { code: 'leave', name: 'طلب إجازة', category: 'الإجازات', approverRole: 'manager', slaHours: 48,
    description: 'طلب إجازة سنوية أو عارضة أو مرضية', fulfillmentSteps: 'موافقة المدير|اعتماد HR|تسجيل في الحضور',
    fields: 'type,fromDate,toDate,substitute,reason', audience: 'employee', sortOrder: 1 },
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
  try { return createCaseInner_(token, serviceCode, fields); }
  catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
}

function createCaseInner_(token, serviceCode, fields) {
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
  /* الإجازة مش طلب عادي: لازم تنشئ سجل إجازة عشان الرصيد والقواعد (الوضع 45 يوم، الحدود، التخصيص) تشتغل */
  var leaveRec = null;
  if (String(svc.code) === 'leave') {
    var typeCode = String(f.type || 'annual');
    if (typeCode === 'emergency') typeCode = 'casual';
    leaveRec = saveLeave_({
      employeeId: emp.id, type: typeCode,
      fromDate: f.fromDate || '', toDate: f.toDate || '',
      substitute: f.substitute || '', substituteName: f.substitute || '',
      reason: f.reason || f.note || ''
    });
  }
  var rec = {
    id: uid_(), employeeId: emp.id, employeeName: emp.name, type: svc.code,
    subject: subject, details: details, status: 'open', priority: f.priority || 'normal',
    assignedTo: '', response: '', serviceCode: svc.code, currentStep: svc.approverRole || 'hr_admin',
    slaDue: new Date(now.getTime() + Number(svc.slaHours || 48) * 3600 * 1000).toISOString(),
    closedAt: '', satisfaction: '', visibility: f.visibility || 'all',
    fields: JSON.stringify(f), createdAt: now.toISOString(), updatedAt: now.toISOString(),
    leaveId: leaveRec ? leaveRec.id : ''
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
    /* تعديل بيانات: بيتطبق على الملف وقت التنفيذ بس */
    if (String(rec.type) === 'data_change') {
      try { applyDataChange_(rec); rec.appliedAt = new Date().toISOString(); } catch (e) {}
    }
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

/* ---------- مستندات الموظف (لوحة HR) ---------- */
function documentsFor_(employeeId) {
  var todayStr = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd');
  var rows = readAll_('Documents').filter(function (d) {
    return !employeeId || String(d.employeeId) === String(employeeId);
  });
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

/* ---------- الورديات ---------- */
function saveShift_(shift) {
  if (!shift.name) throw new Error('اسم الوردية مطلوب');
  var rec = merge_({}, shift);
  rec.startTime = rec.startTime || '09:00';
  rec.endTime = rec.endTime || '17:00';
  rec.graceMinutes = numOr0_(rec.graceMinutes);
  rec.breakMinutes = numOr0_(rec.breakMinutes);
  rec.workDays = rec.workDays === undefined || rec.workDays === '' ? '0,1,2,3,4' : String(rec.workDays);
  rec.active = (rec.active === undefined || rec.active === '' || rec.active === true || rec.active === '1') ? '1' : '0';
  rec.updatedAt = new Date().toISOString();
  if (rec.id) {
    var cur = findRow_('Shifts', rec.id);
    if (!cur) throw new Error('الوردية غير موجودة');
    rec = merge_(merge_(cur, shift), { updatedAt: rec.updatedAt, id: cur.id });
    updateRow_('Shifts', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = rec.updatedAt;
    appendRow_('Shifts', rec);
  }
  return rec;
}

/* ---------- الأذونات (تأخير / انصراف مبكر) ---------- */
var PERMISSION_TYPES = ['late_arrival', 'early_leave'];

function savePermission_(p) {
  if (!p.employeeId) throw new Error('الموظف مطلوب');
  if (!p.date) throw new Error('التاريخ مطلوب');
  if (PERMISSION_TYPES.indexOf(p.type) < 0) throw new Error('نوع الإذن غير صحيح');
  var rec = merge_({}, p);
  rec.minutes = numOr0_(rec.minutes);
  rec.status = rec.status || 'pending';
  rec.updatedAt = new Date().toISOString();
  if (rec.id) {
    var cur = findRow_('Permissions', rec.id);
    if (!cur) throw new Error('الإذن غير موجود');
    rec = merge_(merge_(cur, p), { updatedAt: rec.updatedAt, id: cur.id });
    updateRow_('Permissions', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = rec.updatedAt;
    appendRow_('Permissions', rec);
  }
  return rec;
}

function decidePermission_(id, decision, note, by) {
  if (['approved', 'rejected'].indexOf(decision) < 0) throw new Error('قرار غير صحيح');
  var rec = findRow_('Permissions', id);
  if (!rec) throw new Error('الإذن غير موجود');
  rec.status = decision;
  rec.decidedBy = by || 'HR';
  rec.decidedAt = new Date().toISOString();
  if (note) rec.note = note;
  updateRow_('Permissions', rec);
  if (decision !== 'approved') return { ok: true, permission: rec };
  /* الإذن المعتمد بينعكس على سجل الحضور */
  var att = saveAttendance_({
    employeeId: rec.employeeId,
    date: String(rec.date).slice(0, 10),
    status: 'permission',
    note: (rec.type === 'late_arrival' ? 'إذن تأخير' : 'إذن انصراف') +
      (rec.minutes ? ' — ' + rec.minutes + ' دقيقة' : '') + (rec.fromTime ? ' (' + rec.fromTime + (rec.toTime ? '–' + rec.toTime : '') + ')' : '')
  });
  return { ok: true, permission: rec, attendance: att };
}

/* ---------- المأموريات ---------- */
var MISSION_SCOPES = ['internal', 'external'];

function saveMission_(m) {
  if (!m.employeeId) throw new Error('الموظف مطلوب');
  if (!m.fromDate) throw new Error('تاريخ البداية مطلوب');
  m.scope = m.scope || 'internal';
  if (MISSION_SCOPES.indexOf(m.scope) < 0) throw new Error('نوع المأمورية غير صحيح');
  var rec = merge_({}, m);
  rec.toDate = rec.toDate || rec.fromDate;
  rec.status = rec.status || 'pending';
  rec.updatedAt = new Date().toISOString();
  if (rec.id) {
    var cur = findRow_('Missions', rec.id);
    if (!cur) throw new Error('المأمورية غير موجودة');
    rec = merge_(merge_(cur, m), { updatedAt: rec.updatedAt, id: cur.id });
    updateRow_('Missions', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = rec.updatedAt;
    appendRow_('Missions', rec);
  }
  rec.days = missionDays_(rec);
  return rec;
}

function missionDays_(m) {
  var a = String(m.fromDate || '').slice(0, 10);
  var b = String(m.toDate || m.fromDate || '').slice(0, 10);
  if (!a || !b) return 1;
  var d1 = new Date(a + 'T00:00:00Z').getTime();
  var d2 = new Date(b + 'T00:00:00Z').getTime();
  if (isNaN(d1) || isNaN(d2) || d2 < d1) return 1;
  return Math.min(31, Math.round((d2 - d1) / 86400000) + 1);
}

function decideMission_(id, decision, note, by) {
  if (['approved', 'rejected'].indexOf(decision) < 0) throw new Error('قرار غير صحيح');
  var rec = findRow_('Missions', id);
  if (!rec) throw new Error('المأمورية غير موجودة');
  rec.status = decision;
  rec.decidedBy = by || 'HR';
  rec.decidedAt = new Date().toISOString();
  if (note) rec.note = note;
  rec.days = missionDays_(rec);
  updateRow_('Missions', rec);
  if (decision !== 'approved') return { ok: true, mission: rec };
  /* المأمورية المعتمدة بتتسجل حضور «مأمورية» لكل يوم */
  var start = String(rec.fromDate).slice(0, 10);
  var n = rec.days;
  var written = [];
  for (var i = 0; i < n; i++) {
    written.push(saveAttendance_({
      employeeId: rec.employeeId,
      date: addDays_(start, i),
      status: 'mission',
      note: (rec.scope === 'external' ? 'مأمورية خارجية' : 'مأمورية داخلية') + (rec.destination ? ' — ' + rec.destination : '')
    }));
  }
  return { ok: true, mission: rec, attendance: written };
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

/* ==================== masar-letters.js ==================== */
/* ===== مسار — الخطابات والمستندات: القوالب، الترقيم التسلسلي، تنبيهات الانتهاء ===== */

var LETTER_TEMPLATE_DEFAULTS = [
  { code: 'salary_cert', name: 'تعريف بالراتب', audience: 'external', language: 'ar',
    subject: 'خطاب تعريف بالراتب',
    body: 'إلى من يهمه الأمر،\n\nنشهد بأن السيد/السيدة {{name}}، الحاصل/ة على الرقم القومي {{nationalId}}، يعمل/تعمل لدينا بوظيفة {{jobTitle}} بإدارة {{department}} منذ {{hireDate}}.\n\nويتقاضى/تتقاضى راتبًا شهريًا إجماليًا قدره {{totalSalary}}، موزعًا كالتالي:\nالراتب الأساسي: {{basicSalary}}.\nالبدلات: {{allowances}}.\n\nأُعطي هذا الخطاب بناءً على طلبه/طلبها دون أدنى مسؤولية على الشركة تجاه أي جهة أخرى.',
    note: 'يُصدَر للبنوك والسفارات.' },
  { code: 'experience', name: 'شهادة خبرة', audience: 'external', language: 'ar',
    subject: 'شهادة خبرة',
    body: 'إلى من يهمه الأمر،\n\nتشهد الشركة بأن السيد/السيدة {{name}} قد عمل/تعمل لدينا بوظيفة {{jobTitle}} بإدارة {{department}} في الفترة من {{hireDate}} وحتى تاريخه.\n\nوقد أظهر/ت خلال فترة عمله/عملها كفاءة والتزامًا في أداء المهام الموكلة إليه/إليها.\n\nوقد أُعطيت له/لها هذه الشهادة بناءً على طلبه/طلبها دون التزام على الشركة تجاه أي جهة.',
    note: 'بتتسلم للموظف عند تركه الشركة أو لأي جهة تطلبها.' },
  { code: 'bank_transfer', name: 'خطاب تحويل بنكي', audience: 'external', language: 'ar',
    subject: 'خطاب تحويل راتب',
    body: 'السادة/ بنك {{bankName}}،\n\nنرجو التكرم بتحويل راتب السيد/السيدة {{name}}، صاحب/ة الحساب رقم {{bankAccount}}، إلى الحساب المذكور اعتبارًا من {{today}}.\n\nالراتب الأساسي: {{basicSalary}}.',
    note: 'بيتسلّم للبنك مع صورة البطاقة.' },
  { code: 'termination', name: 'خطاب إنهاء خدمة', audience: 'employee', language: 'ar',
    subject: 'إخطار بانتهاء العلاقة التعاقدية',
    body: 'السيد/السيدة {{name}}،\n\nنُحيطكم علمًا بأن العلاقة التعاقدية بينكم وبين الشركة ستنتهي بتاريخ {{contractEnd}}، وفقًا لبنود عقد العمل المبرم بين الطرفين.\n\nيرجى التنسيق مع إدارة الموارد البشرية لتسليم العُهدة وإنهاء الإجراءات واستلام المستحقات.',
    note: 'يُسلّم بإيصال استلام.' },
  { code: 'warning', name: 'إنذار كتابي', audience: 'employee', language: 'ar',
    subject: 'إنذار',
    body: 'السيد/السيدة {{name}}،\n\nبالإشارة إلى ما صدر منكم بشأن {{reason}}، وبناءً على لائحة العمل الداخلية، نوجه إليكم هذا الإنذار الكتابي بمقتضى المادة {{article}}.\n\nوننبهكم إلى ضرورة الالتزام بتعليمات العمل، وإلا اتخذنا الإجراءات التأديبية الأشد.',
    note: 'محتاج مراجعة من محاسب/محامي على صياغة المادة القانونية.' }
];

function letterTemplateRows_() {
  return cacheGet_('letterTemplates', function () {
    var rows = readAll_('LetterTemplates');
    if (!rows.length) {
      var now = new Date().toISOString();
      LETTER_TEMPLATE_DEFAULTS.forEach(function (t, i) {
        appendRow_('LetterTemplates', merge_(t, { id: 'LT-' + t.code, active: 'true', sortOrder: i + 1, createdAt: now }));
      });
      rows = readAll_('LetterTemplates');
    }
    return rows;
  });
}
function saveLetterTemplate_(t) {
  var rec = merge_({}, t);
  if (rec.id) {
    var cur = findRow_('LetterTemplates', rec.id);
    if (!cur) throw new Error('القالب غير موجود');
    rec = merge_(cur, t);
  }
  if (!rec.name || !rec.body) throw new Error('اسم القالب ونصه مطلوبين');
  rec.code = String(rec.code || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '') || ('tpl_' + uid_().slice(0, 6));
  if (rec.id) {
    updateRow_('LetterTemplates', rec);
  } else {
    rec.id = uid_(); rec.createdAt = new Date().toISOString();
    appendRow_('LetterTemplates', rec);
  }
  cacheClear_();
  return rec;
}

/* الترقيم: LET-2026-0001 لكل سنة على حدة */
function nextLetterSerial_(year) {
  var prefix = 'LET-' + year + '-';
  var max = 0;
  readAll_('Letters').forEach(function (l) {
    var s = String(l.serial || '');
    if (s.indexOf(prefix) !== 0) return;
    var n = Number(s.slice(prefix.length));
    if (n > max) max = n;
  });
  return prefix + String(max + 1).padStart(4, '0');
}

function fillTemplate_(body, vars) {
  /* المتغير المعروف بيتحط حتى لو فاضي (بيطلع فراغ مش {{...}})،
     والمتغير الغلط بيفضل ظاهر عشان يبان إن القالب فيه خطأ. */
  return String(body || '').replace(/\{\{([a-zA-Z]+)\}\}/g, function (m, key) {
    if (vars[key] === undefined || vars[key] === null) return m;
    return String(vars[key]);
  });
}

/* هوية الشركة من الإعدادات: هي اللي بتطبع في ترويسة وتذييل كل مستند.
   مسار هو النظام، مش جهة العمل — الاسم اللي بيطلع في الخطاب هو اسم الشركة. */
function companyIdentity_() {
  function v(k) { return String(settingVal_(k, '') || '').trim(); }
  return {
    ok: true,
    name: v('company.name'), nameEn: v('company.nameEn'), brandName: v('company.brandName'),
    address: v('company.address'), phone: v('company.phone'),
    commercialRegister: v('company.commercialRegister'), taxId: v('company.taxId'),
    insuranceNo: v('company.insuranceNo'), logoUrl: v('company.logoUrl'), legalLine: v('company.legalLine')
  };
}

/* صياغة المبلغ بالعربي الصحيح:
   1 → جنيه مصري واحد · 2 → جنيهان مصريان · 3–10 → جنيهات مصرية · 11–99 → جنيهًا مصريًا · 100+ → جنيه مصري */
function moneyAr_(value, unit) {
  var n = Number(value);
  if (!isFinite(n)) n = 0;
  var neg = n < 0;
  n = Math.abs(n);
  var round = Math.round(n * 100) / 100;
  var whole = Math.floor(round + 1e-9);
  var frac = Math.round((round - whole) * 100);
  var figures = round.toLocaleString('en-US', { maximumFractionDigits: 2 });
  var one = unit === 'usd' ? 'دولار أمريكي' : 'جنيه مصري';
  var two = unit === 'usd' ? 'دولاران أمريكيان' : 'جنيهان مصريان';
  var few = unit === 'usd' ? 'دولارات أمريكية' : 'جنيهات مصرية';
  var many = unit === 'usd' ? 'دولارًا أمريكيًا' : 'جنيهًا مصريًا';
  var phrase;
  if (frac) phrase = figures + ' ' + one;
  else if (whole === 1) phrase = one + ' واحد';
  else if (whole === 2) phrase = two;
  else if (whole >= 3 && whole <= 10) phrase = figures + ' ' + few;
  else if (whole >= 11 && whole <= 99) phrase = figures + ' ' + many;
  else phrase = figures + ' ' + one;
  return (neg ? 'سالب ' : '') + phrase;
}

function letterVars_(emp, extra) {
  var dept = readAll_('Departments').filter(function (d) { return String(d.id) === String(emp.department); })[0];
  var today = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd');
  var vars = {
    name: emp.name || '', jobTitle: emp.jobTitle || '', department: dept ? dept.name : '',
    nationalId: emp.nationalId || '', insuranceNo: emp.insuranceNo || '',
    /* المبالغ بتطلع بصياغتها الكاملة (رقم + وحدة) عشان القالب ما يكرّرهاش */
    basicSalary: moneyAr_(numOr0_(emp.basicSalary)), allowances: moneyAr_(numOr0_(emp.allowances)),
    totalSalary: moneyAr_(numOr0_(emp.basicSalary) + numOr0_(emp.allowances)),
    hireDate: String(emp.hireDate || '').slice(0, 10), contractType: emp.contractType || '',
    contractEnd: String(emp.contractEnd || '').slice(0, 10), today: today,
    companyName: companyIdentity_().name, serial: ''
  };
  Object.keys(extra || {}).forEach(function (k) { vars[k] = extra[k]; });
  return vars;
}

/* إصدار خطاب: بياخد القالب + الموظف، بيملا المتغيرات، بيدي رقم تسلسلي، ويسجله */
function issueLetter_(input) {
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(input.employeeId); })[0];
  if (!emp) throw new Error('الموظف غير موجود');
  var tpl = input.templateId
    ? readAll_('LetterTemplates').filter(function (t) { return String(t.id) === String(input.templateId); })[0]
    : null;
  var body = input.body || (tpl ? tpl.body : '');
  if (!body) throw new Error('نص الخطاب مطلوب');
  var year = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy');
  var serial = nextLetterSerial_(year);
  var vars = letterVars_(emp, merge_({ serial: serial }, input.vars || {}));
  var rec = {
    id: uid_(), serial: serial, employeeId: emp.id, employeeName: emp.name,
    templateId: tpl ? tpl.id : '', templateCode: tpl ? tpl.code : (input.templateCode || 'custom'),
    subject: input.subject || (tpl ? tpl.subject : 'خطاب'),
    body: fillTemplate_(body, vars),
    issuedAt: Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd'),
    issuedBy: input.issuedBy || 'HR',
    status: input.status || 'issued',
    note: input.note || '',
    createdAt: new Date().toISOString()
  };
  appendRow_('Letters', rec);
  cacheClear_();
  return rec;
}

/* ترقية القوالب الافتراضية القديمة: بتشيل بلوك «الرقم/التاريخ» المكرر (الترويسة فيها
   الاتنين) وبتحوّل صياغة المبالغ للصيغة الكاملة. بتلمس القوالب اللي لسه فيها العلامات
   القديمة بس، ومش بتلمس أي قالب عدّله HR بنفسه. تشغيلها مرتين آمن (بعد الترقية مفيش علامة). */
function upgradeLetterTemplates_() {
  try {
    var want = {};
    LETTER_TEMPLATE_DEFAULTS.forEach(function (t) { want[t.code] = t; });
    readAll_('LetterTemplates').forEach(function (t) {
      var def = want[String(t.code)];
      if (!def) return;
      var body = String(t.body || '');
      var legacy = body.indexOf('الرقم: {{serial}}') >= 0 ||
        body.indexOf('{{basicSalary}} جنيهًا مصريًا') >= 0 ||
        body.indexOf('{{totalSalary}} جنيهًا مصريًا') >= 0;
      if (!legacy) return;
      t.body = def.body;
      t.updatedAt = new Date().toISOString();
      updateRow_('LetterTemplates', t);
      cacheClear_();
    });
  } catch (e) { /* الترقية مش حرجة: القالب القديم بيفضل شغال */ }
}

function lettersData_(year) {
  upgradeLetterTemplates_();
  var y = String(year || Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy'));
  var rows = readAll_('Letters');
  return {
    ok: true, year: y,
    templates: letterTemplateRows_(),
    letters: rows,
    nextSerial: nextLetterSerial_(y),
    counts: {
      total: rows.length,
      thisYear: rows.filter(function (l) { return String(l.serial || '').indexOf('LET-' + y + '-') === 0; }).length
    }
  };
}

/* ---------- تنبيهات الانتهاء: مستندات + عقود + فترة اختبار ---------- */
function expiryAlerts_(days) {
  var windowDays = numOr0_(days) || 60;
  var todayStr = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd');
  var limit = addDays_(todayStr, windowDays);
  var docs = readAll_('Documents').filter(function (d) {
    var exp = String(d.expiresAt || '').slice(0, 10);
    return exp && exp >= todayStr && exp <= limit;
  }).map(function (d) {
    var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(d.employeeId); })[0];
    return { kind: 'document', id: d.id, employeeId: d.employeeId, employeeName: emp ? emp.name : '',
      title: (d.title || d.type || 'مستند'), dueDate: String(d.expiresAt).slice(0, 10),
      daysLeft: Math.round((new Date(String(d.expiresAt).slice(0, 10)) - new Date(todayStr)) / 86400000) };
  });
  var contracts = readAll_('Employees').filter(function (e) {
    var end = String(e.contractEnd || '').slice(0, 10);
    return String(e.status) === 'active' && end && end >= todayStr && end <= limit;
  }).map(function (e) {
    return { kind: 'contract', id: e.id, employeeId: e.id, employeeName: e.name,
      title: 'عقد ' + (e.contractType || 'عمل'), dueDate: String(e.contractEnd).slice(0, 10),
      daysLeft: Math.round((new Date(String(e.contractEnd).slice(0, 10)) - new Date(todayStr)) / 86400000) };
  });
  var expired = readAll_('Documents').filter(function (d) {
    var exp = String(d.expiresAt || '').slice(0, 10);
    return exp && exp < todayStr;
  }).map(function (d) {
    var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(d.employeeId); })[0];
    return { kind: 'document', id: d.id, employeeId: d.employeeId, employeeName: emp ? emp.name : '',
      title: (d.title || d.type || 'مستند'), dueDate: String(d.expiresAt).slice(0, 10),
      daysLeft: Math.round((new Date(String(d.expiresAt).slice(0, 10)) - new Date(todayStr)) / 86400000) };
  });
  var all = expired.concat(docs).concat(contracts);
  all.sort(function (a, b) { return String(a.dueDate).localeCompare(String(b.dueDate)); });
  return { ok: true, days: windowDays, today: todayStr, expiredCount: expired.length, alerts: all };
}

/* الخطابات في بوابة الموظف */
/* سجل وصول للبيانات الحساسة: مين فتح أي مستند وإمتى */
function logAccess_(actor, entity, entityId, label) {
  try {
    var sh = sheet_('AuditLog');
    appendRow_('AuditLog', {
      id: uid_(), at: nowIso_(),
      actorId: (actor && actor.id) || '', actorName: (actor && actor.name) || '',
      actorRole: (actor && actor.role) || '', entity: entity, entityId: entityId || '',
      entityLabel: label || '', action: 'view', field: '', from: '', to: '',
      source: 'api', note: 'فتح مستند'
    });
  } catch (e) { /* السجل مش حرج لدرجة تمنع العرض */ }
}

/* قسيمة واحدة بالتفصيل — أي فتح بيتسجل في سجل الوصول */
function payslipDetail_(token, id) {
  var ctx = requireUser_(token);
  var privileged = ctx.owner || ctx.role === 'hr_admin' || ctx.role === 'payroll_officer';
  if (!privileged && !ctx.user.employeeId) return { ok: false, error: 'الحساب مش مربوط بملف موظف' };
  var row = readAll_('Payroll').filter(function (p) { return String(p.id) === String(id); })[0];
  if (!row) return { ok: false, error: 'القسيمة مش موجودة' };
  if (!privileged && String(row.employeeId) !== String(ctx.user.employeeId)) {
    return { ok: false, error: 'القسيمة مش بتاعتك' };
  }
  if (!payslipVisible_(ctx, row)) {
    return { ok: false, error: 'القسيمة لسه مسودة — مش متاحة قبل الاعتماد' };
  }
  logAccess_(ctx.user, 'Payroll', row.id, 'قسيمة ' + (row.month || ''));
  return { ok: true, payslip: row };
}

function myLetters_(token) {
  var ctx = requireUser_(token);
  if (!ctx.user.employeeId) return { ok: false, error: 'الحساب مش مربوط بملف موظف' };
  var rows = readAll_('Letters').filter(function (l) { return String(l.employeeId) === String(ctx.user.employeeId); });
  if (rows.length) logAccess_(ctx.user, 'Letters', '', 'خطاباتي (' + rows.length + ')');
  /* هوية الشركة بتروح مع الخطابات عشان الترويسة والطباعة تطلع باسم جهة العمل */
  return { ok: true, letters: rows, company: companyIdentity_() };
}

/* ==================== masar-cycles.js ==================== */
/* ===== مسار — دورات التقييم والأهداف: فتح الدورة، التقييم الذاتي، تقييم المدير، الإقرار ===== */

var REVIEW_KEYS = ['scoreWork', 'scoreQuality', 'scoreTeamwork', 'scoreInitiative', 'scoreDiscipline'];

function reviewCycleRows_() {
  return cacheGet_('reviewCycles', function () {
    var rows = readAll_('ReviewCycles');
    if (!rows.length) {
      var now = new Date().toISOString();
      var y = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy');
      appendRow_('ReviewCycles', {
        id: 'RC-' + y, name: 'دورة ' + y + ' السنوية', year: y, type: 'annual',
        startDate: y + '-01-01', endDate: y + '-12-31',
        selfFrom: y + '-12-01', selfTo: y + '-12-15',
        managerFrom: y + '-12-15', managerTo: y + '-12-25',
        status: 'draft', note: 'محتاج ضبط تواريخها على سياسة الشركة.', createdAt: now
      });
      rows = readAll_('ReviewCycles');
    }
    return rows;
  });
}

function saveReviewCycle_(c) {
  var rec = merge_({}, c);
  if (rec.id) {
    var cur = findRow_('ReviewCycles', rec.id);
    if (!cur) throw new Error('الدورة غير موجودة');
    rec = merge_(cur, c);
  }
  if (!rec.name) throw new Error('اسم الدورة مطلوب');
  rec.year = String(rec.year || Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy'));
  rec.status = ['draft', 'open', 'closed'].indexOf(rec.status) >= 0 ? rec.status : 'draft';
  if (rec.id) {
    updateRow_('ReviewCycles', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = new Date().toISOString();
    appendRow_('ReviewCycles', rec);
  }
  cacheClear_();
  return rec;
}

/* فتح الدورة: بيعمل تقييم لكل موظف على رأس العمل، وبيولّد رابط تقييم ذاتي لكل واحد */
function openReviewCycle_(cycleId) {
  var cycle = readAll_('ReviewCycles').filter(function (c) { return String(c.id) === String(cycleId); })[0];
  if (!cycle) throw new Error('الدورة غير موجودة');
  if (cycle.status === 'closed') throw new Error('الدورة مقفولة');
  var emps = readAll_('Employees').filter(function (e) { return String(e.status) === 'active'; });
  if (!emps.length) throw new Error('مفيش موظفين على رأس العمل');
  var existing = readAll_('Reviews');
  var made = 0, skipped = 0;
  emps.forEach(function (e) {
    var has = existing.filter(function (r) {
      return String(r.employeeId) === String(e.id) && String(r.cycleId) === String(cycle.id);
    })[0];
    if (has) { skipped++; return; }
    appendRow_('Reviews', {
      id: uid_(), employeeId: e.id, employeeName: e.name, cycleId: cycle.id,
      cycle: cycle.name, period: cycle.year, status: 'draft',
      selfToken: uid_() + uid_(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
    });
    made++;
  });
  cycle.status = 'open';
  cycle.openedAt = new Date().toISOString();
  updateRow_('ReviewCycles', cycle);
  cacheClear_();
  return { ok: true, cycleId: cycle.id, created: made, skipped: skipped };
}

function cycleProgress_(cycleId) {
  var rows = readAll_('Reviews').filter(function (r) { return String(r.cycleId) === String(cycleId); });
  var out = { total: rows.length, selfDone: 0, managerDone: 0, final: 0, acknowledged: 0, avgSelf: 0, avgManager: 0 };
  var selfSum = 0, mgrSum = 0;
  rows.forEach(function (r) {
    if (r.selfSubmittedAt) { out.selfDone++; selfSum += numOr0_(r.selfTotal); }
    if (r.managerSubmittedAt || r.status === 'final') { out.managerDone++; mgrSum += numOr0_(r.total); }
    if (r.status === 'final') out.final++;
    if (r.acknowledgedAt) out.acknowledged++;
  });
  out.avgSelf = out.selfDone ? Math.round((selfSum / out.selfDone) * 100) / 100 : 0;
  out.avgManager = out.managerDone ? Math.round((mgrSum / out.managerDone) * 100) / 100 : 0;
  out.selfPct = out.total ? Math.round((out.selfDone / out.total) * 100) : 0;
  out.managerPct = out.total ? Math.round((out.managerDone / out.total) * 100) : 0;
  return out;
}

/* تقييم المدير: بيسجّل الدرجات ويثبّت إن المدير خلّص */
function submitManagerReview_(reviewId, scores, note, reviewer) {
  var rv = readAll_('Reviews').filter(function (r) { return String(r.id) === String(reviewId); })[0];
  if (!rv) throw new Error('التقييم غير موجود');
  /* بنبدأ من السطر الحالي عشان employeeId/period يفضلوا موجودين */
  var patch = merge_(rv, { id: rv.id, reviewer: reviewer || 'المدير المباشر', managerNote: String(note || '').slice(0, 2000) });
  REVIEW_KEYS.forEach(function (k) {
    if (scores && scores[k] !== undefined && scores[k] !== '') {
      var v = Number(scores[k]);
      if (isNaN(v) || v < 0 || v > 5) throw new Error('كل بند لازم يكون من 0 لـ 5');
      patch[k] = v;
    }
  });
  patch.managerSubmittedAt = new Date().toISOString();
  patch.status = 'final';
  return saveReview_(patch);
}

/* إقرار الموظف بالتقييم النهائي (من بوابة الموظف) */
function acknowledgeReview_(token, reviewId, comment) {
  var ctx = requireUser_(token);
  var rv = readAll_('Reviews').filter(function (r) { return String(r.id) === String(reviewId); })[0];
  if (!rv) return { ok: false, error: 'التقييم غير موجود' };
  if (String(rv.employeeId) !== String(ctx.user.employeeId)) return { ok: false, error: 'ده مش تقييمك' };
  if (rv.status !== 'final') return { ok: false, error: 'التقييم لسه مش نهائي' };
  rv.acknowledgedAt = new Date().toISOString();
  rv.acknowledgedBy = ctx.user.name || '';
  rv.employeeComment = String(comment || '').slice(0, 2000);
  updateRow_('Reviews', rv);
  return { ok: true, review: { id: rv.id, acknowledgedAt: rv.acknowledgedAt } };
}

/* الأهداف: ربط الهدف بدورة، وتقدّم الدورة */
function saveGoalForCycle_(goal) {
  var rec = merge_({}, goal);
  if (!rec.cycleId) {
    var open = reviewCycleRows_().filter(function (c) { return c.status === 'open'; })[0];
    if (open) rec.cycleId = open.id;
  }
  if (!rec.id) rec.createdAt = new Date().toISOString();
  rec.updatedAt = new Date().toISOString();
  return saveObjective_(rec);
}

function cyclesData_() {
  var cycles = reviewCycleRows_().slice().sort(function (a, b) { return String(b.year).localeCompare(String(a.year)); });
  return {
    ok: true,
    cycles: cycles.map(function (c) {
      return merge_(c, { progress: cycleProgress_(c.id) });
    }),
    objectives: readAll_('Objectives'),
    reviews: readAll_('Reviews').map(function (r) {
      return { id: r.id, employeeId: r.employeeId, employeeName: r.employeeName, cycleId: r.cycleId,
        period: r.period, status: r.status, total: r.total, selfTotal: r.selfTotal,
        selfSubmittedAt: r.selfSubmittedAt, managerSubmittedAt: r.managerSubmittedAt,
        acknowledgedAt: r.acknowledgedAt, rating: r.rating };
    })
  };
}

/* ==================== masar-recruit.js ==================== */
/* ===== مسار — التوظيف: الوظائف والمرشحين والتقديم والسيرة الذاتية =====
   ملف من مجموعة ملفات الباك-إند. كل الملفات بتتحط في نفس مشروع
   Apps Script وبتشارك نفس النطاق العام، فترتيب اللصق مش مهم. */

function publicJob_(j) {
  return { id:j.id, title:j.title, department:j.department, location:j.location, type:j.type,
    headcount:j.headcount, salaryMin:j.salaryMin, salaryMax:j.salaryMax, salaryNote:j.salaryNote,
    status:j.status, description:j.description, requirements:j.requirements, customQuestion:j.customQuestion };
}

/* ---------- العمليات ---------- */

function apply_(candidate, cvFile) {
  // Honeypot: حقل مخفي لا يملؤه البشر؛ إن امتلأ نتظاهر بالنجاح ونرمي الطلب.
  if (candidate.website) return { ok: true, id: uid_() };
  /* موافقة صريحة على إشعار الخصوصية — ق. حماية البيانات 151/2020 */
  var consented = candidate.consent === true || String(candidate.consent) === 'true' || String(candidate.consent) === 'on';
  if (!consented) throw new Error('لازم توافق على إشعار الخصوصية قبل إرسال الطلب');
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
    onboardingChecklist: '', stageChangedAt: now,
    /* الموافقة على إشعار الخصوصية بتتسجل بتاريخها ونسختها — إثبات الامتثال */
    consentAt: now, consentVersion: String(candidate.consentVersion || 'privacy-2026-01')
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

function checkDemoRate_() {
  // نموذج طلب العرض عام: 60 طلب في الساعة كحد أقصى.
  var cache = CacheService.getScriptCache();
  var bucket = 'demo_' + Utilities.formatDate(new Date(), 'GMT', 'yyyyMMddHH');
  var count = Number(cache.get(bucket) || 0) + 1;
  cache.put(bucket, String(count), 3700);
  if (count > 60) throw new Error('وصلنا عدد كبير من الطلبات حاليًا، حاول مرة أخرى بعد قليل');
}

function checkApplyRate_() {
  // حد تقريبي ضد إغراق النموذج العام: 120 تقديمًا في الساعة كحد أقصى.
  var cache = CacheService.getScriptCache();
  var bucket = 'apply_' + Utilities.formatDate(new Date(), 'GMT', 'yyyyMMddHH');
  var count = Number(cache.get(bucket) || 0) + 1;
  cache.put(bucket, String(count), 3700);
  if (count > 120) throw new Error('وصلنا عدد كبير من الطلبات حاليًا، حاول مرة أخرى بعد قليل');
}

/* طلب عرض من الموقع التعريفي — مسار عام بدون PIN، بحد بسيط ضد الإغراق */
function requestDemo_(demo) {
  if (demo.website) return { ok: true };  // honeypot
  checkApplyRate_();
  var name = String(demo.name || '').trim();
  var phone = String(demo.phone || '').trim();
  var company = String(demo.company || '').trim();
  if (!name || !phone) throw new Error('الاسم ورقم الموبايل مطلوبين');
  var key = phoneKey_(phone);
  if (key.length < 10 || key.length > 15) throw new Error('رقم الموبايل غير صحيح');
  if (demo.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(demo.email))) throw new Error('البريد الإلكتروني غير صحيح');
  var dup = readAll_('DemoRequests').filter(function (d) {
    return phoneKey_(d.phone) === key && String(d.createdAt || '').slice(0, 10) === Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd');
  })[0];
  if (dup) return { ok: true, duplicate: true };
  var rec = {
    id: uid_(), name: name, company: company, phone: phone,
    email: String(demo.email || '').trim(), employees: String(demo.employees || '').trim(),
    message: String(demo.message || '').slice(0, 1000), source: 'site', status: 'new',
    createdAt: new Date().toISOString()
  };
  appendRow_('DemoRequests', rec);
  cacheClear_();
  return { ok: true, id: rec.id };
}

/* ==================== masar-audit.js ==================== */
/**
 * مسار — المرحلة التاسعة: سجل التغييرات (Audit Log) + الإشعارات (Notifications)
 * ---------------------------------------------------------------------------
 * المبدأ: كل سجل له أثر — مين غيّر إيه وامتى، والقيمة القديمة والجديدة.
 * التسجيل بيحصل أوتوماتيك من appendRow_ / updateRow_ / deleteRow_ في masar-core.js
 * (الدالة auditHook_ تحت)، فمفيش شاشة محتاجة تفتكر تسجّل بنفسها.
 *
 * الشيتات اللي بتتسجل: كل الشيتات ما عدا AuditLog و Notifications و Logs.
 * الشيتات اللي مبتتسجلش خالص: AuditLog (تفادي التكرار اللانهائي).
 *
 * الإعدادات (Settings):
 *   audit.enabled          = 1     (0 = وقف التسجيل)
 *   audit.retentionMonths  = 24    مدة الاحتفاظ بسجل التغييرات
 *   notifications.docDays  = 30    التنبيه قبل انتهاء المستند بكام يوم
 */

/* ---------- تعريف الشيتات الجديدة ---------- */
if (typeof SHEETS === 'object' && SHEETS) {
  if (!SHEETS.AuditLog) {
    SHEETS.AuditLog = ['id', 'at', 'actorId', 'actorName', 'actorRole', 'entity', 'entityId',
      'entityLabel', 'action', 'field', 'from', 'to', 'note', 'source'];
  }
  if (!SHEETS.Notifications) {
    SHEETS.Notifications = ['id', 'at', 'audience', 'employeeId', 'userId', 'title', 'body',
      'type', 'link', 'readAt', 'createdBy', 'note'];
  }
}

var AUDIT_SKIP_ = { AuditLog: 1, Notifications: 1, Logs: 1 };
var AUDIT_FIELD_MAX_ = 240;
var AUDIT_DIFF_MAX_ = 40;

/* الفاعل الحالي — بيتحدد مرة واحدة في بداية doPost عن طريق setAuditActor_ */
var AUDIT_ACTOR_ = { id: 'system', name: 'النظام', role: 'system' };

function setAuditActor_(actor) {
  AUDIT_ACTOR_ = actor || { id: 'system', name: 'النظام', role: 'system' };
  return AUDIT_ACTOR_;
}

/* الفاعل من جسم الطلب: توكن مستخدم، أو PIN المدير، أو النظام */
function actorFromBody_(body) {
  body = body || {};
  if (body.token) {
    try {
      var p = parseToken_(body.token);
      if (p && p.userId) {
        var u = findRow_('Users', p.userId) || {};
        return { id: p.userId, name: u.name || p.name || '', role: p.role || u.role || 'user' };
      }
    } catch (e) { /* توكن بايظ — نكمل */ }
  }
  if (body.pin) return { id: 'admin', name: 'مدير النظام', role: 'admin' };
  return { id: 'public', name: 'زائر', role: 'public' };
}

function auditEnabled_() {
  try {
    if (cacheGet_('setting.audit.enabled', function () { return settingValue_('audit.enabled', '1'); }) === '0') return false;
  } catch (e) { /* لو الإعدادات مش متاحة، نسجّل */ }
  return true;
}

function auditClip_(v) {
  var s = (v === null || v === undefined) ? '' : String(v);
  if (s.length > AUDIT_FIELD_MAX_) s = s.slice(0, AUDIT_FIELD_MAX_) + '…';
  return s;
}

/* ---------- الهوك اللي بينده من masar-core ---------- */

/**
 * @param {string} name   اسم الشيت
 * @param {string} action create | update | delete
 * @param {object} before السجل قبل التغيير (null للإنشاء)
 * @param {object} after  السجل بعد التغيير (null للحذف)
 * @param {object} meta   { note, source }
 */
/* ===== حجب البيانات الحساسة (ق. حماية البيانات 151/2020) =====
   الرقم القومي والحساب البنكي ما بيتكتبوش كاملين في السجل ولا في أي قائمة عامة. */
var SENSITIVE_FIELDS = ['nationalId', 'bankAccount', 'insuranceNo', 'passHash', 'salt'];
function maskValue_(v) {
  var s = String(v === undefined || v === null ? '' : v).trim();
  if (!s) return '';
  if (s.length <= 4) return '****';
  return '****' + s.slice(-4);
}
function maskSensitive_(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  var out = merge_({}, obj);
  SENSITIVE_FIELDS.forEach(function (k) {
    if (out[k] !== undefined && out[k] !== null && String(out[k]) !== '') out[k] = maskValue_(out[k]);
  });
  return out;
}

function auditHook_(name, action, before, after, meta) {
  try {
    if (AUDIT_SKIP_[name]) return;
    if (!auditEnabled_()) return;
    var rec = after || before || {};
    var actor = AUDIT_ACTOR_ || { id: 'system', name: 'النظام', role: 'system' };
    var base = {
      at: nowIso_(),
      actorId: actor.id || '',
      actorName: actor.name || '',
      actorRole: actor.role || '',
      entity: name,
      entityId: rec.id || rec.key || rec.code || '',
      entityLabel: auditLabel_(name, rec),
      source: (meta && meta.source) || 'api',
      note: (meta && meta.note) || ''
    };
    var rows = [];
    if (action === 'update' && before) {
      var changed = auditDiff_(before, after || {});
      if (!changed.length) return;
      changed.slice(0, AUDIT_DIFF_MAX_).forEach(function (d) {
        var sensitive = SENSITIVE_FIELDS.indexOf(String(d.field)) >= 0;
        rows.push(merge_(base, { action: 'update', field: d.field,
          from: sensitive ? maskValue_(d.from) : d.from, to: sensitive ? maskValue_(d.to) : d.to }));
      });
      if (changed.length > AUDIT_DIFF_MAX_) {
        rows.push(merge_(base, { action: 'update', field: '(+' + (changed.length - AUDIT_DIFF_MAX_) + ')', from: '', to: '' }));
      }
    } else {
      rows.push(merge_(base, { action: action, field: '', from: '', to: '' }));
    }
    rows.forEach(function (r) {
      r.id = uid_();
      appendRow_('AuditLog', r);
    });
  } catch (e) {
    /* السجل مايوقفش أي عملية أساسية */
  }
}

function auditDiff_(before, after) {
  var out = [];
  var keys = {};
  Object.keys(before || {}).forEach(function (k) { keys[k] = 1; });
  Object.keys(after || {}).forEach(function (k) { keys[k] = 1; });
  Object.keys(keys).forEach(function (k) {
    if (k === 'updatedAt' || k === 'id') return;
    var a = before ? before[k] : '';
    var b = after ? after[k] : '';
    if (auditClip_(a) !== auditClip_(b)) out.push({ field: k, from: auditClip_(a), to: auditClip_(b) });
  });
  return out;
}

/* اسم مقروء للسجل: موظف/وظيفة/طلب... */
function auditLabel_(entity, rec) {
  if (!rec) return '';
  if (rec.name) return String(rec.name);
  if (rec.employeeName) return String(rec.employeeName);
  if (rec.title) return String(rec.title);
  if (rec.subject) return String(rec.subject);
  if (rec.key) return String(rec.key);
  return '';
}

var AUDIT_ENTITY_LABELS_ = {
  Jobs: 'وظيفة', Candidates: 'مرشح', Employees: 'موظف', Departments: 'إدارة',
  Attendance: 'حضور', Leaves: 'إجازة', LeaveTypes: 'نوع إجازة', LeaveBalances: 'رصيد إجازة',
  Payroll: 'سطر راتب', Loans: 'سلفة', Reviews: 'تقييم', ReviewCycles: 'دورة تقييم',
  Objectives: 'هدف', Requests: 'طلب', Documents: 'مستند', Letters: 'خطاب',
  LetterTemplates: 'قالب خطاب', Users: 'مستخدم', Settings: 'إعداد', DemoRequests: 'طلب عرض'
};

function auditEntityLabel_(name) { return AUDIT_ENTITY_LABELS_[name] || name; }

/* ---------- قراءة السجل ---------- */

/**
 * params: { entity, entityId, actorId, from, to, q, limit, offset }
 * بيرجّع { ok, rows, total, entities, actors }
 */
function auditList_(params) {
  params = params || {};
  var all = readAll_('AuditLog');
  var limit = Math.min(Number(params.limit) || 100, 500);
  var offset = Number(params.offset) || 0;
  var q = String(params.q || '').trim().toLowerCase();
  var rows = all.filter(function (r) {
    if (params.entity && String(r.entity) !== String(params.entity)) return false;
    if (params.entityId && String(r.entityId) !== String(params.entityId)) return false;
    if (params.actorId && String(r.actorId) !== String(params.actorId)) return false;
    if (params.action && String(r.action) !== String(params.action)) return false;
    var at = String(r.at || '');
    if (params.from && at < String(params.from)) return false;
    if (params.to && at > String(params.to) + '~') return false;
    if (q) {
      var hay = [r.entity, r.entityId, r.entityLabel, r.actorName, r.field, r.from, r.to, r.note].join(' ').toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  });
  var entities = {};
  var actors = {};
  all.forEach(function (r) {
    entities[r.entity] = (entities[r.entity] || 0) + 1;
    if (r.actorName) actors[r.actorName] = (actors[r.actorName] || 0) + 1;
  });
  return {
    ok: true,
    total: rows.length,
    rows: rows.slice(offset, offset + limit).map(function (r) {
      return merge_(r, { entityLabel2: auditEntityLabel_(r.entity) });
    }),
    entities: Object.keys(entities).map(function (k) { return { entity: k, label: auditEntityLabel_(k), count: entities[k] }; })
      .sort(function (a, b) { return b.count - a.count; }),
    actors: Object.keys(actors).map(function (k) { return { name: k, count: actors[k] }; })
      .sort(function (a, b) { return b.count - a.count; })
  };
}

/* أثر سجل واحد (ملف الموظف مثلًا) */
function auditTrail_(entity, entityId) {
  var res = auditList_({ entity: entity, entityId: entityId, limit: 500 });
  return { ok: true, entity: entity, entityId: entityId, rows: res.rows, total: res.total };
}

/* ملخص للوحة: آخر التغييرات + أكتر الناس نشاطًا */
function auditSummary_(limit) {
  var all = readAll_('AuditLog');
  var byDay = {};
  all.forEach(function (r) {
    var d = String(r.at || '').slice(0, 10);
    if (d) byDay[d] = (byDay[d] || 0) + 1;
  });
  var days = Object.keys(byDay).sort().slice(-14).map(function (d) { return { date: d, count: byDay[d] }; });
  return { ok: true, total: all.length, last: all.slice(0, limit || 20), days: days };
}

/* حذف السجلات الأقدم من مدة الاحتفاظ (بيتندة يدويًا أو من trigger سنوي) */
function auditPurge_() {
  var months = Number(settingValue_('audit.retentionMonths', '24')) || 24;
  var cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - months);
  var iso = cutoff.toISOString();
  var sh = sheet_('AuditLog');
  var all = readAll_('AuditLog');
  var doomed = all.filter(function (r) { return String(r.at || '') < iso; });
  /* الحذف من الآخر للأول عشان المؤشرات تفضل صح */
  doomed.slice().reverse().forEach(function (r) { deleteRow_('AuditLog', r.id); });
  return { ok: true, removed: doomed.length, cutoff: iso, sheetRows: sh.getLastRow() };
}

/* =====================================================================
   الإشعارات
   ===================================================================== */

/**
 * notify_({ audience:'employee'|'all'|'role', employeeId, role, title, body, type, link, createdBy })
 * الإشعار لمستخدم واحد أو لكل الموظفين أو لدور معين.
 */
function notify_(opts) {
  opts = opts || {};
  if (!opts.title) throw new Error('عنوان الإشعار مطلوب');
  var at = nowIso_();
  var base = {
    at: at,
    audience: opts.audience || 'employee',
    employeeId: opts.employeeId || '',
    userId: opts.userId || '',
    title: String(opts.title),
    body: String(opts.body || ''),
    type: opts.type || 'info',
    link: opts.link || '',
    readAt: '',
    note: opts.note || '',
    createdBy: opts.createdBy || (AUDIT_ACTOR_ && AUDIT_ACTOR_.name) || 'النظام'
  };
  if (base.audience === 'role' && opts.role) base.userId = 'role:' + opts.role;
  base.id = uid_();
  appendRow_('Notifications', base);
  return base;
}

/* إشعار لمجموعة موظفين مرة واحدة */
function notifyMany_(employeeIds, opts) {
  var out = [];
  (employeeIds || []).forEach(function (id) {
    if (!id) return;
    out.push(notify_(merge_(opts || {}, { audience: 'employee', employeeId: String(id) })));
  });
  return { ok: true, count: out.length };
}

/**
 * إشعارات المستخدم الحالي: اللي على employeeId بتاعه + اللي على دوره + اللي للكل.
 * token: توكن المستخدم (من login_).
 */
function myNotifications_(token, opts) {
  opts = opts || {};
  var me = requireUser_(token);
  var uid = String((me.user && me.user.id) || '');
  var user = findRow_('Users', uid) || {};
  var empId = String(user.employeeId || '');
  var role = String(user.role || '');
  var unreadOnly = !!opts.unreadOnly;
  var rows = readAll_('Notifications').filter(function (n) {
    var aud = String(n.audience || 'employee');
    var mine = (aud === 'all') ||
      (aud === 'employee' && empId && String(n.employeeId) === empId) ||
      (aud === 'employee' && uid && String(n.userId) === uid) ||
      (aud === 'role' && String(n.userId) === 'role:' + role);
    if (!mine) return false;
    if (unreadOnly && n.readAt) return false;
    return true;
  });
  return {
    ok: true,
    unread: rows.filter(function (n) { return !n.readAt; }).length,
    rows: rows.slice(0, Math.min(Number(opts.limit) || 50, 200))
  };
}

/* كل الإشعارات (للمدير) */
function listNotifications_(params) {
  params = params || {};
  var rows = readAll_('Notifications').filter(function (n) {
    if (params.type && String(n.type) !== String(params.type)) return false;
    if (params.employeeId && String(n.employeeId) !== String(params.employeeId)) return false;
    return true;
  });
  return { ok: true, total: rows.length, rows: rows.slice(0, Math.min(Number(params.limit) || 100, 500)) };
}

function markNotificationRead_(token, id) {
  var me = requireUser_(token);
  var n = findRow_('Notifications', id);
  if (!n) throw new Error('الإشعار غير موجود');
  var uid = String((me.user && me.user.id) || '');
  var user = findRow_('Users', uid) || {};
  var aud = String(n.audience || 'employee');
  var empId = String(user.employeeId || '');
  var mine = (aud === 'all') ||
    (aud === 'employee' && ((empId && String(n.employeeId) === empId) || (uid && String(n.userId) === uid))) ||
    (aud === 'role' && String(n.userId) === 'role:' + String(user.role || ''));
  if (!mine) throw new Error('الإشعار مش بتاعك');
  n.readAt = n.readAt || nowIso_();
  updateRow_('Notifications', n);
  return { ok: true, id: id, readAt: n.readAt };
}

function markAllNotificationsRead_(token) {
  var res = myNotifications_(token, { unreadOnly: true, limit: 200 });
  var n = 0;
  res.rows.forEach(function (r) {
    try { markNotificationRead_(token, r.id); n++; } catch (e) { /* نتخطى */ }
  });
  return { ok: true, marked: n };
}

/* ---------- إشعارات تلقائية ---------- */

/* مستندات قربت تنتهي (افتراضي 30 يوم) + عقود قربت تخلص — مرة واحدة في الشهر لكل سجل */
function notifyExpiring_() {
  var days = Number(settingValue_('notifications.docDays', '30')) || 30;
  var today = todayIso_();
  var horizon = addDays_(today, days);
  var made = [];
  function monthKey() { return today.slice(0, 7); }

  var docs = readAll_('Documents');
  docs.forEach(function (d) {
    var exp = String(d.expiresAt || '');
    if (!exp || exp < today || exp > horizon) return;
    var tag = 'doc:' + d.id + ':' + monthKey();
    if (notificationExists_(tag)) return;
    try {
      notify_({
        audience: 'employee', employeeId: d.employeeId,
        title: 'مستند قرب ينتهي: ' + (d.title || d.type || ''),
        body: 'ينتهي في ' + exp + ' (' + daysLeft_(today, exp) + ' يوم).',
        type: 'document', link: 'documents', note: tag, createdBy: 'النظام'
      });
      notify_({ audience: 'role', role: 'hr', title: 'مستند موظف قرب ينتهي: ' + (d.title || ''),
        body: (d.employeeName || d.employeeId) + ' — ينتهي في ' + exp, type: 'document', link: 'documents', note: tag, createdBy: 'النظام' });
      made.push(tag);
    } catch (e) { /* نتخطى */ }
  });

  var emps = readAll_('Employees');
  emps.forEach(function (e) {
    var end = String(e.contractEnd || '');
    if (!end || e.status === 'left') return;
    if (end < today || end > horizon) return;
    var tag = 'contract:' + e.id + ':' + monthKey();
    if (notificationExists_(tag)) return;
    try {
      notify_({ audience: 'role', role: 'hr', title: 'عقد قرب ينتهي: ' + (e.name || ''),
        body: 'عقد ' + (e.name || '') + ' ينتهي في ' + end, type: 'contract', link: 'employees', note: tag, createdBy: 'النظام' });
      made.push(tag);
    } catch (err) { /* نتخطى */ }
  });

  return { ok: true, created: made.length, window: days, horizon: horizon };
}

/* منع تكرار نفس الإشعار — بنستخدم الـbody/title كبصمة مع الشهر */
function notificationExists_(tag) {
  /* البصمة بتتخزن في type كـ "auto" وفي الـbody كسطر أول */
  var all = readAll_('Notifications');
  for (var i = 0; i < all.length; i++) {
    if (String(all[i].createdBy) === 'النظام' && String(all[i].note || '') === tag) return true;
    if (String(all[i].title || '').indexOf('#' + tag) === 0) return true;
  }
  return false;
}

/* ---------- أدوات صغيرة ---------- */

function nowIso_() {
  return Utilities.formatDate(new Date(), 'Africa/Cairo', "yyyy-MM-dd'T'HH:mm:ss");
}

function todayIso_() {
  return Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd');
}

function daysLeft_(fromIso, toIso) {
  var a = new Date(fromIso + 'T00:00:00Z').getTime();
  var b = new Date(toIso + 'T00:00:00Z').getTime();
  return Math.round((b - a) / 86400000);
}

/* قيمة إعداد من شيت Settings مع افتراضي */
function settingValue_(key, fallback) {
  var rows = readAll_('Settings');
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].key) === String(key)) return rows[i].value;
  }
  return fallback;
}

/* بذور إعدادات المرحلة التاسعة — بتتنده من payrollSettings/الإعدادات */
function seedAuditSettings_() {
  var seeds = [
    ['audit.enabled', '1', 'تسجيل كل التغييرات', 'سياسة داخلية — كل سجل له أثر'],
    ['audit.retentionMonths', '24', 'مدة الاحتفاظ بسجل التغييرات (شهور)', 'سياسة داخلية'],
    ['notifications.docDays', '30', 'التنبيه قبل انتهاء المستند بكام يوم', 'سياسة داخلية']
  ];
  seeds.forEach(function (s) {
    if (!settingValue_(s[0], null)) {
      appendRow_('Settings', { key: s[0], value: s[1], label: s[2], note: s[3], updatedAt: nowIso_() });
    }
  });
  return { ok: true, keys: seeds.map(function (s) { return s[0]; }) };
}

/* =====================================================================
   v11 — الحسابات والقيد المحاسبي، ملف التأمينات، فحص كشف الراتب،
   منشئ التقارير وتعريفاته المحفوظة، سجل الشاشات، أجهزة البصمة.
   ===================================================================== */

/* ---------- شجرة الحسابات: بذور عامة قابلة للتعديل، مش أرقام شركة ---------- */
var ACCOUNT_DEFAULTS = [
  { code: '1100', name: 'النقدية بالخزينة', type: 'asset' },
  { code: '1200', name: 'البنوك', type: 'asset' },
  { code: '2100', name: 'مستحقات الرواتب (صافي للموظفين)', type: 'liability' },
  { code: '2200', name: 'التأمينات الاجتماعية مستحقة', type: 'liability' },
  { code: '2300', name: 'مصلحة الضرائب — كسب العمل مستحق', type: 'liability' },
  { code: '2400', name: 'صندوق تكريم الشهداء مستحق', type: 'liability' },
  { code: '2500', name: 'سلف العاملين', type: 'asset' },
  { code: '2600', name: 'خصومات وجزاءات مستحقة', type: 'liability' },
  { code: '5100', name: 'مصروف الرواتب والأجور', type: 'expense' },
  { code: '5200', name: 'حصة صاحب العمل في التأمينات', type: 'expense' }
];
var POSTING_DEFAULTS = [
  { key: 'salary', label: 'الرواتب والبدلات والإضافي والمكافآت', debitAccount: '5100', creditAccount: '2100' },
  { key: 'absence', label: 'خصم الغياب', debitAccount: '2100', creditAccount: '5100' },
  { key: 'late', label: 'خصم التأخير', debitAccount: '2100', creditAccount: '5100' },
  { key: 'insurance_ee', label: 'تأمينات — حصة العامل', debitAccount: '', creditAccount: '2200' },
  { key: 'insurance_er', label: 'تأمينات — حصة صاحب العمل', debitAccount: '5200', creditAccount: '2200' },
  { key: 'tax', label: 'ضريبة كسب العمل', debitAccount: '', creditAccount: '2300' },
  { key: 'martyrs', label: 'صندوق تكريم الشهداء', debitAccount: '', creditAccount: '2400' },
  { key: 'loans', label: 'أقساط السلف', debitAccount: '', creditAccount: '2500' },
  { key: 'other', label: 'خصومات أخرى وجزاءات', debitAccount: '', creditAccount: '2600' }
];
var ACCOUNT_TYPES = { asset: 'أصول', liability: 'التزامات', equity: 'حقوق ملكية', expense: 'مصروفات', revenue: 'إيرادات' };

function seedAccounts_() {
  if (!readAll_('Accounts').length) {
    ACCOUNT_DEFAULTS.forEach(function (a) {
      appendRow_('Accounts', merge_(a, { id: uid_(), parentCode: '', active: '1', note: '', createdAt: nowIso_(), updatedAt: nowIso_() }));
    });
  }
  if (!readAll_('PostingMap').length) {
    POSTING_DEFAULTS.forEach(function (p) {
      appendRow_('PostingMap', merge_(p, { id: uid_(), active: '1', note: '', updatedAt: nowIso_() }));
    });
  }
}

function accountsData_() {
  seedAccounts_();
  return { ok: true, accounts: readAll_('Accounts'), postingMap: readAll_('PostingMap'), types: ACCOUNT_TYPES };
}

function saveAccount_(a) {
  var code = String(a.code || '').trim();
  var name = String(a.name || '').trim();
  if (!code) throw new Error('كود الحساب مطلوب');
  if (!name) throw new Error('اسم الحساب مطلوب');
  if (!ACCOUNT_TYPES[a.type]) throw new Error('نوع الحساب غير معروف');
  var dup = readAll_('Accounts').filter(function (x) { return String(x.code) === code && String(x.id) !== String(a.id || ''); })[0];
  if (dup) throw new Error('كود الحساب ' + code + ' مستخدم بالفعل (' + dup.name + ')');
  var rec = merge_({}, a);
  rec.code = code; rec.name = name; rec.type = a.type;
  rec.active = String(a.active === '0' || a.active === 'false') ? '0' : '1';
  rec.updatedAt = nowIso_();
  if (rec.id) {
    var cur = findRow_('Accounts', rec.id);
    if (!cur) throw new Error('الحساب مش موجود');
    rec = merge_(cur, rec);
    rec.updatedAt = nowIso_();
    updateRow_('Accounts', rec);
  } else {
    rec.id = uid_(); rec.createdAt = rec.updatedAt;
    appendRow_('Accounts', rec);
  }
  cacheClear_();
  return rec;
}

function deleteAccount_(id) {
  var row = findRow_('Accounts', id);
  if (!row) throw new Error('الحساب مش موجود');
  var used = readAll_('PostingMap').filter(function (p) {
    return String(p.debitAccount) === String(row.code) || String(p.creditAccount) === String(row.code);
  });
  if (used.length) throw new Error('الحساب مستخدم في ملف الترحيل (' + used.length + ' بند) — غيّر الترحيل الأول');
  deleteRow_('Accounts', id);
  cacheClear_();
  return { ok: true, id: id };
}

function savePostingMap_(rows) {
  seedAccounts_();
  var accounts = readAll_('Accounts');
  var codes = {};
  accounts.forEach(function (a) { codes[String(a.code)] = true; });
  var saved = 0;
  (rows || []).forEach(function (r) {
    var cur = readAll_('PostingMap').filter(function (x) { return String(x.key) === String(r.key); })[0];
    if (!cur) return;
    var d = String(r.debitAccount || '').trim(), c = String(r.creditAccount || '').trim();
    if (d && !codes[d]) throw new Error('حساب المدين ' + d + ' مش موجود في شجرة الحسابات');
    if (c && !codes[c]) throw new Error('حساب الدائن ' + c + ' مش موجود في شجرة الحسابات');
    cur.debitAccount = d; cur.creditAccount = c;
    cur.updatedAt = nowIso_();
    updateRow_('PostingMap', cur);
    saved++;
  });
  cacheClear_();
  return { ok: true, saved: saved };
}

/* ---------- القيد المحاسبي لكشف الراتب ---------- */
function payrollJournal_(month) {
  seedAccounts_();
  var lines = readAll_('Payroll').filter(function (r) { return String(r.month) === String(month); });
  if (!lines.length) throw new Error('مفيش سطر رواتب للشهر ' + month);
  var accounts = readAll_('Accounts');
  var accByCode = {};
  accounts.forEach(function (a) { accByCode[String(a.code)] = a; });
  var map = {};
  readAll_('PostingMap').forEach(function (p) { map[String(p.key)] = p; });
  var rows = [];
  var t = { debit: 0, credit: 0 };
  function add(key, debit, credit, memo) {
    if (!debit && !credit) return;
    var p = map[key] || {};
    if (debit) {
      var code = String(p.debitAccount || '');
      if (!code) throw new Error('بند الترحيل «' + (p.label || key) + '» مالوش حساب مدين — اضبطه من شجرة الحسابات');
      rows.push({ account: code, accountName: (accByCode[code] && accByCode[code].name) || code, debit: Math.round(debit * 100) / 100, credit: 0, memo: memo });
      t.debit += debit;
    }
    if (credit) {
      var ccode = String(p.creditAccount || '');
      if (!ccode) throw new Error('بند الترحيل «' + (p.label || key) + '» مالوش حساب دائن — اضبطه من شجرة الحسابات');
      rows.push({ account: ccode, accountName: (accByCode[ccode] && accByCode[ccode].name) || ccode, debit: 0, credit: Math.round(credit * 100) / 100, memo: memo });
      t.credit += credit;
    }
  }
  var sums = { gross: 0, net: 0, absence: 0, late: 0, ee: 0, er: 0, tax: 0, martyrs: 0, loans: 0, other: 0 };
  lines.forEach(function (l) {
    var gross = numOr0_(l.gross) || (numOr0_(l.basic) + numOr0_(l.allowances) + numOr0_(l.overtime) + numOr0_(l.bonus));
    sums.gross += gross;
    sums.net += numOr0_(l.net);
    sums.absence += numOr0_(l.absenceDeduction);
    sums.late += numOr0_(l.lateDeduction);
    sums.ee += numOr0_(l.employeeInsurance || l.insurance);
    sums.er += numOr0_(l.employerInsurance);
    sums.tax += numOr0_(l.tax);
    sums.martyrs += numOr0_(l.martyrsFund);
    sums.loans += numOr0_(l.loanDeduction);
    sums.other += numOr0_(l.otherDeductions);
  });
  add('salary', sums.gross, 0, 'إجمالي الرواتب والبدلات والإضافي والمكافآت — ' + lines.length + ' موظف');
  add('absence', 0, sums.absence, 'خصم الغياب');
  add('late', 0, sums.late, 'خصم التأخير');
  add('insurance_ee', 0, sums.ee, 'تأمينات — حصة العامل');
  add('insurance_er', sums.er, sums.er, 'تأمينات — حصة صاحب العمل');
  add('tax', 0, sums.tax, 'ضريبة كسب العمل');
  add('martyrs', 0, sums.martyrs, 'صندوق تكريم الشهداء');
  add('loans', 0, sums.loans, 'أقساط السلف');
  add('other', 0, sums.other, 'خصومات أخرى وجزاءات');
  add('salary', 0, sums.net, 'صافي الرواتب المستحق للموظفين');
  /* تجميع حسب الحساب */
  var byAcc = {};
  rows.forEach(function (r) {
    var k = r.account;
    if (!byAcc[k]) byAcc[k] = { account: r.account, accountName: r.accountName, debit: 0, credit: 0 };
    byAcc[k].debit += r.debit; byAcc[k].credit += r.credit;
  });
  var agg = Object.keys(byAcc).sort().map(function (k) {
    var a = byAcc[k];
    a.debit = Math.round(a.debit * 100) / 100; a.credit = Math.round(a.credit * 100) / 100;
    return a;
  });
  var td = Math.round(t.debit * 100) / 100, tc = Math.round(t.credit * 100) / 100;
  return {
    ok: true, month: month, lines: rows, accounts: agg,
    totals: { debit: td, credit: tc }, balanced: Math.abs(td - tc) < 0.01,
    status: lines.every(function (l) { return l.status === 'paid'; }) ? 'paid' : lines.every(function (l) { return l.status === 'approved' || l.status === 'paid'; }) ? 'approved' : 'draft'
  };
}

/* ---------- ملف التأمينات الشهري ---------- */
function insuranceFile_(month) {
  var lines = readAll_('Payroll').filter(function (r) { return String(r.month) === String(month); });
  if (!lines.length) throw new Error('مفيش سطر رواتب للشهر ' + month);
  var emps = {};
  readAll_('Employees').forEach(function (e) { emps[String(e.id)] = e; });
  var rows = [];
  var tot = { base: 0, ee: 0, er: 0, total: 0 };
  lines.forEach(function (l) {
    var e = emps[String(l.employeeId)] || {};
    var base = numOr0_(l.insuranceBase);
    var ee = numOr0_(l.employeeInsurance || l.insurance);
    var er = numOr0_(l.employerInsurance);
    if (!base && !ee && !er) return;
    rows.push({
      employeeId: l.employeeId, code: e.code || '', name: e.name || l.employeeName || '',
      insuranceNo: e.insuranceNo || '', nationalId: e.nationalId || '',
      base: base, ee: ee, er: er, total: Math.round((ee + er) * 100) / 100
    });
    tot.base += base; tot.ee += ee; tot.er += er;
  });
  rows.sort(function (a, b) { return String(a.code).localeCompare(String(b.code)); });
  tot.base = Math.round(tot.base * 100) / 100; tot.ee = Math.round(tot.ee * 100) / 100;
  tot.er = Math.round(tot.er * 100) / 100; tot.total = Math.round((tot.ee + tot.er) * 100) / 100;
  return { ok: true, month: month, rows: rows, totals: tot, count: rows.length };
}

/* ---------- فحص كشف الراتب قبل الاعتماد ---------- */
function payrollCheck_(month) {
  var lines = readAll_('Payroll').filter(function (r) { return String(r.month) === String(month); });
  var emps = readAll_('Employees');
  var notes = [];
  var period = payrollPeriod_(month);
  function note(severity, code, message, employeeId) { notes.push({ severity: severity, code: code, message: message, employeeId: employeeId || '' }); }
  if (!lines.length) { note('block', 'no_run', 'مفيش مسير رواتب للشهر ' + month + ' — شغّل الرواتب الأول.'); return { ok: true, month: month, period: period, notes: notes, blockers: 1, infos: 0 }; }
  var today = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd');
  var monthEnd = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();
  var endIso = month + '-' + (monthEnd < 10 ? '0' : '') + monthEnd;
  if (today <= endIso) note('info', 'open_month', 'الشهر لسه جاري (' + today + '). الأيام اللي ما خلصتش مش محسوبة غياب — الفحص والخصم على الأيام المسجلة بس.');
  /* الفترة المحاسبية ظاهرة: من/إلى — وأيام قبل بدء العمل أو قبل التعيين مش غياب */
  var goLive = String(settingVal_('company.goLiveDate', '') || '').slice(0, 10);
  if (goLive && period.from < goLive) {
    note('info', 'pre_golive', 'فترة الرواتب (' + period.from + ' → ' + period.to + ') بتبدأ قبل تاريخ بدء العمل (' + goLive + '). الأيام اللي قبل بدء العمل مش محسوبة غياب.');
  }
  var preHire = emps.filter(function (e) {
    if (String(e.status) !== 'active') return false;
    var h = String(e.hireDate || '').slice(0, 10);
    return h && h > period.from && h <= period.to;
  });
  if (preHire.length) {
    note('info', 'pre_hire', 'فترة الرواتب بتبدأ قبل تعيين ' + preHire.length + ' موظف (' + preHire.slice(0, 3).map(function (e) { return e.name; }).join('، ') + '). الأيام اللي قبل التعيين مش محسوبة غياب.');
  }
  var lineEmp = {};
  lines.forEach(function (l) { lineEmp[String(l.employeeId)] = l; });
  var active = emps.filter(function (e) { return String(e.status) === 'active'; });
  active.forEach(function (e) {
    if (!lineEmp[String(e.id)]) note('block', 'missing_line', 'موظف نشط مش في المسير: ' + (e.name || '') + ' (' + (e.code || '') + ').', e.id);
  });
  lines.forEach(function (l) {
    var e = emps.filter(function (x) { return String(x.id) === String(l.employeeId); })[0] || {};
    var nm = e.name || l.employeeName || '';
    if (numOr0_(l.net) < 0) note('block', 'negative_net', 'صافي الراتب سالب للموظف ' + nm + ' (' + numOr0_(l.net) + ') — راجع الخصومات.', l.employeeId);
    if (e.contractEnd && String(e.contractEnd).slice(0, 10) < month + '-01' && String(e.status) === 'active') {
      note('block', 'contract_ended', 'عقد ' + nm + ' منتهي في ' + String(e.contractEnd).slice(0, 10) + ' — عدّل حالته أو مدّ العقد.', l.employeeId);
    }
    if (numOr0_(l.absenceDeduction) > 0) note('info', 'absence', 'خصم غياب ' + (numOr0_(l.absentDays) || '؟') + ' يوم للموظف ' + nm + ' بقيمة ' + numOr0_(l.absenceDeduction) + '.', l.employeeId);
    if (numOr0_(l.paidLeaveDays) > 0) note('info', 'paid_leave', 'إجازة مدفوعة ' + numOr0_(l.paidLeaveDays) + ' يوم للموظف ' + nm + ' — سطر مستقل ومش بتتحول لغياب.', l.employeeId);
    if (numOr0_(l.absentDays) > 0 && numOr0_(l.paidLeaveDays) > 0) note('info', 'leave_absent_overlap', 'الموظف ' + nm + ' عنده غياب وإجازة مدفوعة في نفس الفترة — راجع التواريخ.', l.employeeId);
    if (!e.nationalId) note('info', 'no_national', 'الرقم القومي ناقص في ملف ' + nm + '.', l.employeeId);
    if (!e.insuranceNo && (numOr0_(l.insuranceBase) > 0 || numOr0_(l.employeeInsurance || l.insurance) > 0)) note('info', 'no_insurance', 'رقم التأمين ناقص في ملف ' + nm + ' رغم خصم التأمينات.', l.employeeId);
    if (!e.bankAccount) note('info', 'no_bank', 'حساب البنك ناقص في ملف ' + nm + ' — مش هيدخل ملف البنك.', l.employeeId);
  });
  var blockers = notes.filter(function (n) { return n.severity === 'block'; }).length;
  var infos = notes.length - blockers;
  return { ok: true, month: month, period: period, notes: notes, blockers: blockers, infos: infos };
}

/* ---------- منشئ التقارير ---------- */
var REPORT_DATASETS = {
  employees: {
    label: 'الموظفون',
    fields: [['code','الكود'],['name','الاسم'],['department','الإدارة'],['jobTitle','المسمى'],['hireDate','تاريخ التعيين'],['status','الحالة'],['basicSalary','الأساسي'],['allowances','البدلات'],['phone','الموبايل'],['email','الإيميل'],['contractEnd','انتهاء العقد'],['insuranceNo','الرقم التأميني'],['bankAccount','الحساب البنكي']],
    dateField: 'hireDate'
  },
  payroll: {
    label: 'قسائم الرواتب',
    fields: [['month','الشهر'],['employeeName','الموظف'],['basic','الأساسي'],['allowances','البدلات'],['overtime','الإضافي'],['gross','الإجمالي'],['absenceDeduction','خصم الغياب'],['employeeInsurance','تأمينات العامل'],['tax','الضريبة'],['loanDeduction','السلف'],['otherDeductions','خصومات أخرى'],['net','الصافي'],['status','الحالة']],
    dateField: 'month'
  },
  attendance: {
    label: 'الحضور',
    fields: [['date','التاريخ'],['employeeName','الموظف'],['status','الحالة'],['checkIn','حضور'],['checkOut','انصراف'],['minutesLate','دقائق التأخير']],
    dateField: 'date'
  },
  leaves: {
    label: 'الإجازات',
    fields: [['employeeName','الموظف'],['type','النوع'],['fromDate','من'],['toDate','إلى'],['days','الأيام'],['status','الحالة']],
    dateField: 'fromDate'
  },
  loans: {
    label: 'السلف',
    fields: [['employeeName','الموظف'],['amount','المبلغ'],['monthlyDeduction','القسط الشهري'],['remaining','المتبقي'],['status','الحالة'],['startMonth','شهر البداية']],
    dateField: 'startMonth'
  }
};
var REPORT_PRESETS = [
  { id: 'p_active', name: 'موظفون نشطون', datasetId: 'employees', columns: ['code','name','department','jobTitle','phone'], filters: { status: 'active' } },
  { id: 'p_contracts', name: 'عقود تنتهي خلال 90 يومًا', datasetId: 'employees', columns: ['code','name','department','contractEnd'], filters: { contractEndWithinDays: 90 } },
  { id: 'p_payroll', name: 'قسائم الشهر', datasetId: 'payroll', columns: ['employeeName','gross','absenceDeduction','employeeInsurance','tax','net'], filters: { currentMonth: true } },
  { id: 'p_absence', name: 'غياب وتأخير', datasetId: 'attendance', columns: ['date','employeeName','status','minutesLate'], filters: { statusIn: 'absent,late' } },
  { id: 'p_leaves', name: 'إجازات معتمدة ومعلقة', datasetId: 'leaves', columns: ['employeeName','type','fromDate','toDate','days','status'], filters: { statusIn: 'approved,pending' } },
  { id: 'p_loans', name: 'سلف جارية', datasetId: 'loans', columns: ['employeeName','amount','monthlyDeduction','remaining','status'], filters: { status: 'active' } }
];

function reportBuilderData_() {
  var ds = Object.keys(REPORT_DATASETS).map(function (k) {
    var d = REPORT_DATASETS[k];
    return { id: k, label: d.label, fields: d.fields.map(function (f) { return { key: f[0], label: f[1] }; }) };
  });
  return { ok: true, datasets: ds, presets: REPORT_PRESETS, defs: readAll_('ReportDefs') };
}

function runReport_(body) {
  var dsId = String(body.datasetId || '');
  var ds = REPORT_DATASETS[dsId];
  if (!ds) throw new Error('مصدر بيانات غير معروف');
  var allowed = {};
  ds.fields.forEach(function (f) { allowed[f[0]] = f[1]; });
  var cols = (body.columns || []).map(String).filter(function (c) { return allowed[c]; });
  if (!cols.length) cols = ds.fields.map(function (f) { return f[0]; });
  var filters = body.filters || {};
  var emps = {};
  readAll_('Employees').forEach(function (e) { emps[String(e.id)] = e; });
  var src;
  if (dsId === 'employees') src = readAll_('Employees').map(function (e) { return e; });
  else if (dsId === 'payroll') src = readAll_('Payroll');
  else if (dsId === 'attendance') src = readAll_('Attendance').map(function (a) {
    var e = emps[String(a.employeeId)] || {};
    return merge_(a, { employeeName: e.name || '' });
  });
  else if (dsId === 'leaves') src = readAll_('Leaves').map(function (l) {
    var e = emps[String(l.employeeId)] || {};
    return merge_(l, { employeeName: e.name || '' });
  });
  else src = readAll_('Loans').map(function (l) {
    var e = emps[String(l.employeeId)] || {};
    return merge_(l, { employeeName: e.name || '' });
  });
  var from = String(body.from || ''), to = String(body.to || '');
  var df = ds.dateField;
  src = src.filter(function (r) {
    var v = String(r[df] || '').slice(0, 10);
    if (from && v && v < from) return false;
    if (to && v && v > to) return false;
    if (filters.status && String(r.status || '') !== String(filters.status)) return false;
    if (filters.department && String(r.department || '') !== String(filters.department)) return false;
    if (filters.statusIn) {
      var list = String(filters.statusIn).split(',').map(function (x) { return x.trim(); });
      if (list.indexOf(String(r.status || '')) < 0) return false;
    }
    if (filters.contractEndWithinDays) {
      var end = String(r.contractEnd || '').slice(0, 10);
      if (!end) return false;
      var d = daysLeft_(Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd'), end);
      if (d < 0 || d > Number(filters.contractEndWithinDays)) return false;
    }
    if (filters.currentMonth) {
      var cur = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM');
      if (String(r.month || '') !== cur) return false;
    }
    return true;
  });
  var rows = src.slice(0, 2000).map(function (r) {
    return cols.map(function (c) { return r[c] === undefined || r[c] === null ? '' : r[c]; });
  });
  return { ok: true, datasetId: dsId, columns: cols.map(function (c) { return { key: c, label: allowed[c] }; }), rows: rows, count: rows.length, truncated: src.length > 2000 };
}

function saveReportDef_(d) {
  var name = String(d.name || '').trim();
  if (!name) throw new Error('اسم التقرير مطلوب');
  if (!REPORT_DATASETS[String(d.datasetId || '')]) throw new Error('مصدر بيانات غير معروف');
  var rec = merge_({}, d);
  rec.name = name;
  rec.columns = Object.prototype.toString.call(d.columns) === '[object Array]' ? d.columns.join(',') : String(d.columns || '');
  rec.filters = typeof d.filters === 'string' ? d.filters : JSON.stringify(d.filters || {});
  rec.updatedAt = nowIso_();
  if (rec.id) {
    var cur = findRow_('ReportDefs', rec.id);
    if (!cur) throw new Error('التقرير المحفوظ مش موجود');
    rec = merge_(cur, rec);
    rec.updatedAt = nowIso_();
    updateRow_('ReportDefs', rec);
  } else {
    rec.id = uid_(); rec.createdAt = rec.updatedAt;
    appendRow_('ReportDefs', rec);
  }
  cacheClear_();
  return rec;
}

function deleteReportDef_(id) {
  if (!deleteRow_('ReportDefs', id)) throw new Error('التقرير المحفوظ مش موجود');
  cacheClear_();
  return { ok: true, id: id };
}

/* ---------- سجل الشاشات ---------- */
function logScreen_(body) {
  var ctx = requireSession_(body);
  var u = ctx.user || {};
  var list = Array.isArray(body.views) ? body.views : [{ view: body.view, title: body.title }];
  var added = 0;
  list.slice(0, 50).forEach(function (v) {
    var view = String((v && v.view) || '').slice(0, 80);
    if (!view) return;
    appendRow_('ScreenLog', {
      id: uid_(), at: nowIso_(), userId: String(u.id || ''), userName: String(u.name || (ctx.owner ? 'المالك' : '')),
      role: String(ctx.role || ''), view: view, title: String((v && v.title) || '').slice(0, 120)
    });
    added++;
  });
  return { ok: true, added: added };
}

function screenLogList_(params) {
  var p = params || {};
  var rows = readAll_('ScreenLog');
  var from = String(p.from || ''), to = String(p.to || ''), userId = String(p.userId || '');
  rows = rows.filter(function (r) {
    var d = String(r.at || '').slice(0, 10);
    if (from && d < from) return false;
    if (to && d > to) return false;
    if (userId && String(r.userId || '') !== userId) return false;
    return true;
  });
  var total = rows.length;
  var limit = Math.min(Number(p.limit || 300), 1000);
  return { ok: true, rows: rows.slice(0, limit), total: total };
}

/* ---------- أجهزة البصمة ---------- */
function saveDevice_(d) {
  var name = String(d.name || '').trim();
  var serial = String(d.serial || '').trim();
  if (!name) throw new Error('اسم الجهاز مطلوب');
  if (!serial) throw new Error('الرقم التسلسلي للجهاز مطلوب');
  var dup = readAll_('Devices').filter(function (x) { return String(x.serial) === serial && String(x.id) !== String(d.id || ''); })[0];
  if (dup) throw new Error('الجهاز بالرقم التسلسلي ' + serial + ' مسجل بالفعل (' + dup.name + ')');
  var rec = merge_({}, d);
  rec.name = name; rec.serial = serial;
  rec.status = d.status === 'inactive' ? 'inactive' : 'active';
  rec.updatedAt = nowIso_();
  if (rec.id) {
    var cur = findRow_('Devices', rec.id);
    if (!cur) throw new Error('الجهاز مش موجود');
    rec = merge_(cur, rec);
    rec.updatedAt = nowIso_();
    updateRow_('Devices', rec);
  } else {
    rec.id = uid_(); rec.createdAt = rec.updatedAt;
    appendRow_('Devices', rec);
  }
  cacheClear_();
  return rec;
}

function deleteDevice_(id) {
  if (!deleteRow_('Devices', id)) throw new Error('الجهاز مش موجود');
  cacheClear_();
  return { ok: true, id: id };
}

function devicesData_() {
  return { ok: true, devices: readAll_('Devices'), syncLog: readAll_('DeviceSyncLog'), locations: readAll_('PunchLocations') };
}

/* =====================================================================
   v12 — المهام والمهارات: مكتبة المهارات ومقاييس المستويات،
   مهارات الموظفين، متطلبات الوظائف، فجوة المهارات، والمهام.
   ===================================================================== */
var SKILL_SCALE_DEFAULTS = [
  { level: 1, label: 'مبتدئ', description: 'يعرف الأساسيات ويحتاج متابعة' },
  { level: 2, label: 'أساسي', description: 'ينفّذ بمتابعة' },
  { level: 3, label: 'متوسط', description: 'ينفّذ باستقلال' },
  { level: 4, label: 'متقدم', description: 'يحل المشكلات ويوجّه غيره' },
  { level: 5, label: 'خبير', description: 'مرجع ويطوّر الطريقة' }
];
var TASK_STATUS = { open: 'مفتوحة', in_progress: 'جارية', done: 'تمت' };
var TASK_PRIORITY = { low: 'منخفضة', normal: 'عادية', high: 'عالية' };

function seedSkills_() {
  if (!readAll_('SkillScales').length) {
    SKILL_SCALE_DEFAULTS.forEach(function (s) {
      appendRow_('SkillScales', merge_(s, { id: uid_(), updatedAt: nowIso_() }));
    });
  }
}

function skillsData_() {
  seedSkills_();
  return {
    ok: true,
    skills: readAll_('Skills'),
    scales: readAll_('SkillScales').sort(function (a, b) { return numOr0_(a.level) - numOr0_(b.level); }),
    employeeSkills: readAll_('EmployeeSkills'),
    jobSkills: readAll_('JobSkills'),
    tasks: readAll_('Tasks')
  };
}

function saveSkill_(s) {
  var name = String(s.name || '').trim();
  if (!name) throw new Error('اسم المهارة مطلوب');
  var dup = readAll_('Skills').filter(function (x) { return String(x.name).trim() === name && String(x.id) !== String(s.id || ''); })[0];
  if (dup) throw new Error('المهارة «' + name + '» موجودة بالفعل');
  var rec = merge_({}, s);
  rec.name = name;
  rec.code = String(s.code || '').trim() || ('SK' + String(readAll_('Skills').length + 1).padStart(3, '0'));
  rec.category = String(s.category || '').trim();
  rec.active = (s.active === '0' || s.active === 'false') ? '0' : '1';
  rec.updatedAt = nowIso_();
  if (rec.id) {
    var cur = findRow_('Skills', rec.id);
    if (!cur) throw new Error('المهارة مش موجودة');
    rec = merge_(cur, rec);
    rec.updatedAt = nowIso_();
    updateRow_('Skills', rec);
  } else {
    rec.id = uid_(); rec.createdAt = rec.updatedAt;
    appendRow_('Skills', rec);
  }
  cacheClear_();
  return rec;
}

function deleteSkill_(id) {
  if (!deleteRow_('Skills', id)) throw new Error('المهارة مش موجودة');
  readAll_('EmployeeSkills').filter(function (x) { return String(x.skillId) === String(id); })
    .forEach(function (x) { deleteRow_('EmployeeSkills', x.id); });
  readAll_('JobSkills').filter(function (x) { return String(x.skillId) === String(id); })
    .forEach(function (x) { deleteRow_('JobSkills', x.id); });
  cacheClear_();
  return { ok: true, id: id };
}

function saveSkillScale_(s) {
  var level = numOr0_(s.level);
  if (level < 1 || level > 10) throw new Error('المستوى لازم يكون من 1 إلى 10');
  var label = String(s.label || '').trim();
  if (!label) throw new Error('اسم المستوى مطلوب');
  var cur = readAll_('SkillScales').filter(function (x) { return numOr0_(x.level) === level; })[0];
  if (cur) {
    cur.label = label; cur.description = String(s.description || ''); cur.updatedAt = nowIso_();
    updateRow_('SkillScales', cur);
    cacheClear_();
    return cur;
  }
  var rec = { id: uid_(), level: level, label: label, description: String(s.description || ''), updatedAt: nowIso_() };
  appendRow_('SkillScales', rec);
  cacheClear_();
  return rec;
}

function saveEmployeeSkill_(e) {
  var empId = String(e.employeeId || '');
  var skillId = String(e.skillId || '');
  if (!empId) throw new Error('الموظف مطلوب');
  if (!skillId) throw new Error('المهارة مطلوبة');
  var emp = readAll_('Employees').filter(function (x) { return String(x.id) === empId; })[0];
  if (!emp) throw new Error('الموظف مش موجود');
  var skill = readAll_('Skills').filter(function (x) { return String(x.id) === skillId; })[0];
  if (!skill) throw new Error('المهارة مش موجودة');
  var level = numOr0_(e.level);
  if (level < 1 || level > 5) throw new Error('المستوى لازم يكون من 1 إلى 5');
  var cur = readAll_('EmployeeSkills').filter(function (x) {
    return String(x.employeeId) === empId && String(x.skillId) === skillId;
  })[0];
  if (cur) {
    cur.level = level; cur.note = String(e.note || ''); cur.updatedAt = nowIso_();
    updateRow_('EmployeeSkills', cur);
    cacheClear_();
    return cur;
  }
  var rec = { id: uid_(), employeeId: empId, skillId: skillId, level: level, note: String(e.note || ''), updatedAt: nowIso_() };
  appendRow_('EmployeeSkills', rec);
  cacheClear_();
  return rec;
}

function deleteEmployeeSkill_(id) {
  if (!deleteRow_('EmployeeSkills', id)) throw new Error('السطر مش موجود');
  cacheClear_();
  return { ok: true, id: id };
}

function saveJobSkill_(j) {
  var title = String(j.jobTitle || '').trim();
  var skillId = String(j.skillId || '');
  if (!title) throw new Error('المسمى الوظيفي مطلوب');
  if (!skillId) throw new Error('المهارة مطلوبة');
  if (!readAll_('Skills').some(function (x) { return String(x.id) === skillId; })) throw new Error('المهارة مش موجودة');
  var level = numOr0_(j.requiredLevel);
  if (level < 1 || level > 5) throw new Error('المستوى المطلوب لازم يكون من 1 إلى 5');
  var cur = readAll_('JobSkills').filter(function (x) {
    return String(x.jobTitle).trim() === title && String(x.skillId) === skillId;
  })[0];
  if (cur) {
    cur.requiredLevel = level; cur.note = String(j.note || ''); cur.updatedAt = nowIso_();
    updateRow_('JobSkills', cur);
    cacheClear_();
    return cur;
  }
  var rec = { id: uid_(), jobTitle: title, skillId: skillId, requiredLevel: level, note: String(j.note || ''), updatedAt: nowIso_() };
  appendRow_('JobSkills', rec);
  cacheClear_();
  return rec;
}

function deleteJobSkill_(id) {
  if (!deleteRow_('JobSkills', id)) throw new Error('المتطلب مش موجود');
  cacheClear_();
  return { ok: true, id: id };
}

function saveTask_(t) {
  var title = String(t.title || '').trim();
  if (!title) throw new Error('عنوان المهمة مطلوب');
  var rec = merge_({}, t);
  rec.title = title;
  rec.description = String(t.description || '');
  rec.status = TASK_STATUS[t.status] ? t.status : 'open';
  rec.priority = TASK_PRIORITY[t.priority] ? t.priority : 'normal';
  rec.assigneeId = String(t.assigneeId || '');
  rec.dueDate = String(t.dueDate || '').slice(0, 10);
  rec.updatedAt = nowIso_();
  if (rec.id) {
    var cur = findRow_('Tasks', rec.id);
    if (!cur) throw new Error('المهمة مش موجودة');
    rec = merge_(cur, rec);
    rec.updatedAt = nowIso_();
    updateRow_('Tasks', rec);
  } else {
    rec.id = uid_(); rec.createdAt = rec.updatedAt;
    appendRow_('Tasks', rec);
  }
  cacheClear_();
  return rec;
}

function deleteTask_(id) {
  if (!deleteRow_('Tasks', id)) throw new Error('المهمة مش موجودة');
  cacheClear_();
  return { ok: true, id: id };
}

/* =====================================================================
   v13 — نماذج التقييم (العناصر والأوزان) والعلاوات والمكافآت والترقيات.
   ===================================================================== */
var REWARD_TYPES = { raise: 'علاوة', bonus: 'مكافأة', promotion: 'ترقية' };
var REWARD_STATUS = { proposed: 'مقترح', applied: 'مطبّق', rejected: 'مستبعد' };

function perfData_() {
  return { ok: true, templates: readAll_('EvalTemplates'), rewards: readAll_('Rewards'),
    types: REWARD_TYPES, statuses: REWARD_STATUS };
}

function saveTemplate_(t) {
  var name = String(t.name || '').trim();
  if (!name) throw new Error('اسم النموذج مطلوب');
  var crit = t.criteria;
  if (typeof crit === 'string') { try { crit = JSON.parse(crit); } catch (e) { crit = []; } }
  if (!crit || !crit.length) throw new Error('النموذج لازم يكون فيه عنصر تقييم واحد على الأقل');
  var sum = 0;
  crit = crit.map(function (c) {
    var nm = String(c.name || '').trim();
    var w = numOr0_(c.weight);
    if (!nm) throw new Error('كل عنصر لازم يكون له اسم');
    if (w <= 0) throw new Error('وزن العنصر «' + nm + '» لازم يكون أكبر من صفر');
    sum += w;
    return { name: nm, weight: w };
  });
  if (Math.abs(sum - 100) > 0.01) throw new Error('مجموع الأوزان لازم يكون 100 (الحالي ' + sum + ')');
  var rec = merge_({}, t);
  rec.name = name; rec.criteria = JSON.stringify(crit);
  rec.active = (t.active === '0' || t.active === 'false') ? '0' : '1';
  rec.updatedAt = nowIso_();
  if (rec.id) {
    var cur = findRow_('EvalTemplates', rec.id);
    if (!cur) throw new Error('النموذج مش موجود');
    rec = merge_(cur, rec); rec.updatedAt = nowIso_();
    updateRow_('EvalTemplates', rec);
  } else {
    rec.id = uid_(); rec.createdAt = rec.updatedAt;
    appendRow_('EvalTemplates', rec);
  }
  cacheClear_();
  return rec;
}

function deleteTemplate_(id) {
  if (!deleteRow_('EvalTemplates', id)) throw new Error('النموذج مش موجود');
  cacheClear_();
  return { ok: true, id: id };
}

function saveReward_(r) {
  var empId = String(r.employeeId || '');
  if (!empId) throw new Error('الموظف مطلوب');
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === empId; })[0];
  if (!emp) throw new Error('الموظف مش موجود');
  var type = REWARD_TYPES[r.type] ? r.type : 'bonus';
  var amount = numOr0_(r.amount);
  if (type !== 'promotion' && amount <= 0) throw new Error('قيمة العلاوة أو المكافأة مطلوبة');
  var rec = merge_({}, r);
  rec.employeeId = empId; rec.employeeName = emp.name || r.employeeName || '';
  rec.type = type; rec.amount = amount;
  rec.reason = String(r.reason || '');
  rec.status = REWARD_STATUS[r.status] ? r.status : 'proposed';
  rec.updatedAt = nowIso_();
  if (rec.id) {
    var cur = findRow_('Rewards', rec.id);
    if (!cur) throw new Error('المقترح مش موجود');
    rec = merge_(cur, rec); rec.updatedAt = nowIso_();
    updateRow_('Rewards', rec);
  } else {
    rec.id = uid_(); rec.createdAt = rec.updatedAt;
    appendRow_('Rewards', rec);
  }
  cacheClear_();
  return rec;
}

function decideReward_(id, status) {
  if (!REWARD_STATUS[status]) throw new Error('حالة غير معروفة');
  var rec = findRow_('Rewards', id);
  if (!rec) throw new Error('المقترح مش موجود');
  rec.status = status; rec.decidedAt = nowIso_(); rec.updatedAt = nowIso_();
  updateRow_('Rewards', rec);
  cacheClear_();
  return rec;
}

function deleteReward_(id) {
  if (!deleteRow_('Rewards', id)) throw new Error('المقترح مش موجود');
  cacheClear_();
  return { ok: true, id: id };
}

/* =====================================================================
   v14 — محرك التنبيهات: قواعد قابلة للتفعيل، مواعيد، سجل إرسال، وبريد فعلي.
   ===================================================================== */
var ALERT_RULE_DEFAULTS = [
  { key: 'contract', label: 'عقود تنتهي', daysBefore: 60 },
  { key: 'probation', label: 'فترة تجربة تنتهي', daysBefore: 30 },
  { key: 'doc', label: 'مستندات تنتهي', daysBefore: 60 },
  { key: 'balance', label: 'أرصدة إجازات قربت تخلص', daysBefore: 5 },
  { key: 'request', label: 'طلبات عدّت المدة', daysBefore: 3 },
  { key: 'leave', label: 'إجازات معلّقة', daysBefore: 3 }
];

function seedAlertRules_() {
  if (readAll_('AlertRules').length) return;
  ALERT_RULE_DEFAULTS.forEach(function (r) {
    appendRow_('AlertRules', {
      id: uid_(), key: r.key, label: r.label, enabled: '0', recipients: 'hr', schedule: 'daily',
      daysBefore: r.daysBefore, email: '1', push: '1', updatedAt: nowIso_()
    });
  });
}

function alertsData_() {
  seedAlertRules_();
  seedAlertSchedules_();
  return { ok: true, rules: readAll_('AlertRules'), log: readAll_('AlertLog').slice(0, 200),
    schedules: readAll_('AlertSchedules'), scheduleTypes: ALERT_SCHED_TYPES };
}

function saveAlertRule_(r) {
  seedAlertRules_();
  var key = String(r.key || '');
  var cur = readAll_('AlertRules').filter(function (x) { return String(x.key) === key; })[0];
  if (!cur) throw new Error('قاعدة التنبيه مش موجودة');
  cur.enabled = (r.enabled === '1' || r.enabled === true || r.enabled === 'true') ? '1' : '0';
  cur.recipients = String(r.recipients || 'hr');
  cur.schedule = String(r.schedule || 'daily');
  cur.daysBefore = numOr0_(r.daysBefore);
  cur.email = (r.email === '1' || r.email === true || r.email === 'true') ? '1' : '0';
  cur.push = (r.push === '1' || r.push === true || r.push === 'true') ? '1' : '0';
  cur.updatedAt = nowIso_();
  updateRow_('AlertRules', cur);
  cacheClear_();
  return cur;
}

function alertLog_(entry) {
  var rec = { id: uid_(), at: nowIso_(), ruleKey: String(entry.ruleKey || ''), recipient: String(entry.recipient || ''),
    channel: String(entry.channel || 'email'), status: String(entry.status || 'sent'), note: String(entry.note || ''),
    by: String(entry.by || '') };
  appendRow_('AlertLog', rec);
  return rec;
}

/* إرسال بريد فعلي: MailApp في Apps Script. لو مش متاح (بيئة اختبار) بيرجع خطأ صريح. */
function sendAlertMail_(to, subject, body) {
  if (typeof MailApp === 'undefined' || !MailApp || typeof MailApp.sendEmail !== 'function') {
    throw new Error('خدمة البريد (MailApp) مش متاحة في البيئة دي');
  }
  MailApp.sendEmail(String(to), String(subject), String(body));
  return true;
}

function alertTest_(ctx, body) {
  var to = String(body.to || '').trim();
  if (!to || to.indexOf('@') < 0) throw new Error('اكتب بريد صحيح للاختبار');
  var subject = 'تجربة تنبيه — مسار';
  var text = 'دي رسالة تجربة من نظام مسار. لو وصلتك، قناة البريد شغالة.';
  try {
    sendAlertMail_(to, subject, text);
    alertLog_({ ruleKey: 'test', recipient: to, channel: 'email', status: 'sent', note: subject, by: (ctx && ctx.user && ctx.user.name) || 'المالك' });
    cacheClear_();
    return { ok: true, sent: true, to: to };
  } catch (e) {
    alertLog_({ ruleKey: 'test', recipient: to, channel: 'email', status: 'failed', note: String(e && e.message || e), by: (ctx && ctx.user && ctx.user.name) || 'المالك' });
    cacheClear_();
    throw e;
  }
}

/* ---------- v14b: مواعيد التنبيهات ---------- */
var ALERT_SCHED_TYPES = { fixed_time: 'وقت ثابت في اليوم', after_shift_start: 'بعد بداية الوردية', after_shift_end: 'بعد نهاية الوردية' };

function seedAlertSchedules_() {
  if (readAll_('AlertSchedules').length) return;
  appendRow_('AlertSchedules', { id: uid_(), name: 'صباح يومي 08:00', type: 'fixed_time', time: '08:00', offsetMinutes: 0, active: '1', note: '', updatedAt: nowIso_() });
}

function saveAlertSchedule_(s) {
  var name = String(s.name || '').trim();
  if (!name) throw new Error('اسم الموعد مطلوب');
  var type = ALERT_SCHED_TYPES[s.type] ? s.type : 'fixed_time';
  var rec = merge_({}, s);
  rec.name = name; rec.type = type;
  if (type === 'fixed_time') {
    if (!/^\d{2}:\d{2}$/.test(String(s.time || ''))) throw new Error('الوقت مطلوب بصيغة HH:MM');
    rec.time = String(s.time);
  } else {
    rec.time = '';
    rec.offsetMinutes = numOr0_(s.offsetMinutes);
    if (rec.offsetMinutes < 0 || rec.offsetMinutes > 720) throw new Error('الإزاحة بالدقائق لازم تكون من 0 إلى 720');
  }
  rec.active = (s.active === '0' || s.active === 'false') ? '0' : '1';
  rec.updatedAt = nowIso_();
  if (rec.id) {
    var cur = findRow_('AlertSchedules', rec.id);
    if (!cur) throw new Error('الموعد مش موجود');
    rec = merge_(cur, rec); rec.updatedAt = nowIso_();
    updateRow_('AlertSchedules', rec);
  } else {
    rec.id = uid_(); rec.createdAt = rec.updatedAt;
    appendRow_('AlertSchedules', rec);
  }
  cacheClear_();
  return rec;
}

function deleteAlertSchedule_(id) {
  if (!deleteRow_('AlertSchedules', id)) throw new Error('الموعد مش موجود');
  cacheClear_();
  return { ok: true, id: id };
}

/* =====================================================================
   v15 — إغلاق الفجوات: جدول الورديات، بصمة يدوية، حركات مستقلة واستيرادها،
   العملات والأبعاد المالية.
   ===================================================================== */
var TX_TYPES = { overtime: 'إضافي', bonus: 'مكافأة', deduction: 'خصم' };

function saveRosterCell_(c) {
  var empId = String(c.employeeId || '');
  var date = String(c.date || '').slice(0, 10);
  if (!empId) throw new Error('الموظف مطلوب');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('التاريخ مطلوب بصيغة YYYY-MM-DD');
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === empId; })[0];
  if (!emp) throw new Error('الموظف مش موجود');
  var shiftId = String(c.shiftId || '');
  if (shiftId && !readAll_('Shifts').some(function (s) { return String(s.id) === shiftId; })) throw new Error('الوردية مش موجودة');
  var cur = readAll_('Roster').filter(function (r) { return String(r.employeeId) === empId && String(r.date).slice(0, 10) === date; })[0];
  if (!shiftId) {
    if (cur) deleteRow_('Roster', cur.id);
    cacheClear_();
    return { ok: true, removed: true };
  }
  if (cur) {
    cur.shiftId = shiftId; cur.note = String(c.note || ''); cur.updatedAt = nowIso_();
    updateRow_('Roster', cur);
    cacheClear_();
    return cur;
  }
  var rec = { id: uid_(), employeeId: empId, date: date, shiftId: shiftId, note: String(c.note || ''), updatedAt: nowIso_() };
  appendRow_('Roster', rec);
  cacheClear_();
  return rec;
}

function manualPunch_(p) {
  var empId = String(p.employeeId || '');
  var date = String(p.date || '').slice(0, 10);
  var time = String(p.time || '').trim();
  if (!empId) throw new Error('اختار الموظف');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('التاريخ مطلوب');
  if (!/^([01]?\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error('الوقت مطلوب بصيغة HH:MM');
  var today = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd');
  if (date > today) throw new Error('ما ينفعش تسجل بصمة بتاريخ مستقبلي');
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === empId; })[0];
  if (!emp) throw new Error('الموظف مش موجود');
  var rec = readAll_('Attendance').filter(function (r) { return String(r.employeeId) === empId && String(r.date).slice(0, 10) === date; })[0];
  var type = String(p.type || 'auto');
  if (!rec) {
    rec = saveAttendance_({ employeeId: empId, date: date, status: 'present', checkIn: time, checkOut: '', note: 'بصمة يدوية' });
    return { ok: true, record: rec, action: 'checkIn' };
  }
  if (type === 'out' || (type === 'auto' && rec.checkIn)) {
    if (rec.checkOut) throw new Error('اليوم عليه بصمة انصراف بالفعل — استخدم «تصحيح بصمة»');
    rec.checkOut = time;
  } else {
    if (rec.checkIn && type !== 'in') throw new Error('اليوم عليه بصمة حضور بالفعل — استخدم «تصحيح بصمة»');
    rec.checkIn = time;
  }
  rec.note = rec.note ? (rec.note + ' · بصمة يدوية') : 'بصمة يدوية';
  rec.updatedAt = nowIso_();
  updateRow_('Attendance', rec);
  cacheClear_();
  return { ok: true, record: rec };
}

function saveTransaction_(t) {
  var empId = String(t.employeeId || '');
  if (!empId) throw new Error('الموظف مطلوب');
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === empId; })[0];
  if (!emp) throw new Error('الموظف مش موجود');
  var type = TX_TYPES[t.type] ? t.type : '';
  if (!type) throw new Error('نوع الحركة مطلوب (إضافي/مكافأة/خصم)');
  var date = String(t.date || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('التاريخ مطلوب');
  var month = String(t.month || date.slice(0, 7)).slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(month)) throw new Error('شهر الصرف مطلوب بصيغة YYYY-MM');
  var amount = numOr0_(t.amount);
  if (amount <= 0) throw new Error('المبلغ لازم يكون أكبر من صفر');
  var rec = merge_({}, t);
  rec.employeeId = empId; rec.employeeName = emp.name || '';
  rec.type = type; rec.date = date; rec.month = month; rec.amount = amount;
  rec.qty = numOr0_(t.qty); rec.note = String(t.note || '');
  rec.status = t.status === 'approved' ? 'approved' : 'draft';
  rec.updatedAt = nowIso_();
  if (rec.id) {
    var cur = findRow_('Transactions', rec.id);
    if (!cur) throw new Error('الحركة مش موجودة');
    rec = merge_(cur, rec); rec.updatedAt = nowIso_();
    updateRow_('Transactions', rec);
  } else {
    rec.id = uid_(); rec.createdAt = rec.updatedAt;
    appendRow_('Transactions', rec);
  }
  cacheClear_();
  return rec;
}

function deleteTransaction_(id) {
  if (!deleteRow_('Transactions', id)) throw new Error('الحركة مش موجودة');
  cacheClear_();
  return { ok: true, id: id };
}

function importTransactions_(rows) {
  var emps = readAll_('Employees');
  var okN = 0, skipN = 0, errors = [];
  (rows || []).forEach(function (r, i) {
    var code = String(r.code || '').trim();
    var emp = emps.filter(function (e) { return String(e.code || '').trim() === code; })[0];
    if (!emp) { skipN++; if (errors.length < 5) errors.push('سطر ' + (i + 1) + ': كود مش موجود (' + code + ')'); return; }
    try {
      saveTransaction_({ employeeId: emp.id, type: r.type, date: r.date, month: r.month, qty: r.qty, amount: r.amount, note: r.note, status: 'approved' });
      okN++;
    } catch (e) { skipN++; if (errors.length < 5) errors.push('سطر ' + (i + 1) + ': ' + String(e && e.message || e)); }
  });
  return { ok: true, created: okN, skipped: skipN, errors: errors };
}

function saveCurrency_(c) {
  var code = String(c.code || '').trim().toUpperCase();
  var name = String(c.name || '').trim();
  if (!code) throw new Error('كود العملة مطلوب');
  if (!name) throw new Error('اسم العملة مطلوب');
  var rate = numOr0_(c.rate) || 1;
  if (rate <= 0) throw new Error('سعر الصرف لازم يكون أكبر من صفر');
  var dup = readAll_('Currencies').filter(function (x) { return String(x.code).toUpperCase() === code && String(x.id) !== String(c.id || ''); })[0];
  if (dup) throw new Error('العملة ' + code + ' موجودة بالفعل');
  var rec = merge_({}, c);
  rec.code = code; rec.name = name; rec.rate = rate;
  rec.symbol = String(c.symbol || code);
  rec.isBase = (c.isBase === '1' || c.isBase === true || c.isBase === 'true') ? '1' : '0';
  rec.active = (c.active === '0' || c.active === 'false') ? '0' : '1';
  rec.updatedAt = nowIso_();
  if (rec.id) {
    var cur = findRow_('Currencies', rec.id);
    if (!cur) throw new Error('العملة مش موجودة');
    rec = merge_(cur, rec); rec.updatedAt = nowIso_();
    updateRow_('Currencies', rec);
  } else {
    rec.id = uid_(); rec.createdAt = rec.updatedAt;
    appendRow_('Currencies', rec);
  }
  cacheClear_();
  return rec;
}

function deleteCurrency_(id) {
  var row = findRow_('Currencies', id);
  if (!row) throw new Error('العملة مش موجودة');
  if (String(row.isBase) === '1') throw new Error('ما ينفعش تحذف العملة الأساسية');
  deleteRow_('Currencies', id);
  cacheClear_();
  return { ok: true, id: id };
}

function saveDimension_(d) {
  var name = String(d.name || '').trim();
  if (!name) throw new Error('اسم البُعد مطلوب');
  var rec = merge_({}, d);
  rec.name = name; rec.type = String(d.type || 'cost_center');
  rec.values = Object.prototype.toString.call(d.values) === '[object Array]' ? d.values.join(',') : String(d.values || '');
  rec.active = (d.active === '0' || d.active === 'false') ? '0' : '1';
  rec.updatedAt = nowIso_();
  if (rec.id) {
    var cur = findRow_('Dimensions', rec.id);
    if (!cur) throw new Error('البُعد مش موجود');
    rec = merge_(cur, rec); rec.updatedAt = nowIso_();
    updateRow_('Dimensions', rec);
  } else {
    rec.id = uid_(); rec.createdAt = rec.updatedAt;
    appendRow_('Dimensions', rec);
  }
  cacheClear_();
  return rec;
}

function deleteDimension_(id) {
  if (!deleteRow_('Dimensions', id)) throw new Error('البُعد مش موجود');
  cacheClear_();
  return { ok: true, id: id };
}

```

---

## 4) لو حصلت مشكلة

- **«الباك-إند محتاج تحديث»**: اللصق أو `New version` مش اتعمل. أعد خطوات 1-4.
- **الشاشة فاضية**: نفس السبب — النسخة القديمة مش فيها الإجراء اللي الشاشة بتطلبه.
- **«تعذّر تحميل البيانات»**: افتح رابط `/exec` في المتصفح؛ لو طلع خطأ صلاحيات، راجع إن النشر `Execute as: Me` و`Who has access: Anyone`.
- **الترقيم مش شغال**: طبيعي لو الباك-إند قديم — الجدول بيرجع للتقسيم المحلي لوحده من غير ما يقف.

---

_الملف ده بيتولد آلياً: `node scripts/build-paste-package.js` — أي تعديل يدوي بيتمسح في البناء اللي بعده._
