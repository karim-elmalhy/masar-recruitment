# الوحدات

## الباك-إند (`apps-script/masar-backend.js`)

الملف الواحد ده هو الباك-إند كامل: كل الأقسام جواه بترتيب، وكلهم بيشاركوا نفس النطاق العام.

| القسم جوه الملف | المسؤولية |
| --- | --- |
| الأساس (core) | `SHEETS` (تعريف كل الجداول وأعمدتها)، طبقة الشيت (`readAll_`, `appendRow_`, `updateRow_`, `deleteRow_`)، الأمان (`requirePin_`, `makeToken_`, `requireUser_`)، الأدوار، `hrData_`، والراوتر `doPost` اللي بيوجّه كل action |
| people | الموظفين، الإدارات، الحضور، `meData_` (بوابة الموظف)، `teamData_` (فريق المدير) |
| leave | أنواع الإجازات، الأرصدة، العطلات، مسار الاعتماد، الإعدادات القانونية، `myLeave_` |
| payroll | سطور الرواتب، حساب الصافي بامتثال مصري، اعتماد الشهر، ملف البنك، السلف |
| reviews | التقييم، الأهداف SMART، التقييم الذاتي بلينك |
| requests | كتالوج الخدمات، الحالات بخط زمني، المستندات |
| letters | قوالب الخطابات، الترقيم التسلسلي، تعبئة المتغيرات |
| cycles | دورات التقييم والمراحل وإقفالها |
| recruit | الوظائف، المرشحين، التقديم، رفع السيرة، طلب العرض التجريبي |
| audit | سجل التغييرات (مين غيّر إيه وامتى) والإشعارات وتنبيهات انتهاء المستندات |

الدالة الواحدة بتتعرّف مرة واحدة بس في المشروع كله. `apps-script/Code.gs` هو كودك الأصلي وبيتنشرش.

## الواجهة (`assets/`)

| الملف | المسؤولية |
| --- | --- |
| `dash-core-v3.js` | الحالة `S`، `api()`، `render()`، القائمة، الراوتر بين الشاشات، `loadHr()` (بياخد أي جدول بيرجع من الباك-إند) |
| `dash-hr-v4.js` | الموظفين، الحضور، الرواتب، التقييم، الطلبات، التقارير، الإعدادات |
| `dash-hr-leave.js` | طلبات الإجازة، الأرصدة، السياسة، العطلات |
| `dash-payroll-v2.js` | الرواتب بامتثال مصري: تشغيل الشهر، اعتماد، ملف بنك، كشف راتب مفصّل، سلف، أرقام قانونية |
| `dash-docs-v2.js` | الخطابات وتنبيهات الانتهاء |
| `dash-views.js` | شاشات التوظيف (مرشحين، وظائف، عروض، مقابلات) |
| `dash-cycles-v2.js` | دورات التقييم: إنشاء دورة، مراحلها، إشعاراتها، متابعة التقدم |
| `dash-file.js` | ملف المرشح |
| `dash-enterprise-v1.js` | v11/v12: القيد المحاسبي، ملف التأمينات، فحص الكشف، شجرة الحسابات، منشئ التقارير، سجل الشاشات، أجهزة البصمة، المهام والمهارات |

إضافة شاشة جديدة: سجّل `D.VIEWS.<key> = function () { return { title, crumb, html, after } }`، وضيفها في `D.NAV`.

## الصفحات المستقلة

`index.html` (الموقع/التقديم)، `apply.html`، `login.html` (بوابة الموظف)، `me.html`، `team.html`، `self-review.html` (التقييم الذاتي بلينك).

## جداول الشيت

`Jobs`, `Candidates`, `Logs`, `Departments`, `Employees`, `Attendance`, `Leaves`, `LeaveTypes`, `LeaveBalances`, `Holidays`, `ApprovalSteps`, `Payroll`, `Loans`, `Reviews`, `ReviewCycles`, `Objectives`, `Users`, `ServiceCatalog`, `Requests`, `CaseEvents`, `Documents`, `LetterTemplates`, `Letters`, `DemoRequests`, `Settings`, `AuditLog`, `Notifications`.

### جداول v11–v14

`Accounts`, `PostingMap`, `ReportDefs`, `Devices`, `DeviceSyncLog`, `ScreenLog`, `Skills`, `SkillScales`, `EmployeeSkills`, `JobSkills`, `Tasks`, `EvalTemplates`, `Rewards`, `AlertRules`, `AlertLog`, `AlertSchedules`.
