# الباك-إند — النسخة الثالثة (إصلاح أمان)

**SHA1:** `718a4d30dba5a67799f4fc22457fdadbe6039536`
**عدد السطور:** 5798
**عدد الإجراءات:** 133

## اللي اتغير عن النسخة التانية (`594ae42b`)

### 1) ثغرات قراءة من غير جلسة
| الإجراء | قبل | بعد |
|---|---|---|
| `salaryItems` | مفتوح — بيرجّع بنود مرتبات كل الموظفين | `requireAction_` (مجموعة `payroll.read`) + الموظف العادي بيشوف بنود نفسه بس |
| `leaveMovements` | مفتوح — كل حركات الإجازات | `requireAction_` (مجموعة `leaves.read`) |
| `leaveGroups` | مفتوح | `requireSession_` (PIN المالك أو توكن) |
| `lateBrackets` | مفتوح | `requireSession_` |
| `punchLocations` | مفتوح | `requireSession_` |
| `serviceCatalog` | من غير جلسة | `requireSession_` |

### 2) الإشعارات كانت مش بتوصل
`myNotifications_` و`markNotificationRead_` كانوا بيقروا `me.userId` و`requireUser_` بترجّع `{user:{...}}`،
فالـ employeeId والدور كانوا فاضيين — الإشعارات الموجّهة لموظف أو دور ماكانتش بتوصل. بقت `me.user.id`.

### 3) باب خلفي في الدخول
لو كلمة السر غلط، حساب `hr_admin` كان بيقبل `ADMIN_PIN` للأبد.
بقى **أول دخول بس** (حساب لسه ملوش `passHash` ولا `lastLoginAt`).

### 4) إشعار موجّه بالـ userId ماكانش بيتقفل كمقروء
`markNotificationRead_` كان لسه بيقارن `n.userId` بـ`me.userId` (undefined) فكان بيرجّع
«الإشعار مش بتاعك». بقى `uid` من `me.user.id`. وفي السويت اختبار بيمنع `me.userId` في الملف كله.

### 5) عدّاد محاولات الـ PIN
مسار الدخول كان بيتشيك على القفل بس من غير ما يزوّد العدّاد، فأي حد برّه يقدر يقفل دخول المالك.
بقى فيه `pinFailOnce_` مشتركة بين اللوحة ومسار الدخول. القفل ما بيمنعش الدخول بالتوكن.

## الاختبار

`node tests/run-backend-tests.js` — **202 نجاح، 0 فشل**، منها:
- عدّاد على كل `case` في السويتش: كل الإجراءات غير العامة محمية (قائمة عامة صريحة: publicJobs, apply, login, requestDemo, publicReview, submitSelfReview).
- الإجراءات الحساسة بالتحديد (salaryItems, leaveMovements, leaveGroups, lateBrackets, punchLocations, hrData, payroll, payslip).
- salaryItems بيقيّد الموظف على بنوده، الإشعارات بتقرا me.user.id، الـ PIN لأول دخول بس، والعدّاد مشترك.

**اختبار سلوكي على سيرفر وهمي:** كل الـ133 إجراء اتبعتلهم `{}` من غير توكن — **ولا واحد رجّع `ok:true`**.
