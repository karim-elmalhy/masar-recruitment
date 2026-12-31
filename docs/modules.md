# الوحدات

## الباك-إند (`apps-script/`)

| الملف | المسؤولية |
| --- | --- |
| `masar-core.js` | `SHEETS` (تعريف كل الجداول وأعمدتها)، طبقة الشيت (`readAll_`, `appendRow_`, `updateRow_`, `deleteRow_`)، الأمان (`requirePin_`, `makeToken_`, `requireUser_`)، الأدوار، `hrData_`، والراوتر `doPost` اللي بيوجّه كل action |
| `masar-people.js` | الموظفين، الإدارات، الحضور، `meData_` (بوابة الموظف)، `teamData_` (فريق المدير) |
| `masar-leave.js` | أنواع الإجازات، الأرصدة، العطلات، مسار الاعتماد، الإعدادات القانونية، `myLeave_` |
| `masar-payroll.js` | سطور الرواتب، حساب الصافي، اعتماد الشهر |
| `masar-reviews.js` | التقييم، الأهداف SMART، التقييم الذاتي بلينك |
| `masar-requests.js` | كتالوج الخدمات، الحالات بخط زمني، المستندات |
| `masar-letters.js` | قوالب الخطابات، الترقيم التسلسلي، تعبئة المتغيرات، تنبيهات انتهاء المستندات والعقود |
| `masar-recruit.js` | الوظائف، المرشحين، التقديم، رفع السيرة |

كل ملف بيشارك نفس النطاق العام. الدالة الواحدة بتتعرّف مرة واحدة بس في المشروع كله.

## الواجهة (`assets/`)

| الملف | المسؤولية |
| --- | --- |
| `dash-core-v3.js` | الحالة `S`، `api()`، `render()`، القائمة، الراوتر بين الشاشات، `loadHr()` (بياخد أي جدول بيرجع من الباك-إند) |
| `dash-hr-v4.js` | الموظفين، الحضور، الرواتب، التقييم، الطلبات، التقارير، الإعدادات |
| `dash-hr-leave.js` | طلبات الإجازة، الأرصدة، السياسة، العطلات |
| `dash-payroll-v2.js` | الرواتب بامتثال مصري: تشغيل الشهر، اعتماد، ملف بنك، كشف راتب مفصّل، سلف، أرقام قانونية |
| `dash-docs-v2.js` | الخطابات وتنبيهات الانتهاء |
| `dash-views.js` | شاشات التوظيف (مرشحين، وظائف، عروض، مقابلات) |
| `dash-file.js` | ملف المرشح |

إضافة شاشة جديدة: سجّل `D.VIEWS.<key> = function () { return { title, crumb, html, after } }`، وضيفها في `D.NAV`.

## الصفحات المستقلة

`index.html` (الموقع/التقديم)، `apply.html`، `login.html` (بوابة الموظف)، `me.html`، `team.html`، `self-review.html` (التقييم الذاتي بلينك).

## جداول الشيت

`Jobs`, `Candidates`, `Logs`, `Departments`, `Employees`, `Attendance`, `Leaves`, `LeaveTypes`, `LeaveBalances`, `Holidays`, `ApprovalSteps`, `Payroll`, `Loans`, `Reviews`, `Objectives`, `Users`, `ServiceCatalog`, `Requests`, `CaseEvents`, `Documents`, `LetterTemplates`, `Letters`, `Settings`.
