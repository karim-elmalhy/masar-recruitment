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

/* قرارات المستخدم (يناير 2027): صلاحيات المدير، نهاية الخدمة المصري، الاستيراد */
(function () {
  const be = read("apps-script/masar-backend.js");
  let p2 = 0, f2 = 0;
  const t2 = (name, ok) => { if (ok) p2++; else f2++; console.log((ok ? "  PASS  " : "  FAIL  ") + name); };
  t2("المدير ممنوع من كشف راتب فريقه في الباك-إند", !/ctx\.role === 'manager' && String\(emp\.managerId/.test(be) && /payslipAllowed_\(ctx, emp\)[\s\S]{0,400}return String\(emp\.id\) === me;/.test(be));
  t2("بنود مرتبات المدير: نفسه بس (أو HR/مسؤول رواتب)", /salaryItems[\s\S]{0,500}payroll_officer/.test(be));
  t2("hrData بيشيل حقول الراتب عن المدير والموظف لغير سجلهم", be.includes("SALARY_COLS = ['basicSalary', 'allowances', 'bankAccount', 'salary']"));
  t2("نهاية الخدمة: افتراضي مصري 0.5 / 1 مش سعودي", be.includes("first5Months', 0.5") && be.includes("after5Months', 1)"));
  t2("مرجع نهاية الخدمة في الامتثال معلَّم يحتاج تأكيد", read("assets/compliance-refs-v1.js").includes("end_of_service") && read("assets/compliance-refs-v1.js").includes("يحتاج تأكيد"));
  t2("استيراد: CSV وExcel وDrive", js.includes('A["imp-csv"]') && js.includes('A["imp-excel"]') && js.includes('A["imp-drive"]'));
  t2("الباك-إند فيه إجراءات Drive مصنّفة", be.includes("case 'driveImportList'") && be.includes("driveImportList: 'employees'"));
  t2("مفيش منتقي خط (IBM Plex بس)", !js.includes("stFont") && !js.includes("FONTS"));
  t2("حقل الدرجة في ملف الموظف select من سلّم الدرجات", read("assets/dash-hr-v9.js").includes('id="eGrade"') && read("assets/dash-hr-v9.js").includes("grades.list"));
  console.log("\n" + p2 + " نجح، " + f2 + " فشل");
  if (f2) process.exit(1);
})();
if (fail) process.exit(1);

/* تغطية الثيم: ممنوع لون علامة حرفي بره ملف التوكنز */
(function () {
  const fs2 = require("fs"), path2 = require("path");
  const root2 = path2.join(__dirname, "..");
  const html = fs2.readFileSync(path2.join(root2, "dashboard.html"), "utf8");
  const cssFiles = (html.match(/href="assets\/[^"]+\.css"/g) || []).map((x) => x.slice(6, -1)).filter((f) => f !== "assets/ds-rebuild-v1.css");
  const jsFiles = fs2.readdirSync(path2.join(root2, "assets")).filter((f) => /^dash-.*\.js$/.test(f)).map((f) => "assets/" + f);
  const BRAND = /#(4d7c0f|3f6212|a3e635|f1f7e6|dfecc6|f2fbdc|65a30d|b4ef5c|3f5f14|0b5e52|84cc16|6b8f1f)\b/i;
  let bad = [], p3 = 0, f3 = 0;
  function t3(name, ok, extra) { if (ok) p3++; else f3++; console.log((ok ? "  PASS  " : "  FAIL  ") + name + (extra ? " → " + extra : "")); }
  cssFiles.forEach((f) => {
    fs2.readFileSync(path2.join(root2, f), "utf8").split("\n").forEach((line, i) => {
      if (BRAND.test(line)) bad.push(f + ":" + (i + 1));
    });
  });
  jsFiles.forEach((f) => {
    fs2.readFileSync(path2.join(root2, f), "utf8").split("\n").forEach((line, i) => {
      if (BRAND.test(line) && !/id: "(olive|navy|teal|burgundy|amber|graphite)"/.test(line)) bad.push(f + ":" + (i + 1));
    });
  });
  /* الاستثناء الوحيد في HTML: أيقونة التبويب = مارك مسار (زيتوني + ليموني) */
  html.split("\n").forEach((line, i) => {
    if (BRAND.test(line) && !/rel="icon"/.test(line)) bad.push("dashboard.html:" + (i + 1));
  });
  t3("مفيش لون علامة حرفي بره ملف التوكنز (CSS/JS/HTML)", bad.length === 0, bad.slice(0, 6).join(", "));
  t3("التوكنز نفسها في ملف واحد", fs2.readFileSync(path2.join(root2, "assets/ds-rebuild-v1.css"), "utf8").includes('html[data-theme="navy"]'));
  t3("الوثائق المطبوعة بتاخد متغيرات العلامة الحالية", jsFiles.some((f) => fs2.readFileSync(path2.join(root2, f), "utf8").includes("D.brandVars()")));
  t3("أزرار السايدبار بتاخد من التوكنز", fs2.readFileSync(path2.join(root2, "assets/ds-rebuild-v1.css"), "utf8").includes(".side-btn { min-height: var(--tap); border-radius: var(--r-sm); border: 1px solid var(--dark-line); background: var(--dark-2)"));
  console.log("\n" + p3 + " نجح، " + f3 + " فشل");
  if (f3) process.exit(1);
})();
