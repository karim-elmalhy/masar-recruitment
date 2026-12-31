/* ============================================================
   مسار — لوحة التقارير الشاملة
   شاشة واحدة بتربط الوحدات: موظفين، حضور، إجازات، رواتب، طلبات،
   تظلمات، جزاءات، تدريب، عهد، إنهاء خدمة. كل رقم محسوب من نفس
   البيانات اللي الشاشات بتقراها، والتصدير Excel/PDF شغال على الجدول.
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  if (!D) return;
  var S = D.S, esc = D.esc, num = D.num, money = D.money;
  var VIEWS = D.VIEWS;

  function arr(k) {
    var v = (S.hr || {})[k];
    return Object.prototype.toString.call(v) === "[object Array]" ? v : [];
  }
  function active() { return arr("employees").filter(function (e) { return String(e.status) !== "ended"; }); }
  function monthNow() { return new Date().toISOString().slice(0, 7); }

  function metrics() {
    var emps = active();
    var m = monthNow();

    var att = arr("attendance").filter(function (a) { return String(a.date || "").slice(0, 7) === m; });
    var worked = att.filter(function (a) { return a.status === "present" || a.status === "late" || a.status === "remote"; }).length;
    var attRate = att.length ? Math.round(worked / att.length * 100) : null;

    var balances = arr("leaveBalances");
    var liabDays = balances.reduce(function (a, b) {
      var left = (num(b.entitled) || 0) - (num(b.used) || 0) + (num(b.carry) || 0);
      return a + (left > 0 ? left : 0);
    }, 0);

    var pay = arr("payroll").filter(function (p) { return String(p.month || "") === m; });
    var net = pay.reduce(function (a, p) { return a + (num(p.net) || 0); }, 0);

    var openReq = arr("requests").filter(function (r) { return r.status === "open" || r.status === "in_progress"; }).length;
    var openGrv = arr("grievances").filter(function (g) { return g.status === "open" || g.status === "under_review"; }).length;
    var penTotal = arr("penalties").filter(function (p) { return p.status === "approved" || p.status === "applied"; })
      .reduce(function (a, p) { return a + (num(p.amount) || 0); }, 0);

    var running = arr("trainings").filter(function (t) { return t.status === "running" || t.status === "open"; });
    var ens = arr("trainingEnrollments");

    var held = arr("custody").filter(function (c) { return String(c.status) === "handed"; });
    var heldValue = held.reduce(function (a, c) { return a + (num(c.value) || 0); }, 0);

    var readyOff = emps.filter(function (e) {
      var hasCustody = arr("custody").some(function (c) { return String(c.employeeId) === String(e.id) && String(c.status) === "handed"; });
      var hasReq = arr("requests").some(function (r) {
        return String(r.employeeId) === String(e.id) && (r.status === "open" || r.status === "in_progress");
      });
      return !hasCustody && !hasReq;
    }).length;

    return {
      month: m, emps: emps.length, attRate: attRate, attRecords: att.length,
      liabDays: liabDays, net: net, payLines: pay.length,
      openReq: openReq, openGrv: openGrv, penTotal: penTotal,
      running: running.length, ens: ens.length,
      held: held.length, heldValue: heldValue, readyOff: readyOff
    };
  }

  function tile(label, value, note) {
    return '<div class="card kpi-tile" style="margin:0"><div class="small muted">' + esc(label) + "</div>" +
      '<div style="font-size:22px;font-weight:800;margin-top:4px;white-space:nowrap;overflow-wrap:normal">' + esc(value) + "</div>" +
      (note ? '<div class="small muted" style="margin-top:2px">' + esc(note) + "</div>" : "") + "</div>";
  }

  VIEWS.reports_hub = function () {
    var k = metrics();
    var rows = [
      ["الموظفين", "على رأس العمل", D.pl(k.emps, "موظف")],
      ["الحضور", "نسبة الحضور الشهر ده", k.attRate === null ? "مفيش سجلات حضور" : k.attRate + "%"],
      ["الإجازات", "أيام رصيد مستحقة", D.pl(k.liabDays, "يوم")],
      ["الرواتب", "صافي مسير الشهر", k.payLines ? money(k.net) + " جنيه" : "لسه مفيش مسير"],
      ["الطلبات والشكاوى", "طلبات مفتوحة", D.pl(k.openReq, "طلب")],
      ["التظلمات", "تظلمات مستنية قرار", D.pl(k.openGrv, "تظلم")],
      ["الجزاءات", "إجمالي الجزاءات المعتمدة", money(k.penTotal) + " جنيه"],
      ["التدريب", "برامج جارية", D.pl(k.running, "برنامج")],
      ["التدريب", "ترشيحات مسجلة", D.pl(k.ens, "ترشيح")],
      ["العهد والأصول", "عهد مُسلّمة", D.pl(k.held, "عهدة") + " بقيمة " + money(k.heldValue) + " جنيه"],
      ["إنهاء الخدمة", "جاهز للإنهاء", D.pl(k.readyOff, "موظف")]
    ];

    var table = '<div class="table-wrap"><table class="data"><thead><tr><th>الوحدة</th><th>المؤشر</th><th>القيمة</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return "<tr><td>" + esc(r[0]) + "</td><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td></tr>";
      }).join("") + "</tbody></table></div>";

    var cards = '<div class="mobile-cards">' + rows.map(function (r) {
      return '<div class="mobile-card"><div class="mc-top"><div class="mc-name truncate">' + esc(r[1]) + '</div><span class="spacer"></span>' +
        '<span class="badge">' + esc(r[0]) + "</span></div>" +
        '<div class="mc-meta"><span style="font-weight:700">' + esc(r[2]) + "</span></div></div>";
    }).join("") + "</div>";

    var links = [
      ["employees", "الموظفين"], ["attendance", "الحضور"], ["leave_requests", "الإجازات"],
      ["payroll", "الرواتب"], ["requests", "الطلبات والشكاوى"], ["grievances", "التظلمات"],
      ["penalties", "الجزاءات"], ["training", "التدريب"], ["assets", "العهد والأصول"],
      ["offboarding", "إنهاء الخدمة"], ["compliance", "درع الامتثال"], ["kpis", "مؤشرات الأداء"]
    ];

    return {
      title: "لوحة التقارير", crumb: "أرقام الشهر " + k.month,
      html: '<div class="page-head"><div>' +
        '<p class="small muted">كل رقم هنا محسوب من نفس بيانات الشاشة اللي بتخصه، مش رقم متحفوظ. التصدير تحت بيطلّع نفس الجدول Excel أو PDF.</p></div></div>' +
        '<p class="approval-count">' + D.pl(k.emps, "موظف") + " على رأس العمل</p>" +
        '<div class="grid desk-only" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px">' +
          tile("على رأس العمل", String(k.emps), "موظف نشط") +
          tile("نسبة الحضور", k.attRate === null ? "—" : k.attRate + "%", "الشهر الحالي") +
          tile("رصيد إجازات", String(k.liabDays) + " يوم", "مستحق للموظفين") +
          tile("صافي الرواتب", k.payLines ? money(k.net) : "—", "مسير الشهر") +
          tile("طلبات مفتوحة", String(k.openReq), "مستنية إجراء") +
          tile("عهد مُسلّمة", String(k.held), "بقيمة " + money(k.heldValue) + " جنيه") +
        "</div>" +
        '<div class="card desk-only">' + table + "</div>" +
        cards +
        '<h3 style="margin:18px 0 8px">الشاشات المرتبطة</h3>' +
        '<div class="file-actions" style="flex-wrap:wrap">' +
          links.map(function (l) {
            return '<button class="btn small" data-act="rep-go" data-id="' + l[0] + '">' + esc(l[1]) + "</button>";
          }).join("") +
        "</div>"
    };
  };

  window.DashActions["rep-go"] = function (id) { D.setView(id); };

  if (D.addNav) D.addNav("reports", [["reports_hub", "لوحة التقارير"]]);
})();
