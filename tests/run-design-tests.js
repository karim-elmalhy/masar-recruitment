/* اختبارات نظام التصميم — node tests/run-design-tests.js */
'use strict';
var fs = require('fs'), path = require('path');
var pass = 0, fail = 0;
function ok(label, cond, extra) {
  if (cond) { pass++; console.log('  PASS  ' + label); }
  else { fail++; console.log('  FAIL  ' + label + (extra ? ' → ' + extra : '')); }
}

var ROOT = path.join(__dirname, '..');
var FLOOR = 12;
var EXEMPT = ['assets/ds-c-nav-v1.css']; /* سهم القائمة رمز مش نص */

function walk(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (d) {
    if (d.name === 'node_modules' || d.name === '.git') return;
    var p = path.join(dir, d.name);
    if (d.isDirectory()) walk(p, out);
    else if (/\.(css|js|html)$/.test(d.name)) out.push(p);
  });
  return out;
}

console.log('[أرضية حجم الخط العربي]');
var tokens = fs.readFileSync(path.join(ROOT, 'assets/ds-c-v1.css'), 'utf8');
ok('التوكن --fs-min موجود و12px', /--fs-min:\s*12px/.test(tokens));
ok('--fs-10 بيشاور على الأرضية', /--fs-10:\s*var\(--fs-min\)/.test(tokens));
ok('--fs-11 بيشاور على الأرضية', /--fs-11:\s*var\(--fs-min\)/.test(tokens));
ok('--fs-12 بيشاور على الأرضية', /--fs-12:\s*var\(--fs-min\)/.test(tokens));

var files = walk(ROOT, []).filter(function (f) {
  var rel = path.relative(ROOT, f).split(path.sep).join('/');
  return EXEMPT.indexOf(rel) === -1;
});
var pat = /font-size:\s*([0-9]+(?:\.[0-9]+)?)px/g;
var bad = [];
files.forEach(function (f) {
  var src = fs.readFileSync(f, 'utf8'), m;
  while ((m = pat.exec(src))) {
    if (parseFloat(m[1]) < FLOOR) {
      var line = src.slice(0, m.index).split('\n').length;
      bad.push(path.relative(ROOT, f) + ':' + line + ' → ' + m[0]);
    }
  }
});
ok('مفيش font-size أصغر من ' + FLOOR + 'px في أي ملف', bad.length === 0, bad.slice(0, 6).join(' | '));

var doc = fs.readFileSync(path.join(ROOT, 'DESIGN.md'), 'utf8');
ok('القاعدة مكتوبة في DESIGN.md', /--fs-min/.test(doc) && /12px/.test(doc));

console.log('\n' + pass + ' نجح، ' + fail + ' فشل');
process.exit(fail ? 1 : 0);
