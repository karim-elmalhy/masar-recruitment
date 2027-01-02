# State coverage

Adapted from: nexu-io/open-design `craft/state-coverage.md` (Apache-2.0, itself distilled from WCAG 2.2, NN/g, Material 3, Apple HIG, Baymard). Added for Masar: Apps Script latency, permission and concurrency states, and the Arabic copy for each.

The most common silent failure in an AI-built screen is shipping only the populated state. Every surface that fetches, transforms or accepts data renders all five.

## The five states

| State | Trigger | Must contain |
| --- | --- | --- |
| Loading | Data in flight | Skeleton at the real layout size, plus a slow notice after 15s: "يأخذ وقتًا أطول من المعتاد…" |
| Empty | No records, or the filter matched nothing | Arabic headline, one sentence of cause, one action |
| Error | Fetch or save failed | Plain cause, recovery action, user input preserved |
| Populated | The normal case | The state the design was drawn for |
| Edge | Extreme volume, long strings, missing optional fields, mixed direction, partial network | A layout that does not break |

## Arabic copy, per state

| Surface | Empty | Error |
| --- | --- | --- |
| Employees | لا يوجد موظفون بعد. أضف أول موظف ليبدأ السجل. | تعذّر تحميل بيانات الموظفين. تحقق من الاتصال ثم أعد المحاولة. |
| Filtered list | لا توجد نتائج مطابقة لعوامل التصفية. امسح عوامل التصفية أو عدّلها. | as above |
| Attendance day | لا توجد بصمات مسجلة لهذا اليوم. | تعذّر تحميل سجل الحضور. |
| Leave requests | لا توجد طلبات إجازة بانتظار الاعتماد. | تعذّر تحميل الطلبات. |
| Payroll run | لم يُنشأ مسير رواتب لهذا الشهر. ابدأ مسيرًا جديدًا. | تعذّر إنشاء المسير. لم تُحفظ أي تغييرات. |
| Vacancies | لا توجد وظائف منشورة. انشر وظيفة ليظهر رابط التقديم. | تعذّر تحميل الوظائف. |
| Reports | لا توجد بيانات كافية لهذا التقرير في الفترة المحددة. | تعذّر إنشاء التقرير. |
| Settings | (never empty; defaults from Settings record) | تعذّر حفظ الإعدادات. أعد المحاولة. |

## States specific to this system

| State | Trigger | Behaviour |
| --- | --- | --- |
| Permission denied | Apps Script returns no access | "لا تملك صلاحية عرض هذه البيانات. اطلب من مسؤول النظام منحك صلاحية «الرواتب»." Hide the data, keep the navigation. Never a blank screen. |
| Signed out | Session expired | Modal naming the reason, one action "تسجيل الدخول", return to the same record after login. |
| Concurrent edit | Another HR user saved the same record | Banner on the record: "تم تعديل هذا السجل بواسطة مستخدم آخر." Offer "إعادة التحميل" and "مقارنة التغييرات". Never silently overwrite. |
| Save failed, offline | Network drop | "لم تُحفظ التغييرات. احتفظنا بما كتبته على جهازك، أعد المحاولة." Keep the draft in local storage. |
| Duplicate submit | Double click, retry | Idempotent write; the second attempt returns the first result and says "تم الحفظ مسبقًا". |
| Partial load | One panel's request failed | That panel shows its own error and retry; the rest of the page stays usable. |
| Long operation | Payroll run, bulk import | Progress with a count, an ETA after 10s, and a way to leave the page without cancelling. |

## Form states

On top of the five: untouched (no validation, default styling), dirty-valid (helper text stays, no success colouring), submitted-pending (button disabled, label kept, progress announced), submitted-success (a single confirmation that names the record, plus the next useful action), submitted-error (summary at top, focus moved, input preserved).

## Edge matrix to test

| Surface | Scenario |
| --- | --- |
| Table | 10,000 rows, all numeric columns, filter plus sort applied |
| Table | A 60-character Arabic name, a missing department, a missing manager |
| Record | Every optional field empty; a Latin job title inside an Arabic page |
| Form | All optional empty; all required at maximum length; Arabic-Indic digits pasted |
| Search | One character, only punctuation, 1,000+ results |
| Print | A letter with a 3-line subject and a 4-line body paragraph, a payslip with 30 allowance lines |

## Never

- A spinner with no timeout and no fallback.
- A toast as the only channel for an error that blocks work.
- An error that discards what the user typed.
- A blank screen instead of a permission message.
- "حدث خطأ" with no cause and no next step.
