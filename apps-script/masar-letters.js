/* ===== مسار — الخطابات والمستندات: القوالب، الترقيم التسلسلي، تنبيهات الانتهاء ===== */

var LETTER_TEMPLATE_DEFAULTS = [
  { code: 'salary_cert', name: 'تعريف بالراتب', audience: 'external', language: 'ar',
    subject: 'خطاب تعريف بالراتب',
    body: 'إلى من يهمه الأمر،\n\nنشهد بأن السيد/السيدة {{name}}، الحاصل/ة على الرقم القومي {{nationalId}}، يعمل/تعمل لدينا بوظيفة {{jobTitle}} بإدارة {{department}} منذ {{hireDate}}.\n\nويتقاضى/تتقاضى راتبًا أساسيًا شهريًا قدره {{basicSalary}} جنيهًا مصريًا، مضافًا إليه البدلات المقررة.\n\nأُعطي هذا الخطاب بناءً على طلبه/طلبها دون أدنى مسؤولية على الشركة تجاه أي جهة أخرى.\n\nالرقم: {{serial}}\nالتاريخ: {{today}}',
    note: 'يُصدَر للبنوك والسفارات.' },
  { code: 'experience', name: 'شهادة خبرة', audience: 'external', language: 'ar',
    subject: 'شهادة خبرة',
    body: 'إلى من يهمه الأمر،\n\nتشهد الشركة بأن السيد/السيدة {{name}} قد عمل/تعمل لدينا بوظيفة {{jobTitle}} بإدارة {{department}} في الفترة من {{hireDate}} وحتى تاريخه.\n\nوقد أظهر/ت خلال فترة عمله/عملها كفاءة والتزامًا في أداء المهام الموكلة إليه/إليها.\n\nوقد أُعطيت له/لها هذه الشهادة بناءً على طلبه/طلبها دون التزام على الشركة تجاه أي جهة.\n\nالرقم: {{serial}}\nالتاريخ: {{today}}',
    note: 'بتتسلم للموظف عند تركه الشركة أو لأي جهة تطلبها.' },
  { code: 'bank_transfer', name: 'خطاب تحويل بنكي', audience: 'external', language: 'ar',
    subject: 'خطاب تحويل راتب',
    body: 'السادة/ بنك {{bankName}}،\n\nنرجو التكرم بتحويل راتب السيد/السيدة {{name}}، صاحب/ة الحساب رقم {{bankAccount}}، إلى الحساب المذكور اعتبارًا من {{today}}.\n\nالراتب الأساسي: {{basicSalary}} جنيهًا مصريًا.\n\nالرقم: {{serial}}\nالتاريخ: {{today}}',
    note: 'بيتسلّم للبنك مع صورة البطاقة.' },
  { code: 'termination', name: 'خطاب إنهاء خدمة', audience: 'employee', language: 'ar',
    subject: 'إخطار بانتهاء العلاقة التعاقدية',
    body: 'السيد/السيدة {{name}}،\n\nنُحيطكم علمًا بأن العلاقة التعاقدية بينكم وبين الشركة ستنتهي بتاريخ {{contractEnd}}، وفقًا لبنود عقد العمل المبرم بين الطرفين.\n\nيرجى التنسيق مع إدارة الموارد البشرية لتسليم العُهدة وإنهاء الإجراءات واستلام المستحقات.\n\nالرقم: {{serial}}\nالتاريخ: {{today}}',
    note: 'يُسلّم بإيصال استلام.' },
  { code: 'warning', name: 'إنذار كتابي', audience: 'employee', language: 'ar',
    subject: 'إنذار',
    body: 'السيد/السيدة {{name}}،\n\nبالإشارة إلى ما صدر منكم بشأن {{reason}}، وبناءً على لائحة العمل الداخلية، نوجه إليكم هذا الإنذار الكتابي بمقتضى المادة {{article}}.\n\nوننبهكم إلى ضرورة الالتزام بتعليمات العمل، وإلا اتخذنا الإجراءات التأديبية الأشد.\n\nالرقم: {{serial}}\nالتاريخ: {{today}}',
    note: 'محتاج تأكيد محاسب/محامي على صياغة المادة القانونية.' }
];

function letterTemplateRows_() {
  return cacheGet_('letterTemplates', function () {
    var rows = readAll_('LetterTemplates');
    if (!rows.length) {
      var now = new Date().toISOString();
      LETTER_TEMPLATE_DEFAULTS.forEach(function (t, i) {
        appendRow_('LetterTemplates', merge_(t, { id: 'LT-' + t.code, active: 'true', sortOrder: i + 1, createdAt: now }));
      });
      rows = readAll_('LetterTemplates');
    }
    return rows;
  });
}
function saveLetterTemplate_(t) {
  if (!t.name || !t.body) throw new Error('اسم القالب ونصه مطلوبين');
  var rec = merge_({}, t);
  rec.code = String(rec.code || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '') || ('tpl_' + uid_().slice(0, 6));
  if (rec.id) {
    var cur = findRow_('LetterTemplates', rec.id);
    if (!cur) throw new Error('القالب غير موجود');
    rec = merge_(cur, t); rec.code = String(rec.code);
    updateRow_('LetterTemplates', rec);
  } else {
    rec.id = uid_(); rec.createdAt = new Date().toISOString();
    appendRow_('LetterTemplates', rec);
  }
  cacheClear_();
  return rec;
}

/* الترقيم: LET-2026-0001 لكل سنة على حدة */
function nextLetterSerial_(year) {
  var prefix = 'LET-' + year + '-';
  var max = 0;
  readAll_('Letters').forEach(function (l) {
    var s = String(l.serial || '');
    if (s.indexOf(prefix) !== 0) return;
    var n = Number(s.slice(prefix.length));
    if (n > max) max = n;
  });
  return prefix + String(max + 1).padStart(4, '0');
}

function fillTemplate_(body, vars) {
  /* المتغير المعروف بيتحط حتى لو فاضي (بيطلع فراغ مش {{...}})،
     والمتغير الغلط بيفضل ظاهر عشان يبان إن القالب فيه خطأ. */
  return String(body || '').replace(/\{\{([a-zA-Z]+)\}\}/g, function (m, key) {
    if (vars[key] === undefined || vars[key] === null) return m;
    return String(vars[key]);
  });
}

function letterVars_(emp, extra) {
  var dept = readAll_('Departments').filter(function (d) { return String(d.id) === String(emp.department); })[0];
  var today = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd');
  var vars = {
    name: emp.name || '', jobTitle: emp.jobTitle || '', department: dept ? dept.name : '',
    nationalId: emp.nationalId || '', insuranceNo: emp.insuranceNo || '',
    basicSalary: String(numOr0_(emp.basicSalary)), allowances: String(numOr0_(emp.allowances)),
    hireDate: String(emp.hireDate || '').slice(0, 10), contractType: emp.contractType || '',
    contractEnd: String(emp.contractEnd || '').slice(0, 10), today: today,
    companyName: 'الشركة', serial: ''
  };
  Object.keys(extra || {}).forEach(function (k) { vars[k] = extra[k]; });
  return vars;
}

/* إصدار خطاب: بياخد القالب + الموظف، بيملا المتغيرات، بيدي رقم تسلسلي، ويسجله */
function issueLetter_(input) {
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(input.employeeId); })[0];
  if (!emp) throw new Error('الموظف غير موجود');
  var tpl = input.templateId
    ? readAll_('LetterTemplates').filter(function (t) { return String(t.id) === String(input.templateId); })[0]
    : null;
  var body = input.body || (tpl ? tpl.body : '');
  if (!body) throw new Error('نص الخطاب مطلوب');
  var year = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy');
  var serial = nextLetterSerial_(year);
  var vars = letterVars_(emp, merge_({ serial: serial }, input.vars || {}));
  var rec = {
    id: uid_(), serial: serial, employeeId: emp.id, employeeName: emp.name,
    templateId: tpl ? tpl.id : '', templateCode: tpl ? tpl.code : (input.templateCode || 'custom'),
    subject: input.subject || (tpl ? tpl.subject : 'خطاب'),
    body: fillTemplate_(body, vars),
    issuedAt: Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd'),
    issuedBy: input.issuedBy || 'HR',
    status: input.status || 'issued',
    note: input.note || '',
    createdAt: new Date().toISOString()
  };
  appendRow_('Letters', rec);
  cacheClear_();
  return rec;
}

function lettersData_(year) {
  var y = String(year || Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy'));
  var rows = readAll_('Letters');
  return {
    ok: true, year: y,
    templates: letterTemplateRows_(),
    letters: rows,
    nextSerial: nextLetterSerial_(y),
    counts: {
      total: rows.length,
      thisYear: rows.filter(function (l) { return String(l.serial || '').indexOf('LET-' + y + '-') === 0; }).length
    }
  };
}

/* ---------- تنبيهات الانتهاء: مستندات + عقود + فترة اختبار ---------- */
function expiryAlerts_(days) {
  var windowDays = numOr0_(days) || 60;
  var todayStr = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd');
  var limit = addDays_(todayStr, windowDays);
  var docs = readAll_('Documents').filter(function (d) {
    var exp = String(d.expiresAt || '').slice(0, 10);
    return exp && exp >= todayStr && exp <= limit;
  }).map(function (d) {
    var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(d.employeeId); })[0];
    return { kind: 'document', id: d.id, employeeId: d.employeeId, employeeName: emp ? emp.name : '',
      title: (d.title || d.type || 'مستند'), dueDate: String(d.expiresAt).slice(0, 10),
      daysLeft: Math.round((new Date(String(d.expiresAt).slice(0, 10)) - new Date(todayStr)) / 86400000) };
  });
  var contracts = readAll_('Employees').filter(function (e) {
    var end = String(e.contractEnd || '').slice(0, 10);
    return String(e.status) === 'active' && end && end >= todayStr && end <= limit;
  }).map(function (e) {
    return { kind: 'contract', id: e.id, employeeId: e.id, employeeName: e.name,
      title: 'عقد ' + (e.contractType || 'عمل'), dueDate: String(e.contractEnd).slice(0, 10),
      daysLeft: Math.round((new Date(String(e.contractEnd).slice(0, 10)) - new Date(todayStr)) / 86400000) };
  });
  var expired = readAll_('Documents').filter(function (d) {
    var exp = String(d.expiresAt || '').slice(0, 10);
    return exp && exp < todayStr;
  }).map(function (d) {
    var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(d.employeeId); })[0];
    return { kind: 'document', id: d.id, employeeId: d.employeeId, employeeName: emp ? emp.name : '',
      title: (d.title || d.type || 'مستند'), dueDate: String(d.expiresAt).slice(0, 10),
      daysLeft: Math.round((new Date(String(d.expiresAt).slice(0, 10)) - new Date(todayStr)) / 86400000) };
  });
  var all = expired.concat(docs).concat(contracts);
  all.sort(function (a, b) { return String(a.dueDate).localeCompare(String(b.dueDate)); });
  return { ok: true, days: windowDays, today: todayStr, expiredCount: expired.length, alerts: all };
}

/* الخطابات في بوابة الموظف */
function myLetters_(token) {
  var ctx = requireUser_(token);
  if (!ctx.user.employeeId) return { ok: false, error: 'الحساب مش مربوط بملف موظف' };
  var rows = readAll_('Letters').filter(function (l) { return String(l.employeeId) === String(ctx.user.employeeId); });
  return { ok: true, letters: rows };
}
