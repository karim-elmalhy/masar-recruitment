/* ===== مسار — كتالوج الخدمات والحالات والمستندات والطلبات =====
   ملف من مجموعة ملفات الباك-إند. كل الملفات بتتحط في نفس مشروع
   Apps Script وبتشارك نفس النطاق العام، فترتيب اللصق مش مهم. */

function saveRequest_(request, decision) {
  var rec = merge_({}, request);
  var allowed = ['open', 'in_progress', 'done', 'rejected'];
  if (rec.id) {
    var current = findRow_('Requests', rec.id);
    if (!current) throw new Error('الطلب غير موجود');
    rec = merge_(current, request);
    if (decision) {
      if (allowed.indexOf(decision) < 0) throw new Error('حالة طلب غير صحيحة');
      rec.status = decision;
    }
    if (rec.status && allowed.indexOf(rec.status) < 0) throw new Error('حالة طلب غير صحيحة');
    rec.updatedAt = new Date().toISOString();
    updateRow_('Requests', rec);
    return rec;
  }
  if (!rec.employeeId) throw new Error('الموظف مطلوب');
  if (!rec.subject) throw new Error('موضوع الطلب مطلوب');
  rec.status = 'open';
  rec.priority = rec.priority || 'normal';
  if (['low', 'normal', 'high'].indexOf(rec.priority) < 0) throw new Error('أولوية غير صحيحة');
  rec.id = uid_();
  rec.createdAt = new Date().toISOString();
  rec.updatedAt = rec.createdAt;
  appendRow_('Requests', rec);
  return rec;
}

/* =====================================================================
   الحساب والأدوار — تسجيل دخول حقيقي بدل PIN واحد
   الأدوار: hr_admin (كل حاجة) / manager (فريقه) / employee (نفسه)
   ===================================================================== */

var DEFAULT_SERVICES = [
  { code: 'leave', name: 'طلب إجازة', category: 'الإجازات', approverRole: 'manager', slaHours: 48,
    description: 'طلب إجازة سنوية أو عارضة أو مرضية', fulfillmentSteps: 'موافقة المدير|اعتماد HR|تسجيل في الحضور',
    fields: 'type,fromDate,toDate,reason', audience: 'employee', sortOrder: 1 },
  { code: 'salary_certificate', name: 'شهادة راتب', category: 'الخطابات', approverRole: 'hr_admin', slaHours: 24,
    description: 'خطاب تعريف بالراتب لجهة خارجية', fulfillmentSteps: 'مراجعة HR|إصدار الخطاب|تسليم',
    fields: 'purpose,addressedTo,language', audience: 'employee', sortOrder: 2 },
  { code: 'advance', name: 'سلفة', category: 'المالية', approverRole: 'hr_admin', slaHours: 72,
    description: 'سلفة على الراتب تُخصم على أقساط', fulfillmentSteps: 'موافقة المدير|اعتماد HR|صرف|خصم على أقساط',
    fields: 'amount,installments,reason', audience: 'employee', sortOrder: 3 },
  { code: 'data_change', name: 'تعديل بيانات', category: 'البيانات', approverRole: 'hr_admin', slaHours: 48,
    description: 'تعديل رقم أو عنوان أو بيانات بنكية', fulfillmentSteps: 'مراجعة HR|تحديث الملف',
    fields: 'field,newValue,reason', audience: 'employee', sortOrder: 4 },
  { code: 'complaint', name: 'شكوى', category: 'الشكاوى', approverRole: 'hr_admin', slaHours: 72,
    description: 'شكوى بسرية تامة مع مسار تصعيد', fulfillmentSteps: 'استلام HR|تحقيق|قرار وإغلاق',
    fields: 'subject,details,against', audience: 'employee', sortOrder: 5 },
  { code: 'attendance_fix', name: 'تصحيح حضور', category: 'الحضور', approverRole: 'manager', slaHours: 48,
    description: 'تصحيح تسجيل حضور أو انصراف', fulfillmentSteps: 'موافقة المدير|تعديل السجل',
    fields: 'date,correctStatus,reason', audience: 'employee', sortOrder: 6 }
];

function seedServices_() {
  var rows = readAll_('ServiceCatalog');
  if (rows.length) return rows;
  var now = new Date().toISOString();
  DEFAULT_SERVICES.forEach(function (sv) {
    var rec = merge_({ active: true, createdAt: now }, sv);
    appendRow_('ServiceCatalog', rec);
  });
  return readAll_('ServiceCatalog');
}

function serviceCatalog_(token) {
  var services = seedServices_().filter(function (sv) { return String(sv.active) !== 'false'; });
  var user = null;
  try { user = parseToken_(token); } catch (e) { user = null; }
  var role = user ? user.role : 'employee';
  return {
    ok: true,
    services: services
      .filter(function (sv) { return !sv.audience || sv.audience === 'all' || sv.audience === 'employee' || role !== 'employee'; })
      .sort(function (a, b) { return Number(a.sortOrder || 0) - Number(b.sortOrder || 0); })
      .map(function (sv) {
        return {
          code: sv.code, name: sv.name, category: sv.category, description: sv.description,
          approverRole: sv.approverRole, slaHours: Number(sv.slaHours || 48),
          steps: String(sv.fulfillmentSteps || '').split('|').filter(Boolean),
          fields: String(sv.fields || '').split(',').map(function (f) { return String(f).trim(); }).filter(Boolean)
        };
      })
  };
}

function addCaseEvent_(caseId, actor, action, note, visibility) {
  appendRow_('CaseEvents', {
    id: uid_(), caseId: caseId, at: new Date().toISOString(),
    actorId: actor.id || '', actorName: actor.name || '', action: action,
    note: String(note || '').slice(0, 2000), visibility: visibility || 'all'
  });
}

function createCase_(token, serviceCode, fields) {
  var ctx = requireUser_(token);
  if (!ctx.user.employeeId) return { ok: false, error: 'الحساب مش مربوط بملف موظف' };
  var svc = seedServices_().filter(function (sv) { return sv.code === serviceCode; })[0];
  if (!svc) return { ok: false, error: 'الخدمة غير موجودة' };
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(ctx.user.employeeId); })[0];
  if (!emp) return { ok: false, error: 'ملف الموظف مش موجود' };
  var f = fields || {};
  var subject = String(f.subject || f.purpose || svc.name).slice(0, 200);
  var details = Object.keys(f).map(function (k) { return k + ': ' + f[k]; }).join(' · ').slice(0, 2000);
  var now = new Date();
  var rec = {
    id: uid_(), employeeId: emp.id, employeeName: emp.name, type: svc.code,
    subject: subject, details: details, status: 'open', priority: f.priority || 'normal',
    assignedTo: '', response: '', serviceCode: svc.code, currentStep: svc.approverRole || 'hr_admin',
    slaDue: new Date(now.getTime() + Number(svc.slaHours || 48) * 3600 * 1000).toISOString(),
    closedAt: '', satisfaction: '', visibility: f.visibility || 'all',
    fields: JSON.stringify(f), createdAt: now.toISOString(), updatedAt: now.toISOString()
  };
  appendRow_('Requests', rec);
  addCaseEvent_(rec.id, { id: ctx.user.id, name: ctx.user.name }, 'created', svc.name, 'all');
  return { ok: true, case: rec };
}

function caseList_(token, scope) {
  var ctx = requireUser_(token);
  var all = readAll_('Requests');
  var rows;
  if (scope === 'team' && (ctx.role === 'manager' || ctx.role === 'hr_admin')) {
    var team = readAll_('Employees').filter(function (e) {
      return ctx.role === 'hr_admin' || String(e.managerId) === String(ctx.user.employeeId) ||
        (ctx.user.scope && String(e.department) === String(ctx.user.scope));
    }).map(function (e) { return String(e.id); });
    rows = all.filter(function (r) { return team.indexOf(String(r.employeeId)) > -1; });
  } else if (scope === 'all' && ctx.role === 'hr_admin') {
    rows = all;
  } else {
    if (!ctx.user.employeeId) return { ok: false, error: 'الحساب مش مربوط بملف موظف' };
    rows = all.filter(function (r) { return String(r.employeeId) === String(ctx.user.employeeId); });
  }
  var events = readAll_('CaseEvents');
  rows = rows.slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  return {
    ok: true,
    cases: rows.map(function (r) {
      return merge_(r, {
        timeline: events.filter(function (e) { return String(e.caseId) === String(r.id); })
          .sort(function (a, b) { return String(a.at).localeCompare(String(b.at)); })
      });
    })
  };
}

function caseDecision_(token, id, decision, note) {
  var ctx = requireUser_(token, ['manager', 'hr_admin']);
  var rec = readAll_('Requests').filter(function (r) { return String(r.id) === String(id); })[0];
  if (!rec) return { ok: false, error: 'الطلب غير موجود' };
  if (['approved', 'rejected', 'in_progress', 'done'].indexOf(decision) < 0) return { ok: false, error: 'قرار غير صحيح' };
  if (ctx.role === 'manager') {
    var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(rec.employeeId); })[0];
    var mine = emp && (String(emp.managerId) === String(ctx.user.employeeId) ||
      (ctx.user.scope && String(emp.department) === String(ctx.user.scope)));
    if (!mine) return { ok: false, error: 'الطلب مش ضمن فريقك' };
  }
  if (decision === 'approved') {
    rec.status = 'in_progress';
    rec.currentStep = rec.currentStep === 'manager' ? 'hr_admin' : 'done';
  } else if (decision === 'rejected') {
    rec.status = 'rejected';
    rec.closedAt = new Date().toISOString();
  } else if (decision === 'done') {
    rec.status = 'done';
    rec.closedAt = new Date().toISOString();
  } else {
    rec.status = 'in_progress';
  }
  rec.response = note ? String(note).slice(0, 1000) : rec.response;
  rec.assignedTo = ctx.user.name || '';
  rec.updatedAt = new Date().toISOString();
  updateRow_('Requests', rec);
  addCaseEvent_(rec.id, { id: ctx.user.id, name: ctx.user.name }, decision, note, 'all');
  return { ok: true, case: rec };
}

function caseComment_(token, id, note) {
  var ctx = requireUser_(token);
  var rec = readAll_('Requests').filter(function (r) { return String(r.id) === String(id); })[0];
  if (!rec) return { ok: false, error: 'الطلب غير موجود' };
  if (ctx.role === 'employee' && String(rec.employeeId) !== String(ctx.user.employeeId)) {
    return { ok: false, error: 'الطلب مش بتاعك' };
  }
  if (!note) return { ok: false, error: 'اكتب ملاحظة' };
  addCaseEvent_(rec.id, { id: ctx.user.id, name: ctx.user.name }, 'comment', note, 'all');
  rec.updatedAt = new Date().toISOString();
  updateRow_('Requests', rec);
  return { ok: true };
}

/* =====================================================================
   المستندات — عقد، شهادة، إنذار، سياسة؛ مع تواريخ انتهاء وتنبيه
   ===================================================================== */

var DOC_TYPES = ['contract', 'certificate', 'id', 'policy', 'warning', 'other'];

function saveDocument_(doc) {
  if (!doc.employeeId) throw new Error('الموظف مطلوب');
  if (!doc.title) throw new Error('عنوان المستند مطلوب');
  var rec = merge_({}, doc);
  rec.type = rec.type || 'other';
  if (DOC_TYPES.indexOf(rec.type) < 0) throw new Error('نوع مستند غير صحيح');
  if (rec.id) {
    var cur = findRow_('Documents', rec.id);
    if (!cur) throw new Error('المستند غير موجود');
    rec = merge_(cur, doc);
    updateRow_('Documents', rec);
  } else {
    rec.id = uid_();
    rec.uploadedBy = rec.uploadedBy || 'HR';
    rec.createdAt = new Date().toISOString();
    appendRow_('Documents', rec);
  }
  return rec;
}

function myDocuments_(token) {
  var ctx = requireUser_(token);
  if (!ctx.user.employeeId) return { ok: false, error: 'الحساب مش مربوط بملف موظف' };
  var todayStr = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd');
  var rows = readAll_('Documents').filter(function (d) { return String(d.employeeId) === String(ctx.user.employeeId); });
  return {
    ok: true,
    documents: rows.map(function (d) {
      var exp = String(d.expiresAt || '').slice(0, 10);
      return merge_(d, {
        expired: exp ? exp < todayStr : false,
        expiringSoon: exp ? (exp >= todayStr && exp <= addDays_(todayStr, 60)) : false
      });
    })
  };
}
