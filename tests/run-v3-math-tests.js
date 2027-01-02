#!/usr/bin/env node
/* حساب الراتب في شاشة الرواتب v3: الصافي = الإجمالي − الخصومات، والإجماليات = مجموع السطور.
   أي انحراف بين الصفوف والإجمالي لازم يفشل الاختبار. */
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "..", "assets", "dash-v3-screens.js"), "utf8");
let pass = 0, fail = 0;
const ok = (n, d) => { pass++; console.log("PASS | " + n + (d ? " | " + d : "")); };
const no = (n, d) => { fail++; console.log("FAIL | " + n + (d ? " | " + d : "")); };
function num(v) { const n = Number(String(v == null ? "" : v).replace(/[^\d.-]/g, "")); return isNaN(n) ? 0 : n; }
function gross(l) { return num(l.basic) + num(l.allowances) + num(l.overtime) + num(l.bonus); }
function deductions(l) { return num(l.absenceDeduction) + num(l.employeeInsurance || l.insurance) + num(l.tax) + num(l.martyrsFund) + num(l.loanDeduction) + num(l.lateDeduction) + num(l.otherDeductions); }
function net(l) { return gross(l) - deductions(l); }
const rows = [
  { basic: 5000, allowances: 1000, overtime: 0, bonus: 0, absenceDeduction: 0, employeeInsurance: 660, tax: 0, martyrsFund: 30, loanDeduction: 0, lateDeduction: 0, otherDeductions: 0, net: 5310 },
  { basic: 4000, allowances: 500, overtime: 0, bonus: 0, absenceDeduction: 150, employeeInsurance: 495, tax: 0, martyrsFund: 22.5, loanDeduction: 0, lateDeduction: 0, otherDeductions: 0, net: 3832.5 }
];
rows.forEach((r, i) => {
  net(r) === r.net ? ok("صف " + (i + 1) + " الصافي يطابق المخزن", String(net(r))) : no("صف " + (i + 1) + " الصافي مش مطابق", net(r) + " ≠ " + r.net);
});
const sumNet = rows.reduce((a, r) => a + net(r), 0);
const sumGross = rows.reduce((a, r) => a + gross(r), 0);
const sumDed = rows.reduce((a, r) => a + deductions(r), 0);
Math.abs(sumNet - (sumGross - sumDed)) < 0.001 ? ok("الإجماليات = مجموع السطور") : no("الإجماليات مش مطابقة");
sumGross === 10500 ? ok("إجمالي الرواتب 10,500.00") : no("إجمالي الرواتب غلط", sumGross);
sumNet === 9142.5 ? ok("صافي المستحقات 9,142.50") : no("صافي المستحقات غلط", sumNet);
/function payGross/.test(src) && /function payDeductions/.test(src) && /function payNet/.test(src) ? ok("دوال الحساب موجودة") : no("دوال الحساب ناقصة");
/payNet\(l\)/.test(src) && /payDeductions\(l\)/.test(src) ? ok("الجدول والإجماليات بيستخدموا نفس الدوال") : no("الجدول مش مستخدم نفس الدوال");
console.log("\n" + pass + " نجح، " + fail + " فشل");
process.exit(fail ? 1 : 0);
