/* ===== مسار — الرواتب: السطور، الاعتماد، التصدير =====
   ملف من مجموعة ملفات الباك-إند. كل الملفات بتتحط في نفس مشروع
   Apps Script وبتشارك نفس النطاق العام، فترتيب اللصق مش مهم. */

var PAYROLL_STATUS = ['draft', 'approved', 'paid'];

function savePayroll_(line) {
  if (!line.employeeId) throw new Error('الموظف مطلوب');
  if (!line.month) throw new Error('الشهر مطلوب');
  if (!/^\d{4}-\d{2}$/.test(String(line.month))) throw new Error('صيغة الشهر غير صحيحة (YYYY-MM)');
  var rec = merge_({}, line);
  ['basic', 'allowances', 'overtime', 'bonus', 'absenceDeduction', 'insurance', 'tax', 'otherDeductions']
    .forEach(function (k) {
      rec[k] = numOr0_(rec[k]);
      if (rec[k] < 0) throw new Error('المبالغ لا يمكن تكون سالبة');
    });
  rec.net = rec.basic + rec.allowances + rec.overtime + rec.bonus
    - rec.absenceDeduction - rec.insurance - rec.tax - rec.otherDeductions;
  rec.status = rec.status || 'draft';
  if (PAYROLL_STATUS.indexOf(rec.status) < 0) throw new Error('حالة سطر راتب غير صحيحة');
  var existing = readAll_('Payroll').filter(function (r) {
    return r.employeeId === rec.employeeId && String(r.month) === String(rec.month);
  })[0];
  rec.updatedAt = new Date().toISOString();
  if (existing) {
    if (existing.status === 'paid' && rec.status !== 'paid') throw new Error('الدورة اتصرفت — مينفعش تتعدل');
    rec = merge_(existing, rec);
    rec.net = numOr0_(rec.basic) + numOr0_(rec.allowances) + numOr0_(rec.overtime) + numOr0_(rec.bonus)
      - numOr0_(rec.absenceDeduction) - numOr0_(rec.insurance) - numOr0_(rec.tax) - numOr0_(rec.otherDeductions);
    updateRow_('Payroll', rec);
  } else {
    rec.id = rec.id || uid_();
    rec.createdAt = rec.updatedAt;
    appendRow_('Payroll', rec);
  }
  return rec;
}

/* اعتماد أو صرف دورة شهر كامل — بترجع عدد السطور اللي اتغيرت */

function approvePayroll_(month, status) {
  if (!/^\d{4}-\d{2}$/.test(String(month))) throw new Error('صيغة الشهر غير صحيحة (YYYY-MM)');
  if (['approved', 'paid', 'draft'].indexOf(status) < 0) throw new Error('حالة دورة غير صحيحة');
  var rows = readAll_('Payroll').filter(function (r) { return String(r.month) === String(month); });
  if (!rows.length) throw new Error('مفيش سطور رواتب للشهر ده');
  rows.forEach(function (r) {
    if (r.status === 'paid' && status !== 'paid') throw new Error('فيه سطور اتصرفت — مينفعش ترجع لمسودة');
    r.status = status;
    r.updatedAt = new Date().toISOString();
    updateRow_('Payroll', r);
  });
  return { month: month, status: status, count: rows.length };
}
