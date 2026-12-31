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
