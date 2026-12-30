/* ===== مسار — سياسات الإجازات: الأنواع، الأرصدة، العطلات، مسار الاعتماد، الإعدادات القانونية =====
   ملف من مجموعة ملفات الباك-إند. كل الملفات بتتحط في نفس مشروع
   Apps Script وبتشارك نفس النطاق العام، فترتيب اللصق مش مهم. */

function saveLeave_(leave, decision, level) {
  var rec = merge_({}, leave);
  if (rec.id) {
    var current = findRow_('Leaves', rec.id);
    if (!current) throw new Error('طلب الإجازة غير موجود');
    rec = merge_(current, leave);
    rec.history = parseHistory_(current.history);
    if (decision) {
      if (['approved', 'rejected'].indexOf(decision) < 0) throw new Error('قرار غير صحيح');
      var chain = chainOf_(rec);
      var idx = stepIndexOf_(rec);
      if (idx >= chain.length) throw new Error('الطلب مقفول خلاص');
      var step = chain[idx];
      var now = new Date().toISOString();
      var actor = leave.decidedBy || stepLabel_(step);
      if (decision === 'rejected') {
        rec.status = 'rejected';
        rec.rejectedAt = now;
        rec.rejectedBy = actor;
        rec.rejectedStep = step;
        if (step === 'manager') { rec.managerStatus = 'rejected'; rec.managerBy = actor; rec.managerAt = now; }
        else { rec.hrStatus = 'rejected'; rec.hrBy = actor; rec.hrAt = now; }
        rec.decidedAt = now;
        rec.decidedBy = actor;
        rec.currentStep = '';
      } else {
        if (step === 'manager') { rec.managerStatus = 'approved'; rec.managerBy = actor; rec.managerAt = now; }
        else { rec.hrStatus = 'approved'; rec.hrBy = actor; rec.hrAt = now; }
        rec.stepIndex = idx + 1;
        rec.status = rec.stepIndex >= chain.length ? 'approved' : 'pending';
        rec.currentStep = rec.status === 'pending' ? (chain[rec.stepIndex] || '') : '';
        if (rec.status === 'approved') { rec.decidedAt = now; rec.decidedBy = actor; }
      }
      rec.steps = chain.join('|');
      rec.history.push({ level: step, status: decision, by: actor, at: now, step: idx + 1 });
      updateRow_('Leaves', rec);
      cacheClear_();
      return rec;
    }
    updateRow_('Leaves', rec);
    return rec;
  }
  if (!rec.employeeId) throw new Error('الموظف مطلوب');
  if (!rec.fromDate || !rec.toDate) throw new Error('تاريخ البداية والنهاية مطلوبين');
  var type = leaveTypeOf_(rec.type || 'annual');
  if (!type) throw new Error('نوع إجازة غير معروف');
  if (String(type.active) === 'false') throw new Error('نوع الإجازة ده موقوف');
  /* أيام الإجازة = أيام العمل الفعلية بعد استبعاد الراحة الأسبوعية والعطلات الرسمية */
  var calc = workingDays_(rec.fromDate, rec.toDate);
  if (calc.days <= 0) throw new Error('المدة كلها عطلات أو راحة أسبوعية — مفيش يوم عمل يتحسب');
  rec.workDays = calc.days;
  rec.calendarDays = calc.calendar;
  rec.days = calc.days;
  rec.type = type.code;
  /* حد المرات في الخدمة (وضع / حج) */
  var maxTimes = numOr0_(type.maxTimes);
  if (maxTimes) {
    var prevSame = readAll_('Leaves').filter(function (l) {
      return String(l.employeeId) === String(rec.employeeId) && String(l.type) === String(type.code) && l.status === 'approved';
    }).length;
    if (prevSame >= maxTimes) throw new Error('النوع ده اتاخد ' + prevSame + ' مرة، والحد الأقصى ' + maxTimes);
  }
  /* الرصيد: بنمنع الطلب اللي مش متغطي، إلا لو الإعداد بيسمح برصيد سالب */
  var bal = balanceFor_(rec.employeeId, String(rec.fromDate).slice(0, 4), type.code);
  if (bal && String(type.paid) === 'true' && type.code !== 'sick') {
    var allowNeg = String(settingVal_('leave.allowNegative', 'false')) === 'true';
    if (bal.available < calc.days && !allowNeg) {
      throw new Error('الرصيد مش كافي: المتاح ' + bal.available + ' يوم (المستحق ' + bal.entitled +
        (bal.carried ? ' + مرحّل ' + bal.carried : '') + (bal.adjusted ? ' + تسوية ' + bal.adjusted : '') +
        ') والمطلوب ' + calc.days);
    }
  }
  /* مسار الاعتماد بيتحدد من جدول ApprovalSteps حسب النوع وعدد الأيام */
  var chain = approvalChain_('leave', type.code, calc.days);
  rec.steps = chain.steps.join('|');
  rec.stepIndex = 0;
  rec.currentStep = chain.steps[0];
  rec.slaHours = chain.slaHours;
  rec.slaDue = new Date(Date.now() + chain.slaHours * 3600000).toISOString();
  rec.approvalRule = chain.rule || '';
  rec.status = 'pending';
  rec.managerStatus = 'pending';
  rec.hrStatus = 'pending';
  rec.history = [{ level: 'request', status: 'pending', by: 'الموظف', at: new Date().toISOString() }];
  rec.id = uid_();
  rec.createdAt = new Date().toISOString();
  appendRow_('Leaves', rec);
  cacheClear_();
  return rec;
}

function parseHistory_(v) {
  if (!v) return [];
  if (typeof v === 'object') return v;
  try { var a = JSON.parse(String(v)); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}

/* الحالة النهائية: أي رفض بيقفل الطلب، والموافقة محتاجة المستويين */

function leaveOverall_(rec) {
  if (rec.managerStatus === 'rejected' || rec.hrStatus === 'rejected') return 'rejected';
  if (rec.managerStatus === 'approved' && rec.hrStatus === 'approved') return 'approved';
  return 'pending';
}

/* ---------- الأهداف SMART ---------- */

function decideLeave_(token, id, decision, level) {
  var ctx = requireUser_(token, ['manager', 'hr_admin']);
  var leave = readAll_('Leaves').filter(function (l) { return String(l.id) === String(id); })[0];
  if (!leave) return { ok: false, error: 'طلب الإجازة غير موجود' };
  if (leave.status === 'approved' || leave.status === 'rejected') return { ok: false, error: 'الطلب مقفول خلاص' };
  var chain = chainOf_(leave);
  var idx = stepIndexOf_(leave);
  if (idx >= chain.length) return { ok: false, error: 'الطلب مقفول خلاص' };
  var step = chain[idx];
  var actor = ctx.user.name || stepLabel_(step);
  if (ctx.role !== 'hr_admin') {
    var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(leave.employeeId); })[0];
    var mine = emp && (String(emp.managerId) === String(ctx.user.employeeId) ||
      (ctx.user.scope && String(emp.department) === String(ctx.user.scope)));
    if (!mine) return { ok: false, error: 'الطلب مش ضمن فريقك' };
    if (step !== 'manager') return { ok: false, error: 'الدور ده مش دورك — الطلب عند HR' };
  }
  /* HR يقدر يعتمد مكان المدير؛ بنسجّل إنه اتخطى عشان المسار يفضل مقروء */
  if (ctx.role === 'hr_admin' && step === 'manager' && decision === 'approved') {
    saveLeave_({ id: id, decidedBy: 'تخطّى المدير (' + actor + ')' }, 'approved', 'manager');
    var next = readAll_('Leaves').filter(function (l) { return String(l.id) === String(id); })[0];
    if (next && stepIndexOf_(next) < chainOf_(next).length) {
      return { ok: true, leave: saveLeave_({ id: id, decidedBy: actor }, decision, 'hr') };
    }
    return { ok: true, leave: next };
  }
  return { ok: true, leave: saveLeave_({ id: id, decidedBy: actor }, decision, step) };
}

/* =====================================================================
   كتالوج الخدمات والحالات — أي خدمة = صف في الكتالوج + حالة بخط زمني
   ===================================================================== */

var LEAVE_TYPE_DEFAULTS = [
  { code: 'annual', name: 'سنوية', paid: 'true', daysPerYear: 21, carryoverMax: 14, requiresDoc: 'false',
    minServiceMonths: 0, noticeDays: 0, maxTimes: 0, oncePerService: 'false', active: 'true', sortOrder: 1,
    note: '21 يومًا سنويًا (م.47). تبقى 30 يومًا لو الخدمة فوق 10 سنين أو السن فوق 50. محتاج تأكيد محاسب.' },
  { code: 'casual', name: 'عارضة', paid: 'true', daysPerYear: 7, carryoverMax: 0, requiresDoc: 'false',
    minServiceMonths: 0, noticeDays: 0, maxTimes: 0, oncePerService: 'false', active: 'true', sortOrder: 2,
    note: '7 أيام عارضة في السنة (م.51)، متجمّعش ولا بترحّل. محتاج تأكيد محاسب.' },
  { code: 'sick', name: 'مرضية', paid: 'true', daysPerYear: 90, carryoverMax: 0, requiresDoc: 'true',
    minServiceMonths: 3, noticeDays: 0, maxTimes: 0, oncePerService: 'false', active: 'true', sortOrder: 3,
    note: '90 يومًا بأجر كامل ثم 90 يومًا بـ85% (م.56-57). الجزء بـ85% بيتحسب في الرواتب. محتاج تأكيد محاسب.' },
  { code: 'maternity', name: 'وضع', paid: 'true', daysPerYear: 120, carryoverMax: 0, requiresDoc: 'true',
    minServiceMonths: 0, noticeDays: 0, maxTimes: 3, oncePerService: 'false', active: 'true', sortOrder: 4,
    note: '120 يومًا، 3 مرات في الخدمة (م.71). محتاج تأكيد محاسب.' },
  { code: 'paternity', name: 'أبوة', paid: 'true', daysPerYear: 1, carryoverMax: 0, requiresDoc: 'false',
    minServiceMonths: 0, noticeDays: 0, maxTimes: 0, oncePerService: 'false', active: 'true', sortOrder: 5,
    note: 'يوم واحد. محتاج تأكيد محاسب.' },
  { code: 'hajj', name: 'حج', paid: 'true', daysPerYear: 30, carryoverMax: 0, requiresDoc: 'true',
    minServiceMonths: 60, noticeDays: 30, maxTimes: 0, oncePerService: 'true', active: 'true', sortOrder: 6,
    note: 'شهر مرة واحدة في الخدمة (م.74). محتاج تأكيد محاسب.' },
  { code: 'exam', name: 'امتحانات', paid: 'true', daysPerYear: 10, carryoverMax: 0, requiresDoc: 'true',
    minServiceMonths: 12, noticeDays: 7, maxTimes: 0, oncePerService: 'false', active: 'true', sortOrder: 7,
    note: 'أيام امتحان للعاملين الدارسين. محتاج تأكيد محاسب.' },
  { code: 'unpaid', name: 'بدون راتب', paid: 'false', daysPerYear: 0, carryoverMax: 0, requiresDoc: 'false',
    minServiceMonths: 0, noticeDays: 7, maxTimes: 0, oncePerService: 'false', active: 'true', sortOrder: 8,
    note: 'بموافقة صاحب العمل، مش حق تلقائي — بيخصم من الراتب. محتاج تأكيد محاسب.' }
];

var APPROVAL_DEFAULTS = [
  { id: 'AP-leave-short', scope: 'leave', key: 'annual', minDays: 0, maxDays: 3, steps: 'manager', slaHours: 24, active: 'true',
    note: 'سنوية لحد 3 أيام: المدير المباشر بس.' },
  { id: 'AP-leave-long', scope: 'leave', key: 'annual', minDays: 4, maxDays: 0, steps: 'manager|hr', slaHours: 48, active: 'true',
    note: 'سنوية أكتر من 3 أيام: المدير المباشر ثم HR.' },
  { id: 'AP-leave-casual', scope: 'leave', key: 'casual', minDays: 0, maxDays: 0, steps: 'manager', slaHours: 24, active: 'true',
    note: 'عارضة: المدير المباشر بس.' },
  { id: 'AP-leave-sick', scope: 'leave', key: 'sick', minDays: 0, maxDays: 0, steps: 'manager|hr', slaHours: 24, active: 'true',
    note: 'مرضية: المدير ثم HR (شهادة طبية مطلوبة).' },
  { id: 'AP-leave-default', scope: 'leave', key: '', minDays: 0, maxDays: 0, steps: 'manager|hr', slaHours: 48, active: 'true',
    note: 'الافتراضي لأي نوع إجازة تاني.' }
];

var HOLIDAY_DEFAULTS = [
  { name: 'عيد الميلاد المجيد', date: '2026-01-07', type: 'official' },
  { name: 'عيد الشرطة', date: '2026-01-25', type: 'official' },
  { name: 'عيد تحرير سيناء', date: '2026-04-25', type: 'official' },
  { name: 'عيد العمال', date: '2026-05-01', type: 'official' },
  { name: 'عيد ثورة 30 يونيو', date: '2026-06-30', type: 'official' },
  { name: 'عيد الثورة', date: '2026-07-23', type: 'official' },
  { name: 'عيد القوات المسلحة', date: '2026-10-06', type: 'official' }
];

var SETTING_DEFAULTS = [
  { key: 'leave.workWeek', value: 'sun-thu', label: 'أسبوع العمل', note: 'الجمعة والسبت راحة أسبوعية. لو الشركة بتشتغل غير كده غيّرها هنا.' },
  { key: 'leave.annual.days', value: 21, label: 'أيام الإجازة السنوية', note: 'محتاج تأكيد محاسب — المادة 47 من قانون العمل 12/2003.' },
  { key: 'leave.annual.longServiceYears', value: 10, label: 'سنين الخدمة اللي بترفع السنوية', note: 'محتاج تأكيد محاسب.' },
  { key: 'leave.annual.daysLongService', value: 30, label: 'السنوية بعد المدة الطويلة أو سن 50', note: 'محتاج تأكيد محاسب.' },
  { key: 'leave.carryover.max', value: 14, label: 'أقصى ترحيل إجازات للسنة الجديدة', note: 'محتاج تأكيد محاسب.' },
  { key: 'leave.sick.fullPayDays', value: 90, label: 'أيام المرضية بأجر كامل', note: 'محتاج تأكيد محاسب — م.56.' },
  { key: 'leave.sick.partialPayDays', value: 90, label: 'أيام المرضية بأجر جزئي', note: 'محتاج تأكيد محاسب — م.57.' },
  { key: 'leave.sick.partialPayPercent', value: 85, label: 'نسبة الأجر في المرضية الجزئية %', note: 'محتاج تأكيد محاسب.' },
  { key: 'leave.maternity.days', value: 120, label: 'أيام إجازة الوضع', note: 'محتاج تأكيد محاسب — م.71.' },
  { key: 'leave.maternity.maxTimes', value: 3, label: 'أقصى مرات لإجازة الوضع', note: 'محتاج تأكيد محاسب.' },
  { key: 'leave.paternity.days', value: 1, label: 'أيام إجازة الأبوة', note: 'محتاج تأكيد محاسب.' },
  { key: 'leave.hajj.days', value: 30, label: 'أيام إجازة الحج', note: 'محتاج تأكيد محاسب — م.74، مرة واحدة في الخدمة.' },
  { key: 'leave.notice.days', value: 7, label: 'أقل مدة إخطار قبل الإجازة (يوم)', note: 'سياسة داخلية قابلة للتغيير.' },
  { key: 'leave.allowNegative', value: 'false', label: 'السماح برصيد سالب', note: 'لو true، الطلب بيتقبل حتى لو الرصيد خلص — بيتسجل سالب.' },
  { key: 'leave.autoCarryover', value: 'true', label: 'ترحيل الرصيد المتبقي تلقائيًا', note: 'بيتنفّذ عند توليد أرصدة السنة الجديدة.' }
];

/* ---------- كاش داخل التشغيل الواحد (عشان القراءة من الشيت تبقى مرة واحدة) ---------- */

function settingRows_() {
  return cacheGet_('settings', function () {
    var rows = readAll_('Settings');
    var have = {};
    rows.forEach(function (r) { have[String(r.key)] = true; });
    var missing = SETTING_DEFAULTS.filter(function (s) { return !have[s.key]; });
    if (missing.length) {
      var now = new Date().toISOString();
      missing.forEach(function (s) {
        appendRow_('Settings', { key: s.key, value: s.value, label: s.label, note: s.note, updatedAt: now });
      });
      rows = readAll_('Settings');
    }
    return rows;
  });
}

function settingVal_(key, fallback) {
  var rows = settingRows_();
  var r = rows.filter(function (x) { return String(x.key) === key; })[0];
  if (!r) {
    var d = SETTING_DEFAULTS.filter(function (x) { return x.key === key; })[0];
    return d ? d.value : fallback;
  }
  var v = r.value;
  return (v === '' || v === undefined || v === null) ? fallback : v;
}

function settingNum_(key, fallback) {
  var v = settingVal_(key, fallback);
  var n = Number(String(v).replace(/[^\d.-]/g, ''));
  return isNaN(n) ? fallback : n;
}
/* شيت الإعدادات مفتاحه عمود key مش id، فبنكتب فيه بسطر مباشر */

function settingRowIndex_(key) {
  var sh = sheet_('Settings');
  var headers = headers_('Settings', sh);
  var keyCol = headers.indexOf('key');
  if (keyCol < 0) return -1;
  var last = Math.max(sh.getLastRow(), 1);
  var vals = sh.getRange(1, keyCol + 1, last, 1).getValues();
  for (var r = 1; r < vals.length; r++) if (String(vals[r][0]) === String(key)) return r + 1;
  return -1;
}

function saveSetting_(key, value) {
  if (!key) throw new Error('مفتاح الإعداد مطلوب');
  var sh = sheet_('Settings');
  var headers = headers_('Settings', sh);
  var rows = readAll_('Settings');
  var cur = rows.filter(function (r) { return String(r.key) === String(key); })[0];
  var rec = merge_(cur || { key: key }, { key: key, value: value, updatedAt: new Date().toISOString() });
  var idx = settingRowIndex_(key);
  if (idx > 0) {
    sh.getRange(idx, 1, 1, headers.length).setValues([headers.map(function (h) {
      return safeCell_(rec[h] !== undefined ? rec[h] : '');
    })]);
  } else {
    appendRow_('Settings', rec);
  }
  cacheClear_();
  return rec;
}

/* ---------- أنواع الإجازات ---------- */

function leaveTypeRows_() {
  return cacheGet_('leaveTypes', function () {
    var rows = readAll_('LeaveTypes');
    if (!rows.length) {
      var now = new Date().toISOString();
      LEAVE_TYPE_DEFAULTS.forEach(function (t) {
        var rec = merge_({}, t);
        rec.id = 'LT-' + t.code;
        rec.createdAt = now;
        rec.updatedAt = now;
        appendRow_('LeaveTypes', rec);
      });
      rows = readAll_('LeaveTypes');
    }
    return rows;
  });
}

function leaveTypeOf_(code) {
  var rows = leaveTypeRows_();
  return rows.filter(function (t) { return String(t.code) === String(code); })[0] || null;
}

function saveLeaveType_(type) {
  if (!type.name) throw new Error('اسم نوع الإجازة مطلوب');
  var code = String(type.code || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
  if (!code) throw new Error('كود النوع مطلوب (حروف إنجليزي وأرقام)');
  var rec = merge_({}, type);
  rec.code = code;
  var existing = leaveTypeRows_().filter(function (t) { return String(t.code) === code; })[0];
  if (existing) {
    rec = merge_(existing, type);
    rec.code = code;
    rec.updatedAt = new Date().toISOString();
    updateRow_('LeaveTypes', rec);
  } else {
    rec.id = 'LT-' + code;
    rec.createdAt = new Date().toISOString();
    rec.updatedAt = rec.createdAt;
    appendRow_('LeaveTypes', rec);
  }
  cacheClear_();
  return rec;
}

/* ---------- العطلات الرسمية ---------- */

function holidayRows_() {
  return cacheGet_('holidays', function () {
    var rows = readAll_('Holidays');
    if (!rows.length) {
      var now = new Date().toISOString();
      HOLIDAY_DEFAULTS.forEach(function (h, i) {
        appendRow_('Holidays', { id: 'HD-' + String(i + 1).padStart(2, '0'), name: h.name, date: h.date,
          type: h.type, recurring: 'false', note: 'عطلة رسمية — راجعها كل سنة.', createdAt: now });
      });
      rows = readAll_('Holidays');
    }
    return rows;
  });
}

function holidayMap_() {
  return cacheGet_('holidayMap', function () {
    var map = {};
    holidayRows_().forEach(function (h) {
      var d = String(h.date || '').slice(0, 10);
      if (!d) return;
      if (String(h.recurring) === 'true') map[d.slice(5)] = h.name;
      else map[d] = h.name;
    });
    return map;
  });
}

function saveHoliday_(h) {
  if (!h.name) throw new Error('اسم العطلة مطلوب');
  var date = String(h.date || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('تاريخ العطلة غير صحيح');
  var rec = merge_({}, h);
  rec.date = date;
  rec.type = rec.type || 'official';
  if (rec.id) {
    var cur = findRow_('Holidays', rec.id);
    if (!cur) throw new Error('العطلة غير موجودة');
    rec = merge_(cur, h);
    rec.date = date;
    updateRow_('Holidays', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = new Date().toISOString();
    appendRow_('Holidays', rec);
  }
  cacheClear_();
  return rec;
}

/* ---------- مسار الاعتماد متعدد المستويات ---------- */

function approvalRows_() {
  return cacheGet_('approvals', function () {
    var rows = readAll_('ApprovalSteps');
    if (!rows.length) {
      var now = new Date().toISOString();
      APPROVAL_DEFAULTS.forEach(function (a) {
        var rec = merge_({}, a);
        rec.createdAt = now;
        appendRow_('ApprovalSteps', rec);
      });
      rows = readAll_('ApprovalSteps');
    }
    return rows;
  });
}

function approvalChain_(scope, key, days) {
  var rows = approvalRows_().filter(function (r) {
    return String(r.active) !== 'false' && String(r.scope || 'leave') === String(scope || 'leave');
  });
  var exact = rows.filter(function (r) { return String(r.key) === String(key); });
  var any = rows.filter(function (r) { return !r.key; });
  var pool = exact.length ? exact : any;
  var d = numOr0_(days);
  var match = pool.filter(function (r) {
    var min = numOr0_(r.minDays), max = numOr0_(r.maxDays);
    return d >= min && (!max || d <= max);
  }).sort(function (a, b) { return numOr0_(b.minDays) - numOr0_(a.minDays); })[0];
  if (!match && pool.length) match = pool[0];
  var steps = match ? String(match.steps || 'manager|hr').split('|').filter(Boolean) : ['manager', 'hr'];
  return { steps: steps, slaHours: match ? numOr0_(match.slaHours) : 48, rule: match ? match.id : '' };
}

function saveApprovalStep_(row) {
  var rec = merge_({}, row);
  rec.scope = rec.scope || 'leave';
  rec.steps = String(rec.steps || 'manager|hr').split('|').filter(Boolean).join('|');
  if (!rec.steps) throw new Error('لازم مستوى واحد على الأقل');
  if (rec.id) {
    var cur = findRow_('ApprovalSteps', rec.id);
    if (!cur) throw new Error('المسار غير موجود');
    rec = merge_(cur, row);
    rec.steps = String(rec.steps || 'manager|hr').split('|').filter(Boolean).join('|');
    updateRow_('ApprovalSteps', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = new Date().toISOString();
    appendRow_('ApprovalSteps', rec);
  }
  cacheClear_();
  return rec;
}

/* ---------- أيام العمل الفعلية ---------- */

function isWeekend_(d, ww) {
  var dow = d.getUTCDay(); // 0=الأحد ... 6=السبت
  if (ww === 'mon-fri') return dow === 0 || dow === 6;
  if (ww === 'sat-thu') return dow === 5;
  if (ww === 'all') return false;
  return dow === 5 || dow === 6; // sun-thu الافتراضي
}

function workingDays_(fromISO, toISO) {
  var f = String(fromISO || '').slice(0, 10), t = String(toISO || '').slice(0, 10);
  var from = new Date(f + 'T00:00:00Z'), to = new Date(t + 'T00:00:00Z');
  if (!f || !t || isNaN(from.getTime()) || isNaN(to.getTime()) || to < from) {
    return { days: 0, calendar: 0, holidays: 0, weekend: 0 };
  }
  var hm = holidayMap_();
  var ww = String(settingVal_('leave.workWeek', 'sun-thu'));
  var days = 0, calendar = 0, holidays = 0, weekend = 0;
  for (var d = new Date(from.getTime()); d <= to; d.setUTCDate(d.getUTCDate() + 1)) {
    calendar++;
    var iso = Utilities.formatDate(d, 'UTC', 'yyyy-MM-dd');
    if (isWeekend_(d, ww)) { weekend++; continue; }
    if (hm[iso] || hm[iso.slice(5)]) { holidays++; continue; }
    days++;
  }
  return { days: days, calendar: calendar, holidays: holidays, weekend: weekend };
}

/* ---------- رصيد الموظف في نوع إجازة لسنة معينة ---------- */

function balanceFor_(empId, year, typeCode) {
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(empId); })[0];
  if (!emp) return null;
  var type = leaveTypeOf_(typeCode);
  if (!type) return null;
  var y = String(year || new Date().getFullYear());
  var entitled = numOr0_(type.daysPerYear);
  var bonusNote = '';
  if (String(typeCode) === 'annual' && emp.hireDate) {
    var endOfYear = new Date(y + '-12-31T00:00:00Z');
    var years = (endOfYear - new Date(String(emp.hireDate).slice(0, 10) + 'T00:00:00Z')) / (365.25 * 86400000);
    var age = emp.birthDate ? (endOfYear - new Date(String(emp.birthDate).slice(0, 10) + 'T00:00:00Z')) / (365.25 * 86400000) : 0;
    if (years >= settingNum_('leave.annual.longServiceYears', 10) || age >= 50) {
      var longDays = settingNum_('leave.annual.daysLongService', 30);
      if (longDays > entitled) { entitled = longDays; bonusNote = 'رُفعت للمدة الطويلة/السن'; }
    }
  }
  var balRows = readAll_('LeaveBalances').filter(function (b) {
    return String(b.employeeId) === String(empId) && String(b.year) === y && String(b.typeCode) === String(typeCode);
  });
  var carried = 0, adjusted = 0;
  balRows.forEach(function (b) { carried += numOr0_(b.carried); adjusted += numOr0_(b.adjusted); });
  var used = 0, pending = 0, approvedCount = 0;
  readAll_('Leaves').forEach(function (l) {
    if (String(l.employeeId) !== String(empId)) return;
    if (String(l.type) !== String(typeCode)) return;
    if (String(l.fromDate).slice(0, 4) !== y) return;
    var d = numOr0_(l.workDays || l.days);
    if (l.status === 'approved') { used += d; approvedCount++; }
    else if (l.status === 'pending') { pending += d; }
  });
  var total = entitled + carried + adjusted;
  return {
    employeeId: empId, employeeName: emp.name, year: y, typeCode: typeCode, typeName: type.name,
    paid: String(type.paid) === 'true', entitled: entitled, carried: carried, adjusted: adjusted,
    used: used, pending: pending, approvedCount: approvedCount,
    remaining: total - used, available: total - used - pending, note: bonusNote
  };
}

function allBalances_(year) {
  var y = String(year || new Date().getFullYear());
  var types = leaveTypeRows_().filter(function (t) { return String(t.active) !== 'false'; });
  var emps = readAll_('Employees').filter(function (e) { return String(e.status) !== 'ended'; });
  var out = [];
  emps.forEach(function (e) {
    types.forEach(function (t) {
      var b = balanceFor_(e.id, y, t.code);
      if (b) out.push(b);
    });
  });
  return out;
}

function saveBalanceAdjust_(row) {
  if (!row.employeeId || !row.typeCode) throw new Error('الموظف ونوع الإجازة مطلوبين');
  var y = String(row.year || new Date().getFullYear());
  var cur = readAll_('LeaveBalances').filter(function (b) {
    return String(b.employeeId) === String(row.employeeId) && String(b.year) === y && String(b.typeCode) === String(row.typeCode);
  })[0];
  var rec = merge_(cur || {}, row);
  rec.year = y;
  rec.adjusted = numOr0_(rec.adjusted);
  rec.carried = numOr0_(rec.carried);
  rec.updatedAt = new Date().toISOString();
  if (cur) updateRow_('LeaveBalances', rec);
  else { rec.id = uid_(); rec.createdAt = rec.updatedAt; appendRow_('LeaveBalances', rec); }
  cacheClear_();
  return rec;
}

/* توليد أرصدة سنة جديدة لكل الموظفين، مع ترحيل المتبقي حسب الإعداد */

function generateBalances_(year) {
  var y = String(year || new Date().getFullYear());
  var prev = String(Number(y) - 1);
  var carry = String(settingVal_('leave.autoCarryover', 'true')) === 'true';
  var maxCarry = settingNum_('leave.carryover.max', 14);
  var types = leaveTypeRows_().filter(function (t) { return String(t.active) !== 'false'; });
  var emps = readAll_('Employees').filter(function (e) { return String(e.status) !== 'ended'; });
  var existing = readAll_('LeaveBalances');
  var made = 0, skipped = 0;
  emps.forEach(function (e) {
    types.forEach(function (t) {
      var has = existing.filter(function (b) {
        return String(b.employeeId) === String(e.id) && String(b.year) === y && String(b.typeCode) === String(t.code);
      })[0];
      if (has) { skipped++; return; }
      var carried = 0;
      if (carry && numOr0_(t.carryoverMax) > 0) {
        var b = balanceFor_(e.id, prev, t.code);
        var left = b ? Math.max(0, b.remaining) : 0;
        carried = Math.min(left, Math.min(numOr0_(t.carryoverMax), maxCarry));
      }
      appendRow_('LeaveBalances', {
        id: uid_(), employeeId: e.id, year: y, typeCode: t.code,
        entitled: numOr0_(t.daysPerYear), carried: carried, adjusted: 0,
        note: carried ? 'مرحّل من ' + prev : 'رصيد سنة ' + y,
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
      });
      made++;
    });
  });
  cacheClear_();
  return { year: y, created: made, skipped: skipped };
}

/* ---------- مسار الاعتماد على طلب الإجازة ---------- */

function chainOf_(rec) {
  var steps = String(rec.steps || '').split('|').filter(Boolean);
  if (!steps.length) steps = ['manager', 'hr'];
  return steps;
}

function stepIndexOf_(rec) {
  if (rec.stepIndex !== undefined && rec.stepIndex !== null && rec.stepIndex !== '') return numOr0_(rec.stepIndex);
  var steps = chainOf_(rec), i = 0;
  while (i < steps.length) {
    var done = steps[i] === 'manager' ? rec.managerStatus === 'approved' : rec.hrStatus === 'approved';
    if (!done) break;
    i++;
  }
  return i;
}

function stepLabel_(step) {
  return step === 'manager' ? 'المدير المباشر' : step === 'hr' ? 'HR' : step;
}

/* ---------- إجراءات المرحلة الرابعة ---------- */

function leavePolicy_(year) {
  var y = String(year || new Date().getFullYear());
  return {
    ok: true, year: y,
    types: leaveTypeRows_(),
    holidays: holidayRows_().slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }),
    approvalSteps: approvalRows_(),
    settings: settingRows_(),
    balances: allBalances_(y),
    capabilities: { leavePolicy: true, balances: true, holidays: true, approvals: true }
  };
}

function myLeave_(token) {
  var ctx = requireUser_(token);
  if (!ctx.user.employeeId) return { ok: false, error: 'الحساب مش مربوط بملف موظف' };
  var y = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy');
  var types = leaveTypeRows_().filter(function (t) { return String(t.active) !== 'false'; });
  return {
    ok: true, year: y,
    balances: types.map(function (t) { return balanceFor_(ctx.user.employeeId, y, t.code); }).filter(Boolean),
    types: types.map(function (t) {
      return { code: t.code, name: t.name, paid: t.paid, requiresDoc: t.requiresDoc, note: t.note };
    }),
    holidays: holidayRows_().filter(function (h) { return String(h.date).slice(0, 4) === y; })
  };
}
