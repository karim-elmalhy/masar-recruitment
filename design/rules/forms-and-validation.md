# Forms and validation

Adapted from: nexu-io/open-design `craft/form-validation.md` (Apache-2.0), alphagov/govuk-frontend error summary and error message patterns (MIT), jakubkrehel/skills `better-typography` (16px inputs on iOS, MIT). Added for Masar: Arabic messages, LTR field policy, digit normalisation, and the draft-save behaviour Apps Script needs.

## Field anatomy

Label above the field, always visible, `for` bound. Helper text above the input so it is read before typing. Error text below the input, `aria-describedby` bound, `aria-invalid="true"` on the control. Required fields marked with the word "مطلوب" beside the label, not an asterisk alone; when most fields are required, mark the optional ones "اختياري" instead.

Placeholder is never the label. No field without a label, including search.

## Validation timing

- First pass: validate on blur for format, on submit for everything. Never fire an error while the user is still typing a field for the first time.
- After a field has errored once, re-validate on input, and clear the error the moment it passes.
- Never validate a field the user has not touched.
- On submit with errors: render the error summary, move focus to it, and list every error as a link to its field.

## Error summary (Arabic)

At the top of the form, `role="alert"`, `tabindex="-1"`:

> يوجد 3 أخطاء تحتاج تصحيحًا
> - الرقم الوظيفي مطلوب
> - تاريخ المباشرة غير صحيح
> - البريد الإلكتروني مستخدم لموظف آخر

## Error message pattern

Say what is wrong and how to fix it, in that order. No blame, no "خطأ" alone, no codes.

| Case | Arabic |
| --- | --- |
| Required | أدخل الرقم الوظيفي. |
| Format | أدخل تاريخًا بصيغة يوم/شهر/سنة، مثال 05/01/2027. |
| Range | يجب أن يكون الراتب بين 3,000 و50,000. |
| Duplicate | هذا البريد الإلكتروني مستخدم لموظف آخر: MSR-014. |
| Too long | الحد الأقصى 500 حرف. |
| File type | ارفع ملفًا بصيغة PDF أو DOC أو DOCX. |
| Permission | لا تملك صلاحية تعديل بيانات الرواتب. |
| Server failure | لم نتمكن من الحفظ. لم تُفقد بياناتك، أعد المحاولة. |

## Intrinsically LTR fields

Employee code, national ID, phone, IBAN, email, URL and any reference number get `dir="ltr"` on the input and `lang="en"` where the value is not Arabic. Keep the value LTR and let the label and helper text stay RTL. Wrap the same values in `<bdi dir="ltr">` when they appear inside Arabic prose or a table cell.

## Digits and dates

- Accept Arabic-Indic digits on paste (٠-٩ and ۰-۹) and normalise to Western before validation. Tell the user once, inline: "تم تحويل الأرقام العربية إلى أرقام لاتينية."
- `inputmode="numeric"` for codes, money and phone; `inputmode="decimal"` for amounts.
- Dates: three-part entry or a native date input with the hint "يوم/شهر/سنة". Show the resolved day beside the field once valid ("الثلاثاء 5 يناير 2027") so a transposed day is caught by the user, not by payroll.
- Never do date arithmetic in the user's head: show the computed result (end of probation, leave days remaining) next to the input.

## Selection controls

- Native `<select>` under 10 options. Above that, a searchable combobox built to the WAI-ARIA APG pattern, keyboard complete: arrows, Home/End, type-ahead, Esc, Enter.
- Radio for 2-4 mutually exclusive options shown at once; a select when space is tight.
- Checkboxes for multi-select, each with its own label. "تحديد الكل" is a real checkbox with an indeterminate state.
- Never a custom dropdown without full keyboard support and a visible focus ring.

## File upload (CV, documents)

Accept PDF, DOC, DOCX. State the limit before the picker ("حتى 10 ميجابايت"). After selection show filename, size and a remove control. Show progress past 2 seconds, and never lose the file on a validation error elsewhere in the form.

## Saving

- Explicit primary "حفظ" plus draft autosave on long forms (job application, employee file). Autosave shows its state: "جارٍ الحفظ…" then "تم الحفظ تلقائيًا 14:32", and on failure "لم يُحفظ. البيانات على جهازك، أعد المحاولة."
- Never a silent save, never a save that also navigates away without saying so.
- Guard unsaved changes on navigation with a confirm dialog that names what will be lost.
- Prevent double submission: disable the button and keep the label, show "جارٍ الحفظ…" in an `aria-live="polite"` region.

## Layout

One column. Two columns only for paired short fields (start and end date, first and last name). Field gap 16px, group gap 32px, group heading H3. Primary action inline-start under the last group, secondary beside it, destructive separated to the inline-end. Forms must survive 320px width and 200% zoom with no horizontal scroll.
