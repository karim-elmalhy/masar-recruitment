/* ============================================================
   مسار — شاشات اللوحة: نظرة عامة، المرشحين، الوظائف، العروض،
   المقابلات، الموظفين، الإعدادات. (ملف المرشح في dash-file.js)
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  var S = D.S, esc = D.esc, num = D.num, money = D.money;
  var VIEWS = D.VIEWS;
  var A = {};

  function stageBadge(stage) {
    var b = D.bucketOf(stage);
    return '<span class="badge ' + b + '">' + esc(D.stageLabel(stage)) + "</span>";
  }
  function ring(score) {
    var v = Math.max(0, Math.min(100, score));
    return '<div class="ring" style="--val:' + v + '"><b>' + v + "</b></div>";
  }
  function tagsOf(c) {
    return String(c.tags || "").split(/[,،]/).map(function (t) { return t.trim(); }).filter(Boolean);
  }

  /* ---------------- نظرة عامة ---------------- */
  VIEWS.overview = function () {
    var open = S.jobs.filter(function (j) { return j.status === "open"; });
    var headcount = open.reduce(function (s, j) { return s + num(j.headcount); }, 0);
    var byStage = {};
    S.candidates.forEach(function (c) { byStage[c.stage] = (byStage[c.stage] || 0) + 1; });
    var hired = byStage.hired || 0;
    var noReply = byStage.no_reply || 0;
    var interviews = (byStage.interview_scheduled || 0);
    var offers = S.candidates.filter(D.hasOffer).length;

    var kpis = [
      { n: open.length, l: "وظائف مفتوحة", h: "من إجمالي " + D.pl(S.jobs.length, "وظيفة"), go: "jobs" },
      { n: headcount, l: "العدد المطلوب", h: "في الوظائف المفتوحة" },
      { n: S.candidates.length, l: "إجمالي المرشحين", h: "كل المتقدمين", go: "candidates" },
      { n: byStage.new || 0, l: "طلبات جديدة", h: "محتاجة فرز", go: "candidates" },
      { n: interviews, l: "مقابلات مجدولة", h: "في انتظار الميعاد", go: "interviews" },
      { n: offers, l: "عروض", h: "مرسلة أو مقبولة", go: "offers" },
      { n: noReply, l: "مردش", h: "محتاجين متابعة", go: "candidates" },
      { n: hired, l: "تم تعيينهم", h: "من " + headcount + " مطلوبين", go: "employees" }
    ];
    var kpiHTML = kpis.map(function (k) {
      var tag = k.go ? "button" : "div";
      return "<" + tag + ' class="kpi"' + (k.go ? ' data-act="go" data-id="' + k.go + '" style="text-align:start;cursor:pointer"' : "") + ">" +
        '<div class="num">' + k.n + '</div><div class="lbl">' + esc(k.l) + '</div>' +
        '<div class="hint">' + esc(k.h) + "</div></" + tag + ">";
    }).join("");

    var jobsHTML = open.slice(0, 6).map(function (j) {
      var list = S.candidates.filter(function (c) { return c.jobId === j.id; });
      var hiredCount = list.filter(function (c) { return c.stage === "hired"; }).length;
      var pct = j.headcount ? Math.min(100, Math.round(hiredCount / num(j.headcount) * 100)) : 0;
      return '<div class="job-card">' +
        "<div><h3>" + esc(j.title) + "</h3>" +
        '<div class="job-meta"><span>' + esc(j.department || "—") + "</span><span>" + esc(j.location || "—") + "</span>" +
        "<span>مطلوب: " + esc(j.headcount || "—") + "</span></div></div>" +
        '<div class="progress"><i style="width:' + pct + '%"></i></div>' +
        '<div class="small muted">' + list.length + " متقدم · " + hiredCount + " تم تعيينهم</div>" +
        '<div><button class="btn small" data-act="open-job" data-id="' + esc(j.id) + '">فتح الوظيفة</button></div>' +
        "</div>";
    }).join("") || '<div class="empty"><strong>مفيش وظائف مفتوحة</strong>ضيف وظيفة من قسم الوظائف.</div>';

    var logsHTML = S.logs.slice(0, 8).map(function (l) {
      return '<div class="tl-item"><div class="tl-dot-col"><span class="tl-dot"></span><span class="tl-line"></span></div>' +
        '<div class="tl-body"><div class="tl-title">' + esc(l.candidateName || "—") + " — " + esc(l.note || l.type) + "</div>" +
        '<div class="tl-when">' + esc(D.fmtDateTime(l.createdAt)) + "</div></div></div>";
    }).join("") || '<p class="muted small">مفيش نشاط لسه.</p>';

    return {
      title: "نظرة عامة",
      crumb: "آخر تحديث " + (S.lastSync ? D.fmtDateTime(S.lastSync) : "—"),
      html: '<div class="grid kpis">' + kpiHTML + "</div>" +
        '<div class="grid two" style="margin-top:14px">' +
          '<div class="card"><div class="card-head"><h2>الوظائف المفتوحة</h2></div>' +
            '<div class="grid" style="gap:10px">' + jobsHTML + "</div></div>" +
          '<div class="card"><div class="card-head"><h2>آخر النشاط</h2><span class="hint">من سجل الباك-إند</span></div>' +
            '<div class="timeline">' + logsHTML + "</div></div>" +
        "</div>"
    };
  };

  /* ---------------- المرشحين ---------------- */
  function filtered() {
    var f = S.filters;
    var q = f.q.trim().toLowerCase();
    return S.candidates.filter(function (c) {
      if (f.job && c.jobId !== f.job) return false;
      if (f.stage && D.bucketOf(c.stage) !== f.stage) return false;
      if (f.tag && tagsOf(c).indexOf(f.tag) < 0) return false;
      if (q) {
        var hay = [c.name, c.phone, c.email, c.jobTitle, c.city, c.skills, c.tags].join(" ").toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    }).sort(function (a, b) { return new Date(b.createdAt || 0) - new Date(a.createdAt || 0); });
  }

  /* مرشح جه بالتليفون أو من مكتب: بيدخل من نفس إجراء apply اللي صفحة الوظائف
     بتناديه (نفس القواعد: موافقة الإشعار، فحص التكرار، الوظيفة مفتوحة) — مش نسخة تانية. */
  A["cand-new"] = function () {
    var open = (S.jobs || []).filter(function (j) { return j.status === "open" && (!j.approvalStatus || j.approvalStatus === "approved"); });
    if (!open.length) {
      D.modal("<h2>أضف مرشح</h2>" +
        '<p class="small muted">مفيش وظيفة مفتوحة ومتاحة للتقديم. افتح وظيفة الأول، وبعدها المرشح بيتسجل عليها.</p>' +
        '<div class="stack" style="gap:8px"><button class="btn" data-act="go" data-id="jobs">الوظائف</button>' +
        '<button class="btn" data-act="close-modal">إغلاق</button></div>');
      return;
    }
    var opts = open.map(function (j) { return '<option value="' + D.esc(j.id) + '">' + D.esc(j.title) + "</option>"; }).join("");
    var sources = ["تليفون", "مكتب", "معرض توظيف", "توصية موظف"];
    D.modal("<h2>أضف مرشح</h2>" +
      '<div class="field"><label for="cnName">الاسم *</label><input class="input" id="cnName" placeholder="اسم المرشح"></div>' +
      '<div class="grid two" style="margin-top:10px">' +
        '<div class="field"><label for="cnPhone">الموبايل *</label><input class="input ltr" id="cnPhone" inputmode="tel" placeholder="01xxxxxxxxx"></div>' +
        '<div class="field"><label for="cnEmail">الإيميل</label><input class="input ltr" id="cnEmail" type="email" placeholder="name@example.com"></div>' +
      "</div>" +
      '<div class="grid two" style="margin-top:10px">' +
        '<div class="field"><label for="cnJob">الوظيفة *</label><select class="select" id="cnJob">' + opts + "</select></div>" +
        '<div class="field"><label for="cnSource">المصدر</label><select class="select" id="cnSource">' +
          sources.map(function (x) { return '<option value="' + D.esc(x) + '">' + D.esc(x) + "</option>"; }).join("") + "</select></div>" +
      "</div>" +
      '<div class="field" style="margin-top:10px"><label for="cnCity">المدينة</label><input class="input" id="cnCity"></div>' +
      '<p class="small muted" style="margin-top:10px">المرشح بيدخل بنفس مسار التقديم: لازم يوافق على إشعار الخصوصية، والسيرفر بيرفض نفس الموبايل على نفس الوظيفة مرتين.</p>' +
      '<label class="check" style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" id="cnConsent"> <span>المرشح وافق على إشعار الخصوصية (اتقال له بالتليفون/في المكتب)</span></label>' +
      '<div class="stack" style="gap:8px;margin-top:12px"><button class="btn primary" data-act="cand-create">حفظ المرشح</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };

  A["cand-create"] = function () {
    function v(id) { var el = document.getElementById(id); return el ? String(el.value || "").trim() : ""; }
    var name = v("cnName"), phone = v("cnPhone"), jobId = v("cnJob");
    if (!name || !phone || !jobId) { D.toast("الاسم والموبايل والوظيفة مطلوبين", true); return; }
    if (!document.getElementById("cnConsent") || !document.getElementById("cnConsent").checked) {
      D.toast("موافقة المرشح على إشعار الخصوصية مطلوبة", true); return;
    }
    D.api({ action: "apply", candidate: {
      name: name, phone: phone, email: v("cnEmail"), city: v("cnCity"),
      jobId: jobId, source: v("cnSource") || "تليفون", consent: true
    } }).then(function () {
      D.closeModal();
      D.toast("اتسجل المرشح");
      return D.adminData().then(function () { D.render(); });
    }).catch(function (err) {
      D.toast((err && err.message) || "تعذّر تسجيل المرشح", true);
    });
  };

  VIEWS.candidates = function () {
    var list = filtered();
    var jobOpts = '<option value="">كل الوظائف</option>' + S.jobs.map(function (j) {
      return '<option value="' + esc(j.id) + '"' + (S.filters.job === j.id ? " selected" : "") + ">" + esc(j.title) + "</option>";
    }).join("");
    var stageOpts = '<option value="">كل المراحل</option>' +
      [["new", "جديد"], ["reviewed", "تمت المراجعة"], ["interview", "مقابلة"], ["offer", "عرض"], ["rejected", "مرفوض"]]
        .map(function (s2) { return '<option value="' + s2[0] + '"' + (S.filters.stage === s2[0] ? " selected" : "") + ">" + s2[1] + "</option>"; }).join("");
    var tagSet = {};
    S.candidates.forEach(function (c) { tagsOf(c).forEach(function (t) { tagSet[t] = 1; }); });
    var tagOpts = '<option value="">كل الوسوم</option>' + Object.keys(tagSet).map(function (t) {
      return '<option value="' + esc(t) + '"' + (S.filters.tag === t ? " selected" : "") + ">" + esc(t) + "</option>";
    }).join("");
    var active = (S.filters.q || S.filters.job || S.filters.stage || S.filters.tag);

    function ageCell(c) {
      var days = D.daysBetween(c.stageChangedAt || c.createdAt);
      var cls = days >= 7 ? "badge warn" : "badge";
      return '<span class="' + cls + '">' + D.pl(days, "يوم") + "</span>";
    }

    var rows = list.map(function (c) {
      var sc = D.scoreOf(c);
      return '<tr data-act="open-candidate" data-id="' + esc(c.id) + '"' + (c.stage === "new" ? ' class="row-new"' : "") + ">" +
        '<td><div class="truncate" title="' + esc(c.name || "") + '" style="font-weight:700">' + esc(c.name || "—") + "</div>" +
          '<div class="cell-sub ltr">' + esc(c.phone || "") + "</div></td>" +
        '<td><div class="truncate" title="' + esc(c.jobTitle || "") + '">' + esc(c.jobTitle || "—") + "</div></td>" +
        "<td>" + stageBadge(c.stage) + "</td>" +
        '<td class="nowrap">' + ageCell(c) + "</td>" +
        '<td class="nowrap">' + sc.value + (sc.manual ? ' <span class="cell-sub">يدوي</span>' : "") + "</td>" +
        '<td class="truncate" title="' + esc(c.city || "") + '">' + esc(c.city || "—") + "</td>" +
        '<td class="nowrap">' + esc(D.fmtDate(c.createdAt)) + "</td>" +
        '<td class="nowrap">' + (c.contactAttempts ? esc(c.contactAttempts) + " محاولات" : "—") + "</td></tr>";
    }).join("");

    var cards = list.map(function (c) {
      var sc = D.scoreOf(c);
      return '<div class="mobile-card" data-act="open-candidate" data-id="' + esc(c.id) + '">' +
        '<div class="mc-top"><div class="mc-name truncate">' + esc(c.name || "—") + "</div>" +
        '<span class="spacer"></span><div class="badge ' + D.bucketOf(c.stage) + '">' + esc(D.stageLabel(c.stage)) + "</div></div>" +
        '<div class="cell-sub">' + esc(c.jobTitle || "") + "</div>" +
        '<div class="mc-meta"><span class="ltr">' + esc(c.phone || "") + "</span>" +
          "<span>" + esc(c.city || "") + "</span><span>توافق " + sc.value + "</span>" +
          "<span>" + D.daysBetween(c.stageChangedAt || c.createdAt) + " يوم</span></div></div>";
    }).join("");

    return {
      title: "المرشحين",
      crumb: "",
      html: '<div class="card"><div class="toolbar">' +
          '<div class="field grow"><label for="q">بحث</label><input class="input" id="q" type="search" value="' + esc(S.filters.q) + '" placeholder="اسم، موبايل، إيميل، مهارة…"></div>' +
          '<div class="field"><label for="fj">الوظيفة</label><select class="select" id="fj">' + jobOpts + "</select></div>" +
          '<div class="field"><label for="fs">المرحلة</label><select class="select" id="fs">' + stageOpts + "</select></div>" +
          '<div class="field"><label for="ft">الوسم</label><select class="select" id="ft">' + tagOpts + "</select></div>" +
        "</div>" +
        '<div class="result-line" style="margin-top:12px"><span>' + list.length + " من " + D.pl(S.candidates.length, "مرشح") + "</span>" +
          (active ? '<button class="btn small ghost" type="button" data-act="clear-filters">مسح الفلاتر</button>' : "") +
          '<span class="spacer"></span>' +
          '<button class="btn small" data-act="export-csv" type="button">تصدير CSV</button>' +
          '<button class="btn small primary" data-act="cand-new" type="button">أضف مرشح</button></div>' +
        "</div>" +
        (list.length
          ? '<div class="table-wrap" style="margin-top:14px"><table class="data"><thead><tr>' +
              "<th>المرشح</th><th>الوظيفة</th><th>المرحلة</th><th>عمر الطلب</th><th>التوافق</th><th>المدينة</th><th>تاريخ التقديم</th><th>متابعة</th>" +
            "</tr></thead><tbody>" + rows + "</tbody></table></div>" +
            '<div class="mobile-cards" style="margin-top:14px">' + cards + "</div>"
          : '<div class="empty" style="margin-top:14px"><strong>مفيش مرشحين مطابقين</strong>جرّب تغيّر البحث أو الفلاتر، أو شارك رابط التقديم.</div>'),
      after: function () {
        var q = document.getElementById("q");
        var t;
        q.addEventListener("input", function () {
          clearTimeout(t);
          t = setTimeout(function () {
            S.filters.q = q.value;
            D.render();
            var el = document.getElementById("q");
            if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
          }, 220);
        });
        document.getElementById("fj").addEventListener("change", function (e) { S.filters.job = e.target.value; D.render(); });
        document.getElementById("fs").addEventListener("change", function (e) { S.filters.stage = e.target.value; D.render(); });
        document.getElementById("ft").addEventListener("change", function (e) { S.filters.tag = e.target.value; D.render(); });
      }
    };
  };

  /* ---------------- الوظائف ---------------- */
  VIEWS.jobs = function () {
    var cards = S.jobs.map(function (j) {
      var list = S.candidates.filter(function (c) { return c.jobId === j.id; });
      var hired = list.filter(function (c) { return c.stage === "hired"; }).length;
      var statusBadge = j.status === "open" ? '<span class="badge ok">مفتوحة</span>'
        : j.status === "paused" ? '<span class="badge warn">موقوفة مؤقتاً</span>' : '<span class="badge">مغلقة</span>';
      return '<div class="job-card">' +
        '<div class="card-head"><h3>' + esc(j.title) + "</h3>" + statusBadge + "</div>" +
        '<div class="job-meta"><span>' + esc(j.department || "—") + "</span><span>" + esc(j.location || "—") + "</span>" +
          "<span>" + esc(j.type || "") + "</span><span>مطلوب: " + esc(j.headcount || "—") + "</span>" +
          (money(j.salaryMin) || money(j.salaryMax) || j.salaryNote
            ? "<span>" + (money(j.salaryMin) && money(j.salaryMax) ? money(j.salaryMin) + " – " + money(j.salaryMax)
              : money(j.salaryMin) ? "من " + money(j.salaryMin) : money(j.salaryMax) ? "لحد " + money(j.salaryMax) : esc(j.salaryNote || "")) + "</span>"
            : "") + "</div>" +
        (j.requirements ? '<div class="small muted">' + esc(j.requirements) + "</div>" : "") +
        '<div class="small">' + list.length + " متقدم · " + hired + " تم تعيينهم</div>" +
        '<div class="job-meta"><button class="btn small" data-act="edit-job" data-id="' + esc(j.id) + '">تعديل</button>' +
          '<button class="btn small" data-act="copy-job-link" data-id="' + esc(j.id) + '">نسخ رابط التقديم</button>' +
          '<button class="btn small danger" data-act="delete-job" data-id="' + esc(j.id) + '">حذف</button></div>' +
        "</div>";
    }).join("") || '<div class="empty" style="grid-column:1/-1"><strong>مفيش وظائف</strong>ضيف أول وظيفة.</div>';

    return {
      title: "الوظائف",
      crumb: D.pl(S.jobs.length, "وظيفة"),
      html: '<div class="card"><div class="card-head"><h2>الوظائف</h2><span class="spacer"></span>' +
        '<button class="btn primary small" data-act="new-job" type="button">وظيفة جديدة</button></div>' +
        '<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px">' + cards + "</div></div>"
    };
  };

  /* ---------------- العروض ---------------- */
  VIEWS.offers = function () {
    var list = S.candidates.filter(D.hasOffer);
    function badge(c) {
      return c.offerApprovalStatus === "approved" ? '<span class="badge ok">معتمد</span>' : '<span class="badge warn">محتاج اعتماد</span>';
    }
    var rows = list.map(function (c) {
      return '<tr data-act="open-candidate" data-id="' + esc(c.id) + '">' +
        '<td><div class="truncate" style="font-weight:700">' + esc(c.name) + '</div><div class="cell-sub">' + esc(c.jobTitle || "") + "</div></td>" +
        "<td>" + (money(c.offerSalary) || "—") + "</td>" +
        "<td>" + (c.offerSentAt ? esc(D.fmtDate(c.offerSentAt)) : "—") + "</td>" +
        "<td>" + (c.offerStatus ? '<span class="badge info">' + esc(c.offerStatus) + "</span>" : "—") + "</td>" +
        "<td>" + badge(c) + "</td>" +
        "<td>" + stageBadge(c.stage) + "</td></tr>";
    }).join("");
    var cards = list.map(function (c) {
      return '<div class="mobile-card" data-act="open-candidate" data-id="' + esc(c.id) + '">' +
        '<div class="mc-top"><div class="mc-name truncate">' + esc(c.name) + "</div><span class=\"spacer\"></span>" + badge(c) + "</div>" +
        '<div class="cell-sub">' + esc(c.jobTitle || "") + "</div>" +
        '<div class="mc-meta"><span>' + (money(c.offerSalary) || "بدون راتب") + "</span><span>" + esc(c.offerStatus || "—") + "</span>" +
        "<span>" + (c.offerSentAt ? esc(D.fmtDate(c.offerSentAt)) : "") + "</span></div></div>";
    }).join("");

    return {
      title: "العروض",
      crumb: "",
      html: '<div class="card"><div class="card-head"><h2>العروض الوظيفية</h2><span class="spacer"></span>' +
        '<span class="hint">' + list.length + ' عرض · الاعتماد مطلوب قبل الإرسال</span></div>' +
        (list.length
          ? '<div class="table-wrap"><table class="data"><thead><tr><th>المرشح</th><th>الراتب</th><th>تاريخ الإرسال</th><th>حالة العرض</th><th>الاعتماد</th><th>المرحلة</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
            '<div class="mobile-cards">' + cards + "</div>"
          : '<div class="empty"><strong>مفيش عروض لسه</strong>العرض بيتعمل من ملف المرشح.</div>') +
        "</div>"
    };
  };

  /* ---------------- المقابلات ---------------- */
  VIEWS.interviews = function () {
    var list = S.candidates.filter(function (c) {
      return !!c.interviewAt || /^interview_/.test(c.stage || "");
    }).sort(function (a, b) { return new Date(a.interviewAt || 0) - new Date(b.interviewAt || 0); });
    function quick(c) {
      return '<span class="nowrap"><button class="btn small" data-act="quick-stage" data-id="' + esc(c.id) + '" data-stage="interview_attended">حضر</button> ' +
        '<button class="btn small danger" data-act="quick-stage" data-id="' + esc(c.id) + '" data-stage="no_show">نوشو</button></span>';
    }
    var rows = list.map(function (c) {
      return '<tr data-act="open-candidate" data-id="' + esc(c.id) + '">' +
        '<td><div class="truncate" style="font-weight:700">' + esc(c.name) + '</div><div class="cell-sub">' + esc(c.jobTitle || "") + "</div></td>" +
        "<td>" + (c.interviewAt ? esc(D.fmtDateTime(c.interviewAt)) : "—") + "</td>" +
        "<td>" + esc(c.interviewer || "—") + "</td>" +
        "<td>" + stageBadge(c.stage) + "</td>" +
        "<td>" + quick(c) + "</td></tr>";
    }).join("");
    var cards = list.map(function (c) {
      return '<div class="mobile-card" data-act="open-candidate" data-id="' + esc(c.id) + '">' +
        '<div class="mc-top"><div class="mc-name truncate">' + esc(c.name) + "</div><span class=\"spacer\"></span>" + stageBadge(c.stage) + "</div>" +
        '<div class="cell-sub">' + esc(c.jobTitle || "") + "</div>" +
        '<div class="mc-meta"><span>' + (c.interviewAt ? esc(D.fmtDateTime(c.interviewAt)) : "بدون ميعاد") + "</span>" +
        (c.interviewer ? "<span>" + esc(c.interviewer) + "</span>" : "") + "</div>" +
        "<div>" + quick(c) + "</div></div>";
    }).join("");

    return {
      title: "المقابلات",
      crumb: "",
      html: '<div class="card"><div class="card-head"><h2>المقابلات</h2><span class="spacer"></span><span class="hint">' + list.length + " مقابلة · مرتبة بالميعاد</span></div>" +
        (list.length
          ? '<div class="table-wrap"><table class="data"><thead><tr><th>المرشح</th><th>الميعاد</th><th>المحاور</th><th>المرحلة</th><th>تحديث</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
            '<div class="mobile-cards">' + cards + "</div>"
          : '<div class="empty"><strong>مفيش مقابلات مجدولة</strong>حدد ميعاد من ملف المرشح.</div>') +
        "</div>"
    };
  };

  /* ---------------- الموظفين (مشتق من المرشحين) ---------------- */
  VIEWS.employees = function () {
    var hired = S.candidates.filter(function (c) { return c.stage === "hired"; });
    var cards = hired.map(function (c) {
      var items = String(c.onboardingChecklist || "").split(/[,\n]/).map(function (s) { return s.trim(); }).filter(Boolean);
      return '<div class="card"><div class="card-head"><h3>' + esc(c.name) + "</h3>" +
        '<span class="badge ok">تم التعيين</span></div>' +
        '<div class="small muted">' + esc(c.jobTitle || "") + " · " + esc(c.city || "") + "</div>" +
        '<div class="small">' + (c.onboardingStatus ? "التأهيل: " + esc(c.onboardingStatus) : "التأهيل: —") + "</div>" +
        (items.length ? '<div class="small muted">' + items.length + " خطوة تأهيل مسجلة</div>" : "") +
        '<div><button class="btn small" data-act="open-candidate" data-id="' + esc(c.id) + '">فتح الملف</button></div></div>';
    }).join("");

    return {
      title: "الموظفين",
      crumb: D.pl(hired.length, "موظف"),
      html: '<div class="card"><div class="card-head"><h2>الموظفين</h2></div>' +
        '<div class="notice">الصفحة دي مشتقة من بيانات المرشحين: أي حد وصل لمرحلة «تم التعيين» بيظهر هنا مع حالة التأهيل. مفيش جدول موظفين منفصل في الباك-إند الحالي؛ لو عايز ملف موظف كامل (عقد، راتب، تاريخ تعيين) ده محتاج الإضافة الاختيارية <b>Code.gs.addendum.gs</b>.</div>' +
        (hired.length ? '<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin-top:14px">' + cards + "</div>"
          : '<div class="empty" style="margin-top:14px"><strong>مفيش موظفين لسه</strong>لما مرشح يوصل لمرحلة «تم التعيين» هيظهر هنا.</div>') +
        "</div>"
    };
  };

  /* ---------------- الإعدادات ---------------- */
  VIEWS.settings = function () {
    var applyUrl = location.origin + location.pathname.replace(/dashboard\.html$/, "") + "apply.html";
    var caps = S.caps || {};
    function cap(name, label) {
      return "<tr><td>" + esc(label) + "</td><td>" +
        (caps[name] ? '<span class="badge ok">متاح</span>' : '<span class="badge warn">محتاج الإضافة الاختيارية</span>') + "</td></tr>";
    }
    return {
      title: "الإعدادات",
      crumb: D.DEMO ? "وضع تجريبي" : "متصل بالباك-إند",
      html: '<div class="grid two">' +
        '<div class="card"><div class="card-head"><h2>المنصة</h2></div>' +
          '<div class="kv">' +
            "<dt>الاسم</dt><dd>" + esc(D.cfg.companyName || "مسار") + "</dd>" +
            "<dt>حالة الاتصال</dt><dd>" + (D.DEMO ? "وضع تجريبي (مفيش webAppUrl)" : "متصل بـ Apps Script") + "</dd>" +
            "<dt>نسخة المخطط</dt><dd>" + (S.schemaVersion === null ? "—" : esc(S.schemaVersion)) + "</dd>" +
            "<dt>آخر تحديث</dt><dd>" + (S.lastSync ? esc(D.fmtDateTime(S.lastSync)) : "—") + "</dd>" +
          "</div>" +
          '<div style="margin-top:14px"><label class="small muted">رابط التقديم</label>' +
          '<div class="composer"><input class="input ltr" id="applyUrl" readonly value="' + esc(applyUrl) + '">' +
          '<button class="btn" type="button" data-act="copy-apply">نسخ</button></div></div>' +
        "</div>" +
        '<div class="card"><div class="card-head"><h2>الإضافات الاختيارية</h2></div>' +
          '<table class="data"><tbody>' +
            cap("messages", "سجل رسائل وارد/صادر منفصل") +
            cap("employees", "جدول موظفين كامل") +
            cap("settings", "إعدادات محفوظة على السيرفر") +
          "</tbody></table>" +
          '<p class="small muted" style="margin-top:10px">الإضافات دي مش موجودة في الـ Apps Script الحالي. تفعيلها اختياري وبملف منفصل، والموقع بيشتغل من غيرها.</p>' +
        "</div>" +
      "</div>" +
      '<div class="card" style="margin-top:14px"><div class="card-head"><h2>الأمان</h2></div>' +
        '<p class="small">رقم الدخول بيتحقق منه Apps Script بتاعك، مش الصفحة دي. غيّره من إعدادات الـ Apps Script (Script properties) لو حبيت.</p>' +
        '<p class="small muted">ملاحظة: رقم PIN قصير زي 1234 سهل التخمين، والأفضل رقم أطول.</p>' +
      "</div>"
    };
  };

  /* ---------------- actions ---------------- */
  A.go = function (view) { D.setView(view); };
  A["open-candidate"] = function (id) { D.setView("candidate", id); };
  A["open-job"] = function (id) {
    var j = D.jobById(id);
    if (!j) return;
    D.setView("candidates");
    S.filters.job = id;
    D.render();
  };
  A["copy-apply"] = function () {
    var input = document.getElementById("applyUrl");
    var url = input ? input.value : (location.origin + "/apply.html");
    copy(url);
  };
  A["copy-job-link"] = function (id) {
    var base = location.origin + location.pathname.replace(/dashboard\.html$/, "");
    copy(base + "apply.html?job=" + encodeURIComponent(id));
  };
  A["export-csv"] = function () {
    var list = filtered();
    var head = ["الاسم", "الموبايل", "الإيميل", "المدينة", "الوظيفة", "المرحلة", "سنوات الخبرة", "الراتب المتوقع", "تاريخ التقديم", "الوسوم"];
    var rows = list.map(function (c) {
      return [c.name, c.phone, c.email, c.city, c.jobTitle, D.stageLabel(c.stage), c.experienceYears,
        c.expectedSalary, c.createdAt, c.tags];
    });
    var csv = "\uFEFF" + [head].concat(rows).map(function (r) {
      return r.map(function (v) { return '"' + String(v === undefined || v === null ? "" : v).replace(/"/g, '""') + '"'; }).join(",");
    }).join("\n");
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "masar-candidates-" + new Date().toISOString().slice(0, 10) + ".csv";
    a.click();
    D.toast("اتصدّر ملف CSV");
  };
  A["clear-filters"] = function () {
    S.filters = { q: "", job: "", stage: "", tag: "" };
    D.render();
  };
  A["new-job"] = function () { jobModal(null); };
  A["edit-job"] = function (id) { jobModal(D.jobById(id)); };
  A["delete-job"] = function (id) {
    var j = D.jobById(id);
    if (!j) return;
    if (!window.confirm("تحذف وظيفة «" + j.title + "»؟ الطلبات المرتبطة بيها مش هتتحذف.")) return;
    D.api({ action: "deleteJob", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذفت الوظيفة");
      return D.reload();
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };
  A["quick-stage"] = function (id, el) {
    var stage = el.getAttribute("data-stage");
    var c = D.candById(id);
    if (!c) return;
    var next = JSON.parse(JSON.stringify(c));
    next.stage = stage;
    if (stage === "no_show" && !next.reason) next.reason = "لم يحضر";
    D.saveCandidate(next).then(function () {
      D.toast("اتحدّثت المرحلة");
      D.render();
    }).catch(function (e) { D.toast(e.message || "تعذّر التحديث", true); });
  };

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { D.toast("اتنسخ"); },
        function () { fallback(text); });
    } else fallback(text);
  }
  function fallback(text) {
    var ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); D.toast("اتنسخ"); } catch (e) { D.toast("تعذّر النسخ", true); }
    document.body.removeChild(ta);
  }

  /* ---------------- job form ---------------- */
  function jobModal(job) {
    var j = job || { title: "", department: "", location: "", type: "دوام كامل", headcount: 1,
      salaryMin: "", salaryMax: "", salaryNote: "", description: "", requirements: "",
      customQuestion: "", status: "open", priority: "normal", hiringManager: "", targetDate: "",
      approvalStatus: "approved" };
    function f(label, id, type, val, extra) {
      return '<div class="field"><label for="' + id + '">' + label + "</label>" +
        '<input class="input" id="' + id + '" type="' + (type || "text") + '" value="' + esc(val) + '" ' + (extra || "") + "></div>";
    }
    function ta(label, id, val) {
      return '<div class="field"><label for="' + id + '">' + label + "</label>" +
        '<textarea class="textarea" id="' + id + '">' + esc(val) + "</textarea></div>";
    }
    D.modal("<h2>" + (job ? "تعديل وظيفة" : "وظيفة جديدة") + "</h2>" +
      '<div class="grid two">' + f("المسمى الوظيفي *", "jTitle", "text", j.title) +
        f("القسم", "jDept", "text", j.department) + f("المكان", "jLoc", "text", j.location) +
        f("نوع الدوام", "jType", "text", j.type) + f("العدد المطلوب", "jHead", "number", j.headcount) +
        f("الراتب من", "jMin", "number", j.salaryMin) + f("الراتب لحد", "jMax", "number", j.salaryMax) +
        f("ملاحظة الراتب", "jSalNote", "text", j.salaryNote) +
        f("آخر ميعاد", "jTarget", "date", (j.targetDate || "").slice(0, 10)) +
        f("المسؤول", "jManager", "text", j.hiringManager) + "</div>" +
      '<div style="margin-top:10px">' + ta("الوصف", "jDesc", j.description) + "</div>" +
      '<div style="margin-top:10px">' + ta("المتطلبات", "jReq", j.requirements) + "</div>" +
      '<div style="margin-top:10px">' + f("سؤال خاص بالوظيفة", "jQ", "text", j.customQuestion) + "</div>" +
      '<div class="grid two" style="margin-top:10px">' +
        '<div class="field"><label for="jStatus">الحالة</label><select class="select" id="jStatus">' +
          ['open|مفتوحة', 'paused|موقوفة مؤقتاً', 'closed|مغلقة'].map(function (o) {
            var p = o.split("|");
            return '<option value="' + p[0] + '"' + (j.status === p[0] ? " selected" : "") + ">" + p[1] + "</option>";
          }).join("") + "</select></div>" +
        '<div class="field"><label for="jApproval">اعتماد الوظيفة</label><select class="select" id="jApproval">' +
          ['approved|معتمدة', 'pending|معلّقة'].map(function (o) {
            var p = o.split("|");
            return '<option value="' + p[0] + '"' + (j.approvalStatus === p[0] ? " selected" : "") + ">" + p[1] + "</option>";
          }).join("") + "</select></div></div>" +
      '<div class="modal-foot"><button class="btn primary" type="button" data-act="save-job"' +
        (job ? ' data-id="' + esc(job.id) + '"' : "") + ">حفظ</button>" +
        '<button class="btn" type="button" data-act="close-modal">إلغاء</button></div>');
  }

  A["close-modal"] = function () { D.closeModal(); };
  A["save-job"] = function (id) {
    var v = function (k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; };
    if (!v("jTitle")) { D.toast("اكتب المسمى الوظيفي", true); return; }
    var job = id ? JSON.parse(JSON.stringify(D.jobById(id))) : {};
    job.title = v("jTitle"); job.department = v("jDept"); job.location = v("jLoc"); job.type = v("jType");
    job.headcount = v("jHead"); job.salaryMin = v("jMin"); job.salaryMax = v("jMax");
    job.salaryNote = v("jSalNote"); job.description = v("jDesc"); job.requirements = v("jReq");
    job.customQuestion = v("jQ"); job.status = v("jStatus"); job.approvalStatus = v("jApproval");
    job.targetDate = v("jTarget"); job.hiringManager = v("jManager");
    if (id) job.id = id;
    D.api({ action: "saveJob", pin: S.pin, job: job }).then(function () {
      D.closeModal();
      D.toast("اتحفظت الوظيفة");
      return D.reload();
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  window.DashActions = A;
  window.DashViews = VIEWS;
})();
