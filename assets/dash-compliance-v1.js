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

  var SEV = { critical: "حرجة", warn: "تحذير", follow: "للمتابعة", ok: "سليم", na: "غير منطبقة", nodata: "بيانات ناقصة" };

  /* ---------- القواعد ----------
     كل قاعدة بترجّع { hits, missing }:
     hits = مخالفات حقيقية على بيانات موجودة، missing = حقول المصدر مش موجودة أصلاً.
     حقل ناقص مش مخالفة — بيتعرض «بيانات ناقصة» ومايتحسبش في كارت التحذير. */
  function hasAny(field) {
    return activeEmps().some(function (e) { return e[field] !== undefined && e[field] !== null && String(e[field]).trim() !== ""; });
  }
  /* قاعدة بلا مصدر بيانات بعد: بتظهر «بيانات ناقصة» ومش بتتحسب مخالفة.
     لما الحقل يبقى موجود في النظام، بتتحول لقاعدة فحص حقيقية. */
  /* تنسيق الفلوس هنا: D.money (منزلتين)، و«0 ج.م» لو رجعت فاضي */
  function moneyText(v) { var m = D.money ? D.money(v) : ""; return m || "0 ج.م"; }
  function missingRule(id, name, article, fieldLabel) {
    return { id: id, name: name, severity: "warn", article: article, needsField: fieldLabel,
      run: function () { return { hits: [], missing: [fieldLabel] }; } };
  }
  var RULES = [
    {
      id: "min_wage", name: "أجر أقل من الحد الأدنى", severity: "critical",
      article: "قانون العمل 14/2025 م.108 + م.102/1 + قرار المجلس القومي للأجور",
      run: function () {
        /* الرقم مش في الكود: من إعدادات الرواتب (payroll.minWage) ومعاه تاريخ سريانه
           (payroll.minWage.from) — القرار الوزاري بيتغير بقرار. */
        var min = num(setting("payroll.minWage", ""));
        var from = String(setting("payroll.minWage.from", "") || "").slice(0, 10);
        if (!min) return { hits: [], missing: ["الحد الأدنى للأجور في إعدادات الرواتب (payroll.minWage)"] };
        var month = (D.thisMonthISO ? D.thisMonthISO() : new Date().toISOString().slice(0, 7));
        if (from && month < from.slice(0, 7)) {
          return { hits: [], missing: ["حد أدنى ساري للشهر " + month + " (المسجّل ساري من " + D.fmtDate(from) + ")"] };
        }
        /* المقارنة على «الأجر» بتعريف م.1(4): الأساسي + البدلات، مش الأساسي لوحده */
        var missing = hasAny("basicSalary") ? [] : ["الأجر الأساسي لكل الموظفين"];
        var hits = activeEmps().map(function (e) {
          var wage = num(e.basicSalary) + num(e.allowances);
          if (!wage) return null;
          return wage < min ? { employee: e.name, detail: "الأجر " + moneyText(wage) + " أقل من الحد الأدنى " + moneyText(min) + (from ? " (ساري من " + D.fmtDate(from) + ")" : "") } : null;
        }).filter(Boolean);
        return { hits: hits, missing: missing };
      }
    },
    {
      id: "weekly_hours", name: "ساعات أسبوعية أكثر من 48 أو مفيش راحة أسبوعية", severity: "warn",
      article: "قانون العمل م.80 و م.83",
      run: function () {
        var hits = [], noRest = 0, withShift = 0;
        activeEmps().forEach(function (e) {
          var h = hoursPerWeek(e);
          if (h !== null) withShift++;
          if (h && h > 48) hits.push({ employee: e.name, detail: "الساعات الأسبوعية " + D.pl(h, "ساعة") });
          if (e.weeklyOff === "" || e.weeklyOff === undefined || e.weeklyOff === null) noRest++;
        });
        var missing = [];
        if (!withShift) missing.push("وردية لكل موظف (لحساب الساعات)");
        if (noRest === activeEmps().length && noRest > 0) missing.push("يوم الراحة الأسبوعي لكل الموظفين");
        return { hits: hits, missing: missing };
      }
    },
    {
      id: "probation", name: "فترة تجربة أطول من 3 شهور", severity: "warn", article: "قانون العمل م.33",
      run: function () {
        if (!hasAny("probationMonths")) return { hits: [], missing: ["فترة التجربة (شهور)"] };
        var hits = activeEmps().map(function (e) {
          var p = num(e.probationMonths);
          return p > 3 ? { employee: e.name, detail: "فترة التجربة " + p + " شهر" } : null;
        }).filter(Boolean);
        return { hits: hits, missing: [] };
      }
    },
    {
      id: "age", name: "تشغيل قاصر أو طفل", severity: "critical", article: "قانون العمل م.98–100 والاتفاقية 138",
      run: function () {
        var anyAge = activeEmps().some(function (e) { return ageOf(e) !== null; });
        if (!anyAge) return { hits: [], missing: ["تاريخ الميلاد أو الرقم القومي"] };
        var hits = activeEmps().map(function (e) {
          var a = ageOf(e);
          if (a === null) return null;
          if (a < 15) return { employee: e.name, detail: "السن " + a + " سنة — تشغيل أطفال", severity: "critical" };
          if (a < 18) return { employee: e.name, detail: "السن " + a + " سنة — قاصر (ساعات وأعمال محظورة)", severity: "warn" };
          return null;
        }).filter(Boolean);
        return { hits: hits, missing: [] };
      }
    },
    {
      id: "insurance", name: "تأمين اجتماعي ناقص أو موقوف", severity: "critical",
      article: "قانون التأمين الاجتماعي 148/2019 م.2 و م.17",
      run: function () {
        var hits = activeEmps().map(function (e) {
          return String(e.insuranceNo || "").trim() ? null : { employee: e.name, detail: "مفيش رقم تأميني مسجل" };
        }).filter(Boolean);
        return { hits: hits, missing: [] };
      }
    },
    /* م.137 — لائحة تنظيم العمل: إلزام من 10 عمال فأكثر.
       أقل من 10 = «غير منطبقة» (مش سليم)، ومن 10 وفوق = «بيانات ناقصة» لحد ما تتسجل
       تواريخ اللائحة والتصديق ورابط الملف. البيانات بتتحفظ من كارت اللائحة تحت الجدول
       (إعدادات hr.workRules.*) — مفيش أي لمس للباك-إند. */
    {
      id: "work_rules", name: "لائحة تنظيم العمل (10 عمال فأكثر)", severity: "warn",
      article: "قانون العمل 14/2025 م.137",
      run: function () {
        var n = activeEmps().length;
        if (n < 10) return { hits: [], missing: [], na: true, naNote: "المنشأة فيها " + D.pl(n, "موظف") + " على رأس العمل — الحد 10" };
        var missing = [];
        if (!setting("hr.workRules.date", "")) missing.push("تاريخ اللائحة");
        if (!setting("hr.workRules.approvedAt", "")) missing.push("تاريخ تصديق الجهة الإدارية");
        if (!setting("hr.workRules.fileUrl", "")) missing.push("رابط ملف اللائحة");
        if (missing.length) return { hits: [], missing: missing };
        return { hits: [], missing: [], okNote: "لائحة معتمدة في " + D.fmtDate(setting("hr.workRules.date", "")) +
          " ومصدَّقة في " + D.fmtDate(setting("hr.workRules.approvedAt", "")) };
      }
    },
    {
      id: "leave_balance", name: "رصيد إجازات سالب أو سجلات حضور ناقصة", severity: "follow",
      article: "قانون العمل م.47 و م.71",
      run: function () {
        var missing = [], hits = [];
        var bals = arr("leaveBalances");
        if (!bals.length) missing.push("أرصدة الإجازات");
        bals.forEach(function (b) {
          var left = (num(b.entitled) || 0) - (num(b.used) || 0);
          if (left < 0) hits.push({ employee: b.employeeName || "", detail: "الرصيد " + D.pl(left, "يوم") });
        });
        var month = (D.thisMonthISO ? D.thisMonthISO() : new Date().toISOString().slice(0, 7));
        var recs = {};
        arr("attendance").forEach(function (r) {
          if (String(r.date || "").slice(0, 7) !== month) return;
          var id = String(r.employeeId || "");
          recs[id] = (recs[id] || 0) + 1;
        });
        if (!arr("attendance").length) missing.push("سجلات الحضور الشهرية");
        else activeEmps().forEach(function (e) {
          if (String(e.hireDate || "") > month + "-31") return;
          if (!(recs[String(e.id)] || 0)) hits.push({ employee: e.name, detail: "مفيش أي سجل حضور الشهر ده" });
        });
        return { hits: hits, missing: missing };
      }
    },
    /* ===== بنود من تصحيح المراجع (قانون 14/2025) — كلها «بيانات ناقصة» لحد ما الحقول تبقى موجودة ===== */
    missingRule("contract_copies", "عقد العمل مكتوب بالعربية في 4 نسخ", "قانون العمل 14/2025 م.89", "حقل نسخ العقد المحفوظة"),
    { id: "file_retention", name: "حفظ ملف العامل 5 سنوات من انتهاء العلاقة", severity: "warn", article: "قانون العمل 14/2025 م.92",
      run: function () {
        var ended = arr("employees").filter(function (e) { return String(e.status) === "ended" && e.endDate; });
        var cutoff = new Date(); cutoff.setFullYear(cutoff.getFullYear() - 5);
        var due = ended.filter(function (e) { return new Date(e.endDate) < cutoff; });
        if (!due.length) return { hits: [], missing: [] };
        return { hits: [], missing: [due.length + " ملف مستحق الإتلاف أو الأرشيف (مفيش حقل أرشيف)"] };
      } },
    missingRule("penalty_log", "سجل الجزاءات المالية وحساب الحصيلة", "قانون العمل 14/2025 م.153", "سجل الجزاءات المالية"),
    missingRule("overtime_rates", "الإضافي 35% نهاري / 70% ليلي وإخطار 7 أيام و≤12 ساعة", "قانون العمل 14/2025 م.121", "نسب الإضافي المعتمدة في الإعدادات"),
    missingRule("rest_day_work", "العمل في يوم الراحة = مثلَي الأجر أو يوم بديل", "قانون العمل 14/2025 م.129", "سجل العمل في أيام الراحة"),
    { id: "maternity", name: "وضع 4 شهور ورضاعة فترتين نصف ساعة", severity: "warn", article: "قانون العمل 14/2025 م.54 و م.56",
      run: function () {
        var t = arr("leaveTypes").filter(function (x) { return String(x.code) === "maternity"; })[0];
        if (!t) return { hits: [], missing: ["نوع إجازة الوضع في سياسة الإجازات"] };
        var days = num(t.daysPerYear);
        if (days && days < 120) return { hits: [{ detail: "إجازة الوضع " + D.pl(days, "يوم") + " — أقل من 4 شهور", severity: "critical" }], missing: [] };
        return { hits: [], missing: [] };
      } },
    { id: "exam_leave", name: "إجازة امتحانات مدفوعة لا تُخصم من السنوي", severity: "warn", article: "قانون العمل 14/2025 م.126",
      run: function () {
        var t = arr("leaveTypes").filter(function (x) { return String(x.code) === "exam"; })[0];
        if (!t) return { hits: [], missing: ["نوع إجازة الامتحانات في سياسة الإجازات"] };
        if (String(t.paid) === "false") return { hits: [{ detail: "إجازة الامتحانات مسجّلة غير مدفوعة", severity: "critical" }], missing: [] };
        return { hits: [], missing: [] };
      } },
    { id: "casual_leave", name: "إجازة عارضة ≤7 أيام في السنة", severity: "warn", article: "قانون العمل 14/2025 م.128",
      run: function () {
        var t = arr("leaveTypes").filter(function (x) { return String(x.code) === "casual"; })[0];
        if (!t) return { hits: [], missing: ["نوع الإجازة العارضة في سياسة الإجازات"] };
        var days = num(t.daysPerYear);
        if (days > 7) return { hits: [{ detail: "الإجازة العارضة " + D.pl(days, "يوم") + " — أكتر من 7", severity: "warn" }], missing: [] };
        return { hits: [], missing: [] };
      } },
    missingRule("deemed_resignation", "إنذار كتابي قبل الاستقالة الحكمية", "قانون العمل 14/2025 م.166", "سجل الإنذارات الكتابية"),
    { id: "nursery", name: "حضانة للمنشأة اللي فيها 100 عاملة فأكثر", severity: "warn", article: "قانون العمل 14/2025 م.60",
      run: function () {
        var anyGender = activeEmps().some(function (e) { return String(e.gender || "").trim() !== ""; });
        if (!anyGender) return { hits: [], missing: ["نوع الموظف (ذكر/أنثى)"] };
        var women = activeEmps().filter(function (e) { return String(e.gender) === "female"; }).length;
        if (women < 100) return { hits: [], missing: [] };   /* الشرط مش منطبق */
        return { hits: [], missing: ["وجود حضانة (المنشأة فيها " + women + " عاملة)"] };
      } }
  ];

  /* المراجع بتيجي من ملف بيانات واحد (compliance-refs-v1.js) بدل ما تكون
     مكتوبة جوه القواعد. لو الملف مش موجود، النص الموجود في القاعدة بيفضل زي ما هو. */
  (function applyRefs() {
    var store = (window.MASAR_COMPLIANCE_REFS && window.MASAR_COMPLIANCE_REFS.refs) || {};
    RULES.forEach(function (r) {
      var x = store[r.id];
      if (!x) return;
      if (x.law) r.law = x.law;
      if (x.article) r.article = x.article;
      if (x.notice) { r.law = ""; r.article = x.notice; r.notice = true; }
      if (x.hint) r.hint = x.hint;
      r.reviewedAt = x.reviewedAt || "";
    });
  })();
  /* خلية المرجع: القانون + المادة، وتحتها تاريخ آخر مراجعة (— لو لسه ما اتراجعش) */
  function refText(rule) {
    return ((rule.law ? rule.law + " " : "") + (rule.article || "")).trim();
  }
  function refCell(rule) {
    var txt = (rule.law ? rule.law + " " : "") + (rule.article || "");
    return esc(txt) +
      (rule.hint ? '<div class="cell-sub">' + esc(rule.hint) + "</div>" : "") +
      '<div class="cell-sub">آخر مراجعة: ' + (rule.reviewedAt ? esc(D.fmtDate(rule.reviewedAt)) : "—") + "</div>";
  }

  function runRules() {
    var hasData = activeEmps().length > 0;
    return RULES.map(function (r) {
      var out = { hits: [], missing: [] };
      try { out = r.run() || out; } catch (e) { out = { hits: [], missing: ["خطأ في قراءة البيانات"] }; }
      var hits = out.hits || [], missing = out.missing || [];
      var severity;
      if (!hasData) severity = "nodata";
      else if (hits.length) severity = hits[0].severity || r.severity;
      else if (out.na) severity = "na";
      else if (missing.length) severity = "nodata";
      else severity = "ok";
      return { rule: r, hits: hits, missing: missing, count: hits.length, severity: severity, naNote: out.naNote || "", okNote: out.okNote || "" };
    });
  }

  function sevBadge(sev) {
    var map = { critical: "bad", warn: "warn", follow: "warn", ok: "ok", na: "", nodata: "", empty: "" };
    return '<span class="badge ' + (map[sev] || "") + '">' + esc(SEV[sev] || "—") + "</span>";
  }

  /* ---------- لائحة تنظيم العمل (م.137): البيانات بتتحفظ في إعدادات hr.workRules.* ---------- */
  var WR_FIELDS = [
    ["hr.workRules.date", "تاريخ اعتماد اللائحة", "date", ""],
    ["hr.workRules.approvedAt", "تاريخ تصديق الجهة الإدارية", "date", ""],
    ["hr.workRules.fileUrl", "رابط ملف اللائحة (Drive أو رابط مباشر)", "text", "https://…"]
  ];
  function wrField(key, label, type, ph) {
    var id = "wr_" + key.replace(/\./g, "_");
    return '<div class="field"' + (type === "text" ? ' style="grid-column:1/-1"' : "") + '><label for="' + id + '">' + esc(label) + "</label>" +
      '<input class="input" id="' + id + '" type="' + type + '" data-wr="' + esc(key) + '" value="' + esc(setting(key, "")) + '"' +
      (ph ? ' placeholder="' + esc(ph) + '"' : "") + "></div>";
  }
  function wrCard() {
    var n = activeEmps().length;
    var on = n >= 10;
    var state = on
      ? "الشرط منطبق — " + D.pl(n, "موظف") + " على رأس العمل، وبيانات اللائحة لازمة."
      : "الشرط مش منطبق — " + D.pl(n, "موظف") + " على رأس العمل (الحد 10). لو حبيت تجهّز البيانات من دلوقتي، بتتحفظ برضه.";
    return '<div class="card" style="margin-top:12px"><div class="card-head"><h2>لائحة تنظيم العمل</h2><span class="spacer"></span>' +
      '<button class="btn small primary" data-act="compliance-save-rules">حفظ بيانات اللائحة</button></div>' +
      '<p class="small muted">م.137: المنشأة اللي بتشغّل 10 عمال فأكثر لازم تعدّ لائحة بقواعد تنظيم العمل — نظم الترقّي والنقل والأجور والمخالفات والجزاءات التأديبية — خلال 60 يومًا من بلوغ النصاب، وتتسلّم للجهة الإدارية للتصديق (30 يومًا وتعتبر نافذة)، وتُعلَّق في مكان ظاهر.</p>' +
      '<p class="small muted">' + esc(state) + "</p>" +
      '<div class="grid two">' + WR_FIELDS.map(function (f) { return wrField(f[0], f[1], f[2], f[3]); }).join("") + "</div>" +
      '<p class="small muted">القواعد العامة للائحة صادرة بقرار وزاري 162/2026 — الرقم ده من مصدر غير رسمي و«يحتاج تأكيد».</p></div>';
  }
  function legalNotes() {
    return '<div class="card" style="margin-top:12px"><div class="card-head"><h2>ملاحظات على الجزاءات والراحات</h2></div>' +
      '<ul class="small muted" style="margin:0;padding-inline-start:20px;line-height:2">' +
      "<li><b>الجزاءات والخصومات المالية:</b> قواعدها من لائحة تنظيم العمل المصدَّق عليها — مش من النظام (م.4 + م.153). النظام بيسجّل الجزاء اللي اتوقّع ويحسب حصيلته، لكنه مش مصدر القواعد.</li>" +
      "<li><b>تجميع الراحات الأسبوعية (م.120):</b> المنشآت اللي فيها 10 عمال فأكثر بتمشي على اللائحة؛ والأقل من 10 ليها قواعد يقررها صاحب العمل.</li>" +
      "</ul></div>";
  }

  VIEWS.compliance = function () {
    var res = runRules();
    var totals = { critical: 0, warn: 0, follow: 0, ok: 0, na: 0, nodata: 0 };
    res.forEach(function (x) {
      if (x.severity === "nodata") totals.nodata++;
      else if (x.severity === "na") totals.na++;
      else if (x.severity === "ok") totals.ok++;
      else totals[x.severity] = (totals[x.severity] || 0) + x.count;
    });
    var hasData = activeEmps().length > 0;
    var SUB = { nodata: "قواعد محتاجة بيانات", na: "شرطها مش منطبق" };
    var cards = '<div class="grid kpis">' +
      ["critical", "warn", "follow", "ok", "na", "nodata"].map(function (k) {
        return '<div class="kpi"><div class="lbl">' + esc(SEV[k]) + '</div><div class="val">' + (hasData ? (totals[k] || 0) : "—") +
          '</div><div class="small muted">' + esc(SUB[k] || "نتايج") + "</div></div>";
      }).join("") + "</div>";
    var rows = [];
    res.forEach(function (x) {
      if (!hasData) return;
      if (x.severity === "na") {
        rows.push("<tr><td>" + esc(x.rule.name) + "</td><td>" + esc(x.naNote || "الشرط مش منطبق") +
          "</td><td>" + refCell(x.rule) + "</td><td>" + sevBadge("na") + "</td></tr>");
        return;
      }
      if (x.severity === "nodata") {
        rows.push('<tr><td>' + esc(x.rule.name) + "</td><td>البيانات الناقصة: " + esc(x.missing.join(" · ")) +
          "</td><td>" + refCell(x.rule) + "</td><td>" + sevBadge("nodata") + "</td></tr>");
        return;
      }
      if (!x.count) { rows.push("<tr><td>" + esc(x.rule.name) + "</td><td>" + esc(x.okNote || "—") + "</td><td>" + refCell(x.rule) + "</td><td>" + sevBadge("ok") + "</td></tr>"); return; }
      x.hits.forEach(function (h) {
        rows.push("<tr><td>" + esc(x.rule.name) + "</td><td>" + esc(h.employee || "—") + " · " + esc(h.detail || "") +
          "</td><td>" + refCell(x.rule) + "</td><td>" + sevBadge(h.severity || x.rule.severity) + "</td></tr>");
      });
      if (x.missing.length) {
        rows.push('<tr><td>' + esc(x.rule.name) + "</td><td>البيانات الناقصة: " + esc(x.missing.join(" · ")) +
          "</td><td>" + refCell(x.rule) + "</td><td>" + sevBadge("nodata") + "</td></tr>");
      }
    });
    var table = hasData
      ? '<div class="table-wrap"><table class="data"><thead><tr><th>القاعدة</th><th>الموظف والتفصيل</th><th>المرجع القانوني</th><th>الدرجة</th></tr></thead><tbody>' + rows.join("") + "</tbody></table></div>"
      : '<p class="small muted">مفيش موظفين على رأس العمل — الفحص محتاج بيانات موظفين الأول.</p>';
    return {
      title: "درع الامتثال", crumb: "قانون العمل المصري",
      html: '<div class="card"><div class="card-head"><h2>فحص الامتثال</h2><span class="spacer"></span>' +
        '<button class="btn small" data-act="compliance-export">تصدير CSV</button>' +
        '<button class="btn small" data-act="compliance-print">طباعة</button></div>' + cards +
        '<p class="small muted">الفحص على بيانات الشيت الحالية: ' + activeEmps().length + ' موظف على رأس العمل. ' +
        'الحقل الناقص بيتسجل «بيانات ناقصة» ومايتحسبش مخالفة — الحد الأدنى للأجر من إعدادات الرواتب.</p>' +
        table + "</div>" + wrCard() + legalNotes()
    };
  };

  A["compliance-export"] = function () {
    var res = runRules(), lines = [["القاعدة", "الموظف", "التفصيل", "المرجع", "الدرجة"]];
    res.forEach(function (x) {
      if (x.severity === "na") { lines.push([x.rule.name, "", x.naNote || "الشرط مش منطبق", refText(x.rule), SEV.na]); return; }
      if (x.severity === "nodata") { lines.push([x.rule.name, "", "البيانات الناقصة: " + x.missing.join(" · "), refText(x.rule), SEV.nodata]); return; }
      if (!x.count) { lines.push([x.rule.name, "", x.okNote || "", refText(x.rule), SEV.ok]); return; }
      x.hits.forEach(function (h) { lines.push([x.rule.name, h.employee || "", h.detail || "", x.rule.article, SEV[h.severity || x.rule.severity]]); });
    });
    var csv = lines.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(","); }).join("\r\n");
    var blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "compliance.csv"; a.click();
    D.toast("اتصدّر ملف الامتثال");
  };
  A["compliance-print"] = function () { window.print(); };
  A["compliance-save-rules"] = function () {
    var rows = [];
    Array.prototype.forEach.call(document.querySelectorAll("[data-wr]"), function (el) {
      rows.push({ key: el.getAttribute("data-wr"), value: String(el.value || "").trim() });
    });
    if (!rows.length) return;
    D.api({ action: "saveSettings", pin: S.pin, settings: rows }).then(function () {
      return D.loadHr().then(function () { D.toast("اتحفظت بيانات اللائحة"); D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  if (D.addNav) D.addNav("reports", [["compliance", "درع الامتثال"]]);
})();
