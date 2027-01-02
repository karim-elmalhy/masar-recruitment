# Arabic UI terms

Adapted from: onepurp/arabic-handler `references/arabic-glossary.md` and `references/ux-writing-checklist.md` (MIT) for the general UX vocabulary and the punctuation rules. The HR vocabulary is Masar's own: the source glossary is generic UX, and this system needs one term per HR concept.

## Rules

1. **One term per concept, everywhere.** Never alternate between two words for the same thing. The table below is the only source of labels.
2. **MSA, formal, no dialect.** The client writes to us in Egyptian Arabic; the product does not.
3. **Buttons are verb-first**: "إضافة موظف", "اعتماد الطلب", "تصدير CSV". Navigation items are nouns: "الموظفون", "الرواتب".
4. **Short.** Under 20 words per sentence, under 5 words per button label.
5. **No filler.** No "الرجاء" and no "يرجى" in every message, no exclamation marks, no "بنجاح!".
6. **Arabic punctuation**: "،" not ",", "؟" not "?", "؛" not ";". No full stop at the end of a headline or a button.
7. **English only for what has no Arabic**: بريد إلكتروني، ملف، رابط، PDF، CSV. Everything else is Arabic, including "dashboard" (لوحة المعلومات) and "KPI" (مؤشر أداء).
8. **Errors state the cause and the fix**, never a code, never blame. Patterns in `forms-and-validation.md`.
9. **Numbers and dates**: "5 يناير 2027" in prose, "05/01/2027" in tables and fields, "1,250.00 ر.س" for money with Western digits.

## Modules

| English | Arabic |
| --- | --- |
| Dashboard | لوحة المعلومات |
| Employees | الموظفون |
| Attendance and departure | الحضور والانصراف |
| Leave | الإجازات |
| Payroll | الرواتب |
| Recruitment | التوظيف |
| Performance | تقييم الأداء |
| Requests and complaints | الطلبات والشكاوى |
| Reports | التقارير |
| Settings and permissions | الإعدادات والصلاحيات |
| Org structure | الهيكل التنظيمي |
| Employee portal | بوابة الموظف |
| Manager portal | بوابة المدير |

## Records and fields

| English | Arabic | Note |
| --- | --- | --- |
| Employee | الموظف | never عامل or مستخدم |
| Employee code | الرقم الوظيفي | LTR, tabular, e.g. MSR-010 |
| Department | القسم | إدارة only for a top-level division |
| Unit | الوحدة | |
| Job title | المسمى الوظيفي | |
| Grade | الدرجة الوظيفية | |
| Direct manager | المدير المباشر | |
| Hire date | تاريخ التعيين | |
| Contract | عقد العمل | |
| Contract type | نوع العقد | |
| Probation | فترة الاختبار | |
| National ID | الرقم القومي | LTR |
| File | الملف | |
| Document | مستند | |
| Shift | الوردية | |
| Check-in | تسجيل الحضور | |
| Check-out | تسجيل الانصراف | |
| Late | تأخير | |
| Absence | غياب | |
| Overtime | عمل إضافي | |
| Mission | مأمورية | |
| Leave balance | رصيد الإجازات | |
| Annual leave | إجازة سنوية | |
| Sick leave | إجازة مرضية | |
| Unpaid leave | إجازة بدون راتب | |
| Payroll run | مسير الرواتب | |
| Payslip | قسيمة الراتب | |
| Basic salary | الراتب الأساسي | |
| Allowance | بدل | |
| Deduction | استقطاع | not خصم |
| Net pay | صافي الراتب | |
| Loan | سلفة | |
| Bonus | مكافأة | |
| Vacancy | وظيفة شاغرة | |
| Job posting | إعلان الوظيفة | |
| Applicant | متقدم | |
| Application | طلب التقديم | |
| Screening | الفرز | |
| Interview | مقابلة | |
| Offer | عرض العمل | |
| Hired | تم التعيين | |
| Rejected | مرفوض | |
| No-show | لم يحضر | |
| Appraisal | تقييم الأداء | |
| Goal | هدف | |
| KPI | مؤشر أداء | |
| Request | طلب | |
| Complaint | شكوى | |
| Role | الدور | |
| Permission | صلاحية | |
| System administrator | مسؤول النظام | |

## Actions and states

| English | Arabic |
| --- | --- |
| Add / Edit / Delete | إضافة / تعديل / حذف |
| Save / Cancel / Confirm | حفظ / إلغاء / تأكيد |
| Approve / Reject / Return for edit | اعتماد / رفض / إعادة للتعديل |
| Archive / Export / Print | أرشفة / تصدير / طباعة |
| Search / Filter / Clear filters | بحث / تصفية / مسح عوامل التصفية |
| Sort / Select all | ترتيب / تحديد الكل |
| Required / Optional | مطلوب / اختياري |
| Pending approval | بانتظار الاعتماد |
| Under review | قيد المراجعة |
| In progress | قيد التنفيذ |
| Completed / Approved | مكتمل / معتمد |
| Draft | مسودة |
| Saved | تم الحفظ |
| Saving | جارٍ الحفظ… |
| Loading | جارٍ التحميل… |
| No results | لا توجد نتائج |

## Copy templates

- Success after create: "تم إضافة الموظف. الرقم الوظيفي MSR-021."
- Success after edit: "تم حفظ التعديلات."
- Destructive confirm: "سيتم حذف طلب الإجازة نهائيًا. لا يمكن التراجع. هل تريد المتابعة؟"
- Empty first run: "لا يوجد موظفون بعد. أضف أول موظف ليبدأ السجل."
- Blocked action: "لا تملك صلاحية اعتماد الرواتب. اطلب من مسؤول النظام منحك صلاحية «اعتماد مسير الرواتب»."
- Permission prompt: "اطلب من مسؤول النظام منحك صلاحية «الرواتب»." (name the permission, not the person)

## Never

- Two words for one thing in the same screen ("قسيمة الراتب" and "مفردات الراتب" side by side).
- Dialect, jokes, or exclamation marks in an HR console.
- Transliterated English ("داشبورد", "فايل", "ابلود").
- Latin digits inside an Arabic-Indic date, or the reverse.
