/* ============================================================
   مسار — المرحلة الرابعة: سياسات الإجازات والأرصدة والعطلات
   ومسار الاعتماد متعدد المستويات.
   كل الأرقام القانونية بتتقرا من Settings (اللي بيحررها HR)،
   ومفيش رقم قانوني ثابت هنا في الكود.
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  var S = D.S, esc = D.esc, num = D.num;
  var VIEWS = D.VIEWS, A = window.DashActions;

  var TYPE_LABEL = { annual: "سنوية", sick: "مرضية", unpaid: "بدون راتب", casual: "عارضة", maternity: "وضع", paternity: "أبوة", hajj: "حج", exam: "امتحانات" };

  function hr() { return S.hr || {}; }
  function arr(k) { var v = hr()[k]; return Object.prototype.toString.call(v) === "[object Array]" ? v : []; }
  function allTypes() { return arr("leaveTypes"); }
  function activeTypes() { return allTypes().filter(function (t) { return String(t.active) !== "false"; }); }
  function holidays() { return arr("holidays"); }
  function approvals() { return arr("approvalSteps"); }
  function groups() { return arr("leaveGroups"); }
  /* النوع بينطبق على الموظف لو الجنس مطابق (any = الكل) */
  function typeAppliesTo(t, emp) {
    var g = String((t && t.gender) || "any");
    if (g === "any") return true;
    return String((emp && emp.gender) || "") === g;
  }
  /* الأنواع اللي الموظف بيشوفها: مجموعته + الجنس */
  function typesForEmp(emp) {
    var grp = groups().filter(function (g) { return String(g.code) === String((emp && emp.leaveGroupCode) || ""); })[0];
    var codes = grp ? String(grp.typeCodes || "").split(",").map(function (x) { return String(x).trim(); }).filter(Boolean) : null;
    return activeTypes().filter(function (t) {
      if (codes && codes.length && codes.indexOf(String(t.code)) < 0) return false;
      return typeAppliesTo(t, emp);
    });
  }
  function unassignedCount() {
    return activeEmployees().filter(function (e) { return !String(e.leaveGroupCode || "").trim(); }).length;
  }
  function settings() { return arr("settings"); }
  function setting(key, fb) {
    var r = settings().filter(function (x) { return String(x.key) === key; })[0];
    if (!r || r.value === "" || r.value === undefined || r.value === null) return fb;
    return r.value;
  }
  function typeName(code) {
    var t = allTypes().filter(function (x) { return String(x.code) === String(code); })[0];
    return t ? t.name : (TYPE_LABEL[code] || code);
  }
  function empById(id) { return arr("employees").filter(function (e) { return String(e.id) === String(id); })[0] || null; }
  function activeEmployees() { return arr("employees").filter(function (e) { return String(e.status) !== "ended"; }); }
  function today() { return D.todayISO ? D.todayISO() : new Date().toISOString().slice(0, 10); }
  function balYear() { return String(S.balYear || today().slice(0, 4)); }

  /* أيام العمل: نفس قاعدة الباك-إند (راحة أسبوعية + عطلات رسمية) */
  function isWeekend(dow, ww) {
    if (ww === "mon-fri") return dow === 0 || dow === 6;
    if (ww === "sat-thu") return dow === 5;
    if (ww === "all") return false;
    return dow === 5 || dow === 6;
  }
  function workingDays(from, to) {
    if (!from || !to) return null;
    var f = new Date(String(from).slice(0, 10) + "T00:00:00Z");
    var t = new Date(String(to).slice(0, 10) + "T00:00:00Z");
    if (isNaN(f.getTime()) || isNaN(t.getTime()) || t < f) return null;
    var ww = String(setting("leave.workWeek", "sun-thu"));
    var hm = {};
    holidays().forEach(function (h) { var d = String(h.date || "").slice(0, 10); if (d) hm[d] = h.name; });
    var days = 0, hol = 0, cal = 0;
    for (var d = new Date(f.getTime()); d <= t; d.setUTCDate(d.getUTCDate() + 1)) {
      cal++;
      var iso = d.toISOString().slice(0, 10);
      if (isWeekend(d.getUTCDay(), ww)) continue;
      if (hm[iso]) { hol++; continue; }
      days++;
    }
    return { days: days, calendar: cal, holidays: hol };
  }

  /* رصيد تقديري في المتصفح — الخادم هو اللي بيفرضه فعليًا */
  function localBalance(empId, code, year) {
    var t = allTypes().filter(function (x) { return String(x.code) === String(code); })[0];
    if (!t) return null;
    var entitled = num(t.daysPerYear);
    var e = empById(empId);
    if (code === "annual" && e && e.hireDate) {
      var years = (new Date(year + "-12-31") - new Date(String(e.hireDate).slice(0, 10))) / (365.25 * 86400000);
      var age = e.birthDate ? (new Date(year + "-12-31") - new Date(String(e.birthDate).slice(0, 10))) / (365.25 * 86400000) : 0;
      if (years >= num(setting("leave.annual.longServiceYears", 10)) || age >= 50) {
        entitled = Math.max(entitled, num(setting("leave.annual.daysLongService", 30)));
      }
    }
    var carried = 0, adjusted = 0;
    arr("leaveBalances").forEach(function (b) {
      if (String(b.employeeId) !== String(empId) || String(b.year) !== String(year) || String(b.typeCode) !== String(code)) return;
      carried += num(b.carried); adjusted += num(b.adjusted);
    });
    var used = 0, pending = 0;
    arr("leaves").forEach(function (l) {
      if (String(l.employeeId) !== String(empId) || String(l.type) !== String(code)) return;
      if (String(l.fromDate).slice(0, 4) !== String(year)) return;
      var d = num(l.workDays || l.days);
      if (l.status === "approved") used += d;
      else if (l.status === "pending") pending += d;
    });
    var total = entitled + carried + adjusted;
    return { entitled: entitled, carried: carried, adjusted: adjusted, used: used, pending: pending, remaining: total - used, available: total - used - pending };
  }

  function ensurePolicy() {
    if (S.leavePol || S.leavePolBusy) return;
    S.leavePolBusy = true;
    D.api({ action: "leavePolicy", pin: S.pin, year: balYear() }).then(function (res) {
      S.leavePol = res; S.leavePolBusy = false; D.render();
    }).catch(function (e) {
      S.leavePolBusy = false; S.leavePolError = e.message || "تعذّر تحميل الأرصدة"; D.render();
    });
  }
  function invalidate() { S.leavePol = null; S.leavePolError = null; }
  function refresh() {
    invalidate();
    return D.loadHr().then(function () { D.render(); ensurePolicy(); });
  }

  function chainLabel(steps) {
    return String(steps || "manager|hr").split("|").filter(Boolean).map(function (s) {
      return s === "manager" ? "المدير" : s === "hr" ? "HR" : s;
    }).join(" ← ");
  }
  function guard() {
    if (!S.hrError) return "";
    return '<div class="notice" style="margin-bottom:14px">بيانات الموظفين مش متاحة: <b>' + esc(S.hrError) +
      "</b><br>لازم نسخة الباك-إند الجديدة (Code.hr.gs) تتركب مرة واحدة عشان سياسات الإجازات تشتغل.</div>";
  }

  /* ================== طلبات الإجازة (بمسار الاعتماد) ================== */
  var LEAVE_STATUS = { pending: "معلقة", approved: "معتمدة", rejected: "مرفوضة" };
  function stepOf(l) {
    var chain = String(l.steps || "").split("|").filter(Boolean);
    if (!chain.length) chain = ["manager", "hr"];
    var i = 0;
    if (l.stepIndex !== undefined && l.stepIndex !== "" && l.stepIndex !== null) i = num(l.stepIndex);
    else {
      while (i < chain.length) {
        var done = chain[i] === "manager" ? l.managerStatus === "approved" : l.hrStatus === "approved";
        if (!done) break;
        i++;
      }
    }
    return { chain: chain, index: i, current: chain[i] || "" };
  }
  function stepBadge(l) {
    if (l.status === "approved") return '<span class="badge ok">خلصت</span>';
    if (l.status === "rejected") return '<span class="badge bad">مرفوضة</span>';
    var s = stepOf(l);
    return '<span class="badge warn">مستنية ' + esc(s.current === "manager" ? "المدير" : s.current === "hr" ? "HR" : s.current) +
      " (" + (s.index + 1) + "/" + s.chain.length + ")</span>";
  }
  function historyLine(l) {
    var h = l.history;
    if (typeof h === "string") { try { h = JSON.parse(h); } catch (e) { h = []; } }
    if (!Array.isArray(h) || !h.length) return "";
    return h.map(function (x) {
      var who = x.level === "request" ? "الطلب" : (x.level === "manager" ? "المدير" : x.level === "hr" ? "HR" : x.level);
      return who + ": " + (x.status === "approved" ? "موافقة" : x.status === "rejected" ? "رفض" : "معلق") +
        (x.by ? " (" + x.by + ")" : "");
    }).join(" · ");
  }

  VIEWS.leave_requests = function () {
    var rows = arr("leaves").slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    var pending = rows.filter(function (l) { return l.status === "pending"; });
    var body = rows.length ? '<div class="table-wrap"><table class="data"><thead><tr>' +
      "<th>الموظف</th><th>النوع</th><th>من</th><th>إلى</th><th>أيام عمل</th><th>الرصيد وقتها</th><th>الحالة</th><th>الدور</th><th>المسار</th><th></th></tr></thead><tbody>" +
      rows.map(function (l) {
        var e = empById(l.employeeId);
        var b = localBalance(l.employeeId, l.type, String(l.fromDate).slice(0, 4));
        return "<tr>" +
          '<td><div style="font-weight:700">' + esc(e ? e.name : "—") + "</div>" +
            '<div class="cell-sub">' + esc(historyLine(l)) + "</div></td>" +
          "<td>" + esc(typeName(l.type)) + "</td>" +
          "<td>" + esc(D.fmtDate(l.fromDate)) + "</td>" +
          "<td>" + esc(D.fmtDate(l.toDate)) + "</td>" +
          "<td>" + (num(l.workDays || l.days)) + "</td>" +
          "<td>" + (b ? (b.available + " / " + b.entitled) : "—") + "</td>" +
          '<td><span class="badge ' + (l.status === "approved" ? "ok" : l.status === "rejected" ? "bad" : "warn") + '">' +
            esc(LEAVE_STATUS[l.status] || l.status) + "</span></td>" +
          "<td>" + stepBadge(l) + "</td>" +
          '<td class="nowrap">' + esc(chainLabel(l.steps)) + "</td>" +
          "<td>" + actionsFor(l) + "</td></tr>";
      }).join("") + "</tbody></table></div>"
      : '<div class="empty"><strong>مفيش طلبات إجازة</strong>سجّل طلب من زرار «طلب جديد».</div>';

    var cards = '<div class="mobile-cards">' + rows.map(function (l) {
      var e = empById(l.employeeId);
      var b = localBalance(l.employeeId, l.type, String(l.fromDate).slice(0, 4));
      return '<div class="mobile-card">' +
        '<div class="mc-top"><span class="mc-name">' + esc(e ? e.name : "—") + "</span>" +
          '<span class="badge ' + (l.status === "approved" ? "ok" : l.status === "rejected" ? "bad" : "warn") + '">' +
          esc(LEAVE_STATUS[l.status] || l.status) + "</span></div>" +
        '<div class="mc-meta"><span>' + esc(typeName(l.type)) + "</span><span>" + esc(D.fmtDate(l.fromDate)) + " → " + esc(D.fmtDate(l.toDate)) +
          "</span><span>" + D.pl(num(l.workDays || l.days), "يوم") + " عمل</span>" + (b ? "<span>رصيد: " + b.available + "</span>" : "") + "</div>" +
        '<div class="mc-meta"><span>' + stepBadge(l) + "</span><span>" + esc(chainLabel(l.steps)) + "</span></div>" +
        (l.status === "pending" ? '<div class="file-actions">' + actionsFor(l) + "</div>" : "") +
        "</div>";
    }).join("") + "</div>";

    return {
      title: "طلبات الإجازة",
      crumb: "مسار اعتماد متعدد المستويات + رصيد",
      html: guard() +
        '<div class="result-line" style="justify-content:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:12px">' +
          '<span class="badge">إجمالي: ' + rows.length + "</span>" +
          '<span class="badge warn">معلقة: ' + pending.length + "</span>" +
          '<span class="badge ok">معتمدة: ' + rows.filter(function (l) { return l.status === "approved"; }).length + "</span>" +
          '<span class="badge bad">مرفوضة: ' + rows.filter(function (l) { return l.status === "rejected"; }).length + "</span>" +
        "</div>" +
        '<div class="card"><div class="card-head"><h2>كل الطلبات</h2><span class="spacer"></span>' +
          '<button class="btn small primary" data-act="new-leave">طلب جديد</button></div>' + body + cards + "</div>"
    };
  };

  function actionsFor(l) {
    if (l.status !== "pending") return "";
    var s = stepOf(l);
    var label = s.current === "manager" ? "موافقة المدير" : "اعتماد HR";
    return '<button class="btn small primary" data-act="leave-decide" data-id="' + esc(l.id) + '" data-decision="approved" data-level="' +
      esc(s.current) + '">' + label + "</button> " +
      '<button class="btn small danger" data-act="leave-decide" data-id="' + esc(l.id) + '" data-decision="rejected" data-level="' +
      esc(s.current) + '">رفض</button>' +
      ' <button class="btn small" data-act="form-for" data-id="leave|' + esc(l.id) + '|' + esc(l.employeeId) + '">نموذج</button>';
  }

  /* ================== الأرصدة ================== */
  VIEWS.leave_balances = function () {
    ensurePolicy();
    var types = activeTypes();
    var emps = activeEmployees();
    var pol = S.leavePol;
    var byKey = {};
    if (pol && Array.isArray(pol.balances)) {
      pol.balances.forEach(function (b) { byKey[b.employeeId + "|" + b.typeCode] = b; });
    }
    var empById2 = {};
    emps.forEach(function (e) { empById2[e.id] = e; });
    function cell(empId, code) {
      var empRow = empById2[empId];
      var typeRow = types.filter(function (t) { return String(t.code) === String(code); })[0];
      if (typeRow && !typeAppliesTo(typeRow, empRow)) return '<span class="muted" title="النوع مش منطبق على الموظف ده">—</span>';
      var grp = groups().filter(function (g) { return String(g.code) === String((empRow && empRow.leaveGroupCode) || ""); })[0];
      if (grp && String(grp.typeCodes || "").split(",").map(function (x) { return String(x).trim(); }).indexOf(String(code)) < 0) {
        return '<span class="muted" title="النوع مش في مجموعة الموظف">—</span>';
      }
      var b = byKey[empId + "|" + code];
      if (!b) {
        var lb = localBalance(empId, code, balYear());
        if (!lb) return '<span class="muted">—</span>';
        b = lb;
      }
      var cls = b.available < 0 ? "bad" : b.available === 0 ? "warn" : "ok";
      return '<button class="btn small" style="min-width:64px" data-act="open-balance" data-id="' + esc(empId) + '" data-type="' + esc(code) + '" title="' +
        esc("مستحق " + b.entitled + " · مرحّل " + b.carried + " · مستخدم " + b.used + " · معلق " + b.pending) + '">' +
        '<span class="badge ' + cls + '">' + b.available + "</span></button>";
    }
    var head = "<tr><th>الموظف</th>" + types.map(function (t) { return "<th>" + esc(t.name) + "</th>"; }).join("") + "<th></th></tr>";
    var rows = emps.map(function (e) {
      return "<tr><td><div style=\"font-weight:700\">" + esc(e.name) + '</div><div class="cell-sub">' + esc(e.code || "") + "</div></td>" +
        types.map(function (t) { return "<td>" + cell(e.id, t.code) + "</td>"; }).join("") +
        '<td><button class="btn small" data-act="open-balance" data-id="' + esc(e.id) + '">تسوية</button></td></tr>';
    }).join("");

    var years = [];
    var y0 = Number(today().slice(0, 4));
    for (var i = -1; i <= 1; i++) years.push(String(y0 + i));

    return {
      title: "أرصدة الإجازات",
      crumb: "الرصيد المتاح لكل موظف — محسوب من الطلبات المعتمدة والمعلقة",
      html: guard() +
        '<div class="card"><div class="card-head"><h2>سنة ' + esc(balYear()) + '</h2><span class="spacer"></span>' +
          '<select class="select" id="balYear" style="max-width:130px" aria-label="سنة الرصيد">' +
            years.map(function (y) { return '<option value="' + y + '"' + (y === balYear() ? " selected" : "") + ">" + y + "</option>"; }).join("") +
          "</select>" +
          '<button class="btn small" data-act="gen-balances">توليد أرصدة السنة</button>' +
          '<button class="btn small" data-act="seed-leave-movements">ترحيل الأرصدة إلى حركات</button>' +
          '<button class="btn small" data-act="run-monthly-accrual">استحقاق الشهر</button>' +
          '<button class="btn small" data-act="new-leave">طلب إجازة</button></div>' +
        '<p class="small muted">الرقم في كل خانة = المتاح (المستحق + المرحّل + التسويات − المستخدم − المعلّق). اضغط الخانة تشوف التفصيل وتسوّي الرصيد.</p>' +
        (emps.length && types.length ? '<div class="table-wrap desk-only"><table class="data bal-table"><thead>' + head + "</thead><tbody>" + rows + "</tbody></table></div>" : "") +
        (emps.length && types.length ? '<div class="mobile-cards">' + emps.map(function (e) {
          return '<div class="mobile-card">' +
            '<div class="mc-top"><span class="mc-name">' + esc(e.name) + "</span>" +
              '<span class="cell-sub">' + esc(e.code || "") + "</span></div>" +
            (function () {
              var mine = typesForEmp(e);
              var annual = mine.filter(function (t) { return String(t.code) === "annual"; })[0];
              var annualBal = annual ? (byKey[e.id + "|" + annual.code] || localBalance(e.id, annual.code, balYear())) : null;
              var total = 0, counted = 0;
              mine.forEach(function (t) {
                var b = byKey[e.id + "|" + t.code] || localBalance(e.id, t.code, balYear());
                if (b) { total += Number(b.available) || 0; counted++; }
              });
              /* رقم واحد في مكان واحد: الشارة هي رصيد السنوي، والسنوي بيتشال من الشرائح */
              var head = annualBal
                ? '<button class="btn small" data-act="open-balance" data-id="' + esc(e.id) + '" data-type="annual" title="رصيد الإجازة السنوية">' +
                  'الإجازة السنوية <span class="badge ' + (annualBal.available < 0 ? "bad" : annualBal.available === 0 ? "" : "ok") + '">' + num(annualBal.available) + "</span></button>"
                : (counted ? '<span class="badge">' + num(total) + " يوم إجمالي</span>" : '<span class="badge">—</span>');
              return '<div class="mc-meta">' + head +
                mine.filter(function (t) { return String(t.code) !== "annual"; }).map(function (t) {
                  var b = byKey[e.id + "|" + t.code] || localBalance(e.id, t.code, balYear());
                  var val = b ? Number(b.available) : null;
                  /* الصفر مش إنذار: لون محايد، والأحمر للنقص بس */
                  var cls = val === null ? "" : val < 0 ? "bad" : val === 0 ? "" : "ok";
                  return '<button class="btn small" data-act="open-balance" data-id="' + esc(e.id) + '" data-type="' + esc(t.code) + '">' +
                    esc(t.name) + ' <span class="badge ' + cls + '">' + (b ? b.available : "—") + "</span></button>";
                }).join("") + "</div>" +
                '<div class="mc-actions">' +
                  '<button class="btn small" data-act="open-balance" data-id="' + esc(e.id) + '">كشف الرصيد</button>' +
                  '<button class="btn small primary" data-act="open-balance" data-id="' + esc(e.id) + '" data-focus="mvDays">تسوية</button>' +
                "</div>";
            })() + "</div>";
        }).join("") + "</div>"
          : '<div class="empty"><strong>مفيش بيانات كفاية</strong>لازم موظفين وأنواع إجازات.</div>') +
        (S.leavePolError ? '<div class="error-box" style="margin-top:12px">' + esc(S.leavePolError) + "</div>" : "") +
        "</div>",
      after: function () {
        var sel = document.getElementById("balYear");
        if (sel) sel.addEventListener("change", function () {
          S.balYear = sel.value; invalidate(); D.render(); ensurePolicy();
        });
      }
    };
  };

  /* ===== كشف الرصيد: كل حركة والرصيد بعدها ===== */
  /* يوم/شهر/سنة زي باقي الشاشات — الإدخال نص والتخزين ISO */
  function dmy(iso) {
    var v = String(iso || "").slice(0, 10).split("-");
    return v.length === 3 ? v[2] + "/" + v[1] + "/" + v[0] : "";
  }
  function isoFromDmy(txt) {
    var m = String(txt || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!m) return "";
    var d = Number(m[1]), mo = Number(m[2]), y = m[3];
    if (d < 1 || d > 31 || mo < 1 || mo > 12) return "";
    return y + "-" + (mo < 10 ? "0" : "") + mo + "-" + (d < 10 ? "0" : "") + d;
  }

  function statementHtml(st) {
    var sum = st.summary || {};
    var chip = function (label, v) {
      return '<span class="chip"><i>' + esc(label) + "</i><b>" + esc(num(v)) + "</b></span>";
    };
    var lines = (st.lines || []).map(function (l) {
      return "<tr><td>" + esc(D.fmtDate(l.date)) + "</td>" +
        "<td>" + esc(l.kindLabel) + "</td>" +
        '<td class="money">' + (l.days > 0 ? "+" : "") + esc(num(l.days)) + "</td>" +
        '<td class="money"><b>' + esc(num(l.balance)) + "</b></td>" +
        '<td class="small muted">' + esc(l.note || "—") + "</td>" +
        '<td class="nowrap">' + (l.kind === "leave" ? '<span class="small muted">من الطلب</span>' :
          '<button class="btn small danger" data-act="del-leave-movement" data-id="' + esc(l.id) + '">حذف</button>') + "</td></tr>";
    }).join("");
    var companyName = (function () {
      var r = settings().filter(function (x) { return String(x.key) === "company.name"; })[0];
      return r && r.value ? r.value : "مسار";
    })();
    return '<div class="print-only print-head"><h3>كشف رصيد إجازات</h3>' +
        "<div>" + esc(companyName) + " — " + esc(st.employeeName || "") + " — سنة " + esc(st.year || "") + " — " + esc(st.typeName || "") + "</div>" +
        '<div class="small">طُبع في ' + esc(D.fmtDate(today())) + "</div></div>" +
      '<div class="sal-summary" style="border-top:0;padding-top:0;margin-top:0">' +
        chip("افتتاحي", sum.opening) + chip("استحقاق", sum.accrual) + chip("مرحّل", sum.carryover) +
        chip("تسويات", sum.settlement) + chip("مستخدم", -(sum.leave || 0)) +
        '<span class="chip" style="background:#eaf5ee"><i>المتاح</i><b>' + esc(num(st.available)) + "</b></span>" +
      "</div>" +
      ((st.lines || []).length
        ? '<div class="table-wrap" style="margin-top:10px"><table class="data"><thead><tr><th>التاريخ</th><th>الحركة</th><th class="money">أيام</th><th class="money">الرصيد بعدها</th><th>ملاحظة</th><th></th></tr></thead><tbody>' +
          lines + "</tbody></table></div>"
        : '<div class="empty"><strong>مفيش حركات للسنة دي</strong>أضف رصيد افتتاحي أو تسوية، أو رحّل الأرصدة القديمة من زر «ترحيل الأرصدة إلى حركات».</div>');
  }

  function loadStatement(empId, typeCode) {
    var box = document.getElementById("balStatement");
    if (!box) return;
    box.innerHTML = '<p class="small muted">جاري التحميل…</p>';
    D.api({ action: "balanceStatement", pin: S.pin, employeeId: empId, year: balYear(), typeCode: typeCode })
      .then(function (st) { box.innerHTML = statementHtml(st); })
      .catch(function (e) { box.innerHTML = '<p class="small" style="color:#b42318">' + esc(e.message || "تعذّر تحميل الكشف") + "</p>"; });
  }

  A["open-balance"] = function (id, el) {
    var code = (el && el.getAttribute("data-type")) || (activeTypes()[0] || {}).code;
    var e = empById(id);
    /* الأنواع اللي بتنطبق على الموظف بس (المجموعة + الجنس) */
    var mineTypes = e ? typesForEmp(e) : activeTypes();
    if (!mineTypes.filter(function (t) { return String(t.code) === String(code); }).length) code = (mineTypes[0] || {}).code || "";
    var typeOpts = mineTypes.map(function (t) {
      return '<option value="' + esc(t.code) + '"' + (t.code === code ? " selected" : "") + ">" + esc(t.name) + "</option>";
    }).join("");
    D.modal("<h2>كشف رصيد " + esc(e ? e.name : "") + " — " + esc(balYear()) + "</h2>" +
      '<div class="grid two">' +
        '<div class="field"><label for="balType">النوع</label><select class="select" id="balType">' + typeOpts + "</select></div>" +
        '<div class="field"><label for="mvKind">حركة جديدة</label><select class="select" id="mvKind">' +
          ["settlement", "opening", "accrual", "carryover"].map(function (k) {
            return '<option value="' + k + '">' + esc({ settlement: "تسوية (± أيام)", opening: "رصيد افتتاحي", accrual: "استحقاق", carryover: "مرحّل من سنة سابقة" }[k]) + "</option>";
          }).join("") + "</select></div>" +
      "</div>" +
      '<div class="grid two" style="margin-top:8px">' +
        '<div class="field"><label for="mvDays">الأيام (سالب للنقص)</label><input class="input ltr" id="mvDays" type="number" step="0.5" placeholder="3"></div>' +
        '<div class="field"><label for="mvDate">تاريخ السريان (يوم/شهر/سنة)</label>' +
          '<input class="input ltr" id="mvDate" inputmode="numeric" placeholder="' + esc(dmy(today())) + '" value="' + esc(dmy(today())) + '">' +
          '<div class="cell-sub" id="mvDateAr">' + esc(D.fmtDate(today())) + "</div></div>" +
      "</div>" +
      '<div class="field" style="margin-top:8px"><label for="mvNote">السبب / ملاحظة</label><input class="input" id="mvNote" placeholder="تسوية يدوية معتمدة من HR"></div>' +
      '<div style="margin-top:10px"><button class="btn small primary" data-act="add-leave-movement" data-id="' + esc(id) + '">إضافة الحركة</button></div>' +
      '<div class="card" style="margin-top:12px;padding:10px">' +
        '<div class="grid two">' +
          '<div class="field"><label for="balAdjust">تعديل يدوي على الرصيد (± أيام)</label><input class="input ltr" id="balAdjust" type="number" step="0.5" placeholder="-2"></div>' +
          '<div class="field"><label for="balNote">سبب التعديل (إلزامي)</label><input class="input" id="balNote" placeholder="مثال: تسوية اتفاقية معتمدة"></div>' +
        "</div>" +
        '<div style="margin-top:8px"><button class="btn small" data-act="save-balance" data-id="' + esc(id) + '">حفظ التعديل اليدوي</button></div>' +
      "</div>" +
      '<div id="balStatement" style="margin-top:14px"></div>' +
      '<div class="modal-foot"><button class="btn" data-act="print-statement">طباعة الكشف</button>' +
      '<button class="btn" data-act="close-modal">إغلاق</button></div>');
    var sel = document.getElementById("balType");
    if (sel) sel.addEventListener("change", function () { loadStatement(id, sel.value); });
    loadStatement(id, code);
    var focusId = el && el.getAttribute ? el.getAttribute("data-focus") : "";
    if (focusId) {
      var f = document.getElementById(focusId);
      if (f) f.focus();
    }
  };

  A["add-leave-movement"] = function (empId) {
    function v(k) { var x = document.getElementById(k); return x ? String(x.value || "").trim() : ""; }
    var typeCode = (document.getElementById("balType") || {}).value || "";
    var days = v("mvDays");
    if (!days || Number(days) === 0) { D.toast("اكتب عدد أيام غير صفر", true); return; }
    var iso = isoFromDmy(v("mvDate"));
    if (!iso) { D.toast("التاريخ بالصيغة يوم/شهر/سنة — مثال " + dmy(today()), true); return; }
    D.api({ action: "saveLeaveMovement", pin: S.pin, movement: {
      employeeId: empId, year: balYear(), typeCode: typeCode, kind: v("mvKind"),
      days: days, effectiveDate: iso, note: v("mvNote")
    } }).then(function () {
      D.toast("اتسجلت الحركة");
      document.getElementById("mvDays").value = "";
      document.getElementById("mvNote").value = "";
      loadStatement(empId, typeCode);
      refresh();
    }).catch(function (err) { D.toast(err.message || "تعذّر الحفظ", true); });
  };

  A["del-leave-movement"] = function (id) {
    if (!window.confirm("تحذف الحركة؟ الرصيد هيتغير.")) return;
    var typeCode = (document.getElementById("balType") || {}).value || "";
    var empId = (document.querySelector('[data-act="add-leave-movement"]') || {}).getAttribute
      ? document.querySelector('[data-act="add-leave-movement"]').getAttribute("data-id") : "";
    D.api({ action: "deleteLeaveMovement", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذفت الحركة");
      loadStatement(empId, typeCode);
      refresh();
    }).catch(function (err) { D.toast(err.message || "تعذّر الحذف", true); });
  };

  A["print-statement"] = function () {
    document.body.classList.add("printing-doc");
    var done = function () { document.body.classList.remove("printing-doc"); };
    window.addEventListener("afterprint", done, { once: true });
    window.print();
    setTimeout(done, 1500);
  };

  /* توزيع موظفين على مجموعة */
  A["assign-leave-group"] = function () {
    var list = activeEmployees();
    var groupOpts = groups().filter(function (g) { return String(g.active) !== "false"; }).map(function (g) {
      return '<option value="' + esc(g.code) + '">' + esc(g.name) + "</option>";
    }).join("");
    var rows = list.map(function (e) {
      return '<label class="check" style="display:flex;justify-content:space-between;gap:8px;padding:6px 0">' +
        '<span><input type="checkbox" class="algEmp" value="' + esc(e.id) + '"' + (String(e.leaveGroupCode || "") ? "" : " checked") + "> " +
        esc(e.name) + ' <span class="cell-sub">' + esc(e.code || "") + "</span></span>" +
        '<span class="cell-sub">' + esc((groups().filter(function (g) { return String(g.code) === String(e.leaveGroupCode || ""); })[0] || {}).name || "بدون مجموعة") + "</span></label>";
    }).join("");
    D.modal("<h2>توزيع موظفين على مجموعة إجازات</h2>" +
      '<p class="small muted">المحدد افتراضيًا هم الموظفين اللي مش على أي مجموعة (' + unassignedCount() + " موظف).</p>" +
      '<div class="field"><label for="algGroup">المجموعة</label><select class="select" id="algGroup">' + groupOpts + "</select></div>" +
      '<div style="max-height:320px;overflow:auto;margin-top:10px;border:1px solid var(--line);border-radius:10px;padding:8px">' + rows + "</div>" +
      '<div class="modal-foot"><button class="btn primary" data-act="save-assign-leave-group">توزيع</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["save-assign-leave-group"] = function () {
    var ids = [];
    Array.prototype.forEach.call(document.querySelectorAll(".algEmp:checked"), function (c) { ids.push(c.value); });
    var groupCode = (document.getElementById("algGroup") || {}).value || "";
    if (!ids.length) { D.toast("اختار موظف واحد على الأقل", true); return; }
    D.api({ action: "assignLeaveGroup", pin: S.pin, employeeIds: ids, groupCode: groupCode }).then(function (r) {
      D.closeModal();
      D.toast("اتوزع " + (r.moved || ids.length) + " موظف");
      refresh();
    }).catch(function (e) { D.toast(e.message || "تعذّر التوزيع", true); });
  };

  A["run-monthly-accrual"] = function () {
    var month = today().slice(0, 7);
    D.api({ action: "runMonthlyAccrual", pin: S.pin, month: month }).then(function (r) {
      D.toast("اتعمل " + (r.created || 0) + " استحقاق لشهر " + month);
      refresh();
    }).catch(function (e) { D.toast(e.message || "تعذّر الاستحقاق", true); });
  };

  A["seed-leave-movements"] = function () {
    if (!window.confirm("يحوّل الأرصدة والطلبات المعتمدة لحركات؟ بيشتغل مرة واحدة لكل موظف/نوع.")) return;
    D.api({ action: "seedLeaveMovements", pin: S.pin, year: balYear() }).then(function (r) {
      D.toast("اتعمل " + (r.created || 0) + " حركة");
      refresh();
    }).catch(function (e) { D.toast(e.message || "تعذّر الترحيل", true); });
  };

  A["save-balance"] = function (id) {
    function v(k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; }
    D.api({
      action: "adjustBalance", pin: S.pin,
      balance: { employeeId: id, year: balYear(), typeCode: v("balType"), adjusted: v("balAdjust"), reason: v("balNote") }
    }).then(function (r) {
      if (r && r.warning) D.toast("اتحفظ التعديل — تنبيه: " + r.warning, true);
      else D.toast("اتحفظ التعديل اليدوي");
      loadStatement(id, v("balType") || (activeTypes()[0] || {}).code);
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["gen-balances"] = function () {
    D.api({ action: "generateBalances", pin: S.pin, year: balYear() }).then(function (res) {
      D.toast("اتولدت " + (res.created || 0) + " خانة رصيد لسنة " + balYear() + " (موجود قبل كده: " + (res.skipped || 0) + ")");
      refresh();
    }).catch(function (e) { D.toast(e.message || "تعذّر التوليد", true); });
  };

  /* ================== سياسة الإجازات + المسار + الأرقام ================== */
  VIEWS.leave_policy = function () {
    var types = allTypes();
    var rules = approvals();
    var stat = settings().filter(function (s) { return String(s.key).indexOf("leave.") === 0; });

    var typeRows = types.map(function (t) {
      return "<tr>" +
        /* الكود الداخلي مش بيتعرض — بيبان كتلميح للـHR لو احتاجه في الدعم */
        '<td><div style="font-weight:700" title="' + esc(t.code) + '">' + esc(t.name) + "</div></td>" +
        "<td>" + (String(t.paid) === "true" ? '<span class="badge ok">مدفوعة</span>' : '<span class="badge">بدون راتب</span>') + "</td>" +
        "<td>" + num(t.daysPerYear) + "</td>" +
        "<td>" + esc(t.accrual === "monthly" ? "شهري" : t.accrual === "none" ? "يدوي" : "سنوي") + "</td>" +
        "<td>" + (num(t.carryoverMax) ? num(t.carryoverMax) + (num(t.carryoverExpiryMonths) ? " · " + num(t.carryoverExpiryMonths) + " شهر" : "") : "—") + "</td>" +
        "<td>" + (num(t.maxTimes) ? num(t.maxTimes) + " مرات" : String(t.oncePerService) === "true" ? "مرة واحدة" : "—") + "</td>" +
        "<td>" + (String(t.requiresDoc) === "true" ? "مطلوب" : "—") + "</td>" +
        "<td>" + (String(t.deductFrom) === "annual" ? '<span class="badge warn">من السنوي</span>' : "—") + "</td>" +
        "<td>" + (num(t.postDeliveryMinDays) ? num(t.postDeliveryMinDays) + " يوم بعد الولادة" : "—") + "</td>" +
        "<td>" + (String(t.active) === "false" ? '<span class="badge">موقوف</span>' : '<span class="badge ok">شغال</span>') + "</td>" +
        '<td><button class="btn small" data-act="edit-leave-type" data-id="' + esc(t.id) + '">تعديل</button> ' +
          '<button class="btn small danger" data-act="del-leave-type" data-id="' + esc(t.id) + '">حذف</button></td></tr>';
    }).join("");

    var ruleRows = rules.map(function (r) {
      return "<tr><td>" + esc(r.key ? typeName(r.key) : "أي نوع") + "</td>" +
        "<td>" + (num(r.minDays) || 0) + " – " + (num(r.maxDays) ? num(r.maxDays) : "∞") + "</td>" +
        "<td>" + esc(chainLabel(r.steps)) + "</td>" +
        "<td>" + (num(r.slaHours) || "—") + " س</td>" +
        "<td>" + (String(r.active) === "false" ? '<span class="badge">موقوف</span>' : '<span class="badge ok">شغال</span>') + "</td>" +
        '<td><button class="btn small" data-act="edit-approval" data-id="' + esc(r.id) + '">تعديل</button></td></tr>';
    }).join("");

    var settingRows = stat.map(function (s) {
      return '<tr><td><div style="font-weight:700" title="' + esc(s.key) + '">' + esc(s.label || s.key) + "</div></td>" +
        '<td style="max-width:130px"><input class="input" data-setting="' + esc(s.key) + '" value="' + esc(s.value) + '"></td>' +
        '<td class="small muted">' + esc(s.note || "") + "</td></tr>";
    }).join("");

    var groupRows = groups().map(function (g) {
      var codes = String(g.typeCodes || "").split(",").filter(Boolean);
      var headcount = arr("employees").filter(function (e) { return String(e.leaveGroupCode) === String(g.code); }).length;
      return "<tr><td><div style=\"font-weight:700\" title='" + esc(g.code) + "'>" + esc(g.name) + "</div></td>" +
        "<td>" + (codes.length ? codes.map(function (c) { return esc(typeName(c)); }).join(" · ") : "—") + "</td>" +
        "<td>" + headcount + "</td>" +
        "<td>" + (String(g.active) === "false" ? '<span class="badge">موقوفة</span>' : '<span class="badge ok">شغالة</span>') + "</td>" +
        '<td class="nowrap"><button class="btn small" data-act="edit-leave-group" data-id="' + esc(g.id) + '">تعديل</button> ' +
        '<button class="btn small danger" data-act="del-leave-group" data-id="' + esc(g.id) + '">حذف</button></td></tr>';
    }).join("");

    var noGroup = unassignedCount();
    var groupsCard = '<div class="card"><div class="card-head"><h2>مجموعات الإجازات</h2><span class="spacer"></span>' +
        (noGroup ? '<span class="badge warn">' + noGroup + ' موظف بدون مجموعة</span>' : '<span class="badge ok">كل الموظفين موزعين</span>') +
        '<button class="btn small" data-act="assign-leave-group">توزيع موظفين</button>' +
        '<button class="btn small primary" data-act="edit-leave-group">مجموعة جديدة</button></div>' +
        '<p class="small muted">كل موظف بيشوف أنواع مجموعته بس. الموظف اللي من غير مجموعة بيشوف كل الأنواع النشطة.</p>' +
        (groups().length
          ? '<div class="table-wrap"><table class="data"><thead><tr><th>المجموعة</th><th>الأنواع</th><th>الموظفين</th><th>الحالة</th><th></th></tr></thead><tbody>' +
            groupRows + "</tbody></table></div>"
          : '<div class="empty"><strong>مفيش مجموعات</strong>كل الموظفين بيشوفوا كل الأنواع. اعمل مجموعة لو عايز تفصل أنواع عن فئة موظفين.</div>') +
        "</div>";

    return {
      title: "سياسة الإجازات",
      crumb: "الأنواع والأرصدة والمسار — كل رقم قابل للتعديل",
      html: guard() +
        '<div class="notice" style="margin-bottom:14px"><b>القواعد مبنية على قانون العمل 14/2025 (نافذ من 1 سبتمبر 2025).</b> ' +
          "السنوية: 15 يومًا أول سنة (بتناسب بعد 6 شهور)، 21 من السنة التانية، 30 من 10 سنين أو سن 50، 45 لأصحاب الإعاقة/القزامة، +7 للأعمال الخطرة. " +
          "كل الأرقام دي تحت في «إعدادات الإجازات» وقابلة للتعديل — لو الشركة بتدي أكتر من الحد القانوني، غيّرها من هنا ومش محتاج كود. " +
          "راجعها مع محاسب الشركة، فالنص ده مش استشارة قانونية.</div>" +
        groupsCard +
        '<div class="card"><div class="card-head"><h2>أنواع الإجازات</h2><span class="spacer"></span>' +
          '<button class="btn small primary" data-act="new-leave-type">نوع جديد</button></div>' +
          (types.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>النوع</th><th>مدفوعة؟</th><th>أيام السنة</th><th>الاستحقاق</th><th>ترحيل</th><th>حد المرات</th><th>مستند</th><th>بيتخصم من</th><th>شرط خاص</th><th>الحالة</th><th></th></tr></thead><tbody>' +
            typeRows + "</tbody></table></div>" : "") +
          (types.length ? '<div class="mobile-cards">' + types.map(function (t) {
            return '<div class="mobile-card">' +
              '<div class="mc-top"><span class="mc-name">' + esc(t.name) + "</span>" +
                (String(t.paid) === "true" ? '<span class="badge ok">مدفوعة</span>' : '<span class="badge">بدون راتب</span>') + "</div>" +
              '<div class="mc-meta"><span>' + D.pl(num(t.daysPerYear), "يوم") + "/سنة</span>" +
                (num(t.carryoverMax) ? "<span>ترحيل " + num(t.carryoverMax) + "</span>" : "") +
                (num(t.maxTimes) ? "<span>" + num(t.maxTimes) + " مرات</span>" : "") +
                (String(t.requiresDoc) === "true" ? "<span>مستند مطلوب</span>" : "") + "</div>" +
              '<div class="file-actions"><button class="btn small" data-act="edit-leave-type" data-id="' + esc(t.id) + '">تعديل</button>' +
                '<button class="btn small danger" data-act="del-leave-type" data-id="' + esc(t.id) + '">حذف</button></div></div>';
          }).join("") + "</div>" : (window.MasarSetupHint ? window.MasarSetupHint("مفيش أنواع إجازات لسه", 2) : '<p class="small muted">مفيش أنواع — اضغط «نوع جديد».</p>')) +
        "</div>" +
        '<div class="card"><div class="card-head"><h2>مسار الاعتماد</h2><span class="spacer"></span>' +
          '<button class="btn small" data-act="edit-approval">مسار جديد</button></div>' +
        '<p class="small muted">القاعدة بتتطبق حسب نوع الإجازة وعدد أيام العمل. مثال: سنوية لحد 3 أيام → المدير بس؛ أكتر → المدير ثم HR.</p>' +
        (rules.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>النوع</th><th>عدد الأيام</th><th>الخطوات</th><th>SLA</th><th>الحالة</th><th></th></tr></thead><tbody>' +
          ruleRows + "</tbody></table></div>" : "") +
        "</div>" +
        '<div class="card"><div class="card-head"><h2>الأرقام القانونية (Settings)</h2><span class="spacer"></span>' +
          '<button class="btn small primary" data-act="save-settings">حفظ التعديلات</button></div>' +
        '<div class="table-wrap"><table class="data"><thead><tr><th>الإعداد</th><th>القيمة</th><th>ملاحظة</th></tr></thead><tbody>' +
          settingRows + "</tbody></table></div></div>"
    };
  };

  A["new-leave-type"] = function () { leaveTypeModal(null); };
  A["edit-leave-type"] = function (id) {
    leaveTypeModal(allTypes().filter(function (t) { return String(t.id) === String(id); })[0]);
  };
  function leaveTypeModal(t) {
    var x = t || {};
    function f(label, id, type, val) {
      return '<div class="field"><label for="' + id + '">' + label + "</label>" +
        '<input class="input" id="' + id + '" type="' + (type || "text") + '" value="' + esc(val === undefined || val === null ? "" : val) + '"></div>';
    }
    D.modal("<h2>" + (t ? "تعديل نوع إجازة" : "نوع إجازة جديد") + "</h2>" +
      '<div class="grid two">' + f("الاسم *", "ltName", "text", x.name) + f("الكود (إنجليزي) *", "ltCode", "text", x.code) +
        f("أيام في السنة", "ltDays", "number", x.daysPerYear) + f("أقصى ترحيل", "ltCarry", "number", x.carryoverMax) +
        '<div class="field"><label for="ltAccrual">طريقة الاستحقاق</label><select class="select" id="ltAccrual">' +
          [["annual", "سنوي (دفعة واحدة)"], ["monthly", "شهري (1/12 كل شهر)"], ["none", "بدون استحقاق تلقائي"]].map(function (o) {
            return '<option value="' + o[0] + '"' + ((x.accrual || "annual") === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
          }).join("") + "</select></div>" +
        f("صلاحية الترحيل (شهور)", "ltCarryExp", "number", x.carryoverExpiryMonths) +
        f("حد المرات في الخدمة", "ltMax", "number", x.maxTimes) + f("أقل مدة إخطار (يوم)", "ltNotice", "number", x.noticeDays) + "</div>" +
      '<div class="grid two" style="margin-top:10px">' +
        '<div class="field"><label for="ltPaid">مدفوعة؟</label><select class="select" id="ltPaid">' +
          '<option value="true"' + (String(x.paid) !== "false" ? " selected" : "") + ">مدفوعة</option>" +
          '<option value="false"' + (String(x.paid) === "false" ? " selected" : "") + ">بدون راتب</option></select></div>" +
        '<div class="field"><label for="ltDoc">مستند مطلوب؟</label><select class="select" id="ltDoc">' +
          '<option value="false"' + (String(x.requiresDoc) !== "true" ? " selected" : "") + ">مش مطلوب</option>" +
          '<option value="true"' + (String(x.requiresDoc) === "true" ? " selected" : "") + ">مطلوب</option></select></div>" +
        '<div class="field"><label for="ltActive">الحالة</label><select class="select" id="ltActive">' +
          '<option value="true"' + (String(x.active) !== "false" ? " selected" : "") + ">مفعّل</option>" +
          '<option value="false"' + (String(x.active) === "false" ? " selected" : "") + ">موقوف</option></select></div></div>" +
      '<div class="grid two" style="margin-top:10px">' +
        '<div class="field"><label for="ltCountMode">بتحسب بأيام إيه؟</label><select class="select" id="ltCountMode">' +
          [["working", "أيام عمل (بدون راحة وعطلات)"], ["calendar", "أيام تقويمية (بالراحة والعطلات)"]].map(function (o) {
            return '<option value="' + o[0] + '"' + ((x.countMode || "working") === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
          }).join("") + "</select></div>" +
        '<div class="field"><label for="ltGender">لمين؟</label><select class="select" id="ltGender">' +
          [["any", "الكل"], ["male", "الرجال بس"], ["female", "النساء بس"]].map(function (o) {
            return '<option value="' + o[0] + '"' + ((x.gender || "any") === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
          }).join("") + "</select></div>" +
        f("أقل مدة للطلب (يوم، 0 = بلا حد)", "ltMinDays", "number", x.minDaysPerRequest) +
        f("أقصى مدة للطلب (يوم، 0 = بلا حد)", "ltMaxDays", "number", x.maxDaysPerRequest) +
        f("أقصى عدد طلبات في الشهر (0 = بلا حد)", "ltMaxPerMonth", "number", x.maxRequestsPerMonth) +
        '<div class="field"><label for="ltNeg">رصيد سالب مسموح؟</label><select class="select" id="ltNeg">' +
          '<option value="false"' + (String(x.allowNegative) !== "true" ? " selected" : "") + ">لأ — لازم رصيد يغطي</option>" +
          '<option value="true"' + (String(x.allowNegative) === "true" ? " selected" : "") + ">أيوه — يقبل ويسجل سالب</option></select></div></div>" +
      '<div class="field" style="margin-top:10px"><label for="ltNote">ملاحظة قانونية</label><textarea class="textarea" id="ltNote">' + esc(x.note || "") + "</textarea></div>" +
      '<div class="modal-foot"><button class="btn primary" data-act="save-leave-type"' + (t ? ' data-id="' + esc(t.id) + '"' : "") + ">حفظ</button>" +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  }
  A["save-leave-type"] = function (id) {
    function v(k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; }
    if (!v("ltName")) { D.toast("اكتب اسم النوع", true); return; }
    if (!v("ltCode")) { D.toast("اكتب كود النوع بالإنجليزي", true); return; }
    var payload = {
      name: v("ltName"), code: v("ltCode"), daysPerYear: v("ltDays"), carryoverMax: v("ltCarry"),
      accrual: v("ltAccrual") || "annual", carryoverExpiryMonths: v("ltCarryExp"),
      maxTimes: v("ltMax"), noticeDays: v("ltNotice"), paid: v("ltPaid"), requiresDoc: v("ltDoc"),
      countMode: v("ltCountMode") || "working", gender: v("ltGender") || "any",
      minDaysPerRequest: v("ltMinDays"), maxDaysPerRequest: v("ltMaxDays"),
      maxRequestsPerMonth: v("ltMaxPerMonth"), allowNegative: v("ltNeg"),
      active: v("ltActive"), note: v("ltNote")
    };
    D.api({ action: "saveLeaveType", pin: S.pin, type: payload }).then(function () {
      D.closeModal(); D.toast("اتحفظ النوع"); refresh();
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["del-leave-type"] = function (id) {
    if (!window.confirm("تحذف نوع الإجازة؟ الطلبات القديمة مش هتتأثر.")) return;
    D.api({ action: "deleteLeaveType", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذف"); refresh();
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  /* ===== مجموعات الإجازات ===== */
  function leaveGroupModal(g) {
    var x = g || {};
    var chosen = String(x.typeCodes || "").split(",").map(function (c) { return String(c).trim(); }).filter(Boolean);
    var boxes = allTypes().map(function (t) {
      return '<label class="check"><input type="checkbox" class="lgType" value="' + esc(t.code) + '"' +
        (chosen.indexOf(String(t.code)) >= 0 ? " checked" : "") + "> " + esc(t.name) + "</label>";
    }).join("");
    D.modal("<h2>" + (g ? "تعديل مجموعة إجازات" : "مجموعة إجازات جديدة") + "</h2>" +
      '<div class="grid two">' +
        '<div class="field"><label for="lgName">اسم المجموعة *</label><input class="input" id="lgName" value="' + esc(x.name || "") + '" placeholder="موظفين المكاتب"></div>' +
        '<div class="field"><label for="lgCode">الكود (إنجليزي) *</label><input class="input ltr" id="lgCode" value="' + esc(x.code || "") + '" placeholder="office"></div>' +
      "</div>" +
      '<div class="field" style="margin-top:10px"><label>الأنواع اللي بيشوفها الموظف</label><div class="grid two">' + boxes + "</div></div>" +
      '<div class="field" style="margin-top:10px"><label for="lgActive">الحالة</label><select class="select" id="lgActive">' +
        '<option value="true"' + (String(x.active) !== "false" ? " selected" : "") + ">مفعّلة</option>" +
        '<option value="false"' + (String(x.active) === "false" ? " selected" : "") + ">موقوفة</option></select></div>" +
      '<div class="modal-foot"><button class="btn primary" data-act="save-leave-group"' + (g ? ' data-id="' + esc(g.id) + '"' : "") + ">حفظ</button>" +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  }
  A["edit-leave-group"] = function (id) {
    leaveGroupModal(id ? groups().filter(function (g) { return String(g.id) === String(id); })[0] : null);
  };
  A["save-leave-group"] = function (id) {
    function v(k) { var el = document.getElementById(k); return el ? String(el.value || "").trim() : ""; }
    var codes = [];
    Array.prototype.forEach.call(document.querySelectorAll(".lgType:checked"), function (c) { codes.push(c.value); });
    if (!v("lgName")) { D.toast("اكتب اسم المجموعة", true); return; }
    if (!v("lgCode")) { D.toast("اكتب كود المجموعة بالإنجليزي", true); return; }
    if (!codes.length) { D.toast("اختار نوع واحد على الأقل", true); return; }
    var payload = { name: v("lgName"), code: v("lgCode"), typeCodes: codes, active: v("lgActive") };
    if (id) payload.id = id;
    D.api({ action: "saveLeaveGroup", pin: S.pin, group: payload }).then(function () {
      D.closeModal(); D.toast("اتحفظت المجموعة"); refresh();
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["del-leave-group"] = function (id) {
    if (!window.confirm("تحذف المجموعة؟ الموظفين اللي عليها لازم يتنقلوا الأول.")) return;
    D.api({ action: "deleteLeaveGroup", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذفت"); refresh();
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  A["edit-approval"] = function (id) {
    var r = approvals().filter(function (x) { return String(x.id) === String(id); })[0] || {};
    var typeOpts = '<option value="">أي نوع</option>' + allTypes().map(function (t) {
      return '<option value="' + esc(t.code) + '"' + (String(r.key) === String(t.code) ? " selected" : "") + ">" + esc(t.name) + "</option>";
    }).join("");
    D.modal("<h2>مسار اعتماد</h2>" +
      '<div class="field"><label for="apKey">نوع الإجازة</label><select class="select" id="apKey">' + typeOpts + "</select></div>" +
      '<div class="grid two" style="margin-top:10px">' +
        '<div class="field"><label for="apMin">من يوم</label><input class="input" id="apMin" type="number" value="' + esc(r.minDays || 0) + '"></div>' +
        '<div class="field"><label for="apMax">إلى يوم (0 = بلا حد)</label><input class="input" id="apMax" type="number" value="' + esc(r.maxDays || 0) + '"></div>' +
        '<div class="field"><label for="apSteps">الخطوات</label><select class="select" id="apSteps">' +
          ['manager', 'manager|hr', 'hr'].map(function (s) {
            return '<option value="' + s + '"' + (String(r.steps || "manager|hr") === s ? " selected" : "") + ">" + esc(chainLabel(s)) + "</option>";
          }).join("") + "</select></div>" +
        '<div class="field"><label for="apSla">SLA (ساعات)</label><input class="input" id="apSla" type="number" value="' + esc(r.slaHours || 48) + '"></div></div>' +
      '<div class="field" style="margin-top:10px"><label for="apNote">ملاحظة</label><input class="input" id="apNote" value="' + esc(r.note || "") + '"></div>' +
      '<div class="modal-foot"><button class="btn primary" data-act="save-approval"' + (r.id ? ' data-id="' + esc(r.id) + '"' : "") + ">حفظ</button>" +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["save-approval"] = function (id) {
    function v(k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; }
    var payload = { scope: "leave", key: v("apKey"), minDays: v("apMin"), maxDays: v("apMax"), steps: v("apSteps"), slaHours: v("apSla"), note: v("apNote"), active: "true" };
    if (id) payload.id = id;
    D.api({ action: "saveApprovalStep", pin: S.pin, rule: payload }).then(function () {
      D.closeModal(); D.toast("اتحفظ المسار"); refresh();
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  A["save-settings"] = function () {
    var inputs = document.querySelectorAll("[data-setting]");
    var list = [];
    Array.prototype.forEach.call(inputs, function (el) {
      list.push({ key: el.getAttribute("data-setting"), value: el.value.trim() });
    });
    if (!list.length) { D.toast("مفيش تعديلات", true); return; }
    D.api({ action: "saveSettings", pin: S.pin, settings: list }).then(function () {
      D.toast("اتحفظت " + list.length + " قيمة"); refresh();
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  /* ================== العطلات الرسمية ================== */
  VIEWS.holidays = function () {
    var year = String(S.holYear || today().slice(0, 4));
    var rows = holidays().filter(function (h) { return String(h.date).slice(0, 4) === year || String(h.recurring) === "true"; })
      .sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
    var years = [];
    var y0 = Number(today().slice(0, 4));
    for (var i = -1; i <= 2; i++) years.push(String(y0 + i));
    var body = rows.map(function (h) {
      return "<tr><td>" + esc(h.name) + "</td><td>" + esc(D.fmtDate(h.date)) + "</td>" +
        "<td>" + esc(h.type === "official" ? "رسمية" : h.type || "رسمية") + "</td>" +
        "<td>" + (String(h.recurring) === "true" ? "كل سنة" : "—") + "</td>" +
        '<td class="small muted">' + esc(h.note || "") + "</td>" +
        '<td><button class="btn small danger" data-act="del-holiday" data-id="' + esc(h.id) + '">حذف</button></td></tr>';
    }).join("");
    return {
      title: "العطلات الرسمية",
      crumb: "بتتستبعد من حساب أيام الإجازة والحضور",
      html: guard() +
        '<div class="card"><div class="card-head"><h2>عطلات ' + esc(year) + '</h2><span class="spacer"></span>' +
          '<select class="select" id="holYear" style="max-width:120px" aria-label="السنة">' +
            years.map(function (y) { return '<option value="' + y + '"' + (y === year ? " selected" : "") + ">" + y + "</option>"; }).join("") +
          "</select></div>" +
        '<div class="grid three" style="margin-bottom:12px">' +
          '<div class="field"><label for="holName">اسم العطلة</label><input class="input" id="holName" placeholder="مثال: عيد الفطر"></div>' +
          '<div class="field"><label for="holDate">التاريخ</label><input class="input" id="holDate" type="date"></div>' +
          '<div class="field"><label for="holRec">تتكرر كل سنة؟</label><select class="select" id="holRec">' +
            '<option value="false">لأ</option><option value="true">أيوة (نفس اليوم والشهر)</option></select></div>' +
        "</div>" +
        '<button class="btn primary" data-act="add-holiday">إضافة عطلة</button>' +
        (rows.length ? '<div class="table-wrap" style="margin-top:14px"><table class="data"><thead><tr><th>العطلة</th><th>التاريخ</th><th>النوع</th><th>التكرار</th><th>ملاحظة</th><th></th></tr></thead><tbody>' +
          body + "</tbody></table></div>" : "") +
        (rows.length ? '<div class="mobile-cards" style="margin-top:12px">' + rows.map(function (h) {
          return '<div class="mobile-card"><div class="mc-top"><span class="mc-name">' + esc(h.name) + "</span>" +
            '<span class="badge">' + esc(D.fmtDate(h.date)) + "</span></div>" +
            '<div class="file-actions"><button class="btn small danger" data-act="del-holiday" data-id="' + esc(h.id) + '">حذف</button></div></div>';
        }).join("") + "</div>" : '<p class="small muted" style="margin-top:12px">مفيش عطلات مسجلة للسنة دي.</p>') +
        '<div class="hint-box" style="margin-top:14px">الأعياد الإسلامية (الفطر والأضحى ورأس السنة الهجرية والمولد) بتتحدد بالإعلان الرسمي كل سنة — ضيفها هنا لما تتعلن. التواريخ الثابتة بس هي اللي مزروعة تلقائيًا.</div>' +
        "</div>",
      after: function () {
        var sel = document.getElementById("holYear");
        if (sel) sel.addEventListener("change", function () { S.holYear = sel.value; D.render(); });
      }
    };
  };
  A["add-holiday"] = function () {
    function v(k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; }
    if (!v("holName") || !v("holDate")) { D.toast("اكتب الاسم والتاريخ", true); return; }
    D.api({ action: "saveHoliday", pin: S.pin, holiday: { name: v("holName"), date: v("holDate"), recurring: v("holRec"), type: "official" } })
      .then(function () { D.toast("اتضافت العطلة"); refresh(); })
      .catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["del-holiday"] = function (id) {
    if (!window.confirm("تحذف العطلة؟")) return;
    D.api({ action: "deleteHoliday", pin: S.pin, id: id }).then(function () { D.toast("اتحذفت"); refresh(); })
      .catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  /* ================== نموذج طلب إجازة واعي بالرصيد ================== */
  A["new-leave"] = function (id) {
    var emps = activeEmployees();
    if (!emps.length) { D.toast("ضيف موظفين الأول", true); return; }
    var types = activeTypes();
    var empOpts = emps.map(function (e) {
      return '<option value="' + esc(e.id) + '"' + (String(id) === String(e.id) ? " selected" : "") + ">" + esc(e.name) + "</option>";
    }).join("");
    var typeOpts = types.map(function (t) {
      return '<option value="' + esc(t.code) + '">' + esc(t.name) + "</option>";
    }).join("");
    D.modal("<h2>طلب إجازة</h2>" +
      '<div class="field"><label for="lvEmp">الموظف</label><select class="select" id="lvEmp">' + empOpts + "</select></div>" +
      '<div class="field" style="margin-top:10px"><label for="lvType">النوع</label><select class="select" id="lvType">' + typeOpts + "</select></div>" +
      '<div class="grid two" style="margin-top:10px">' +
        '<div class="field"><label for="lvFrom">من</label><input class="input" id="lvFrom" type="date"></div>' +
        '<div class="field"><label for="lvTo">إلى</label><input class="input" id="lvTo" type="date"></div></div>' +
      '<div id="lvPreview" class="hint-box" style="margin-top:10px">اختار التواريخ عشان نحسب أيام العمل والرصيد.</div>' +
      '<div class="field" style="margin-top:10px"><label for="lvSub">من ينوب عني في العمل</label><select class="select" id="lvSub"><option value="">— اختر —</option>' +
        emps.map(function (e) { return '<option value="' + esc(e.id) + '">' + esc(e.name) + "</option>"; }).join("") + "</select></div>" +
      '<div class="field" style="margin-top:10px"><label for="lvReason">السبب</label><input class="input" id="lvReason"></div>' +
      '<div class="modal-foot"><button class="btn primary" data-act="save-leave">حفظ</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
    function preview() {
      var box = document.getElementById("lvPreview");
      if (!box) return;
      var empId = (document.getElementById("lvEmp") || {}).value;
      var code = (document.getElementById("lvType") || {}).value;
      var from = (document.getElementById("lvFrom") || {}).value;
      var to = (document.getElementById("lvTo") || {}).value;
      var wd = workingDays(from, to);
      if (!wd) { box.innerHTML = "اختار التواريخ عشان نحسب أيام العمل والرصيد."; return; }
      var b = localBalance(empId, code, String(from).slice(0, 4));
      var chain = "—";
      var t = allTypes().filter(function (x) { return x.code === code; })[0] || {};
      var rule = approvals().filter(function (r) {
        return String(r.active) !== "false" && (String(r.key) === code || !r.key) &&
          wd.days >= num(r.minDays) && (!num(r.maxDays) || wd.days <= num(r.maxDays));
      }).sort(function (a, b2) { return num(b2.minDays) - num(a.minDays); })[0];
      chain = chainLabel(rule ? rule.steps : "manager|hr");
      var short = b && String(t.paid) === "true" && code !== "sick" && b.available < wd.days;
      box.innerHTML = "أيام العمل: <b>" + wd.days + "</b> (من " + D.pl(wd.calendar, "يوم") + " تقويمي" +
        (wd.holidays ? "، فيهم " + wd.holidays + " عطلة رسمية" : "") + ")" +
        (b ? " · المتاح من " + esc(t.name || code) + ": <b>" + b.available + "</b> من " + b.entitled : "") +
        " · المسار: <b>" + esc(chain) + "</b>" +
        (short ? '<div style="color:#b42318;font-weight:700;margin-top:6px">الرصيد مش كافي — الطلب هيترفض على السيرفر.</div>' : "");
    }
    ["lvEmp", "lvType", "lvFrom", "lvTo"].forEach(function (k) {
      var el = document.getElementById(k);
      if (el) el.addEventListener("change", preview);
    });
    preview();
  };
  A["save-leave"] = function () {
    function v(k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; }
    var leave = { employeeId: v("lvEmp"), type: v("lvType") || "annual", fromDate: v("lvFrom"), toDate: v("lvTo"), reason: v("lvReason") };
    if (!leave.fromDate || !leave.toDate) { D.toast("حدد التواريخ", true); return; }
    var subId = v("lvSub");
    if (!subId) { D.toast("اختار من ينوب عنك في العمل.", true); return; }
    if (subId) {
      if (String(subId) === String(leave.employeeId)) { D.toast("الموظف ما ينوبش عن نفسه — اختار زميل تاني.", true); return; }
      var sub = activeEmployees().filter(function (e) { return String(e.id) === String(subId); })[0] || {};
      leave.substitute = subId;
      leave.substituteName = sub.name || "";
    }
    D.api({ action: "saveLeave", pin: S.pin, leave: leave }).then(function () {
      D.closeModal(); D.toast("اتسجل الطلب ودخل مسار الاعتماد");
      refresh();
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  /* قرار الإجازة: الخطوة بتتحدد من الطلب نفسه، مش من الزرار */
  A["leave-decide"] = function (id, el) {
    var decision = el.getAttribute("data-decision");
    var l = arr("leaves").filter(function (x) { return String(x.id) === String(id); })[0];
    var level = l ? stepOf(l).current : (el.getAttribute("data-level") || "hr");
    D.api({ action: "saveLeave", pin: S.pin, leave: { id: id }, decision: decision, level: level }).then(function (res) {
      var out = res && res.leave ? res.leave : {};
      var msg = decision === "rejected" ? "اترفض الطلب"
        : out.status === "approved" ? "اتعمد نهائيًا" : "اتعمد من " + (level === "manager" ? "المدير" : "HR") + " — راح للدور اللي بعده";
      D.toast(msg);
      refresh();
    }).catch(function (e) { D.toast(e.message || "تعذّر التحديث", true); });
  };

  /* ================== إضافة الأقسام للقائمة ================== */
  (function registerNav() {
    if (D.addNav) D.addNav("leaves", [["leave_requests", "طلبات الإجازة"], ["leave_balances", "الأرصدة"],
      ["leave_policy", "سياسة الإجازات"], ["holidays", "العطلات الرسمية"]]);
  })();

  window.LeaveViews = VIEWS;
})();
