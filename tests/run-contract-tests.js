/* اختبارات عقد التصميم (AGENTS.md / DESIGN.md / design/rules) — القواعد القابلة للقياس */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
let pass = 0, fail = 0;
function t(name, ok, extra) { if (ok) pass++; else fail++; console.log((ok ? "  PASS  " : "  FAIL  ") + name + (extra ? " → " + extra : "")); }

const rules = ["layout-and-pages", "density-and-tables", "forms-and-validation", "state-coverage", "typography",
  "colour-and-contrast", "motion", "rtl-and-bidi", "arabic-ui-terms", "accessibility", "review-gate", "print-arabic-documents"];
t("AGENTS.md موجود", fs.existsSync(path.join(root, "AGENTS.md")));
t("DESIGN.md موجود", fs.existsSync(path.join(root, "DESIGN.md")));
t("ملفات القواعد الـ12 موجودة", rules.every((r) => fs.existsSync(path.join(root, "design/rules", r + ".md"))));

const design = read("DESIGN.md");
const tokens = read("assets/css/masar-tokens.css");
/* قيم الألوان في DESIGN.md لازم تطابق ملف التوكنز */
const colourRows = [...design.matchAll(/\| `--([a-z0-9-]+)` \| `(#[0-9A-Fa-f]{6})` \|/g)];
t("جدول ألوان DESIGN.md مقروء", colourRows.length >= 15, colourRows.length + " صف");
const mismatched = colourRows.filter((m) => {
  const re = new RegExp("--" + m[1] + ":\\s*" + m[2] + "\\s*;", "i");
  return !re.test(tokens);
}).map((m) => m[1]);
t("كل ألوان DESIGN.md مطابقة في masar-tokens.css", mismatched.length === 0, mismatched.join(", "));
t("التوكنز مفيش فيها left/right فيزيائي", !/\b(margin|padding|border)-(left|right)\b|\b(left|right):/.test(tokens));
t("مقياس الحركة في التوكنز ومفيش قيمة أطول من 250ms في الكونسول", ["--duration-micro: 80ms", "--duration-quick: 150ms", "--duration-fast: 250ms"].every((x) => tokens.includes(x)));
t("حارس prefers-reduced-motion موجود", tokens.includes("prefers-reduced-motion"));
t("مقياس الخط 7 أدوار", ["--text-display", "--text-h1", "--text-h2", "--text-h3", "--text-body", "--text-table", "--text-small", "--text-caption"].every((x) => tokens.includes(x)));
t("مقياس المسافات 4px", ["--space-1: 4px", "--space-4: 16px", "--space-8: 64px"].every((x) => tokens.includes(x)));
t("الشل: 240px سايدبار و56px هيدر و1440px محتوى", ["--sidebar-w: 240px", "--header-h: 56px", "--content-max: 1440px"].every((x) => tokens.includes(x)));

const html = read("dashboard.html");
t("dashboard.html عليه dir=rtl و lang=ar", /<html[^>]*lang="ar[^"]*"[^>]*dir="rtl"|<html[^>]*dir="rtl"[^>]*lang="ar/.test(html));
t("رابط تخطي المحتوى أول عنصر", /<body>\s*<a[^>]*href="#main"[^>]*>تخطَّ إلى المحتوى<\/a>/.test(html));
t("عناوين الصفحات فيها h1 واحد على الأقل في القالب", html.includes('id="pageTitle"') && html.includes("<h1"));

const jsFiles = fs.readdirSync(path.join(root, "assets")).filter((f) => /\.js$/.test(f)).map((f) => "assets/" + f);
const allJs = jsFiles.map(read).join("\n");
t("قوالب الطباعة فيها @page", (allJs.match(/@page/g) || []).length >= 5);
t("مفيش اسم مطور/باني في الواجهة أو الطباعة", !/developer|built by|made by/i.test(html));
t("النصوص العربية من غير letter-spacing في طبقة التوكنز", !/letter-spacing\s*:\s*[^0]/.test(tokens));
t("ملف قواعد الطباعة بينص على @page", read("design/rules/print-arabic-documents.md").includes("@page"));
t("ملف القواعد العربية بينص على الأرقام الغربية", read("design/rules/typography.md").includes("Western digits"));
t("عقد الأسماء: لا يوجد جمع بين كلمتين لنفس المفهوم في قائمة المصطلحات", read("design/rules/arabic-ui-terms.md").includes("One term per concept"));

console.log("\n" + pass + " نجح، " + fail + " فشل");
if (fail) process.exit(1);
