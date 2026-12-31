#!/usr/bin/env node
/* كل عنصر في القائمة لازم يكون له VIEWS.<id> — لو ناقص، الراوتر بيسقط على
   نظرة عامة من غير أي رسالة، والعيب مش بيبان في لقطة شاشة. الاختبار ده بيمنعه. */
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "assets");
const files = fs.readdirSync(dir).filter(f => f.endsWith(".js"));
let pass = 0, fail = 0;
const ok = (n, d) => { pass++; console.log("PASS | " + n + (d ? " | " + d : "")); };
const no = (n, d) => { fail++; console.log("FAIL | " + n + (d ? " | " + d : "")); };

const core = fs.readFileSync(path.join(dir, "dash-core-v13.js"), "utf8");
const navItems = [];
const blockRe = /items:\s*\[([\s\S]*?)\]\s*\}/g;
const itemRe = /\["([a-zA-Z0-9_]+)"\s*,\s*"([^"]+)"/g;
let bm;
while ((bm = blockRe.exec(core))) {
  let im; itemRe.lastIndex = 0;
  while ((im = itemRe.exec(bm[1]))) navItems.push({ id: im[1], label: im[2] });
}
const uniq = [...new Map(navItems.map(x => [x.id, x])).values()];

const defined = new Set();
files.forEach(f => {
  const s = fs.readFileSync(path.join(dir, f), "utf8");
  let r;
  const r1 = /VIEWS\.([a-zA-Z0-9_]+)\s*=/g; while ((r = r1.exec(s))) defined.add(r[1]);
  const r2 = /VIEWS\[\s*["']([a-zA-Z0-9_]+)["']\s*\]\s*=/g; while ((r = r2.exec(s))) defined.add(r[1]);
});

uniq.length > 20 ? ok("عناصر القائمة اتقرأت", uniq.length + " عنصر") : no("عناصر القائمة اتقرأت", uniq.length + " بس");
ok("فيه fallback معلن", /VIEWS\[S\.view\]\s*\|\|\s*VIEWS\.hr_overview/.test(core) ? "نظرة عامة" : "مفيش");

const missing = uniq.filter(x => !defined.has(x.id));
missing.length === 0
  ? ok("كل عنصر قائمة له VIEWS خاص", uniq.length + "/" + uniq.length)
  : no("عناصر بلا VIEWS (بتسقط على نظرة عامة)", missing.map(x => x.id + " (" + x.label + ")").join(", "));

const orphans = [...defined].filter(id => !uniq.some(x => x.id === id));
orphans.length ? ok("شاشات مش في القائمة (مش عيب)", orphans.length + ": " + orphans.slice(0, 6).join(", ")) : ok("مفيش شاشات يتيمة", "0");

console.log("\n" + pass + " نجح، " + fail + " فشل");
process.exit(fail ? 1 : 0);
