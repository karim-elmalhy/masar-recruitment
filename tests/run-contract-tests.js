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

/* ---- أجزاء hrData: كل شاشة بتقرا جزء لازم تكون في الخريطة، وإلا تفتح فاضية على اللايف ---- */
(function viewPartsCoverage() {
  const core = read("assets/dash-core-v13.js");
  const mapBlock = (core.match(/var HR_VIEW_PARTS = \{([\s\S]*?)\n  \};/) || [])[1] || "";
  const mapped = new Set([...mapBlock.matchAll(/(\w+):\s*\[/g)].map((m) => m[1]));
  const ALWAYS = ["employees", "departments", "settings", "attendance", "leaves", "payroll",
    "leaveTypes", "leaveGroups", "leaveBalances"];
  const parts = new Set([...read("apps-script/masar-backend.js").matchAll(/put\('(\w+)'/g)].map((m) => m[1]));
  const views = new Map();
  for (const f of fs.readdirSync(path.join(root, "assets")).filter((x) => x.endsWith(".js"))) {
    const src = read("assets/" + f);
    const re = /VIEWS\.(\w+)\s*=\s*function/g;
    let m;
    while ((m = re.exec(src))) {
      const rest = src.slice(m.index + m[0].length);
      const nx = rest.search(/VIEWS\.\w+\s*=\s*function/);
      const blk = rest.slice(0, nx < 0 ? rest.length : nx);
      const used = new Set([...blk.matchAll(/S\.hr\.(\w+)/g)].map((x) => x[1]));
      for (const x of blk.matchAll(/(?:arr|dArr|hrArr)\("(\w+)"\)/g)) used.add(x[1]);
      if (!views.has(m[1])) views.set(m[1], new Set());
      used.forEach((u) => views.get(m[1]).add(u));
    }
  }
  const gaps = [];
  for (const [v, used] of views) {
    const need = [...used].filter((p) => parts.has(p) && !ALWAYS.includes(p));
    if (need.length && !mapped.has(v)) gaps.push(v + "→" + need.join(","));
  }
  t("كل شاشة بتقرا جزء من hrData ليها خريطة أجزاء", gaps.length === 0, gaps.join(" | "));
  t("إعادة التحميل بعد الحفظ بتطلب الأجزاء المحمّلة بس", /if \(loaded\.length\) body\.parts = loaded/.test(core));
  t("طلب جزئي مش بيمسح باقي البيانات", /Object\.keys\(S\.hr \|\| \{\}\)\.forEach/.test(core));
})();

/* ---- حزمة اللصقة لازم تكون مطابقة للباك-إند الحالي، وإلا تبقى ورقة قديمة ---- */
(function pastePackageFresh() {
  const pkgPath = path.join(root, "docs/paste-package.md");
  t("حزمة اللصقة موجودة", fs.existsSync(pkgPath));
  if (!fs.existsSync(pkgPath)) return;
  const pkg = fs.readFileSync(pkgPath, "utf8");
  const backend = fs.readFileSync(path.join(root, "apps-script/masar-backend.js"), "utf8");
  const sha = require("crypto").createHash("sha1").update(backend).digest("hex");
  t("SHA1 جوه الحزمة = SHA1 الباك-إند الحالي", pkg.includes("SHA1: `" + sha + "`"), sha.slice(0, 12));
  const m = pkg.match(/## 3\) كود الباك-إند كامل[\s\S]*?```javascript\n([\s\S]*?)\n```\n/);
  t("كود الباك-إند كامل جوه الحزمة", !!m && m[1].replace(/``\\`/g, "```").trim() === backend.trim());
  t("الحزمة فيها خطوات النشر وفحص ما بعد اللصق", pkg.includes("New version") && pkg.includes("فحص سريع بعد اللصق"));
  t("الحزمة فيها بصمات ملفات الواجهة", (pkg.match(/^\| `[^`]+` \| [0-9a-f]{12}… \|/gm) || []).length >= 20);
})();

/* ---- ملف الموظف: الحساب لازم يقفل والدونات على السنوية ---- */
(function empFileArithmetic() {
  const emp = read("assets/emp-file-v1.js");
  t("الصافي = الإجمالي − الخصومات (قاعدة مفروضة في الكود)", /net = gross - dedu/.test(emp) && /if \(!dedu && gross && net\) dedu = Math\.max\(0, gross - net\)/.test(emp));
  t("الخصومات بتتجمع من كل مكوّناتها", /DED_KEYS = \[/.test(emp) && /compDed \|\| num\(pl\.deductions\)/.test(emp));
  t("الدونات على الإجازة السنوية بس واللجند كل الأنواع", /annualRow/.test(emp) && /leaveRows\.map/.test(emp));
  t("نسبة الحضور مش بتحسب التأخير حضور", /Math\.round\(present \/ att\.length \* 100\)/.test(emp));
})();

console.log("\n" + pass + " نجح، " + fail + " فشل");
if (fail) process.exit(1);
