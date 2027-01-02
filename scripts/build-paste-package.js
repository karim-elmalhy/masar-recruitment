#!/usr/bin/env node
/* ============================================================
   بيبني ملف واحد جاهز للنشر: docs/paste-package.md
   فيه: خطوات النشر + بصمة الباك-إند + بصمات ملفات الواجهة + كود الباك-إند كامل.
   التشغيل: node scripts/build-paste-package.js
   ============================================================ */
'use strict';
var fs = require('fs');
var path = require('path');
var crypto = require('crypto');
var ROOT = path.join(__dirname, '..');

function sha1(file) {
  return crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, file))).digest('hex');
}
function lines(file) {
  return fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n').length;
}

var BACKEND = 'apps-script/masar-backend.js';
var FRONT = ['dashboard.html', 'index.html', 'login.html', 'config.js']
  .concat(fs.readdirSync(path.join(ROOT, 'assets')).filter(function (f) { return /\.(js|css)$/.test(f); })
    .map(function (f) { return 'assets/' + f; }))
  .concat(fs.readdirSync(path.join(ROOT, 'assets/css')).filter(function (f) { return /\.css$/.test(f); })
    .map(function (f) { return 'assets/css/' + f; }));

var now = new Date();
var stamp = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2) +
  ' ' + ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2);
var backendSha = sha1(BACKEND);
var backendLines = lines(BACKEND);
var backendCode = fs.readFileSync(path.join(ROOT, BACKEND), 'utf8');

var frontRows = FRONT.map(function (f) {
  return '| `' + f + '` | ' + sha1(f).slice(0, 12) + '… | ' + lines(f) + ' |';
}).join('\n');

var out = [];
out.push('# حزمة اللصقة — ملف واحد');
out.push('');
out.push('آخر بناء: ' + stamp + ' · كل البصمات دي محسوبة من الملفات اللي في الريبو دلوقتي.');
out.push('');
out.push('الملف ده فيه كل حاجة: **الواجهة** (الملفات وبصماتها) + **الباك-إند** كامل جاهز للّصق + **SHA1** + **خطوات النشر**.');
out.push('');
out.push('---');
out.push('');
out.push('## 1) الباك-إند (إجباري — من غيره الشاشات الجديدة مش هتشتغل)');
out.push('');
out.push('- الملف: `' + BACKEND + '`');
out.push('- **SHA1: `' + backendSha + '`**');
out.push('- عدد الأسطر: **' + backendLines + '**');
out.push('');
out.push('### الخطوات (5 دقايق)');
out.push('');
out.push('1. افتح Apps Script بتاع المشروع → الملف اللي فيه الباك-إند (اسمه غالبًا `Code.gs`).');
out.push('2. امسح كل اللي جواه، وبعدين الصق الكود اللي تحت (من أول `/**` لآخر `}`) — **بدون** علامات ``` .');
out.push('3. اتأكد إن أول سطر بعد اللصق فيه `MASAR` أو `function doPost` (لو فيه ``` اتشال).');
out.push('4. `Deploy` → `Manage deployments` → القلم ✏️ على آخر نشر → `Version: New version` → `Deploy`.');
out.push('   (مهم: `New version` مش `Save` — من غيره الرابط القديم يفضل شغال بالكود القديم.)');
out.push('5. انسخ رابط الـ`/exec` اللي بيظهر، وتأكد إنه نفس الرابط اللي في `config.js` (`webAppUrl`).');
out.push('6. افتح `dashboard.html` → دخول → أول طلب لازم ينجح. لو ظهرت رسالة «الباك-إند محتاج تحديث» يبقى اللصق أو النشر مش مكتمل.');
out.push('');
out.push('### فحص سريع بعد اللصق (5 دقايق)');
out.push('');
out.push('1. الرواتب: مسير شهر فيه سلفة → الخصم مرة واحدة، وإعادة المسير ما بتضاعفش.');
out.push('2. سلفة بعد مسير شهرين → «المدفوع» زاد و«المتبقي» نقص.');
out.push('3. تسوية خروج لموظف عليه سلفة → المخصوم = المتبقي بس.');
out.push('4. ملف موظف عنده تدريب → التكلفة والساعات بيّنة.');
out.push('5. ملف الموظف بيفتح وفيه: المستندات + الأرصدة + الحضور + الرواتب (مش فاضي).');
out.push('6. جدول الموظفين: الفوتر بيقول «صفحة 1 من N · عدد الموظفين» — وده معناه الترقيم من السيرفر شغال.');
out.push('7. **فحص الأمان:** افتح رابط `/exec` في تاب متخفّي من غير تسجيل دخول → لازم يرفض، ومفيش بيانات.');
out.push('');
out.push('---');
out.push('');
out.push('## 2) الواجهة');
out.push('');
out.push('الواجهة بتتنشر لوحدها على GitHub Pages مع أي push على `main`. ملفات النشر والبصمات:');
out.push('');
out.push('| الملف | SHA1 (أول 12) | أسطر |');
out.push('|---|---|---|');
out.push(frontRows);
out.push('');
out.push('للتأكد إن اللايف مطابق للملفات المحلية:');
out.push('');
out.push('```bash');
out.push('curl -s https://karim-elmalhy.github.io/masar-recruitment/dashboard.html | shasum');
out.push('shasum dashboard.html');
out.push('```');
out.push('');
out.push('الرقمين لازم يتطابقوا. لو مختلفين، Pages لسه بيبني — استنى دقيقة وجرّب تاني.');
out.push('');
out.push('---');
out.push('');
out.push('## 3) كود الباك-إند كامل (الصقه كله في Apps Script)');
out.push('');
out.push('```javascript');
out.push(backendCode.replace(/```/g, '``\\`'));
out.push('```');
out.push('');
out.push('---');
out.push('');
out.push('## 4) لو حصلت مشكلة');
out.push('');
out.push('- **«الباك-إند محتاج تحديث»**: اللصق أو `New version` مش اتعمل. أعد خطوات 1-4.');
out.push('- **الشاشة فاضية**: نفس السبب — النسخة القديمة مش فيها الإجراء اللي الشاشة بتطلبه.');
out.push('- **«تعذّر تحميل البيانات»**: افتح رابط `/exec` في المتصفح؛ لو طلع خطأ صلاحيات، راجع إن النشر `Execute as: Me` و`Who has access: Anyone`.');
out.push('- **الترقيم مش شغال**: طبيعي لو الباك-إند قديم — الجدول بيرجع للتقسيم المحلي لوحده من غير ما يقف.');
out.push('');
out.push('---');
out.push('');
out.push('_الملف ده بيتولد آلياً: `node scripts/build-paste-package.js` — أي تعديل يدوي بيتمسح في البناء اللي بعده._');
out.push('');

var target = path.join(ROOT, 'docs/paste-package.md');
fs.writeFileSync(target, out.join('\n'), 'utf8');
console.log('كتبت docs/paste-package.md · ' + (fs.statSync(target).size / 1024).toFixed(0) + ' كيلوبايت · باك-إند SHA1 ' + backendSha + ' · ' + backendLines + ' سطر');
