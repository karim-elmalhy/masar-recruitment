/* ============================================================
   مسار — مؤشرات الأداء: أرقام من الشيت، وحالة فاضية صريحة لو مفيش بيانات
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  if (!D) return;
  var S = D.S, esc = D.esc, num = D.num;
  var VIEWS = D.VIEWS, A = window.DashActions;

  function arr(k) {
    var v = (S.hr || {})[k];
    return Object.prototype.toString.call(v) === "[object Array]" ? v : [];
  }
  function emps() { return arr("employees").filter(function (e) { return String(e.status || "active") === "active"; }); }
  function deptName(id) {
    var d = arr("departments").filter(function (x) { return String(x.id) === String(id); })[0];
    return d ? d.name : "بدون إدارة";
  }
  /* منسّق واحد للفلوس في النظام كله: D.money (منزلتين دايماً). كان هنا منسّق
     خاص بيقرّب للجنيه، فكانت نفس القيمة تطلع 65,487 هنا و65,486.57 في التقارير. */
  function money(v) { var m = D.money ? D.money(v) : ""; return m || "0 ج.م"; }
  function pct(a, b) { return b ? Math.round((a / b) * 100) + "%" : "—"; }
  function thisMonth() { return (D.thisMonthISO ? D.thisMonthISO() : new Date().toISOString().slice(0, 7)); }

  /* ---------- الحسابات ---------- */
  function costPerHire() {
    var jobs = arr("jobs").filter(function (j) { return num(j.cost) > 0 && num(j.hiredCount || j.filled) > 0; });
    if (!jobs.length) return null;
    var cost = jobs.reduce(function (a, j) { return a + num(j.cost); }, 0);
    var hires = jobs.reduce(function (a, j) { return a + (num(j.hiredCount || j.filled) || 1); }, 0);
    return hires ? Math.round(cost / hires) : null;
  }
  function timeToFill() {
    var jobs = arr("jobs").filter(function (j) { return j.openedAt && (j.closedAt || j.filledAt); });
    if (!jobs.length) return null;
    var days = jobs.map(function (j) {
      var a = new Date(j.openedAt), b = new Date(j.closedAt || j.filledAt);
      return isNaN(a) || isNaN(b) ? null : Math.round((b - a) / 86400000);
    }).filter(function (x) { return x !== null && x >= 0; });
    return days.length ? Math.round(days.reduce(function (a, b) { return a + b; }, 0) / days.length) : null;
  }
  function offerAcceptance() {
    var c = arr("candidates");
    var sent = c.filter(function (x) { return String(x.stage) === "offer_sent" || String(x.stage) === "offer_accepted" || String(x.stage) === "offer_rejected"; });
    if (!sent.length) return null;
    var acc = sent.filter(function (x) { return String(x.stage) === "offer_accepted"; }).length;
    return { rate: Math.round((acc / sent.length) * 100), acc: acc, sent: sent.length };
  }
  function absenceByDept() {
    var month = thisMonth();
    var recs = arr("attendance").filter(function (r) { return String(r.date || "").slice(0, 7) === month; });
    if (!recs.length) return null;
    var byDept = {};
    recs.forEach(function (r) {
      var e = arr("employees").filter(function (x) { return String(x.id) === String(r.employeeId); })[0];
      var d = deptName(e ? e.department : "");
      byDept[d] = byDept[d] || { abs: 0, late: 0, total: 0 };
      byDept[d].total++;
      if (String(r.status) === "absent") byDept[d].abs++;
      if (String(r.status) === "late" || num(r.lateMinutes) > 0) byDept[d].late++;
    });
    return Object.keys(byDept).map(function (d) {
      return { dept: d, abs: byDept[d].abs, late: byDept[d].late, total: byDept[d].total };
    }).sort(function (a, b) { return b.abs - a.abs; });
  }
  function leaveLiability() {
    /* السنوي بس: المرضية والوضع مش التزام مالي على الشركة */
    var bals = arr("leaveBalances").filter(function (b) {
      return String(b.typeCode || "") === "annual" || /سنوي/.test(String(b.type || b.leaveType || ""));
    });
    if (!bals.length) return null;
    var total = 0, days = 0;
    bals.forEach(function (b) {
      var left = b.remaining !== undefined ? num(b.remaining) : (num(b.entitled) || 0) - (num(b.used) || 0);
      if (left <= 0) return;
      var e = arr("employees").filter(function (x) { return String(x.id) === String(b.employeeId); })[0];
      var monthly = e ? num(e.basicSalary) : 0;
      if (!monthly) return;
      total += left * (monthly / 30);
      days += left;
    });
    return { amount: Math.round(total), days: days };
  }
  /* اسم الشهر بالعربي — عشان العمود يقول أنهي شهر بالظبط */
  var KPI_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  function monthLabel() {
    var m = (D.thisMonthISO ? D.thisMonthISO() : new Date().toISOString().slice(0, 7));
    return KPI_MONTHS[Number(m.slice(5, 7)) - 1] + " " + m.slice(0, 4);
  }
  /* صافي الرواتب في الشاشة دي كان بيجمع كل شهور المسير مع بعض، فكان بيطلع رقم
     مختلف عن لوحة التقارير لنفس الشهر. بقى على شهر واحد زي باقي الشاشات. */
  function payrollByDept() {
    var m = (D.thisMonthISO ? D.thisMonthISO() : new Date().toISOString().slice(0, 7));
    var rows = arr("payroll").filter(function (r) { return String(r.month || "") === m; });
    if (!rows.length) return null;
    var byDept = {};
    rows.forEach(function (r) {
      var e = arr("employees").filter(function (x) { return String(x.id) === String(r.employeeId); })[0];
      var d = deptName(e ? e.department : "");
      byDept[d] = (byDept[d] || 0) + (num(r.net) || num(r.gross) || 0);
    });
    var out = Object.keys(byDept).map(function (d) { return { dept: d, net: byDept[d] }; });
    var total = out.reduce(function (a, x) { return a + x.net; }, 0);
    out.forEach(function (x) { x.share = total ? Math.round((x.net / total) * 100) : 0; });
    return out.sort(function (a, b) { return b.net - a.net; });
  }

  function card(label, value, hint) {
    return '<div class="kpi"><div class="lbl">' + esc(label) + '</div><div class="val">' + esc(value) +
      '</div><div class="small muted">' + esc(hint || "") + "</div></div>";
  }

  VIEWS.kpis = function () {
    var cph = costPerHire(), ttf = timeToFill(), oa = offerAcceptance();
    var absn = absenceByDept(), liab = leaveLiability(), pbd = payrollByDept();
    var insights = [];
    if (absn && absn.length && absn[0].abs > 0) insights.push({ w: absn[0].abs, t: "أعلى غياب: " + absn[0].dept + " (" + D.pl(absn[0].abs, "يوم") + ")" });
    if (liab && liab.amount > 0) insights.push({ w: liab.amount / 1000, t: "التزام إجازات مستحق " + money(liab.amount) + " (" + D.pl(liab.days, "يوم") + ")" });
    if (oa && oa.rate < 70) insights.push({ w: 50, t: "قبول العروض " + oa.rate + "% — أقل من 70%" });
    if (pbd && pbd.length && pbd[0].share > 40) insights.push({ w: pbd[0].share, t: "تركيز الرواتب في " + pbd[0].dept + " (" + pbd[0].share + "%)" });
    if (ttf !== null && ttf > 30) insights.push({ w: ttf, t: "زمن التغطية " + D.pl(ttf, "يوم") + " — أطول من شهر" });
    insights.sort(function (a, b) { return b.w - a.w; });

    var emptyNote = function (v) { return v === null ? "مفيش بيانات كفاية لحساب المؤشر" : ""; };
    return {
      title: "مؤشرات الأداء", crumb: "أرقام من الشيت",
      html: '<div class="card"><div class="card-head"><h2>مؤشرات التوظيف والتكلفة</h2></div><div class="grid kpis">' +
          card("تكلفة التعيين", cph === null ? "—" : money(cph), emptyNote(cph)) +
          card("زمن التغطية", ttf === null ? "—" : D.pl(ttf, "يوم"), emptyNote(ttf)) +
          card("قبول العروض", oa === null ? "—" : oa.rate + "%", oa ? oa.acc + " من " + oa.sent : emptyNote(oa)) +
        "</div></div>" +
        '<div class="card" style="margin-top:14px"><div class="card-head"><h2>الحضور والإجازات والرواتب</h2></div><div class="grid kpis">' +
          card("التزام الإجازات", liab === null ? "—" : money(liab.amount), liab ? D.pl(liab.days, "يوم") + " مستحق" : emptyNote(liab)) +
          card("عدد الإدارات في المسير", pbd === null ? "—" : String(pbd.length), emptyNote(pbd)) +
          card("أعلى إدارة غياب", absn && absn.length ? absn[0].dept : "—", absn && absn.length ? D.pl(absn[0].abs, "يوم") + " غياب" : emptyNote(absn)) +
        "</div>" +
        (absn && absn.length ? '<div class="table-wrap" style="margin-top:12px"><table class="data"><thead><tr><th>الإدارة</th><th>غياب</th><th>تأخير</th><th>سجلات</th></tr></thead><tbody>' +
          absn.map(function (x) { return "<tr><td>" + esc(x.dept) + "</td><td>" + x.abs + "</td><td>" + x.late + "</td><td>" + x.total + "</td></tr>"; }).join("") + "</tbody></table></div>" : "") +
        (pbd && pbd.length ? '<div class="table-wrap" style="margin-top:12px"><table class="data"><thead><tr><th>الإدارة</th><th>صافي الرواتب — ' + esc(monthLabel()) + '</th><th>النسبة</th></tr></thead><tbody>' +
          pbd.map(function (x) { return "<tr><td>" + esc(x.dept) + "</td><td>" + money(x.net) + "</td><td>" + x.share + "%</td></tr>"; }).join("") + "</tbody></table></div>" : "") +
        "</div>" +
        '<div class="card" style="margin-top:14px"><div class="card-head"><h2>ملاحظات إدارية</h2><span class="spacer"></span>' +
          '<button class="btn small" data-act="kpi-print">طباعة</button><button class="btn small" data-act="kpi-export">تصدير CSV</button></div>' +
          (insights.length ? "<ul>" + insights.map(function (i) { return "<li>" + esc(i.t) + "</li>"; }).join("") + "</ul>"
            : '<p class="small muted">مفيش ملاحظات — إما الأرقام سليمة أو مفيش بيانات كفاية.</p>') + "</div>"
    };
  };

  A["kpi-print"] = function () { window.print(); };
  A["kpi-export"] = function () {
    var rows = [["المؤشر", "القيمة"]];
    var cph = costPerHire(), ttf = timeToFill(), oa = offerAcceptance(), liab = leaveLiability();
    rows.push(["تكلفة التعيين", cph === null ? "—" : cph]);
    rows.push(["زمن التغطية (يوم)", ttf === null ? "—" : ttf]);
    rows.push(["قبول العروض %", oa === null ? "—" : oa.rate]);
    rows.push(["التزام الإجازات (ج.م)", liab === null ? "—" : liab.amount]);
    var csv = rows.map(function (r) { return r.map(function (c) { return '"' + String(c) + '"'; }).join(","); }).join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = "kpis.csv"; a.click();
    D.toast("اتصدّرت المؤشرات");
  };

  if (D.addNav) D.addNav("reports", [["kpis", "مؤشرات الأداء"]]);
})();
