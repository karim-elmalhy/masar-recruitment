/* ===== مسار — دورات التقييم والأهداف: فتح الدورة، التقييم الذاتي، تقييم المدير، الإقرار ===== */

var REVIEW_KEYS = ['scoreWork', 'scoreQuality', 'scoreTeamwork', 'scoreInitiative', 'scoreDiscipline'];

function reviewCycleRows_() {
  return cacheGet_('reviewCycles', function () {
    var rows = readAll_('ReviewCycles');
    if (!rows.length) {
      var now = new Date().toISOString();
      var y = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy');
      appendRow_('ReviewCycles', {
        id: 'RC-' + y, name: 'دورة ' + y + ' السنوية', year: y, type: 'annual',
        startDate: y + '-01-01', endDate: y + '-12-31',
        selfFrom: y + '-12-01', selfTo: y + '-12-15',
        managerFrom: y + '-12-15', managerTo: y + '-12-25',
        status: 'draft', note: 'محتاج ضبط تواريخها على سياسة الشركة.', createdAt: now
      });
      rows = readAll_('ReviewCycles');
    }
    return rows;
  });
}

function saveReviewCycle_(c) {
  var rec = merge_({}, c);
  if (rec.id) {
    var cur = findRow_('ReviewCycles', rec.id);
    if (!cur) throw new Error('الدورة غير موجودة');
    rec = merge_(cur, c);
  }
  if (!rec.name) throw new Error('اسم الدورة مطلوب');
  rec.year = String(rec.year || Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy'));
  rec.status = ['draft', 'open', 'closed'].indexOf(rec.status) >= 0 ? rec.status : 'draft';
  if (rec.id) {
    updateRow_('ReviewCycles', rec);
  } else {
    rec.id = uid_();
    rec.createdAt = new Date().toISOString();
    appendRow_('ReviewCycles', rec);
  }
  cacheClear_();
  return rec;
}

/* فتح الدورة: بيعمل تقييم لكل موظف على رأس العمل، وبيولّد رابط تقييم ذاتي لكل واحد */
function openReviewCycle_(cycleId) {
  var cycle = readAll_('ReviewCycles').filter(function (c) { return String(c.id) === String(cycleId); })[0];
  if (!cycle) throw new Error('الدورة غير موجودة');
  if (cycle.status === 'closed') throw new Error('الدورة مقفولة');
  var emps = readAll_('Employees').filter(function (e) { return String(e.status) === 'active'; });
  if (!emps.length) throw new Error('مفيش موظفين على رأس العمل');
  var existing = readAll_('Reviews');
  var made = 0, skipped = 0;
  emps.forEach(function (e) {
    var has = existing.filter(function (r) {
      return String(r.employeeId) === String(e.id) && String(r.cycleId) === String(cycle.id);
    })[0];
    if (has) { skipped++; return; }
    appendRow_('Reviews', {
      id: uid_(), employeeId: e.id, employeeName: e.name, cycleId: cycle.id,
      cycle: cycle.name, period: cycle.year, status: 'draft',
      selfToken: uid_() + uid_(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
    });
    made++;
  });
  cycle.status = 'open';
  cycle.openedAt = new Date().toISOString();
  updateRow_('ReviewCycles', cycle);
  cacheClear_();
  return { ok: true, cycleId: cycle.id, created: made, skipped: skipped };
}

function cycleProgress_(cycleId) {
  var rows = readAll_('Reviews').filter(function (r) { return String(r.cycleId) === String(cycleId); });
  var out = { total: rows.length, selfDone: 0, managerDone: 0, final: 0, acknowledged: 0, avgSelf: 0, avgManager: 0 };
  var selfSum = 0, mgrSum = 0;
  rows.forEach(function (r) {
    if (r.selfSubmittedAt) { out.selfDone++; selfSum += numOr0_(r.selfTotal); }
    if (r.managerSubmittedAt || r.status === 'final') { out.managerDone++; mgrSum += numOr0_(r.total); }
    if (r.status === 'final') out.final++;
    if (r.acknowledgedAt) out.acknowledged++;
  });
  out.avgSelf = out.selfDone ? Math.round((selfSum / out.selfDone) * 100) / 100 : 0;
  out.avgManager = out.managerDone ? Math.round((mgrSum / out.managerDone) * 100) / 100 : 0;
  out.selfPct = out.total ? Math.round((out.selfDone / out.total) * 100) : 0;
  out.managerPct = out.total ? Math.round((out.managerDone / out.total) * 100) : 0;
  return out;
}

/* تقييم المدير: بيسجّل الدرجات ويثبّت إن المدير خلّص */
function submitManagerReview_(reviewId, scores, note, reviewer) {
  var rv = readAll_('Reviews').filter(function (r) { return String(r.id) === String(reviewId); })[0];
  if (!rv) throw new Error('التقييم غير موجود');
  /* بنبدأ من السطر الحالي عشان employeeId/period يفضلوا موجودين */
  var patch = merge_(rv, { id: rv.id, reviewer: reviewer || 'المدير المباشر', managerNote: String(note || '').slice(0, 2000) });
  REVIEW_KEYS.forEach(function (k) {
    if (scores && scores[k] !== undefined && scores[k] !== '') {
      var v = Number(scores[k]);
      if (isNaN(v) || v < 0 || v > 5) throw new Error('كل بند لازم يكون من 0 لـ 5');
      patch[k] = v;
    }
  });
  patch.managerSubmittedAt = new Date().toISOString();
  patch.status = 'final';
  return saveReview_(patch);
}

/* إقرار الموظف بالتقييم النهائي (من بوابة الموظف) */
function acknowledgeReview_(token, reviewId, comment) {
  var ctx = requireUser_(token);
  var rv = readAll_('Reviews').filter(function (r) { return String(r.id) === String(reviewId); })[0];
  if (!rv) return { ok: false, error: 'التقييم غير موجود' };
  if (String(rv.employeeId) !== String(ctx.user.employeeId)) return { ok: false, error: 'ده مش تقييمك' };
  if (rv.status !== 'final') return { ok: false, error: 'التقييم لسه مش نهائي' };
  rv.acknowledgedAt = new Date().toISOString();
  rv.acknowledgedBy = ctx.user.name || '';
  rv.employeeComment = String(comment || '').slice(0, 2000);
  updateRow_('Reviews', rv);
  return { ok: true, review: { id: rv.id, acknowledgedAt: rv.acknowledgedAt } };
}

/* الأهداف: ربط الهدف بدورة، وتقدّم الدورة */
function saveGoalForCycle_(goal) {
  var rec = merge_({}, goal);
  if (!rec.cycleId) {
    var open = reviewCycleRows_().filter(function (c) { return c.status === 'open'; })[0];
    if (open) rec.cycleId = open.id;
  }
  if (!rec.id) rec.createdAt = new Date().toISOString();
  rec.updatedAt = new Date().toISOString();
  return saveObjective_(rec);
}

function cyclesData_() {
  var cycles = reviewCycleRows_().slice().sort(function (a, b) { return String(b.year).localeCompare(String(a.year)); });
  return {
    ok: true,
    cycles: cycles.map(function (c) {
      return merge_(c, { progress: cycleProgress_(c.id) });
    }),
    objectives: readAll_('Objectives'),
    reviews: readAll_('Reviews').map(function (r) {
      return { id: r.id, employeeId: r.employeeId, employeeName: r.employeeName, cycleId: r.cycleId,
        period: r.period, status: r.status, total: r.total, selfTotal: r.selfTotal,
        selfSubmittedAt: r.selfSubmittedAt, managerSubmittedAt: r.managerSubmittedAt,
        acknowledgedAt: r.acknowledgedAt, rating: r.rating };
    })
  };
}
