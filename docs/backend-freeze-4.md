# الباك-إند — النسخة الرابعة (v11 + v12)

**SHA1:** `fe268db0830af0274ec029a0049702618762c38a`
**عدد السطور:** 6734
**عدد الإجراءات:** 180 (كانت 133)

الملف: `apps-script/masar-backend.js` — الصقه في Apps Script مرة واحدة، وبعدها Deploy → New version.

## اللي اتزاد

### v11 — الحسابات والقيد المحاسبي والتقارير والسجل والأجهزة

| الإجراء | اللي بيعمله |
| --- | --- |
| `accountsData` / `saveAccount` / `deleteAccount` | شجرة حسابات (تُزرع افتراضيًا 10 حسابات عامة قابلة للتعديل) + ملف الترحيل (9 بنود) |
| `savePostingMap` | حفظ ربط كل بند بحساب مدين ودائن، مع التحقق من وجود الحسابين |
| `payrollJournal` | القيد المحاسبي لكشف الراتب: مدين/دائن متوازن من سطور المسير وملف الترحيل |
| `insuranceFile` | ملف التأمينات الشهري: أجر تأميني وحصة العامل وصاحب العمل لكل موظف والإجمالي |
| `payrollCheck` | فحص الكشف قبل الاعتماد: ملاحظات «مهم» (مانعة) و«للعلم»، مع فترة الرواتب |
| `reportBuilderData` / `runReport` / `saveReportDef` / `deleteReportDef` | منشئ تقارير بـ5 مصادر (موظفون، رواتب، حضور، إجازات، سلف) + 6 تعريفات جاهزة + تعريفات محفوظة |
| `logScreen` / `screenLogList` | سجل الشاشات: مين فتح أي شاشة وامتى |
| `devicesData` / `saveDevice` / `deleteDevice` | سجل أجهزة البصمة وربطها بالفروع |

### v12 — المهام والمهارات

| الإجراء | اللي بيعمله |
| --- | --- |
| `skillsData` | مكتبة المهارات + مقياس المستويات (5 مستويات) + مهارات الموظفين + متطلبات الوظائف + المهام |
| `saveSkill` / `deleteSkill` | إضافة/تعديل/حذف مهارة (الحذف بيشيل متطلباتها ومهارات الموظفين المرتبطة) |
| `saveSkillScale` | تعديل اسم/وصف مستوى |
| `saveEmployeeSkill` / `deleteEmployeeSkill` | مستوى الموظف في مهارة (1–5، بحدّث مش بيكرر) |
| `saveJobSkill` / `deleteJobSkill` | متطلبات المهارة للمسمى الوظيفي (مستوى 1–5) |
| `saveTask` / `deleteTask` | المهام: عنوان، وصف، مسند إليه، استحقاق، حالة، أولوية |

### v13 — نماذج التقييم والعلاوات

| الإجراء | اللي بيعمله |
| --- | --- |
| `perfData` | نماذج التقييم والمقترحات |
| `saveTemplate` / `deleteTemplate` | نموذج تقييم بعناصر وأوزان، مجموعها لازم 100 |
| `saveReward` / `decideReward` / `deleteReward` | علاوة/مكافأة/ترقية بحالات مقترح/مطبّق/مستبعد |

### v14 — محرك التنبيهات

| الإجراء | اللي بيعمله |
| --- | --- |
| `alertsData` | قواعد التنبيه (6 قواعد تُزرع معطّلة) + سجل الإرسال |
| `saveAlertRule` | تفعيل قاعدة، المستلم، الموعد، الأيام قبلها، البريد والإشعار |
| `alertTest` | إرسال بريد تجربة فعلي عبر MailApp وتسجيل النتيجة (نجاح/فشل) |

### v14b — مواعيد التنبيهات

| الإجراء | اللي بيعمله |
| --- | --- |
| `saveAlertSchedule` / `deleteAlertSchedule` | موعد تنبيه: وقت ثابت HH:MM أو بعد بداية/نهاية الوردية بإزاحة 0–720 دقيقة |

### v15 — إغلاق الفجوات

| الإجراء | اللي بيعمله |
| --- | --- |
| `saveRosterCell` | وردية موظف في يوم (أو مسحها) لجدول الورديات |
| `manualPunch` | بصمة يدوية حضور/انصراف — المستقبلي مرفوض والتكرار مرفوض |
| `saveTransaction` / `deleteTransaction` / `importTransactions` | حركات إضافي/مكافأة/خصم مستقلة، واستيراد بالجملة، وبتدخل المسير تلقائيًا |
| `saveCurrency` / `deleteCurrency` / `saveDimension` / `deleteDimension` | العملات (أساسية وسعر صرف) والأبعاد المالية |
| `deletePayrollRun` | حذف مسير شهر كامل — المسودة فقط |

وحقول الموظف: `religion`, `maritalStatus`, `nationality`.

### جداول جديدة

`Accounts`, `PostingMap`, `ReportDefs`, `Devices`, `DeviceSyncLog`, `ScreenLog`, `Skills`, `SkillScales`, `EmployeeSkills`, `JobSkills`, `Tasks`, `EvalTemplates`, `Rewards`, `AlertRules`, `AlertLog`, `AlertSchedules`, `Roster`, `Transactions`, `Currencies`, `Dimensions` — بتتعمل لوحدها أول استخدام.

### قاعدة الغياب (تصحيح من الدراسة)

- الفترة المحاسبية للرواتب بقت ظاهرة (من/إلى) وبتُرجع مع الفحص والمسير.
- الغياب مش محسوب لأيام قبل تاريخ تعيين الموظف ولا قبل `company.goLiveDate` (إعداد جديد في Settings).
- يوم الإجازة المعتمدة مش بيتحسب غياب حتى لو فيه سطر حضور «غائب»؛ وأيام الإجازة المدفوعة بتتخزن كسطر مستقل (`paidLeaveDays`) وبتظهر في القسيمة.
- فحص الكشف بيحذّر لو الفترة بتبدأ قبل بدء العمل أو قبل تعيين موظفين.

### أعمدة جديدة في جدول Payroll

`paidLeaveDays`, `periodFrom`, `periodTo` — بتتضاف تلقائيًا لآخر الجدول عند أول قراءة.

### صلاحيات

- `reports.read` لمدير HR ومسؤول الرواتب، و`reports.write` لمدير HR.
- `performance.read` / `performance.write` للمهارات والمهام (مدير HR عنده الاتنين).
- سجل الشاشات قراءته بصلاحية `audit.read` (زي سجل التغييرات).
- كل الإجراءات الجديدة مصنّفة في `ACTION_DOMAIN` و`ACTION_GROUP` ومحمية بـ`requireAction_` ما عدا `logScreen` (أي جلسة).

## الاختبار

- `node tests/run-backend-tests.js` — 203 نجاح، 0 فشل.
- `node tests/run-sheets-tests.js` — 180 نجاح، 0 فشل.
- `node tests/run-v11-tests.js` — 152 نجاح، 0 فشل (جديد: القيد، التأمينات، الفحص، التقارير، السجل، الأجهزة، قاعدة الغياب، المهارات والمهام).
- `node tests/run-nav-tests.js` / `run-design-tests.js` / `run-forms-tests.js` — كلها خضراء.

## تحديث يناير 2027 — قرارات المستخدم: صلاحيات المدير والاستيراد من Drive
- SHA1: `2d17accfa9440aa05643ce3e6987902de0d5e2eb` — 7050 سطر.
- `payslipAllowed_`: المدير المباشر ممنوع يشوف كشف راتب أي موظف في فريقه؛ مسؤول الرواتب بيشوف أي كشف.
- `salaryItems`: مسؤول الرواتب مسموح؛ المدير/الموظف بنود نفسه بس.
- `payslipDetail_`: HR/مسؤول الرواتب أي قسيمة؛ غيرهم قسيمته هو.
- `hrData_`: حقول الراتب (basicSalary, allowances, bankAccount) بتتشال من سجلات غير سجل المستخدم للمدير والموظف.
- إجراءات جديدة: `driveImportList` و`driveImportFile` (استيراد الموظفين من Google Drive) — مصنّفة `employees.read`.
- تسوية نهاية الخدمة: الافتراضي بقى قانون العمل المصري (0.5 شهر أول 5 سنين، شهر بعدها) بدل السعودي.
