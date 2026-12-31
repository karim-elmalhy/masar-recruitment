/* اختبارات كتابة المبالغ بالحروف — node tests/run-forms-tests.js */
'use strict';
var A = require('../assets/arabic-amount.js');
var pass = 0, fail = 0;
function ok(label, got, want) {
  if (got === want) { pass++; console.log('  PASS  ' + label + ' → ' + got); }
  else { fail++; console.log('  FAIL  ' + label + ' → got «' + got + '» want «' + want + '»'); }
}
console.log('[كتابة المبالغ بالحروف]');
ok('1', A.amount(1), 'جنيه واحد');
ok('2', A.amount(2), 'جنيهان');
ok('3', A.amount(3), 'ثلاثة جنيهات');
ok('11', A.amount(11), 'أحد عشر جنيهًا');
ok('100', A.amount(100), 'مائة جنيه');
ok('500', A.amount(500), 'خمسمائة جنيه');
ok('1000', A.amount(1000), 'ألف جنيه');
ok('2500', A.amount(2500), 'ألفان وخمسمائة جنيه');
ok('17000', A.amount(17000), 'سبعة عشر ألف جنيه');
ok('17500', A.amount(17500), 'سبعة عشر ألفًا وخمسمائة جنيه');
ok('250000', A.amount(250000), 'مائتان وخمسون ألف جنيه');
ok('1000000', A.amount(1000000), 'مليون جنيه');
ok('1250000', A.amount(1250000), 'مليون ومائتان وخمسون ألف جنيه');
ok('صفر', A.amount(0), 'صفر جنيه');
ok('اسم عملة تاني', A.amount(3, { one: 'دولار واحد', two: 'دولاران', few: 'دولارات', many: 'دولارًا', single: 'دولار' }), 'ثلاثة دولارات');
console.log('\n' + pass + ' نجح، ' + fail + ' فشل');
process.exit(fail ? 1 : 0);
