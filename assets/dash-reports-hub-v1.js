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
  /* الفلوس من D.money بترجع فاضي للصفر — اللوحة لازم تقول «0 ج.م» مش تسيب الوحدة لوحدها */
  function moneyOr0(v) { return money(v) || "0 ج.م"; }
  var VIEWS = D.VIEWS;

  function arr(k) {
    var v = (S.hr || {})[k];
    return Object.prototype.toString.call(v) === "[object Array]" ? v : [];
  }
  function active() { return arr("employees").filter(function (e) { return String(e.status) !== "ended"; }); }
  function monthNow() { return (D.thisMonthISO ? D.thisMonthISO() : new Date().toISOString().slice(0, 7)); }

  function metrics() {
    var emps = active();
    var m = monthNow();

    var att = arr("attendance").filter(function (a) { return String(a.date || "").slice(0, 7) === m; });
    var worked = att.filter(function (a) { return a.status === "present" || a.status === "late" || a.status === "remote"; }).length;
    var attRate = att.length ? Math.round(worked / att.length * 100) : null;

    /* التزام الإجازات = السنوي بس (هو اللي بيتصرف في التسوية).
       المرضية والوضع والحج مش فلوس مستحقة للموظف لو مشي. */
    var balances = arr("leaveBalances");
    var liabDays = balances.filter(function (b) {
      return String(b.typeCode || "") === "annual" || /سنوي/.test(String(b.type || b.leaveType || ""));
    }).reduce(function (a, b) {
      var left = b.remaining !== undefined ? num(b.remaining) : (num(b.entitled) - num(b.used) + num(b.carry));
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

    /* نفس قاعدة شاشة الإنهاء (عهد + سلف + طلبات). قبل كده كانت بتتجاهل السلف،
       فاللوحة قالت 4 جاهزين والشاشة قالت 3 لنفس الموظفين. */
    var readyOff = emps.filter(function (e) {
      if (window.MasarClearance) return window.MasarClearance(e).ready;
      var hasCustody = arr("custody").some(function (c) { return String(c.employeeId) === String(e.id) && String(c.status) === "handed"; });
      var hasReq = arr("requests").some(function (r) {
        return String(r.employeeId) === String(e.id) && (r.status === "open" || r.status === "in_progress");
      });
      var hasLoan = arr("loans").some(function (l) {
        var st = String(l.status || "");
        return String(l.employeeId) === String(e.id) && st !== "closed" && st !== "paid" && st !== "settled" &&
          (num(l.remaining) || num(l.amount) || 0) > 0;
      });
      return !hasCustody && !hasReq && !hasLoan;
    }).length;
    var readyReason = { resignation: 0, termination: 0, contract_end: 0 };
    emps.forEach(function (e) { if (readyReason[String(e.exitReason || "")] !== undefined) readyReason[String(e.exitReason)]++; });

    return {
      month: m, emps: emps.length, readyReason: readyReason, attRate: attRate, attRecords: att.length,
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
      ["الحضور", "نسبة الحضور الشهر ده", k.attRate === null ? "مفيش سجلات" : k.attRate + "%"],
      ["الإجازات", "رصيد الإجازات المستحق", D.pl(k.liabDays, "يوم")],
      ["الرواتب", "صافي مسير الشهر", k.payLines ? moneyOr0(k.net) : "لسه مفيش مسير"],
      ["الطلبات والشكاوى", "طلبات مفتوحة", k.openReq ? D.pl(k.openReq, "طلب") : "مفيش"],
      ["التظلمات", "تظلمات مستنية قرار", k.openGrv ? D.pl(k.openGrv, "تظلم") : "مفيش"],
      ["الجزاءات", "إجمالي الجزاءات المعتمدة", moneyOr0(k.penTotal)],
      ["التدريب", "برامج جارية", k.running ? D.pl(k.running, "برنامج") : "مفيش"],
      ["التدريب", "ترشيحات مسجلة", k.ens ? D.pl(k.ens, "ترشيح") : "مفيش"],
      ["العهد والأصول", "عهد مُسلّمة", k.held ? D.pl(k.held, "عهدة") + " بقيمة " + moneyOr0(k.heldValue) : "مفيش"],
      ["إنهاء الخدمة", "جاهزون للإنهاء", k.readyOff ? D.pl(k.readyOff, "موظف") + " · استقالة " + k.readyReason.resignation + " · فصل " + k.readyReason.termination + " · انتهاء العقد " + k.readyReason.contract_end : "مفيش"]
    ];

    var table = '<div class="table-wrap"><table class="data"><thead><tr><th>الوحدة</th><th>المؤشر</th><th>القيمة</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return "<tr><td>" + esc(r[0]) + "</td><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td></tr>";
      }).join("") + "</tbody></table></div>";

    var cards = '<div class="mobile-cards">' + rows.map(function (r) {
      return '<div class="mobile-card"><div class="mc-top"><div class="mc-name">' + esc(r[1]) + '</div><span class="spacer"></span>' +
        '<span class="mc-value">' + esc(r[2]) + "</span></div></div>";
    }).join("") + "</div>";

    /* خروجات الشهر: الموظف اللي آخر يوم عمله في الشهر ده — مرتبه الجزئي في المسير،
       وتسويته بتتحسب من ملفه. اللوحة بتجمع الاتنين في مكان واحد لآخر الشهر. */
    var exits = arr("employees").filter(function (e) { return String(e.endDate || "").slice(0, 7) === k.month; });
    var exitSection = exits.length
      ? '<h3 style="margin:18px 0 8px">خروجات الشهر وتسوياتها</h3>' +
        '<div class="table-wrap desk-only"><table class="data"><thead><tr><th>الموظف</th><th>آخر يوم عمل</th><th>مرتب الشهر (من المسير)</th><th>التسوية</th></tr></thead><tbody>' +
          exits.map(function (e) {
            var line = arr("payroll").filter(function (x) { return String(x.month) === k.month && String(x.employeeId) === String(e.id); })[0];
            return "<tr><td>" + esc(e.name || "") + '<div class="cell-sub">' + esc(e.code || "") + "</div></td><td>" +
              esc(e.endDate ? D.fmtDate(e.endDate) : "—") + "</td><td>" +
              (line ? esc(moneyOr0(line.net)) + (String(line.partial) === "1" ? ' <span class="badge warn">جزئي ' + esc(num(line.workedDays)) + " يوم</span>" : "") : '<span class="small muted">لسه مفيش سطر في المسير</span>') +
              '</td><td><button class="btn small" data-act="emp-settle" data-id="' + esc(e.id) + '">احسب التسوية</button></td></tr>';
          }).join("") + "</tbody></table></div>" +
        '<div class="mobile-cards">' + exits.map(function (e) {
          return '<div class="mobile-card"><div class="mc-top"><div class="mc-name">' + esc(e.name || "") + '</div><span class="spacer"></span>' +
            '<span class="mc-value">' + esc(e.endDate ? D.fmtDate(e.endDate) : "—") + "</span></div>" +
            '<div class="file-actions"><button class="btn small" data-act="emp-settle" data-id="' + esc(e.id) + '">احسب التسوية</button></div></div>';
        }).join("") + "</div>"
      : "";

    var links = [
      ["employees", "الموظفين"], ["attendance", "الحضور"], ["leave_requests", "الإجازات"],
      ["payroll", "الرواتب"], ["requests", "الطلبات والشكاوى"], ["grievances", "التظلمات"],
      ["penalties", "الجزاءات"], ["training", "التدريب"], ["assets", "العهد والأصول"],
      ["offboarding", "إنهاء الخدمة"], ["compliance", "درع الامتثال"], ["kpis", "مؤشرات الأداء"]
    ];

    return {
      title: "لوحة التقارير", crumb: "أرقام " + (function () {
        var MN = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
        var s = String(k.month || "");
        return s.length >= 7 ? MN[Number(s.slice(5, 7)) - 1] + " " + s.slice(0, 4) : s;
      })(),
      html: '<div class="page-head"><div>' +
        '<p class="small muted">كل رقم في اللوحة بيتحسب من بيانات الشاشة اللي بتخصه وقت الفتح، ومفيش أرقام محفوظة. وزر «تصدير» بيطلع نفس الجدول ملف Excel أو PDF.</p></div></div>' +
        '<p class="approval-count">' + D.pl(k.emps, "موظف") + " على رأس العمل</p>" +
        '<div class="grid desk-only" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px">' +
          tile("على رأس العمل", String(k.emps), "موظف نشط") +
          tile("نسبة الحضور", k.attRate === null ? "—" : k.attRate + "%", "الشهر الحالي") +
          tile("رصيد إجازات", String(k.liabDays) + " يوم", "مستحق للموظفين") +
          tile("صافي الرواتب", k.payLines ? moneyOr0(k.net) : "—", "مسير الشهر") +
          tile("طلبات مفتوحة", String(k.openReq), "مستنية إجراء") +
          tile("عهد مُسلّمة", String(k.held), "بقيمة " + moneyOr0(k.heldValue)) +
        "</div>" +
        '<div class="card desk-only">' + table + "</div>" +
        cards +
        exitSection +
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
