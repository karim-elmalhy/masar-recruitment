# مسار — نظام HR كامل + التوظيف جواه

النسخة دي مبنية على ملفات موقعك اللي في الريبو، وبنفس أسماء الملفات، فبعد الرفع نفس اللينك يفضل شغال.
`config.js` و`apps-script/Code.gs` الأصليين **متغيّروش**.

## الروابط

- `https://karim-elmalhy.github.io/masar-recruitment/` → صفحة المتقدمين.
- `.../dashboard.html` → لوحة التحكم (نظام HR + التوظيف).
- `.../dashboard-classic.html` → لوحتك القديمة زي ما هي.

## الملفات

| الملف | العملية |
|---|---|
| `index.html` / `apply.html` | صفحة المتقدمين |
| `dashboard.html` | اللوحة الجديدة (شل واحد + سايدبار) |
| `assets/masar.css` + `assets/masar.js` | تصميم ومنطق صفحة المتقدمين |
| `assets/dashboard.css` | تصميم اللوحة |
| `assets/dash-core-v2.js` | الشل، التنقل، الدخول، تحميل البيانات |
| `assets/dash-views.js` | شاشات التوظيف (مرشحين/وظائف/عروض/مقابلات) |
| `assets/dash-file.js` | ملف المرشح |
| `assets/dash-hr-v4.js` | شاشات HR (نظرة عامة، موظفين، ملف موظف + أهداف، حضور، إجازات بمسارين، رواتب + كشف راتب للطباعة، تقييم + تقييم ذاتي، طلبات، تقارير، إعدادات) |
| `self-review.html` | صفحة التقييم الذاتي للموظف (لينك بتوكن، مش محتاجة دخول) |
| `login.html` | تسجيل دخول حقيقي بالبريد/الموبايل وكلمة السر، بيوجّه كل دور لصفحته |
| `me.html` | بوابة الموظف: الرئيسية، طلباتي، إجازاتي، حضوري، مرتبي، تقييمي، بياناتي |
| `team.html` | بوابة المدير: موافقات الفريق وطلباته |
| `apps-script/Code.hr.gs` | **الباك-إند الكامل** (نسختك + HR + الأهداف + التقييم الذاتي + مسار الإجازات + الحساب والأدوار) — schemaVersion 6. تركيب مرة واحدة، التفاصيل تحت |
| `config.js` / `apps-script/Code.gs` | **ما تلمسهوش** |

## وحدات النظام — كل واحدة بتقرا منين

| الوحدة | مصدر البيانات | الحالة |
|---|---|---|
| نظرة عامة | `hrData` + `adminData` | **شغالة على التخزين** |
| الموظفين (بحث/فلتر إدارة/فلتر حالة + ملف موظف) | جدول `Employees` | **شغالة على التخزين** |
| الحضور والانصراف (يوم بيوم + تسجيل حالة) | جدول `Attendance` | **شغالة على التخزين** |
| الإجازات (طلب ← موافقة المدير ← اعتماد HR، بسجل كامل) | جدول `Leaves` | **شغالة على التخزين** |
| الإعدادات (الإدارات + حالة النظام) | جدول `Departments` | **شغالة على التخزين** |
| المرشحين / الوظائف / العروض / المقابلات / ملف المرشح | `adminData` + `saveCandidate` / `saveJob` | **شغالة زي الأول** |
| الرواتب (دورة شهرية، خصم غياب، اعتماد، صرف، CSV، **كشف راتب قابل للطباعة**) | جدول `Payroll` | **شغالة على التخزين** |
| التقييم والأداء (5 بنود، درجة من 5، تقدير، مسودة/نهائي، **تقييم ذاتي بلينك للموظف**) | جدول `Reviews` | **شغالة على التخزين** |
| الطلبات والشكاوى (طلب/شكوى، أولوية، حالة، رد) | جدول `Requests` | **شغالة على التخزين** |
| التقارير (توزيع الإدارات، الحضور، تكلفة الرواتب، تصدير) | محسوبة من نفس البيانات | **شغالة** |

الوحدات اللي مكتوب عليها «المرحلة الثانية» بتظهر في السايدبار وبصفحة واضحة بتقول إيه اللي جاي فيها — **مفيش بيانات وهمية** في أي شاشة.

## حدود التشغيل (اقرأها قبل ما العدد يكبر)

مسار مبني على Google Sheets + Apps Script، وده كفاية ومجاني لشركة واحدة. الحدود الموثقة:

- **شركة واحدة** لكل نشر (مفيش multi-tenant).
- **حتى ~100 موظف** — فوق كده الجداول والموافقات هتبدأ تبطأ.
- **أرشفة سنوية**: انقل صفوف `Attendance` و`Payroll` و`Logs` لملف أرشيف في نهاية السنة المالية.
- لو الشركة كبرت أكتر من كده، البيانات كلها في شيت واحد، والنقل لأي قاعدة بيانات بيبقى نفس الأعمدة.

## الأدوار والصلاحيات

| الدور | بيشوف إيه | بيدخل من |
|---|---|---|
| `hr_admin` | كل حاجة في اللوحة | `dashboard.html` (أو `login.html` بحساب HR) |
| `manager` | فريقه بس: موافقات إجازاتهم وطلباتهم وحضورهم | `team.html` |
| `employee` | بياناته هو بس: إجازاته وحضوره وقسائمه وتقييمه | `me.html` |

- الجلسة توكن موقّع بـ`AUTH_SECRET` في Script Properties، صلاحيته 12 ساعة، وكل طلب بيتحقق منه على السيرفر.
- أول تشغيل: بيتعمل حساب HR تلقائيًا من `ADMIN_PIN` القديم، وتقدر تدخل بيه وبعدها تغيّر كلمة السر من `saveUser`.
- الـ PIN القديم لسه شغال للوحة HR كتوافق خلفي.

## تركيب الباك-إند الجديد (مرة واحدة، 5 دقايق)

1. افتح Apps Script بتاعك (Extensions ← Apps Script من الشيت).
2. افتح الملف `apps-script/Code.hr.gs` من الريبو، انسخ **كل** محتواه.
3. في محرر Apps Script: علّم على كل الكود الموجود (Ctrl+A) والصق الجديد مكانه، وبعدين Save.
4. Deploy ← Manage deployments ← ✏️ ← Version: **New version** ← Deploy.
5. افتح `dashboard.html` — أول ما تدخل، الموظفين والحضور والإجازات هيشتغلوا على طول.

- الجداول الجديدة (`Departments` / `Employees` / `Attendance` / `Leaves` / `Settings`) بتتعمل **تلقائيًا** أول مرة.
- `Jobs` و`Candidates` و`Logs` **مش بيتلمسوا** — كل الأعمدة القديمة زي ما هي، والبيانات بتاعتك بتفضل مكانها.
- الـ PIN لسه في Script Properties زي ما هو، ومفيش أي سر في كود الموقع.
- لو مدخلتش النسخة دي: باقي النظام شغال، وشاشات HR بتقول بوضوح إنها محتاجة التركيب، وبنديك المسار بالظبط.

## شكل البيانات (Data model)

- **Departments**: `id, name, managerId, parentId, notes, createdAt`
- **Employees**: `id, code, name, phone, email, nationalId, birthDate, gender, address, department, jobTitle, grade, managerId, hireDate, contractType, contractEnd, contractStatus, basicSalary, allowances, insuranceNo, status, documents, notes, createdAt, updatedAt`
- **Attendance**: `id, employeeId, date, status, checkIn, checkOut, minutesLate, note, createdAt, updatedAt` — `status` واحد من: `present / late / absent / leave / holiday / remote`.
- **Leaves**: `id, employeeId, type, fromDate, toDate, days, reason, status, decidedBy, decidedAt, note, createdAt` — `type`: `annual / sick / unpaid / maternity / emergency`، و`status`: `pending / approved / rejected`.
- **Objectives**: `id, employeeId, employeeName, title, description, measure, target, weight, progress, dueDate, status, createdAt, updatedAt` — `status`: `not_started / in_progress / done / at_risk`.
- **Reviews** فيها كمان: `selfToken, selfScore*, selfTotal, selfNote, selfSubmittedAt` (التقييم الذاتي).
- **Leaves** فيها كمان: `managerStatus, managerBy, managerAt, hrStatus, hrBy, hrAt, history` (مسار الموافقة).
- **Payroll**: `id, month, employeeId, employeeName, basic, allowances, overtime, bonus, absenceDeduction, insurance, tax, otherDeductions, net, status, note, createdAt, updatedAt` — `status`: `draft / approved / paid`.
- **Reviews** و**Requests**: جداولهم جاهزة في `Code.hr.gs` (v4) وشاشاتهم جاية في المرحلة الثانية.
- **Settings**: `key, value` (للمرحلة الثانية).
- كل الـ actions الجديدة بترجع `{ok:true, ...}` أو `{ok:false, error:"رسالة عربي"}`، والـ PIN بيتحقق منه على السيرفر زي باقي الأوامر.

## إيه اللي اتغير في الواجهة

1. **شل واحد**: سايدبار واحد فيه «الموارد البشرية» (8 وحدات) و«التوظيف» (4 شاشات)، والافتتاحي بقى «نظرة عامة» بتاعت HR.
2. **الموظفين بقوا ملفات حقيقية** مش مشتقين من المرشحين: إضافة/تعديل/حذف، كود تلقائي، ملف موظف فيه البيانات + حضور الشهر + إجازات السنة.
3. **الحضور والانصراف**: اختار التاريخ وسجّل حالة كل موظف بضغطة، وتبويب الإجازات للموافقة/الرفض.
4. **الإعدادات**: إدارة الإدارات (إضافة/حذف + مديرها) وحالة النظام (إيه شغال وإيه مستني المرحلة الثانية).
5. **الموبايل**: السايدبار بقى زرار «☰ الأقسام» بدل ما ياخد نص الشاشة، والجداول بتتحول كروت، ومفيش سكرول أفقي.
6. **صفحة المتقدمين**: أزرار اللمس أكبر، تحقق مباشر عند الخروج من الحقل، ورسالة واضحة لو السيرة ناقصة.

## اللي لسه جاي (المرحلة الثانية)

الوحدات الثمانية كلها شغالة على التخزين، وكمان: أهداف SMART لكل موظف، تقييم ذاتي بلينك للموظف، مسار موافقة إجازات على مستويين، وكشف راتب جاهز للطباعة.
