/* ============================================================
   مسار — مركز التنبيهات
   تنبيهات محسوبة من البيانات الموجودة، وكل تنبيه بيروح لسجله:
   عقود بتنتهي، فترة تجربة، مستندات منتهية، أرصدة إجازات سالبة أو
   قربت تخلص، وطلبات عدّت مدة الخدمة (SLA). مفيش بيانات = مفيش تنبيه.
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
  function today() { return D.todayISO ? D.todayISO() : new Date().toISOString().slice(0, 10); }
  function addDays(iso, n) {
    var d = new Date(iso + "T00:00:00");
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function daysBetween(a, b) {
    return Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 86400000);
  }
  function active() { return arr("employees").filter(function (e) { return String(e.status) !== "ended"; }); }

  var SLA_DAYS = 3;          /* الطلب المفتوح أقدم من كده = عدّى المدة */
  var CONTRACT_DAYS = 60;    /* عقد بينتهي خلال 60 يوم */
  var DOC_DAYS = 60;         /* مستند بينتهي خلال 60 يوم */
  var BAL_DAYS = 5;          /* رصيد إجازات باقي منه 5 أيام أو أقل */

  function build() {
    var t = today(), out = [];
    var emps = active();

    emps.forEach(function (e) {
      var end = String(e.contractEnd || "").slice(0, 10);
      if (end) {
        var d = daysBetween(t, end);
        if (d < 0) out.push({ kind: "contract", sev: "bad", emp: e, text: "عقد " + (e.name || "") + " منتهي من " + D.pl(Math.abs(d), "يوم"), go: ["employee", e.id] });
        else if (d <= CONTRACT_DAYS) out.push({ kind: "contract", sev: "warn", emp: e, text: "عقد " + (e.name || "") + " بينتهي خلال " + D.pl(d, "يوم"), go: ["employee", e.id] });
      }
      /* فترة التجربة: بتتحسب من تاريخ التعيين + probationMonths (افتراضي 3) */
      var hire = String(e.hireDate || "").slice(0, 10);
      if (hire && e.probationMonths !== undefined && e.probationMonths !== "" && num(e.probationMonths) > 0) {
        var pm = new Date(hire + "T00:00:00");
        pm.setMonth(pm.getMonth() + num(e.probationMonths));
        var piso = pm.toISOString().slice(0, 10);
        var pd = daysBetween(t, piso);
        if (pd >= 0 && pd <= 30) out.push({ kind: "probation", sev: "warn", emp: e, text: "فترة تجربة " + (e.name || "") + " بتنتهي خلال " + D.pl(pd, "يوم"), go: ["employee", e.id] });
      }
    });

    arr("documents").forEach(function (doc) {
      var exp = String(doc.expiresAt || "").slice(0, 10);
      if (!exp) return;
      var d = daysBetween(t, exp);
      var emp = active().filter(function (e) { return String(e.id) === String(doc.employeeId); })[0];
      if (d < 0) out.push({ kind: "doc", sev: "bad", text: "مستند منتهي: " + (doc.title || "") + (emp ? " — " + emp.name : ""), go: ["documents"] });
      else if (d <= DOC_DAYS) out.push({ kind: "doc", sev: "warn", text: "مستند بينتهي خلال " + D.pl(d, "يوم") + ": " + (doc.title || "") + (emp ? " — " + emp.name : ""), go: ["documents"] });
    });

    arr("leaveBalances").forEach(function (b) {
      /* رصيد من حركات من غير استحقاق مرحّل مش رقم حقيقي — مش بنطلع عليه تنبيه */
      if (b.unseeded) return;
      var left = num(b.remaining === undefined ? (num(b.entitled || b.total) - num(b.used)) : b.remaining);
      var emp = active().filter(function (e) { return String(e.id) === String(b.employeeId); })[0];
      if (!emp) return;
      if (left < 0) out.push({ kind: "balance", sev: "bad", text: "رصيد إجازات سالب لـ " + emp.name + " (" + D.pl(Math.abs(left), "يوم") + ")", go: ["leave_balances"] });
      else if (left > 0 && left <= BAL_DAYS) out.push({ kind: "balance", sev: "warn", text: "رصيد إجازات " + emp.name + " باقي منه " + D.pl(left, "يوم"), go: ["leave_balances"] });
    });

    arr("requests").forEach(function (r) {
      if (r.status !== "open" && r.status !== "in_progress") return;
      var made = String(r.createdAt || "").slice(0, 10);
      if (!made) return;
      var age = daysBetween(made, t);
      if (age > SLA_DAYS) out.push({ kind: "request", sev: age > SLA_DAYS * 2 ? "bad" : "warn", text: "طلب من " + D.pl(age, "يوم") + " من غير إجراء: " + (r.subject || ""), go: ["requests"] });
    });

    arr("leaves").forEach(function (l) {
      if (String(l.status) !== "pending") return;
      var made = String(l.createdAt || "").slice(0, 10);
      if (!made) return;
      var age = daysBetween(made, t);
      if (age > SLA_DAYS) {
        var emp = active().filter(function (e) { return String(e.id) === String(l.employeeId); })[0];
        out.push({ kind: "leave", sev: "warn", text: "طلب إجازة معلّق " + D.pl(age, "يوم") + (emp ? ": " + emp.name : ""), go: ["approvals"] });
      }
    });

    var order = { bad: 0, warn: 1 };
    return out.sort(function (a, b) { return (order[a.sev] || 2) - (order[b.sev] || 2); });
  }

  var LABEL = { contract: "عقود", probation: "فترة تجربة", doc: "مستندات", balance: "أرصدة إجازات", request: "طلبات", leave: "إجازات معلّقة" };
  /* الاسم المفرد لكل نوع — العدّ بيتصاغ من الجدول مش بجمع يدوي */
  var NOUN = { contract: "عقد", probation: "فترة تجربة", doc: "مستند", balance: "رصيد", request: "طلب", leave: "طلب إجازة" };

  /* القواعد اللي مش قادرة تشتغل لازم تتقال: تنبيه بيقرا خانة محدش بيكتبها بيفضل صفر ويبان سليم */
  function blindSpots() {
    var out = [];
    var emps = active();
    if (emps.length && !emps.some(function (e) { return num(e.probationMonths) > 0; })) {
      out.push("تنبيه فترة التجربة مش بيتحسب — خانة «فترة التجربة (شهور)» فاضية لكل الموظفين.");
    }
    return out;
  }

  VIEWS.alert_center = function () {
    var list = build();
    var blind = blindSpots();
    var bad = list.filter(function (a) { return a.sev === "bad"; });
    var groups = {};
    list.forEach(function (a) { groups[a.kind] = (groups[a.kind] || 0) + 1; });
    var summary = Object.keys(groups).map(function (k) { return LABEL[k] + ": " + D.pl(groups[k], NOUN[k] || "تنبيه"); });

    /* الديسكتوب بيشوف جدول، الموبايل بيشوف كروت — قبل كده كان فيه كروت بس،
       فالعدّادات بتعدّ والسطور مش بتظهر على الشاشة الكبيرة. */
    var rows = list.map(function (a) {
      return "<tr><td>" + esc(a.text) + "</td><td>" + esc(LABEL[a.kind] || "") + "</td>" +
        '<td><span class="badge ' + (a.sev === "bad" ? "bad" : "warn") + '">' + (a.sev === "bad" ? "مستعجل" : "متابعة") + "</span></td>" +
        '<td class="nowrap"><button class="btn small" data-act="alert-go" data-id="' + esc(a.go[0]) + '"' +
          (a.go[1] ? ' data-emp="' + esc(a.go[1]) + '"' : "") + ">افتح السجل</button></td></tr>";
    }).join("");

    var cards = list.map(function (a) {
      return '<div class="mobile-card"><div class="mc-top"><div class="mc-name truncate">' + esc(a.text) + '</div><span class="spacer"></span>' +
        '<span class="badge ' + (a.sev === "bad" ? "bad" : "warn") + '">' + (a.sev === "bad" ? "مستعجل" : "متابعة") + "</span></div>" +
        '<div class="cell-sub">' + esc(LABEL[a.kind] || "") + "</div>" +
        '<div class="approval-actions"><button class="btn small" data-act="alert-go" data-id="' + esc(a.go[0]) + '"' +
          (a.go[1] ? ' data-emp="' + esc(a.go[1]) + '"' : "") + ">افتح السجل</button></div></div>";
    }).join("");

    return {
      title: "مركز التنبيهات", crumb: "عقود · مستندات · أرصدة · طلبات",
      html: '<div class="page-head"><div>' +
        '<p class="small muted">كل تنبيه هنا محسوب من بيانات حقيقية: عقد بينتهي خلال ' + D.pl(CONTRACT_DAYS, "يوم") + "، مستند بينتهي خلال " +
        D.pl(DOC_DAYS, "يوم") + "، رصيد إجازات باقي منه " + D.pl(BAL_DAYS, "يوم") + " أو أقل، أو طلب عدّى " + D.pl(SLA_DAYS, "يوم") + " من غير إجراء.</p></div></div>" +
        (list.length
          ? '<p class="approval-count">' + D.pl(list.length, "تنبيه") + (bad.length ? " · " + D.pl(bad.length, "تنبيه") + " مستعجل" : "") + "</p>" +
            '<div class="mobile-cards">' + cards + "</div>" +
            '<div class="card desk-only" style="margin-top:12px"><div class="table-wrap"><table class="data"><thead><tr>' +
              "<th>التنبيه</th><th>النوع</th><th>الأولوية</th><th></th></tr></thead><tbody>" + rows + "</tbody></table></div></div>"
          : '<div class="card"><div class="empty"><strong>مفيش تنبيهات دلوقتي</strong>مفيش عقود أو مستندات قربت تنتهي، ومفيش طلبات عدّت المدة.</div></div>') +
        (summary.length ? '<p class="small muted" style="margin-top:12px">' + esc(summary.join(" · ")) + "</p>" : "") +
        (blind.length ? '<p class="small muted" style="margin-top:8px">' + blind.map(function (t) { return esc(t); }).join(" ") + "</p>" : "")
    };
  };

  A["alert-go"] = function (id, act, ev) {
    var el = ev && ev.target && ev.target.closest ? ev.target.closest("[data-emp]") : null;
    var emp = el ? el.getAttribute("data-emp") : "";
    if (id === "employee" && emp) { S.sel = emp; D.setView("employee"); return; }
    if (emp) S.empFocus = emp;
    D.setView(id);
  };

  if (D.addNav) D.addNav("home", [["alert_center", "مركز التنبيهات"]]);
})();
