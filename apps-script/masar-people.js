/* ===== مسار — الموظفين والإدارات والحضور + بيانات الموظف وفريق المدير =====
   ملف من مجموعة ملفات الباك-إند. كل الملفات بتتحط في نفس مشروع
   Apps Script وبتشارك نفس النطاق العام، فترتيب اللصق مش مهم. */

function saveEmployee_(employee) {
  if (!employee.name) throw new Error('اسم الموظف مطلوب');
  var rec = merge_({}, employee);
  if (rec.basicSalary !== '' && numOr0_(rec.basicSalary) < 0) throw new Error('الراتب لا يمكن أن يكون سالبًا');
  if (!rec.status) rec.status = 'active';
  if (['active', 'on_leave', 'ended'].indexOf(rec.status) < 0) throw new Error('حالة موظف غير صحيحة');
  if (!rec.id) {
    rec.id = uid_();
    rec.code = rec.code || ('EMP-' + String(readAll_('Employees').length + 1).padStart(3, '0'));
    rec.createdAt = new Date().toISOString();
    rec.updatedAt = rec.createdAt;
    appendRow_('Employees', rec);
  } else {
    var current = findRow_('Employees', rec.id);
    if (!current) throw new Error('الموظف غير موجود');
    rec = merge_(current, employee);
    rec.updatedAt = new Date().toISOString();
    updateRow_('Employees', rec);
  }
  return rec;
}

function saveDepartment_(dept) {
  if (!dept.name) throw new Error('اسم الإدارة مطلوب');
  var rec = merge_({}, dept);
  if (!rec.id) {
    rec.id = uid_();
    rec.createdAt = new Date().toISOString();
    appendRow_('Departments', rec);
  } else {
    var current = findRow_('Departments', rec.id);
    if (!current) throw new Error('الإدارة غير موجودة');
    rec = merge_(current, dept);
    updateRow_('Departments', rec);
  }
  return rec;
}

/* سجل حضور واحد لكل موظف في اليوم: لو موجود بيتحدّث */

function saveAttendance_(record) {
  if (!record.employeeId) throw new Error('الموظف مطلوب');
  if (!record.date) throw new Error('التاريخ مطلوب');
  var allowed = ['present', 'late', 'absent', 'leave', 'holiday', 'remote'];
  if (allowed.indexOf(record.status) < 0) throw new Error('حالة حضور غير صحيحة');
  var existing = readAll_('Attendance').filter(function (r) {
    return r.employeeId === record.employeeId && String(r.date).slice(0, 10) === String(record.date).slice(0, 10);
  })[0];
  var rec = merge_(existing || {}, record);
  rec.minutesLate = numOr0_(rec.minutesLate);
  rec.updatedAt = new Date().toISOString();
  if (existing) {
    updateRow_('Attendance', rec);
  } else {
    rec.id = rec.id || uid_();
    rec.createdAt = rec.updatedAt;
    appendRow_('Attendance', rec);
  }
  return rec;
}

function meData_(token) {
  var ctx = requireUser_(token);
  var empId = ctx.user.employeeId;
  if (!empId) return { ok: false, error: 'الحساب مش مربوط بملف موظف' };
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(empId); })[0];
  if (!emp) return { ok: false, error: 'ملف الموظف مش موجود' };
  var month = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM');
  function mine(rows) { return rows.filter(function (r) { return String(r.employeeId) === String(empId); }); }
  return {
    ok: true, user: publicUser_(ctx.user), employee: emp,
    leaves: mine(readAll_('Leaves')),
    attendance: mine(readAll_('Attendance')).filter(function (r) { return String(r.date).indexOf(month) === 0; }),
    payroll: mine(readAll_('Payroll')),
    objectives: mine(readAll_('Objectives')),
    reviews: mine(readAll_('Reviews')).map(function (r) {
      return { id: r.id, period: r.period, cycle: r.cycle, cycleId: r.cycleId, total: r.total, rating: r.rating, status: r.status,
        selfSubmittedAt: r.selfSubmittedAt, selfToken: r.selfToken, selfTotal: r.selfTotal,
        managerSubmittedAt: r.managerSubmittedAt, managerNote: r.managerNote,
        acknowledgedAt: r.acknowledgedAt, employeeComment: r.employeeComment };
    }),
    requests: mine(readAll_('Requests')),
    leaveTypes: leaveTypeRows_().filter(function (t) { return String(t.active) !== 'false'; }),
    balances: (function () {
      var y = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy');
      return leaveTypeRows_().filter(function (t) { return String(t.active) !== 'false'; })
        .map(function (t) { return balanceFor_(empId, y, t.code); }).filter(Boolean);
    })(),
    holidays: holidayRows_().filter(function (h) {
      return String(h.date).slice(0, 4) === Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy');
    })
  };
}

/* ---------- فريق المدير ---------- */

function teamData_(token) {
  var ctx = requireUser_(token, ['manager', 'hr_admin']);
  var emps = readAll_('Employees').filter(function (e) { return String(e.status) === 'active'; });
  var team = ctx.role === 'hr_admin' ? emps : emps.filter(function (e) {
    return String(e.managerId) === String(ctx.user.employeeId) ||
      (ctx.user.scope && String(e.department) === String(ctx.user.scope));
  });
  var ids = team.map(function (e) { return String(e.id); });
  function inTeam(r) { return ids.indexOf(String(r.employeeId)) > -1; }
  return {
    ok: true, user: publicUser_(ctx.user),
    team: team.map(function (e) {
      return { id: e.id, name: e.name, code: e.code, jobTitle: e.jobTitle, department: e.department, status: e.status };
    }),
    pendingLeaves: readAll_('Leaves').filter(function (l) {
      if (!inTeam(l) || l.status !== 'pending') return false;
      var ch = chainOf_(l);
      return ch[stepIndexOf_(l)] === 'manager';
    }),
    pendingRequests: readAll_('Requests').filter(function (r) { return inTeam(r) && (r.status === 'open' || r.status === 'in_progress'); }),
    reviews: readAll_('Reviews').filter(inTeam)
  };
}

/* قرار إجازة من بوابة المدير أو الموظف نفسه (بالجلسة، مش بالـPIN) */
