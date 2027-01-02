/* صفحة «ملف موظف» — الشاشة الافتراضية للموظف: هيدر + بيانات شخصية ووظيفية +
   إجازات + حضور + راتب + مستندات + نشاط. كل رقم محسوب من بيانات الموظف. */
(function () {

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function today() { return new Date().toISOString().slice(0, 10); }
  function fmtDate(s) { var v = String(s || "").slice(0, 10); if (!v) return ""; var p = v.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
  function money(v) { return num(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " ج.م"; }
  function initials(n) { var p = String(n || "").trim().split(/\s+/).filter(Boolean); return p.length ? p[0][0] + (p.length > 1 ? p[p.length - 1][0] : "") : "؟"; }
  var MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  function monthLabel(m) { var s = String(m || ""); return s.length < 7 ? s : MONTHS[Number(s.slice(5, 7)) - 1] + " " + s.slice(0, 4); }
  function plural(n, one, few, many) { if (n === 1) return n + " " + one; if (n === 2) return n + " " + few; if (n >= 3 && n <= 10) return n + " " + many; return n + " " + one; }
  function svc(months) {
    if (months == null || months < 0) return "";
    var y = Math.floor(months / 12), mo = months % 12;
    if (!y) return plural(mo, "شهر", "شهرين", "شهور");
    var yl = y === 1 ? "سنة" : (y === 2 ? "سنتين" : (y <= 10 ? "سنوات" : "سنة"));
    return y + " " + yl + (mo ? " و" + plural(mo, "شهر", "شهرين", "شهور").replace(/^\d+\s/, "") : "");
  }
  function monthsBetween(from) {
    var s = String(from || "").slice(0, 10); if (!s) return null;
    var a = new Date(s + "T00:00:00"), b = new Date(today() + "T00:00:00");
    if (isNaN(a.getTime())) return null;
    var m = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
    if (b.getDate() < a.getDate()) m -= 1;
    return m < 0 ? null : m;
  }
  /* نوع المستند وحجمه: من امتداد الملف لو موجود، وإلا من نوع المستند المسجل */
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
  function docKind(d) {
    var nm = String(d.fileName || d.fileUrl || d.title || "");
    var ext = (/\.([a-z0-9]{2,4})$/i.exec(nm) || [])[1];
    ext = ext ? ext.toLowerCase() : "";
    if (ext === "pdf" || d.type === "contract") return { label: "PDF", cls: "pdf", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>' };
    if (ext === "doc" || ext === "docx") return { label: "Word", cls: "word", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>' };
    if (ext === "xls" || ext === "xlsx") return { label: "Excel", cls: "excel", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M9 10v10"/></svg>' };
    if (ext === "jpg" || ext === "jpeg" || ext === "png") return { label: "صورة", cls: "img", icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-4 4 3 3-2 4 3"/></svg>' };
    return { label: "مستند", cls: "gen", icon: ICONS.doc };
  }
  function docSize(d) {
    var b = num(d.size || d.byteSize || 0);
    if (!b) return "";
    if (b >= 1048576) return (b / 1048576).toFixed(1) + " MB";
    return Math.max(1, Math.round(b / 1024)) + " KB";
  }
  var ADD_LEAVE_LABEL = "طلب إجازة جديدة";
  var ICONS = {
    user: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-3.5 5-5 8-5s6.5 1.5 8 5"/></svg>',
    brief: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V5h6v2"/></svg>',
    sun: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/></svg>',
    cal: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    wallet: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14h2"/></svg>',
    doc: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
    bell: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 9a6 6 0 1 1 12 0c0 4 2 5 2 5H4s2-1 2-5"/><path d="M10 20h4"/></svg>',
    plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
  };

  function donut(pct, size, stroke, color, track) {
    var r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(1, pct / 100)));
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + track + '" stroke-width="' + stroke + '"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + stroke +
      '" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '" transform="rotate(-90 ' + size / 2 + " " + size / 2 + ')"/></svg>';
  }

  function render() {
    var D = window.D, S = D.S, hr = D.hr() || {};
    var e = (hr.employees || []).filter(function (x) { return String(x.id) === String(S.sel); })[0] ||
            (hr.employees || []).filter(function (x) { return x.status !== "ended"; })[0];
    if (!e) {
      var noData = !(hr.employees || []).length;
      return {
        title: "", crumb: "الموظفون / ملف الموظف",
        html: noData
          ? '<div class="card"><div class="ef-loading">بنجيب بيانات الموظفين…</div></div>'
          : '<div class="card"><div class="empty"><strong>مفيش موظفين</strong>ضيف أول موظف عشان يظهر ملفه.</div></div>',
        /* البيانات ممكن تكون لسه بتوصل: نطلبها مرة ونعيد الرسم بدل ما نقول «مفيش موظفين» غلط */
        after: function () {
          if (!noData) return;
          D.loadHr().then(function () { D.render(); }).catch(function () {});
        }
      };
    }

    var EMP_STATUS = { active: "على رأس العمل", on_leave: "في إجازة", ended: "منتهي", suspended: "موقوف" };
    var manager = (hr.employees || []).filter(function (x) { return String(x.id) === String(e.managerId); })[0];
    var months = monthsBetween(e.hireDate);

    /* ---- كارت البيانات الشخصية ---- */
    function kv(label, val) {
      var v = String(val == null ? "" : val).trim();
      return "<div class=\"ef-k\">" + esc(label) + "</div><div class=\"ef-v" + (v ? "" : " miss") + "\">" + (v ? esc(v) : "مش مسجل") + "</div>";
    }
    var GENDER = { male: "ذكر", female: "أنثى" }, MARITAL = { single: "أعزب", married: "متزوج", divorced: "مطلق", widowed: "أرمل" };
    var personal = '<div class="ef-card"><div class="ef-card-head">' + ICONS.user + "<h3>البيانات الشخصية</h3>" +
      '<a class="ef-more" href="#" data-act="edit-employee" data-id="' + esc(e.id) + '">عرض الكل ←</a></div>' +
      '<div class="ef-kv">' +
        kv("الجنسية", e.nationality) + kv("الجنس", GENDER[e.gender] || e.gender) +
        kv("تاريخ الميلاد", e.birthDate ? fmtDate(e.birthDate) : "") + kv("الحالة الاجتماعية", MARITAL[e.maritalStatus] || e.maritalStatus) +
        kv("البريد الإلكتروني", e.email) + kv("الموبايل", e.phone) +
        kv("الرقم القومي", e.nationalId) + kv("العنوان", e.address) +
      "</div></div>";

    var job = '<div class="ef-card"><div class="ef-card-head">' + ICONS.brief + "<h3>البيانات الوظيفية</h3>" +
      '<a class="ef-more" href="#" data-act="edit-employee" data-id="' + esc(e.id) + '">عرض الكل ←</a></div>' +
      '<div class="ef-kv">' +
        kv("المسمى الوظيفي", e.jobTitle) + kv("القسم", e.department) +
        kv("المدير المباشر", manager ? manager.name : "") + kv("تاريخ التعيين", e.hireDate ? fmtDate(e.hireDate) : "") +
        kv("نوع العقد", e.contractType) + kv("نوع الوظيفة", e.workNature) +
        kv("الوردية", (function () {
          var sh = (hr.shifts || []).filter(function (x) { return String(x.id) === String(e.shiftId); })[0];
          if (!sh) return "";
          return sh.name + " · " + hm(sh.startTime) + "–" + hm(sh.endTime) +
            (num(sh.breakMinutes) ? " · راحة " + sh.breakMinutes + " د" : "") +
            (num(sh.graceMinutes) ? " · سماح " + sh.graceMinutes + " د" : "");
        })()) +
        '<div class="ef-service"><div class="ef-k">سنوات الخدمة</div>' +
          '<div class="ef-v">' + (months == null ? '<span class="ef-v miss">مش مسجل</span>' : esc(svc(months))) + "</div>" +
          (months == null || (months % 12) === 0 ? "" : '<div class="ef-bar"><i style="width:' + Math.min(100, Math.round((months % 12) / 12 * 100)) + '%"></i></div>') +
        "</div>" +
      "</div></div>";

    /* ---- الإجازات ---- */
    var year = today().slice(0, 4);
    var bals = (hr.leaveBalances || []).filter(function (b) { return String(b.employeeId) === String(e.id) && String(b.year) === year; });
    var usedByType = {};
    (hr.leaves || []).filter(function (l) {
      return String(l.employeeId) === String(e.id) && l.status === "approved" && String(l.fromDate).slice(0, 4) === year;
    }).forEach(function (l) {
      var d1 = new Date(String(l.fromDate).slice(0, 10)), d2 = new Date(String(l.toDate || l.fromDate).slice(0, 10));
      var days = isNaN(d2.getTime()) ? 1 : Math.round((d2 - d1) / 86400000) + 1;
      usedByType[l.type] = (usedByType[l.type] || 0) + Math.max(1, days);
    });
    var TYPE_LABEL = { annual: "الإجازة السنوية", casual: "إجازة اعتيادية", sick: "إجازة مرضية", unpaid: "إجازة بدون أجر", maternity: "إجازة وضع", paternity: "إجازة أبوة", hajj: "إجازة حج", marriage: "إجازة زواج", exam: "إجازة امتحان", death: "إجازة وفاة", umrah: "إجازة عمرة" };
    /* صف واحد لكل نوع إجازة: بنجمع سجلات النوع نفسه (سنة/تسويات) في صف واحد،
       بدل ما اللجند يرسم سطر لكل سجل ويتكرر النوع 4-5 مرات. */
    var byType = {};
    bals.forEach(function (b) {
      var code = String(b.typeCode || b.type || "");
      if (!code) return;
      var ent = num(b.entitled) + num(b.carried) + num(b.adjusted);
      var row = byType[code] || (byType[code] = { code: code, entitled: 0 });
      row.entitled += ent;
    });
    var leaveRows = Object.keys(byType).map(function (code) {
      var entitled = byType[code].entitled;
      var used = usedByType[code] || 0;
      return { code: code, label: TYPE_LABEL[code] || code, entitled: entitled, used: used, left: Math.max(0, entitled - used) };
    }).sort(function (a, b) { return b.entitled - a.entitled; });
    var totEntitled = leaveRows.reduce(function (a, r) { return a + r.entitled; }, 0);
    var totLeft = leaveRows.reduce(function (a, r) { return a + r.left; }, 0);
    /* الدونات عن الإجازة السنوية بس: جمع كل الأنواع (وضع 90 + حج 30 + ...) بيدّي رقم
       مش بيفيد حد. اللجند بيفضل فيه كل الأنواع برصيد كل واحد. */
    var annualRow = leaveRows.filter(function (r) { return String(r.code) === "annual"; })[0];
    var donutEntitled = annualRow ? annualRow.entitled : totEntitled;
    var donutLeft = annualRow ? annualRow.left : totLeft;
    var donutLabel = annualRow ? "الإجازة السنوية" : "كل الأنواع";
    var pctLeft = donutEntitled ? Math.round(donutLeft / donutEntitled * 100) : 0;
    var LEG_COLORS = ["var(--brand)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];
    var leaveCard = '<div class="ef-card"><div class="ef-card-head">' + ICONS.sun + "<h3>رصيد الإجازات</h3>" +
      '<a class="ef-more" href="#" data-act="new-leave" data-id="' + esc(e.id) + '">' + ICONS.plus + " " + ADD_LEAVE_LABEL + "</a></div>" +
      (leaveRows.length
        ? '<div class="ef-donut">' +
            '<div class="ef-legend">' + leaveRows.map(function (r, i) {
              return '<div class="ef-leg"><i style="background:' + LEG_COLORS[i % 4] + '"></i>' + esc(r.label) + "<b>" + esc(plural(r.left, "يوم", "يومين", "أيام")) + "</b></div>";
            }).join("") + "</div>" +
            '<div class="ef-donut-txt">' + donut(pctLeft, 88, 9, "var(--brand)", "var(--surface-2)") +
              '<div style="margin-top:6px;line-height:1.2"><b style="font-size:16px;color:var(--ink)">' + donutLeft + " من " + donutEntitled + "</b>" +
              '<div style="font-size:12px;color:var(--muted)">' + esc(donutLabel) + " · " + pctLeft + "%</div></div></div></div>"
        : '<div class="ef-empty">مفيش رصيد إجازات مسجل للسنة دي.</div>') + "</div>";

    /* ---- الحضور ---- */
    var month = today().slice(0, 7);
    var att = (hr.attendance || []).filter(function (r) { return String(r.employeeId) === String(e.id) && String(r.date).slice(0, 7) === month; });
    var present = att.filter(function (r) { return r.status === "present" || r.status === "remote"; }).length;
    var late = att.filter(function (r) { return r.status === "late"; }).length;
    var absent = att.filter(function (r) { return r.status === "absent"; }).length;
    var totalMinutes = att.reduce(function (a, r) {
      if (!r.checkIn || !r.checkOut) return a;
      var p1 = String(r.checkIn).split(":"), p2 = String(r.checkOut).split(":");
      var mins = (num(p2[0]) * 60 + num(p2[1])) - (num(p1[0]) * 60 + num(p1[1]));
      return a + (mins > 0 ? mins : 0);
    }, 0);
    var weeks = [0, 0, 0, 0, 0];
    att.forEach(function (r) {
      var d = Number(String(r.date).slice(8, 10));
      if (!d) return;
      var wi = Math.min(4, Math.floor((d - 1) / 7));
      if (r.status === "present" || r.status === "remote") weeks[wi]++; else if (r.status === "late") weeks[wi]++;
    });
    var maxWeek = Math.max.apply(null, weeks.concat([1]));
    /* الالتزام بالمواعيد = الحضور في الوقت ÷ أيام العمل. التأخير بيفضل في خانه لوحده،
       فمينفعش يوم متأخر واحد يطلع «نسبة حضور 100%». */
    var attPct = att.length ? Math.round(present / att.length * 100) : 0;
    var attCard = '<div class="ef-card"><div class="ef-card-head">' + ICONS.cal + "<h3>الحضور الشهري</h3>" +
      '<span class="ef-more">' + esc(monthLabel(month)) + "</span></div>" +
      (att.length
        ? '<div class="ef-att-top">' +
            '<div class="ef-stat"><b>' + late + "</b><span>تأخير</span></div>" +
            '<div class="ef-stat"><b>' + absent + "</b><span>غياب</span></div>" +
            '<div class="ef-stat"><b>' + present + "</b><span>حاضر</span></div>" +
            '<div class="ef-stat"><b>' + att.length + "</b><span>أيام العمل</span></div></div>" +
          '<div class="ef-week">' + weeks.map(function (v, i) {
            var h = Math.round(v / maxWeek * 100);
            return '<div class="wk"><i style="height:' + Math.max(6, h) + '%"></i><span>أ' + (i + 1) + "</span></div>";
          }).join("") + "</div>" +
          '<div class="ef-att-foot"><span>نسبة الالتزام بالمواعيد <b>' + attPct + '%</b></span>' +
            "<span>مجموع ساعات الدوام <b>" + Math.floor(totalMinutes / 60) + ":" + String(totalMinutes % 60).padStart(2, "0") + "</b></span></div>"
        : '<div class="ef-empty">مفيش حضور مسجل الشهر ده.</div>') + "</div>";

    /* ---- الراتب ---- */
    var pays = (hr.payroll || []).filter(function (p) { return String(p.employeeId) === String(e.id); })
      .sort(function (a, b) { return String(b.month).localeCompare(String(a.month)); });
    var pl = pays[0];
    /* القاعدة: الصافي = الإجمالي − الخصومات دايماً.
       بنجمع مكوّنات الخصم كلها (بأسماء الحقول المستخدمة في الباك-إند والواجهة)،
       ولو المكوّنات مش مسجلة بنستنتج الخصم من (الإجمالي − الصافي)،
       ولو الصافي نفسه مش مسجل بنحسبه. مفيش حالة يظهر فيها صافي مش مطابق. */
    var DED_KEYS = ["absenceDeduction", "lateDeduction", "insurance", "employeeInsurance", "tax", "incomeTax",
      "penalties", "loanDeduction", "otherDeductions", "martyrsFund"];
    var compDed = pl ? DED_KEYS.reduce(function (a, k) { return a + num(pl[k]); }, 0) : 0;
    var dedu = pl ? (compDed || num(pl.deductions)) : 0;
    var gross = pl ? num(pl.basic) + num(pl.allowances) + num(pl.overtime) + num(pl.bonus) : 0;
    var net = pl ? num(pl.net) : 0;
    if (pl && Math.abs(gross - dedu - net) > 0.02) {
      if (!dedu && gross && net) dedu = Math.max(0, gross - net);
      net = gross - dedu;
    }
    var payCard = '<div class="ef-card"><div class="ef-card-head">' + ICONS.wallet + "<h3>تفاصيل الراتب</h3>" +
      (pl ? '<a class="ef-more" href="#" data-act="print-payslip" data-id="' + esc(pl.id) + '">عرض كشف الراتب ←</a>' : "") + "</div>" +
      (pl ? '<div class="ef-money">' +
          '<div class="mrow"><span>الراتب الأساسي</span><b>' + esc(money(pl.basic)) + "</b></div>" +
          '<div class="mrow"><span>البدلات</span><b>' + esc(money(pl.allowances)) + "</b></div>" +
          (num(pl.overtime) ? '<div class="mrow"><span>وقت إضافي</span><b>' + esc(money(pl.overtime)) + "</b></div>" : "") +
          (num(pl.bonus) ? '<div class="mrow"><span>مكافآت</span><b>' + esc(money(pl.bonus)) + "</b></div>" : "") +
          '<div class="msep"></div>' +
          '<div class="mrow"><span>إجمالي الاستحقاق</span><b>' + esc(money(gross)) + "</b></div>" +
          '<div class="mrow"><span><b class="ef-eq">=</b> الخصومات</span><b>− ' + esc(money(dedu)) + "</b></div>" +
          '<div class="mtotal"><span>صافي الراتب</span><span>' + esc(money(net)) + "</span></div>" +
          '<div class="mrow" style="font-size:12px;color:var(--muted)"><span>' + esc(monthLabel(pl.month)) + " · " + esc(pl.status === "paid" ? "مدفوع" : "مسودة") + "</span><span></span></div>" +
        "</div>"
        : '<div class="ef-empty">مفيش مسير مرتب للموظف ده لسه.</div>') + "</div>";

    /* ---- المستندات ---- */
    var docs = (hr.documents || []).filter(function (d) { return String(d.employeeId) === String(e.id); })
      .sort(function (a, b) { return String(b.createdAt || "").localeCompare(String(a.createdAt || "")); }).slice(0, 4);
    var docsCard = '<div class="ef-card"><div class="ef-card-head">' + ICONS.doc + "<h3>المستندات</h3>" +
      '<a class="ef-more" href="#" data-act="new-doc" data-id="' + esc(e.id) + '">' + ICONS.plus + " رفع مستند</a></div>" +
      (docs.length
        ? '<div class="ef-docs">' + docs.map(function (d) {
            var kind = docKind(d);
            return '<div class="ef-doc"><div class="ico ' + kind.cls + '">' + kind.icon + '</div><div style="min-width:0">' +
              '<div class="nm truncate">' + esc(d.title || "مستند") + "</div>" +
              '<div class="mt">' + esc([kind.label, docSize(d), d.issuedAt ? fmtDate(d.issuedAt) : ""].filter(Boolean).join(" · ")) + "</div></div>" +
              (d.fileUrl ? '<a class="btn small" style="margin-inline-start:auto" href="' + esc(d.fileUrl) + '" target="_blank" rel="noopener">فتح</a>' : "") +
              "</div>";
          }).join("") + "</div>"
        : '<div class="ef-empty">مفيش مستندات مرفوعة على الملف ده.</div>') + "</div>";

    /* ---- سجل النشاط ---- */
    var acts = [];
    (hr.leaves || []).filter(function (l) { return String(l.employeeId) === String(e.id); }).slice(0, 2).forEach(function (l) {
      acts.push({ t: "طلب إجازة " + (TYPE_LABEL[l.type] || ""), d: String(l.fromDate || "").slice(0, 10), i: "cal" });
    });
    (hr.requests || []).filter(function (r) { return String(r.employeeId) === String(e.id); }).slice(0, 2).forEach(function (r) {
      acts.push({ t: "طلب: " + (r.subject || r.type || ""), d: String(r.createdAt || "").slice(0, 10), i: "bell" });
    });
    docs.slice(0, 2).forEach(function (d) { acts.push({ t: "مستند: " + (d.title || ""), d: String(d.createdAt || d.issuedAt || "").slice(0, 10), i: "doc" }); });
    if (pl) acts.push({ t: "مسير مرتب " + monthLabel(pl.month), d: String(pl.createdAt || "").slice(0, 10), i: "wallet" });
    acts = acts.filter(function (a) { return a.d; }).sort(function (a, b) { return b.d.localeCompare(a.d); }).slice(0, 4);
    var feedCard = '<div class="ef-card"><div class="ef-card-head">' + ICONS.bell + "<h3>سجل النشاط الأخير</h3></div>" +
      (acts.length
        ? '<div class="ef-feed">' + acts.map(function (a) {
            return '<div class="fi"><div class="dot">' + (ICONS[a.i] || ICONS.bell) + "</div><div><div class=\"tx\">" + esc(a.t) + '</div><div class="tm">' + esc(fmtDate(a.d)) + "</div></div></div>";
          }).join("") + "</div>"
        : '<div class="ef-empty">مفيش نشاط مسجل على الملف ده.</div>') + "</div>";

    var head = '<div class="ef-card"><div class="ef-head">' +
      '<div class="ef-photo-wrap"><div class="ef-photo">' + (e.photoUrl ? '<img src="' + esc(e.photoUrl) + '" alt="">' : esc(initials(e.name))) + "</div>" +
        (e.status === "active" ? '<i class="ef-dot" title="على رأس العمل"></i>' : "") + "</div>" +
      '<div class="ef-idbox"><div class="ef-name">' + esc(e.name || "") + "</div>" +
        '<div class="ef-role">' + esc([e.jobTitle, e.department].filter(Boolean).join(" · ") || "مش مسجل") + "</div>" +
        '<div class="ef-chips">' +
          '<span class="ef-chip ok"><i class="dot"></i>' + esc(EMP_STATUS[e.status] || "مش مسجل") + "</span>" +
          (e.code ? '<span class="ef-chip">الرقم الوظيفي <b style="margin-inline-start:4px">' + esc(e.code) + "</b></span>" : "") +
          (e.contractType ? '<span class="ef-chip">' + esc(e.contractType) + "</span>" : "") +
        "</div></div>" +
      '<div class="ef-head-actions">' +
        '<button class="btn small primary" data-act="edit-employee" data-id="' + esc(e.id) + '">تعديل الملف</button>' +
        '<button class="btn small" data-act="new-request" data-id="' + esc(e.id) + '">إرسال رسالة</button>' +
        '<button class="btn small" data-act="emp-more" data-id="' + esc(e.id) + '">…</button>' +
      "</div></div></div>";

    var html = '<div class="ef">' + head +
      '<div class="ef-row2">' + personal + job + "</div>" +
      '<div class="ef-row3">' + leaveCard + attCard + payCard + "</div>" +
      '<div class="ef-row-bottom">' + docsCard + feedCard + "</div>" +
      "</div>";
    return {
      title: "", crumb: "الموظفون / ملف الموظف", html: html,
      after: function () {
        if ((hr.documents || []).length) return;
        if (S.__efDocsLoaded) return;
        S.__efDocsLoaded = true;
        D.api({ action: "employeeDocuments", pin: S.pin, employeeId: e.id }).then(function (res) {
          var rows = (res && (res.documents || res.rows)) || [];
          if (!rows.length) return;
          hr.documents = (hr.documents || []).concat(rows);
          D.render();
        }).catch(function () {});
      }
    };
  }

  function install() {
    var D = window.D; if (!D) { setTimeout(install, 300); return; }
    if (D.__efInstalled) return;
    D.__efInstalled = true;
    D.VIEWS.employee = render;
  }
  install();
})();
