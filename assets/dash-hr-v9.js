/* ============================================================
   مسار — وحدات نظام HR: الموظفين، الحضور والإجازات، الإدارات
   كل حاجة هنا بتقرا وتكتب في شيتات حقيقية عبر hrData/saveEmployee/
   saveAttendance/saveLeave. الوحدات اللي لسه محتاجة تخزين بتظهر
   بحالة صريحة «المرحلة الثانية» مش ببيانات وهمية.
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  var S = D.S, esc = D.esc, num = D.num, money = D.money;
  var VIEWS = D.VIEWS, A = window.DashActions;

  var DOC_TYPES = { contract: "عقد", certificate: "شهادة", id: "هوية", policy: "سياسة", warning: "إنذار", other: "مستند" };
  var STATUS = { present: "حاضر", late: "متأخر", absent: "غائب", leave: "إجازة", holiday: "عطلة", remote: "عن بُعد", permission: "إذن", mission: "مأمورية" };
  var LEAVE_TYPE = { annual: "سنوية", sick: "مرضية", unpaid: "بدون راتب", casual: "عارضة", maternity: "وضع" };
  var EMP_STATUS = { active: "على رأس العمل", on_leave: "في إجازة", ended: "انتهى" };

  function today() { return D.todayISO ? D.todayISO() : new Date().toISOString().slice(0, 10); }
  /* الموظف ممكن يتجاب بالـid أو بالكود أو بالرقم القومي — كلهم كنص بعد trim،
     لأن الشيت مش مضمون إن فيه عمود id */
  function empById(id) {
    if (id === undefined || id === null || id === "") return null;
    var key = String(id).trim();
    var list = S.hr.employees || [];
    var hit = list.filter(function (e) { return String(e.id || "").trim() === key; })[0];
    if (hit) return hit;
    hit = list.filter(function (e) { return String(e.code || "").trim() === key; })[0];
    if (hit) return hit;
    hit = list.filter(function (e) { return String(e.nationalId || "").trim() === key; })[0];
    return hit || null;
  }
  /* صلاحيات الجلسة: الباك-إند بيرجّعها في hrData، والمالك عنده '*' */
  function canDo(group) {
    var perms = (S.hr && S.hr.myPermissions) || ["*"];
    return perms.indexOf("*") >= 0 || perms.indexOf(group) >= 0;
  }
  if (window.D) window.D.canDo = canDo;

  function deptName(id) {
    var d = (S.hr.departments || []).filter(function (x) { return x.id === id; })[0];
    return d ? d.name : "";
  }
  function attOf(empId, date) {
    return (S.hr.attendance || []).filter(function (r) {
      return r.employeeId === empId && String(r.date).slice(0, 10) === String(date).slice(0, 10);
    })[0] || null;
  }
  function leaveDays(l) { return num(l.days) || 1; }
  function pendingLeaves() { return (S.hr.leaves || []).filter(function (l) { return l.status === "pending"; }); }
  function activeEmployees() { return (S.hr.employees || []).filter(function (e) { return e.status !== "ended"; }); }
  function onLeaveToday(date) {
    var d = date || today();
    return (S.hr.leaves || []).filter(function (l) {
      return l.status === "approved" && String(l.fromDate) <= d && String(l.toDate) >= d;
    }).length;
  }
  function contractsEnding(days) {
    var limit = new Date(Date.now() + (days || 45) * 86400000).toISOString().slice(0, 10);
    var now = today();
    return activeEmployees().filter(function (e) {
      return e.contractEnd && String(e.contractEnd).slice(0, 10) >= now && String(e.contractEnd).slice(0, 10) <= limit;
    });
  }

  function hrGuard() {
    if (!S.hrError) return "";
    return '<div class="notice" style="margin-bottom:14px">' +
      "بيانات الموظفين مش متاحة: <b>" + esc(S.hrError) + "</b><br>" +
      "ركّب نسخة <b>apps-script/Code.gs</b> المحدّثة مرة واحدة (الإعدادات ← Apps Script ← الصق الملف ← Deploy ← New version). بيانات التوظيف القديمة زي ما هي.</div>";
  }


  /* ---------------- نظرة عامة ---------------- */
  VIEWS.hr_overview = function () {
    var emps = activeEmployees();
    var todayStr = today();
    var present = (S.hr.attendance || []).filter(function (r) {
      return String(r.date).slice(0, 10) === todayStr && (r.status === "present" || r.status === "late" || r.status === "remote");
    }).length;
    var absent = (S.hr.attendance || []).filter(function (r) {
      return String(r.date).slice(0, 10) === todayStr && r.status === "absent";
    }).length;
    var pending = pendingLeaves().length;
    var ending = contractsEnding(45);
    var openJobs = (S.jobs || []).filter(function (j) { return j.status === "open"; }).length;

    var kpis = [
      { n: emps.length, l: "موظفين على رأس العمل", h: (S.hr.employees || []).length + " إجمالي الملفات", go: "employees" },
      { n: onLeaveToday(todayStr), l: "في إجازة النهاردة", h: "إجازات معتمدة", go: "attendance" },
      { n: present, l: "حضروا النهاردة", h: absent ? absent + " غايب" : "مفيش غياب مسجل", go: "attendance" },
      { n: pending, l: "طلبات إجازة معلقة", h: pending ? "محتاجة قرار" : "مفيش معلق", go: "attendance" },
      { n: ending.length, l: "عقود بتنتهي قريب", h: "خلال 45 يوم", go: "employees" },
      { n: openJobs, l: "وظائف مفتوحة", h: D.pl((S.candidates || []).length, "مرشح"), go: "jobs" }
    ];
    var kpiHTML = kpis.map(function (k) {
      return '<button class="kpi" data-act="go" data-id="' + k.go + '" style="text-align:start;position:relative">' +
        '<div class="num">' + k.n + '</div><div class="lbl">' + esc(k.l) + '</div>' +
        '<div class="hint">' + esc(k.h) + "</div></button>";
    }).join("");

    var alerts = [];
    if (pending) alerts.push("فيه " + D.pl(pending, "طلب") + " إجازة مستنية قرارك.");
    if (ending.length) alerts.push(ending.length + " عقد قرب ينتهي: " + ending.slice(0, 3).map(function (e) { return e.name; }).join("، "));
    if (!(S.hr.employees || []).length) alerts.push("لسه مفيش ملفات موظفين — ابدأ بإضافة أول موظف.");

    var quick = '<div class="grid two" style="margin-top:14px">' +
      '<div class="card"><div class="card-head"><h2>محتاج انتباهك</h2></div>' +
        (alerts.length ? '<ul class="small" style="line-height:2">' + alerts.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + "</ul>"
          : '<p class="small muted">كل حاجة تحت السيطرة.</p>') +
      "</div>" +
      '<div class="card"><div class="card-head"><h2>اختصارات</h2></div>' +
        '<div class="file-actions" style="justify-content:flex-start">' +
          '<button class="btn small primary" data-act="new-employee">موظف جديد</button>' +
          '<button class="btn small" data-act="go" data-id="attendance">تسجيل حضور النهاردة</button>' +
          '<button class="btn small" data-act="go" data-id="candidates">مراجعة المرشحين</button>' +
        "</div></div>" +
      "</div>";

    var pend = pendingLeaves().slice(0, 6);
    var pendCard = '<div class="card"><div class="card-head"><h2>إجازات مستنية قرار</h2><span class="spacer"></span>' +
      '<button class="btn small" data-act="go" data-id="attendance">الكل</button></div>' +
      (pend.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>النوع</th><th>من</th><th>إلى</th><th>أيام</th><th></th></tr></thead><tbody>' +
        pend.map(function (l) {
          var e = empById(l.employeeId);
          return "<tr><td>" + esc(e ? e.name : (l.employeeName || "—")) + "</td><td>" + esc(LEAVE_TYPE[l.type] || l.type) +
            "</td><td>" + esc(D.fmtDate(l.fromDate)) + "</td><td>" + esc(D.fmtDate(l.toDate)) +
            "</td><td>" + leaveDays(l) + "</td><td>" + leaveActions(l) + "</td></tr>";
        }).join("") + "</tbody></table></div>"
        : '<p class="small muted">مفيش إجازات مستنية قرار.</p>') + "</div>";

    var logs = (S.logs || []).slice(0, 7);
    var logCard = '<div class="card"><div class="card-head"><h2>آخر النشاط</h2></div>' +
      (logs.length ? logs.map(function (g) {
        return '<div style="padding:8px 0;border-bottom:1px solid var(--line)"><b>' + esc(g.candidateName || "") + "</b> " +
          esc(g.note || "") + '<div class="small muted">' + esc(D.fmtDateTime(g.createdAt)) + "</div></div>";
      }).join("") : '<p class="small muted">مفيش نشاط مسجل.</p>') + "</div>";

    /* حضور النهاردة */
    var todayRows = emps.map(function (e) {
      var rec = attOf(e.id, todayStr);
      var st = rec ? rec.status : "";
      var label = st ? (STATUS[st] || st) : "لسه مسجلش";
      var cls = st === "absent" ? "bad" : st === "late" ? "warn" : st ? "ok" : "";
      return '<div class="mini-row"><span class="who"><span class="av">' + esc((e.name || "؟").trim().charAt(0)) + "</span>" +
        '<span class="truncate">' + esc(e.name) + "</span></span>" +
        '<span class="badge ' + cls + '">' + esc(label) + "</span></div>";
    }).join("");
    var todayCard = '<div class="card"><div class="card-head"><h2>حضور النهاردة</h2><span class="spacer"></span>' +
        '<button class="btn small" data-act="go" data-id="attendance">السجل</button></div>' +
      (emps.length ? '<div class="mini-list cols3">' + todayRows + "</div>"
        : '<p class="small muted">مفيش موظفين على رأس العمل.</p>') + "</div>";

    /* توزيع الإدارات */
    var byDept = {};
    emps.forEach(function (e) { var d = deptName(e.department) || "بدون إدارة"; byDept[d] = (byDept[d] || 0) + 1; });
    var maxDept = Object.keys(byDept).reduce(function (m, k) { return Math.max(m, byDept[k]); }, 0) || 1;
    var deptBars = Object.keys(byDept).sort(function (a, b) { return byDept[b] - byDept[a]; }).map(function (k) {
      return '<div class="bar-row"><span class="bar-name">' + esc(k) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="width:' + Math.round(byDept[k] / maxDept * 100) + '%"></span></span>' +
        '<span class="bar-num">' + byDept[k] + "</span></div>";
    }).join("");
    var deptCard = '<div class="card"><div class="card-head"><h2>توزيع الموظفين</h2><span class="spacer"></span>' +
        '<button class="btn small" data-act="go" data-id="reports">التقارير</button></div>' +
      (deptBars ? '<div class="bars two">' + deptBars + "</div>" : (window.MasarSetupHint ? window.MasarSetupHint("مفيش إدارات مسجلة", 1) : '<p class="small muted">مفيش إدارات مسجلة.</p>')) + "</div>";


    /* حضور آخر 7 أيام — من سجلات الحضور الحقيقية بس، ولو مفيش سجل بنعرض حالة فاضية */
    var days = [];
    for (var di = 6; di >= 0; di--) {
      var dd = new Date(); dd.setDate(dd.getDate() - di);
      var ds = dd.getFullYear() + "-" + ("0" + (dd.getMonth() + 1)).slice(-2) + "-" + ("0" + dd.getDate()).slice(-2);
      var cnt = (S.hr.attendance || []).filter(function (r) {
        return String(r.date).slice(0, 10) === ds && (r.status === "present" || r.status === "late" || r.status === "remote");
      }).length;
      days.push({ d: ds, n: cnt, lbl: D.fmtDate ? D.fmtDate(ds) : ds });
    }
    var anyAtt = days.some(function (x) { return x.n > 0; });
    var weekCard;
    if (!anyAtt) {
      weekCard = '<div class="card"><div class="card-head"><h2>الحضور هذا الأسبوع</h2></div>' +
        '<div class="empty"><strong>لا توجد سجلات حضور بعد</strong>يظهر الرسم بعد أول يوم عمل مسجّل.</div></div>';
    } else {
      var w = 560, h = 150, pad = 24, mx = Math.max.apply(null, days.map(function (x) { return x.n; })) || 1;
      var pts = days.map(function (x, i) { return (pad + i * (w - pad * 2) / 6).toFixed(1) + "," + (h - pad - (x.n / mx) * (h - pad * 2)).toFixed(1); });
      var svg = '<svg class="att-chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="حضور آخر 7 أيام">' +
        '<line class="grid" x1="0" y1="' + (h - pad) + '" x2="' + w + '" y2="' + (h - pad) + '"/>' +
        '<polygon class="area" points="' + pad + "," + (h - pad) + " " + pts.join(" ") + " " + (w - pad) + "," + (h - pad) + '"/>' +
        '<polyline class="line" points="' + pts.join(" ") + '"/>' +
        pts.map(function (p, i) { var xy = p.split(","); return '<circle class="dot" cx="' + xy[0] + '" cy="' + xy[1] + '" r="4"/><text x="' + xy[0] + '" y="' + (h - 6) + '" text-anchor="middle">' + esc(days[i].lbl) + "</text>"; }).join("") +
        "</svg>";
      weekCard = '<div class="card"><div class="card-head"><h2>الحضور هذا الأسبوع</h2><span class="hint">عدد الحضور لكل يوم</span></div>' + svg + "</div>";
    }

    var extra = '<div class="grid two" style="margin-top:14px">' + pendCard + logCard + "</div>" +
      '<div class="wide-row">' + weekCard + "</div>" + '<div class="wide-row">' + todayCard + "</div>" + '<div class="wide-row">' + deptCard + "</div>";

    return { title: "نظرة عامة", crumb: D.fmtDateTime(new Date().toISOString()), html: hrGuard() + '<div class="grid kpis">' + kpiHTML + "</div>" + quick + extra };
  };

  /* ---------------- الموظفين ---------------- */
  function empFiltered() {
    var f = S.empFilters || (S.empFilters = { q: "", dept: "", status: "" });
    var q = f.q.trim().toLowerCase();
    return (S.hr.employees || []).filter(function (e) {
      if (f.dept && e.department !== f.dept) return false;
      if (f.status && e.status !== f.status) return false;
      if (q) {
        var hay = [e.name, e.code, e.phone, e.email, e.jobTitle, deptName(e.department)].join(" ").toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    }).sort(function (a, b) { return cmpEmp(a, b); });
  }

  /* ---------- فرز الأعمدة: مفتاح واحد + اتجاه، والعمود الظاهر بيوضح الاتجاه ---------- */
  var EMP_SORTABLE = { name: "الموظف", jobTitle: "المسمى", department: "الإدارة", hireDate: "تاريخ التعيين", contractEnd: "نهاية العقد", status: "الحالة" };
  function empSort() {
    var s = S.empSort;
    if (!s || !EMP_SORTABLE[s.key]) return { key: "name", dir: "asc" };
    return s;
  }
  function cmpEmp(a, b) {
    var s = empSort(), k = s.key, dir = s.dir === "desc" ? -1 : 1;
    function val(e) {
      if (k === "department") return deptName(e.department) || "";
      if (k === "name" || k === "jobTitle") return String(e[k] || "");
      return String(e[k] || "");
    }
    var av = val(a), bv = val(b), r;
    if (k === "hireDate" || k === "contractEnd") r = av.localeCompare(bv);
    else r = av.localeCompare(bv, "ar");
    if (!r) r = String(a.name || "").localeCompare(String(b.name || ""), "ar");
    return r * dir;
  }
  /* روابط الملف: كل واحد بيفتح الشاشة مفلترة على الموظف */
  A["emp-goto"] = function (target, act, ev) {
    var el = (ev && (ev.currentTarget || ev.target));
    var emp = el && el.getAttribute ? el.getAttribute("data-emp") : "";
    S.empFocus = emp || "";
    D.setView(target);
  };
  A["emp-focus-clear"] = function () { S.empFocus = ""; D.render(); };

  /* تصدير كل الموظفين المفلترين (مش الصفحة الحالية) كملف xlsx */
  A["export-employees"] = function () {
    var list = empFiltered();
    var headers = ["الكود", "الاسم", "الرقم القومي", "المسمى", "الإدارة", "الدرجة", "الموبايل", "الإيميل",
      "تاريخ التعيين", "نوع العقد", "نهاية العقد", "الراتب الأساسي", "البدلات", "رقم التأمينات", "الحالة"];
    var rows = list.map(function (e) {
      return [e.code || "", e.name || "", e.nationalId || "", e.jobTitle || "", deptName(e.department) || "",
        e.grade || "", e.phone || "", e.email || "", e.hireDate || "", e.contractType || "", e.contractEnd || "",
        num(e.basicSalary) || 0, num(e.allowances) || 0, e.insuranceNo || "", EMP_STATUS[e.status] || e.status || ""];
    });
    if (!D.xlsxDownload) { D.toast("التصدير مش متاح", true); return; }
    D.xlsxDownload("masar-employees-" + today() + ".xlsx", "الموظفين", headers, rows);
  };

  A["emp-page"] = function (id) { S.empPage = Number(id) || 1; D.render(); };
  A["emp-sort"] = function (id) {
    var s = empSort();
    if (s.key === id) s.dir = s.dir === "asc" ? "desc" : "asc";
    else s = { key: id, dir: "asc" };
    S.empSort = s;
    S.empPage = 1;
    D.render();
  };

  var EMP_PAGE_SIZE = 25;
  function empPager(page, pages, total) {
    if (pages <= 1) return "";
    var btn = function (n, label, dis) {
      return '<button class="btn small' + (n === page ? " primary" : "") + '" type="button" data-act="emp-page" data-id="' + n + '"' +
        (dis ? " disabled" : "") + ">" + label + "</button>";
    };
    var out = [btn(page - 1, "السابق", page <= 1)];
    var from = Math.max(1, page - 2), to = Math.min(pages, from + 4);
    for (var i = from; i <= to; i++) out.push(btn(i, String(i)));
    out.push(btn(page + 1, "التالي", page >= pages));
    return '<div class="pager" role="navigation" aria-label="صفحات الموظفين">' + out.join("") +
      '<span class="small muted">صفحة ' + page + " من " + pages + " · " + D.pl(total, "موظف") + "</span></div>";
  }

  VIEWS.employees = function () {
    var list = empFiltered();
    var pages = Math.max(1, Math.ceil(list.length / EMP_PAGE_SIZE));
    var page = Math.min(Math.max(1, Number(S.empPage) || 1), pages);
    S.empPage = page;
    var pageList = list.slice((page - 1) * EMP_PAGE_SIZE, page * EMP_PAGE_SIZE);
    var f = S.empFilters || { q: "", dept: "", status: "" };
    var deptOpts = '<option value="">كل الإدارات</option>' + (S.hr.departments || []).map(function (d) {
      return '<option value="' + esc(d.id) + '"' + (f.dept === d.id ? " selected" : "") + ">" + esc(d.name) + "</option>";
    }).join("");
    var statusOpts = '<option value="">كل الحالات</option>' + Object.keys(EMP_STATUS).map(function (k) {
      return '<option value="' + k + '"' + (f.status === k ? " selected" : "") + ">" + EMP_STATUS[k] + "</option>";
    }).join("");

    var rows = pageList.map(function (e) {
      return '<tr data-act="open-employee" data-id="' + esc(e.id || e.code || "") + '">' +
        '<td><div class="truncate" style="font-weight:700" title="' + esc(e.name) + '">' + esc(e.name) + '</div>' +
          '<div class="cell-sub ltr">' + esc(e.code || "") + " · " + esc(e.phone || "") + "</div></td>" +
        "<td>" + esc(e.jobTitle || "—") + "</td>" +
        "<td>" + esc(deptName(e.department) || "—") + "</td>" +
        "<td>" + (e.hireDate ? esc(D.fmtDate(e.hireDate)) : "—") + "</td>" +
        "<td>" + (e.contractEnd ? esc(D.fmtDate(e.contractEnd)) : "—") + "</td>" +
        '<td><span class="badge ' + (e.status === "active" ? "ok" : e.status === "on_leave" ? "warn" : "") + '">' + esc(EMP_STATUS[e.status] || e.status || "—") + "</span></td></tr>";
    }).join("");

    var cards = pageList.map(function (e) {
      return '<div class="mobile-card" data-act="open-employee" data-id="' + esc(e.id || e.code || "") + '">' +
        '<div class="mc-top"><div class="mc-name truncate">' + esc(e.name) + '</div><span class="spacer"></span>' +
        '<span class="badge ' + (e.status === "active" ? "ok" : "") + '">' + esc(EMP_STATUS[e.status] || "—") + "</span></div>" +
        '<div class="cell-sub">' + esc(e.jobTitle || "") + " · " + esc(deptName(e.department) || "") + "</div>" +
        '<div class="mc-meta"><span class="ltr">' + esc(e.phone || "") + "</span>" +
        (e.hireDate ? "<span>من " + esc(D.fmtDate(e.hireDate)) + "</span>" : "") + "</div></div>";
    }).join("");

    return {
      title: "الموظفين",
      crumb: "",
      html: hrGuard() + '<div class="card">' +
          '<div class="result-line" style="margin-bottom:10px"><span>' +
            (list.length ? list.length + " من " + D.pl((S.hr.employees || []).length, "موظف")
                         : "مفيش نتائج مطابقة — جرّب كلمة تانية أو امسح الفلاتر") +
          "</span>" +
          '<span class="spacer"></span>' +
          '<button class="btn small" data-act="export-menu" type="button">تصدير</button>' +
          '<button class="btn small" data-act="import-employees" type="button">استيراد CSV</button>' +
          '<button class="btn small primary" data-act="new-employee" type="button">موظف جديد</button></div>' +
        '<div class="toolbar">' +
          '<div class="field grow"><label for="eq">بحث</label><input class="input" id="eq" type="search" value="' + esc(f.q) + '" placeholder="اسم، كود، موبايل…"></div>' +
          '<div class="field"><label for="ed">الإدارة</label><select class="select" id="ed">' + deptOpts + "</select></div>" +
          '<div class="field"><label for="es">الحالة</label><select class="select" id="es">' + statusOpts + "</select></div>" +
        "</div>" +
        "</div>" +
        (list.length
          ? '<div class="table-wrap" style="margin-top:14px"><table class="data"><thead><tr>' +
              Object.keys(EMP_SORTABLE).map(function (k) {
                var cur = empSort(), on = cur.key === k;
                var aria = on ? (cur.dir === "asc" ? "ascending" : "descending") : "none";
                var mark = on ? (cur.dir === "asc" ? " ▲" : " ▼") : "";
                return '<th aria-sort="' + aria + '"><button type="button" class="th-sort' + (on ? " on" : "") +
                  '" data-act="emp-sort" data-id="' + k + '" title="اضغط للفرز حسب ' + esc(EMP_SORTABLE[k]) + '">' +
                  esc(EMP_SORTABLE[k]) + '<span aria-hidden="true">' + mark + "</span></button></th>";
              }).join("") +
            "</tr></thead><tbody>" + rows + "</tbody></table></div>" + empPager(page, pages, list.length) +
            '<div class="mobile-cards" style="margin-top:14px">' + cards + "</div>"
          : '<div class="empty" style="margin-top:14px"><strong>مفيش موظفين لسه</strong>ابدأ بإضافة أول ملف موظف.</div>'),
      after: function () {
        var q = document.getElementById("eq"), t;
        Array.prototype.forEach.call(document.querySelectorAll("table.data thead th"), function (th) {
        th.addEventListener("click", function (ev) {
          if (ev.target.closest && ev.target.closest(".th-sort")) return;
          var b = th.querySelector(".th-sort");
          if (b) b.click();
        });
      });
      q.addEventListener("input", function () {
          clearTimeout(t);
          t = setTimeout(function () {
            S.empFilters.q = q.value; S.empPage = 1; D.render();
            var el = document.getElementById("eq");
            if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
          }, 220);
        });
        document.getElementById("ed").addEventListener("change", function (e) { S.empFilters.dept = e.target.value; S.empPage = 1; D.render(); });
        document.getElementById("es").addEventListener("change", function (e) { S.empFilters.status = e.target.value; S.empPage = 1; D.render(); });
      }
    };
  };

  /* ---------------- ملف الموظف ---------------- */
  /* اختيار موظف بدل شاشة ميتة: بحث + أول 50 موظف + رجوع للقائمة */
  function empPickerView(lookedFor) {
    var q = String(S.empPickQ || "").trim();
    var list = (S.hr.employees || []).filter(function (x) { return String(x.status) !== "ended"; });
    if (q) {
      list = list.filter(function (x) {
        return [x.name, x.code, x.nationalId, x.phone].join(" ").toLowerCase().indexOf(q.toLowerCase()) >= 0;
      });
    }
    var shown = list.slice(0, 50);
    return {
      title: "ملف الموظف",
      crumb: "اختر موظف",
      html: '<div class="card"><div class="card-head"><h2>اختار الموظف</h2></div>' +
        (lookedFor ? '<p class="small muted">دوّرت على: <bdi dir="ltr">' + esc(String(lookedFor)) + "</bdi> — مش موجود في قائمة الموظفين الحالية.</p>" : "") +
        '<div class="field" style="margin:12px 0"><label for="pickQ">بحث بالاسم أو الكود أو الرقم القومي</label>' +
          '<input class="input" id="pickQ" type="search" value="' + esc(q) + '" placeholder="اكتب اسم أو كود"></div>' +
        '<div class="file-actions" style="flex-wrap:wrap">' +
          '<button class="btn small" type="button" data-act="go" data-id="employees">ارجع لقائمة الموظفين</button></div>' +
        '<div class="table-wrap" style="margin-top:12px">' + (shown.length
          ? '<table class="data"><thead><tr><th>الموظف</th><th>الكود</th><th>المسمى</th><th>الإدارة</th></tr></thead><tbody>' +
            shown.map(function (x) {
              return '<tr data-act="open-employee" data-id="' + esc(x.id || x.code) + '" style="cursor:pointer">' +
                "<td><b>" + esc(x.name) + "</b></td><td class=ltr>" + esc(x.code || "—") + "</td>" +
                "<td>" + esc(x.jobTitle || "—") + "</td><td>" + esc(deptName(x.department) || "—") + "</td></tr>";
            }).join("") + "</tbody></table>"
          : '<div class="empty"><strong>مفيش موظف بالاسم ده</strong>جرّب كلمة تانية أو ارجع للقائمة.</div>') +
        "</div>" +
        (list.length > 50 ? '<p class="small muted">بيظهر أول 50 من ' + list.length + " — اكتب في البحث للوصول لباقي الفريق.</p>" : "") +
        "</div>",
      after: function () {
        var el = document.getElementById("pickQ");
        if (el) {
          el.addEventListener("input", function () { S.empPickQ = el.value; D.render(); });
          el.focus();
        }
      }
    };
  }

  function serviceLabel(hireDate) {
    var s = String(hireDate || "").slice(0, 10);
    if (!s) return "—";
    var a = new Date(s + "T00:00:00"), b = new Date(today() + "T00:00:00");
    if (isNaN(a.getTime())) return "—";
    var months = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
    if (b.getDate() < a.getDate()) months -= 1;
    if (months < 0) return "—";
    var y = Math.floor(months / 12), m = months % 12;
    if (!y) return D.pl(m, "شهر");
    return D.pl(y, "سنة") + (m ? " و" + D.pl(m, "شهر") : "");
  }

  VIEWS.employee = function () {
    var e = empById(S.sel);
    if (!e) return empPickerView(S.sel);
    var month = today().slice(0, 7);
    var att = (S.hr.attendance || []).filter(function (r) { return r.employeeId === e.id && String(r.date).indexOf(month) === 0; });
    var counts = {};
    att.forEach(function (r) { counts[r.status] = (counts[r.status] || 0) + 1; });
    var leaves = (S.hr.leaves || []).filter(function (l) { return l.employeeId === e.id; });
    var annualUsed = leaves.filter(function (l) { return l.type === "annual" && l.status === "approved" && String(l.fromDate).indexOf(today().slice(0, 4)) === 0; })
      .reduce(function (a, l) { return a + leaveDays(l); }, 0);

    var kv = function (label, val) {
      var v = String(val == null ? "" : val).trim();
      return "<dt>" + esc(label) + "</dt><dd>" + (v && v !== "—" ? esc(v) : '<span class="kv-empty">مش مسجل</span>') + "</dd>";
    };

    var summary = '<div class="card"><div class="card-head"><h3>البيانات</h3><span class="spacer"></span>' +
        '<button class="btn small" data-act="edit-employee" data-id="' + esc(e.id) + '">تعديل</button></div>' +
      '<div class="kv">' +
        kv("المسمى", e.jobTitle) + kv("الإدارة", deptName(e.department)) + kv("الدرجة", e.grade) +
        kv("تاريخ التعيين", e.hireDate ? D.fmtDate(e.hireDate) : "") + kv("نوع العقد", e.contractType) +
        kv("نهاية العقد", e.contractEnd ? D.fmtDate(e.contractEnd) : "") +
        kv("الراتب الأساسي", money(e.basicSalary)) + kv("البدلات", money(e.allowances)) +
      "</div>" +
      '<details class="extra-data"><summary>بيانات إضافية — الكود، الرقم القومي، التأمينات، الاتصال</summary>' +
        '<div class="kv">' + kv("الكود", e.code) + kv("الرقم القومي", D.mask(e.nationalId)) + kv("التأمينات", D.mask(e.insuranceNo)) +
        kv("الموبايل", e.phone) + kv("الإيميل", e.email) + kv("العنوان", e.address) + "</div>" +
      "</details></div>" +
      '<div class="card"><div class="card-head"><h3>إجازات السنة</h3></div>' +
        '<div class="kv"><dt>سنوية مستخدمة</dt><dd>' + D.pl(annualUsed, "يوم") + "</dd>" +
        "<dt>الرصيد التقديري</dt><dd>" + D.pl(Math.max(0, 21 - annualUsed), "يوم") + "</dd></div>" +
        '<p class="small muted" style="margin:8px 0 0">الرصيد محسوب على أساس 21 يوم سنويًا؛ هيتظبط من الإعدادات في المرحلة الثانية.</p></div>';

    var monthName = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"][Number(month.slice(5, 7)) - 1] + " " + month.slice(0, 4);
    var attCard = '<div class="card"><div class="card-head"><h3>حضور الشهر</h3><span class="hint">' + esc(monthName) + "</span></div>" +
      '<div class="bars">' + Object.keys(STATUS).map(function (k) {
        var n = counts[k] || 0;
        var pct = att.length ? Math.round(n / att.length * 100) : 0;
        return '<div class="bar-row"><span class="muted">' + STATUS[k] + '</span><span class="bar"><i style="width:' + pct + '%"></i></span><b class="small">' + n + "</b></div>";
      }).join("") + "</div></div>";

    var objs = (S.hr.objectives || []).filter(function (o) { return o.employeeId === e.id; });
    var OBJ_STATUS_LABEL = { not_started: "لسه مبدئي", in_progress: "شغال عليه", done: "خلص", at_risk: "في خطر" };
    var objCard = '<div class="card"><div class="card-head"><h3>الأهداف</h3><span class="spacer"></span>' +
      '<button class="btn small" data-act="new-objective" data-id="' + esc(e.id) + '">هدف جديد</button></div>' +
      (objs.length ? '<div class="bars">' + objs.map(function (o) {
        return '<div class="bar-row" data-act="edit-objective" data-id="' + esc(o.id) + '" style="cursor:pointer">' +
          '<span class="muted truncate" style="max-width:38%" title="' + esc(o.title) + '">' + esc(o.title) + "</span>" +
          '<span class="bar"><i style="width:' + Math.max(0, Math.min(100, num(o.progress))) + '%"></i></span>' +
          '<b class="small">' + num(o.progress) + "%</b></div>" +
          '<div class="cell-sub" style="margin:-4px 0 8px">' + esc(o.target ? "المستهدف: " + o.target : "") +
          (o.weight ? " · وزن " + num(o.weight) + "%" : "") +
          (o.dueDate ? " · " + esc(D.fmtDate(o.dueDate)) : "") +
          " · " + esc(OBJ_STATUS_LABEL[o.status] || o.status) + "</div>";
      }).join("") + "</div>" : '<p class="small muted">مفيش أهداف مسجلة للموظف ده.</p>') + "</div>";

    var myDocs = (S.hr.documents || []).filter(function (d) { return String(d.employeeId) === String(e.id); })
      .sort(function (a, b) { return String(b.createdAt || "").localeCompare(String(a.createdAt || "")); });
    var docsCard = '<div class="card"><div class="card-head"><h3>المستندات</h3><span class="spacer"></span>' +
        '<button class="btn small primary" data-act="new-doc" data-id="' + esc(e.id) + '">إضافة مستند</button></div>' +
      (myDocs.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>المستند</th><th>النوع</th><th>صدر</th><th>ينتهي</th><th></th></tr></thead><tbody>' +
        myDocs.map(function (d) {
          var exp = String(d.expiresAt || "").slice(0, 10);
          var todayStr = today();
          var soonLimit = new Date(new Date(todayStr + "T00:00:00").getTime() + 60 * 86400000).toISOString().slice(0, 10);
          var flag = exp && exp < todayStr ? ' <span class="badge bad">منتهي</span>'
            : exp && exp <= soonLimit ? ' <span class="badge warn">قرب ينتهي</span>' : "";
          return "<tr><td>" + esc(d.title) + (d.number ? '<div class="cell-sub ltr">' + esc(d.number) + "</div>" : "") + "</td><td>" +
            esc(DOC_TYPES[d.type] || d.type || "—") + "</td><td>" + esc(d.issuedAt ? D.fmtDate(d.issuedAt) : "—") +
            "</td><td>" + esc(exp ? D.fmtDate(exp) : "—") + flag + "</td><td>" +
            (d.fileUrl ? '<a class="btn small" href="' + esc(d.fileUrl) + '" target="_blank" rel="noopener">فتح</a> ' : "") +
            '<button class="btn small danger" data-act="delete-doc" data-id="' + esc(d.id) + '">حذف</button></td></tr>';
        }).join("") + "</tbody></table></div>"
        : '<p class="small muted">مفيش مستندات على الملف ده. ضيف العقد أو البطاقة أو الشهادات، ولو لها تاريخ انتهاء اكتبه عشان يظهر تنبيه.</p>') +
      "</div>";

    var leavesCard = '<div class="card"><div class="card-head"><h3>الإجازات</h3><span class="spacer"></span>' +
      '<button class="btn small" data-act="new-leave" data-id="' + esc(e.id) + '">طلب إجازة</button></div>' +
      (leaves.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>النوع</th><th>من</th><th>إلى</th><th>أيام</th><th>الحالة</th></tr></thead><tbody>' +
        leaves.map(function (l) {
          return "<tr><td>" + esc(LEAVE_TYPE[l.type] || l.type) + "</td><td>" + esc(D.fmtDate(l.fromDate)) +
            "</td><td>" + esc(D.fmtDate(l.toDate)) + "</td><td>" + leaveDays(l) + "</td><td>" +
            '<span class="badge ' + (l.status === "approved" ? "ok" : l.status === "rejected" ? "bad" : "warn") + '">' +
            esc(l.status === "approved" ? "معتمدة" : l.status === "rejected" ? "مرفوضة" : "معلقة") + "</span></td></tr>";
        }).join("") + "</tbody></table></div>" : '<p class="small muted">مفيش إجازات مسجلة.</p>') + "</div>";

    /* ---------- تبويبات الملف: كل تاب بيقرا بنفس employeeId ---------- */
    var EMP_TABS = [
      ["data", "البيانات"], ["salary", "بنود المرتب"], ["att", "الحضور"], ["leave", "الإجازات والأرصدة"],
      ["pay", "الرواتب والقسائم"], ["docs", "المستندات"], ["req", "الطلبات"],
      ["pen", "الجزاءات والتظلمات"], ["cust", "العهد"], ["train", "التدريب"],
      ["perf", "الأهداف والتقييم"], ["onb", "مهام التأهيل"]
    ];
    if (S.empTabEmp !== e.id) { S.empTab = "data"; S.empTabEmp = e.id; }
    var tab = S.empTab || "data";
    function byEmp(k) {
      return (S.hr[k] || []).filter(function (r) { return String(r.employeeId) === String(e.id); });
    }
    function emptyRow(text) { return '<p class="small muted">' + esc(text) + "</p>"; }

    var payLines = byEmp("payroll").sort(function (a, b) { return String(b.month).localeCompare(String(a.month)); });
    var payCard = '<div class="card"><div class="card-head"><h3>الرواتب والقسائم</h3><span class="spacer"></span>' +
      '<button class="btn small" data-act="emp-goto" data-id="payroll" data-emp="' + esc(e.id) + '">مسير الرواتب</button></div>' +
      (payLines.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الشهر</th><th>الأساسي</th><th>البدلات</th><th>الخصومات</th><th>الصافي</th><th>الحالة</th><th></th></tr></thead><tbody>' +
        payLines.map(function (l) {
          return "<tr><td>" + esc(monthLabel(l.month)) + "</td><td>" + esc(money(l.basic)) + "</td><td>" + esc(money(l.allowances)) +
            "</td><td>" + esc(money((num(l.absenceDeduction) || 0) + (num(l.insurance) || 0) + (num(l.tax) || 0) + (num(l.otherDeductions) || 0))) +
            "</td><td><b>" + esc(money(l.net)) + "</b></td><td>" + statusBadge(l.status === "paid" ? "approved" : l.status) + "</td>" +
            '<td><button class="btn small" data-act="print-payslip" data-id="' + esc(l.id) + '">قسيمة</button></td></tr>';
        }).join("") + "</tbody></table></div>"
        : emptyRow("مفيش سطور رواتب للموظف ده. شغّل المسير من شاشة الرواتب.")) + "</div>";

    var reqs = byEmp("requests").sort(function (a, b) { return String(b.createdAt || "").localeCompare(String(a.createdAt || "")); });
    var reqCard = '<div class="card"><div class="card-head"><h3>الطلبات</h3></div>' +
      (reqs.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموضوع</th><th>النوع</th><th>الحالة</th><th>التاريخ</th></tr></thead><tbody>' +
        reqs.map(function (r) {
          return "<tr><td>" + esc(r.subject || "—") + "</td><td>" + esc(r.type || "—") + "</td><td>" + statusBadge(r.status) +
            "</td><td>" + esc(String(r.createdAt || "").slice(0, 10)) + "</td></tr>";
        }).join("") + "</tbody></table></div>"
        : emptyRow("مفيش طلبات على الموظف ده.")) + "</div>";

    var pens = byEmp("penalties");
    var grvs = byEmp("grievances");
    var penCard = '<div class="card"><div class="card-head"><h3>الجزاءات</h3><span class="spacer"></span>' +
      '<button class="btn small" data-act="penalty-edit" data-emp="' + esc(e.id) + '">تسجيل جزاء</button></div>' +
      (pens.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>النوع</th><th>السبب</th><th>القيمة</th><th>السريان</th><th>الحالة</th><th>الشهر المخصوم</th></tr></thead><tbody>' +
        pens.map(function (p) {
          var PT = { warning: "إنذار", deduction: "خصم", suspension: "وقف عن العمل", termination: "إنهاء خدمة" };
          var PS = { draft: "مسودة", approved: "معتمد", applied: "مطبّق", cancelled: "ملغي" };
          return "<tr><td>" + esc(PT[p.type] || p.type || "—") + "</td><td>" + esc(p.reason || "—") + "</td><td>" + esc(money(p.amount)) +
            "</td><td>" + esc(p.effectiveDate || "—") + '</td><td><span class="badge">' + esc(PS[p.status] || p.status || "—") + "</span></td>" +
            "<td>" + esc(p.appliedMonth || "—") + "</td></tr>";
        }).join("") + "</tbody></table></div>"
        : emptyRow("مفيش جزاءات على الموظف ده.")) + "</div>" +
      '<div class="card"><div class="card-head"><h3>التظلمات</h3></div>' +
      (grvs.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموضوع</th><th>الحالة</th><th>القرار</th><th>قررها</th></tr></thead><tbody>' +
        grvs.map(function (g) {
          var GS = { open: "مفتوح", under_review: "تحت المراجعة", accepted: "مقبول", rejected: "مرفوض" };
          return "<tr><td>" + esc(g.subject || "—") + '</td><td><span class="badge">' + esc(GS[g.status] || g.status || "—") + "</span></td><td>" +
            esc(g.decision || "—") + "</td><td>" + esc(g.decidedBy || "—") + "</td></tr>";
        }).join("") + "</tbody></table></div>"
        : emptyRow("مفيش تظلمات من الموظف ده.")) + "</div>";

    var custs = byEmp("custody");
    var custCard = '<div class="card"><div class="card-head"><h3>العهد</h3><span class="spacer"></span>' +
      '<button class="btn small" data-act="custody-edit" data-emp="' + esc(e.id) + '">تسليم عهدة</button></div>' +
      (custs.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>العهدة</th><th>السيريال</th><th>القيمة</th><th>التسليم</th><th>الاسترداد</th><th>الحالة</th></tr></thead><tbody>' +
        custs.map(function (c) {
          return "<tr><td>" + esc(c.itemName || "—") + '</td><td dir="ltr">' + esc(c.serial || "—") + "</td><td>" + esc(money(c.value)) +
            "</td><td>" + esc(c.handedAt || "—") + "</td><td>" + esc(c.returnedAt || "—") + '</td><td><span class="badge ' +
            (c.status === "returned" ? "ok" : "") + '">' + esc(c.status === "returned" ? "مستردة" : c.status === "lost" ? "مفقودة" : "مُسلّمة") + "</span></td></tr>";
        }).join("") + "</tbody></table></div>"
        : emptyRow("مفيش عهد مسجّلة على الموظف ده.")) + "</div>";

    var trs = S.hr.trainings || [];
    var enrolls = byEmp("trainingEnrollments");
    /* تكلفة التدريب على الموظف: مجموع تكلفة البرامج اللي اتّمّت (مش المترشح لها بس) */
    var trainCost = enrolls.reduce(function (a, en) {
      var t = trs.filter(function (x) { return String(x.id) === String(en.trainingId); })[0] || {};
      return a + (String(en.status) === "completed" ? (num(t.cost) || 0) : 0);
    }, 0);
    var trainHours = enrolls.reduce(function (a, en) {
      var t = trs.filter(function (x) { return String(x.id) === String(en.trainingId); })[0] || {};
      return a + (String(en.status) === "completed" ? (num(t.hours) || 0) : 0);
    }, 0);
    var trainCard = '<div class="card"><div class="card-head"><h3>التدريب</h3><span class="spacer"></span>' +
      (enrolls.length ? '<span class="hint">' + D.pl(enrolls.length, "برنامج") + " · " + esc(D.pl(trainHours, "ساعة")) + " مكتملة · " + esc(D.money(trainCost)) + "</span>" : "") +
      '<button class="btn small" data-act="enroll-new" data-emp="' + esc(e.id) + '">ترشيح لبرنامج</button></div>' +
      (enrolls.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>البرنامج</th><th>من</th><th>إلى</th><th>التكلفة</th><th>الحالة</th><th>الدرجة</th><th>الشهادة</th></tr></thead><tbody>' +
        enrolls.map(function (en) {
          var t = trs.filter(function (x) { return String(x.id) === String(en.trainingId); })[0] || {};
          var ST_LABEL = { nominated: "مرشّح", enrolled: "مسجّل", attended: "حضر", completed: "أتم", dropped: "انسحب" };
          return "<tr><td>" + esc(t.title || "—") + "</td><td>" + esc(t.startDate ? D.fmtDate(t.startDate) : "—") + "</td><td>" + esc(t.endDate ? D.fmtDate(t.endDate) : "—") +
            '</td><td class="money">' + esc(num(t.cost) ? D.money(num(t.cost)) : "—") +
            '</td><td><span class="badge' + (String(en.status) === "completed" ? " ok" : "") + '">' + esc(ST_LABEL[en.status] || en.status || "—") + "</span></td><td>" + esc(en.score === undefined || en.score === "" ? "—" : en.score) +
            "</td><td>" + (en.certificateUrl ? '<a class="btn small" href="' + esc(en.certificateUrl) + '" target="_blank" rel="noopener">فتح</a>' : "—") + "</td></tr>";
        }).join("") + "</tbody></table></div>"
        : emptyRow("الموظف مش مرحّل على أي برنامج تدريبي.")) + "</div>";

    var revs = byEmp("reviews").sort(function (a, b) { return String(b.createdAt || "").localeCompare(String(a.createdAt || "")); });
    var revCard = '<div class="card"><div class="card-head"><h3>التقييمات</h3></div>' +
      (revs.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الفترة</th><th>الدرجة</th><th>التقدير</th><th>المقيّم</th><th>الحالة</th></tr></thead><tbody>' +
        revs.map(function (r) {
          return "<tr><td>" + esc(r.period || r.cycle || "—") + "</td><td>" + esc(r.total === undefined ? "—" : r.total) +
            "</td><td>" + esc(r.rating || "—") + "</td><td>" + esc(r.reviewer || "—") + "</td><td>" + statusBadge(r.status) + "</td></tr>";
        }).join("") + "</tbody></table></div>"
        : emptyRow("مفيش تقييمات مسجلة للموظف ده.")) + "</div>";

    var onbs = byEmp("onboardingTasks");
    var onbCard = '<div class="card"><div class="card-head"><h3>مهام التأهيل</h3><span class="spacer"></span>' +
      '<button class="btn small" data-act="onboarding-edit" data-emp="' + esc(e.id) + '">مهمة جديدة</button></div>' +
      (onbs.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>المهمة</th><th>المسؤول</th><th>الاستحقاق</th><th>الحالة</th></tr></thead><tbody>' +
        onbs.map(function (t) {
          return "<tr><td>" + esc(t.task || "—") + "</td><td>" + esc(t.owner || "—") + "</td><td>" + esc(t.dueDate || "—") +
            '</td><td><span class="badge ' + (t.done ? "ok" : "") + '">' + (t.done ? "خلصت" : "مفتوحة") + "</span></td></tr>";
        }).join("") + "</tbody></table></div>"
        : emptyRow("مفيش مهام تأهيل على الموظف ده.")) + "</div>";

    var balRows = (S.hr.leaveBalances || []).filter(function (b) { return String(b.employeeId) === String(e.id); });
    var balUnseeded = balRows.some(function (b) { return b.unseeded; });
    var balCard = '<div class="card"><div class="card-head"><h3>أرصدة الإجازات</h3></div>' +
      (balRows.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>النوع</th><th>السنة</th><th>الرصيد</th><th>المستخدم</th><th>المتبقي</th></tr></thead><tbody>' +
        balRows.map(function (b) {
          if (b.unseeded) {
            return "<tr><td>" + esc(b.type || b.leaveType || "—") + "</td><td>" + esc(b.year || "—") +
              '</td><td><span class="badge warn">مش مرحّل</span></td><td>' + esc(num(b.used)) +
              '</td><td><span class="small muted">مستحق السنة لسه ما اتحطّش كحركة</span></td></tr>';
          }
          return "<tr><td>" + esc(b.type || b.leaveType || "—") + "</td><td>" + esc(b.year || "—") + "</td><td>" + esc(num(b.entitled || b.total)) +
            "</td><td>" + esc(num(b.used)) + "</td><td><b>" + esc(num(b.remaining === undefined ? (num(b.entitled || b.total) - num(b.used)) : b.remaining)) + "</b></td></tr>";
        }).join("") + "</tbody></table></div>"
        : emptyRow("مفيش أرصدة مسجلة — الأرصدة بتتولد من سياسة الإجازات.")) +
      (balUnseeded ? '<p class="small muted" style="margin-top:8px">الصفوف اللي مكتوب عليها «مش مرحّل» محسوبة من الحركات بس: الخصم اتسجّل، واستحقاق السنة لسه ما اتحوّلش لحركة — الرصيد الحقيقي بيظهر بعد الترحيل.</p>' : "") +
      "</div>";

    /* ---------- بنود المرتب: نفس البنود اللي المسير بيقراها ---------- */
    var SALARY_KIND_LABEL = { basic: "أساسي", housing: "بدل سكن", transport: "بدل انتقال", mobile: "بدل موبايل", variable: "متغير", other: "بند آخر" };
    /* بنود المرتب مش جزء من hrData — بتتقرا من إجراء salaryItems للموظف */
    var salaryItems = (salaryItemsFor(e.id) || []).filter(function (x) {
      return String(x.employeeId) === String(e.id) && String(x.active) !== "0";
    }).sort(function (a, b) {
      var ka = a.kind === "basic" ? 0 : 1, kb = b.kind === "basic" ? 0 : 1;
      return (ka - kb) || (num(a.sortOrder) - num(b.sortOrder));
    });
    var salBasic = 0, salAllow = 0, salInsBase = 0;
    salaryItems.forEach(function (it) {
      if (it.kind === "basic") salBasic += num(it.amount); else salAllow += num(it.amount);
      if (String(it.insurable) === "1") salInsBase += num(it.amount);
    });
    var salGross = salBasic + salAllow;
    var salEmployer = Math.round(salInsBase * 18.75) / 100;
    var salaryCard = '<div class="card"><div class="card-head"><h3>بنود المرتب</h3><span class="spacer"></span>' +
        '<button class="btn small primary" data-act="salary-item-edit" data-id="' + esc(e.id) + '">بند جديد</button></div>' +
      (salaryItems.length ? '<div class="sal-list">' + salaryItems.map(function (it) {
          var ins = String(it.insurable) === "1";
          return '<div class="sal-row"><div class="sal-main"><b>' + esc(it.name) + "</b>" +
            '<span class="sal-amt">' + esc(money(it.amount)) + "</span>" +
            '<span class="pill' + (ins ? " ok" : "") + '">' + (ins ? "خاضع للتأمينات" : "غير خاضع") + "</span></div>" +
            '<div class="sal-acts">' +
              '<button class="icon-btn" type="button" aria-label="تعديل البند" title="تعديل" data-act="salary-item-edit" data-id="' + esc(e.id) + '" data-item="' + esc(it.id) + '">' + (window.MasarIcon ? MasarIcon.svg("edit") : "تعديل") + "</button>" +
              '<button class="icon-btn danger" type="button" aria-label="حذف البند" title="حذف" data-act="salary-item-del" data-id="' + esc(it.id) + '">' + (window.MasarIcon ? MasarIcon.svg("trash") : "حذف") + "</button>" +
            "</div></div>";
        }).join("") + "</div>" +
        '<div class="table-wrap desk-only"><table class="data"><thead><tr><th>البند</th><th>النوع</th><th class="money">المبلغ</th><th>خاضع للتأمينات</th><th></th></tr></thead><tbody>' +
        salaryItems.map(function (it) {
          return "<tr><td><b>" + esc(it.name) + "</b></td><td>" + esc(SALARY_KIND_LABEL[it.kind] || it.kind || "—") + "</td>" +
            '<td class="money">' + esc(money(it.amount)) + "</td>" +
            "<td>" + (String(it.insurable) === "1" ? '<span class="pill ok">نعم</span>' : '<span class="pill">لا</span>') + "</td>" +
            '<td class="nowrap"><button class="btn small" data-act="salary-item-edit" data-id="' + esc(e.id) + '" data-item="' + esc(it.id) + '">تعديل</button> ' +
            '<button class="btn small danger" data-act="salary-item-del" data-id="' + esc(it.id) + '">حذف</button></td></tr>';
        }).join("") + "</tbody></table></div>"
        : '<div class="empty"><strong>مفيش بنود مرتب</strong>ضيف الأساسي الأول، وبعده البدلات. المسير بيقرا البنود دي.</div>') +
      '<div class="sal-summary">' +
        '<span class="chip"><i>الأساسي</i><b>' + esc(money(salBasic)) + "</b></span>" +
        '<span class="chip"><i>البدلات</i><b>' + esc(money(salAllow)) + "</b></span>" +
        '<span class="chip"><i>الإجمالي</i><b>' + esc(money(salGross)) + "</b></span>" +
        '<span class="chip"><i>قاعدة التأمينات</i><b>' + esc(money(salInsBase)) + "</b></span>" +
        '<span class="chip"><i>حصة صاحب العمل <bdi dir="ltr">18.75%</bdi></i><b>' + esc(money(salEmployer)) + "</b></span>" +
        '<span class="chip"><i>التكلفة على الشركة</i><b>' + esc(money(salGross + salEmployer)) + "</b></span>" +
      "</div>" +
      '<p class="small muted" style="margin:10px 0 0">التأمينات بتتحسب على البنود الخاضعة للتأمينات بس. التكلفة على الشركة = الإجمالي + حصة صاحب العمل <bdi dir="ltr">18.75%</bdi>.</p></div>';

    var contentByTab = {
      data: summary + objCard,
      salary: salaryCard,
      att: attCard,
      leave: leavesCard + balCard,
      pay: payCard,
      docs: docsCard,
      req: reqCard,
      pen: penCard,
      cust: custCard,
      train: trainCard,
      perf: revCard + objCard,
      onb: onbCard
    };
    var tabsBar = '<div class="tab-strip" role="tablist" aria-label="أقسام ملف الموظف">' +
      EMP_TABS.map(function (t) {
        return '<button class="btn small tab' + (tab === t[0] ? " primary" : "") + '" type="button" role="tab" aria-selected="' + (tab === t[0] ? "true" : "false") + '" data-act="emp-tab" data-id="' + t[0] + '">' + esc(t[1]) + "</button>";
      }).join("") + "</div>";

    return {
      title: "",
      crumb: deptName(e.department) || "",
      html: '<div class="file-card">' +
          '<div class="fh-top">' +
            '<div class="fh-id">' +
              (e.photoUrl
                ? '<img class="fh-photo" src="' + esc(e.photoUrl) + '" alt="">'
                : '<div class="fh-photo" aria-hidden="true">' + esc(D.initials(e.name) || "م") + "</div>") +
              '<div class="fh-idtext">' +
                '<div class="fh-name">' + esc(e.name || "—") + "</div>" +
                '<div class="fh-sub"><span class="ltr fh-code">' + esc(e.code || "—") + "</span>" +
                  '<span class="pill ' + (e.status === "active" ? "ok" : "warn") + '">' + esc(EMP_STATUS[e.status] || "—") + "</span></div>" +
              "</div>" +
            "</div>" +
            /* إجراء أساسي واحد + شيت «المزيد»: الطباعة والتصدير مش شغل كل فتحة ملف،
               وعلى الموبايل أربع زراير كانوا بياكلوا تلات صفوف قبل أي بيانات */
            '<div class="file-actions" data-export-in-more="1">' +
              '<button class="btn small primary" data-act="edit-employee" data-id="' + esc(e.id) + '">تعديل</button>' +
              '<button class="btn small" data-act="emp-more" data-id="' + esc(e.id) + '">المزيد</button>' +
            "</div>" +
          "</div>" +
          '<div class="fh-chips">' +
            [["المسمى", e.jobTitle || "—"], ["الإدارة", deptName(e.department) || "—"],
             ["تاريخ التعيين", e.hireDate ? D.fmtDate(e.hireDate) : "—"],
             ["المدير المباشر", (empById(e.managerId) || {}).name || "—"],
             ["نوع العقد", e.contractType || "—"], ["سنوات الخدمة", serviceLabel(e.hireDate)]]
              .map(function (c) {
                var val = String(c[1] == null ? "" : c[1]).trim();
                var has = val && val !== "—" && val !== "-";
                return '<span class="chip"><i>' + esc(c[0]) + "</i>" +
                  (has ? "<b>" + esc(val) + "</b>" : '<span class="chip-empty">مش مسجل</span>') + "</span>";
              }).join("") +
          "</div>" +
        "</div>" +
        tabsBar +
        '<div class="file-layout single"><div class="file-col">' + (contentByTab[tab] || summary) + "</div></div>"
    };
  };

  /* ---------- طباعة ملف الموظف: ورقة واحدة فيها كل الأقسام ---------- */
  A["print-emp-file"] = function (id) {
    var e = empById(id || S.sel);
    if (!e) { D.toast("الموظف مش موجود", true); return; }
    var brand = (window.MASAR_CONFIG && MASAR_CONFIG.companyName) ? String(MASAR_CONFIG.companyName).split(/\s*[–-]\s*/)[0] : "مسار";
    var setting = function (key) {
      var row = (S.hr.settings || []).filter(function (x) { return String(x.key) === key; })[0];
      return row ? String(row.value || "") : "";
    };
    var legal = setting("company.name") || brand;
    var brandEn = setting("company.brandName") || setting("company.nameEn") || "";
    function byEmp(k) {
      return (S.hr[k] || []).filter(function (r) { return String(r.employeeId) === String(e.id); });
    }
    function tbl(headers, rows) {
      if (!rows.length) return "<p class='empty'>مفيش بيانات مسجلة.</p>";
      return "<table><thead><tr>" + headers.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") +
        "</tr></thead><tbody>" + rows.map(function (r) {
          return "<tr>" + r.map(function (c) { return "<td>" + esc(c === undefined || c === null || c === "" ? "—" : String(c)) + "</td>"; }).join("") + "</tr>";
        }).join("") + "</tbody></table>";
    }
    var leaves = byEmp("leaves");
    var docs = byEmp("documents");
    var custs = byEmp("custody");
    var pens = byEmp("penalties");
    var revs = byEmp("reviews");
    var reqs = byEmp("requests");
    var bals = byEmp("leaveBalances");
    var PT = { warning: "إنذار", deduction: "خصم", suspension: "وقف عن العمل", termination: "إنهاء خدمة" };

    var html = "<!doctype html><html lang='ar-EG' dir='rtl'><head><meta charset='utf-8'>" +
      "<title>ملف موظف — " + esc(e.name || "") + "</title><style>" + D.brandVars() +
      "@page{size:A4;margin:14mm}" +
      "body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:#12211f;margin:0;background:#fff;font-size:12.5px}" +
      ".sheet{max-width:760px;margin:0 auto}" +
      ".head{display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid var(--brand);padding-bottom:10px;margin-bottom:14px}" +
      ".mark{width:36px;height:36px;border-radius:10px;background:var(--brand);color:#fff;display:grid;place-items:center;font-weight:800;font-size:17px}" +
      ".brand{display:flex;align-items:center;gap:10px}.brand b{font-size:16px}.brand span{display:block;font-size: 12px;color:#6b7c79}" +
      ".who{margin:6px 0 14px}.who h1{font-size:20px;margin:0 0 2px}.who .sub{color:#41524f;font-size:12px}" +
      "h2{font-size:13.5px;color:var(--brand);border-bottom:1px solid #dbe7e4;padding-bottom:4px;margin:13px 0 7px}" +
      "table{width:100%;border-collapse:collapse;margin-bottom:6px}" +
      "th{background:#f1f7f5;text-align:right;padding:6px 8px;border:1px solid #dbe7e4;font-size: 12px}" +
      "td{padding:5px 8px;border:1px solid #dbe7e4;font-size:12px}" +
      ".kv{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px}" +
      ".kv div{display:flex;justify-content:space-between;border-bottom:1px dotted #d8e3e0;padding:3px 0}" +
      ".empty{color:#6b7c79;font-size: 12px;margin:2px 0 8px}" +
      ".sign{margin-top:20px;display:flex;justify-content:space-between;font-size: 12px;color:#41524f;page-break-inside:avoid}" +
      ".sign div{width:45%;border-top:1px solid #9fb3ae;padding-top:6px;text-align:center}" +
      ".foot{margin-top:10px;border-top:1px solid #dbe7e4;padding-top:6px;font-size: 12px;color:#6b7c79;display:flex;justify-content:space-between;page-break-before:avoid}" +
      "</style></head><body><div class='sheet'>" +
      "<div class='head'><div class='brand'><div class='mark'>م</div><div><b>" + esc(legal) + "</b><span>" +
        esc(brandEn || "مسار") + "</span></div></div><div style='font-size:13px;font-weight:800;color:var(--brand)'>ملف موظف</div></div>" +
      "<div class='who'><h1>" + esc(e.name || "—") + "</h1><div class='sub'>" +
        [e.jobTitle, deptName(e.department), e.code].filter(Boolean).map(esc).join(" · ") + "</div></div>" +
      "<h2>البيانات الأساسية</h2><div class='kv'>" +
        [["الكود", e.code], ["الرقم القومي", D.mask(e.nationalId)], ["المسمى", e.jobTitle], ["الإدارة", deptName(e.department)],
         ["الدرجة", e.grade], ["الموبايل", e.phone], ["الإيميل", e.email],
         ["تاريخ التعيين", e.hireDate ? D.fmtDate(e.hireDate) : ""], ["نوع العقد", e.contractType],
         ["نهاية العقد", e.contractEnd ? D.fmtDate(e.contractEnd) : ""],
         ["الراتب الأساسي", e.basicSalary ? money(e.basicSalary) : ""], ["البدلات", e.allowances ? money(e.allowances) : ""],
         ["الرقم التأميني", e.insuranceNo], ["الحالة", e.status === "ended" ? "منتهي" : "على رأس العمل"]]
        .map(function (kv) { return "<div><span>" + esc(kv[0]) + "</span><b>" + esc(kv[1] || "—") + "</b></div>"; }).join("") +
      "</div>" +
      "<h2>الإجازات والأرصدة</h2>" +
      tbl(["النوع", "من", "إلى", "أيام", "الحالة"], leaves.map(function (l) {
        return [LEAVE_TYPE[l.type] || l.type, D.fmtDate(l.fromDate), D.fmtDate(l.toDate), leaveDays(l),
          l.status === "approved" ? "معتمدة" : l.status === "rejected" ? "مرفوضة" : "معلقة"];
      })) +
      tbl(["الرصيد", "السنة", "المستحق", "المستخدم", "المتبقي"], bals.map(function (b) {
        return [b.type || b.leaveType || "سنوية", b.year || "", num(b.entitled || b.total), num(b.used),
          num(b.remaining === undefined ? (num(b.entitled || b.total) - num(b.used)) : b.remaining)];
      })) +
      "<h2>المستندات</h2>" +
      tbl(["المستند", "الرقم", "صدر", "ينتهي"], docs.map(function (d) {
        return [d.title, d.number, d.issuedAt ? D.fmtDate(d.issuedAt) : "", d.expiresAt ? D.fmtDate(String(d.expiresAt).slice(0, 10)) : ""];
      })) +
      "<h2>العهد</h2>" +
      tbl(["العهدة", "السيريال", "القيمة", "تسليم", "استرداد", "الحالة"], custs.map(function (c) {
        return [c.itemName, c.serial, c.value ? money(c.value) : "", c.handedAt, c.returnedAt,
          c.status === "returned" ? "مستردة" : c.status === "lost" ? "مفقودة" : "مُسلّمة"];
      })) +
      "<h2>الجزاءات</h2>" +
      tbl(["النوع", "السبب", "القيمة", "السريان", "الحالة"], pens.map(function (p) {
        return [PT[p.type] || p.type, p.reason, p.amount ? money(p.amount) : "", p.effectiveDate, p.status];
      })) +
      "<h2>التقييمات</h2>" +
      tbl(["الفترة", "الدرجة", "التقدير", "المقيّم", "الحالة"], revs.map(function (r) {
        return [r.period || r.cycle, r.total, r.rating, r.reviewer, r.status];
      })) +
      "<h2>الطلبات</h2>" +
      tbl(["الموضوع", "النوع", "الحالة", "التاريخ"], reqs.map(function (r) {
        return [r.subject, r.type, r.status, String(r.createdAt || "").slice(0, 10)];
      })) +
      "<div class='sign'><div>توقيع الموظف</div><div>الموارد البشرية</div></div>" +
      "<div class='foot'><span>" + esc(legal) + (brandEn ? " — " + esc(brandEn) : "") + "</span><span>طُبع في " +
        esc(D.fmtDate(new Date().toISOString().slice(0, 10))) + "</span></div>" +
      "</div></body></html>";

    var w = window.open("", "_blank");
    if (!w) { D.toast("المتصفح منع فتح نافذة الطباعة", true); return; }
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(function () { try { w.print(); } catch (err) {} }, 500);
  };

  A["emp-more"] = function (id) {
    var e = empById(id || S.sel);
    if (!e) return;
    D.modal("<h2>المزيد — " + esc(e.name || "") + "</h2>" +
      '<div class="stack" style="gap:8px">' +
        '<button class="btn" data-act="print-emp-file" data-id="' + esc(e.id) + '">طباعة الملف</button>' +
        '<button class="btn" data-act="emp-export" data-id="' + esc(e.id) + '">تصدير الملف (Excel)</button>' +
        '<button class="btn" data-act="emp-settle" data-id="' + esc(e.id) + '">تسوية نهاية الخدمة</button>' +
        '<button class="btn" data-act="go" data-id="employees">رجوع للقائمة</button>' +
        '<button class="btn" data-act="forms-for-emp" data-emp="' + esc(e.id) + '">نماذج وطباعة</button>' +
        '<button class="btn" data-act="emp-goto" data-id="documents" data-emp="' + esc(e.id) + '">مستندات الموظف</button>' +
        '<button class="btn" data-act="emp-goto" data-id="leave_requests" data-emp="' + esc(e.id) + '">إجازات الموظف</button>' +
        '<button class="btn" data-act="emp-goto" data-id="payslips" data-emp="' + esc(e.id) + '">قسائم الرواتب</button>' +
        (canDo("employees.archive")
          ? (e.status === "ended"
            ? '<button class="btn primary" data-act="restore-employee" data-id="' + esc(e.id) + '">استرجاع الملف</button>'
            : '<button class="btn danger" data-act="delete-employee" data-id="' + esc(e.id) + '">أرشفة الملف</button>')
          : "") +
        '<button class="btn" data-act="close-modal">إغلاق</button>' +
      "</div>");
  };

  /* تسوية نهاية الخدمة: الأرقام كلها من إجراء settlement في السيرفر — الشاشة
     بتعرض البنود زي ما هي، والطباعة بتطلع نفس الأرقام */
  A["emp-settle"] = function (id) {
    var e = empById(id || S.sel);
    if (!e) return;
    var today = new Date().toISOString().slice(0, 10);
    D.modal("<h2>تسوية نهاية الخدمة — " + esc(e.name || "") + "</h2>" +
      '<div class="field"><label for="stEnd">آخر يوم عمل</label><input class="input ltr" id="stEnd" type="date" value="' + esc(e.endDate || today) + '"></div>' +
      '<div class="stack" style="gap:8px;margin-top:12px"><button class="btn primary" data-act="emp-settle-run" data-id="' + esc(e.id) + '">احسب التسوية</button>' +
      '<button class="btn" data-act="close-modal">إغلاق</button></div>' +
      '<div id="stOut" style="margin-top:12px"></div>');
  };

  A["emp-settle-run"] = function (id) {
    var e = empById(id || S.sel);
    if (!e) return;
    var endEl = document.getElementById("stEnd");
    var end = endEl ? endEl.value : "";
    if (!end) { D.toast("اختار آخر يوم عمل", true); return; }
    D.api({ action: "settlement", pin: S.pin, employeeId: e.id, endDate: end }).then(function (r) {
      var out = document.getElementById("stOut");
      if (!out) return;
      function row(label, value, sub) {
        return '<tr><td>' + esc(label) + (sub ? '<div class="cell-sub">' + esc(sub) + "</div>" : "") +
          '</td><td class="money"><b>' + esc(D.money(value)) + "</b></td></tr>";
      }
      out.innerHTML = '<div class="card"><div class="card-head"><h3>كشف التسوية</h3><span class="spacer"></span>' +
          '<button class="btn small" data-act="emp-settle-print" data-id="' + esc(e.id) + '">طباعة</button></div>' +
        '<div class="table-wrap"><table class="data"><tbody>' +
          row("مكافأة نهاية الخدمة", r.gratuity, D.pl(r.fullYears, "سنة") + " خدمة × " + r.gratuityMonths + " شهر") +
          row("بدل الإجازات المتبقية", r.leavePayout, D.pl(r.leaveDays, "يوم") + " × " + D.money(r.dailyWage)) +
          (r.loanOutstanding ? row("السلف المتبقية (خصم)", -r.loanOutstanding, "") : "") +
          '<tr><td><b>الإجمالي المستحق</b></td><td class="money"><b>' + esc(D.money(r.total)) + "</b></td></tr>" +
        "</tbody></table></div>" +
        /* القاعدة على الشاشة: رقم من غير مصدر بيبقى مشكلة */
        '<div class="notice" style="margin-top:10px"><b>قاعدة الشركة</b> — ' + esc(r.rule || "") + "</div>" +
        '<p class="small muted" style="margin-top:8px">' + esc(r.note || "") + "</p></div>";
      S.lastSettle = r;
    }).catch(function (err) {
      D.toast((err && err.message) || "تعذّر حساب التسوية", true);
    });
  };

  A["emp-settle-print"] = function () {
    var r = S.lastSettle;
    if (!r) { D.toast("احسب التسوية الأول", true); return; }
    var w = window.open("", "_blank");
    if (!w) { D.toast("المتصفح منع فتح نافذة الطباعة", true); return; }
    var rows = [
      ["تاريخ التعيين", r.hireDate ? D.fmtDate(r.hireDate) : "—"],
      ["تاريخ نهاية الخدمة", r.endDate ? D.fmtDate(r.endDate) : "—"],
      ["مكافأة نهاية الخدمة", r.gratuity],
      ["بدل الإجازات المتبقية", r.leavePayout]
    ];
    if (r.loanOutstanding) rows.push(["السلف المتبقية", -r.loanOutstanding]);
    w.document.open();
    w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تسوية نهاية الخدمة</title>' +
      "<style>body{font-family:Arial;padding:24px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccc;padding:8px;text-align:right}</style></head><body>" +
      "<h2>تسوية نهاية الخدمة</h2><p>" + esc(r.employeeName) + " — " + esc(r.employeeCode) + " · من " + esc(r.hireDate) + " إلى " + esc(r.endDate) + "</p>" +
      "<table><tbody>" + rows.map(function (x) { return "<tr><td>" + esc(x[0]) + "</td><td>" + esc(D.money(x[1])) + "</td></tr>"; }).join("") +
      "<tr><td><b>الإجمالي المستحق</b></td><td><b>" + esc(D.money(r.total)) + "</b></td></tr></tbody></table>" +
      "<p style='font-size:12px'>" + esc(r.rule || "") + "</p>" +
      "<p style='font-size:12px;color:#666'>" + esc(r.note || "") + "</p></body></html>");
    w.document.close();
    w.focus();
    setTimeout(function () { try { w.print(); } catch (err) {} }, 400);
  };

  /* تصدير ملف الموظف: البيانات + بنود المرتب + الإجازات والأرصدة في جدول واحد.
     مش تصدير الجدول اللي في التبويب — الملف نفسه هو اللي بيتصدّر */
  A["emp-export"] = function (id) {
    var e = empById(id || S.sel);
    if (!e) return;
    var rows = [];
    function add(sec, k, v) {
      rows.push([sec, k, (v === undefined || v === null || String(v).trim() === "") ? "—" : v]);
    }
    add("البيانات", "الاسم", e.name);
    add("البيانات", "الكود", e.code);
    add("البيانات", "المسمى", e.jobTitle);
    add("البيانات", "الإدارة", deptName(e.department));
    add("البيانات", "تاريخ التعيين", e.hireDate ? D.fmtDate(e.hireDate) : "");
    add("البيانات", "المدير المباشر", (empById(e.managerId) || {}).name || "");
    add("البيانات", "نوع العقد", e.contractType);
    add("البيانات", "سنوات الخدمة", serviceLabel(e.hireDate));
    add("البيانات", "الحالة", EMP_STATUS[e.status] || "");
    (S.hr.leaves || []).filter(function (l) { return String(l.employeeId) === String(e.id); })
      .forEach(function (l) {
        add("الإجازات", (LEAVE_TYPE[l.type] || l.type || "") + " · " + D.fmtDate(l.fromDate) + " → " + D.fmtDate(l.toDate),
          (l.status === "approved" ? "معتمدة" : l.status === "rejected" ? "مرفوضة" : "معلقة") + " · " + leaveDays(l) + " يوم");
      });
    (S.hr.leaveBalances || []).filter(function (x) { return String(x.employeeId) === String(e.id); })
      .forEach(function (x) {
        add("الأرصدة", (x.type || x.leaveType || "") + " " + (x.year || ""), "متبقي " + num(x.remaining === undefined ? (num(x.entitled || x.total) - num(x.used)) : x.remaining));
      });
    D.api({ action: "salaryItems", pin: S.pin, employeeId: e.id }).then(function (r) {
      ((r && r.items) || []).forEach(function (it) {
        add("بنود المرتب", it.name || it.kindLabel || "", num(it.amount) + (it.insurable ? " · خاضع للتأمينات" : " · غير خاضع"));
      });
      if (!window.MasarExport) { D.toast("مكتبة التصدير مش محمّلة", true); return; }
      window.MasarExport.excel("masar-employee-" + (e.code || e.id), "ملف الموظف — " + (e.name || ""), ["القسم", "البند", "القيمة"], rows);
      D.closeModal();
      D.toast("اتصدّر ملف الموظف");
    }).catch(function (err) {
      D.toast(err && err.message ? err.message : "تعذّر تصدير الملف", true);
    });
  };

  A["emp-tab"] = function (id) { S.empTab = id || "data"; D.render(); };

  /* ---------------- مسار الموافقة على الإجازة ---------------- */
  function levelBadge(status, label) {
    var cls = status === "approved" ? "ok" : status === "rejected" ? "bad" : "warn";
    var mark = status === "approved" ? "✓" : status === "rejected" ? "✗" : "…";
    var lab = label === "HR" ? "<bdi dir='ltr'>HR</bdi>" : esc(label);
    return '<span class="badge ' + cls + '" title="' + esc(label) + '">' + lab + " " + mark + "</span>";
  }
  function leavePath(l) {
    var hist = [];
    try { hist = typeof l.history === "string" ? JSON.parse(l.history) : (l.history || []); } catch (e) { hist = []; }
    var tip = hist.map(function (h) {
      return (h.level === "manager" ? "المدير" : h.level === "hr" ? "HR" : "الطلب") + " — " +
        (h.status === "approved" ? "موافقة" : h.status === "rejected" ? "رفض" : "بانتظار") +
        (h.by ? " (" + h.by + ")" : "") + (h.at ? " " + String(h.at).slice(0, 10) : "");
    }).join("\n");
    return '<span title="' + esc(tip) + '">' + levelBadge(l.managerStatus || "pending", "المدير") + " " +
      levelBadge(l.hrStatus || "pending", "HR") + "</span>";
  }
  function leaveActions(l) {
    if (l.status !== "pending") return "";
    var out = "";
    if ((l.managerStatus || "pending") === "pending") {
      out += '<button class="btn small primary" data-act="leave-decide" data-level="manager" data-id="' + esc(l.id) + '" data-decision="approved">موافقة المدير</button> ' +
        '<button class="btn small danger" data-act="leave-decide" data-level="manager" data-id="' + esc(l.id) + '" data-decision="rejected">رفض</button>';
    } else if ((l.hrStatus || "pending") === "pending") {
      out += '<button class="btn small primary" data-act="leave-decide" data-level="hr" data-id="' + esc(l.id) + '" data-decision="approved">اعتماد HR</button> ' +
        '<button class="btn small danger" data-act="leave-decide" data-level="hr" data-id="' + esc(l.id) + '" data-decision="rejected">رفض</button>';
    }
    return out;
  }

  function statusBadge(status) {
    var map = { pending: ["warn", "معلق"], approved: ["ok", "معتمد"], rejected: ["bad", "مرفوض"] };
    var v = map[status] || ["", status || "—"];
    return '<span class="badge ' + v[0] + '">' + esc(v[1]) + "</span>";
  }
  function missionDays(m) {
    var a = String(m.fromDate || "").slice(0, 10), b = String(m.toDate || m.fromDate || "").slice(0, 10);
    if (!a || !b) return 1;
    var d1 = new Date(a + "T00:00:00Z").getTime(), d2 = new Date(b + "T00:00:00Z").getTime();
    if (isNaN(d1) || isNaN(d2) || d2 < d1) return 1;
    return Math.min(31, Math.round((d2 - d1) / 86400000) + 1);
  }
  function shiftName(id) {
    var sh = (S.hr.shifts || []).filter(function (x) { return String(x.id) === String(id); })[0];
    return sh ? sh.name : "";
  }
  var WEEK_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

  /* وقت بداية العمل: وردية الموظف، ولو مفيش وردية نقراه من الإعدادات (09:00 افتراضي) */
  function attSetting(key, fallback) {
    var row = (S.hr.settings || []).filter(function (x) { return String(x.key) === key; })[0];
    var v = row ? String(row.value || "").trim() : "";
    return v || fallback;
  }
  function workStartFor(e) {
    var sh = (S.hr.shifts || []).filter(function (x) { return String(x.id) === String(e && e.shiftId); })[0];
    return {
      start: (sh && sh.startTime) || attSetting("attendance.workStart", "09:00"),
      grace: num(sh && sh.graceMinutes) || 0
    };
  }
  /* دقايق التأخير محسوبة من البصمة ومن بداية الوردية، مش مكتوبة */
  function lateMinutesFor(e, rec) {
    var ci = String((rec && rec.checkIn) || "");
    if (ci.indexOf(":") < 0) return 0;
    var w = workStartFor(e), a = ci.split(":"), b = String(w.start).split(":");
    if (a.length < 2 || b.length < 2) return 0;
    var mins = (Number(a[0]) * 60 + Number(a[1])) - (Number(b[0]) * 60 + Number(b[1])) - w.grace;
    return mins > 0 ? Math.round(mins) : 0;
  }

  /* ---------------- الحضور والانصراف ---------------- */
  VIEWS.attendance = function () {
    var date = S.attDate || today();
    if (!S.attDate) {
      var hasToday = (S.hr.attendance || []).some(function (r) { return String(r.date).slice(0, 10) === date; });
      if (!hasToday) {
        var latest = (S.hr.attendance || []).map(function (r) { return String(r.date).slice(0, 10); }).sort().pop();
        if (latest) date = latest;
      }
      S.attDate = date;
    }
    var emps = activeEmployees();
    if (S.empFocus) emps = emps.filter(function (e) { return String(e.id) === String(S.empFocus); });
    if (S.attDept) emps = emps.filter(function (e) { return String(e.department) === String(S.attDept); });
    var rows = emps.map(function (e) {
      var rec = attOf(e.id, date) || {};
      var st = rec.status || "";
      var tone = st === "present" ? "ok" : st === "late" ? "warn" : st === "absent" ? "bad" : "";
      var late = st === "late" ? (num(rec.minutesLate) || lateMinutesFor(e, rec)) : 0;
      return '<tr>' +
        '<td><div class="cell-name">' + esc(e.name) + '</div><div class="cell-sub">' + esc(e.jobTitle || "") + "</div></td>" +
        "<td>" + esc(deptName(e.department) || "—") + "</td>" +
        "<td>" + esc(shiftName(e.shiftId) || "—") + "</td>" +
        '<td><span class="pill ' + tone + '">' + esc(st ? (STATUS[st] || st) : "لم يُسجل") + "</span></td>" +
        '<td class="ltr nowrap">' + esc(rec.checkIn || "—") + "</td>" +
        '<td class="ltr nowrap">' + esc(rec.checkOut || "—") + "</td>" +
        '<td class="nowrap">' + (late ? esc(D.pl(late, "دقيقة")) : "—") + "</td>" +
        '<td class="nowrap"><button class="btn small" data-act="att-fix" data-id="' + esc(e.id) + '">تصحيح بصمة</button></td></tr>';
    }).join("");

    /* كروت الموبايل: اسم وحالة في سطر، البصمات في سطر، الإدارة شريحة صغيرة */
    var attCards = '<div class="mobile-cards">' + emps.map(function (e) {
      var rec = attOf(e.id, date) || {};
      var st = rec.status || "";
      var tone = st === "present" ? "ok" : st === "late" ? "warn" : st === "absent" ? "bad" : "";
      var late = st === "late" ? (num(rec.minutesLate) || lateMinutesFor(e, rec)) : 0;
      var punches = [];
      if (rec.checkIn) punches.push("حضور " + rec.checkIn);
      if (rec.checkOut) punches.push("انصراف " + rec.checkOut);
      if (late) punches.push("تأخير " + D.pl(late, "دقيقة"));
      return '<div class="mobile-card att-card">' +
        '<div class="mc-top"><span class="mc-name">' + esc(e.name) + '</span>' +
          '<span class="pill ' + tone + '">' + esc(st ? (STATUS[st] || st) : "لم يُسجل") + "</span></div>" +
        (punches.length ? '<div class="att-punch-line">' + esc(punches.join(" · ")) + "</div>" : "") +
        (deptName(e.department) ? '<div><span class="att-dept-chip">' + esc(deptName(e.department)) + "</span></div>" : "") +
        '<div class="file-actions"><button class="btn small" data-act="att-fix" data-id="' + esc(e.id) + '">تصحيح بصمة</button></div>' +
        "</div>";
    }).join("") + "</div>";

    var pending = pendingLeaves();
    var counts = { present: 0, late: 0, leave: 0, missing: 0 };
    emps.forEach(function (e) {
      var st = (attOf(e.id, date) || {}).status || "";
      if (st === "present") counts.present++;
      else if (st === "late") counts.late++;
      else if (st === "leave" || st === "holiday" || st === "permission" || st === "mission") counts.leave++;
      else counts.missing++;
    });

    var perms = (S.hr.permissions || []).slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    var missions = (S.hr.missions || []).slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    var pendPerm = perms.filter(function (x) { return x.status === "pending"; }).length;
    var pendMis = missions.filter(function (x) { return x.status === "pending"; }).length;
    var tabs = '<div class="file-actions att-tabs" style="margin-bottom:12px">' +
      '<button class="btn small' + (S.attTab !== "leaves" && S.attTab !== "perms" && S.attTab !== "missions" ? " active" : "") + '" data-act="att-tab" data-id="day">حضور اليوم</button>' +
      '<button class="btn small' + (S.attTab === "leaves" ? " active" : "") + '" data-act="att-tab" data-id="leaves">الإجازات' +
      (pending.length ? ' <span class="badge warn">' + pending.length + "</span>" : "") + "</button>" +
      '<button class="btn small' + (S.attTab === "perms" ? " active" : "") + '" data-act="att-tab" data-id="perms">أذونات' +
      (pendPerm ? ' <span class="badge warn">' + pendPerm + "</span>" : "") + "</button>" +
      '<button class="btn small' + (S.attTab === "missions" ? " active" : "") + '" data-act="att-tab" data-id="missions">مأموريات' +
      (pendMis ? ' <span class="badge warn">' + pendMis + "</span>" : "") + "</button></div>";

    var day = '<div class="card"><div class="card-head att-day-head"><h2>حضور ' + esc(D.fmtDate(date)) + '</h2><span class="spacer"></span>' +
        '<label class="hint" for="attDate" style="align-self:center">التاريخ</label>' +
        '<select class="select" id="attDate" style="max-width:200px" aria-label="تاريخ الحضور">' +
          (function () {
            var out = "", base = new Date(date + "T00:00:00");
            for (var i = -7; i <= 7; i++) {
              var d2 = new Date(base.getTime() + i * 86400000), iso = d2.toISOString().slice(0, 10);
              out += '<option value="' + iso + '"' + (iso === date ? " selected" : "") + ">" + esc(D.fmtDate(iso)) + "</option>";
            }
            return out;
          })() + "</select>" +
      "</div>" +
      '<div class="att-filters">' +
        '<label class="hint" for="attDept">الإدارة</label>' +
        '<select class="select" id="attDept" aria-label="فلتر الإدارة" style="max-width:220px">' +
          '<option value="">كل الإدارات</option>' +
          (S.hr.departments || []).map(function (d) {
            return '<option value="' + esc(d.id) + '"' + (String(S.attDept) === String(d.id) ? " selected" : "") + ">" + esc(d.name) + "</option>";
          }).join("") +
        "</select>" +
        (S.attDept ? '<button class="btn small" data-act="att-dept-clear">مسح</button>' : "") +
      "</div>" +
      '<div class="day-counters">' +
        '<span class="chip"><i>حاضر</i><b>' + counts.present + "</b></span>" +
        '<span class="chip"><i>متأخر</i><b>' + counts.late + "</b></span>" +
        '<span class="chip"><i>في إجازة</i><b>' + counts.leave + "</b></span>" +
        '<span class="chip"><i>لم يُسجل</i><b>' + counts.missing + "</b></span>" +
      "</div>" +
      (emps.length ? '<div class="desk-only"><div class="table-wrap"><table class="data dense"><thead><tr><th>الموظف</th><th>الإدارة</th><th>الوردية</th><th>الحالة</th>' +
        '<th>حضور</th><th>انصراف</th><th>تأخير</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></div></div>" + attCards
        : '<div class="empty"><strong>مفيش موظفين</strong>ضيف موظفين الأول.</div>') +
      "</div>";

    var leavesList = '<div class="card"><div class="card-head"><h2>طلبات الإجازة</h2><span class="spacer"></span>' +
        '<button class="btn small primary" data-act="new-leave">طلب جديد</button></div>' +
      ((S.hr.leaves || []).length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>النوع</th><th>من</th><th>إلى</th><th>أيام</th><th>الحالة</th><th>المسار</th><th></th></tr></thead><tbody>' +
        (S.hr.leaves || []).slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); }).map(function (l) {
          var e = empById(l.employeeId);
          return "<tr><td>" + esc(e ? e.name : "—") + "</td><td>" + esc(LEAVE_TYPE[l.type] || l.type) +
            "</td><td>" + esc(D.fmtDate(l.fromDate)) + "</td><td>" + esc(D.fmtDate(l.toDate)) +
            "</td><td>" + leaveDays(l) + "</td><td>" +
            '<span class="badge ' + (l.status === "approved" ? "ok" : l.status === "rejected" ? "bad" : "warn") + '">' +
            esc(l.status === "approved" ? "معتمدة" : l.status === "rejected" ? "مرفوضة" : "معلقة") + "</span></td>" +
            "<td>" + leavePath(l) + "</td>" +
            "<td>" + leaveActions(l) + "</td></tr>";
        }).join("") + "</tbody></table></div>"
        : '<div class="empty"><strong>مفيش طلبات إجازة</strong>الطلبات اللي بتتسجل هنا هي اللي بتتخصم من الرصيد.</div>') +
      "</div>";

    var permsCard = '<div class="card"><div class="card-head"><h2>أذونات التأخير والانصراف</h2><span class="spacer"></span>' +
        '<button class="btn small primary" data-act="new-permission">إذن جديد</button></div>' +
      (perms.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>النوع</th><th>التاريخ</th><th>من–إلى</th><th>دقايق</th><th>الحالة</th><th></th></tr></thead><tbody>' +
        perms.map(function (x) {
          var e = empById(x.employeeId);
          return "<tr><td>" + esc(e ? e.name : (x.employeeName || "—")) + "</td><td>" + esc(x.type === "late_arrival" ? "تأخير" : "انصراف مبكر") +
            '</td><td class="nowrap">' + esc(D.fmtDate(x.date)) + "</td><td>" + esc((x.fromTime || "—") + (x.toTime ? "–" + x.toTime : "")) +
            "</td><td>" + esc(x.minutes || 0) + "</td><td>" + statusBadge(x.status) + "</td><td>" +
            (x.status === "pending"
              ? '<button class="btn small primary" data-act="decide-permission" data-id="' + esc(x.id) + '" data-decision="approved">موافقة</button> ' +
                '<button class="btn small danger" data-act="decide-permission" data-id="' + esc(x.id) + '" data-decision="rejected">رفض</button> '
              : '<button class="btn small" data-act="delete-permission" data-id="' + esc(x.id) + '">حذف</button> ') +
            '<button class="btn small" data-act="form-for" data-id="permission|' + esc(x.id) + '|' + esc(x.employeeId) + '">نموذج</button>' +
            "</td></tr>";
        }).join("") + "</tbody></table></div>"
        : '<div class="empty"><strong>مفيش أذونات</strong>سجّل إذن تأخير أو انصراف مبكر، ولما يتعتمد بيتسجل حضور.</div>') +
      "</div>";

    var missionsCard = '<div class="card"><div class="card-head"><h2>المأموريات</h2><span class="spacer"></span>' +
        '<button class="btn small primary" data-act="new-mission">مأمورية جديدة</button></div>' +
      (missions.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>النوع</th><th>الجهة</th><th>من</th><th>إلى</th><th>أيام</th><th>الحالة</th><th></th></tr></thead><tbody>' +
        missions.map(function (x) {
          var e = empById(x.employeeId);
          return "<tr><td>" + esc(e ? e.name : (x.employeeName || "—")) + "</td><td>" + esc(x.scope === "external" ? "خارجية" : "داخلية") +
            "</td><td>" + esc(x.destination || "—") + '</td><td class="nowrap">' + esc(D.fmtDate(x.fromDate)) +
            '</td><td class="nowrap">' + esc(D.fmtDate(x.toDate)) + "</td><td>" + esc(missionDays(x)) + "</td><td>" + statusBadge(x.status) + "</td><td>" +
            (x.status === "pending"
              ? '<button class="btn small primary" data-act="decide-mission" data-id="' + esc(x.id) + '" data-decision="approved">موافقة</button> ' +
                '<button class="btn small danger" data-act="decide-mission" data-id="' + esc(x.id) + '" data-decision="rejected">رفض</button> '
              : '<button class="btn small" data-act="delete-mission" data-id="' + esc(x.id) + '">حذف</button> ') +
            '<button class="btn small" data-act="form-for" data-id="mission|' + esc(x.id) + '|' + esc(x.employeeId) + '">نموذج</button>' +
            "</td></tr>";
        }).join("") + "</tbody></table></div>"
        : '<div class="empty"><strong>مفيش مأموريات</strong>المأمورية المعتمدة بتتسجل حضور «مأمورية» لكل يوم.</div>') +
      "</div>";

    return {
      title: "الحضور والانصراف",
      crumb: "",
      html: hrGuard() + tabs + (S.attTab === "leaves" ? leavesList : S.attTab === "perms" ? permsCard : S.attTab === "missions" ? missionsCard : day),
      after: function () {
        var d = document.getElementById("attDate");
        if (d) d.addEventListener("change", function () { S.attDate = d.value; D.render(); });
        var dd = document.getElementById("attDept");
        if (dd) dd.addEventListener("change", function () { S.attDept = dd.value; D.render(); });
      }
    };
  };

  /* ---------------- المرحلة الثانية ---------------- */
  /* ---------------- الرواتب ---------------- */
  function payMonth() {
    if (!S.payMonth) S.payMonth = today().slice(0, 7);
    return S.payMonth;
  }
  function payLines(month) {
    return (S.hr.payroll || []).filter(function (l) { return String(l.month) === month; });
  }
  function monthLabel(m) {
    var names = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    return names[Number(m.slice(5, 7)) - 1] + " " + m.slice(0, 4);
  }
  var PAY_STATUS = { draft: "مسودة", approved: "معتمدة", paid: "مصروفة" };

  VIEWS.payroll = function () {
    var month = payMonth();
    var lines = payLines(month);
    var emps = activeEmployees();
    var missing = emps.filter(function (e) {
      return !lines.some(function (l) { return l.employeeId === e.id; });
    });
    var totals = { basic: 0, allowances: 0, overtime: 0, bonus: 0, absenceDeduction: 0, insurance: 0, tax: 0, otherDeductions: 0, net: 0 };
    lines.forEach(function (l) {
      Object.keys(totals).forEach(function (k) { totals[k] += num(l[k]); });
    });
    var anyPaid = lines.some(function (l) { return l.status === "paid"; });

    var rows = lines.map(function (l) {
      var e = empById(l.employeeId);
      return '<tr data-act="pay-edit" data-id="' + esc(l.id) + '">' +
        '<td><div class="truncate" style="font-weight:700">' + esc(l.employeeName || (e ? e.name : "—")) + "</div>" +
          '<div class="cell-sub">' + esc(e ? (e.code || "") : "") + "</div></td>" +
        "<td>" + esc(money(l.basic)) + "</td><td>" + esc(money(l.allowances)) + "</td>" +
        "<td>" + esc(money(l.overtime)) + "</td><td>" + esc(money(l.absenceDeduction)) + "</td>" +
        "<td>" + esc(money(l.insurance)) + "</td><td>" + esc(money(l.tax)) + "</td>" +
        '<td style="font-weight:700">' + esc(money(l.net)) + "</td>" +
        '<td><span class="badge ' + (l.status === "paid" ? "ok" : l.status === "approved" ? "warn" : "") + '">' +
          esc(PAY_STATUS[l.status] || l.status) + "</span></td></tr>";
    }).join("");

    var cards = lines.map(function (l) {
      var e = empById(l.employeeId);
      return '<div class="mobile-card" data-act="pay-edit" data-id="' + esc(l.id) + '">' +
        '<div class="mc-top"><div class="mc-name truncate">' + esc(l.employeeName || (e ? e.name : "—")) + '</div><span class="spacer"></span>' +
        '<span class="badge ' + (l.status === "paid" ? "ok" : l.status === "approved" ? "warn" : "") + '">' + esc(PAY_STATUS[l.status] || l.status) + "</span></div>" +
        '<div class="cell-sub">الصافي: ' + esc(money(l.net)) + "</div>" +
        '<div class="mc-meta"><span>أساسي ' + esc(money(l.basic)) + "</span><span>بدلات " + esc(money(l.allowances)) + "</span></div></div>";
    }).join("");

    var toolbar = '<div class="card"><div class="toolbar">' +
      '<div class="field"><label for="payMonth">الشهر</label><input class="input" id="payMonth" type="month" value="' + esc(month) + '"></div>' +
      '<div class="field grow" style="align-self:end"><span class="small muted">' + D.pl(lines.length, "سطر") + " · " + D.pl(missing.length, "موظف") + " لسه ملهمش سطر</span></div>" +
      '<div class="field" style="align-self:end"><button class="btn small primary" data-act="pay-generate" type="button">توليد سطور الناقصين</button></div>' +
      "</div>" +
      '<div class="result-line" style="margin-top:12px"><span>' + esc(monthLabel(month)) + " · إجمالي الصافي: " + esc(money(totals.net)) + "</span>" +
      '<span class="spacer"></span>' +
      '<button class="btn small" data-act="pay-csv" type="button">تصدير Excel</button>' +
      (canDo("payroll.approve")
        ? '<button class="btn small' + (anyPaid ? "" : " primary") + '" data-act="pay-approve" data-id="approved" type="button"' + (anyPaid ? " disabled" : "") + ">اعتماد الدورة</button>" +
          '<button class="btn small" data-act="pay-approve" data-id="paid" type="button"' + (lines.length ? "" : " disabled") + ">تسجيل الصرف</button>"
        : '<span class="small muted">الاعتماد محتاج صلاحية اعتماد الرواتب</span>') +
      "</div></div>";

    return {
      title: "الرواتب",
      crumb: monthLabel(month),
      html: hrGuard() + toolbar +
        (lines.length
          ? '<div class="table-wrap" style="margin-top:14px"><table class="data"><thead><tr>' +
              "<th>الموظف</th><th>الأساسي</th><th>بدلات</th><th>إضافي</th><th>خصم غياب</th><th>تأمينات</th><th>ضرايب</th><th>الصافي</th><th>الحالة</th>" +
            "</tr></thead><tbody>" + rows + "</tbody></table></div>" +
            '<div class="mobile-cards" style="margin-top:14px">' + cards + "</div>"
          : '<div class="empty" style="margin-top:14px"><strong>مفيش دورة رواتب للشهر ده</strong>اضغط «توليد سطور الناقصين» عشان تبدأ من رواتب الموظفين المسجلة.</div>'),
      after: function () {
        var m = document.getElementById("payMonth");
        if (m) m.addEventListener("change", function () { S.payMonth = m.value; D.render(); });
      }
    };
  };

  /* توليد سطور الشهر من ملفات الموظفين + خصم الغياب من الحضور */
  A["pay-generate"] = function () {
    var month = payMonth();
    var lines = payLines(month);
    var emps = activeEmployees().filter(function (e) {
      return !lines.some(function (l) { return l.employeeId === e.id; });
    });
    if (!emps.length) { D.toast("كل الموظفين ليهم سطور في الشهر ده"); return; }
    var absences = {};
    (S.hr.attendance || []).forEach(function (r) {
      if (String(r.date).indexOf(month) !== 0) return;
      if (r.status === "absent") absences[r.employeeId] = (absences[r.employeeId] || 0) + 1;
    });
    var jobs = emps.map(function (e) {
      var basic = num(e.basicSalary);
      var dayRate = basic ? basic / 30 : 0;
      var absent = absences[e.id] || 0;
      return D.api({
        action: "savePayroll", pin: S.pin,
        line: {
          month: month, employeeId: e.id, employeeName: e.name,
          basic: basic, allowances: num(e.allowances), overtime: 0, bonus: 0,
          absenceDeduction: Math.round(dayRate * absent), insurance: 0, tax: 0, otherDeductions: 0,
          status: "draft", note: absent ? absent + " يوم غياب" : ""
        }
      });
    });
    Promise.all(jobs).then(function () {
      D.toast("اتولّد " + D.pl(emps.length, "سطر") + " راتب");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر توليد الدورة", true); });
  };

  A["pay-approve"] = function (status) {
    var month = payMonth();
    var label = status === "paid" ? "تسجيل صرف" : "اعتماد";
    if (!window.confirm(label + " دورة " + monthLabel(month) + "؟")) return;
    D.api({ action: "approvePayroll", pin: S.pin, month: month, status: status }).then(function () {
      D.toast("اتعمل " + label + " للدورة");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر تحديث الدورة", true); });
  };

  A["pay-edit"] = function (id) {
    var l = (S.hr.payroll || []).filter(function (x) { return x.id === id; })[0];
    if (!l) return;
    function f(label, k, val) {
      return '<div class="field"><label for="p_' + k + '">' + label + "</label>" +
        '<input class="input" id="p_' + k + '" type="number" min="0" step="50" value="' + esc(val || 0) + '"></div>';
    }
    D.modal("<h2>" + esc(l.employeeName || "سطر راتب") + "</h2>" +
      '<p class="small muted" style="margin-bottom:10px">' + esc(monthLabel(String(l.month))) + " · الحالة: " + esc(PAY_STATUS[l.status] || l.status) + "</p>" +
      '<div class="grid two">' + f("الأساسي", "basic", l.basic) + f("البدلات", "allowances", l.allowances) +
        f("إضافي", "overtime", l.overtime) + f("مكافأة", "bonus", l.bonus) +
        f("خصم غياب", "absenceDeduction", l.absenceDeduction) + f("تأمينات", "insurance", l.insurance) +
        f("ضرايب", "tax", l.tax) + f("خصومات أخرى", "otherDeductions", l.otherDeductions) + "</div>" +
      '<div class="field" style="margin-top:10px"><label for="p_note">ملاحظة</label><input class="input" id="p_note" value="' + esc(l.note || "") + '"></div>' +
      '<div class="modal-foot"><button class="btn primary" data-act="save-payroll" data-id="' + esc(l.id) + '">حفظ</button>' +
      '<button class="btn" data-act="print-payslip" data-id="' + esc(l.id) + '">طباعة كشف الراتب</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };

  A["save-payroll"] = function (id) {
    var l = (S.hr.payroll || []).filter(function (x) { return x.id === id; })[0];
    if (!l) return;
    function v(k) { var el = document.getElementById("p_" + k); return el ? num(el.value) : 0; }
    var line = {
      id: id, month: l.month, employeeId: l.employeeId, employeeName: l.employeeName,
      basic: v("basic"), allowances: v("allowances"), overtime: v("overtime"), bonus: v("bonus"),
      absenceDeduction: v("absenceDeduction"), insurance: v("insurance"), tax: v("tax"),
      otherDeductions: v("otherDeductions"), status: l.status,
      note: (document.getElementById("p_note") || {}).value || ""
    };
    D.api({ action: "savePayroll", pin: S.pin, line: line }).then(function () {
      D.closeModal(); D.toast("اتحفظ سطر الراتب");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر الحفظ", true); });
  };

  function payslipHTML(l, e) {
    var brand = (window.MASAR_CONFIG && MASAR_CONFIG.companyName) ? String(MASAR_CONFIG.companyName).split(/\s*[–-]\s*/)[0] : "مسار";
    function row(label, val, bold) {
      return "<tr" + (bold ? ' class="strong"' : "") + "><td>" + esc(label) + "</td><td>" + esc(money(val)) + "</td></tr>";
    }
    var earnings = row("الراتب الأساسي", l.basic) + row("البدلات", l.allowances) +
      (num(l.overtime) ? row("ساعات إضافية", l.overtime) : "") + (num(l.bonus) ? row("مكافأة", l.bonus) : "");
    var deductions = row("خصم غياب", l.absenceDeduction) + row("تأمينات", l.insurance) +
      row("ضرايب", l.tax) + row("خصومات أخرى", l.otherDeductions);
    var gross = num(l.basic) + num(l.allowances) + num(l.overtime) + num(l.bonus);
    var ded = num(l.absenceDeduction) + num(l.insurance) + num(l.tax) + num(l.otherDeductions);
    return "<!doctype html><html lang='ar-EG' dir='rtl'><head><meta charset='utf-8'>" +
      "<title>كشف راتب — " + esc(l.employeeName || (e ? e.name : "")) + " — " + esc(monthLabel(String(l.month))) + "</title>" +
      "<style>" + D.brandVars() +
      "@page{size:A4;margin:14mm}" +
      "body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:#12211f;margin:0;padding:0;background:#fff}" +
      ".slip{max-width:720px;margin:0 auto}" +
      ".head{display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid var(--brand);padding-bottom:12px;margin-bottom:18px}" +
      ".brand{display:flex;align-items:center;gap:10px}" +
      ".mark{width:38px;height:38px;border-radius:10px;background:var(--brand);color:#fff;display:grid;place-items:center;font-weight:800;font-size:18px}" +
      ".brand b{font-size:18px}.brand span{display:block;font-size:12px;color:#6b7c79}" +
      ".title{font-size:15px;font-weight:800;color:var(--brand)}" +
      ".meta{display:grid;grid-template-columns:1fr 1fr;gap:6px 18px;font-size:13px;margin-bottom:16px}" +
      ".meta div{display:flex;justify-content:space-between;border-bottom:1px dotted #d8e3e0;padding:4px 0}" +
      ".meta b{font-weight:700}" +
      "table{width:100%;border-collapse:collapse;font-size:13px;margin-bottom:12px}" +
      "th{background:#f1f7f5;text-align:right;padding:8px;border:1px solid #dbe7e4;font-size:12.5px}" +
      "td{padding:8px;border:1px solid #dbe7e4}" +
      "tr.strong td{font-weight:800;background:#f8fbfa}" +
      ".net{display:flex;justify-content:space-between;align-items:center;background:var(--brand);color:#fff;padding:12px 14px;border-radius:10px;font-size:16px;font-weight:800;margin-top:6px}" +
      ".foot{margin-top:22px;font-size: 12px;color:#6b7c79;display:flex;justify-content:space-between;border-top:1px solid #dbe7e4;padding-top:10px}" +
      ".sign{margin-top:34px;display:flex;justify-content:space-between;font-size:12px;color:#41524f}" +
      ".sign div{width:45%;border-top:1px solid #9fb3ae;padding-top:6px;text-align:center}" +
      "</style></head><body><div class='slip'>" +
      "<div class='head'><div class='brand'><div class='mark'>م</div><div><b>" + esc(brand) + "</b><span>كشف راتب</span></div></div>" +
      "<div class='title'>" + esc(monthLabel(String(l.month))) + "</div></div>" +
      "<div class='meta'>" +
        "<div><span>الموظف</span><b>" + esc(l.employeeName || (e ? e.name : "—")) + "</b></div>" +
        "<div><span>الكود</span><b>" + esc(e ? (e.code || "—") : "—") + "</b></div>" +
        "<div><span>المسمى</span><b>" + esc(e ? (e.jobTitle || "—") : "—") + "</b></div>" +
        "<div><span>الإدارة</span><b>" + esc(e ? (deptName(e.department) || "—") : "—") + "</b></div>" +
        "<div><span>تاريخ التعيين</span><b>" + esc(e && e.hireDate ? D.fmtDate(e.hireDate) : "—") + "</b></div>" +
        "<div><span>الحالة</span><b>" + esc(PAY_STATUS[l.status] || l.status) + "</b></div>" +
      "</div>" +
      "<table><thead><tr><th colspan='2'>المستحقات</th></tr></thead><tbody>" + earnings +
        "<tr class='strong'><td>إجمالي المستحقات</td><td>" + esc(money(gross)) + "</td></tr></tbody></table>" +
      "<table><thead><tr><th colspan='2'>الاستقطاعات</th></tr></thead><tbody>" + deductions +
        "<tr class='strong'><td>إجمالي الاستقطاعات</td><td>" + esc(money(ded)) + "</td></tr></tbody></table>" +
      "<div class='net'><span>الصافي المستحق</span><span>" + esc(money(l.net)) + "</span></div>" +
      (l.note ? "<p style='font-size:12px;color:#41524f;margin-top:10px'>ملاحظة: " + esc(l.note) + "</p>" : "") +
      "<div class='sign'><div>توقيع الموظف</div><div>الموارد البشرية</div></div>" +
      "<div class='foot'><span>صادر في " + esc(D.fmtDate(new Date().toISOString())) + "</span><span>" + esc(brand) + "</span></div>" +
      "</div></body></html>";
  }

  A["print-payslip"] = function (id) {
    var l = (S.hr.payroll || []).filter(function (x) { return x.id === id; })[0];
    if (!l) return;
    var e = empById(l.employeeId);
    var w = window.open("", "_blank");
    if (!w) { D.toast("المتصفح منع فتح نافذة الطباعة", true); return; }
    w.document.open();
    w.document.write(payslipHTML(l, e));
    w.document.close();
    w.focus();
    setTimeout(function () { try { w.print(); } catch (err) {} }, 500);
  };

  A["pay-csv"] = function () {
    var month = payMonth();
    var lines = payLines(month);
    if (!lines.length) { D.toast("مفيش سطور للتصدير", true); return; }
    var head = ["الموظف", "الأساسي", "البدلات", "إضافي", "مكافأة", "خصم غياب", "تأمينات", "ضرايب", "خصومات أخرى", "الصافي", "الحالة"];
    var rows = lines.map(function (l) {
      return [l.employeeName || "", l.basic, l.allowances, l.overtime, l.bonus,
        l.absenceDeduction, l.insurance, l.tax, l.otherDeductions, l.net, PAY_STATUS[l.status] || l.status];
    });
    if (D.xlsxDownload) {
      D.xlsxDownload("masar-payroll-" + month + ".xlsx", "كشف الرواتب", head, rows);
      return;
    }
    var csv = "\uFEFF" + [head].concat(rows).map(function (r) {
      return r.map(function (v) { return '"' + String(v === undefined || v === null ? "" : v).replace(/"/g, '""') + '"'; }).join(",");
    }).join("\n");
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "masar-payroll-" + month + ".csv";
    a.click();
    D.toast("اتصدّر كشف الرواتب");
  };
  /* ---------------- التقييم والأداء ---------------- */
  var CRITERIA = [
    { k: "scoreWork", l: "إنجاز العمل" },
    { k: "scoreQuality", l: "جودة الشغل" },
    { k: "scoreTeamwork", l: "العمل الجماعي" },
    { k: "scoreInitiative", l: "المبادرة" },
    { k: "scoreDiscipline", l: "الالتزام" }
  ];
  var RATING_BADGE = { "ممتاز": "ok", "جيد جدًا": "ok", "جيد": "warn", "محتاج تحسين": "bad" };

  VIEWS.performance = function () {
    var list = (S.hr.reviews || []).slice().sort(function (a, b) {
      return String(b.period || "").localeCompare(String(a.period || "")) || String(b.createdAt).localeCompare(String(a.createdAt));
    });
    var scored = list.filter(function (r) { return r.total !== "" && r.total != null; });
    var avg = scored.length ? Math.round(scored.reduce(function (a, r) { return a + num(r.total); }, 0) / scored.length * 100) / 100 : 0;

    /* تقدّم الدورة: مين خلّص تقييمه الذاتي ومين المدير لسه — من cycleProgress_ */
    var cycles = (S.hr.reviewCycles || []);
    var progressCards = cycles.map(function (c) {
      var pr = c.progress || {};
      return '<div class="card" style="margin-bottom:10px"><div class="card-head"><h2>' + esc(c.name || c.id) + "</h2>" +
        '<span class="spacer"></span><span class="badge ' + (String(c.status) === "open" ? "ok" : "") + '">' +
        (String(c.status) === "open" ? "مفتوحة" : String(c.status) === "closed" ? "مقفولة" : "مسودة") + "</span></div>" +
        (c.selfFrom || c.managerFrom
          ? '<div class="cell-sub" style="margin:-2px 0 10px">' +
              (c.selfFrom ? "التقييم الذاتي من " + D.fmtDate(c.selfFrom) + (c.selfTo ? " لـ " + D.fmtDate(c.selfTo) : "") : "") +
              (c.managerFrom ? (c.selfFrom ? " · " : "") + "تقييم المدير من " + D.fmtDate(c.managerFrom) + (c.managerTo ? " لـ " + D.fmtDate(c.managerTo) : "") : "") +
            "</div>"
          : "") +
        '<div class="kpi-strip">' +
          '<div class="kpi"><div class="n">' + num(pr.total) + '</div><div class="l">تقييم</div></div>' +
          '<div class="kpi"><div class="n">' + num(pr.selfDone) + '</div><div class="l">تقييم ذاتي خلص</div></div>' +
          '<div class="kpi"><div class="n">' + num(pr.managerDone) + '</div><div class="l">تقييم المدير</div></div>' +
          '<div class="kpi"><div class="n">' + num(pr.final) + '</div><div class="l">نهائي</div></div>' +
          '<div class="kpi"><div class="n">' + num(pr.acknowledged) + '</div><div class="l">إقرار الموظف</div></div>' +
        "</div></div>";
    }).join("");

    var rows = list.map(function (r) {
      var e = empById(r.employeeId);
      return '<tr data-act="open-review" data-id="' + esc(r.id) + '">' +
        '<td><div class="truncate" style="font-weight:700">' + esc(r.employeeName || (e ? e.name : "—")) + "</div>" +
          '<div class="cell-sub">' + esc(e ? (e.jobTitle || "") : "") + "</div></td>" +
        '<td><bdi dir="ltr">' + esc(r.period) + "</bdi></td>" +
        '<td style="font-weight:700">' + (r.total === "" || r.total == null ? "—" : esc(r.total) + " من 5") + "</td>" +
        '<td><span class="badge ' + (RATING_BADGE[r.rating] || "") + '">' + esc(r.rating || "—") + "</span></td>" +
        '<td><span class="badge ' + (r.status === "final" ? "ok" : "") + '">' + (r.status === "final" ? "نهائي" : "مسودة") + "</span></td></tr>";
    }).join("");

    var cards = list.map(function (r) {
      var e = empById(r.employeeId);
      /* الحالة هي أهم حاجة في السطر: بتقعد جنب الاسم. والدرجة والتقدير بيظهروا بس لما يبقوا موجودين،
         مش شرطة سايبة في دايرة بتتقري كزرار بايظ. */
      return '<div class="mobile-card" data-act="open-review" data-id="' + esc(r.id) + '">' +
        '<div class="mc-top"><div class="mc-name truncate">' + esc(r.employeeName || (e ? e.name : "—")) + '</div><span class="spacer"></span>' +
        '<span class="badge ' + (r.status === "final" ? "ok" : "") + '">' + (r.status === "final" ? "نهائي" : "مسودة") + "</span></div>" +
        '<div class="cell-sub">' + esc(r.period) +
          (r.total === "" || r.total == null ? "" : " · الدرجة " + esc(r.total) + " من 5") +
          (r.rating ? " · " + esc(r.rating) : "") +
        "</div></div>";
    }).join("");

    return {
      title: "التقييم والأداء",
      crumb: scored.length ? "متوسط " + avg + " من 5" : "",
      html: hrGuard() + progressCards +
        '<div class="card"><div class="result-line"><span>' + D.pl(list.length, "تقييم") +
          (scored.length ? " · متوسط الفريق " + avg + " من 5" : "") + '</span><span class="spacer"></span>' +
          '<button class="btn small primary" data-act="new-review" type="button">تقييم جديد</button></div></div>' +
        (list.length
          ? '<div class="table-wrap" style="margin-top:14px"><table class="data"><thead><tr>' +
              "<th>الموظف</th><th>الفترة</th><th>الدرجة</th><th>التقدير</th><th>الحالة</th>" +
            "</tr></thead><tbody>" + rows + "</tbody></table></div>" +
            '<div class="mobile-cards" style="margin-top:14px">' + cards + "</div>"
          : '<div class="empty" style="margin-top:14px"><strong>مفيش تقييمات لسه</strong>ابدأ بتقييم أول موظف — الدرجة بتتحسب من 5 بنود والدرجة النهائية من 5.</div>')
    };
  };

  function selfLink(token) {
    var base = location.href.replace(/[^/]*$/, "");
    return base + "self-review.html?t=" + encodeURIComponent(token || "");
  }

  /* بلوك التقييم الذاتي جوه مودال التقييم */
  function selfBlock(r) {
    if (!r || !r.id) return '<p class="small muted" style="margin-top:12px">بعد الحفظ هيظهر هنا لينك تقييم ذاتي تبعته للموظف.</p>';
    var link = selfLink(r.selfToken);
    var submitted = !!r.selfSubmittedAt;
    var rows = CRITERIA.map(function (c) {
      var mgr = r[c.k];
      var self = r["self" + c.k.charAt(0).toUpperCase() + c.k.slice(1)];
      return "<tr><td>" + esc(c.l) + "</td><td>" + (mgr === undefined || mgr === "" ? "—" : esc(mgr)) +
        "</td><td>" + (submitted ? (self === undefined || self === "" ? "—" : esc(self)) : "—") + "</td></tr>";
    }).join("");
    return '<div class="card" style="margin-top:12px;box-shadow:none"><div class="card-head"><h3>التقييم الذاتي</h3>' +
      '<span class="badge ' + (submitted ? "ok" : "warn") + '">' + (submitted ? "اتسلّم " + esc(D.fmtDate(r.selfSubmittedAt)) : "مستني الموظف") + "</span></div>" +
      '<div class="field"><label for="selfLink">لينك التقييم الذاتي (ابعته للموظف)</label>' +
        '<input class="input ltr" id="selfLink" readonly value="' + esc(link) + '"></div>' +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:8px">' +
        '<button class="btn small" data-act="copy-self-link" type="button">انسخ اللينك</button></div>' +
      (submitted ? '<table class="data" style="margin-top:10px"><thead><tr><th>البند</th><th>تقييم المدير</th><th>تقييم الموظف</th></tr></thead><tbody>' + rows +
        '</tbody></table>' + (r.selfTotal !== undefined && r.selfTotal !== "" ? '<p class="small" style="margin-top:8px">متوسط الموظف: <b>' + esc(r.selfTotal) + "</b> من 5</p>" : "") +
        (r.selfNote ? '<p class="small muted" style="margin-top:6px">ملاحظة الموظف: ' + esc(r.selfNote) + "</p>" : "")
        : '<p class="small muted" style="margin-top:8px">لما الموظف يملا التقييم، درجاته هتظهر هنا جنب درجاتك بنفس البنود.</p>') +
      "</div>";
  }

  /* أهداف الموظف جوه مودال التقييم */
  function objBlock(r) {
    if (!r || !r.employeeId) return "";
    var objs = (S.hr.objectives || []).filter(function (o) { return o.employeeId === r.employeeId; });
    if (!objs.length) return "";
    return '<div class="card" style="margin-top:12px;box-shadow:none"><div class="card-head"><h3>أهداف الموظف</h3></div>' +
      '<table class="data"><thead><tr><th>الهدف</th><th>المستهدف</th><th>الوزن</th><th>الإنجاز</th></tr></thead><tbody>' +
      objs.map(function (o) {
        return "<tr><td>" + esc(o.title) + "</td><td>" + esc(o.target || "—") + "</td><td>" + num(o.weight) + "%</td><td>" + num(o.progress) + "%</td></tr>";
      }).join("") + "</tbody></table></div>";
  }

  function reviewModal(rv) {
    var r = rv || {};
    var empOpts = activeEmployees().map(function (e) {
      return '<option value="' + esc(e.id) + '"' + (r.employeeId === e.id ? " selected" : "") + ">" + esc(e.name) + " — " + esc(e.jobTitle || "") + "</option>";
    }).join("");
    var scoreInputs = CRITERIA.map(function (c) {
      return '<div class="field"><label for="r_' + c.k + '">' + c.l + " (0–5)</label>" +
        '<input class="input" id="r_' + c.k + '" type="number" min="0" max="5" step="0.5" value="' + esc(r[c.k] === undefined ? "" : r[c.k]) + '"></div>';
    }).join("");
    D.modal("<h2>" + (rv ? "تعديل تقييم" : "تقييم جديد") + "</h2>" +
      '<div class="grid two">' +
        '<div class="field"><label for="r_emp">الموظف *</label><select class="select" id="r_emp">' + empOpts + "</select></div>" +
        '<div class="field"><label for="r_period">الفترة *</label><input class="input" id="r_period" placeholder="مثال: 2026-Q4" value="' + esc(r.period || "") + '"></div>' +
        '<div class="field"><label for="r_cycle">نوع الدورة</label><select class="select" id="r_cycle">' +
          ["ربع سنوي", "نص سنوي", "سنوي"].map(function (c) {
            return '<option value="' + c + '"' + ((r.cycle || "ربع سنوي") === c ? " selected" : "") + ">" + c + "</option>";
          }).join("") + "</select></div>" +
        '<div class="field"><label for="r_status">الحالة</label><select class="select" id="r_status">' +
          '<option value="draft"' + (r.status !== "final" ? " selected" : "") + ">مسودة</option>" +
          '<option value="final"' + (r.status === "final" ? " selected" : "") + ">نهائي</option></select></div>" +
      "</div>" +
      '<div class="grid two" style="margin-top:10px">' + scoreInputs + "</div>" +
      '<div class="field" style="margin-top:10px"><label for="r_strengths">نقاط القوة</label><textarea class="textarea" id="r_strengths">' + esc(r.strengths || "") + "</textarea></div>" +
      '<div class="field" style="margin-top:10px"><label for="r_improvements">محتاج يتحسّن</label><textarea class="textarea" id="r_improvements">' + esc(r.improvements || "") + "</textarea></div>" +
      selfBlock(r) +
      objBlock(r) +
      '<div class="modal-foot"><button class="btn primary" data-act="save-review"' + (rv ? ' data-id="' + esc(rv.id) + '"' : "") + ">حفظ التقييم</button>" +
      (rv ? '<button class="btn danger" data-act="delete-review" data-id="' + esc(rv.id) + '">حذف</button>' : "") +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  }

  function objectiveModal(ob, employeeId) {
    var o = ob || {};
    var empOpts = activeEmployees().map(function (e) {
      return '<option value="' + esc(e.id) + '"' + ((o.employeeId || employeeId) === e.id ? " selected" : "") + ">" + esc(e.name) + "</option>";
    }).join("");
    var stOpts = Object.keys({ not_started: 1, in_progress: 1, done: 1, at_risk: 1 }).map(function (k) {
      var labels = { not_started: "لسه مبدئي", in_progress: "شغال عليه", done: "خلص", at_risk: "في خطر" };
      return '<option value="' + k + '"' + ((o.status || "not_started") === k ? " selected" : "") + ">" + labels[k] + "</option>";
    }).join("");
    D.modal("<h2>" + (ob ? "تعديل هدف" : "هدف جديد") + "</h2>" +
      '<div class="grid two">' +
        '<div class="field"><label for="o_emp">الموظف *</label><select class="select" id="o_emp">' + empOpts + "</select></div>" +
        '<div class="field"><label for="o_title">الهدف *</label><input class="input" id="o_title" value="' + esc(o.title || "") + '" placeholder="مثال: تقليل زمن إقفال الحسابات"></div>' +
        '<div class="field"><label for="o_measure">المقياس</label><input class="input" id="o_measure" value="' + esc(o.measure || "") + '" placeholder="مثال: عدد أيام الإقفال"></div>' +
        '<div class="field"><label for="o_target">المستهدف</label><input class="input" id="o_target" value="' + esc(o.target || "") + '" placeholder="مثال: 3 أيام"></div>' +
        '<div class="field"><label for="o_weight">الوزن %</label><input class="input" id="o_weight" type="number" min="0" max="100" value="' + esc(o.weight || 0) + '"></div>' +
        '<div class="field"><label for="o_progress">الإنجاز %</label><input class="input" id="o_progress" type="number" min="0" max="100" value="' + esc(o.progress || 0) + '"></div>' +
        '<div class="field"><label for="o_due">تاريخ الاستحقاق</label><input class="input" id="o_due" type="date" value="' + esc((o.dueDate || "").slice(0, 10)) + '"></div>' +
        '<div class="field"><label for="o_status">الحالة</label><select class="select" id="o_status">' + stOpts + "</select></div>" +
      "</div>" +
      '<div class="field" style="margin-top:10px"><label for="o_desc">وصف</label><textarea class="textarea" id="o_desc">' + esc(o.description || "") + "</textarea></div>" +
      '<div class="modal-foot"><button class="btn primary" data-act="save-objective"' + (ob ? ' data-id="' + esc(ob.id) + '"' : "") + ">حفظ</button>" +
      (ob ? '<button class="btn danger" data-act="delete-objective" data-id="' + esc(ob.id) + '">حذف</button>' : "") +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  }
  A["new-objective"] = function (employeeId) { objectiveModal(null, employeeId); };
  A["edit-objective"] = function (id) {
    var o = (S.hr.objectives || []).filter(function (x) { return x.id === id; })[0];
    if (o) objectiveModal(o);
  };
  A["save-objective"] = function (id) {
    function v(k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; }
    var obj = {
      id: id || undefined, employeeId: v("o_emp"), title: v("o_title"), measure: v("o_measure"),
      target: v("o_target"), weight: num(v("o_weight")), progress: num(v("o_progress")),
      dueDate: v("o_due"), status: v("o_status"), description: v("o_desc")
    };
    var e = empById(obj.employeeId);
    if (e) obj.employeeName = e.name;
    D.api({ action: "saveObjective", pin: S.pin, objective: obj }).then(function () {
      D.closeModal(); D.toast("اتحفظ الهدف");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر حفظ الهدف", true); });
  };
  A["delete-objective"] = function (id) {
    if (!window.confirm("تحذف الهدف ده؟")) return;
    D.api({ action: "deleteObjective", pin: S.pin, id: id }).then(function () {
      D.closeModal(); D.toast("اتحذف الهدف");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر الحذف", true); });
  };

  A["copy-self-link"] = function () {
    var el = document.getElementById("selfLink");
    if (!el) return;
    el.select();
    var done = function () { D.toast("اتنسخ اللينك"); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(el.value).then(done, function () { try { document.execCommand("copy"); done(); } catch (e) {} });
    } else {
      try { document.execCommand("copy"); done(); } catch (e) { D.toast("انسخه يدوي", true); }
    }
  };

  A["new-review"] = function () {
    if (!activeEmployees().length) { D.toast("ضيف موظفين الأول", true); return; }
    reviewModal(null);
  };
  A["open-review"] = function (id) {
    var r = (S.hr.reviews || []).filter(function (x) { return x.id === id; })[0];
    if (r) reviewModal(r);
  };
  A["save-review"] = function (id) {
    function v(k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; }
    var review = {
      id: id || undefined, employeeId: v("r_emp"), period: v("r_period"), cycle: v("r_cycle"),
      status: v("r_status"), strengths: v("r_strengths"), improvements: v("r_improvements"),
      reviewer: "HR"
    };
    CRITERIA.forEach(function (c) { review[c.k] = num(v("r_" + c.k)); });
    var e = empById(review.employeeId);
    if (e) review.employeeName = e.name;
    D.api({ action: "saveReview", pin: S.pin, review: review }).then(function () {
      D.closeModal(); D.toast("اتحفظ التقييم");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر حفظ التقييم", true); });
  };
  A["delete-review"] = function (id) {
    if (!window.confirm("تحذف التقييم ده؟")) return;
    D.api({ action: "deleteReview", pin: S.pin, id: id }).then(function () {
      D.closeModal(); D.toast("اتحذف التقييم");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر الحذف", true); });
  };
  /* ---------------- الطلبات والشكاوى ---------------- */
  var REQ_TYPE = { certificate: "شهادة راتب", advance: "سلفة", data_change: "تعديل بيانات", complaint: "شكوى", other: "أخرى" };
  /* pending: الطلبات اللي جاية من بوابة الموظف (تعديل بيانات وغيره) قبل ما HR تقرر */
  var REQ_STATUS = { pending: "مستني قرار", open: "مفتوح", in_progress: "شغال عليه", done: "خلص", rejected: "مرفوض" };
  var REQ_PRIORITY = { low: "منخفضة", normal: "عادية", high: "مستعجلة" };

  VIEWS.requests = function () {
    var filter = S.reqFilter || "all";
    var all = (S.hr.requests || []).slice().sort(function (a, b) {
      return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
    });
    var list = filter === "all" ? all : all.filter(function (r) { return r.status === filter; });
    if (S.empFocus) list = list.filter(function (r) { return String(r.employeeId) === String(S.empFocus); });
    var counts = {};
    Object.keys(REQ_STATUS).forEach(function (k) { counts[k] = all.filter(function (r) { return r.status === k; }).length; });

    var tabs = '<div class="file-actions" style="margin-bottom:12px;flex-wrap:wrap">' +
      Object.keys(REQ_STATUS).map(function (k) {
        return '<button class="btn small' + (filter === k ? " primary" : "") + '" data-act="req-filter" data-id="' + k + '">' +
          esc(REQ_STATUS[k]) + (counts[k] ? ' <span class="badge">' + counts[k] + "</span>" : "") + "</button>";
      }).join(" ") +
      '<button class="btn small' + (filter === "all" ? " primary" : "") + '" data-act="req-filter" data-id="all">الكل (' + all.length + ")</button></div>";

    var rows = list.map(function (r) {
      var e = empById(r.employeeId);
      return '<tr data-act="open-request" data-id="' + esc(r.id) + '">' +
        '<td><div class="truncate" style="font-weight:700">' + esc(r.employeeName || (e ? e.name : "—")) + "</div>" +
          '<div class="cell-sub">' + esc(e ? (e.jobTitle || "") : "") + "</div></td>" +
        "<td>" + esc(REQ_TYPE[r.type] || r.type || "—") + "</td>" +
        '<td><div class="truncate" title="' + esc(r.subject) + '">' + esc(r.subject) + "</div></td>" +
        '<td><span class="badge ' + (r.priority === "high" ? "bad" : r.priority === "low" ? "" : "warn") + '">' +
          esc(REQ_PRIORITY[r.priority] || r.priority || "—") + "</span></td>" +
        '<td><span class="badge ' + (r.status === "done" ? "ok" : r.status === "rejected" ? "bad" : r.status === "in_progress" ? "warn" : "") + '">' +
          esc(REQ_STATUS[r.status] || r.status) + "</span></td>" +
        "<td>" + (r.createdAt ? esc(D.fmtDate(r.createdAt)) : "—") + "</td></tr>";
    }).join("");

    var cards = list.map(function (r) {
      var e = empById(r.employeeId);
      return '<div class="mobile-card" data-act="open-request" data-id="' + esc(r.id) + '">' +
        '<div class="mc-top"><div class="mc-name truncate">' + esc(r.subject) + '</div><span class="spacer"></span>' +
        '<span class="badge ' + (r.status === "done" ? "ok" : r.status === "rejected" ? "bad" : (r.status === "pending" || r.status === "in_progress") ? "warn" : "") + '">' + esc(REQ_STATUS[r.status] || r.status) + "</span></div>" +
        '<div class="cell-sub">' + esc(r.employeeName || (e ? e.name : "—")) + " · " + esc(REQ_TYPE[r.type] || "") + "</div>" +
        '<div class="mc-meta"><span>' + esc(REQ_PRIORITY[r.priority] || "") + "</span>" +
        (r.createdAt ? "<span>" + esc(D.fmtDate(r.createdAt)) + "</span>" : "") + "</div></div>";
    }).join("");

    return {
      title: "الطلبات والشكاوى",
      crumb: "قسم الطلبات والشكاوى",
      html: hrGuard() + tabs +
        '<p class="approval-count">' + D.pl(list.length, "طلب") + " في القسم ده" + (all.length !== list.length ? " · إجمالي " + D.pl(all.length, "طلب") : "") + "</p>" +
        '<div class="card"><div class="result-line"><span>' + esc(REQ_STATUS[filter] || "كل الطلبات") + "</span><span class=\"spacer\"></span>" +
          '<button class="btn small primary" data-act="new-request" type="button">طلب جديد</button></div></div>' +
        (list.length
          ? '<div class="table-wrap" style="margin-top:14px"><table class="data"><thead><tr>' +
              "<th>الموظف</th><th>النوع</th><th>الموضوع</th><th>الأولوية</th><th>الحالة</th><th>التاريخ</th>" +
            "</tr></thead><tbody>" + rows + "</tbody></table></div>" +
            '<div class="mobile-cards" style="margin-top:14px">' + cards + "</div>"
          : '<div class="empty" style="margin-top:14px"><strong>مفيش طلبات في القسم ده</strong>سجّل طلب موظف (شهادة راتب، سلفة، تعديل بيانات) أو شكوى، وتابعها من هنا لحد ما تتقفل.</div>')
    };
  };

  function requestModal(rq) {
    var r = rq || {};
    var empOpts = activeEmployees().map(function (e) {
      return '<option value="' + esc(e.id) + '"' + (r.employeeId === e.id ? " selected" : "") + ">" + esc(e.name) + "</option>";
    }).join("");
    function opts(map, cur, dflt) {
      return Object.keys(map).map(function (k) {
        var sel = (cur || dflt) === k ? " selected" : "";
        return '<option value="' + k + '"' + sel + ">" + map[k] + "</option>";
      }).join("");
    }
    D.modal("<h2>" + (rq ? "تفاصيل الطلب" : "طلب جديد") + "</h2>" +
      '<div class="grid two">' +
        '<div class="field"><label for="q_emp">الموظف *</label><select class="select" id="q_emp"' + (rq ? " disabled" : "") + ">" + empOpts + "</select></div>" +
        '<div class="field"><label for="q_type">النوع</label><select class="select" id="q_type">' + opts(REQ_TYPE, r.type, "certificate") + "</select></div>" +
        '<div class="field"><label for="q_priority">الأولوية</label><select class="select" id="q_priority">' + opts(REQ_PRIORITY, r.priority, "normal") + "</select></div>" +
        '<div class="field"><label for="q_status">الحالة</label><select class="select" id="q_status">' + opts(REQ_STATUS, r.status, "open") + "</select></div>" +
      "</div>" +
      '<div class="field" style="margin-top:10px"><label for="q_subject">الموضوع *</label><input class="input" id="q_subject" value="' + esc(r.subject || "") + '"></div>' +
      '<div class="field" style="margin-top:10px"><label for="q_details">التفاصيل</label><textarea class="textarea" id="q_details">' + esc(r.details || "") + "</textarea></div>" +
      '<div class="field" style="margin-top:10px"><label for="q_response">الرد / الإجراء</label><textarea class="textarea" id="q_response">' + esc(r.response || "") + "</textarea></div>" +
      '<div class="modal-foot"><button class="btn primary" data-act="save-request"' + (rq ? ' data-id="' + esc(rq.id) + '"' : "") + ">حفظ</button>" +
      (rq ? '<button class="btn danger" data-act="delete-request" data-id="' + esc(rq.id) + '">حذف</button>' : "") +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  }

  A["req-filter"] = function (id) { S.reqFilter = id; D.render(); };
  A["new-request"] = function () {
    if (!activeEmployees().length) { D.toast("ضيف موظفين الأول", true); return; }
    requestModal(null);
  };
  A["open-request"] = function (id) {
    var r = (S.hr.requests || []).filter(function (x) { return x.id === id; })[0];
    if (r) requestModal(r);
  };
  A["save-request"] = function (id) {
    function v(k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; }
    var request = {
      id: id || undefined, employeeId: v("q_emp"), type: v("q_type"), priority: v("q_priority"),
      status: v("q_status"), subject: v("q_subject"), details: v("q_details"), response: v("q_response")
    };
    var e = empById(request.employeeId);
    if (e) request.employeeName = e.name;
    if (!request.subject) { D.toast("اكتب موضوع الطلب", true); return; }
    D.api({ action: "saveRequest", pin: S.pin, request: request }).then(function () {
      D.closeModal(); D.toast(id ? "اتحدّث الطلب" : "اتسجل الطلب");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر الحفظ", true); });
  };
  A["delete-request"] = function (id) {
    if (!window.confirm("تحذف الطلب ده؟")) return;
    D.api({ action: "deleteRequest", pin: S.pin, id: id }).then(function () {
      D.closeModal(); D.toast("اتحذف الطلب");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر الحذف", true); });
  };
  function reportMonths() {
    var set = {};
    set[today().slice(0, 7)] = 1;
    (S.hr.attendance || []).forEach(function (r) { var m = String(r.date || "").slice(0, 7); if (m.length === 7) set[m] = 1; });
    (S.hr.payroll || []).forEach(function (l) { var m = String(l.month || "").slice(0, 7); if (m.length === 7) set[m] = 1; });
    return Object.keys(set).sort().reverse();
  }
  function reportMonth() {
    var months = reportMonths();
    return S.reportMonth && months.indexOf(S.reportMonth) >= 0 ? S.reportMonth : months[0];
  }
  function perEmployeeAttendance(month) {
    return activeEmployees().map(function (e) {
      var c = { present: 0, late: 0, absent: 0, leave: 0, remote: 0, holiday: 0, permission: 0, mission: 0 };
      (S.hr.attendance || []).forEach(function (r) {
        if (r.employeeId !== e.id) return;
        if (String(r.date || "").slice(0, 7) !== month) return;
        if (c[r.status] !== undefined) c[r.status]++;
      });
      /* الأذونات والمأموريات من جداولها هي، مش من حالة الحضور */
      c.permission = (S.hr.permissions || []).filter(function (p) {
        return String(p.employeeId) === String(e.id) && String(p.date || "").slice(0, 7) === month &&
          String(p.status || "") !== "rejected";
      }).length;
      c.mission = (S.hr.missions || []).filter(function (m) {
        return String(m.employeeId) === String(e.id) && String(m.fromDate || "").slice(0, 7) === month &&
          String(m.status || "") !== "rejected";
      }).length;
      var total = c.present + c.late + c.absent + c.leave + c.remote + c.holiday + c.permission + c.mission;
      var worked = c.present + c.late + c.remote;
      return { emp: e, c: c, total: total, rate: total ? Math.round(worked / total * 100) : 0 };
    }).sort(function (a, b) { return b.total - a.total; });
  }
  /* التصدير بقى xlsx حقيقي: أول صف عناوين، والباقي بيانات بأرقامها */
  function csvDownload(filename, rows) {
    if (D.xlsxDownload) {
      D.xlsxDownload(String(filename).replace(/\.csv$/, ".xlsx"), "تقرير", rows[0] || [], rows.slice(1));
      return;
    }
    var csv = "\uFEFF" + rows.map(function (r) {
      return r.map(function (v) { return '"' + String(v === undefined || v === null ? "" : v).replace(/"/g, '""') + '"'; }).join(",");
    }).join("\n");
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    D.toast("اتصدّر " + filename);
  }

  VIEWS.reports = function () {
    var emps = activeEmployees();
    var month = reportMonth();
    var att = (S.hr.attendance || []).filter(function (r) { return String(r.date).indexOf(month) === 0; });
    var attCounts = {};
    att.forEach(function (r) { attCounts[r.status] = (attCounts[r.status] || 0) + 1; });
    var attTotal = att.length;

    var byDept = {};
    emps.forEach(function (e) {
      var d = deptName(e.department) || "بدون إدارة";
      byDept[d] = (byDept[d] || 0) + 1;
    });
    var deptRows = Object.keys(byDept).sort(function (a, b) { return byDept[b] - byDept[a]; }).map(function (d) {
      var pct = emps.length ? Math.round(byDept[d] / emps.length * 100) : 0;
      return { d: d, n: byDept[d], pct: pct };
    });

    var payByMonth = {};
    (S.hr.payroll || []).forEach(function (l) {
      var m = String(l.month);
      if (!payByMonth[m]) payByMonth[m] = { n: 0, net: 0 };
      payByMonth[m].n++;
      payByMonth[m].net += num(l.net);
    });
    var payRows = Object.keys(payByMonth).sort().reverse().slice(0, 6);

    var perEmp = perEmployeeAttendance(month);
    var reviews = S.hr.reviews || [];
    var avgReview = reviews.length ? Math.round(reviews.reduce(function (a, r) { return a + num(r.total); }, 0) / reviews.length * 100) / 100 : 0;
    var openReq = (S.hr.requests || []).filter(function (r) { return r.status === "open" || r.status === "in_progress"; }).length;
    var totalNet = payByMonth[month] ? payByMonth[month].net : 0;

    var kpis = [
      { n: emps.length, l: "موظفين على رأس العمل", h: D.pl((S.hr.employees || []).length, "ملف") },
      { n: attTotal, l: "سجلات حضور الشهر", h: monthLabel(month) },
      { n: attTotal ? Math.round(((attCounts.present || 0) + (attCounts.late || 0) + (attCounts.remote || 0)) / attTotal * 100) + "%" : "—", l: "نسبة الحضور", h: (attCounts.absent || 0) + " غياب" },
      { n: esc(money(totalNet)), l: "صافي رواتب الشهر", h: payByMonth[month] ? D.pl(payByMonth[month].n, "سطر") : "لسه مفيش دورة" },
      { n: reviews.length ? avgReview : "—", l: "متوسط التقييم", h: D.pl(reviews.length, "تقييم") },
      { n: openReq, l: "طلبات مفتوحة", h: openReq ? "محتاجة متابعة" : "مفيش معلق" }
    ];
    var kpiHTML = kpis.map(function (k) {
      return '<div class="kpi" style="text-align:start"><div class="num">' + k.n + '</div><div class="lbl">' + esc(k.l) + '</div><div class="hint">' + esc(k.h) + "</div></div>";
    }).join("");

    var deptTable = '<div class="card"><div class="card-head"><h3>توزيع الموظفين على الإدارات</h3></div>' +
      (deptRows.length ? '<table class="data"><thead><tr><th>الإدارة</th><th>عدد</th><th>النسبة</th></tr></thead><tbody>' +
        deptRows.map(function (r) {
          return "<tr><td>" + esc(r.d) + "</td><td>" + r.n + "</td><td>" + r.pct + "%</td></tr>";
        }).join("") + "</tbody></table>" : '<p class="small muted">مفيش بيانات.</p>') + "</div>";

    var attTable = '<div class="card"><div class="card-head"><h3>الحضور — ' + esc(monthLabel(month)) + "</h3></div>" +
      (attTotal ? '<table class="data"><thead><tr><th>الحالة</th><th>عدد</th><th>النسبة</th></tr></thead><tbody>' +
        Object.keys(STATUS).map(function (k) {
          var n = attCounts[k] || 0;
          return "<tr><td>" + esc(STATUS[k]) + "</td><td>" + n + "</td><td>" + Math.round(n / attTotal * 100) + "%</td></tr>";
        }).join("") + "</tbody></table>" : '<p class="small muted">مفيش سجلات حضور للشهر ده.</p>') + "</div>";

    var payTable = '<div class="card"><div class="card-head"><h3>تكلفة الرواتب — آخر الشهور</h3></div>' +
      (payRows.length ? '<table class="data"><thead><tr><th>الشهر</th><th>سطور</th><th>إجمالي الصافي</th></tr></thead><tbody>' +
        payRows.map(function (m) {
          return "<tr><td>" + esc(monthLabel(m)) + "</td><td>" + payByMonth[m].n + "</td><td>" + esc(money(payByMonth[m].net)) + "</td></tr>";
        }).join("") + "</tbody></table>" : '<p class="small muted">لسه مفيش دورات رواتب.</p>') + "</div>";

    return {
      title: "التقارير",
      crumb: monthLabel(month),
      html: hrGuard() +
        '<div class="file-actions" style="justify-content:flex-start;flex-wrap:wrap;gap:6px;margin-bottom:12px">' +
          reportMonths().slice(0, 12).map(function (m) {
            return '<button class="btn small' + (m === month ? " primary" : "") + '" data-act="report-month" data-id="' + esc(m) + '" type="button">' + esc(monthLabel(m)) + "</button>";
          }).join("") +
        "</div>" +
        '<div class="file-actions" style="justify-content:flex-start;flex-wrap:wrap;gap:6px;margin-bottom:12px">' +
          '<button class="btn small primary" data-act="report-csv" type="button">تصدير ملخص الشهر</button>' +
          '<button class="btn small" data-act="report-csv-emp" type="button">تصدير الموظفين</button>' +
          '<button class="btn small" data-act="report-csv-att" type="button">تصدير الحضور</button>' +
          '<button class="btn small" data-act="report-csv-pay" type="button">تصدير الرواتب</button>' +
          '<span class="small muted" style="align-self:center">ملفات Excel بعناوين عربية وأرقام حقيقية</span>' +
        "</div>" +
        '<div class="grid kpis">' + kpiHTML + "</div>" +
        '<div class="grid two" style="margin-top:14px">' + deptTable + attTable + "</div>" +
        '<div class="card" style="margin-top:14px"><div class="card-head"><h3>حضور الموظفين — ' + esc(monthLabel(month)) + "</h3></div>" +
          (perEmp.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>حاضر</th><th>متأخر</th><th>غائب</th><th>إجازة</th><th>عن بعد</th><th>إجمالي</th><th>نسبة الحضور</th></tr></thead><tbody>' +
            perEmp.map(function (r) {
              return "<tr><td>" + esc(r.emp.name) + '</td><td>' + r.c.present + "</td><td>" + r.c.late + "</td><td>" + r.c.absent +
                "</td><td>" + r.c.leave + "</td><td>" + r.c.remote + "</td><td>" + r.total + "</td><td>" +
                (r.total ? r.rate + "%" : "—") + "</td></tr>";
            }).join("") + "</tbody></table></div>"
            : '<p class="small muted">مفيش موظفين على رأس العمل.</p>') + "</div>" +
        '<div style="margin-top:14px">' + payTable + "</div>"
    };
  };

  A["report-month"] = function (id) {
    if (!id) return;
    S.reportMonth = id;
    render();
  };

  A["report-csv-emp"] = function () {
    var month = reportMonth();
    var rows = [["الكود", "الاسم", "المسمى", "الإدارة", "حاضر", "متأخر", "غائب", "إجازة", "عن بعد", "إجمالي السجلات", "نسبة الحضور %"]];
    perEmployeeAttendance(month).forEach(function (r) {
      rows.push([r.emp.code || "", r.emp.name || "", r.emp.jobTitle || "", deptName(r.emp.department) || "",
        r.c.present, r.c.late, r.c.absent, r.c.leave, r.c.remote, r.total, r.total ? r.rate : ""]);
    });
    csvDownload("masar-employees-" + month + ".csv", rows);
  };

  A["report-csv-att"] = function () {
    var month = reportMonth();
    var rows = [["التاريخ", "الكود", "الاسم", "الحالة", "ملاحظات"]];
    (S.hr.attendance || []).filter(function (r) { return String(r.date || "").slice(0, 7) === month; })
      .slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); })
      .forEach(function (r) {
        var e = empById(r.employeeId) || {};
        rows.push([String(r.date || "").slice(0, 10), e.code || "", e.name || "—", STATUS[r.status] || r.status, r.note || ""]);
      });
    csvDownload("masar-attendance-" + month + ".csv", rows);
  };

  A["report-csv-pay"] = function () {
    var month = reportMonth();
    var rows = [["الكود", "الاسم", "الشهر", "الأساسي", "البدلات", "الخصومات", "الصافي", "الحالة"]];
    (S.hr.payroll || []).filter(function (l) { return String(l.month || "").slice(0, 7) === month; }).forEach(function (l) {
      var e = empById(l.employeeId) || {};
      rows.push([e.code || "", e.name || "—", month, num(l.basic), num(l.allowances), num(l.deductions), num(l.net),
        l.status === "paid" ? "مصروف" : l.status === "approved" ? "معتمد" : "مسودة"]);
    });
    csvDownload("masar-payroll-" + month + ".csv", rows);
  };

  A["report-csv"] = function () {
    var month = reportMonth();
    var emps = activeEmployees();
    var att = (S.hr.attendance || []).filter(function (r) { return String(r.date).indexOf(month) === 0; });
    var attCounts = {};
    att.forEach(function (r) { attCounts[r.status] = (attCounts[r.status] || 0) + 1; });
    var net = (S.hr.payroll || []).filter(function (l) { return String(l.month) === month; })
      .reduce(function (a, l) { return a + num(l.net); }, 0);
    var rows = [
      ["الشهر", monthLabel(month)],
      ["موظفين على رأس العمل", emps.length],
      ["سجلات الحضور", att.length],
      ["حاضر", attCounts.present || 0],
      ["متأخر", attCounts.late || 0],
      ["غائب", attCounts.absent || 0],
      ["إجازة", attCounts.leave || 0],
      ["إجمالي صافي الرواتب", net]
    ];
    var byDept = {};
    emps.forEach(function (e) {
      var d = deptName(e.department) || "بدون إدارة";
      byDept[d] = (byDept[d] || 0) + 1;
    });
    Object.keys(byDept).forEach(function (d) { rows.push(["موظفين — " + d, byDept[d]]); });
    if (D.xlsxDownload) {
      D.xlsxDownload("masar-report-" + month + ".xlsx", "ملخص الشهر", ["البند", "القيمة"], rows);
      return;
    }
    var csv = "\uFEFF" + rows.map(function (r) {
      return r.map(function (v) { return '"' + String(v === undefined || v === null ? "" : v).replace(/"/g, '""') + '"'; }).join(",");
    }).join("\n");
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "masar-report-" + month + ".csv";
    a.click();
    D.toast("اتصدّر ملخص الشهر");
  };

  /* ---------------- الإعدادات (إدارات + حالة النظام) ---------------- */
  /* هوية الشركة: كل مستند بيقراها من هنا وقت الرسم — مفيش اسم أو لوجو متثبت في الكود */
  function settingOf(key) {
    var rows = (S.hr && S.hr.settings) || [];
    var hit = rows.filter(function (r) { return String(r.key) === key; })[0];
    return hit && hit.value !== undefined && hit.value !== null ? String(hit.value) : "";
  }
  function companyCard() {
    function fld(key, label, ph) {
      return '<div class="field"><label for="co_' + key.replace(/\./g, "_") + '">' + esc(label) + "</label>" +
        '<input class="input" id="co_' + key.replace(/\./g, "_") + '" data-setting="' + esc(key) + '" value="' + esc(settingOf(key)) + '" placeholder="' + esc(ph || "") + '"></div>';
    }
    return '<div class="card" style="grid-column:1/-1"><div class="card-head"><h2>هوية الشركة</h2><span class="spacer"></span>' +
      '<button class="btn small primary" data-act="save-company">حفظ الهوية</button></div>' +
      '<p class="small muted">القيم دي بتظهر في ترويسة وتذييل كل نموذج وخطاب وكشف، وبتتقرأ وقت الطباعة — تغييرها هنا بيغيّرها في كل المستندات.</p>' +
      '<div class="grid two">' +
        fld("company.name", "الاسم القانوني (عربي)", "شركة ……………") +
        fld("company.nameEn", "الاسم بالإنجليزي", "Company name") +
        fld("company.brandName", "اسم البراند", "Brand") +
        fld("company.address", "العنوان", "") +
        fld("company.phone", "التليفون", "") +
        fld("company.commercialRegister", "السجل التجاري", "") +
        fld("company.taxId", "الرقم الضريبي", "") +
        fld("company.insuranceNo", "الرقم التأميني للمنشأة", "") +
        fld("company.logoUrl", "رابط اللوجو (Drive أو رابط مباشر)", "https://…") +
        fld("company.legalLine", "سطر إضافي تحت الاسم", "") +
        fld("payroll.currency", "عملة المسير", "EGP") +
      "</div>" +
      '<div class="field" style="margin-top:10px"><label for="co_logo_file">أو ارفع اللوجو (PNG/JPG لحد 2 ميجا)</label>' +
        '<input class="input" id="co_logo_file" type="file" accept="image/png,image/jpeg" data-act="upload-logo-file"></div>' +
      (settingOf("company.logoUrl") ? '<div style="margin-top:10px"><img src="' + esc(settingOf("company.logoUrl")) + '" alt="لوجو الشركة" style="height:64px;max-width:220px;object-fit:contain"></div>' : "") +
      "</div>";
  }

  VIEWS.settings = function () {
    var depts = (S.hr.departments || []);
    var caps = S.hrCaps || {};
    function capRow(name, label) {
      return "<tr><td>" + esc(label) + "</td><td>" + (caps[name] ? '<span class="badge ok">مفعّل</span>' : '<span class="badge warn">محتاج المرحلة الثانية</span>') + "</td></tr>";
    }
    return {
      title: "الإعدادات",
      crumb: "",
      html: hrGuard() + '<div class="grid two">' +
        companyCard() +
        '<div class="card"><div class="card-head"><h2>الإدارات</h2><span class="spacer"></span>' +
          '<button class="btn small primary" data-act="new-dept">إدارة جديدة</button></div>' +
          (depts.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الإدارة</th><th>المدير</th><th></th></tr></thead><tbody>' +
            depts.map(function (d) {
              var mgr = empById(d.managerId);
              return "<tr><td>" + esc(d.name) + "</td><td>" + esc(mgr ? mgr.name : "—") + "</td>" +
                '<td><button class="btn small danger" data-act="delete-dept" data-id="' + esc(d.id) + '">حذف</button></td></tr>';
            }).join("") + "</tbody></table></div>" : (window.MasarSetupHint ? window.MasarSetupHint("مفيش إدارات مسجلة", 1) : '<p class="small muted">مفيش إدارات مسجلة.</p>')) +
        "</div>" +
        '<div class="card"><div class="card-head"><h2>الورديات وأيام الراحة</h2></div>' +
          '<p class="small muted">الورديات بقت صفحة لوحدها جوه «الحضور والانصراف»: وقت العمل، سماح التأخير، البريك، وأيام العمل. يوم الراحة الأسبوعي بيتحدد لكل موظف من صفحته.</p>' +
          '<div class="file-actions" style="justify-content:flex-start;margin-top:10px">' +
            '<button class="btn small" data-act="go" data-id="shifts">افتح الورديات</button>' +
            '<button class="btn small" data-act="go" data-id="weekly_offs">أيام الراحة</button></div></div>' +
        '<div class="card"><div class="card-head"><h2>حالة النظام</h2></div>' +
          '<table class="data"><tbody>' +
            "<tr><td>الموظفين والإدارات</td><td>" + (S.hrError ? '<span class="badge bad">مش متاح</span>' : '<span class="badge ok">شغال</span>') + "</td></tr>" +
            capRow("payroll", "الرواتب") + capRow("performance", "التقييم والأداء") + capRow("requests", "الطلبات والشكاوى") +
            "<tr><td>التوظيف</td><td><span class=\"badge ok\">شغال</span></td></tr>" +
          "</tbody></table>" +
          '<p class="small muted" style="margin-top:10px">الوحدات كلها بقت شغالة على جداول الباك-إند: الجزاءات، التظلمات، التدريب، العهد، ومهام التأهيل.</p>' +
        "</div></div>"
    };
  };

  /* ---------------- actions ---------------- */
  A["upload-logo-file"] = function () {
    var input = document.getElementById("co_logo_file");
    var file = input && input.files && input.files[0];
    if (!file) { D.toast("اختار صورة الأول", true); return; }
    if (file.size > 2 * 1024 * 1024) { D.toast("اللوجو أكبر من 2 ميجا", true); return; }
    var reader = new FileReader();
    reader.onload = function () {
      D.api({ action: "uploadLogo", pin: S.pin, dataUrl: String(reader.result || "") }).then(function (res) {
        return D.loadHr().then(function () { D.toast("اترفع اللوجو — هيظهر في كل المستندات"); D.render(); });
      }).catch(function (e) { D.toast(e.message || "تعذّر رفع اللوجو", true); });
    };
    reader.readAsDataURL(file);
  };

  A["save-company"] = function () {
    var rows = [];
    Array.prototype.forEach.call(document.querySelectorAll("[data-setting]"), function (el) {
      rows.push({ key: el.getAttribute("data-setting"), value: el.value });
    });
    if (!rows.length) return;
    D.api({ action: "saveSettings", pin: S.pin, settings: rows }).then(function () {
      return D.loadHr().then(function () { D.toast("اتحفظت هوية الشركة — هتظهر في كل المستندات"); D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  A["open-employee"] = function (id) { D.setView("employee", id); };
  A["att-tab"] = function (id) { S.attTab = id; D.render(); };
  A["go"] = function (id) { D.setView(id); };

  /* ---------------- استيراد موظفين من CSV ---------------- */
  var CSV_ALIASES = {
    "الاسم": "name", "name": "name", "اسم الموظف": "name",
    "الموبايل": "phone", "phone": "phone", "الموبايل/التليفون": "phone",
    "الايميل": "email", "الإيميل": "email", "email": "email",
    "المسمى": "jobTitle", "المسمى الوظيفي": "jobTitle", "jobtitle": "jobTitle",
    "الإدارة": "department", "الادارة": "department", "department": "department",
    "الدرجة": "grade", "grade": "grade",
    "تاريخ التعيين": "hireDate", "hireDate": "hireDate",
    "نوع العقد": "contractType", "contractType": "contractType",
    "نهاية العقد": "contractEnd", "contractEnd": "contractEnd",
    "الأساسي": "basicSalary", "الراتب الأساسي": "basicSalary", "basicSalary": "basicSalary",
    "البدلات": "allowances", "allowances": "allowances",
    "التأمينات": "insuranceNo", "insuranceNo": "insuranceNo",
    "الحالة": "status", "status": "status"
  };
  function parseCSV(text) {
    text = String(text || "").replace(/^\uFEFF/, "");
    var rows = [], row = [], cell = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) {
        if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') q = false;
        else cell += ch;
      } else if (ch === '"') q = true;
      else if (ch === "," || ch === ";") { row.push(cell); cell = ""; }
      else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (ch !== "\r") cell += ch;
    }
    if (cell.length || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (c) { return String(c).trim() !== ""; }); });
  }
  function normalizeDate(v) {
    var s = String(v || "").trim();
    if (!s) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    var m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (m) return m[3] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[1]).slice(-2);
    return s;
  }
  A["import-employees"] = function () {
    D.modal('<h2>استيراد موظفين من CSV</h2>' +
      '<p class="small muted">السطر الأول لازم يكون رؤوس الأعمدة. الأعمدة المتاحة: الاسم، الموبايل، الإيميل، المسمى، الإدارة، الدرجة، تاريخ التعيين، نوع العقد، نهاية العقد، الأساسي، البدلات، التأمينات، الحالة. الاسم إلزامي.</p>' +
      '<style>' + D.brandVars() +
        '.dz{display:block;border:1.5px dashed var(--line-2);border-radius:6px;background:var(--surface-2);padding:18px 14px;text-align:center;cursor:pointer;transition:border-color .15s,background .15s}' +
        '.dz:hover,.dz.over{border-color:var(--lime);background:var(--lime-soft)}' +
        '.dz svg{width:26px;height:26px;stroke:var(--brand);fill:none;stroke-width:1.6;margin-bottom:6px}' +
        '.dz b{display:block;font-size:13px;color:var(--ink)}' +
        '.dz .dz-hint{display:block;font-size: 12px;color:var(--muted);margin-top:2px}' +
        '.dz .dz-file{display:none;margin-top:8px;font-size:12px;font-weight:700;color:var(--brand-2);background:var(--lime-soft);border:1px solid var(--lime-line);border-radius:4px;padding:4px 8px}' +
        '.dz .dz-file.on{display:inline-block}' +
        '.dz input[type=file]{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}' +
      '</style>' +
      '<div class="field"><label for="csvFile">ملف CSV</label>' +
        '<label class="dz" id="csvDrop" for="csvFile">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0L7 9m5-5 5 5"/><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>' +
          '<b>اسحب ملف CSV هنا أو اضغط للاختيار</b>' +
          '<span class="dz-hint">UTF-8 · أول سطر رؤوس الأعمدة · حتى 2 ميجا</span>' +
          '<span class="dz-file" id="dzFile"></span>' +
          '<input id="csvFile" type="file" accept=".csv,text/csv">' +
        '</label></div>' +
      '<div class="field"><label for="csvText">أو الصق المحتوى هنا</label><textarea class="input" id="csvText" rows="8" placeholder="الاسم,الموبايل,المسمى,الإدارة,تاريخ التعيين,الأساسي"></textarea></div>' +
      '<div class="error-box" id="csvError" role="alert" hidden></div>' +
      '<div class="modal-foot"><button class="btn primary" data-act="run-import" type="button">ابدأ الاستيراد</button>' +
      '<button class="btn" data-act="csv-template" type="button">حمّل قالب</button>' +
      '<button class="btn" data-act="close-modal" type="button">إلغاء</button></div>');
    var file = document.getElementById("csvFile");
    var drop = document.getElementById("csvDrop");
    var nameEl = document.getElementById("dzFile");
    function takeFile(f) {
      if (!f) return;
      if (nameEl) { nameEl.textContent = "الملف: " + f.name + " · " + Math.max(1, Math.round(f.size / 1024)) + " ك.ب"; nameEl.classList.add("on"); }
      var r = new FileReader();
      r.onload = function () {
        var box = document.getElementById("csvText");
        if (box) box.value = String(r.result || "");
        var rows = parseCSV(String(r.result || ""));
        D.toast("اتقرأ الملف: " + D.pl(Math.max(0, rows.length - 1), "سطر") + " بيانات");
      };
      r.readAsText(f, "utf-8");
    }
    if (file) file.addEventListener("change", function () { takeFile(file.files && file.files[0]); });
    if (drop) {
      ["dragenter", "dragover"].forEach(function (ev) {
        drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("over"); });
      });
      ["dragleave", "dragend"].forEach(function (ev) {
        drop.addEventListener(ev, function () { drop.classList.remove("over"); });
      });
      drop.addEventListener("drop", function (e) {
        e.preventDefault();
        drop.classList.remove("over");
        var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        takeFile(f);
      });
    }
  };
  A["csv-template"] = function () {
    csvDownload("masar-employees-template.csv", [
      ["الاسم", "الموبايل", "الإيميل", "المسمى", "الإدارة", "الدرجة", "تاريخ التعيين", "نوع العقد", "نهاية العقد", "الأساسي", "البدلات", "التأمينات", "الحالة"],
      ["محمد مثال", "01000000000", "m@example.com", "أخصائي", "الموارد البشرية", "الثانية", "2026-01-05", "دائم", "2027-01-04", 12000, 1500, "", "active"]
    ]);
  };
  A["run-import"] = function () {
    var box = document.getElementById("csvText");
    var err = document.getElementById("csvError");
    var text = box ? box.value : "";
    var rows = parseCSV(text);
    if (rows.length < 2) {
      if (err) { err.hidden = false; err.textContent = "محتاج سطر رؤوس + سطر بيانات على الأقل."; }
      return;
    }
    var head = rows[0].map(function (h) { return CSV_ALIASES[String(h).trim().toLowerCase()] || CSV_ALIASES[String(h).trim()] || ""; });
    if (head.indexOf("name") < 0) {
      if (err) { err.hidden = false; err.textContent = "مفيش عمود «الاسم» في السطر الأول."; }
      return;
    }
    var list = rows.slice(1).map(function (r) {
      var o = {};
      head.forEach(function (k, i) { if (k) o[k] = String(r[i] === undefined ? "" : r[i]).trim(); });
      return o;
    }).filter(function (o) { return o.name; });
    if (!list.length) {
      if (err) { err.hidden = false; err.textContent = "كل السطور فاضية من الاسم."; }
      return;
    }
    var btn = document.querySelector('[data-act="run-import"]');
    if (btn) { btn.disabled = true; btn.textContent = "بيتم الاستيراد…"; }
    /* منع التكرار: نفس الاسم + نفس الموبايل (أو نفس الكود) = موجود */
    var existing = (S.hr.employees || []);
    function dupe(o) {
      var name = String(o.name || "").trim();
      var phone = String(o.phone || "").replace(/\D/g, "");
      return existing.some(function (e) {
        if (String(e.name || "").trim() !== name) return false;
        if (!phone) return true;
        return String(e.phone || "").replace(/\D/g, "") === phone;
      });
    }
    var okN = 0, failN = 0, skipN = 0, firstErr = "";
    function step(i) {
      if (i >= list.length) {
        D.closeModal();
        D.toast("اتضاف " + D.pl(okN, "موظف") + (skipN ? " · متخطى " + skipN + " موجود بالفعل" : "") +
          (failN ? " · فشل " + failN + (firstErr ? " (" + firstErr + ")" : "") : ""));
        return D.loadHr().then(function () { D.render(); });
      }
      var o = list[i];
      if (dupe(o)) { skipN++; return step(i + 1); }
      var emp = {
        name: o.name, phone: o.phone || "", email: o.email || "", jobTitle: o.jobTitle || "",
        department: o.department || "", grade: o.grade || "", hireDate: normalizeDate(o.hireDate),
        contractType: o.contractType || "", contractEnd: normalizeDate(o.contractEnd),
        basicSalary: o.basicSalary || "", allowances: o.allowances || "",
        insuranceNo: o.insuranceNo || "", status: o.status || "active"
      };
      D.api({ action: "saveEmployee", pin: S.pin, employee: emp }).then(function () {
        okN++;
        step(i + 1);
      }).catch(function (e2) {
        failN++;
        if (!firstErr) firstErr = (e2 && e2.message) || "خطأ";
        step(i + 1);
      });
    }
    step(0);
  };

  A["new-employee"] = function () { employeeModal(null); };
  A["edit-employee"] = function (id) { employeeModal(empById(id)); };
  /* أرشفة ناعمة: السطر بيفضل في الشيت، والحالة بتبقى ended، والرجوع ممكن */
  A["delete-employee"] = function (id) {
    var e = empById(id);
    if (!e) return;
    /* الأرشفة من الملف بقت بتاخد آخر يوم عمل زي شاشة الإنهاء */
    A["emp-exit"](id);
    return;
    D.api({ action: "archiveEmployee", pin: S.pin, id: e.id }).then(function (res) {
      D.toast("اتأرشف الملف — تقدر ترجّعه من فلتر «منتهي»");
      /* نحدّث السجل المحفوظ فورًا عشان الكارت المفتوح مايفضلش بحالة قديمة */
      if (res && res.employee) {
        S.hr.employees = (S.hr.employees || []).map(function (x) {
          return String(x.id) === String(e.id) ? res.employee : x;
        });
      }
      D.render();
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّرت الأرشفة", true); });
  };

  /* إنهاء الخدمة بياخد آخر يوم عمل — من غيره المسير مش هيعرف يعمل سطر
     بالتناسب، والتسوية هتاخد تاريخ غلط. بيستخدم saveEmployee + archiveEmployee
     الموجودين، مفيش إجراء جديد. */
  A["emp-exit"] = function (id) {
    var e = empById(id);
    if (!e) return;
    D.modal("<h2>إنهاء خدمة — " + esc(e.name || "") + "</h2>" +
      '<div class="field"><label for="exEnd">آخر يوم عمل</label><input class="input ltr" id="exEnd" type="date" value="' + esc(today()) + '"></div>' +
      '<div class="field"><label for="exReason">سبب الإنهاء</label><select class="select" id="exReason">' +
        [["resignation", "استقالة"], ["termination", "فصل"], ["contract_end", "انتهاء العقد"]].map(function (o) {
          return '<option value="' + o[0] + '"' + ((e.exitReason || "resignation") === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
        }).join("") + "</select></div>" +
      '<p class="small muted" style="margin-top:8px">بعد الحفظ: الملف بيتأرشف (بيفضل في الشيت)، الشهر ده بيتعمل له سطر مسير بالتناسب، والتسوية بتتحسب من ملفه.</p>' +
      '<div class="stack" style="gap:8px;margin-top:12px"><button class="btn primary" data-act="emp-exit-run" data-id="' + esc(e.id) + '">إنهاء الخدمة</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };

  A["emp-exit-run"] = function (id) {
    var e = empById(id);
    if (!e) return;
    var el = document.getElementById("exEnd");
    var end = el ? String(el.value || "").trim() : "";
    if (!end) { D.toast("اكتب آخر يوم عمل", true); return; }
    if (e.hireDate && end < String(e.hireDate).slice(0, 10)) { D.toast("آخر يوم عمل قبل تاريخ التعيين", true); return; }
    var reason = (document.getElementById("exReason") || {}).value || "resignation";
    /* saveEmployee بيتحقق من الاسم والكود، فلازم يتبعتوا مع التعديل */
    D.api({ action: "saveEmployee", pin: S.pin, employee: { id: e.id, name: e.name, code: e.code, endDate: end, exitReason: reason } })
      .then(function () { return D.api({ action: "archiveEmployee", pin: S.pin, id: e.id }); })
      .then(function () { D.closeModal(); return D.loadHr(); })
      .then(function () { D.toast("اتنهت خدمة " + (e.name || "الموظف") + " — آخر يوم عمل " + D.fmtDate(end)); D.render(); })
      .catch(function (err) { D.toast((err && err.message) || "ماحصلش إنهاء الخدمة", true); });
  };

  A["restore-employee"] = function (id) {
    var e = empById(id);
    if (!e) return;
    D.api({ action: "restoreEmployee", pin: S.pin, id: e.id }).then(function (res) {
      D.toast("رجع الملف للحالة النشطة");
      if (res && res.employee) {
        S.hr.employees = (S.hr.employees || []).map(function (x) {
          return String(x.id) === String(e.id) ? res.employee : x;
        });
      }
      D.render();
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر الاسترجاع", true); });
  };

  A["new-dept"] = function () {
    D.modal("<h2>إدارة جديدة</h2>" +
      '<div class="field"><label for="deptName">اسم الإدارة</label><input class="input" id="deptName"></div>' +
      '<div class="modal-foot"><button class="btn primary" data-act="save-dept">حفظ</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["save-dept"] = function () {
    var name = (document.getElementById("deptName") || {}).value || "";
    if (!name.trim()) { D.toast("اكتب اسم الإدارة", true); return; }
    D.api({ action: "saveDepartment", pin: S.pin, department: { name: name.trim() } }).then(function () {
      D.closeModal(); D.toast("اتحفظت الإدارة");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["delete-dept"] = function (id) {
    if (!window.confirm("تحذف الإدارة؟")) return;
    D.api({ action: "deleteDepartment", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذفت"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  A["set-att"] = function (id, el) {
    var status = el.getAttribute("data-status");
    var date = S.attDate || today();
    D.api({ action: "saveAttendance", pin: S.pin, record: { employeeId: id, date: date, status: status } })
      .then(function () {
        D.toast("اتسجل: " + STATUS[status]);
        return D.loadHr().then(function () { D.render(); });
      }).catch(function (e) { D.toast(e.message || "تعذّر التسجيل", true); });
  };

  A["att-dept-clear"] = function () { S.attDept = ""; D.render(); };

  /* بنود المرتب: إضافة/تعديل بند — الأساسي واحد بس */
  A["salary-item-edit"] = function (empId, el) {
    var itemId = el && el.getAttribute ? el.getAttribute("data-item") : "";
    /* بنود المرتب مش في hrData — بنقراها من كاش إجراء salaryItems، وإلا
       «تعديل بند» كان بيفتح فاضي ويمسح قيم البند */
    var items = salaryItemsFor(empId) || [];
    var item = items.filter(function (x) { return String(x.id) === String(itemId || ""); })[0] || {};
    /* لو الكاش لسه فاضي، نجيب البنود الأول وبعدها نفتح النافذة بالقيم */
    if (itemId && !item.id) {
      D.api({ action: "salaryItems", pin: S.pin, employeeId: empId }).then(function (r) {
        S.salItems = S.salItems || {};
        S.salItems[empId] = (r && r.items) || [];
        A["salary-item-edit"](empId, el);
      }).catch(function (err) { D.toast((err && err.message) || "تعذّر تحميل البنود", true); });
      return;
    }
    var KINDS = { basic: "أساسي", housing: "بدل سكن", transport: "بدل انتقال", mobile: "بدل موبايل", variable: "متغير", other: "بند آخر" };
    var hasBasic = items.some(function (x) {
      return String(x.employeeId) === String(empId) && x.kind === "basic" && String(x.active) !== "0" && String(x.id) !== String(item.id || "");
    });
    D.modal("<h2>" + (item.id ? "تعديل بند" : "بند مرتب جديد") + "</h2>" +
      '<div class="field"><label for="siName">اسم البند</label><input class="input" id="siName" value="' + esc(item.name || "") + '" placeholder="بدل سكن"></div>' +
      '<div class="grid two" style="margin-top:10px">' +
        '<div class="field"><label for="siKind">النوع</label><select class="select" id="siKind">' +
          Object.keys(KINDS).map(function (k) {
            return '<option value="' + k + '"' + ((item.kind || "other") === k ? " selected" : "") + ">" + KINDS[k] + "</option>";
          }).join("") + "</select></div>" +
        '<div class="field"><label for="siAmount">المبلغ</label><input class="input ltr" id="siAmount" type="number" min="0" value="' + (item.amount === undefined ? "" : num(item.amount)) + '"></div>' +
      "</div>" +
      '<label class="check"><input type="checkbox" id="siInsurable"' + (String(item.insurable) === "1" ? " checked" : "") + "> خاضع للتأمينات</label>" +
      (hasBasic ? '<p class="sal-hint muted">الموظف عنده بند أساسي بالفعل — أي بند أساسي تاني هيترفض.</p>' : "") +
      '<div class="modal-foot"><button class="btn primary" data-act="salary-item-save" data-id="' + esc(empId) + '" data-item="' + esc(item.id || "") + '">حفظ</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
    /* اسم البند بيتعبأ من النوع — ما يكتبهوش مرتين */
    var kindSel = document.getElementById("siKind");
    if (kindSel) {
      kindSel.addEventListener("change", function () {
        var nm = document.getElementById("siName");
        if (!nm) return;
        var cur = String(nm.value || "").trim();
        var labels = Object.keys(KINDS).map(function (k) { return KINDS[k]; });
        if (!cur || labels.indexOf(cur) >= 0) nm.value = KINDS[kindSel.value] || "";
      });
    }
  };

  A["salary-item-save"] = function (empId, el) {
    function v(k) { var x = document.getElementById(k); return x ? String(x.value || "").trim() : ""; }
    var ins = document.getElementById("siInsurable");
    D.api({ action: "saveSalaryItem", pin: S.pin, item: {
      id: el && el.getAttribute ? el.getAttribute("data-item") || "" : "",
      employeeId: empId, name: v("siName"), kind: v("siKind"), amount: num(v("siAmount")),
      insurable: !!(ins && ins.checked)
    } }).then(function () { D.closeModal(); D.toast("اتحفظ البند"); return D.loadHr().then(function () { D.render(); }); })
      .catch(function (err) { D.toast(err.message || "تعذّر الحفظ", true); });
  };

  A["salary-item-del"] = function (id) {
    if (!window.confirm("تحذف البند؟ المسير الجاي مش هيحسبه.")) return;
    D.api({ action: "deleteSalaryItem", pin: S.pin, id: id })
      .then(function () { D.toast("اتحذف البند"); return D.loadHr().then(function () { D.render(); }); })
      .catch(function (err) { D.toast(err.message || "تعذّر الحذف", true); });
  };

  /* تصحيح بصمة: بيكتب حضور/انصراف/حالة/سبب على نفس سطر اليوم */
  A["att-fix"] = function (id) {
    var e = empById(id);
    var date = S.attDate || today();
    var rec = attOf(id, date) || {};
    var statusOpts = Object.keys(STATUS).map(function (k) {
      return '<option value="' + k + '"' + (rec.status === k ? " selected" : "") + ">" + STATUS[k] + "</option>";
    }).join("");
    var computedLate = num(rec.minutesLate) || lateMinutesFor(e, rec);
    D.modal("<h2>تصحيح بصمة — " + esc(e ? e.name : "") + "</h2>" +
      '<p class="small muted">التاريخ: ' + esc(D.fmtDate(date)) + ". التصحيح بيتسجل على نفس اليوم، والسبب بيتحفظ مع السطر.</p>" +
      '<div class="grid two" style="margin-top:10px">' +
        '<div class="field"><label for="afIn">حضور (24 ساعة)</label><input class="input ltr" id="afIn" type="text" inputmode="numeric" placeholder="09:00" value="' + esc(rec.checkIn || "") + '"></div>' +
        '<div class="field"><label for="afOut">انصراف (24 ساعة)</label><input class="input ltr" id="afOut" type="text" inputmode="numeric" placeholder="17:00" value="' + esc(rec.checkOut || "") + '"></div>' +
        '<div class="field"><label for="afStatus">الحالة</label><select class="select" id="afStatus">' + statusOpts + "</select></div>" +
        '<div class="field"><label for="afLate">دقايق التأخير (محسوبة)</label><input class="input ltr" id="afLate" type="number" min="0" value="' + computedLate + '"></div>' +
      "</div>" +
      '<p class="small muted" style="margin:0 0 6px">دقايق التأخير بتتحسب من بداية الوردية (' + esc(workStartFor(e).start) + ") ومن وقت الحضور.</p>" +
      '<div class="field"><label for="afNote">سبب التصحيح</label><input class="input" id="afNote" value="' + esc(rec.note || "") + '"></div>' +
      '<div class="modal-foot"><button class="btn primary" data-act="att-fix-save" data-id="' + esc(id) + '">حفظ التصحيح</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };

  A["att-fix-save"] = function (id) {
    function v(k) { var el = document.getElementById(k); return el ? String(el.value || "").trim() : ""; }
    var date = S.attDate || today();
    var timeRe = /^([01]?\d|2[0-3]):[0-5]\d$/;
    if (v("afIn") && !timeRe.test(v("afIn"))) { D.toast("وقت الحضور بالصيغة 24 ساعة: 09:00", true); return; }
    if (v("afOut") && !timeRe.test(v("afOut"))) { D.toast("وقت الانصراف بالصيغة 24 ساعة: 17:00", true); return; }
    var status = v("afStatus") || "present";
    var late = num(v("afLate"));
    if (status === "late" && !late) { D.toast("الحالة «متأخر» ومفيش دقايق تأخير — صحّح وقت الحضور أو غيّر الحالة", true); return; }
    if (status !== "late" && late) { D.toast("في دقايق تأخير والحالة مش «متأخر» — ظبط واحد منهم", true); return; }
    D.api({ action: "saveAttendance", pin: S.pin, record: {
      employeeId: id, date: date, status: status,
      checkIn: v("afIn"), checkOut: v("afOut"), minutesLate: late, note: v("afNote")
    } }).then(function () { D.closeModal(); D.toast("اتحفظ التصحيح"); return D.loadHr().then(function () { D.render(); }); })
      .catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  A["new-leave"] = function (id) {
    var emps = activeEmployees();
    var opts = emps.map(function (e) {
      return '<option value="' + esc(e.id) + '"' + (id === e.id ? " selected" : "") + ">" + esc(e.name) + "</option>";
    }).join("");
    D.modal("<h2>طلب إجازة</h2>" +
      '<div class="field"><label for="lvEmp">الموظف</label><select class="select" id="lvEmp">' + opts + "</select></div>" +
      '<div class="field" style="margin-top:10px"><label for="lvType">النوع</label><select class="select" id="lvType">' +
        Object.keys(LEAVE_TYPE).map(function (k) { return '<option value="' + k + '">' + LEAVE_TYPE[k] + "</option>"; }).join("") + "</select></div>" +
      '<div class="grid two" style="margin-top:10px">' +
        '<div class="field"><label for="lvFrom">من</label><input class="input" id="lvFrom" type="date"></div>' +
        '<div class="field"><label for="lvTo">إلى</label><input class="input" id="lvTo" type="date"></div></div>' +
      '<div class="field" style="margin-top:10px"><label for="lvReason">السبب</label><input class="input" id="lvReason"></div>' +
      '<div class="modal-foot"><button class="btn primary" data-act="save-leave">حفظ</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["save-leave"] = function () {
    var leave = {
      employeeId: (document.getElementById("lvEmp") || {}).value || "",
      type: (document.getElementById("lvType") || {}).value || "annual",
      fromDate: (document.getElementById("lvFrom") || {}).value || "",
      toDate: (document.getElementById("lvTo") || {}).value || "",
      reason: (document.getElementById("lvReason") || {}).value || ""
    };
    if (!leave.fromDate || !leave.toDate) { D.toast("حدد التواريخ", true); return; }
    D.api({ action: "saveLeave", pin: S.pin, leave: leave }).then(function () {
      D.closeModal(); D.toast("اتسجل الطلب");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["leave-decide"] = function (id, el) {
    var decision = el.getAttribute("data-decision");
    var level = el.getAttribute("data-level") || "hr";
    D.api({ action: "saveLeave", pin: S.pin, leave: { id: id }, decision: decision, level: level }).then(function () {
      D.toast(decision === "approved"
        ? (level === "manager" ? "المدير وافق — الطلب راح لـ HR" : "اتعتمدت الإجازة نهائيًا")
        : (level === "manager" ? "المدير رفض الطلب" : "HR رفض الطلب"));
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر التحديث", true); });
  };

  /* ---------------- employee modal ---------------- */
  /* كود الموظف المقترح: نفس بادئة الأكواد الموجودة وأعلى رقم + 1 (مش عدد الصفوف) */
  function nextEmpCode() {
    var list = (S.hr.employees || []).map(function (x) { return String(x.code || "").trim(); }).filter(Boolean);
    if (!list.length) return "MSR-001";
    var prefix = "MSR-", best = 0, width = 3;
    var counts = {};
    list.forEach(function (c) {
      var m = c.match(/^(.*?)(\d+)$/);
      if (!m) return;
      counts[m[1]] = (counts[m[1]] || 0) + 1;
    });
    Object.keys(counts).forEach(function (k) { if (counts[k] > (counts[prefix] || 0)) prefix = k; });
    list.forEach(function (c) {
      var m = c.match(/^(.*?)(\d+)$/);
      if (!m || m[1] !== prefix) return;
      width = Math.max(width, m[2].length);
      best = Math.max(best, parseInt(m[2], 10) || 0);
    });
    var n = String(best + 1);
    while (n.length < width) n = "0" + n;
    return prefix + n;
  }
  /* الرقم القومي المصري: أول 7 أرقام فيها القرن وتاريخ الميلاد، والرقم 13 بيحدد النوع */
  function natInfo(id) {
    var v = String(id || "").replace(/\D/g, "");
    if (v.length !== 14) return null;
    var c = v.charAt(0), yy = parseInt(v.slice(1, 3), 10), mm = parseInt(v.slice(3, 5), 10), dd = parseInt(v.slice(5, 7), 10);
    var year = c === "2" ? 1900 + yy : c === "3" ? 2000 + yy : null;
    if (!year || mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;
    var gender = (parseInt(v.charAt(12), 10) % 2 === 1) ? "male" : "female";
    var pad = function (n) { return n < 10 ? "0" + n : String(n); };
    return { birthDate: year + "-" + pad(mm) + "-" + pad(dd), gender: gender };
  }
  /* بنود المرتب لمودف واحد: إجراء salaryItems، مش مصفوفة في hrData */
  function salaryItemsFor(empId) {
    if (!S.salItems) S.salItems = {};
    var box = S.salItems;
    if (!empId) return [];
    if (box[empId] === undefined) {
      box[empId] = null;
      D.api({ action: "salaryItems", pin: S.pin, employeeId: empId }).then(function (r) {
        box[empId] = (r && r.items) || [];
        D.render();
      }).catch(function () { box[empId] = []; D.render(); });
      return [];
    }
    return box[empId] || [];
  }

  function employeeModal(emp) {
    var e = emp || {};
    function f(label, id, type, val) {
      return '<div class="field"><label for="' + id + '">' + label + "</label>" +
        '<input class="input" id="' + id + '" type="' + (type || "text") + '" value="' + esc(val === undefined || val === null ? "" : val) + '"></div>';
    }
    var deptOpts = '<option value="">— بدون —</option>' + (S.hr.departments || []).map(function (d) {
      return '<option value="' + esc(d.id) + '"' + (e.department === d.id ? " selected" : "") + ">" + esc(d.name) + "</option>";
    }).join("");
    D.modal("<h2>" + (emp ? "تعديل بيانات موظف" : "موظف جديد") + "</h2>" +
      '<div class="form-summary" id="formSummary" role="alert" hidden></div>' +
      '<div class="grid two">' + f("الاسم *", "eName", "text", e.name) + f("كود الموظف *", "eCode", "text", e.code || nextEmpCode()) +
        f("الرقم القومي", "eNat", "text", e.nationalId) + f("الموبايل", "ePhone", "tel", e.phone) +
        f("الإيميل", "eEmail", "email", e.email) + f("المسمى الوظيفي *", "eJob", "text", e.jobTitle) +
        '<div class="field"><label for="eDept">الإدارة *</label><select class="select" id="eDept">' + deptOpts + "</select></div>" +
        (function () {
          var gs = [];
          try { gs = JSON.parse((((S.hr.settings || []).filter(function (x) { return x.key === "grades.list"; })[0] || {}).value) || "[]"); } catch (er) { gs = []; }
          if (!gs || !gs.length) gs = [{ id: "G1", name: "الدرجة الأولى" }, { id: "G2", name: "الدرجة الثانية" }, { id: "G3", name: "الدرجة الثالثة" }];
          var cur = String(e.grade || "");
          var has = gs.some(function (g) { return String(g.id) === cur || String(g.name) === cur; });
          return '<div class="field"><label for="eGrade">الدرجة</label><select class="select" id="eGrade"><option value="">— بدون —</option>' +
            (cur && !has ? '<option value="' + esc(cur) + '" selected>' + esc(cur) + "</option>" : "") +
            gs.map(function (g) { return '<option value="' + esc(g.id) + '"' + (String(g.id) === cur || String(g.name) === cur ? " selected" : "") + ">" + esc(g.name) + "</option>"; }).join("") +
            "</select></div>";
        })() + f("تاريخ التعيين *", "eHire", "date", (e.hireDate || "").slice(0, 10)) +
        f("نوع العقد", "eCType", "text", e.contractType) + f("نهاية العقد", "eCEnd", "date", (e.contractEnd || "").slice(0, 10)) +
        f("الراتب الأساسي *", "eSalary", "number", e.basicSalary) + f("البدلات", "eAllow", "number", e.allowances) +
        f("رقم التأمينات", "eIns", "text", e.insuranceNo) +
        '<div class="field"><label for="eShift">الوردية</label><select class="select" id="eShift">' +
          '<option value="">— بدون —</option>' + (S.hr.shifts || []).filter(function (x) { return String(x.active) !== "0"; }).map(function (x) {
            return '<option value="' + esc(x.id) + '"' + (String(e.shiftId) === String(x.id) ? " selected" : "") + ">" + esc(x.name) + " · " + esc(hm(x.startTime) + "–" + hm(x.endTime)) + "</option>";
          }).join("") + "</select></div>" +
        '<div class="field"><label for="eLeaveGroup">مجموعة الإجازات</label><select class="select" id="eLeaveGroup">' +
          '<option value="">— بدون مجموعة —</option>' + (S.hr.leaveGroups || []).filter(function (g) { return String(g.active) !== "false"; }).map(function (g) {
            return '<option value="' + esc(g.code) + '"' + (String(e.leaveGroupCode) === String(g.code) ? " selected" : "") + ">" + esc(g.name) + "</option>";
          }).join("") + "</select></div>" +
        '<div class="field"><label for="eWeeklyOff">يوم الراحة الأسبوعي</label><select class="select" id="eWeeklyOff">' +
          '<option value="">— مش محدد —</option>' + WEEK_DAYS.map(function (n, i) {
            return '<option value="' + i + '"' + (String(e.weeklyOff) === String(i) ? " selected" : "") + ">" + esc(n) + "</option>";
          }).join("") + "</select></div>" +
        '<div class="field"><label for="eStatus">الحالة</label><select class="select" id="eStatus">' +
          Object.keys(EMP_STATUS).map(function (k) {
            return '<option value="' + k + '"' + ((e.status || "active") === k ? " selected" : "") + ">" + EMP_STATUS[k] + "</option>";
          }).join("") + "</select></div></div>" +
      '<h3 style="margin:18px 0 8px;font-size:15px">بيانات إضافية</h3>' +
      '<div class="grid two">' +
        f("تاريخ الميلاد", "eBirth", "date", (e.birthDate || "").slice(0, 10)) +
        '<div class="field"><label for="eGender">النوع</label><select class="select" id="eGender">' +
          '<option value="">— مش محدد —</option>' +
          '<option value="male"' + (e.gender === "male" ? " selected" : "") + ">ذكر</option>" +
          '<option value="female"' + (e.gender === "female" ? " selected" : "") + ">أنثى</option></select></div>" +
        f("فترة التجربة (شهور)", "eProbation", "number", e.probationMonths) +
        '<div class="field"><label for="eReligion">الديانة</label><select class="select" id="eReligion"><option value="">— مش محدد —</option>' +
          '<option value="muslim"' + (e.religion === "muslim" ? " selected" : "") + ">مسلم</option>" +
          '<option value="christian"' + (e.religion === "christian" ? " selected" : "") + ">مسيحي</option>" +
          '<option value="other"' + (e.religion === "other" ? " selected" : "") + ">أخرى</option></select></div>" +
        '<div class="field"><label for="eMarital">الحالة الاجتماعية</label><select class="select" id="eMarital"><option value="">— مش محدد —</option>' +
          '<option value="single"' + (e.maritalStatus === "single" ? " selected" : "") + ">أعزب</option>" +
          '<option value="married"' + (e.maritalStatus === "married" ? " selected" : "") + ">متزوج</option>" +
          '<option value="divorced"' + (e.maritalStatus === "divorced" ? " selected" : "") + ">مطلق</option>" +
          '<option value="widowed"' + (e.maritalStatus === "widowed" ? " selected" : "") + ">أرمل</option></select></div>" +
        f("الجنسية", "eNationality", "text", e.nationality) +
        f("العنوان", "eAddr", "text", e.address) +
        '<div class="field"><label for="eMgr">المدير المباشر</label><select class="select" id="eMgr"><option value="">— بدون —</option>' +
          (S.hr.employees || []).filter(function (x) { return String(x.id) !== String(e.id || ""); }).map(function (x) {
            return '<option value="' + esc(x.id) + '"' + (String(e.managerId) === String(x.id) ? " selected" : "") + ">" + esc(x.name) + (x.code ? " — " + esc(x.code) : "") + "</option>";
          }).join("") + "</select></div>" +
        f("الحساب البنكي", "eBank", "text", e.bankAccount) +
      "</div>" +
      '<div class="field" style="margin-top:10px"><label for="eNotes">ملاحظات</label><textarea class="textarea" id="eNotes">' + esc(e.notes || "") + "</textarea></div>" +
      '<div class="field"><label for="ePhoto">صورة الموظف</label><input class="input" id="ePhoto" type="file" accept="image/*"></div>' +
      '<div class="modal-foot"><button class="btn primary" data-act="save-employee"' + (emp ? ' data-id="' + esc(emp.id) + '"' : "") + ">حفظ</button>" +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');

    /* الرقم القومي: نملأ الميلاد والنوع تلقائيًا، ولو الميلاد المكتوب مختلف بنحذّر مش بنمنع */
    var natEl = document.getElementById("eNat");
    var birthEl = document.getElementById("eBirth");
    var genderEl = document.getElementById("eGender");
    var natWarn = null;
    function applyNat() {
      if (natWarn) { natWarn.remove(); natWarn = null; }
      var info = natInfo(natEl.value);
      if (!info) return;
      if (birthEl && !birthEl.value) birthEl.value = info.birthDate;
      if (genderEl && !genderEl.value) genderEl.value = info.gender;
      if (birthEl && birthEl.value && birthEl.value !== info.birthDate) {
        natWarn = document.createElement("div");
        natWarn.className = "hint-box";
        natWarn.style.marginTop = "6px";
        natWarn.textContent = "تنبيه: تاريخ الميلاد المكتوب (" + birthEl.value + ") مش مطابق للرقم القومي (" + info.birthDate + ").";
        (natEl.closest(".field") || natEl.parentNode).appendChild(natWarn);
      }
    }
    if (natEl) { natEl.addEventListener("input", applyNat); natEl.addEventListener("change", applyNat); applyNat(); }
  }
  /* ---------- تحقق الحقول: رسالة تحت الحقل + aria-invalid + تركيز على أول خطأ ---------- */
  function clearFieldErrors() {
    Array.prototype.forEach.call(document.querySelectorAll(".field-err"), function (n) { n.remove(); });
    Array.prototype.forEach.call(document.querySelectorAll('[aria-invalid="true"]'), function (n) { n.removeAttribute("aria-invalid"); });
    var sum = document.getElementById("formSummary");
    if (sum) { sum.hidden = true; sum.textContent = ""; }
  }
  function fieldError(id, msg) {
    var el = document.getElementById(id);
    if (!el) return;
    el.setAttribute("aria-invalid", "true");
    var box = document.createElement("div");
    box.className = "field-err";
    box.id = id + "-err";
    box.textContent = msg;
    var field = el.closest ? el.closest(".field") : null;
    (field || el.parentNode).appendChild(box);
    el.setAttribute("aria-describedby", box.id);
  }
  function formSummary(msgs) {
    var host = document.getElementById("formSummary");
    if (!host) return;
    host.hidden = !msgs.length;
    host.textContent = msgs.length ? "راجع " + msgs.length + " حقل: " + msgs.join(" · ") : "";
  }

  A["upload-employee-photo"] = function (id) {
    var inp = document.getElementById("ePhoto");
    var f = inp && inp.files && inp.files[0];
    if (!f) return Promise.resolve();
    return new Promise(function (res) {
      var r = new FileReader();
      r.onload = function () {
        D.api({ action: "uploadPhoto", pin: S.pin, employeeId: id, dataUrl: String(r.result || "") })
          .then(function (x) { if (x && x.ok) D.toast("اتحفظت الصورة"); res(); })
          .catch(function (e) { D.toast((e && e.message) || "تعذّر رفع الصورة", true); res(); });
      };
      r.readAsDataURL(f);
    });
  };
  A["save-employee"] = function (id) {
    function v(k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; }
    clearFieldErrors();
    var errs = [];
    if (!v("eName")) { fieldError("eName", "الاسم مطلوب"); errs.push("الاسم"); }
    if (!v("eCode")) { fieldError("eCode", "كود الموظف مطلوب"); errs.push("الكود"); }
    if (!v("eJob")) { fieldError("eJob", "المسمى الوظيفي مطلوب"); errs.push("المسمى"); }
    if (!v("eDept")) { fieldError("eDept", "اختار الإدارة"); errs.push("الإدارة"); }
    if (!v("eHire")) { fieldError("eHire", "تاريخ التعيين مطلوب"); errs.push("تاريخ التعيين"); }
    if (!v("eSalary")) { fieldError("eSalary", "الراتب الأساسي مطلوب"); errs.push("الراتب"); }
    /* تكرار الكود والرقم القومي: منع، مع اسم الموظف اللي عنده القيمة */
    var others = (S.hr.employees || []).filter(function (x) { return String(x.id) !== String(id || ""); });
    var codeHit = others.filter(function (x) { return String(x.code || "").trim().toLowerCase() === v("eCode").toLowerCase(); })[0];
    if (codeHit) { fieldError("eCode", "الكود " + v("eCode") + " مستخدم للموظف " + codeHit.name); errs.push("الكود"); }
    var natHit = v("eNat") ? others.filter(function (x) { return String(x.nationalId || "").trim() === v("eNat"); })[0] : null;
    if (natHit) { fieldError("eNat", "الرقم القومي مسجل للموظف " + natHit.name); errs.push("الرقم القومي"); }
    var phone = v("ePhone");
    if (phone && !/^[0-9+\s-]{8,17}$/.test(phone)) { fieldError("ePhone", "رقم موبايل غير صحيح (8 أرقام على الأقل)"); errs.push("الموبايل"); }
    var mail = v("eEmail");
    if (mail && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(mail)) { fieldError("eEmail", "بريد إلكتروني غير صحيح"); errs.push("الإيميل"); }
    var nat = v("eNat");
    if (nat && !/^[0-9]{14}$/.test(nat)) { fieldError("eNat", "الرقم القومي 14 رقم"); errs.push("الرقم القومي"); }
    ["eSalary", "eAllow"].forEach(function (k) {
      var val = v(k);
      if (val !== "" && (isNaN(Number(val)) || Number(val) < 0)) {
        fieldError(k, "لازم رقم صفر أو أكبر"); errs.push(k === "eSalary" ? "الراتب" : "البدلات");
      }
    });
    var hire = v("eHire"), end = v("eCEnd");
    if (hire && end && end < hire) { fieldError("eCEnd", "نهاية العقد قبل تاريخ التعيين"); errs.push("نهاية العقد"); }
    if (errs.length) {
      formSummary(errs);
      var first = document.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      return;
    }
    /* تكرار الموبايل/الإيميل: تحذير يقدر يتجاوزه */
    var soft = [];
    if (v("ePhone")) { var phHit = others.filter(function (x) { return String(x.phone || "").trim() === v("ePhone"); })[0]; if (phHit) soft.push("الموبايل مسجل للموظف " + phHit.name); }
    if (v("eEmail")) { var emHit = others.filter(function (x) { return String(x.email || "").trim().toLowerCase() === v("eEmail").toLowerCase(); })[0]; if (emHit) soft.push("الإيميل مسجل للموظف " + emHit.name); }
    if (soft.length && !window.confirm(soft.join("\n") + "\n\nتحفظ برضه؟")) return;
    var emp = {
      code: v("eCode"), name: v("eName"), nationalId: v("eNat"), phone: v("ePhone"), email: v("eEmail"), jobTitle: v("eJob"),
      birthDate: v("eBirth"), gender: v("eGender"), address: v("eAddr"), managerId: v("eMgr"), bankAccount: v("eBank"),
      religion: v("eReligion"), maritalStatus: v("eMarital"), nationality: v("eNationality"),
      leaveGroupCode: v("eLeaveGroup"),
      department: v("eDept"), grade: v("eGrade"), hireDate: v("eHire"), contractType: v("eCType"),
      contractEnd: v("eCEnd"), basicSalary: v("eSalary"), allowances: v("eAllow"),
      insuranceNo: v("eIns"), status: v("eStatus"), notes: v("eNotes"),
      shiftId: v("eShift"), weeklyOff: v("eWeeklyOff"), probationMonths: v("eProbation")
    };
    if (id) emp.id = id;
    var photoInput = document.getElementById("ePhoto");
    var pendingPhoto = photoInput && photoInput.files && photoInput.files[0];
    D.api({ action: "saveEmployee", pin: S.pin, employee: emp }).then(function (res) {
      var savedId = (res && res.employee && res.employee.id) || id;
      if (pendingPhoto && savedId) {
        return new Promise(function (ok) {
          var rd = new FileReader();
          rd.onload = function () {
            D.api({ action: "uploadPhoto", pin: S.pin, employeeId: savedId, dataUrl: String(rd.result || "") })
              .then(function (x) { if (x && x.ok) D.toast("اتحفظت الصورة"); ok(); })
              .catch(function () { ok(); });
          };
          rd.readAsDataURL(pendingPhoto);
        }).then(function () { D.closeModal(); D.toast("اتحفظ ملف الموظف"); return res; });
      }
      D.closeModal(); D.toast("اتحفظ ملف الموظف");
      /* نصفّر البحث والفلاتر عشان السطر اللي اتحفظ يبان في القائمة فورًا */
      if (S.empFilters) { S.empFilters.q = ""; S.empFilters.dept = ""; S.empFilters.status = ""; }
      S.empPage = 1;
      return D.loadHr().then(function () {
        if (!id && res && res.employee) D.setView("employee", res.employee.id);
        else D.render();
      });
    }).catch(function (err) { D.toast(err.message || "تعذّر الحفظ", true); });
  };

  /* ---------------- المستندات: إضافة/حذف ---------------- */
  A["new-doc"] = function (employeeId) {
    D.modal("<h2>مستند جديد</h2>" +
      '<div class="grid two">' +
        '<div class="field"><label for="docTitle">العنوان *</label><input class="input" id="docTitle" placeholder="عقد العمل 2026"></div>' +
        '<div class="field"><label for="docType">النوع</label><select class="select" id="docType">' +
          Object.keys(DOC_TYPES).map(function (k) { return '<option value="' + k + '">' + esc(DOC_TYPES[k]) + "</option>"; }).join("") + "</select></div>" +
        '<div class="field"><label for="docNumber">الرقم</label><input class="input" id="docNumber"></div>' +
        '<div class="field"><label for="docIssued">تاريخ الإصدار</label><input class="input" id="docIssued" type="date"></div>' +
        '<div class="field"><label for="docExpires">تاريخ الانتهاء</label><input class="input" id="docExpires" type="date"></div>' +
        '<div class="field"><label for="docUrl">لينك الملف (Drive أو أي رابط)</label><input class="input" id="docUrl" type="url" placeholder="https://…"></div>' +
      "</div>" +
      '<div class="modal-foot"><button class="btn primary" data-act="save-doc" data-id="' + esc(employeeId) + '">حفظ</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["save-doc"] = function (employeeId) {
    function v(k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; }
    if (!v("docTitle")) { D.toast("اكتب عنوان المستند", true); return; }
    var doc = {
      employeeId: employeeId, title: v("docTitle"), type: v("docType"), number: v("docNumber"),
      issuedAt: v("docIssued"), expiresAt: v("docExpires"), fileUrl: v("docUrl"), uploadedBy: "HR"
    };
    D.api({ action: "saveDocument", pin: S.pin, document: doc }).then(function () {
      D.closeModal(); D.toast("اتحفظ المستند");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر الحفظ", true); });
  };
  A["delete-doc"] = function (id) {
    if (!window.confirm("تحذف المستند؟")) return;
    D.api({ action: "deleteDocument", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذف المستند");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر الحذف", true); });
  };

  /* ---------------- الورديات ---------------- */
  A["new-shift"] = function (id) {
    var sh = id ? (S.hr.shifts || []).filter(function (x) { return String(x.id) === String(id); })[0] || {} : {};
    D.modal("<h2>" + (id ? "تعديل وردية" : "وردية جديدة") + "</h2>" +
      '<div class="grid two">' +
        '<div class="field"><label for="shName">اسم الوردية *</label><input class="input" id="shName" value="' + esc(sh.name || "") + '" placeholder="صباحية"></div>' +
        '<div class="field"><label for="shGrace">سماح التأخير (دقايق)</label><input class="input" id="shGrace" type="number" min="0" value="' + esc(sh.graceMinutes === undefined ? 15 : sh.graceMinutes) + '"></div>' +
        '<div class="field"><label for="shStart">بداية العمل</label><input class="input" id="shStart" type="time" value="' + esc(sh.startTime || "09:00") + '"></div>' +
        '<div class="field"><label for="shEnd">نهاية العمل</label><input class="input" id="shEnd" type="time" value="' + esc(sh.endTime || "17:00") + '"></div>' +
        '<div class="field"><label for="shBreakStart">بداية البريك</label><input class="input" id="shBreakStart" type="time" value="' + esc(sh.breakStart || "") + '"></div>' +
        '<div class="field"><label for="shBreakEnd">نهاية البريك</label><input class="input" id="shBreakEnd" type="time" value="' + esc(sh.breakEnd || "") + '"></div>' +
        '<div class="field"><label for="shBreakMin">مدة البريك (دقايق)</label><input class="input" id="shBreakMin" type="number" min="0" value="' + esc(sh.breakMinutes === undefined ? 60 : sh.breakMinutes) + '"></div>' +
        '<div class="field"><label for="shPattern">نمط الساعات</label><select class="select" id="shPattern">' +
          [["8", "8 ساعات"], ["9", "9 ساعات"], ["12", "12 ساعة"]].map(function (o) {
            return '<option value="' + o[0] + '"' + (String(sh.patternHours || "8") === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
          }).join("") + "</select></div>" +
        '<div class="field"><label for="shActive">مفعّلة؟</label><select class="select" id="shActive">' +
          '<option value="1"' + (String(sh.active) !== "0" ? " selected" : "") + ">مفعّلة</option>" +
          '<option value="0"' + (String(sh.active) === "0" ? " selected" : "") + ">موقوفة</option></select></div>" +
      "</div>" +
      '<div class="file-actions" style="justify-content:flex-start;flex-wrap:wrap;gap:6px;margin-top:6px">' +
        [["8", "نمط 8 ساعات (09:00–17:00)"], ["9", "نمط 9 ساعات (09:00–18:00)"], ["12", "نمط 12 ساعة (08:00–20:00)"]].map(function (o) {
          return '<button class="btn small" type="button" data-act="shift-preset" data-id="' + o[0] + '">' + o[1] + "</button>";
        }).join("") + "</div>" +
      '<div class="field" style="margin-top:10px"><label>أيام العمل</label><div class="file-actions" style="justify-content:flex-start;flex-wrap:wrap;gap:6px">' +
        WEEK_DAYS.map(function (n, i) {
          var on = String(sh.workDays === undefined ? "0,1,2,3,4" : sh.workDays).split(",").indexOf(String(i)) >= 0;
          return '<label class="badge" style="cursor:pointer"><input type="checkbox" class="shDay" value="' + i + '"' + (on ? " checked" : "") + "> " + esc(n) + "</label>";
        }).join("") +
      "</div></div>" +
      '<div class="modal-foot"><button class="btn primary" data-act="save-shift"' + (id ? ' data-id="' + esc(id) + '"' : "") + ">حفظ</button>" +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["shift-preset"] = function (h) {
    var p = String(h || "8");
    var map = { "8": ["09:00", "17:00"], "9": ["09:00", "18:00"], "12": ["08:00", "20:00"] };
    var r = map[p] || map["8"];
    var st = document.getElementById("shStart"), en = document.getElementById("shEnd"), pat = document.getElementById("shPattern");
    if (st) st.value = r[0];
    if (en) en.value = r[1];
    if (pat) pat.value = p;
  };
  /* الورديات الأربعة الأساسية: بمواعيد من كذا لكذا + راحة، مش عدد ساعات.
     بتتعمل كسجلات فعلية في شيت Shifts (مش قيم افتراضية في الكود) — الزرار بيظهر
     لما مفيش ورديات، وكل وردية بتتحفظ عن طريق saveShift زي أي وردية يدوية. */
  /* الشيت بيرجّع وقت الوردية كـISO بتاريخ 1899 (مثال 1899-12-30T13:54:51Z).
     بنعرضه HH:MM بتوقيت القاهرة، عشان الشاشة ما تعرضش تاريخ 1899 ولا وقت غلط. */
  function hm(v) {
    var s = String(v === undefined || v === null ? "" : v);
    if (!s) return "";
    if (/^\d{1,2}:\d{2}/.test(s)) return ("0" + s).slice(-5).slice(0, 5);
    if (!/^\d{4}-\d{2}-\d{2}T/.test(s)) return s;
    try {
      var out = new Date(s).toLocaleTimeString("en-GB", { timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit", hour12: false });
      return /^\d{2}:\d{2}$/.test(out) ? out : s;
    } catch (e) { return s; }
  }
  var DEFAULT_SHIFTS = [
    { name: "صباحي", startTime: "08:00", endTime: "16:00", patternHours: "8", graceMinutes: "10", breakStart: "12:00", breakEnd: "12:30", breakMinutes: "30", workDays: "0,1,2,3,4", active: "1" },
    { name: "مسائي", startTime: "16:00", endTime: "00:00", patternHours: "8", graceMinutes: "10", breakStart: "20:00", breakEnd: "20:30", breakMinutes: "30", workDays: "0,1,2,3,4", active: "1" },
    { name: "ليلي", startTime: "00:00", endTime: "08:00", patternHours: "8", graceMinutes: "10", breakStart: "04:00", breakEnd: "04:30", breakMinutes: "30", workDays: "0,1,2,3,4", active: "1" },
    { name: "12 ساعة", startTime: "08:00", endTime: "20:00", patternHours: "12", graceMinutes: "10", breakStart: "13:00", breakEnd: "14:00", breakMinutes: "60", workDays: "0,1,2,3,4", active: "1" }
  ];
  A["seed-shifts"] = function () {
    var existing = (S.hr.shifts || []).map(function (x) { return String(x.startTime) + "-" + String(x.endTime); });
    var todo = DEFAULT_SHIFTS.filter(function (sh) { return existing.indexOf(sh.startTime + "-" + sh.endTime) < 0; });
    if (!todo.length) { D.toast("الورديات الأربعة موجودة بالفعل"); return; }
    var chain = Promise.resolve(), made = 0;
    todo.forEach(function (sh) {
      chain = chain.then(function () {
        return D.api({ action: "saveShift", pin: S.pin, shift: sh }).then(function () { made++; });
      });
    });
    chain.then(function () {
      D.toast("اتعملت " + made + " وردية");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast((e && e.message) || "تعذّر إنشاء الورديات", true); });
  };

  A["save-shift"] = function (id) {
    function v(k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; }
    if (!v("shName")) { D.toast("اكتب اسم الوردية", true); return; }
    var days = Array.prototype.slice.call(document.querySelectorAll(".shDay:checked")).map(function (c) { return c.value; });
    var shift = {
      name: v("shName"), startTime: v("shStart"), endTime: v("shEnd"), patternHours: v("shPattern") || "8",
      graceMinutes: v("shGrace"), breakStart: v("shBreakStart"), breakEnd: v("shBreakEnd"),
      breakMinutes: v("shBreakMin"), workDays: days.join(","), active: v("shActive")
    };
    if (id) shift.id = id;
    D.api({ action: "saveShift", pin: S.pin, shift: shift }).then(function () {
      D.closeModal(); D.toast("اتحفظت الوردية");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر الحفظ", true); });
  };
  A["delete-shift"] = function (id) {
    if (!window.confirm("تحذف الوردية؟ الموظفين المرتبطين بيها هيفضلوا من غير وردية.")) return;
    D.api({ action: "deleteShift", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذفت الوردية");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر الحذف", true); });
  };

  /* ---------------- الأذونات ---------------- */
  A["new-permission"] = function () {
    D.modal("<h2>إذن تأخير أو انصراف</h2>" +
      '<div class="grid two">' +
        '<div class="field"><label for="pmEmp">الموظف *</label><select class="select" id="pmEmp">' +
          activeEmployees().map(function (e) { return '<option value="' + esc(e.id) + '">' + esc(e.name) + "</option>"; }).join("") + "</select></div>" +
        '<div class="field"><label for="pmType">النوع</label><select class="select" id="pmType">' +
          '<option value="late_arrival">تأخير</option><option value="early_leave">انصراف مبكر</option></select></div>' +
        '<div class="field"><label for="pmDate">التاريخ</label><input class="input" id="pmDate" type="date" value="' + esc(today()) + '"></div>' +
        '<div class="field"><label for="pmMinutes">عدد الدقايق</label><input class="input" id="pmMinutes" type="number" min="1" value="60"></div>' +
        '<div class="field"><label for="pmFrom">من</label><input class="input" id="pmFrom" type="time"></div>' +
        '<div class="field"><label for="pmTo">إلى</label><input class="input" id="pmTo" type="time"></div>' +
      "</div>" +
      '<div class="field" style="margin-top:10px"><label for="pmReason">السبب</label><input class="input" id="pmReason"></div>' +
      '<div class="modal-foot"><button class="btn primary" data-act="save-permission">حفظ</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["save-permission"] = function () {
    function v(k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; }
    var empId = v("pmEmp");
    var emp = empById(empId);
    var perm = {
      employeeId: empId, employeeName: emp ? emp.name : "", date: v("pmDate"), type: v("pmType"),
      fromTime: v("pmFrom"), toTime: v("pmTo"), minutes: v("pmMinutes"), reason: v("pmReason"), status: "pending"
    };
    D.api({ action: "savePermission", pin: S.pin, permission: perm }).then(function () {
      D.closeModal(); D.toast("اتسجل الإذن — مستني قرار");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر الحفظ", true); });
  };
  A["decide-permission"] = function (id, btn) {
    var decision = btn && btn.getAttribute("data-decision");
    D.api({ action: "decidePermission", pin: S.pin, id: id, decision: decision, by: "HR" }).then(function () {
      D.toast(decision === "approved" ? "الإذن اتاعتمد واتسجل في الحضور" : "الإذن اترفض");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر التنفيذ", true); });
  };
  A["delete-permission"] = function (id) {
    if (!window.confirm("تحذف الإذن؟")) return;
    D.api({ action: "savePermission", pin: S.pin, permission: { id: id, status: "deleted" } }).then(function () {
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر الحذف", true); });
  };

  /* ---------------- المأموريات ---------------- */
  A["new-mission"] = function () {
    D.modal("<h2>مأمورية جديدة</h2>" +
      '<div class="grid two">' +
        '<div class="field"><label for="msEmp">الموظف *</label><select class="select" id="msEmp">' +
          activeEmployees().map(function (e) { return '<option value="' + esc(e.id) + '">' + esc(e.name) + "</option>"; }).join("") + "</select></div>" +
        '<div class="field"><label for="msScope">النوع</label><select class="select" id="msScope">' +
          '<option value="internal">داخلية</option><option value="external">خارجية</option></select></div>' +
        '<div class="field"><label for="msDest">الجهة / المكان</label><input class="input" id="msDest"></div>' +
        '<div class="field"><label for="msFrom">من تاريخ</label><input class="input" id="msFrom" type="date" value="' + esc(today()) + '"></div>' +
        '<div class="field"><label for="msTo">إلى تاريخ</label><input class="input" id="msTo" type="date" value="' + esc(today()) + '"></div>' +
      "</div>" +
      '<div class="field" style="margin-top:10px"><label for="msPurpose">الغرض</label><input class="input" id="msPurpose"></div>' +
      '<div class="modal-foot"><button class="btn primary" data-act="save-mission">حفظ</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["save-mission"] = function () {
    function v(k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; }
    var empId = v("msEmp");
    var emp = empById(empId);
    var mis = {
      employeeId: empId, employeeName: emp ? emp.name : "", scope: v("msScope"), destination: v("msDest"),
      fromDate: v("msFrom"), toDate: v("msTo"), purpose: v("msPurpose"), status: "pending"
    };
    D.api({ action: "saveMission", pin: S.pin, mission: mis }).then(function () {
      D.closeModal(); D.toast("اتسجلت المأمورية — مستنية قرار");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر الحفظ", true); });
  };
  A["decide-mission"] = function (id, btn) {
    var decision = btn && btn.getAttribute("data-decision");
    D.api({ action: "decideMission", pin: S.pin, id: id, decision: decision, by: "HR" }).then(function () {
      D.toast(decision === "approved" ? "المأمورية اتاعتمدت واتسجلت حضور" : "المأمورية اترفضت");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر التنفيذ", true); });
  };
  A["delete-mission"] = function (id) {
    if (!window.confirm("تحذف المأمورية؟")) return;
    D.api({ action: "saveMission", pin: S.pin, mission: { id: id, status: "deleted" } }).then(function () {
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (err) { D.toast(err.message || "تعذّر الحذف", true); });
  };

  /* ================= صفحات الموديولات ================= */

  /* الورديات */
  VIEWS.shifts = function () {
    var list = S.hr.shifts || [];
    var rows = list.map(function (x) {
      var days = String(x.workDays || "").split(",").filter(function (d) { return d !== ""; })
        .map(function (d) { return WEEK_DAYS[Number(d)] || ""; }).join("، ");
      var used = (S.hr.employees || []).filter(function (e) { return String(e.shiftId) === String(x.id); }).length;
      return "<tr><td><b>" + esc(x.name) + "</b>" + (String(x.active) === "0" ? ' <span class="badge warn">موقوفة</span>' : "") +
        ' <span class="badge">نمط ' + esc(x.patternHours || "8") + " ساعة</span>" +
        '</td><td><span class="badge">' + esc(x.patternHours || "8") + ' ساعات</span></td><td class="ltr nowrap">' + esc(hm(x.startTime) + " – " + hm(x.endTime)) + "</td><td>" + esc(x.graceMinutes || 0) + " دقيقة" +
        "</td><td>" + esc(x.breakStart ? hm(x.breakStart) + " – " + hm(x.breakEnd) + " (" + (x.breakMinutes || 0) + " د)" : (x.breakMinutes || 0) + " د") +
        "</td><td>" + esc(days || "—") + "</td><td>" + used + "</td><td>" +
        '<button class="btn small" data-act="new-shift" data-id="' + esc(x.id) + '">تعديل</button> ' +
        '<button class="btn small danger" data-act="delete-shift" data-id="' + esc(x.id) + '">حذف</button></td></tr>';
    }).join("");
    return {
      title: "الورديات",
      crumb: list.length + " وردية",
      html: hrGuard() + '<div class="card"><div class="card-head"><h2>ورديات العمل</h2><span class="spacer"></span>' +
          '<button class="btn small primary" data-act="new-shift">وردية جديدة</button></div>' +
        (list.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الوردية</th><th>النمط</th><th>الوقت</th><th>سماح التأخير</th><th>البريك</th><th>أيام العمل</th><th>موظفين</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></div>"
          : '<div class="empty"><strong>مفيش ورديات</strong>ضيف وردية بوقتها وسماح التأخير والبريك، وبعدين اربطها بالموظف من صفحته.' +
            '<div style="margin-top:12px"><button class="btn primary" type="button" data-act="seed-shifts">إنشاء الورديات الأربعة (صباحي 08–16 · مسائي 16–00 · ليلي 00–08 · 12 ساعة 08–20)</button></div></div>') +
        "</div>" +
        '<div class="card" style="margin-top:14px"><div class="card-head"><h3>إزاي بتتحسب</h3></div>' +
        '<p class="small muted">سماح التأخير معناه إن الحضور بعد بداية الوردية + السماح بيتسجل «متأخر»، وقبله «حاضر». النمط (8/9/12 ساعة) بيحدد المدة المعتادة للوردية، وأي شغل أطول من النمط بيتحسب إضافي. البريك مش وقت عمل. أيام العمل بتتحدد لكل وردية، ويوم الراحة الأسبوعي بيتحدد لكل موظف لوحده.</p></div>'
    };
  };

  /* الأذونات والمأموريات */
  VIEWS.att_requests = function () {
    var perms = (S.hr.permissions || []).slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    var missions = (S.hr.missions || []).slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    var pendP = perms.filter(function (x) { return x.status === "pending"; }).length;
    var pendM = missions.filter(function (x) { return x.status === "pending"; }).length;
    var permRows = perms.map(function (x) {
      var e = empById(x.employeeId);
      return "<tr><td>" + esc(e ? e.name : (x.employeeName || "—")) + "</td><td>" + esc(x.type === "late_arrival" ? "تأخير" : "انصراف مبكر") +
        '</td><td class="nowrap">' + esc(D.fmtDate(x.date)) + "</td><td>" + esc((x.fromTime || "—") + (x.toTime ? "–" + x.toTime : "")) +
        "</td><td>" + esc(x.minutes || 0) + "</td><td>" + statusBadge(x.status) + "</td><td>" +
        (x.status === "pending"
          ? '<button class="btn small primary" data-act="decide-permission" data-id="' + esc(x.id) + '" data-decision="approved">موافقة</button> ' +
            '<button class="btn small danger" data-act="decide-permission" data-id="' + esc(x.id) + '" data-decision="rejected">رفض</button>'
          : '<span class="small muted">' + esc(x.decidedBy || "") + "</span>") +
        ' <button class="btn small" data-act="form-for" data-id="permission|' + esc(x.id) + '|' + esc(x.employeeId) + '">نموذج</button>' +
        "</td></tr>";
    }).join("");
    var misRows = missions.map(function (x) {
      var e = empById(x.employeeId);
      return "<tr><td>" + esc(e ? e.name : (x.employeeName || "—")) + "</td><td>" + esc(x.scope === "external" ? "خارجية" : "داخلية") +
        "</td><td>" + esc(x.destination || "—") + '</td><td class="nowrap">' + esc(D.fmtDate(x.fromDate)) + " → " + esc(D.fmtDate(x.toDate)) +
        "</td><td>" + esc(missionDays(x)) + "</td><td>" + statusBadge(x.status) + "</td><td>" +
        (x.status === "pending"
          ? '<button class="btn small primary" data-act="decide-mission" data-id="' + esc(x.id) + '" data-decision="approved">موافقة</button> ' +
            '<button class="btn small danger" data-act="decide-mission" data-id="' + esc(x.id) + '" data-decision="rejected">رفض</button>'
          : '<span class="small muted">' + esc(x.decidedBy || "") + "</span>") +
        ' <button class="btn small" data-act="form-for" data-id="mission|' + esc(x.id) + '|' + esc(x.employeeId) + '">نموذج</button>' +
        "</td></tr>";
    }).join("");
    return {
      title: "الأذونات والمأموريات",
      crumb: (pendP + pendM) + " مستني قرار",
      html: hrGuard() +
        '<div class="card"><div class="card-head"><h2>أذونات التأخير والانصراف</h2><span class="spacer"></span>' +
          '<button class="btn small primary" data-act="new-permission">إذن جديد</button></div>' +
        (perms.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>النوع</th><th>التاريخ</th><th>من–إلى</th><th>دقايق</th><th>الحالة</th><th></th></tr></thead><tbody>' + permRows + "</tbody></table></div>"
          : '<div class="empty"><strong>مفيش أذونات</strong>الإذن المعتمد بيتسجل «إذن» في سجل الحضور.</div>') +
        "</div>" +
        '<div class="card" style="margin-top:14px"><div class="card-head"><h2>المأموريات</h2><span class="spacer"></span>' +
          '<button class="btn small primary" data-act="new-mission">مأمورية جديدة</button></div>' +
        (missions.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>النوع</th><th>الجهة</th><th>من → إلى</th><th>أيام</th><th>الحالة</th><th></th></tr></thead><tbody>' + misRows + "</tbody></table></div>"
          : '<div class="empty"><strong>مفيش مأموريات</strong>المأمورية المعتمدة بتتسجل «مأمورية» لكل يوم.</div>') +
        "</div>"
    };
  };

  /* الإجازات الأسبوعية */
  VIEWS.weekly_offs = function () {
    var emps = activeEmployees();
    var rows = emps.map(function (e) {
      var opts = '<option value="">— مش محدد —</option>' + WEEK_DAYS.map(function (n, i) {
        return '<option value="' + i + '"' + (String(e.weeklyOff) === String(i) ? " selected" : "") + ">" + esc(n) + "</option>";
      }).join("");
      var shiftOpts = '<option value="">— بدون —</option>' + (S.hr.shifts || []).map(function (x) {
        return '<option value="' + esc(x.id) + '"' + (String(e.shiftId) === String(x.id) ? " selected" : "") + ">" + esc(x.name) + "</option>";
      }).join("");
      return '<tr><td><b>' + esc(e.name) + '</b><div class="cell-sub">' + esc(e.code || "") + "</div></td>" +
        "<td>" + esc(deptName(e.department) || "—") + "</td>" +
        '<td><select class="select" data-wo="' + esc(e.id) + '">' + opts + "</select></td>" +
        '<td><select class="select" data-shift="' + esc(e.id) + '">' + shiftOpts + "</select></td></tr>";
    }).join("");
    return {
      title: "الإجازات الأسبوعية",
      crumb: D.pl(emps.length, "موظف"),
      html: hrGuard() + '<div class="card"><div class="card-head"><h2>يوم الراحة والوردية لكل موظف</h2></div>' +
        (emps.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>الإدارة</th><th>يوم الراحة</th><th>الوردية</th></tr></thead><tbody>' + rows + "</tbody></table></div>"
          : '<div class="empty"><strong>مفيش موظفين</strong></div>') +
        '<p class="small muted" style="margin-top:10px">التغيير بيتحفظ أول ما تختار، من غير زرار حفظ.</p></div>',
      after: function () {
        function save(empId, patch) {
          var e = empById(empId);
          if (!e) return;
          var emp = {};
          ["name", "phone", "email", "jobTitle", "department", "grade", "hireDate", "contractType",
            "contractEnd", "basicSalary", "allowances", "insuranceNo", "status", "notes", "shiftId", "weeklyOff"].forEach(function (k) {
            if (e[k] !== undefined && e[k] !== null) emp[k] = e[k];
          });
          emp.id = empId;
          Object.keys(patch).forEach(function (k) { emp[k] = patch[k]; });
          D.api({ action: "saveEmployee", pin: S.pin, employee: emp }).then(function () {
            D.toast("اتحفظ");
            return D.loadHr().then(function () { D.render(); });
          }).catch(function (err) { D.toast(err.message || "تعذّر الحفظ", true); });
        }
        Array.prototype.forEach.call(document.querySelectorAll("[data-wo]"), function (sel) {
          sel.addEventListener("change", function () { save(sel.getAttribute("data-wo"), { weeklyOff: sel.value }); });
        });
        Array.prototype.forEach.call(document.querySelectorAll("[data-shift]"), function (sel) {
          sel.addEventListener("change", function () { save(sel.getAttribute("data-shift"), { shiftId: sel.value }); });
        });
      }
    };
  };

  /* التقرير الشهري للحضور */
  VIEWS.att_report = function () {
    var month = reportMonth();
    var perEmp = perEmployeeAttendance(month);
    var rows = perEmp.map(function (r) {
      return "<tr><td><b>" + esc(r.emp.name) + '</b><div class="cell-sub">' + esc(r.emp.code || "") + "</div></td>" +
        "<td>" + r.c.present + "</td><td>" + r.c.late + "</td><td>" + r.c.absent + "</td><td>" + r.c.leave +
        "</td><td>" + (r.c.permission || 0) + "</td><td>" + (r.c.mission || 0) + "</td><td>" + r.c.remote + "</td><td>" + r.total +
        "</td><td>" + (r.total ? r.rate + "%" : "—") + "</td></tr>";
    }).join("");
    return {
      title: "تقرير الحضور الشهري",
      crumb: monthLabel(month),
      html: hrGuard() +
        '<div class="file-actions" style="justify-content:flex-start;flex-wrap:wrap;gap:6px;margin-bottom:12px">' +
          reportMonths().slice(0, 12).map(function (m) {
            return '<button class="btn small' + (m === month ? " primary" : "") + '" data-act="report-month" data-id="' + esc(m) + '" type="button">' + esc(monthLabel(m)) + "</button>";
          }).join("") +
          '<span class="spacer"></span>' +
          '<button class="btn small" data-act="report-csv-att" type="button">تصدير الحضور Excel</button>' +
        "</div>" +
        '<div class="card"><div class="card-head"><h2>حضور الموظفين — ' + esc(monthLabel(month)) + "</h2></div>" +
        (perEmp.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>حاضر</th><th>متأخر</th><th>غايب</th><th>إجازة</th><th>إذن</th><th>مأمورية</th><th>عن بعد</th><th>إجمالي</th><th>نسبة الحضور</th></tr></thead><tbody>' + rows + "</tbody></table></div>"
          : '<div class="empty"><strong>مفيش بيانات</strong>سجّل حضور الأول.</div>') + "</div>"
    };
  };

  /* البصمة: استيراد تصدير الماكينة */
  VIEWS.fingerprint = function () {
    var att = (S.hr.attendance || []).filter(function (r) { return r.checkIn || r.checkOut; }).slice(0, 12);
    return {
      title: "البصمة",
      crumb: "استيراد من الماكينة",
      html: hrGuard() + '<div class="card"><div class="card-head"><h2>استيراد بصمة</h2></div>' +
        '<p class="small muted">صدّر من ماكينة البصمة ملف CSV بأعمدة: كود الموظف، التاريخ، وقت الحضور، وقت الانصراف. النظام بيطابق الكود على ملف الموظف، وبيحسب «متأخر» لو الحضور بعد بداية ورديته + سماح التأخير.</p>' +
        '<div class="field" style="margin-top:10px"><label for="fpText">الصق محتوى الملف</label>' +
          '<textarea class="input" id="fpText" rows="6" placeholder="MSR-010,2026-12-30,09:12,17:05"></textarea></div>' +
        '<div class="error-box" id="fpError" role="alert" hidden></div>' +
        '<div class="file-actions" style="justify-content:flex-start;margin-top:10px">' +
          '<button class="btn small primary" data-act="run-fingerprint" type="button">استورد البصمة</button>' +
          '<button class="btn small" data-act="fingerprint-template" type="button">حمّل قالب</button></div>' +
        "</div>" +
        '<div class="card" style="margin-top:14px"><div class="card-head"><h3>آخر بصمات مسجلة</h3></div>' +
        (att.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>التاريخ</th><th>حضور</th><th>انصراف</th><th>الحالة</th></tr></thead><tbody>' +
          att.map(function (r) {
            var e = empById(r.employeeId);
            return "<tr><td>" + esc(e ? e.name : "—") + '</td><td class="nowrap">' + esc(D.fmtDate(r.date)) +
              '</td><td class="ltr">' + esc(r.checkIn || "—") + '</td><td class="ltr">' + esc(r.checkOut || "—") +
              "</td><td>" + esc(STATUS[r.status] || r.status) + "</td></tr>";
          }).join("") + "</tbody></table></div>"
          : '<p class="small muted">مفيش بصمات مسجلة لسه.</p>') + "</div>"
    };
  };
  A["fingerprint-template"] = function () {
    csvDownload("masar-fingerprint-template.csv", [["كود الموظف", "التاريخ", "الحضور", "الانصراف"], ["MSR-010", "2026-12-30", "09:12", "17:05"]]);
  };
  A["run-fingerprint"] = function () {
    var box = document.getElementById("fpText");
    var err = document.getElementById("fpError");
    var rows = parseCSV(box ? box.value : "").filter(function (r) { return r.some(function (c) { return String(c).trim() !== ""; }); });
    if (rows.length < 1) { if (err) { err.hidden = false; err.textContent = "الصق بيانات البصمة الأول."; } return; }
    var head = rows[0].map(function (h) { return String(h).trim(); });
    var hasHeader = head.some(function (h) { return /كود|code|تاريخ|date/i.test(h); });
    var body = hasHeader ? rows.slice(1) : rows;
    var okN = 0, skipN = 0, firstErr = "";
    function step(i) {
      if (i >= body.length) {
        D.toast("اتسجل " + okN + " بصمة" + (skipN ? " · متخطى " + skipN : "") + (firstErr ? " (" + firstErr + ")" : ""));
        return D.loadHr().then(function () { D.render(); });
      }
      var r = body[i];
      var code = String(r[0] || "").trim();
      var date = normalizeDate(r[1]);
      var inT = String(r[2] || "").trim();
      var outT = String(r[3] || "").trim();
      var emp = (S.hr.employees || []).filter(function (e) { return String(e.code || "").trim() === code; })[0];
      if (!emp || !date) { skipN++; return step(i + 1); }
      var shift = (S.hr.shifts || []).filter(function (x) { return String(x.id) === String(emp.shiftId); })[0];
      var status = "present";
      if (shift && shift.startTime && inT) {
        var grace = Number(shift.graceMinutes || 0);
        var toMin = function (t) { var p = String(t).split(":"); return Number(p[0]) * 60 + Number(p[1] || 0); };
        if (toMin(inT) > toMin(shift.startTime) + grace) status = "late";
      }
      D.api({ action: "saveAttendance", pin: S.pin, record: {
        employeeId: emp.id, date: date, status: status, checkIn: inT, checkOut: outT, note: "بصمة"
      } }).then(function () { okN++; step(i + 1); })
        .catch(function (e2) { skipN++; if (!firstErr) firstErr = (e2 && e2.message) || "خطأ"; step(i + 1); });
    }
    step(0);
  };

  /* كل المستندات */
  VIEWS.documents = function () {
    var docs = (S.hr.documents || []).slice().sort(function (a, b) { return String(b.createdAt || "").localeCompare(String(a.createdAt || "")); });
    if (S.empFocus) docs = docs.filter(function (d) { return String(d.employeeId) === String(S.empFocus); });
    var soonLimit = new Date(new Date(today() + "T00:00:00").getTime() + 60 * 86400000).toISOString().slice(0, 10);
    var rows = docs.map(function (d) {
      var e = empById(d.employeeId);
      var exp = String(d.expiresAt || "").slice(0, 10);
      var flag = !exp ? "" : exp < today() ? ' <span class="badge bad">منتهي</span>' : exp <= soonLimit ? ' <span class="badge warn">قرب ينتهي</span>' : "";
      return "<tr><td><b>" + esc(d.title) + "</b>" + (d.number ? '<div class="cell-sub ltr">' + esc(d.number) + "</div>" : "") +
        "</td><td>" + esc(e ? e.name : "—") + "</td><td>" + esc(DOC_TYPES[d.type] || d.type || "—") +
        '</td><td class="nowrap">' + esc(exp ? D.fmtDate(exp) : "—") + flag + "</td><td>" +
        (d.fileUrl ? '<a class="btn small" href="' + esc(d.fileUrl) + '" target="_blank" rel="noopener">فتح</a> ' : "") +
        (e ? '<button class="btn small" data-act="new-doc" data-id="' + esc(e.id) + '">إضافة</button>' : "") + "</td></tr>";
    }).join("");
    var soon = docs.filter(function (d) {
      var exp = String(d.expiresAt || "").slice(0, 10);
      return exp && exp <= soonLimit;
    }).length;
    return {
      title: "المستندات",
      crumb: D.pl(docs.length, "مستند") + (soon ? " · " + soon + " محتاج متابعة" : ""),
      html: hrGuard() + '<div class="card"><div class="card-head"><h2>كل المستندات</h2></div>' +
        (docs.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>المستند</th><th>الموظف</th><th>النوع</th><th>ينتهي</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></div>"
          : '<div class="empty"><strong>مفيش مستندات</strong>ضيف المستندات من ملف الموظف.</div>') + "</div>"
    };
  };

  /* إضافة موظف / استيراد من القائمة */
  VIEWS.emp_new = function () {
    var v = VIEWS.employees();
    var base = v.after;
    v.title = "إضافة موظف";
    v.crumb = "ملف جديد";
    v.after = function () { if (base) base(); employeeModal(null); };
    return v;
  };
  VIEWS.emp_import = function () {
    var v = VIEWS.employees();
    var base = v.after;
    v.title = "استيراد موظفين";
    v.crumb = "CSV";
    v.after = function () { if (base) base(); A["import-employees"](); };
    return v;
  };

  /* الأهداف */
  VIEWS.objectives = function () {
    var list = (S.hr.objectives || []).slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    var rows = list.map(function (o) {
      var e = empById(o.employeeId);
      return "<tr><td><b>" + esc(o.title) + "</b><div class=\"cell-sub\">" + esc(e ? e.name : "—") + "</div></td>" +
        "<td>" + esc(o.measure || "—") + "</td><td>" + esc(o.target || "—") + "</td>" +
        "<td>" + esc(o.progress || 0) + "%</td><td>" + esc(o.dueDate ? D.fmtDate(o.dueDate) : "—") + "</td><td>" +
        '<span class="badge ' + (o.status === "done" ? "ok" : o.status === "at_risk" ? "bad" : "warn") + '">' +
        esc(o.status === "done" ? "متحقق" : o.status === "at_risk" ? "في خطر" : "شغال عليه") + "</span></td></tr>";
    }).join("");
    return {
      title: "الأهداف",
      crumb: list.length + " هدف",
      html: hrGuard() + '<div class="card"><div class="card-head"><h2>أهداف الموظفين</h2><span class="spacer"></span>' +
        '<button class="btn small primary" data-act="new-objective">هدف جديد</button></div>' +
        (list.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الهدف</th><th>المقياس</th><th>المستهدف</th><th>التقدم</th><th>الاستحقاق</th><th>الحالة</th></tr></thead><tbody>' + rows + "</tbody></table></div>"
          : '<div class="empty"><strong>مفيش أهداف</strong>ضيف هدف لكل موظف وربطه بالتقييم.</div>') + "</div>"
    };
  };

  /* مصفوفة التدريب: عرض بسيط من بيانات الترشيحات (الجدول بقى موجود في الباك-إند) */
  VIEWS.training_matrix = function () {
    var trs = S.hr.trainings || [];
    var ens = S.hr.trainingEnrollments || [];
    var emps = (S.hr.employees || []).filter(function (e) { return String(e.status) !== "ended"; });
    var rows = emps.map(function (e) {
      var mine = ens.filter(function (x) { return String(x.employeeId) === String(e.id); });
      var done = mine.filter(function (x) { return x.status === "completed"; }).length;
      var titles = mine.map(function (x) {
        var t = trs.filter(function (y) { return String(y.id) === String(x.trainingId); })[0] || {};
        return (t.title || "—") + (x.status === "completed" ? " ✓" : "");
      }).join("، ");
      return "<tr><td>" + esc(e.name) + "</td><td>" + mine.length + "</td><td>" + done +
        "</td><td>" + esc(titles || "—") + "</td></tr>";
    }).join("");
    return {
      title: "مصفوفة التدريب", crumb: "التدريب",
      html: hrGuard() + '<div class="card"><div class="card-head"><h3>تدريب الفريق</h3></div>' +
        (emps.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>مرشّح لـ</th><th>أتم</th><th>البرامج</th></tr></thead><tbody>' + rows + "</tbody></table></div>"
          : '<p class="small muted">مفيش موظفين على رأس العمل.</p>') + "</div>"
    };
  };

  window.HRViews = VIEWS;
})();
