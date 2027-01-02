/* اختبارات الإعدادات والثيمات (v2) — قواعد ثابتة على الملفات */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const css = read("assets/ds-rebuild-v1.css");
const js = read("assets/dash-settings-v2.js");
let pass = 0, fail = 0;
function t(name, ok, extra) { if (ok) pass++; else fail++; console.log((ok ? "  PASS  " : "  FAIL  ") + name + (extra ? " → " + extra : "")); }

t("الثيمات معرّفة كتوكنز في CSS", ["navy", "teal", "burgundy", "amber", "graphite", "olive"].every((x) => css.includes('html[data-theme="' + x + '"]')));
t("الثيم يغيّر --brand و--brand-50", /html\[data-theme="navy"\][^}]*--brand:/.test(css));
t("اختيار الخط بيغيّر --font/body", css.includes('html[data-font="system"]') && css.includes('html[data-font="noto"]'));
t("مفيش حجم خط أصغر من 12px في CSS الجديد", !/font-size:\s*(1[01]|[0-9])px/.test(css));
t("أهداف اللمس 36px على الأقل", css.includes("--tap: 36px"));
t("حالة تركيز ظاهرة", css.includes(":focus-visible"));
t("أقسام الإعدادات صفحات لوحدها", ["st_company", "st_brand", "st_dash", "st_emp_fields", "st_grades", "st_self_service", "st_manager_perms", "st_mobile"].every((v) => js.includes("VIEWS." + v + " =")));
t("كل صفحة إعدادات بتحفظ في الباك-إند", (js.match(/saveRows\(/g) || []).length >= 7);
t("الحفظ بيرجع يقول نتيجته (توست)", js.includes('D.toast(msg || "اتحفظت الإعدادات")'));
t("الثيم بيتطبق بعد تحميل البيانات", js.includes("applyTheme(); return r;"));
t("اللوجو بيتطبع في المستندات (company.logoUrl)", read("assets/dash-forms.js").includes("company.logoUrl") && read("assets/letters-v1.js").includes("company.logoUrl"));
t("تخصيص لوحة التحكم لكل مستخدم", js.includes('"ui.dash." + userId()'));
t("إعادة تعيين للهوية الافتراضية", js.includes('A["st-reset-brand"]'));
t("معاينة قبل الحفظ", js.includes('A["st-pick-theme"]') && js.includes("معاينة"));
t("مفيش تكرار: صفحة المنشأة بتستخدم مفاتيح company.* نفسها", js.includes('"company.name"') && js.includes('"company.taxId"'));
console.log("\n" + pass + " نجح، " + fail + " فشل");
process.exit(fail ? 1 : 0);
