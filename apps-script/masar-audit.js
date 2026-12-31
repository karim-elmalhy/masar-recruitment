/**
 * مسار — المرحلة التاسعة: سجل التغييرات (Audit Log) + الإشعارات (Notifications)
 * ---------------------------------------------------------------------------
 * المبدأ: كل سجل له أثر — مين غيّر إيه وامتى، والقيمة القديمة والجديدة.
 * التسجيل بيحصل أوتوماتيك من appendRow_ / updateRow_ / deleteRow_ في masar-core.js
 * (الدالة auditHook_ تحت)، فمفيش شاشة محتاجة تفتكر تسجّل بنفسها.
 *
 * الشيتات اللي بتتسجل: كل الشيتات ما عدا AuditLog و Notifications و Logs.
 * الشيتات اللي مبتتسجلش خالص: AuditLog (تفادي التكرار اللانهائي).
 *
 * الإعدادات (Settings):
 *   audit.enabled          = 1     (0 = وقف التسجيل)
 *   audit.retentionMonths  = 24    مدة الاحتفاظ بسجل التغييرات
 *   notifications.docDays  = 30    التنبيه قبل انتهاء المستند بكام يوم
 */

/* ---------- تعريف الشيتات الجديدة ---------- */
if (typeof SHEETS === 'object' && SHEETS) {
  if (!SHEETS.AuditLog) {
    SHEETS.AuditLog = ['id', 'at', 'actorId', 'actorName', 'actorRole', 'entity', 'entityId',
      'entityLabel', 'action', 'field', 'from', 'to', 'note', 'source'];
  }
  if (!SHEETS.Notifications) {
    SHEETS.Notifications = ['id', 'at', 'audience', 'employeeId', 'userId', 'title', 'body',
      'type', 'link', 'readAt', 'createdBy', 'note'];
  }
}

var AUDIT_SKIP_ = { AuditLog: 1, Notifications: 1, Logs: 1 };
var AUDIT_FIELD_MAX_ = 240;
var AUDIT_DIFF_MAX_ = 40;

/* الفاعل الحالي — بيتحدد مرة واحدة في بداية doPost عن طريق setAuditActor_ */
var AUDIT_ACTOR_ = { id: 'system', name: 'النظام', role: 'system' };

function setAuditActor_(actor) {
  AUDIT_ACTOR_ = actor || { id: 'system', name: 'النظام', role: 'system' };
  return AUDIT_ACTOR_;
}

/* الفاعل من جسم الطلب: توكن مستخدم، أو PIN المدير، أو النظام */
function actorFromBody_(body) {
  body = body || {};
  if (body.token) {
    try {
      var p = parseToken_(body.token);
      if (p && p.userId) {
        var u = findRow_('Users', p.userId) || {};
        return { id: p.userId, name: u.name || p.name || '', role: p.role || u.role || 'user' };
      }
    } catch (e) { /* توكن بايظ — نكمل */ }
  }
  if (body.pin) return { id: 'admin', name: 'مدير النظام', role: 'admin' };
  return { id: 'public', name: 'زائر', role: 'public' };
}

function auditEnabled_() {
  try {
    if (cacheGet_('setting.audit.enabled', function () { return settingValue_('audit.enabled', '1'); }) === '0') return false;
  } catch (e) { /* لو الإعدادات مش متاحة، نسجّل */ }
  return true;
}

function auditClip_(v) {
  var s = (v === null || v === undefined) ? '' : String(v);
  if (s.length > AUDIT_FIELD_MAX_) s = s.slice(0, AUDIT_FIELD_MAX_) + '…';
  return s;
}

/* ---------- الهوك اللي بينده من masar-core ---------- */

/**
 * @param {string} name   اسم الشيت
 * @param {string} action create | update | delete
 * @param {object} before السجل قبل التغيير (null للإنشاء)
 * @param {object} after  السجل بعد التغيير (null للحذف)
 * @param {object} meta   { note, source }
 */
function auditHook_(name, action, before, after, meta) {
  try {
    if (AUDIT_SKIP_[name]) return;
    if (!auditEnabled_()) return;
    var rec = after || before || {};
    var actor = AUDIT_ACTOR_ || { id: 'system', name: 'النظام', role: 'system' };
    var base = {
      at: nowIso_(),
      actorId: actor.id || '',
      actorName: actor.name || '',
      actorRole: actor.role || '',
      entity: name,
      entityId: rec.id || rec.key || rec.code || '',
      entityLabel: auditLabel_(name, rec),
      source: (meta && meta.source) || 'api',
      note: (meta && meta.note) || ''
    };
    var rows = [];
    if (action === 'update' && before) {
      var changed = auditDiff_(before, after || {});
      if (!changed.length) return;
      changed.slice(0, AUDIT_DIFF_MAX_).forEach(function (d) {
        rows.push(merge_(base, { action: 'update', field: d.field, from: d.from, to: d.to }));
      });
      if (changed.length > AUDIT_DIFF_MAX_) {
        rows.push(merge_(base, { action: 'update', field: '(+' + (changed.length - AUDIT_DIFF_MAX_) + ')', from: '', to: '' }));
      }
    } else {
      rows.push(merge_(base, { action: action, field: '', from: '', to: '' }));
    }
    rows.forEach(function (r) {
      r.id = uid_();
      appendRow_('AuditLog', r);
    });
  } catch (e) {
    /* السجل مايوقفش أي عملية أساسية */
  }
}

function auditDiff_(before, after) {
  var out = [];
  var keys = {};
  Object.keys(before || {}).forEach(function (k) { keys[k] = 1; });
  Object.keys(after || {}).forEach(function (k) { keys[k] = 1; });
  Object.keys(keys).forEach(function (k) {
    if (k === 'updatedAt' || k === 'id') return;
    var a = before ? before[k] : '';
    var b = after ? after[k] : '';
    if (auditClip_(a) !== auditClip_(b)) out.push({ field: k, from: auditClip_(a), to: auditClip_(b) });
  });
  return out;
}

/* اسم مقروء للسجل: موظف/وظيفة/طلب... */
function auditLabel_(entity, rec) {
  if (!rec) return '';
  if (rec.name) return String(rec.name);
  if (rec.employeeName) return String(rec.employeeName);
  if (rec.title) return String(rec.title);
  if (rec.subject) return String(rec.subject);
  if (rec.key) return String(rec.key);
  return '';
}

var AUDIT_ENTITY_LABELS_ = {
  Jobs: 'وظيفة', Candidates: 'مرشح', Employees: 'موظف', Departments: 'إدارة',
  Attendance: 'حضور', Leaves: 'إجازة', LeaveTypes: 'نوع إجازة', LeaveBalances: 'رصيد إجازة',
  Payroll: 'سطر راتب', Loans: 'سلفة', Reviews: 'تقييم', ReviewCycles: 'دورة تقييم',
  Objectives: 'هدف', Requests: 'طلب', Documents: 'مستند', Letters: 'خطاب',
  LetterTemplates: 'قالب خطاب', Users: 'مستخدم', Settings: 'إعداد', DemoRequests: 'طلب عرض'
};

function auditEntityLabel_(name) { return AUDIT_ENTITY_LABELS_[name] || name; }

/* ---------- قراءة السجل ---------- */

/**
 * params: { entity, entityId, actorId, from, to, q, limit, offset }
 * بيرجّع { ok, rows, total, entities, actors }
 */
function auditList_(params) {
  params = params || {};
  var all = readAll_('AuditLog');
  var limit = Math.min(Number(params.limit) || 100, 500);
  var offset = Number(params.offset) || 0;
  var q = String(params.q || '').trim().toLowerCase();
  var rows = all.filter(function (r) {
    if (params.entity && String(r.entity) !== String(params.entity)) return false;
    if (params.entityId && String(r.entityId) !== String(params.entityId)) return false;
    if (params.actorId && String(r.actorId) !== String(params.actorId)) return false;
    if (params.action && String(r.action) !== String(params.action)) return false;
    var at = String(r.at || '');
    if (params.from && at < String(params.from)) return false;
    if (params.to && at > String(params.to) + '~') return false;
    if (q) {
      var hay = [r.entity, r.entityId, r.entityLabel, r.actorName, r.field, r.from, r.to, r.note].join(' ').toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  });
  var entities = {};
  var actors = {};
  all.forEach(function (r) {
    entities[r.entity] = (entities[r.entity] || 0) + 1;
    if (r.actorName) actors[r.actorName] = (actors[r.actorName] || 0) + 1;
  });
  return {
    ok: true,
    total: rows.length,
    rows: rows.slice(offset, offset + limit).map(function (r) {
      return merge_(r, { entityLabel2: auditEntityLabel_(r.entity) });
    }),
    entities: Object.keys(entities).map(function (k) { return { entity: k, label: auditEntityLabel_(k), count: entities[k] }; })
      .sort(function (a, b) { return b.count - a.count; }),
    actors: Object.keys(actors).map(function (k) { return { name: k, count: actors[k] }; })
      .sort(function (a, b) { return b.count - a.count; })
  };
}

/* أثر سجل واحد (ملف الموظف مثلًا) */
function auditTrail_(entity, entityId) {
  var res = auditList_({ entity: entity, entityId: entityId, limit: 500 });
  return { ok: true, entity: entity, entityId: entityId, rows: res.rows, total: res.total };
}

/* ملخص للوحة: آخر التغييرات + أكتر الناس نشاطًا */
function auditSummary_(limit) {
  var all = readAll_('AuditLog');
  var byDay = {};
  all.forEach(function (r) {
    var d = String(r.at || '').slice(0, 10);
    if (d) byDay[d] = (byDay[d] || 0) + 1;
  });
  var days = Object.keys(byDay).sort().slice(-14).map(function (d) { return { date: d, count: byDay[d] }; });
  return { ok: true, total: all.length, last: all.slice(0, limit || 20), days: days };
}

/* حذف السجلات الأقدم من مدة الاحتفاظ (بيتندة يدويًا أو من trigger سنوي) */
function auditPurge_() {
  var months = Number(settingValue_('audit.retentionMonths', '24')) || 24;
  var cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - months);
  var iso = cutoff.toISOString();
  var sh = sheet_('AuditLog');
  var all = readAll_('AuditLog');
  var doomed = all.filter(function (r) { return String(r.at || '') < iso; });
  /* الحذف من الآخر للأول عشان المؤشرات تفضل صح */
  doomed.slice().reverse().forEach(function (r) { deleteRow_('AuditLog', r.id); });
  return { ok: true, removed: doomed.length, cutoff: iso, sheetRows: sh.getLastRow() };
}

/* =====================================================================
   الإشعارات
   ===================================================================== */

/**
 * notify_({ audience:'employee'|'all'|'role', employeeId, role, title, body, type, link, createdBy })
 * الإشعار لمستخدم واحد أو لكل الموظفين أو لدور معين.
 */
function notify_(opts) {
  opts = opts || {};
  if (!opts.title) throw new Error('عنوان الإشعار مطلوب');
  var at = nowIso_();
  var base = {
    at: at,
    audience: opts.audience || 'employee',
    employeeId: opts.employeeId || '',
    userId: opts.userId || '',
    title: String(opts.title),
    body: String(opts.body || ''),
    type: opts.type || 'info',
    link: opts.link || '',
    readAt: '',
    note: opts.note || '',
    createdBy: opts.createdBy || (AUDIT_ACTOR_ && AUDIT_ACTOR_.name) || 'النظام'
  };
  if (base.audience === 'role' && opts.role) base.userId = 'role:' + opts.role;
  base.id = uid_();
  appendRow_('Notifications', base);
  return base;
}

/* إشعار لمجموعة موظفين مرة واحدة */
function notifyMany_(employeeIds, opts) {
  var out = [];
  (employeeIds || []).forEach(function (id) {
    if (!id) return;
    out.push(notify_(merge_(opts || {}, { audience: 'employee', employeeId: String(id) })));
  });
  return { ok: true, count: out.length };
}

/**
 * إشعارات المستخدم الحالي: اللي على employeeId بتاعه + اللي على دوره + اللي للكل.
 * token: توكن المستخدم (من login_).
 */
function myNotifications_(token, opts) {
  opts = opts || {};
  var me = requireUser_(token);
  var user = findRow_('Users', me.userId) || {};
  var empId = String(user.employeeId || '');
  var role = String(user.role || '');
  var unreadOnly = !!opts.unreadOnly;
  var rows = readAll_('Notifications').filter(function (n) {
    var aud = String(n.audience || 'employee');
    var mine = (aud === 'all') ||
      (aud === 'employee' && empId && String(n.employeeId) === empId) ||
      (aud === 'employee' && String(n.userId) === String(me.userId)) ||
      (aud === 'role' && String(n.userId) === 'role:' + role);
    if (!mine) return false;
    if (unreadOnly && n.readAt) return false;
    return true;
  });
  return {
    ok: true,
    unread: rows.filter(function (n) { return !n.readAt; }).length,
    rows: rows.slice(0, Math.min(Number(opts.limit) || 50, 200))
  };
}

/* كل الإشعارات (للمدير) */
function listNotifications_(params) {
  params = params || {};
  var rows = readAll_('Notifications').filter(function (n) {
    if (params.type && String(n.type) !== String(params.type)) return false;
    if (params.employeeId && String(n.employeeId) !== String(params.employeeId)) return false;
    return true;
  });
  return { ok: true, total: rows.length, rows: rows.slice(0, Math.min(Number(params.limit) || 100, 500)) };
}

function markNotificationRead_(token, id) {
  var me = requireUser_(token);
  var n = findRow_('Notifications', id);
  if (!n) throw new Error('الإشعار غير موجود');
  var user = findRow_('Users', me.userId) || {};
  var aud = String(n.audience || 'employee');
  var empId = String(user.employeeId || '');
  var mine = (aud === 'all') ||
    (aud === 'employee' && ((empId && String(n.employeeId) === empId) || String(n.userId) === String(me.userId))) ||
    (aud === 'role' && String(n.userId) === 'role:' + String(user.role || ''));
  if (!mine) throw new Error('الإشعار مش بتاعك');
  n.readAt = n.readAt || nowIso_();
  updateRow_('Notifications', n);
  return { ok: true, id: id, readAt: n.readAt };
}

function markAllNotificationsRead_(token) {
  var res = myNotifications_(token, { unreadOnly: true, limit: 200 });
  var n = 0;
  res.rows.forEach(function (r) {
    try { markNotificationRead_(token, r.id); n++; } catch (e) { /* نتخطى */ }
  });
  return { ok: true, marked: n };
}

/* ---------- إشعارات تلقائية ---------- */

/* مستندات قربت تنتهي (افتراضي 30 يوم) + عقود قربت تخلص — مرة واحدة في الشهر لكل سجل */
function notifyExpiring_() {
  var days = Number(settingValue_('notifications.docDays', '30')) || 30;
  var today = todayIso_();
  var horizon = addDays_(today, days);
  var made = [];
  function monthKey() { return today.slice(0, 7); }

  var docs = readAll_('Documents');
  docs.forEach(function (d) {
    var exp = String(d.expiresAt || '');
    if (!exp || exp < today || exp > horizon) return;
    var tag = 'doc:' + d.id + ':' + monthKey();
    if (notificationExists_(tag)) return;
    try {
      notify_({
        audience: 'employee', employeeId: d.employeeId,
        title: 'مستند قرب ينتهي: ' + (d.title || d.type || ''),
        body: 'ينتهي في ' + exp + ' (' + daysLeft_(today, exp) + ' يوم).',
        type: 'document', link: 'documents', note: tag, createdBy: 'النظام'
      });
      notify_({ audience: 'role', role: 'hr', title: 'مستند موظف قرب ينتهي: ' + (d.title || ''),
        body: (d.employeeName || d.employeeId) + ' — ينتهي في ' + exp, type: 'document', link: 'documents', note: tag, createdBy: 'النظام' });
      made.push(tag);
    } catch (e) { /* نتخطى */ }
  });

  var emps = readAll_('Employees');
  emps.forEach(function (e) {
    var end = String(e.contractEnd || '');
    if (!end || e.status === 'left') return;
    if (end < today || end > horizon) return;
    var tag = 'contract:' + e.id + ':' + monthKey();
    if (notificationExists_(tag)) return;
    try {
      notify_({ audience: 'role', role: 'hr', title: 'عقد قرب ينتهي: ' + (e.name || ''),
        body: 'عقد ' + (e.name || '') + ' ينتهي في ' + end, type: 'contract', link: 'employees', note: tag, createdBy: 'النظام' });
      made.push(tag);
    } catch (err) { /* نتخطى */ }
  });

  return { ok: true, created: made.length, window: days, horizon: horizon };
}

/* منع تكرار نفس الإشعار — بنستخدم الـbody/title كبصمة مع الشهر */
function notificationExists_(tag) {
  /* البصمة بتتخزن في type كـ "auto" وفي الـbody كسطر أول */
  var all = readAll_('Notifications');
  for (var i = 0; i < all.length; i++) {
    if (String(all[i].createdBy) === 'النظام' && String(all[i].note || '') === tag) return true;
    if (String(all[i].title || '').indexOf('#' + tag) === 0) return true;
  }
  return false;
}

/* ---------- أدوات صغيرة ---------- */

function nowIso_() {
  return Utilities.formatDate(new Date(), 'Africa/Cairo', "yyyy-MM-dd'T'HH:mm:ss");
}

function todayIso_() {
  return Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd');
}

function daysLeft_(fromIso, toIso) {
  var a = new Date(fromIso + 'T00:00:00Z').getTime();
  var b = new Date(toIso + 'T00:00:00Z').getTime();
  return Math.round((b - a) / 86400000);
}

/* قيمة إعداد من شيت Settings مع افتراضي */
function settingValue_(key, fallback) {
  var rows = readAll_('Settings');
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].key) === String(key)) return rows[i].value;
  }
  return fallback;
}

/* بذور إعدادات المرحلة التاسعة — بتتنده من payrollSettings/الإعدادات */
function seedAuditSettings_() {
  var seeds = [
    ['audit.enabled', '1', 'تسجيل كل التغييرات', 'سياسة داخلية — كل سجل له أثر'],
    ['audit.retentionMonths', '24', 'مدة الاحتفاظ بسجل التغييرات (شهور)', 'سياسة داخلية'],
    ['notifications.docDays', '30', 'التنبيه قبل انتهاء المستند بكام يوم', 'سياسة داخلية']
  ];
  seeds.forEach(function (s) {
    if (!settingValue_(s[0], null)) {
      appendRow_('Settings', { key: s[0], value: s[1], label: s[2], note: s[3], updatedAt: nowIso_() });
    }
  });
  return { ok: true, keys: seeds.map(function (s) { return s[0]; }) };
}
