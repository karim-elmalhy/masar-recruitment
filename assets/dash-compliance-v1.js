/* ============================================================
   مسار — درع الامتثال: قواعد قانون العمل المصري على بيانات الشيت
   كل قاعدة بترجّع نتايج بأربع درجات: حرجة · تحذير · للمتابعة · سليم
   وكل نتيجة معاها مرجع المادة. مفيش بيانات = حالة فاضية صريحة، مش صفر كاذب.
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
  function setting(key, fallback) {
    var rows = (S.hr && S.hr.settings) || [];
    var hit = rows.filter(function (r) { return String(r.key) === key; })[0];
    var v = hit && hit.value !== undefined && hit.value !== null ? String(hit.value) : "";
    return v === "" ? fallback : v;
  }
  function activeEmps() { return arr("employees").filter(function (e) { return String(e.status || "active") === "active"; }); }
  function ageOf(e) {
    var b = String(e.birthDate || "").slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b)) {
      var nid = String(e.nationalId || "");
      if (/^\d{14}$/.test(nid)) {
        var c = nid.charAt(0), y = parseInt(nid.slice(1, 3), 10), m = nid.slice(3, 5), d = nid.slice(5, 7);
        b = (c === "2" ? 1900 + y : c === "3" ? 2000 + y : 0) + "-" + m + "-" + d;
      }
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b)) return null;
    var bd = new Date(b + "T00:00:00");
    if (isNaN(bd)) return null;
    var now = new Date(), a = now.getFullYear() - bd.getFullYear();
    var md = now.getMonth() - bd.getMonth();
    if (md < 0 || (md === 0 && now.getDate() < bd.getDate())) a--;
    return a;
  }
  function hoursPerWeek(e) {
    var sh = arr("shifts").filter(function (x) { return String(x.id) === String(e.shiftId); })[0];
    if (!sh || !sh.startTime || !sh.endTime) return null;
    function mins(t) { var p = String(t).split(":"); return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0); }
    var span = mins(sh.endTime) - mins(sh.startTime);
    if (span < 0) span += 24 * 60;
    span -= num(sh.breakMinutes) || 0;
    var days = String(sh.workDays || "0,1,2,3,4,6").split(",").filter(function (x) { return String(x).trim() !== ""; }).length || 6;
    return Math.round((span / 60) * days * 10) / 10;
  }

  var SEV = { critical: "حرجة", warn: "تحذير", follow: "للمتابعة", ok: "سليم" };

  /* ---------- القواعد ---------- */
  var RULES = [
    {
      id: "min_wage", name: "أجر أقل من الحد الأدنى", severity: "critical", article: "قانون العمل 12/2003 م.35 + قرار المجلس القومي للأجور",
      run: function () {
        var min = num(setting("payroll.minWage", "6000")) || 6000;
        return activeEmps().map(function (e) {
          var wage = num(e.basicSalary);
          if (!wage) return null;
          return wage < min ? { employee: e.name, detail: "الأساسي " + wage + " ج.م أقل من " + min + " ج.م" } : null;
        }).filter(Boolean);
      }
    },
    {
      id: "weekly_hours", name: "ساعات أسبوعية أكثر من 48 أو مفيش راحة أسبوعية", severity: "warn", article: "قانون العمل م.80 و م.83",
      run: function () {
        return activeEmps().map(function (e) {
          var h = hoursPerWeek(e);
          var noRest = (e.weeklyOff === "" || e.weeklyOff === undefined || e.weeklyOff === null);
          if (h && h > 48) return { employee: e.name, detail: "الساعات الأسبوعية " + h + " ساعة" };
          if (noRest) return { employee: e.name, detail: "مفيش يوم راحة أسبوعي محدد" };
          return null;
        }).filter(Boolean);
      }
    },
    {
      id: "probation", name: "فترة تجربة أطول من 3 شهور", severity: "warn", article: "قانون العمل م.33",
      run: function () {
        return activeEmps().map(function (e) {
          var p = num(e.probationMonths);
          return p > 3 ? { employee: e.name, detail: "فترة التجربة " + p + " شهر" } : null;
        }).filter(Boolean);
      }
    },
    {
      id: "age", name: "تشغيل قاصر أو طفل", severity: "critical", article: "قانون العمل م.98–100 والاتفاقية 138",
      run: function () {
        return activeEmps().map(function (e) {
          var a = ageOf(e);
          if (a === null) return null;
          if (a < 15) return { employee: e.name, detail: "السن " + a + " سنة — تشغيل أطفال", severity: "critical" };
          if (a < 18) return { employee: e.name, detail: "السن " + a + " سنة — قاصر (ساعات وأعمال محظورة)", severity: "warn" };
          return null;
        }).filter(Boolean);
      }
    },
    {
      id: "insurance", name: "تأمين اجتماعي ناقص أو موقوف", severity: "critical", article: "قانون التأمين الاجتماعي 148/2019 م.2 و م.17",
      run: function () {
        return activeEmps().map(function (e) {
          return String(e.insuranceNo || "").trim() ? null : { employee: e.name, detail: "مفيش رقم تأميني مسجل" };
        }).filter(Boolean);
      }
    },
    {
      id: "leave_balance", name: "رصيد إجازات سالب أو سجلات حضور ناقصة", severity: "follow", article: "قانون العمل م.47 و م.71",
      run: function () {
        var out = [];
        arr("leaveBalances").forEach(function (b) {
          var left = (num(b.entitled) || 0) - (num(b.used) || 0);
          if (left < 0) out.push({ employee: b.employeeName || "", detail: "الرصيد " + left + " يوم" });
        });
        var month = new Date().toISOString().slice(0, 7);
        var recs = {};
        arr("attendance").forEach(function (r) {
          if (String(r.date || "").slice(0, 7) !== month) return;
          var id = String(r.employeeId || "");
          recs[id] = (recs[id] || 0) + 1;
        });
        activeEmps().forEach(function (e) {
          if (String(e.hireDate || "") > month + "-31") return;
          var n = recs[String(e.id)] || 0;
          if (n === 0) out.push({ employee: e.name, detail: "مفيش أي سجل حضور الشهر ده" });
        });
        return out;
      }
    }
  ];

  function runRules() {
    var hasData = activeEmps().length > 0;
    return RULES.map(function (r) {
      var hits = [];
      try { hits = r.run() || []; } catch (e) { hits = []; }
      return { rule: r, hits: hits, count: hits.length };
    }).map(function (x) {
      if (!hasData) x.severity = "empty";
      else x.severity = x.count === 0 ? "ok" : (x.hits[0].severity || x.rule.severity);
      return x;
    });
  }

  function sevBadge(sev) {
    var map = { critical: "bad", warn: "warn", follow: "warn", ok: "ok", empty: "" };
    return '<span class="badge ' + (map[sev] || "") + '">' + esc(SEV[sev] || "—") + "</span>";
  }

  VIEWS.compliance = function () {
    var res = runRules();
    var totals = { critical: 0, warn: 0, follow: 0, ok: 0 };
    res.forEach(function (x) { if (x.severity !== "empty") totals[x.severity] = (totals[x.severity] || 0) + x.count; });
    var hasData = activeEmps().length > 0;
    var cards = '<div class="grid kpis">' +
      ["critical", "warn", "follow", "ok"].map(function (k) {
        return '<div class="kpi"><div class="lbl">' + esc(SEV[k]) + "</div><div class=\"val\">" + (hasData ? totals[k] || 0 : "—") + "</div></div>";
      }).join("") + "</div>";
    var rows = [];
    res.forEach(function (x) {
      if (x.severity === "empty") return;
      if (!x.count) { rows.push('<tr><td>' + esc(x.rule.name) + '</td><td>—</td><td>' + esc(x.rule.article) + "</td><td>" + sevBadge("ok") + "</td></tr>"); return; }
      x.hits.forEach(function (h) {
        rows.push("<tr><td>" + esc(x.rule.name) + "</td><td>" + esc(h.employee || "—") + " · " + esc(h.detail || "") +
          "</td><td>" + esc(x.rule.article) + "</td><td>" + sevBadge(h.severity || x.rule.severity) + "</td></tr>");
      });
    });
    var table = hasData
      ? '<div class="table-wrap"><table class="data"><thead><tr><th>القاعدة</th><th>الموظف والتفصيل</th><th>المرجع القانوني</th><th>الدرجة</th></tr></thead><tbody>' + rows.join("") + "</tbody></table></div>"
      : '<p class="small muted">مفيش موظفين على رأس العمل — الفحص محتاج بيانات موظفين الأول.</p>';
    return {
      title: "درع الامتثال", crumb: "قانون العمل المصري", 
      html: '<div class="card"><div class="card-head"><h2>فحص الامتثال</h2><span class="spacer"></span>' +
        '<button class="btn small" data-act="compliance-export">تصدير CSV</button>' +
        '<button class="btn small" data-act="compliance-print">طباعة</button></div>' + cards +
        '<p class="small muted">الفحص بيتم على بيانات الشيت الحالية: ' + activeEmps().length + ' موظف على رأس العمل. الحد الأدنى للأجر من إعدادات الرواتب.</p>' +
        table + "</div>"
    };
  };

  A["compliance-export"] = function () {
    var res = runRules(), lines = [["القاعدة", "الموظف", "التفصيل", "المرجع", "الدرجة"]];
    res.forEach(function (x) {
      if (x.severity === "empty") return;
      if (!x.count) { lines.push([x.rule.name, "", "", x.rule.article, SEV.ok]); return; }
      x.hits.forEach(function (h) { lines.push([x.rule.name, h.employee || "", h.detail || "", x.rule.article, SEV[h.severity || x.rule.severity]]); });
    });
    var csv = lines.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(","); }).join("\r\n");
    var blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "compliance.csv"; a.click();
    D.toast("اتصدّر ملف الامتثال");
  };
  A["compliance-print"] = function () { window.print(); };

  if (D.addNav) D.addNav("reports", [["compliance", "درع الامتثال"]]);
})();
