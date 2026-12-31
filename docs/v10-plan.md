# خطة الباك-إند v10 — الجداول والأكشنز والأدوار

> ملف تنفيذي للجلسة الجاية. كل حاجة هنا **إضافية**: مفيش جدول ولا عمود ولا أكشن من v9 بيتشال أو بيتغيّر اسمه.
> الملف يفضل ملف واحد `apps-script/masar-backend.js`، `doGet` واحد و`doPost` واحد، و`schemaVersion` يبقى 10.
> في أول الملف: تعليق changelog «v10 فوق v9: …» بكل اللي اتضاف.

## 1) جداول جديدة في `SHEETS`

```js
Penalties: ['id','employeeId','employeeName','type','reason','amount','effectiveDate','status','issuedBy','issuedAt','note','createdAt','updatedAt'],
Grievances: ['id','employeeId','employeeName','subject','details','against','status','decision','decidedBy','decidedAt','createdAt','updatedAt'],
Trainings: ['id','title','provider','mode','startDate','endDate','cost','hours','capacity','status','skills','description','createdAt','updatedAt'],
TrainingEnrollments: ['id','trainingId','employeeId','employeeName','status','score','certificateUrl','completedAt','note','createdAt','updatedAt'],
Custody: ['id','employeeId','employeeName','itemType','itemName','serial','value','handedAt','dueBack','returnedAt','status','note','createdAt','updatedAt'],
OnboardingTasks: ['id','employeeId','candidateId','employeeName','task','owner','dueDate','done','doneAt','note','createdAt','updatedAt'],
```

`status` في `Penalties`: `draft | approved | applied | cancelled` · في `Grievances`: `open | under_review | accepted | rejected` ·
في `Trainings`: `planned | open | running | done | cancelled` · في `TrainingEnrollments`: `nominated | enrolled | attended | completed | dropped` ·
في `Custody`: `handed | returned | lost` · في `OnboardingTasks`: `done` بوليان.

## 2) أكشنز `doPost` الجديدة

| أكشن | الصلاحية | بيعمل إيه |
| --- | --- | --- |
| `savePenalty` / `deletePenalty` | HR | إضافة/تعديل جزاء. `approved` بس هو اللي بيتخصم في الرواتب. |
| `saveGrievance` / `decideGrievance` | موظف يقدّم · HR يقرر | تظلم على جزاء أو تقييم، وقرار مستقل. |
| `saveTraining` / `deleteTraining` | HR | برنامج تدريبي. |
| `enrollTraining` / `setEnrollmentStatus` | HR يرشّح · المدير يرشّح فريقه | ترشيح وحضور وشهادة. |
| `saveCustody` / `returnCustody` | HR | تسليم عهدة واستردادها. |
| `saveOnboardingTask` / `onboardingData` | HR | مهام استقبال الجدد لكل موظف جديد. |
| `mySpace` | موظف (توكن) | الخدمة الذاتية: رصيد الإجازات، آخر قسيمة، طلباتي، جزاءاتي، تدريباتي، عهدي، مهام التأهيل. |
| `orgTree` | HR/مدير | الإدارات + خطوط الإدارة + المناصب. |

## 3) الأدوار — تُفرض في الباك-إند مش في الواجهة بس

- `hr_admin` / `hr`: كل حاجة.
- `manager`: `teamData` + `decideLeave` لفريقه + `enrollTraining` لفريقه + قراءة `orgTree` لإدارته. **ممنوع** يفتح الرواتب أو الجزاءات المالية أو الإعدادات.
- `employee`: `mySpace`, `meData`, `createCase`, `caseList` (طلباته), `saveGrievance` (تظلمه), `submitSelfReview` (بلينكه).

التنفيذ: دالة واحدة `requireRole_(token, allowed)` تلفّ `requireUser_(token, allowed)` وترمي خطأ عربي واضح،
وكل أكشن جديد يبدأ بها. **مفيش أكشن جديد بيفتح بـ`requirePin_` بس** غير لو هو أداة HR بحتة.

## 4) `hrData_` — مفاتيح جديدة

`penalties, grievances, trainings, trainingEnrollments, custody, onboardingTasks` — بنفس نمط `readAll_('...')`.

## 5) الربط بالرواتب

`runPayroll_`: الخصم الجديد = مجموع `Penalties` بحالة `approved` وتاريخ سريان في الشهر، ويتحط في
`Payroll.otherDeductions` (مش عمود جديد) مع ملاحظة في `note`. لو مفيش جزاءات، الرقم زي ما هو — مفيش تغيير سلوك.

## 6) الواجهة

- `dash-hr-penalties.js` → شاشة الجزاءات والتظلمات (relations).
- `dash-hr-training.js` → البرامج + الترشيح + المصفوفة (training).
- `dash-hr-custody.js` → العهد والأصول (assets).
- `dash-hr-onboarding.js` → مهام التأهيل (onboarding).
- `me.html` → تابات الخدمة الذاتية من `mySpace` (ص11 من الدليل: أهدافي، خدماتی، رصيد، قسيمة، تدريباتي، طلباتي، خطاب تعريف).

## 7) الاختبار

`tests/run-backend-tests.js`: بيئة Apps Script وهمية (`SpreadsheetApp`, `PropertiesService`, `Utilities`,
`LockService`, `DriveApp`, `Session`) + كل أكشن جديد بيتنادى مرتين: مرة بصلاحية مسموحة ومرة ممنوعة،
والتأكيد إن الممنوع بيرجع خطأ. الأرقام النهائية تتكتب في التقرير زي ما هي.

## 8) حالة التنفيذ — تحديث ديسمبر 2026

الأكشنز في `doPost` = 91: **69** ورا `requirePin_` (لوحة الإدارة)، و**4** عامة عن قصد
(`publicJobs`, `apply`, `login`, `requestDemo`)، و**18** بتوكن جلسة أو لينك.

**تم:**

- قفل كلمة مرور اللوحة: 5 محاولات خاطئة → قفل 15 دقيقة، العدّاد في Script Properties،
  والرسالة بتقول باقي كام محاولة، وأي دخول ناجح بيصفّر العدّاد. (قبل كده كان `Utilities.sleep(1.5s)` بس.)
- حد محاولات الدخول في `login`: 8 محاولات لكل حساب في ربع ساعة + 300 محاولة للساعة على مستوى الموقع.
  المفتاح بصمة SHA-256 مختصرة للهوية (مش البريد نفسه) عشان مفاتيح الكاش متبقاش بيانات شخصية.
- دخول HR بكلمة مرور اللوحة (التوافق الخلفي) بقى بيحترم نفس القفل.
- `payslip` كان **مفتوح لأي حد**: أي شخص يعرف رابط الـ Web App ورقم موظف وشهر كان يقدر يقرا
  كشف راتبه. بقى لازم جلسة، والصلاحية: صاحب الكشف أو مديره المباشر أو HR (`payslipAllowed_`).
- `requestDemo` (نموذج عام): 60 طلب في الساعة كحد أقصى، زي حد التقديم (120/ساعة).

**اختبارات:** `node tests/run-backend-tests.js` — 26 اختبار، كلها ناجحة (قفل PIN، حد الدخول،
تشفير كلمات السر، صلاحية كشف الراتب). بتشغّل ملف الباك-إند الحقيقي في Node ببيئة Apps Script وهمية.

**لسه مفتوح (بالترتيب):**

1. مصفوفة صلاحيات لكل أكشن إداري: الـ 69 أكشن كلها على `requirePin_`، يعني أي حد معاه كلمة مرور
   اللوحة يقدر يعمل أي حاجة فيها (بما فيها تعديل الرواتب وحذف الموظفين). محتاج `requireRole_`
   على الأكشنز الحساسة + مستخدم لوحة بدور محدود.
2. مراجعة IDOR على أكشنز التوكن: الـ 13 اللي بتستدعي `requireUser_` بتفلتر بـ `employeeId`
   بتاع الجلسة (اتفحصت بالكود)، والباقي إما كتالوج خدمات أو لينك تقييم ذاتي بتوكن عشوائي.
3. حدود رفع الـ CV: النوع والحجم مش متحددين قبل الحفظ في Drive.
4. تقليم الردود: `hrData` بيرجع كل الجداول لكل من يدخل اللوحة.
5. تسجيل محاولات الدخول الفاشلة في سجل التغييرات (`auditList`).

## 9) نموذج الصلاحيات — المالك بالـ PIN + مستخدمون بأدوار

قرار كريم/الإدارة: كلمة مرور اللوحة تفضل **دخول المالك** زي ما هي، ومن فوقها مستخدمون
بأسماء وأدوار محدودة. الـ PIN مش بيتحط في رابط ولا في query string — بيفضل حقل في جسم
الطلب (`POST`)، وكل أكشن إداري بيمر على `requireAction_(body, action)` اللي بتتحقق من
**صلاحية اللي بيتصل**، مش بس إن الـ PIN صح.

### الأدوار ونطاقاتها

| الدور | الاسم في الواجهة | عدد الأكشنز | النطاقات |
|---|---|---|---|
| `hr_admin` | المالك (PIN) | 69 | كل حاجة |
| `hr_manager` | مدير موارد بشرية | 48 | core، recruitment، employees، departments، attendance، leaves، documents، requests، performance، letters |
| `payroll_officer` | مسؤول رواتب | 10 | core، payroll + `lettersData` و`issueLetter` كاستثناء |
| `recruiter` | مسؤول توظيف | 6 | core، recruitment + `employeeDocuments` كاستثناء |
| `manager` / `employee` | مدير مباشر / موظف | 0 | الخدمة الذاتية بس (توكن)، مفيش أي أكشن إداري |

نطاقات المالك وحده: `audit` (سجل التغييرات والإشعارات) و`settings` (الإعدادات) و`users` (المستخدمين).

### التفاصيل

- كل أكشن إداري متصنّف على نطاق واحد في `ACTION_DOMAIN` (69 أكشن)، والدور بياخد نطاقات،
  والاستثناءات الفردية في `ROLE_EXTRA_ACTIONS`.
- `requireAction_` بتسجّل الفاعل (`setAuditActor_`) قبل تنفيذ العملية، فسجل التغييرات بقى فيه
  اسم اللي أرشف أو عدّل راتب (`actorId` / `actorName` / `actorRole` في صفوف `AuditLog`).
- الـ PIN لسه بيتحقق منه `requirePin_` بنفس عدّاد المحاولات والقفل.
- **مفتوح:** شاشة الدخول في اللوحة لسه بتدخل بالـ PIN بس، فالمستخدمون بالأدوار مايقدروش
  يدخلوا اللوحة لحد ما الواجهة تاخد بريد/كلمة سر وتخزّن التوكن وتستخدمه في كل أكشن.
  كمان `hrData` بيرجع كل الجداول لكل من يدخل، فلازم يتقلّم حسب الدور.

## 10) حالة التنفيذ — إغلاق v10

**اتعمل:** الجداول الستة، و14 أكشن (`savePenalty`, `deletePenalty`, `saveGrievance`, `decideGrievance`,
`saveTraining`, `deleteTraining`, `enrollTraining`, `setEnrollmentStatus`, `saveCustody`, `returnCustody`,
`saveOnboardingTask`, `onboardingData`, `mySpace`, `orgTree`)، و`schemaVersion = 10`، وتتبّع
`appliedMonth` / `appliedRunId` على الجزاءات و`runId` على سطور الرواتب، وخصم الجزاء المعتمد
في المسير مرة واحدة لكل شهر، وشاشات: الجزاءات، التظلمات، التدريب، العهد، التأهيل.

**الأدوار:** المالك بالـ PIN = كل حاجة. `hr_manager` = 51 أكشن (كل النطاقات ما عدا الرواتب
والإعدادات والمستخدمين وسجل التغييرات). `payroll_officer` = 10 أكشن. `recruiter` = 7 أكشن.
`manager` / `employee` = صفر أكشن إداري (خدمة ذاتية بتوكن).

**الاختبارات:** `node tests/run-backend-tests.js` (26) + `node tests/run-sheets-tests.js` (127) = 153.

**لسه مفتوح:** مصفوفة صلاحيات أدق من النطاقات لو احتجنا (دلوقتي النطاق بيفتح كل أكشنز النطاق)،
وتسجيل محاولات الدخول الفاشلة في `AuditLog`، وحدود رفع الـ CV (نوع/حجم).
