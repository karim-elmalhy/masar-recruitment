/* ============================================================
   مسار — شاشات v3: التركيب الجديد (نفس موك-أب الهوية المعتمدة)
   بيحمّل بعد كل الموديولات، فبيستبدل تركيب الشاشات الأساسية بس
   من غير ما يغيّر أي بيانات أو أكشنات موجودة.
   ============================================================ */
(function () {
  "use strict";
  var D = window.D, S = D.S, esc = D.esc, num = D.num, VIEWS = D.VIEWS;
  function today() { return D.todayISO ? D.todayISO() : new Date().toISOString().slice(0, 10); }
  function activeEmps() { return (S.hr.employees || []).filter(function (e) { return e.status !== "ended"; }); }
  function deptName(id) {
    var d = (S.hr.departments || []).filter(function (x) { return x.id === id; })[0];
    return d ? d.name : "";
  }
  function initials(name) {
    var w = String(name || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    if (!w.length) return "؟";
    return w.length === 1 ? Array.from(w[0]).slice(0, 2).join("") : (Array.from(w[0])[0] || "") + (Array.from(w[1])[0] || "");
  }
  function dayISO(offset) {
    var d = new Date(); d.setDate(d.getDate() - offset);
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  var ICO = {
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    check: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>',
    wallet: '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5"/><path d="M16 12h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 16v-5M12 16V8M17 16v-9"/>'
  };
  function ico(name, size) {
    return '<svg width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICO[name] || ICO.chart) + "</svg>";
  }
  function hrGuard() {
    if (!S.hrError) return "";
    return '<div class="notice" style="margin-bottom:14px">تعذّر التحميل — إعادة المحاولة <button class="btn small" data-act="retry-hr" type="button">إعادة المحاولة</button></div>';
  }
  function kpiCard(o) {
    return '<' + (o.go ? 'button type="button" data-act="go" data-id="' + esc(o.go) + '"' : 'div') + ' class="v3-kpi' + (o.go ? " click" : "") + '">' +
      '<div class="v3-kpi-top"><span class="v3-kpi-ico ' + esc(o.tone || "violet") + '">' + ico(o.icon) + "</span></div>" +
      '<div class="v3-kpi-num">' + esc(String(o.value)) + "</div>" +
      '<div class="v3-kpi-lbl">' + esc(o.label) + "</div>" +
      (o.sub ? '<div class="v3-kpi-sub">' + esc(o.sub) + "</div>" : "") +
      "</" + (o.go ? "button" : "div") + ">";
  }
  function donutSVG(parts, total) {
    var r = 52, c = 2 * Math.PI * r, off = 0;
    var cols = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--brand-100)", "var(--lime)"];
    var segs = parts.map(function (p, i) {
      var len = total ? c * (p.n / total) : 0;
      var s = '<circle cx="70" cy="70" r="' + r + '" fill="none" stroke="' + cols[i % cols.length] + '" stroke-width="20" stroke-dasharray="' + len.toFixed(2) + " " + (c - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 70 70)"/>';
      off += len;
      return s;
    }).join("");
    return '<svg class="v3-donut" viewBox="0 0 140 140" role="img" aria-label="توزيع الموظفين حسب القسم">' +
      '<circle cx="70" cy="70" r="' + r + '" fill="none" stroke="var(--surface-2)" stroke-width="20"/>' + segs +
      '<text x="70" y="66" text-anchor="middle" class="v3-donut-n">' + total + "</text>" +
      '<text x="70" y="84" text-anchor="middle" class="v3-donut-l">موظف</text></svg>';
  }

  /* ---------------- لوحة القيادة ---------------- */
  VIEWS.hr_overview = function () {
    var emps = activeEmps();
    var t = today();
    var att = S.hr.attendance || [];
    var presentToday = att.filter(function (r) { return String(r.date).slice(0, 10) === t && (r.status === "present" || r.status === "late" || r.status === "remote"); }).length;
    var presentYest = att.filter(function (r) { return String(r.date).slice(0, 10) === dayISO(1) && (r.status === "present" || r.status === "late" || r.status === "remote"); }).length;
    var onLeave = (S.hr.leaves || []).filter(function (l) { return l.status === "approved" && String(l.fromDate) <= t && String(l.toDate) >= t; }).length;
    var openJobs = (S.jobs || []).filter(function (j) { return j.status === "open"; }).length;
    var pending = (S.hr.leaves || []).filter(function (l) { return l.status === "pending"; }).length;

    var kpis = '<div class="v3-kpis">' +
      kpiCard({ value: emps.length, label: "إجمالي الموظفين", sub: "على رأس العمل من " + (S.hr.employees || []).length + " ملف", icon: "users", tone: "violet", go: "employees" }) +
      kpiCard({ value: presentToday, label: "الحاضرون اليوم", sub: presentYest ? (presentToday >= presentYest ? "+" : "") + (presentToday - presentYest) + " عن أمس" : "من إجمالي القوة العاملة", icon: "check", tone: "teal", go: "attendance" }) +
      kpiCard({ value: onLeave, label: "في إجازة", sub: pending ? pending + " طلب مستني قرار" : "إجازات معتمدة النهاردة", icon: "calendar", tone: "amber", go: "attendance" }) +
      kpiCard({ value: openJobs, label: "وظائف شاغرة", sub: D.pl((S.candidates || []).length, "مرشح") + " في المسار", icon: "briefcase", tone: "violet", go: "candidates" }) +
      "</div>";

    /* توزيع الإدارات */
    var byDept = {};
    emps.forEach(function (e) { var d = deptName(e.department) || "بدون إدارة"; byDept[d] = (byDept[d] || 0) + 1; });
    var parts = Object.keys(byDept).map(function (k) { return { name: k, n: byDept[k] }; }).sort(function (a, b) { return b.n - a.n; });
    var deptCard = '<div class="v3-card"><div class="v3-card-head"><h2>توزيع الموظفين حسب القسم</h2></div>' +
      (parts.length ? '<div class="v3-donut-wrap">' + donutSVG(parts.slice(0, 5), emps.length) +
        '<div class="v3-legend">' + parts.slice(0, 6).map(function (p, i) {
          var pct = emps.length ? Math.round(p.n / emps.length * 100) : 0;
          return '<div class="v3-leg"><i class="dot c' + (i + 1) + '"></i><span class="nm">' + esc(p.name) + '</span><span class="pc">' + pct + "%</span></div>";
        }).join("") + "</div></div>"
        : '<div class="empty"><strong>لا يوجد موظفون بعد</strong>يظهر التوزيع بعد إضافة أول موظف.</div>') + "</div>";

    /* الحضور آخر 7 أيام */
    var days = [];
    for (var di = 6; di >= 0; di--) {
      var ds = dayISO(di);
      var n = att.filter(function (r) { return String(r.date).slice(0, 10) === ds && (r.status === "present" || r.status === "late" || r.status === "remote"); }).length;
      days.push({ d: ds, n: n });
    }
    var anyAtt = days.some(function (x) { return x.n > 0; });
    var weekCard;
    if (!anyAtt) {
      weekCard = '<div class="v3-card"><div class="v3-card-head"><h2>الحضور هذا الأسبوع</h2></div>' +
        '<div class="empty"><strong>لا توجد سجلات حضور بعد</strong>يظهر الرسم بعد أول يوم عمل مسجّل.</div></div>';
    } else {
      var w = 520, h = 170, padX = 26, padTop = 16, padBot = 26;
      var mx = Math.max.apply(null, days.map(function (x) { return x.n; })) || 1;
      var pts = days.map(function (x, i) {
        var px = padX + i * (w - padX * 2) / 6;
        var py = h - padBot - (x.n / mx) * (h - padBot - padTop);
        return { x: px, y: py, n: x.n };
      });
      var poly = pts.map(function (p) { return p.x.toFixed(1) + "," + p.y.toFixed(1); }).join(" ");
      var grid = [0.25, 0.5, 0.75, 1].map(function (f) {
        var y = (h - padBot - f * (h - padBot - padTop)).toFixed(1);
        return '<line class="grid" x1="' + padX + '" y1="' + y + '" x2="' + (w - padX) + '" y2="' + y + '"/>';
      }).join("");
      var labels = days.map(function (x, i) {
        var dd = new Date(x.d + "T00:00:00");
        var nm = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"][dd.getDay()];
        return '<text x="' + pts[i].x.toFixed(1) + '" y="' + (h - 6) + '" text-anchor="middle">' + nm + "</text>";
      }).join("");
      var svg = '<svg class="v3-chart" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="الحضور خلال آخر 7 أيام">' +
        '<defs><linearGradient id="v3att" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--brand)" stop-opacity=".38"/><stop offset="1" stop-color="var(--brand)" stop-opacity="0"/></linearGradient></defs>' +
        grid +
        '<polygon fill="url(#v3att)" points="' + padX + "," + (h - padBot) + " " + poly + " " + (w - padX) + "," + (h - padBot) + '"/>' +
        '<polyline class="line" points="' + poly + '"/>' +
        pts.map(function (p) { return '<circle class="dot" cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4"><title>' + p.n + "</title></circle>"; }).join("") +
        labels + "</svg>";
      weekCard = '<div class="v3-card"><div class="v3-card-head"><h2>الحضور هذا الأسبوع</h2><span class="v3-legend-inline"><i class="dot c1"></i> الحضور</span></div>' + svg + "</div>";
    }

    /* النشاط الأخير */
    var logs = (S.logs || []).slice(0, 4);
    var feed = '<div class="v3-card"><div class="v3-card-head"><h2>النشاط الأخير</h2><span class="spacer"></span>' +
      '<button class="btn small" type="button" data-act="go" data-id="audit">عرض الكل</button></div>' +
      (logs.length ? '<div class="v3-feed">' + logs.map(function (g) {
        return '<div class="v3-feed-row"><span class="v3-av">' + esc(initials(g.candidateName || "ن")) + "</span>" +
          '<span class="v3-feed-txt"><b>' + esc(g.candidateName || "مرشح") + "</b> " + esc(g.note || "") + "</span>" +
          '<span class="v3-feed-time">' + esc(D.fmtDateTime(g.createdAt)) + "</span></div>";
      }).join("") + "</div>"
        : '<div class="empty"><strong>لا يوجد نشاط بعد</strong>تظهر الحركات هنا أول ما يبدأ الفريق يشتغل.</div>') + "</div>";

    /* بحاجة إلى انتباهك */
    var alerts = [];
    if (pending) alerts.push("فيه " + D.pl(pending, "طلب") + " إجازة مستنية قرارك.");
    if (!(S.hr.employees || []).length) alerts.push("لسه مفيش ملفات موظفين — ابدأ بإضافة أول موظف.");
    var attention = '<div class="v3-card"><div class="v3-card-head"><h2>بحاجة إلى انتباهك</h2></div>' +
      (alerts.length ? '<ul class="v3-alerts">' + alerts.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + "</ul>"
        : '<p class="small muted">كل حاجة تحت السيطرة.</p>') + "</div>";

    var who = (S.user && S.user.name) ? S.user.name : "";
    return {
      title: who ? "مرحباً بعودتك، " + who : "مرحباً بعودتك",
      crumb: "إليك نظرة شاملة على أداء فريقك اليوم.",
      primary: '<button class="btn primary" type="button" data-act="new-employee">إضافة موظف</button>',
      html: hrGuard() + kpis +
        '<div class="v3-row two">' + deptCard + weekCard + "</div>" +
        '<div class="v3-row two">' + feed + attention + "</div>"
    };
  };
})();

/* ============================================================
   الشاشات السبع التانية بتركيبها من الموك-أب
   ============================================================ */
(function () {
  "use strict";
  var D = window.D, S = D.S, esc = D.esc, num = D.num, VIEWS = D.VIEWS, money = D.money;
  var A = window.DashActions = window.DashActions || {};
  function today() { return D.todayISO ? D.todayISO() : new Date().toISOString().slice(0, 10); }
  function activeEmps() { return (S.hr.employees || []).filter(function (e) { return e.status !== "ended"; }); }
  function empById(id) { return (S.hr.employees || []).filter(function (e) { return String(e.id) === String(id) || String(e.code) === String(id); })[0] || null; }
  function deptName(id) { var d = (S.hr.departments || []).filter(function (x) { return x.id === id; })[0]; return d ? d.name : ""; }
  function initials(name) {
    var w = String(name || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    if (!w.length) return "؟";
    return w.length === 1 ? Array.from(w[0]).slice(0, 2).join("") : (Array.from(w[0])[0] || "") + (Array.from(w[1])[0] || "");
  }
  function hrGuard() { return S.hrError ? '<div class="notice" style="margin-bottom:14px">بيانات الموظفين مش متاحة: <b>' + esc(S.hrError) + "</b></div>" : ""; }
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  function monthLabel(m) { return MONTHS[Number(String(m).slice(5, 7)) - 1] + " " + String(m).slice(0, 4); }
  /* حساب الراتب: مصدر واحد للمجموع والخصومات والصافي — الجدول والإجماليات بيستخدموه */
  function payGross(l) { return num(l.basic) + num(l.allowances) + num(l.overtime) + num(l.bonus); }
  function payDeductions(l) {
    return num(l.absenceDeduction) + num(l.employeeInsurance || l.insurance) + num(l.tax) +
      num(l.martyrsFund) + num(l.loanDeduction) + num(l.lateDeduction) + num(l.otherDeductions);
  }
  function payNet(l) { return payGross(l) - payDeductions(l); }
  window.MasarPayMath = { gross: payGross, deductions: payDeductions, net: payNet };
  function emptyBox(t, s) { return '<div class="empty"><strong>' + esc(t) + "</strong>" + esc(s || "") + "</div>"; }
  function kpi(o) {
    return '<' + (o.go ? 'button type="button" data-act="go" data-id="' + esc(o.go) + '"' : "div") + ' class="v3-kpi' + (o.go ? " click" : "") + '">' +
      '<div class="v3-kpi-top"><span class="v3-kpi-ico ' + (o.tone || "violet") + '">' + o.ico + "</span></div>" +
      '<div class="v3-kpi-num">' + esc(String(o.value)) + "</div>" +
      '<div class="v3-kpi-lbl">' + esc(o.label) + "</div>" +
      (o.sub ? '<div class="v3-kpi-sub">' + esc(o.sub) + "</div>" : "") + "</" + (o.go ? "button" : "div") + ">";
  }
  var IC = {
    users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg>',
    check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>',
    clock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    wallet: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5"/></svg>',
    cal: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    brief: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>',
    star: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>',
    chart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 3v18h18"/><path d="M7 16v-5M12 16V8M17 16v-9"/></svg>'
  };
  function card(title, body, extra) {
    return '<div class="v3-card"><div class="v3-card-head"><h2>' + esc(title) + "</h2>" + (extra || "") + "</div>" + body + "</div>";
  }

  /* ================= الموظفين ================= */
  var EMP_STATUS = { active: "على رأس العمل", on_leave: "في إجازة", ended: "انتهى" };
  /* الحالة المشتقة: الشيت ممكن يسيب status فاضي — المنتهي له endDate أو مؤرشف، والباقي على رأس العمل */
  function empStatusOf(e) {
    var st = String((e && e.status) || "");
    if (EMP_STATUS[st]) return st;
    if (e && (String(e.archivedAt || "") || String(e.endDate || ""))) return "ended";
    return "active";
  }
  /* ترقيم من السيرفر: الجدول الكبير بياخد صفحته من Apps Script — الفلترة والفرز
     بيحصلوا على كل الصفوف جوه السيرفر، فالمتصفح بيستقبل 25 صف بس. لو الباك-إند
     الملزوق قديم (مش فاهم listPage) بنرجع للتقسيم المحلي زي الأول، مفيش شاشة بتقف. */
  var EMP_PAGE_SIZE = 25;
  var EMP_SRV_MIN = 200;
  VIEWS.employees = function () {
    var f = S.empFilters || (S.empFilters = { q: "", dept: "", status: "" });
    var q = f.q.trim().toLowerCase();
    var all = S.hr.employees || [];
    var sort = S.empSort && S.empSort.key ? S.empSort : { key: "name", dir: "asc" };
    var srv = !!D.listPage && !S.empSrvOff && all.length > EMP_SRV_MIN;
    var key = [f.q, f.dept, f.status, sort.key, sort.dir].join("|");
    var cache = S.empSrv;
    var fresh = srv && cache && cache.key === key ? cache : null;
    var res = fresh && fresh.page === (Number(S.empPage) || 1) ? fresh.res : null;
    var list, page, pages, total;
    if (srv) {
      list = res ? res.rows : [];
      total = fresh ? fresh.res.total : all.length;
      pages = fresh ? Math.max(1, fresh.res.pages) : Math.max(1, Math.ceil(total / EMP_PAGE_SIZE));
      page = Math.min(Math.max(1, Number(S.empPage) || 1), pages);
    } else {
      list = all.filter(function (e) {
        if (f.dept && e.department !== f.dept) return false;
        if (f.status && empStatusOf(e) !== f.status) return false;
        if (q && [e.name, e.code, e.phone, e.email, e.jobTitle, deptName(e.department)].join(" ").toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
      var dir = sort.dir === "desc" ? -1 : 1;
      list = list.slice().sort(function (a, b) {
        var av = sort.key === "department" ? deptName(a.department) : String(a[sort.key] || "");
        var bv = sort.key === "department" ? deptName(b.department) : String(b[sort.key] || "");
        return av.localeCompare(bv, "ar") * dir;
      });
      total = list.length;
      pages = Math.max(1, Math.ceil(list.length / EMP_PAGE_SIZE));
      page = Math.min(Math.max(1, Number(S.empPage) || 1), pages);
      list = list.slice((page - 1) * EMP_PAGE_SIZE, page * EMP_PAGE_SIZE);
    }
    S.empPage = page;
    var pageList = list;
    var waiting = srv && !res;

    var rows = waiting
      ? '<tr><td colspan="7" class="small muted" style="padding:18px;text-align:center">بيتم تحميل الصفحة من السيرفر…</td></tr>'
      : pageList.map(function (e) {
      return '<tr data-act="open-employee" data-id="' + esc(e.id || e.code || "") + '" style="cursor:pointer">' +
        '<td><div class="v3-emp">' + (e.photoUrl ? '<span class="v3-av"><img src="' + esc(e.photoUrl) + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit"></span>' : '<span class="v3-av">' + esc(initials(e.name)) + '</span>') + '<div><div class="nm">' + esc(e.name || "—") + '</div><div class="cell-sub ltr">' + esc(e.code || "") + "</div></div></div></td>" +
        "<td>" + esc(e.jobTitle || "—") + "</td>" +
        "<td>" + esc(deptName(e.department) || "—") + "</td>" +
        '<td class="ltr nowrap">' + esc(e.phone || "—") + "</td>" +
        '<td class="ltr">' + esc(e.email || "—") + "</td>" +
        '<td><span class="badge ' + (empStatusOf(e) === "active" ? "ok" : empStatusOf(e) === "on_leave" ? "warn" : "") + '">' + esc(EMP_STATUS[empStatusOf(e)] || "—") + "</span></td>" +
        "<td>" + (e.hireDate ? esc(D.fmtDate(e.hireDate)) : "—") + "</td></tr>";
    }).join("");

    var pager = pages > 1 ? '<div class="pager">' +
      '<button class="btn small" data-act="emp-page" data-id="' + (page - 1) + '"' + (page <= 1 ? " disabled" : "") + ">السابق</button>" +
      '<span class="small muted">صفحة ' + page + " من " + pages + (srv || total !== all.length ? " · " + D.pl(total, "موظف") : "") + "</span>" +
      '<button class="btn small" data-act="emp-page" data-id="' + (page + 1) + '"' + (page >= pages ? " disabled" : "") + ">التالي</button></div>" : "";

    var toolbar = '<div class="v3-toolbar">' +
      '<div class="field grow"><label for="eq" class="sr-only">بحث</label><input class="input" id="eq" type="search" value="' + esc(f.q) + '" placeholder="ابحث بالاسم، المسمى، أو الإيميل..."></div>' +
      '<div class="field"><label for="ed" class="sr-only">القسم</label><select class="select" id="ed"><option value="">كل الأقسام</option>' +
        (S.hr.departments || []).map(function (d) { return '<option value="' + esc(d.id) + '"' + (f.dept === d.id ? " selected" : "") + ">" + esc(d.name) + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label for="es" class="sr-only">الحالة</label><select class="select" id="es"><option value="">كل الحالات</option>' +
        Object.keys(EMP_STATUS).map(function (k) { return '<option value="' + k + '"' + (f.status === k ? " selected" : "") + ">" + EMP_STATUS[k] + "</option>"; }).join("") + "</select></div></div>";

    return {
      title: "دليل الموظفين",
      crumb: all.length + " موظف · آخر تحديث " + D.fmtDateTime(new Date().toISOString()),
      primary: '<button class="btn primary" type="button" data-act="new-employee">إضافة موظف</button><button class="btn" type="button" data-act="export-menu">تصدير</button>',
      html: hrGuard() + toolbar + '<div class="v3-card" style="margin-top:12px">' +
        (list.length || waiting
          ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>المسمى الوظيفي</th><th>القسم</th><th>رقم الجوال</th><th>البريد الإلكتروني</th><th>الحالة</th><th>تاريخ التعيين</th></tr></thead><tbody>' + rows + "</tbody></table></div>" + pager
          : emptyBox("لا يوجد موظفون", "ابدأ بإضافة أول موظف.")) + "</div>",
      after: function () {
        /* الصفحة اللي مش محمّلة بنجيبها من السيرفر مرة واحدة لكل (فلتر + ترتيب + صفحة) */
        if (srv && !res) {
          var want = key + "#" + page;
          if (S.empSrvBusy !== want) {
            S.empSrvBusy = want;
            D.listPage({ table: "employees", page: page, pageSize: EMP_PAGE_SIZE,
              q: f.q, department: f.dept, status: f.status, sort: sort.key, dir: sort.dir })
              .then(function (r) {
                S.empSrvBusy = null;
                if (r) S.empSrv = { key: key, page: page, res: r };
                else { S.empSrv = null; S.empSrvOff = true; }   /* نسخة قديمة: منسألش تاني */
                D.render();
              })
              .catch(function (err) {
                S.empSrvBusy = null;
                D.toast(err && err.message ? err.message : "تعذّر تحميل الصفحة", true);
              });
          }
        }
        var qEl = document.getElementById("eq"), t;
        qEl.addEventListener("input", function () {
          clearTimeout(t);
          t = setTimeout(function () { S.empFilters.q = qEl.value; S.empPage = 1; D.render(); var el = document.getElementById("eq"); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 220);
        });
        document.getElementById("ed").addEventListener("change", function (e) { S.empFilters.dept = e.target.value; S.empPage = 1; D.render(); });
        document.getElementById("es").addEventListener("change", function (e) { S.empFilters.status = e.target.value; S.empPage = 1; D.render(); });
      }
    };
  };

  /* ================= الحضور والإجازات ================= */
  VIEWS.attendance = function () {
    var t = today();
    var emps = activeEmps();
    var att = S.hr.attendance || [];
    var todayRec = att.filter(function (r) { return String(r.date).slice(0, 10) === t; });
    var present = todayRec.filter(function (r) { return r.status === "present" || r.status === "remote"; }).length;
    var late = todayRec.filter(function (r) { return r.status === "late"; }).length;
    var leaves = S.hr.leaves || [];
    var onLeave = leaves.filter(function (l) { return l.status === "approved" && String(l.fromDate) <= t && String(l.toDate) >= t; }).length;
    var pending = leaves.filter(function (l) { return l.status === "pending"; });

    var kpis = '<div class="v3-kpis">' +
      kpi({ value: present + late, label: "حاضرون اليوم", sub: "من " + D.pl(emps.length, "موظف"), ico: IC.users, tone: "violet", go: "attendance" }) +
      kpi({ value: late, label: "متأخرون", sub: "سجلات تأخير النهاردة", ico: IC.clock, tone: "amber" }) +
      kpi({ value: onLeave, label: "إجازات معتمدة", sub: "في إجازة النهاردة", ico: IC.cal, tone: "teal" }) +
      kpi({ value: pending.length, label: "طلبات في الانتظار", sub: "مستنية قرار", ico: IC.check, tone: "violet" }) + "</div>";

    /* تقويم الشهر */
    var y = Number(t.slice(0, 4)), m = Number(t.slice(5, 7));
    var first = new Date(y, m - 1, 1), daysIn = new Date(y, m, 0).getDate();
    var lead = first.getDay();
    var dayNames = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    var cells = dayNames.map(function (d) { return '<div class="v3-cal-h">' + d + "</div>"; }).join("");
    for (var i = 0; i < lead; i++) cells += '<div class="v3-cal-d out"></div>';
    for (var d = 1; d <= daysIn; d++) {
      var iso = t.slice(0, 7) + "-" + ("0" + d).slice(-2);
      var dayLeaves = leaves.filter(function (l) { return l.status === "approved" && String(l.fromDate) <= iso && String(l.toDate) >= iso; });
      cells += '<div class="v3-cal-d' + (iso === t ? " today" : "") + '"><span class="n">' + d + "</span>" +
        (dayLeaves.length ? '<span class="v3-cal-chip">' + esc((dayLeaves[0].employeeName || "إجازة")) + "</span>" : "") + "</div>";
    }
    var calCard = card(monthLabel(t.slice(0, 7)), '<div class="v3-cal">' + cells + "</div>");

    /* طلبات الإجازة */
    var reqRows = leaves.slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); }).slice(0, 6).map(function (l) {
      var e = empById(l.employeeId);
      var actions = "";
      if (l.status === "pending") {
        var level = (l.managerStatus || "pending") === "pending" ? "manager" : "hr";
        actions = '<button class="btn small primary" data-act="leave-decide" data-level="' + level + '" data-id="' + esc(l.id) + '" data-decision="approved">اعتماد</button>';
      }
      return '<div class="v3-req"><span class="v3-av">' + esc(initials(e ? e.name : l.employeeName)) + "</span>" +
        '<div class="v3-req-txt"><b>' + esc(e ? e.name : (l.employeeName || "—")) + "</b>" +
        '<span>' + esc(D.fmtDate(l.fromDate)) + " – " + esc(D.fmtDate(l.toDate)) + "</span></div>" +
        '<span class="badge ' + (l.status === "approved" ? "ok" : l.status === "rejected" ? "bad" : "warn") + '">' +
        (l.status === "approved" ? "معتمدة" : l.status === "rejected" ? "مرفوضة" : "قيد المراجعة") + "</span>" + actions + "</div>";
    }).join("");
    var reqCard = card("طلبات الإجازات", (leaves.length ? '<div class="v3-reqs">' + reqRows + "</div>" : emptyBox("لا توجد طلبات إجازة", "الطلبات الجديدة هتظهر هنا.")),
      '<span class="spacer"></span><button class="btn small primary" type="button" data-act="new-leave">طلب جديد</button>');

    return {
      title: "الحضور والإجازات",
      crumb: "إدارة الحضور وطلبات الإجازات",
      primary: '<button class="btn primary" type="button" data-act="new-leave">طلب إجازة جديد</button>',
      html: hrGuard() + kpis + '<div class="v3-row two">' + reqCard + calCard + "</div>"
    };
  };

  /* ================= الرواتب ================= */
  window.MasarLegacyPayroll = VIEWS.payroll;
  VIEWS.payroll = function () {
    var month = S.payMonth || today().slice(0, 7);
    S.payMonth = month;
    var lines = (S.hr.payroll || []).filter(function (l) { return String(l.month) === month; });
    var totals = { basic: 0, allowances: 0, gross: 0, deductions: 0, net: 0 };
    lines.forEach(function (l) {
      totals.basic += num(l.basic); totals.allowances += num(l.allowances);
      totals.gross += payGross(l);
      totals.deductions += payDeductions(l);
      totals.net += payNet(l);
    });
    var kpis = '<div class="v3-kpis">' +
      kpi({ value: money(totals.gross).replace(" ج.م",""), label: "إجمالي الرواتب (ج.م)", sub: monthLabel(month), ico: IC.wallet, tone: "violet" }) +
      kpi({ value: money(totals.allowances).replace(" ج.م",""), label: "إجمالي البدلات (ج.م)", sub: D.pl(lines.length, "سطر"), ico: IC.chart, tone: "teal" }) +
      kpi({ value: money(totals.deductions).replace(" ج.م",""), label: "إجمالي الخصومات (ج.م)", sub: "غياب وتأمينات وضرايب", ico: IC.clock, tone: "amber" }) +
      kpi({ value: money(totals.net).replace(" ج.م",""), label: "صافي المستحقات (ج.م)", sub: monthLabel(month), ico: IC.check, tone: "violet" }) + "</div>";

    /* جودة البيانات: موظفين نشطين من غير راتب أساسي — المسير هيطلع أصفار */
    var noSalary = activeEmps().filter(function (e) { return !(num(e.basicSalary) > 0); });
    var quality = noSalary.length
      ? '<div class="notice" style="margin-bottom:12px">' + D.pl(noSalary.length, "موظف") + ' من غير راتب أساسي — المسير هيطلع أصفار. ' +
        '<button class="btn small" type="button" data-act="go" data-id="employees">شوفهم في الموظفين</button></div>'
      : "";
    /* توزيع الرواتب على الشهور */
    var byM = {};
    (S.hr.payroll || []).forEach(function (l) { var m = String(l.month); byM[m] = (byM[m] || 0) + num(l.net); });
    var mkeys = Object.keys(byM).sort().slice(-6);
    var chart = "";
    if (mkeys.length) {
      var mx = Math.max.apply(null, mkeys.map(function (k) { return byM[k]; })) || 1;
      chart = '<div class="v3-bars">' + mkeys.map(function (k) {
        return '<div class="v3-bar-col"><span class="v3-bar-val">' + esc(money(byM[k])) + '</span><span class="v3-bar" style="height:' + Math.max(6, Math.round(byM[k] / mx * 100)) + '%"></span><span class="v3-bar-lbl">' + esc(monthLabel(k)) + "</span></div>";
      }).join("") + "</div>";
    } else chart = emptyBox("لا توجد دورات رواتب بعد", "تظهر الخانات بعد أول دورة.");

    var rows = lines.map(function (l) {
      return '<tr data-act="pay-edit" data-id="' + esc(l.id) + '" style="cursor:pointer">' +
        '<td>' + esc(l.employeeName || "—") + "</td>" +
        '<td class="money">' + esc(money(l.basic)) + "</td>" +
        '<td class="money">' + esc(money(l.allowances)) + "</td>" +
        '<td class="money">' + esc(money(payDeductions(l))) + "</td>" +
        '<td class="money"><b>' + esc(money(payNet(l))) + "</b></td></tr>";
    }).join("");

    return {
      title: "الرواتب",
      crumb: "ملخص الرواتب لشهر " + monthLabel(month),
      primary: '<input class="input" id="payMonth" type="month" aria-label="شهر الرواتب" value="' + esc(month) + '" style="width:auto"><button class="btn" type="button" data-act="pay-csv">تصدير</button><button class="btn primary" type="button" data-act="pay-generate">إنشاء مسير الرواتب</button>',
      html: hrGuard() + quality + kpis + '<div class="v3-row">' +
        card("تفاصيل الرواتب — " + monthLabel(month),
          (lines.length ? '<div class="table-wrap v3-pay-table"><table class="data"><thead><tr><th>الموظف</th><th>الأساسي</th><th>البدلات</th><th>الخصومات</th><th>الصافي</th></tr></thead><tbody>' + rows + "</tbody></table></div>"
            : emptyBox("لا توجد دورة رواتب للشهر ده", "اضغط «إنشاء مسير الرواتب» عشان تبدأ."))) + "</div>" +
        '<div class="v3-row">' + card("توزيع الرواتب خلال الأشهر", chart) + "</div>",
      after: function () { var m = document.getElementById("payMonth"); if (m) m.addEventListener("change", function () { S.payMonth = m.value; D.render(); }); }
    };
  };

  /* ================= التوظيف (كانبان) ================= */
  VIEWS.candidates = function () {
    var list = (S.candidates || []);
    var stages = [["new", "طلبات جديدة"], ["reviewed", "تمت المراجعة"], ["interview", "المقابلات"], ["offer", "عرض"], ["hired", "تم التعيين"], ["rejected", "مرفوض"]];
    var cols = stages.map(function (st) {
      var items = list.filter(function (c) { return (c.stage || "new") === st[0]; });
      var cards = items.map(function (c) {
        var sc = D.scoreOf ? D.scoreOf(c) : { value: "—" };
        var days = D.daysBetween ? D.daysBetween(c.stageChangedAt || c.createdAt) : 0;
        return '<button type="button" class="v3-kan-card" data-act="open-candidate" data-id="' + esc(c.id) + '">' +
          '<span class="v3-kan-top"><span class="v3-av">' + esc(initials(c.name)) + '</span><span class="v3-kan-nm">' + esc(c.name || "—") + "</span></span>" +
          '<span class="v3-kan-sub">' + esc(c.jobTitle || "—") + "</span>" +
          '<span class="v3-kan-meta">' + (sc.value !== "—" ? '<span class="v3-stars">' + esc(sc.value) + "</span>" : "") + '<span class="v3-kan-age">' + D.pl(days, "يوم") + "</span></span>" +
          "</button>";
      }).join("");
      return '<div class="v3-kan-col"><div class="v3-kan-head"><span class="dot"></span><b>' + esc(st[1]) + '</b><span class="count">' + items.length + "</span></div>" +
        '<div class="v3-kan-body">' + (cards || '<div class="v3-kan-empty">لا يوجد</div>') + "</div></div>";
    }).join("");
    return {
      title: "مسار التوظيف",
      crumb: "تابع تقدم المرشحين عبر مراحل التوظيف",
      primary: '<button class="btn primary" type="button" data-act="cand-new">إضافة مرشح</button>',
      html: (list.length ? '<div class="v3-kan">' + cols + "</div>" : emptyBox("لا يوجد مرشحون بعد", "أضف أول مرشح أو شارك رابط التقديم."))
    };
  };

  /* ================= الأداء ================= */
  VIEWS.performance = function () {
    var reviews = (S.hr.reviews || []).filter(function (r) { return r.total !== "" && r.total != null; });
    var avg = reviews.length ? Math.round(reviews.reduce(function (a, r) { return a + num(r.total); }, 0) / reviews.length * 100) / 100 : 0;
    var CRIT = [["scoreWork", "إنجاز العمل"], ["scoreQuality", "جودة الشغل"], ["scoreTeamwork", "العمل الجماعي"], ["scoreInitiative", "المبادرة"], ["scoreDiscipline", "الالتزام"]];
    var critAvg = CRIT.map(function (c) {
      var vals = reviews.map(function (r) { return num(r[c[0]]); }).filter(function (v) { return v > 0; });
      return { l: c[1], v: vals.length ? Math.round(vals.reduce(function (a, b) { return a + b; }, 0) / vals.length * 10) / 10 : 0 };
    });
    var hasData = reviews.length > 0;

    /* رادار */
    var radar;
    if (!hasData) radar = emptyBox("لا توجد تقييمات بعد", "يظهر الرادار بعد أول تقييم.");
    else {
      var cx = 110, cy = 100, R = 78;
      function pt(i, f) {
        var ang = -Math.PI / 2 + i * 2 * Math.PI / critAvg.length;
        return [cx + Math.cos(ang) * R * f, cy + Math.sin(ang) * R * f];
      }
      var rings = [0.25, 0.5, 0.75, 1].map(function (f) {
        return '<polygon class="v3-radar-grid" points="' + critAvg.map(function (_, i) { var p = pt(i, f); return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ") + '"/>';
      }).join("");
      var poly = critAvg.map(function (c, i) { var p = pt(i, Math.max(0.05, c.v / 5)); return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
      var axes = critAvg.map(function (c, i) { var p = pt(i, 1); return '<line class="v3-radar-axis" x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '"/>'; }).join("");
      var labels = critAvg.map(function (c, i) { var p = pt(i, 1.22); return '<text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" text-anchor="middle">' + esc(c.l) + "</text>"; }).join("");
      radar = '<svg class="v3-radar" viewBox="0 0 220 200" role="img" aria-label="متوسط تقييم الكفاءات">' + rings + axes +
        '<polygon class="v3-radar-area" points="' + poly + '"/>' + labels + "</svg>";
    }

    var ring = '<div class="v3-ring-wrap"><svg class="v3-ring" viewBox="0 0 120 120">' +
      '<circle cx="60" cy="60" r="48" fill="none" stroke="var(--surface-2)" stroke-width="12"/>' +
      '<circle cx="60" cy="60" r="48" fill="none" stroke="url(#v3rg)" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + (hasData ? (avg / 5 * 301.6).toFixed(1) + " 301.6" : "0 301.6") + '" transform="rotate(-90 60 60)"/>' +
      '<defs><linearGradient id="v3rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--brand)"/><stop offset="1" stop-color="var(--lime)"/></linearGradient></defs>' +
      '<text x="60" y="64" text-anchor="middle" class="v3-ring-n">' + (hasData ? esc(avg) : "—") + "</text>" +
      '<text x="60" y="80" text-anchor="middle" class="v3-ring-l">من 5</text></svg>' +
      '<div class="v3-ring-side"><b>متوسط التقييم العام</b><span>' + D.pl(reviews.length, "تقييم") + "</span></div></div>";

    var critBars = hasData ? '<div class="v3-crit">' + critAvg.map(function (c) {
      return '<div class="v3-crit-row"><span class="nm">' + esc(c.l) + '</span><span class="v3-crit-track"><i style="width:' + Math.round(c.v / 5 * 100) + '%"></i></span><span class="val">' + c.v + "</span></div>";
    }).join("") + "</div>" : "";

    var objectives = (S.hr.objectives || []).slice(0, 5);
    var goals = objectives.length ? '<div class="v3-goals">' + objectives.map(function (o) {
      var pct = Math.max(0, Math.min(100, num(o.progress)));
      return '<div class="v3-goal"><div class="v3-goal-top"><b>' + esc(o.title) + '</b><span>' + pct + '%</span></div>' +
        '<div class="v3-goal-track"><i style="width:' + pct + '%"></i></div></div>';
    }).join("") + "</div>" : emptyBox("لا توجد أهداف مسجلة", "أضف أهداف الموظفين عشان تتابع الإنجاز.");

    var rows = (S.hr.reviews || []).map(function (r) {
      return '<tr data-act="open-review" data-id="' + esc(r.id) + '" style="cursor:pointer"><td>' + esc(r.employeeName || "—") + "</td><td>" + esc(r.period || "—") + "</td><td>" + (r.total === "" || r.total == null ? "—" : esc(r.total)) + "</td><td>" + esc(r.rating || "—") + "</td></tr>";
    }).join("");

    return {
      title: "تقييم الأداء",
      crumb: "نظرة شاملة على أداء الموظفين وتحقيق الأهداف",
      primary: '<button class="btn primary" type="button" data-act="new-review">تقييم جديد</button>',
      html: hrGuard() + '<div class="v3-row three">' +
        card("تقييم الكفاءات", radar) + card("متوسط التقييم العام", ring) + card("التقييم حسب المعايير", critBars || emptyBox("لا توجد درجات بعد", "تظهر المعايير بعد أول تقييم.")) + "</div>" +
        '<div class="v3-row two">' + card("تقدم الأهداف", goals) + card("أحدث التقييمات", rows ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>الفترة</th><th>الدرجة</th><th>التقدير</th></tr></thead><tbody>' + rows + "</tbody></table></div>" : emptyBox("لا توجد تقييمات بعد", "ابدأ بتقييم أول موظف.")) + "</div>"
    };
  };

  /* ================= التقارير ================= */
  VIEWS.reports = function () {
    var emps = activeEmps();
    var month = S.reportMonth || today().slice(0, 7);
    var att = (S.hr.attendance || []).filter(function (r) { return String(r.date).indexOf(month) === 0; });
    var present = att.filter(function (r) { return r.status === "present" || r.status === "late" || r.status === "remote"; }).length;
    var rate = att.length ? Math.round(present / att.length * 100) : 0;
    var byDept = {};
    emps.forEach(function (e) { var d = deptName(e.department) || "بدون إدارة"; byDept[d] = (byDept[d] || 0) + 1; });
    var parts = Object.keys(byDept).map(function (k) { return { name: k, n: byDept[k] }; }).sort(function (a, b) { return b.n - a.n; });
    var donut = parts.length ? (function () {
      var r = 42, c = 2 * Math.PI * r, off = 0, cols = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--brand-100)"];
      return '<div class="v3-donut-wrap"><svg class="v3-donut" viewBox="0 0 140 140"><circle cx="70" cy="70" r="' + r + '" fill="none" stroke="var(--surface-2)" stroke-width="18"/>' +
        parts.map(function (p, i) {
          var len = c * (p.n / emps.length); var s = '<circle cx="70" cy="70" r="' + r + '" fill="none" stroke="' + cols[i % cols.length] + '" stroke-width="18" stroke-dasharray="' + len.toFixed(1) + " " + (c - len).toFixed(1) + '" stroke-dashoffset="' + (-off).toFixed(1) + '" transform="rotate(-90 70 70)"/>'; off += len; return s;
        }).join("") + '<text x="70" y="74" text-anchor="middle" class="v3-donut-n">' + emps.length + "</text></svg>" +
        '<div class="v3-legend">' + parts.slice(0, 5).map(function (p, i) { return '<div class="v3-leg"><i class="dot c' + (i + 1) + '"></i><span class="nm">' + esc(p.name) + '</span><span class="pc">' + Math.round(p.n / emps.length * 100) + "%</span></div>"; }).join("") + "</div></div>";
    })() : emptyBox("لا توجد بيانات أقسام", "أضف موظفين لإظهار التوزيع.");

    var payByM = {};
    (S.hr.payroll || []).forEach(function (l) { var m = String(l.month); payByM[m] = (payByM[m] || 0) + num(l.net); });
    var mkeys = Object.keys(payByM).sort().slice(-6);
    var payChart = mkeys.length ? '<div class="v3-bars">' + mkeys.map(function (k) {
      var mx = Math.max.apply(null, mkeys.map(function (x) { return payByM[x]; })) || 1;
      return '<div class="v3-bar-col"><span class="v3-bar-val">' + esc(money(payByM[k])) + '</span><span class="v3-bar" style="height:' + Math.max(6, Math.round(payByM[k] / mx * 100)) + '%"></span><span class="v3-bar-lbl">' + esc(monthLabel(k)) + "</span></div>";
    }).join("") + "</div>" : emptyBox("لا توجد دورات رواتب", "تظهر بعد أول دورة.");

    var cards = '<div class="v3-rep-grid">' +
      '<button class="v3-rep" type="button" data-act="report-csv-emp"><b>تقرير الموظفين</b><span>كشف بكل الموظفين وحالتهم</span></button>' +
      '<button class="v3-rep" type="button" data-act="report-csv-att"><b>تقرير الحضور</b><span>سجلات الحضور والغياب للشهر</span></button>' +
      '<button class="v3-rep" type="button" data-act="report-csv-pay"><b>تقرير الرواتب</b><span>الرواتب والبدلات والخصومات</span></button>' +
      '<button class="v3-rep" type="button" data-act="report-csv"><b>ملخص الشهر</b><span>ملخص شامل لـ ' + esc(monthLabel(month)) + "</span></button></div>";

    return {
      title: "التقارير",
      crumb: monthLabel(month),
      primary: '<button class="btn" type="button" data-act="report-csv">تصدير التقرير</button>',
      html: hrGuard() + '<div class="v3-kpis">' +
        kpi({ value: emps.length, label: "إجمالي الموظفين", sub: monthLabel(month), ico: IC.users, tone: "violet" }) +
        kpi({ value: att.length ? rate + "%" : "—", label: "نسبة الحضور", sub: att.length ? (att.length === 1 ? "من سجل واحد فقط" : "من " + D.pl(att.length, "سجل")) : "لا توجد سجلات", ico: IC.check, tone: "teal" }) +
        kpi({ value: payByM[month] ? money(payByM[month]).replace(" ج.م","") : "—", label: "صافي رواتب الشهر (ج.م)", sub: monthLabel(month), ico: IC.wallet, tone: "amber" }) +
        kpi({ value: (S.hr.reviews || []).length, label: "تقييمات مسجلة", sub: "آخر التقييمات", ico: IC.star, tone: "violet" }) + "</div>" +
        '<div class="v3-row two">' + card("توزيع الموظفين على الأقسام", donut) + card("تكلفة الرواتب خلال الأشهر", payChart) + "</div>" +
        '<div class="v3-row">' + card("تقارير جاهزة للتصدير", cards) + "</div>"
    };
  };

  /* ================= الإعدادات ================= */
  VIEWS.settings = function () {
    var rows = S.hr.settings || [];
    function sv(k) { var r = rows.filter(function (x) { return String(x.key) === k; })[0]; return r ? String(r.value || "") : ""; }
    var company = card("معلومات الشركة", '<div class="v3-kv">' +
      '<div><span>اسم الشركة</span><b>' + esc(sv("company.name") || "غير مسجل") + "</b></div>" +
      '<div><span>البريد الإلكتروني</span><b class="ltr">' + esc(sv("company.email") || sv("company.phone") || "غير مسجل") + "</b></div>" +
      '<div><span>الموقع الإلكتروني</span><b>' + esc(sv("company.address") || "غير مسجل") + "</b></div></div>" +
      '<div class="v3-card-foot"><button class="btn small" type="button" data-act="go" data-id="st_company">تعديل بيانات الشركة</button></div>');
    var quick = card("المظهر والهوية", '<div class="v3-kv">' +
      '<div><span>الوضع الحالي</span><b>' + (document.documentElement.getAttribute("data-mode") === "dark" ? "ليلي" : "نهاري") + "</b></div>" +
      '<div><span>لون الواجهة</span><b>' + esc(sv("ui.theme") || "violet") + "</b></div></div>" +
      '<div class="v3-card-foot"><button class="btn small primary" type="button" data-act="go" data-id="st_brand">المظهر والهوية</button></div>');
    var secs = "";
    try { secs = (window.MasarSettingsSections && window.MasarSettingsSections()) || ""; } catch (e) {}
    var links = ["st_company|بيانات المنشأة|الاسم والعنوان والسجل", "st_brand|المظهر والهوية|الألوان والوضع واللوجو", "st_grades|الدرجات|سلّم الدرجات الوظيفية", "leave_policy|سياسة الإجازات|الأنواع والاستحقاق", "payroll|إعدادات الرواتب|التأمينات والضرايب", "permissions|الصلاحيات|الأدوار والشاشات", "st_dash|تخصيص لوحة التحكم|الكروت وترتيبها", "setup|أول تشغيل|خطوات التهيئة"];
    var listCard = card("أقسام الإعدادات", '<div class="v3-set-list">' + links.map(function (s) {
      var p = s.split("|");
      return '<button type="button" class="v3-set-row" data-act="go" data-id="' + p[0] + '"><span class="ico">⚙</span><span class="txt"><b>' + esc(p[1]) + "</b><span>" + esc(p[2]) + "</span></span><span>‹</span></button>";
    }).join("") + "</div>");
    return {
      title: "الإعدادات",
      crumb: "إدارة إعدادات الشركة وتفضيلات النظام",
      primary: '<button class="btn" type="button" data-act="go" data-id="st_brand">معاينة</button>',
      html: hrGuard() + '<div class="v3-row two">' + company + listCard + "</div>" + '<div class="v3-row two">' + quick + card("ساعات العمل", '<div class="v3-kv"><div><span>بداية العمل</span><b>' + esc(sv("work.startTime") || "غير مسجل") + "</b></div><div><span>نهاية العمل</span><b>" + esc(sv("work.endTime") || "غير مسجل") + "</b></div></div><div class=\"v3-card-foot\"><button class=\"btn small\" type=\"button\" data-act=\"go\" data-id=\"shifts\">الورديات</button></div>") + "</div>"
    };
  };

  /* ====== الطبقة العامة: نفس قواعد التركيب لأي شاشة تانية في النظام ====== */
  var V3_VIEWS = { hr_overview: 1, employees: 1, attendance: 1, payroll: 1, candidates: 1, performance: 1, reports: 1, settings: 1 };
  window.MasarV3IsCore = function (v) { return !!V3_VIEWS[v]; };
  window.MasarV3Wrap = function (view, html) {
    if (V3_VIEWS[view]) return html;
    return '<div class="v3-screen v3-generic">' + html + "</div>";
  };
  window.MasarV3Enhance = function (root) {
    if (!root) return;
    var i = 0;
    Array.prototype.forEach.call(root.querySelectorAll(".grid.kpis"), function (g) {
      g.classList.add("v3-kpis");
      try {
        var n = g.children.length, cols = 4;
        if (n > 0 && n <= 4) cols = n; else if (n <= 6) cols = 3;
        if (n) g.style.gridTemplateColumns = "repeat(" + cols + ", minmax(0, 1fr))";
      } catch (e) {}
    });
    Array.prototype.forEach.call(root.querySelectorAll(".kpi"), function (k) {
      if (k.classList.contains("v3-kpi")) return;
      k.classList.add("v3-kpi");
      var GP = ['<path d="M3 3v18h18"/><path d="M7 16v-5M12 16V8M17 16v-9"/>', '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>', '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5"/><path d="M16 12h.01"/>'];
      var ic = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + GP[i % GP.length] + '</svg>';
      var top = document.createElement("div");
      top.className = "v3-kpi-top";
      top.innerHTML = '<span class="v3-kpi-ico ' + ["violet", "teal", "amber"][i % 3] + '">' + ic + "</span>";
      k.insertBefore(top, k.firstChild);
      i++;
      Array.prototype.forEach.call(k.querySelectorAll(".num,.val,.n"), function (e) { e.classList.add("v3-kpi-num"); });
      Array.prototype.forEach.call(k.querySelectorAll(".lbl,.l"), function (e) { e.classList.add("v3-kpi-lbl"); });
      Array.prototype.forEach.call(k.querySelectorAll(".hint"), function (e) { e.classList.add("v3-kpi-sub"); });
    });
    Array.prototype.forEach.call(root.querySelectorAll(".card"), function (c) { c.classList.add("v3-card"); });
    Array.prototype.forEach.call(root.querySelectorAll(".card-head"), function (c) { c.classList.add("v3-card-head"); });
    Array.prototype.forEach.call(root.querySelectorAll(".empty"), function (c) {
      c.classList.add("v3-empty");
      if (!c.querySelector("svg")) {
        var box = document.createElement("div");
        box.className = "v3-empty-ico";
        box.innerHTML = '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/><path d="M8 13h8M8 16h5"/></svg>';
        c.insertBefore(box, c.firstChild);
      }
    });
    /* ترقيم أي جدول كبير (أكتر من 80 صف) — نفس الشكل والبيانات، 50 صف في الصفحة */
    try {
      window.__masarPages = window.__masarPages || {};
      Array.prototype.forEach.call(root.querySelectorAll("table.data"), function (tbl, ti) {
        var tb = tbl.querySelector("tbody");
        if (!tb) return;
        var trs = Array.prototype.slice.call(tb.querySelectorAll("tr"));
        if (trs.length <= 80) return;
        var key = "t" + ti + "_" + trs.length;
        window.__masarPages[key] = trs;
        var size = 50;
        function show(p) {
          trs.forEach(function (tr, i) { tr.style.display = (i >= p * size && i < (p + 1) * size) ? "" : "none"; });
          var pg = tbl.__pager;
          if (pg) {
            var pages = Math.ceil(trs.length / size);
            pg.innerHTML = '<span class="small muted">صفحة ' + (p + 1) + " من " + pages + " · " + trs.length + ' صف</span> ' +
              '<button class="btn small" type="button" data-mp="' + key + '" data-p="' + (p - 1) + '"' + (p <= 0 ? " disabled" : "") + '>السابق</button> ' +
              '<button class="btn small" type="button" data-mp="' + key + '" data-p="' + (p + 1) + '"' + (p >= pages - 1 ? " disabled" : "") + '>التالي</button>';
          }
        }
        var pager = document.createElement("div");
        pager.className = "file-actions";
        pager.style.cssText = "justify-content:flex-start;gap:8px;margin-top:10px";
        tbl.__pager = pager;
        tbl.parentNode.insertBefore(pager, tbl.nextSibling);
        show(0);
      });
    } catch (e) {}
    if (window.MasarLocalizeDates) window.MasarLocalizeDates(root);
    /* شيل أي عنوان جوه المحتوى مكرر عنوان الصفحة */
    try {
      var pt = (document.getElementById("pageTitle") && document.getElementById("pageTitle").textContent || "").trim();
      if (pt) Array.prototype.forEach.call(root.querySelectorAll(".card-head h2, .card-head h3, .page-head h1, .page-head h2, .page-head h3, h2.v3-dup, h3.v3-dup"), function (h) {
        if ((h.textContent || "").trim() === pt) h.style.display = "none";
      });
    } catch (e) {}
  };

  /* توطين حقول التاريخ: dd/mm/yyyy في الواجهة والقيمة ISO في الكود */
  function locDates(root) {
    if (!root || !root.querySelectorAll) return;
    Array.prototype.forEach.call(root.querySelectorAll('input[type="date"]'), function (inp) {
      if (inp.__loc) return;
      inp.__loc = 1;
      var iso = inp.value || "";
      var nativeSet = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      inp.type = "text";
      inp.setAttribute("placeholder", "يوم/شهر/سنة");
      inp.setAttribute("inputmode", "numeric");
      inp.setAttribute("dir", "ltr");
      inp.classList.add("date-loc");
      function show(v) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || ""); return m ? m[3] + "/" + m[2] + "/" + m[1] : ""; }
      nativeSet.call(inp, show(iso));
      Object.defineProperty(inp, "value", {
        configurable: true,
        get: function () { return iso; },
        set: function (v) { iso = String(v || ""); nativeSet.call(inp, show(iso)); }
      });
      inp.addEventListener("input", function () {
        var d = inp.value.replace(/[^\d]/g, "").slice(0, 8);
        var out = d.length > 4 ? d.slice(0, 2) + "/" + d.slice(2, 4) + "/" + d.slice(4) : d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d;
        nativeSet.call(inp, out);
        iso = d.length === 8 ? d.slice(4, 8) + "-" + d.slice(2, 4) + "-" + d.slice(0, 2) : "";
      });
    });
  }
  window.MasarLocalizeDates = locDates;
  try {
    var mo = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        Array.prototype.forEach.call(m.addedNodes || [], function (n) { if (n.nodeType === 1) locDates(n); });
      });
    });
    if (document.body) mo.observe(document.body, { childList: true, subtree: true });
    else document.addEventListener("DOMContentLoaded", function () { mo.observe(document.body, { childList: true, subtree: true }); });
    locDates(document);
  } catch (e) {}
})();

(function () {
  document.addEventListener("click", function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest("[data-mp]") : null;
    if (!btn) return;
    ev.preventDefault();
    var key = btn.getAttribute("data-mp"), p = Number(btn.getAttribute("data-p"));
    var trs = (window.__masarPages || {})[key];
    if (!trs) return;
    var size = 50, pages = Math.ceil(trs.length / size);
    if (p < 0 || p >= pages) return;
    trs.forEach(function (tr, i) { tr.style.display = (i >= p * size && i < (p + 1) * size) ? "" : "none"; });
    var pager = btn.parentNode;
    pager.innerHTML = '<span class="small muted">صفحة ' + (p + 1) + " من " + pages + " · " + trs.length + ' صف</span> ' +
      '<button class="btn small" type="button" data-mp="' + key + '" data-p="' + (p - 1) + '"' + (p <= 0 ? " disabled" : "") + '>السابق</button> ' +
      '<button class="btn small" type="button" data-mp="' + key + '" data-p="' + (p + 1) + '"' + (p >= pages - 1 ? " disabled" : "") + '>التالي</button>';
  });
})();
