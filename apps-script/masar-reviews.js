/* ===== مسار — التقييم والأداء والأهداف والتقييم الذاتي =====
   ملف من مجموعة ملفات الباك-إند. كل الملفات بتتحط في نفس مشروع
   Apps Script وبتشارك نفس النطاق العام، فترتيب اللصق مش مهم. */

var OBJ_STATUS = ['not_started', 'in_progress', 'done', 'at_risk'];

function saveObjective_(obj) {
  if (!obj.employeeId) throw new Error('الموظف مطلوب');
  if (!obj.title) throw new Error('عنوان الهدف مطلوب');
  var rec = merge_({}, obj);
  rec.weight = numOr0_(rec.weight === '' || rec.weight === undefined ? 0 : rec.weight);
  rec.progress = numOr0_(rec.progress === '' || rec.progress === undefined ? 0 : rec.progress);
  if (rec.weight < 0 || rec.weight > 100) throw new Error('الوزن لازم يكون بين 0 و100');
  if (rec.progress < 0 || rec.progress > 100) throw new Error('نسبة الإنجاز لازم تكون بين 0 و100');
  rec.status = rec.status || 'not_started';
  if (OBJ_STATUS.indexOf(rec.status) < 0) throw new Error('حالة هدف غير صحيحة');
  rec.updatedAt = new Date().toISOString();
  if (rec.id) {
    var current = findRow_('Objectives', rec.id);
    if (!current) throw new Error('الهدف غير موجود');
    rec = merge_(current, obj);
    rec.updatedAt = new Date().toISOString();
    updateRow_('Objectives', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = rec.updatedAt;
    appendRow_('Objectives', rec);
  }
  return rec;
}

/* ---------- التقييم الذاتي ---------- */

function publicReview_(token) {
  if (!token) return { ok: false, error: 'الرابط غير صحيح' };
  var rv = readAll_('Reviews').filter(function (r) { return String(r.selfToken) === String(token); })[0];
  if (!rv) return { ok: false, error: 'الرابط غير صحيح أو انتهى' };
  var emp = readAll_('Employees').filter(function (e) { return String(e.id) === String(rv.employeeId); })[0];
  return {
    ok: true,
    employeeName: rv.employeeName || (emp ? emp.name : ''),
    jobTitle: emp ? (emp.jobTitle || '') : '',
    period: rv.period,
    cycle: rv.cycle,
    submitted: !!rv.selfSubmittedAt,
    scores: {
      scoreWork: rv.selfScoreWork, scoreQuality: rv.selfScoreQuality, scoreTeamwork: rv.selfScoreTeamwork,
      scoreInitiative: rv.selfScoreInitiative, scoreDiscipline: rv.selfScoreDiscipline
    },
    note: rv.selfNote || ''
  };
}

function submitSelfReview_(token, scores, note) {
  if (!token) return { ok: false, error: 'الرابط غير صحيح' };
  var rv = readAll_('Reviews').filter(function (r) { return String(r.selfToken) === String(token); })[0];
  if (!rv) return { ok: false, error: 'الرابط غير صحيح أو انتهى' };
  if (rv.selfSubmittedAt) return { ok: false, error: 'التقييم الذاتي اتسلّم بالفعل' };
  var keys = ['scoreWork', 'scoreQuality', 'scoreTeamwork', 'scoreInitiative', 'scoreDiscipline'];
  var sum = 0;
  keys.forEach(function (k) {
    var v = Number(scores[k]);
    if (isNaN(v) || v < 0 || v > 5) throw new Error('كل بند لازم يكون من 0 لـ 5');
    sum += v;
    rv['self' + k.charAt(0).toUpperCase() + k.slice(1)] = v;
  });
  rv.selfTotal = Math.round((sum / keys.length) * 100) / 100;
  rv.selfNote = String(note || '').slice(0, 2000);
  rv.selfSubmittedAt = new Date().toISOString();
  updateRow_('Reviews', rv);
  return { ok: true, total: rv.selfTotal };
}

/* =====================================================================
   المرحلة الثانية — الرواتب، التقييم، الطلبات
   ===================================================================== */

function reviewTotal_(r) {
  var keys = ['scoreWork', 'scoreQuality', 'scoreTeamwork', 'scoreInitiative', 'scoreDiscipline'];
  var sum = 0;
  keys.forEach(function (k) {
    var v = Number(r[k] || 0);
    if (v < 0 || v > 5) throw new Error('التقييم من 0 لـ 5 في كل بند');
    sum += v;
  });
  return Math.round((sum / keys.length) * 100) / 100;
}

function saveReview_(review) {
  if (!review.employeeId) throw new Error('الموظف مطلوب');
  if (!review.period) throw new Error('فترة التقييم مطلوبة');
  var rec = merge_({}, review);
  rec.total = reviewTotal_(rec);
  rec.rating = rec.total >= 4.5 ? 'ممتاز' : rec.total >= 3.5 ? 'جيد جدًا' : rec.total >= 2.5 ? 'جيد' : 'محتاج تحسين';
  rec.status = rec.status === 'final' ? 'final' : 'draft';
  rec.updatedAt = new Date().toISOString();
  rec.selfToken = rec.selfToken || (uid_() + uid_());
  if (rec.id) {
    var current = findRow_('Reviews', rec.id);
    if (!current) throw new Error('التقييم غير موجود');
    rec = merge_(current, rec);
    rec.total = reviewTotal_(rec);
    updateRow_('Reviews', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = rec.updatedAt;
    appendRow_('Reviews', rec);
  }
  return rec;
}
