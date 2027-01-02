/* ============================================================
   مسار — المرحلة الخامسة: شاشات الرواتب بامتثال مصري
   تشغيل الشهر، اعتماد، ملف بنك، كشف راتب مفصّل، سلف،
   والأرقام القانونية كلها من Settings.
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  var S = D.S, esc = D.esc, num = D.num, money = D.money;
  var VIEWS = D.VIEWS, A = window.DashActions;

  var PAY_STATUS = { draft: "مسودة", approved: "معتمدة", paid: "مصروفة" };
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  function hr() { return S.hr || {}; }
  function arr(k) { var v = hr()[k]; return Object.prototype.toString.call(v) === "[object Array]" ? v : []; }
  function today() { return D.todayISO ? D.todayISO() : new Date().toISOString().slice(0, 10); }
  function month() { return String(S.payMonth || today().slice(0, 7)); }
  /* الكارت لازم يعرض قيمة دايماً — الصفر بيتكتب «0 ج.م» مش خلية فاضية */
  function m0(v) { return money(v) || "0 ج.م"; }
  function monthLabel(m) {
    var s = String(m || "");
    if (s.length < 7) return s;
    return MONTHS[Number(s.slice(5, 7)) - 1] + " " + s.slice(0, 4);
  }
  function lines(m) { return arr("payroll").filter(function (l) { return String(l.month) === String(m); }); }
  function emps() { return arr("employees").filter(function (e) { return String(e.status) === "active"; }); }
  function empById(id) { return arr("employees").filter(function (e) { return String(e.id) === String(id); })[0] || null; }
  function setting(key, fb) {
    var r = arr("settings").filter(function (x) { return String(x.key) === key; })[0];
    if (!r || r.value === "" || r.value === undefined || r.value === null) return fb;
    return r.value;
  }
  function currency() { return String(setting("payroll.currency", "EGP")); }
  function loans() { return arr("loans"); }
  function activeLoans() { return loans().filter(function (l) { return String(l.status) !== "closed"; }); }

  function reload() { return D.loadHr().then(function () { D.render(); }); }

  /* ---------- الشاشة الرئيسية ---------- */
  VIEWS.payroll = function () {
    var m = month();
    var rows = lines(m);
    var active = emps();
    var missing = active.filter(function (e) { return !rows.some(function (l) { return String(l.employeeId) === String(e.id); }); });
    var t = { gross: 0, insurance: 0, tax: 0, martyrs: 0, loan: 0, net: 0, absence: 0, other: 0, employer: 0, deduct: 0 };
    rows.forEach(function (l) {
      var g = lineGross(l);
      t.gross += g;
      t.insurance += num(l.employeeInsurance || l.insurance);
      t.tax += num(l.tax);
      t.martyrs += num(l.martyrsFund);
      t.loan += num(l.loanDeduction);
      t.absence += num(l.absenceDeduction);
      t.late = (t.late || 0) + num(l.lateDeduction);
      t.other += num(l.otherDeductions);
      t.net += num(l.net);
      t.employer += num(l.costToCompany) ? (num(l.costToCompany) - g) : (num(l.employerInsurance) || Math.round((num(l.insuranceBase) || num(l.basic) || g) * 18.75 / 100));
    });
    t.deduct = t.insurance + t.tax + t.martyrs + t.loan + t.absence + (t.late || 0) + t.other;
    t.employer += t.gross;
    var status = rows.length && rows.every(function (l) { return l.status === "paid"; }) ? "paid"
      : rows.length && rows.every(function (l) { return l.status === "approved" || l.status === "paid"; }) ? "approved" : "draft";

    var table = rows.length ? '<div class="table-wrap"><table class="data dense"><thead><tr>' +
      "<th>الموظف</th><th class=\"money\">الأساسي</th><th class=\"money\">البدلات</th><th class=\"money\">الإضافي</th>" +
      "<th class=\"money\">الإجمالي</th><th class=\"money\">الخصومات</th><th class=\"money\">التأمينات</th><th class=\"money\">الضريبة</th>" +
      "<th class=\"money\">الصافي</th><th class=\"money\">تكلفة الشركة</th><th>الحالة</th><th></th>" +
      "</tr></thead><tbody>" +
      rows.map(function (l) {
        var e = empById(l.employeeId);
        var ded = (num(l.employeeInsurance || l.insurance) + num(l.tax) + num(l.martyrsFund) + num(l.loanDeduction) + num(l.absenceDeduction) + num(l.lateDeduction) + num(l.otherDeductions));
        return '<tr data-act="pay-edit" data-id="' + esc(l.id) + '">' +
          '<td><div class="cell-name">' + esc(l.employeeName || (e ? e.name : "—")) +
            (isExit(l) ? ' <span class="badge warn">شهر خروج</span>' : "") + "</div>" +
            '<div class="cell-sub">' + esc(e ? (e.jobTitle || e.code || "") : "") + "</div></td>" +
          '<td class="money">' + esc(money(l.basic)) + "</td>" +
          '<td class="money">' + esc(money(l.allowances)) + "</td>" +
          '<td class="money">' + esc(money(l.overtime)) + "</td>" +
          '<td class="money strong">' + esc(money(lineGross(l))) + "</td>" +
          /* الخصومات زرار: أي محاسب بيجمع العمود بالقلم لازم يشوف البنود اللي جواه */
          '<td class="money"><button class="btn small ghost" type="button" data-act="pay-deduct" data-id="' + esc(l.id) + '">' + esc(money0(ded)) + "</button></td>" +
          '<td class="money">' + esc(money0(l.employeeInsurance || l.insurance)) + "</td>" +
          '<td class="money">' + esc(money0(l.tax)) + "</td>" +
          '<td class="money strong">' + esc(money(l.net)) + "</td>" +
          '<td class="money">' + esc(money(num(l.costToCompany) || (num(l.gross) + (num(l.employerInsurance) || Math.round((num(l.insuranceBase) || num(l.basic)) * 18.75 / 100))))) + "</td>" +
          '<td><span class="pill ' + (l.status === "paid" ? "ok" : l.status === "approved" ? "warn" : "") + '">' + esc(PAY_STATUS[l.status] || l.status || "مسودة") + "</span></td>" +
          '<td class="nowrap"><button class="btn small" data-act="print-payslip" data-id="' + esc(l.id) + '">التفاصيل</button></td></tr>';
      }).join("") + "</tbody></table></div>"
      : '<div class="empty"><strong>مفيش سطور رواتب لـ' + esc(monthLabel(m)) + "</strong>اضغط «تشغيل رواتب الشهر» وهيتولّد سطر لكل موظف نشط.</div>";

    /* شهر خروج: الموظف اللي آخر يوم عمله في الشهر ده — السطر معناه مختلف،
       ولازم المحاسب يشوفه قبل ما يفتكره غلط ويمسحه */
    var exits = rows.filter(isExit);
    var exitNote = exits.length
      ? '<div class="notice" style="margin-top:10px">خرج في ' + esc(monthLabel(m)) + ": " +
          exits.map(function (l) {
            var e2 = empById(l.employeeId) || {};
            var endD = String(e2.endDate || "").slice(0, 10);
            return '<b>' + esc(l.employeeName || e2.name || "") + "</b>" +
              (endD ? " — آخر يوم عمل " + esc(D.fmtDate(endD)) : "") +
              (num(l.workedDays) ? " · اشتغل " + esc(D.pl(num(l.workedDays), "يوم")) : "");
          }).join(" · ") +
          ". السطر مرتب جزئي، والتسوية (مكافأة + إجازات − سلف) بتتحسب من ملف الموظف." +
        "</div>"
      : "";
    var cards = '<div class="mobile-cards">' + rows.map(function (l) {
      var e = empById(l.employeeId);
      return '<div class="mobile-card" data-act="pay-edit" data-id="' + esc(l.id) + '">' +
        '<div class="mc-top"><span class="mc-name truncate">' + esc(l.employeeName || (e ? e.name : "—")) +
          (isExit(l) ? ' <span class="badge warn">شهر خروج</span>' : "") + "</span>" +
          '<span class="badge ' + (l.status === "paid" ? "ok" : l.status === "approved" ? "warn" : "") + '">' + esc(PAY_STATUS[l.status] || l.status) + "</span></div>" +
        '<div class="mc-meta"><span>الصافي ' + esc(money(l.net)) + "</span><span>إجمالي " + esc(money(lineGross(l))) + "</span></div>" +
        '<div class="file-actions"><button class="btn small" data-act="print-payslip" data-id="' + esc(l.id) + '">كشف الراتب</button></div></div>';
    }).join("") + "</div>";

    var tab = S.payTab || "run";
    var tabs = '<div class="file-actions" style="margin-bottom:12px">' +
      [["run", "رواتب الشهر"], ["loans", "السلف"], ["settings", "الأرقام القانونية"]].map(function (x) {
        return '<button class="btn small' + (tab === x[0] ? " active" : "") + '" data-act="pay-tab" data-id="' + x[0] + '">' + x[1] + "</button>";
      }).join("") + "</div>";

    var head = '<div class="card"><div class="card-head"><h2>مسير الرواتب</h2><span class="spacer"></span>' +
      '<select class="select" id="payMonth" style="max-width:190px" aria-label="شهر الرواتب">' +
        (function () {
          var out = "", d0 = new Date();
          for (var i = 0; i < 18; i++) {
            var dd = new Date(d0.getFullYear(), d0.getMonth() - i, 1);
            var iso = dd.getFullYear() + "-" + String(dd.getMonth() + 1).padStart(2, "0");
            out += '<option value="' + iso + '"' + (iso === m ? " selected" : "") + ">" + esc(monthLabel(iso)) + "</option>";
          }
          return out;
        })() + "</select>" +
      (D.canDo && !D.canDo("payroll.run") ? "" : '<button class="btn small primary" data-act="pay-run">تشغيل رواتب الشهر</button>') +
      '<button class="btn small" data-act="pay-more">المزيد</button></div>' +
      '<div class="result-line" style="justify-content:flex-start;gap:8px;flex-wrap:wrap">' +
        '<span class="badge">' + D.pl(rows.length, "سطر") + "</span>" +
        '<span class="badge ' + (status === "paid" ? "ok" : status === "approved" ? "warn" : "") + '">' + esc(PAY_STATUS[status]) + "</span>" +
        (missing.length ? '<span class="badge warn">' + D.pl(missing.length, "موظف") + " لسه ملوش سطر</span>" : "") +
      "</div>" +
      '<div class="kpi-strip">' +
        kpi("الموظفين", String(rows.length), "") +
        kpi("إجمالي الاستحقاق", m0(t.gross), "") +
        kpi("الخصومات", m0(t.deduct), "") +
        kpi("التأمينات", m0(t.insurance), "") +
        kpi("الضرائب", m0(t.tax), "") +
        kpi("صافي الرواتب", m0(t.net), "ok") +
        kpi("التكلفة على الشركة", m0(t.employer), "") +
      "</div>" +
      '<p class="small muted" style="margin-top:10px">العملة: <bdi dir="ltr">' + esc(currency()) + '</bdi> · الحساب على السيرفر: تأمينات على الأجر التأميني المحصور، ضريبة بشرائح سنوية بعد الإعفاء، وخصم الغياب من أيام العمل.</p>' +
      "</div>";

    var body;
    if (tab === "loans") body = loansView();
    else if (tab === "settings") body = paySettingsView();
    else body = '<div class="card"><div class="card-head"><h2>سطور الشهر</h2><span class="spacer"></span>' +
      '<button class="btn small" data-act="pay-csv">تصدير Excel</button>' +
      '<button class="btn small" data-act="pay-register">كشف الرواتب للطباعة</button></div>' + table + exitNote + cards + "</div>";

    return {
      title: "الرواتب",
      crumb: "امتثال مصري: تأمينات · ضريبة شرائح · صندوق شهداء · سلف",
      html: tabs + head + body,
      after: function () {
        var el = document.getElementById("payMonth");
        if (el) el.addEventListener("change", function () { S.payMonth = el.value; D.render(); });
      }
    };
  };

  function kpi(label, value, tone) {
    return '<div class="kpi' + (tone === "ok" ? " ok" : "") + '"><div class="kpi-label">' + esc(label) + "</div>" +
      '<div class="kpi-value">' + esc(value) + "</div></div>";
  }

  /* ---------- السلف ---------- */
  function loansView() {
    var rows = loans();
    var table = rows.length ? '<div class="table-wrap"><table class="data"><thead><tr>' +
      "<th>الموظف</th><th>المبلغ</th><th>الأقساط</th><th>القسط الشهري</th><th>مسدد</th><th>المتبقي</th><th>من شهر</th><th>الحالة</th><th></th>" +
      "</tr></thead><tbody>" + rows.map(function (l) {
        var e = empById(l.employeeId);
        return "<tr><td>" + esc(l.employeeName || (e ? e.name : "—")) + "</td>" +
          "<td>" + esc(money(l.amount)) + "</td><td>" + num(l.installments) + "</td>" +
          "<td>" + esc(money(l.monthlyDeduction)) + "</td><td>" + num(l.paidInstallments) + "</td>" +
          "<td>" + esc(money(l.remaining)) + "</td><td>" + esc(l.startMonth || "—") + "</td>" +
          '<td><span class="badge ' + (String(l.status) === "active" ? "warn" : "ok") + '">' + (String(l.status) === "active" ? "شغالة" : "خلصت") + "</span></td>" +
          '<td><button class="btn small danger" data-act="del-loan" data-id="' + esc(l.id) + '">حذف</button> ' +
            '<button class="btn small" data-act="form-for" data-id="loan|' + esc(l.id) + '|' + esc(l.employeeId) + '">نموذج</button></td></tr>';
      }).join("") + "</tbody></table></div>" : '<p class="small muted">مفيش سلف مسجلة.</p>';
    var cards = '<div class="mobile-cards">' + rows.map(function (l) {
      return '<div class="mobile-card"><div class="mc-top"><span class="mc-name">' + esc(l.employeeName || "") + "</span>" +
        '<span class="badge">' + esc(money(l.remaining)) + "</span></div>" +
        '<div class="mc-meta"><span>' + esc(money(l.monthlyDeduction)) + "/شهر</span><span>" + num(l.paidInstallments) + "/" + num(l.installments) + "</span></div>" +
        '<div class="file-actions"><button class="btn small danger" data-act="del-loan" data-id="' + esc(l.id) + '">حذف</button></div></div>';
    }).join("") + "</div>";
    return '<div class="card"><div class="card-head"><h2>السلف</h2><span class="spacer"></span>' +
      '<button class="btn small primary" data-act="new-loan">سلفة جديدة</button></div>' +
      '<p class="small muted">القسط بيتخصم تلقائيًا من راتب الشهر من تاريخ البداية، وبيتوقف لما الأقساط تخلص.</p>' + table + cards + "</div>";
  }

  A["new-loan"] = function () {
    var opts = emps().map(function (e) { return '<option value="' + esc(e.id) + '">' + esc(e.name) + "</option>"; }).join("");
    D.modal("<h2>سلفة جديدة</h2>" +
      '<div class="field"><label for="lnEmp">الموظف</label><select class="select" id="lnEmp">' + opts + "</select></div>" +
      '<div class="grid two" style="margin-top:10px">' +
        '<div class="field"><label for="lnAmount">المبلغ</label><input class="input" id="lnAmount" type="number" min="1"></div>' +
        '<div class="field"><label for="lnCount">عدد الأقساط</label><input class="input" id="lnCount" type="number" min="1" value="6"></div>' +
        '<div class="field"><label for="lnStart">تبدأ من شهر</label><input class="input" id="lnStart" type="month" value="' + esc(month()) + '"></div>' +
        '<div class="field"><label for="lnNote">ملاحظة</label><input class="input" id="lnNote"></div></div>' +
      '<div class="modal-foot"><button class="btn primary" data-act="save-loan">حفظ</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["save-loan"] = function () {
    function v(k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; }
    if (!v("lnAmount")) { D.toast("اكتب مبلغ السلفة", true); return; }
    D.api({ action: "saveLoan", pin: S.pin, loan: {
      employeeId: v("lnEmp"), amount: v("lnAmount"), installments: v("lnCount"),
      startMonth: v("lnStart"), note: v("lnNote")
    } }).then(function () { D.closeModal(); D.toast("اتسجلت السلفة"); reload(); })
      .catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["del-loan"] = function (id) {
    if (!window.confirm("تحذف السلفة؟")) return;
    D.api({ action: "deleteLoan", pin: S.pin, id: id }).then(function () { D.toast("اتحذفت"); reload(); })
      .catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  /* ---------- الأرقام القانونية ---------- */
  /* أرقام الرواتب بتتزرع في الشيت من الباك-إند أول مرة — بنطلبها لو مش موجودة */
  function payrollSettingRows() {
    var rows = arr("settings").filter(function (s) { return String(s.key).indexOf("payroll.") === 0; });
    if (!rows.length && !S.paySetBusy) {
      S.paySetBusy = true;
      D.api({ action: "payrollSettings", pin: S.pin }).then(function (res) {
        S.paySetBusy = false;
        if (res && res.settings && res.settings.length) {
          var others = arr("settings").filter(function (s) { return String(s.key).indexOf("payroll.") !== 0; });
          S.hr.settings = others.concat(res.settings);
          D.render();
        }
      }).catch(function () { S.paySetBusy = false; });
    }
    return rows;
  }

  /* شرائح التأخير: المعادلة بتتقيّم في الباك إند، والشاشة بتعرضها زي ما هي */
  /* شرائح التأخير مش جزء من hrData — ليها إجراء خاص (lateBrackets) */
  /* صفر في عمود فلوس بيتكتب 0.00 — الفراغ والشرطة بيخلوا المحاسب يشك في العمود */
  function money0(v) {
    var n = num(v);
    return new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + " ج.م";
  }

  /* سطر شهر خروج: الموظف اللي آخر يوم عمله في الشهر ده */
  function isExit(l) { return String(l && l.partial) === "1" || String(l && l.partial) === "true"; }

  function lateBracketRows() {
    if (!S.lateBr) S.lateBr = { list: null, busy: false };
    var st2 = S.lateBr;
    if (!st2.list && !st2.busy) {
      st2.busy = true;
      D.api({ action: "lateBrackets", pin: S.pin }).then(function (r) {
        st2.list = (r && r.brackets) || [];
        st2.busy = false;
        D.render();
      }).catch(function () { st2.list = []; st2.busy = false; D.render(); });
    }
    return st2.list || [];
  }
  /* نفس القارئ متاح للمعالج (خطوة الرواتب) عشان مفيش نسختين من الحقيقة */
  window.MasarLateBrackets = lateBracketRows;
  function lateBracketsCard() {
    var rows = lateBracketRows();
    var body = rows.length
      ? '<div class="table-wrap"><table class="data"><thead><tr><th>من دقيقة</th><th>لحد دقيقة</th><th>معادلة الخصم</th><th>يعني إيه</th><th>الحالة</th><th></th></tr></thead><tbody>' +
        rows.map(function (b) {
          return "<tr><td>" + num(b.fromMinute) + "</td>" +
            "<td>" + (num(b.toMinute) ? num(b.toMinute) : "ما فوق") + "</td>" +
            '<td><bdi dir="ltr">' + esc(b.formula || "—") + "</bdi></td>" +
            '<td class="small muted">' + esc(b.note || (b.formula ? "" : "بدون خصم")) + "</td>" +
            "<td>" + (String(b.active) === "false" ? '<span class="badge">موقوفة</span>' : '<span class="badge ok">شغالة</span>') + "</td>" +
            '<td class="nowrap"><button class="btn small" data-act="edit-late-bracket" data-id="' + esc(b.id) + '">تعديل</button> ' +
            '<button class="btn small danger" data-act="del-late-bracket" data-id="' + esc(b.id) + '">حذف</button></td></tr>';
        }).join("") + "</tbody></table></div>"
      : (window.MasarSetupHint ? window.MasarSetupHint("مفيش شرائح تأخير — أي تأخير دلوقتي بدون خصم", 3) : '<p class="small muted">مفيش شرائح — أي تأخير بدون خصم.</p>');
    return '<div class="card"><div class="card-head"><h2>شرائح التأخير</h2><span class="spacer"></span>' +
      '<button class="btn small primary" data-act="edit-late-bracket">شريحة جديدة</button></div>' +
      '<p class="small muted">كل شريحة ليها معادلة: <bdi dir="ltr">minutes * 0.5</bdi> نص دقيقة عن كل دقيقة، <bdi dir="ltr">minutes</bdi> دقيقة بدقيقة، ' +
      'أو <bdi dir="ltr">hourly * 0.25</bdi> بأجر الساعة. الشريحة اللي معادلاتها فاضية بتخصم صفر. الحساب في السيرفر، والمسير بيستخدم نفس النتيجة.</p>' +
      body + "</div>";
  }

  function paySettingsView() {
    var rows = payrollSettingRows().filter(function (s) {
      return s.key !== "payroll.minWage" && s.key !== "payroll.minWage.from";
    });
    /* الحد الأدنى للأجور: حقلين ظاهرين دايماً (القيمة + تاريخ السريان) حتى لو الإعداد
       مش متسجل بعد، عشان المستخدم يقدر يضبطه من غير ما يكتب مفتاح إعداد بيده. */
    function setVal(key, dflt) {
      var hit = arr("settings").filter(function (x) { return String(x.key) === key; })[0];
      return hit && hit.value !== undefined && hit.value !== "" ? hit.value : dflt;
    }
    var minWageCard = '<div class="card"><div class="card-head"><h2>الحد الأدنى للأجور</h2></div>' +
      '<div class="grid two">' +
        '<div class="field"><label for="minWageVal">الحد الأدنى للأجر (جنيه)</label>' +
          '<input class="input" id="minWageVal" type="number" min="0" step="1" data-setting="payroll.minWage" value="' + esc(setVal("payroll.minWage", "8500")) + '"></div>' +
        '<div class="field"><label for="minWageFrom">ساري من <span class="muted" style="font-size:12px">(يوم/شهر/سنة)</span></label>' +
          '<input class="input" id="minWageFrom" type="date" data-setting="payroll.minWage.from" value="' + esc(String(setVal("payroll.minWage.from", "2027-01-01")).slice(0, 10)) + '"></div>' +
      '</div>' +
      '<p class="small muted" style="margin:8px 0 0">السند: قرار المجلس القومي للأجور رقم 104/2026 — الوقائع المصرية العدد 290 في 27/12/2026. ' +
        'المقارنة بتتم على «الأجر» = الأساسي + البدلات (م.1(4) من قانون العمل 14/2025)، مش على الأساسي لوحده. ' +
        'غيّر القيمة والتاريخ لما يصدر قرار جديد، واضغط «حفظ التعديلات» تحت.</p></div>';
    return minWageCard + lateBracketsCard() + '<div class="card"><div class="card-head"><h2>الأرقام القانونية للرواتب</h2><span class="spacer"></span>' +
      '<button class="btn small primary" data-act="save-pay-settings">حفظ التعديلات</button></div>' +
      '<div class="notice" style="margin-bottom:12px"><b>محتاجة مراجعة من محاسب.</b> التأمينات وشرائح الضريبة والأجر التأميني بيتغيروا بقرارات وزارية — راجعهم كل يناير.</div>' +
      (rows.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الإعداد</th><th>القيمة</th><th>ملاحظة</th></tr></thead><tbody>' +
        rows.map(function (s) {
          return '<tr><td><div style="font-weight:700">' + esc(s.label || s.key) + '</div>' +
            '<div class="cell-sub"><bdi dir="ltr">' + esc(s.key) + "</bdi></div></td>" +
            '<td style="max-width:150px"><input class="input" data-setting="' + esc(s.key) + '" value="' + esc(s.value) + '"></td>' +
            '<td class="small muted">' + esc(s.note || "") + "</td></tr>";
        }).join("") + "</tbody></table></div>" : '<p class="small muted">مفيش إعدادات — شغّل الرواتب مرة عشان تتزرع.</p>') +
      '<div class="mobile-cards">' + rows.map(function (s) {
        return '<div class="mobile-card"><div class="mc-name">' + esc(s.label || s.key) + "</div>" +
          '<input class="input" data-setting="' + esc(s.key) + '" value="' + esc(s.value) + '"></div>';
      }).join("") + "</div>" +
      "</div>";
  }
  A["edit-late-bracket"] = function (id) {
    var b = lateBracketRows().filter(function (x) { return String(x.id) === String(id); })[0] || {};
    D.modal("<h2>" + (b.id ? "تعديل شريحة تأخير" : "شريحة تأخير جديدة") + "</h2>" +
      '<div class="grid two">' +
        '<div class="field"><label for="lbFrom">من دقيقة *</label><input class="input ltr" id="lbFrom" type="number" min="1" value="' + esc(b.fromMinute || "") + '"></div>' +
        '<div class="field"><label for="lbTo">لحد دقيقة (0 = ما فوق)</label><input class="input ltr" id="lbTo" type="number" min="0" value="' + esc(b.toMinute || 0) + '"></div>' +
      "</div>" +
      '<div class="field" style="margin-top:10px"><label for="lbFormula">معادلة الخصم (فاضية = بدون خصم)</label>' +
        '<input class="input ltr" id="lbFormula" value="' + esc(b.formula || "") + '" placeholder="minutes * 0.5"></div>' +
      '<p class="small muted">المتاح: <bdi dir="ltr">minutes</bdi> (دقايق التأخير)، <bdi dir="ltr">hourly</bdi> (أجر الساعة)، <bdi dir="ltr">daily</bdi> (أجر اليوم). العمليات: + - * / وأقواس.</p>' +
      '<div class="grid two" style="margin-top:10px">' +
        '<div class="field"><label for="lbNote">الوصف</label><input class="input" id="lbNote" value="' + esc(b.note || "") + '" placeholder="نص دقيقة عن كل دقيقة"></div>' +
        '<div class="field"><label for="lbActive">الحالة</label><select class="select" id="lbActive">' +
          '<option value="true"' + (String(b.active) !== "false" ? " selected" : "") + ">شغالة</option>" +
          '<option value="false"' + (String(b.active) === "false" ? " selected" : "") + ">موقوفة</option></select></div>" +
      "</div>" +
      '<div class="modal-foot"><button class="btn primary" data-act="save-late-bracket"' + (b.id ? ' data-id="' + esc(b.id) + '"' : "") + ">حفظ</button>" +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["save-late-bracket"] = function (id) {
    function v(k) { var el = document.getElementById(k); return el ? String(el.value || "").trim() : ""; }
    if (!v("lbFrom")) { D.toast("اكتب من دقيقة", true); return; }
    var payload = { fromMinute: v("lbFrom"), toMinute: v("lbTo") || 0, formula: v("lbFormula"), note: v("lbNote"), active: v("lbActive") };
    if (id) payload.id = id;
    D.api({ action: "saveLateBracket", pin: S.pin, bracket: payload }).then(function () {
      D.closeModal(); D.toast("اتحفظت الشريحة"); reload();
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["del-late-bracket"] = function (id) {
    if (!window.confirm("تحذف الشريحة؟")) return;
    D.api({ action: "deleteLateBracket", pin: S.pin, id: id }).then(function () { D.toast("اتحذفت"); reload(); })
      .catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  A["save-pay-settings"] = function () {
    var inputs = document.querySelectorAll("[data-setting]");
    var list = [];
    Array.prototype.forEach.call(inputs, function (el) { list.push({ key: el.getAttribute("data-setting"), value: el.value.trim() }); });
    if (!list.length) { D.toast("مفيش تعديلات", true); return; }
    D.api({ action: "saveSettings", pin: S.pin, settings: list }).then(function () {
      D.toast("اتحفظت " + list.length + " قيمة"); reload();
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  /* ---------- إجراءات الشهر ---------- */
  A["pay-tab"] = function (id) { S.payTab = id; D.render(); };

  /* إجراءات المسير الثانوية في نافذة واحدة بدل صف أزرار طويل */
  A["pay-more"] = function () {
    D.modal("<h2>إجراءات مسير الشهر</h2>" +
      '<div class="stack" style="gap:8px">' +
        (D.canDo && !D.canDo("payroll.approve") ? "" : '<button class="btn" data-act="pay-approve">اعتماد المسير</button>') +
        '<button class="btn" data-act="pay-paid">تم الصرف</button>' +
        '<button class="btn" data-act="pay-bank">ملف البنك</button>' +
        '<button class="btn" data-act="close-modal">إغلاق</button>' +
      "</div>");
  };

  /* «السلف» في القائمة كان بيقع على نظرة عامة لأن مفيش VIEWS.loans.
     بقى يفتح شاشة الرواتب على تاب السلف مباشرةً — نفس الشاشة، نفس الأكشنز. */
  VIEWS.loans = function () {
    S.payTab = "loans";
    var fn = window.MasarLegacyPayroll || VIEWS.payroll;
    var v = fn();
    /* الشاشة نفسها هي شاشة الرواتب بتاب «السلف» — العنوان لازم يقول السلف */
    v.title = "السلف";
    return v;
  };

  A["pay-run"] = function () {
    var m = month();
    if (!window.confirm("تشغيل رواتب " + monthLabel(m) + " لكل الموظفين النشطين؟ السطور الموجودة مش هتتغير.")) return;
    D.api({ action: "runPayroll", pin: S.pin, month: m }).then(function (res) {
      D.toast("اتعمل " + (res.created || 0) + " سطر لـ" + monthLabel(m) + " (موجود قبل كده " + (res.skipped || 0) + ")");
      reload();
    }).catch(function (e) { D.toast(e.message || "تعذّر التشغيل", true); });
  };

  A["pay-approve"] = function () {
    var m = month();
    if (!window.confirm("اعتماد رواتب " + monthLabel(m) + "؟ بعد الاعتماد السطور مش هتتعدل.")) return;
    D.api({ action: "approvePayroll", pin: S.pin, month: m, status: "approved" }).then(function () {
      D.toast("اتعتمدت رواتب " + monthLabel(m)); reload();
    }).catch(function (e) { D.toast(e.message || "تعذّر الاعتماد", true); });
  };
  A["pay-paid"] = function () {
    var m = month();
    if (!window.confirm("تسجيل صرف رواتب " + monthLabel(m) + "؟")) return;
    D.api({ action: "approvePayroll", pin: S.pin, month: m, status: "paid" }).then(function () {
      D.toast("اتسجل الصرف"); reload();
    }).catch(function (e) { D.toast(e.message || "تعذّر التسجيل", true); });
  };

  A["pay-bank"] = function () {
    var m = month();
    D.api({ action: "bankFile", pin: S.pin, month: m }).then(function (res) {
      var blob = new Blob(["\uFEFF" + (res.content || "")], { type: "text/csv;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = res.filename || ("masar-payroll-" + m + ".csv");
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      /* الصفوف اللي مفيهاش حساب سليم بتتستثنى — لازم تبان للمستخدم مش تتحوّل بصمت */
      D.toast(res.note || ("اتنزّل ملف البنك (" + (res.count || 0) + " تحويل)"), Number(res.excludedCount || 0) > 0);
    }).catch(function (e) { D.toast(e.message || "مفيش سطور معتمدة للشهر ده", true); });
  };

  /* ---------- تعديل سطر راتب ---------- */
  A["pay-edit"] = function (id) {
    var l = lines(month()).filter(function (x) { return String(x.id) === String(id); })[0]
      || arr("payroll").filter(function (x) { return String(x.id) === String(id); })[0];
    if (!l) return;
    var e = empById(l.employeeId);
    var locked = l.status === "approved" || l.status === "paid";
    function f(label, key, val, ro) {
      return '<div class="field"><label for="p_' + key + '">' + label + "</label>" +
        '<input class="input" id="p_' + key + '" type="number" value="' + esc(val === undefined || val === null ? 0 : val) + '"' + (ro ? " disabled" : "") + "></div>";
    }
    D.modal("<h2>" + esc(l.employeeName || (e ? e.name : "")) + " — " + esc(monthLabel(l.month)) + "</h2>" +
      (locked ? '<div class="hint-box" style="margin-bottom:10px">السطر معتمد/مصروف — مش بيتعدل. اعمل تسوية بدل التعديل.</div>' : "") +
      '<div class="grid two">' + f("الأساسي", "basic", l.basic, locked) + f("البدلات", "allow", l.allowances, locked) +
        f("أجر إضافي", "ot", l.overtime, locked) + f("مكافأة", "bonus", l.bonus, locked) +
        f("خصومات أخرى", "other", l.otherDeductions, locked) + f("خصم سلفة", "loan", l.loanDeduction, locked) + "</div>" +
      '<div class="hint-box" style="margin-top:10px">التأمينات والضريبة وصندوق الشهداء وخصم الغياب بيتحسبوا على السيرفر من الأرقام القانونية في الإعدادات.</div>' +
      '<div class="modal-foot"><button class="btn" data-act="print-payslip" data-id="' + esc(l.id) + '">كشف الراتب</button>' +
      (locked ? "" : '<button class="btn primary" data-act="save-pay-line" data-id="' + esc(l.id) + '">حفظ وإعادة حساب</button>') +
      '<button class="btn" data-act="close-modal">إغلاق</button></div>');
  };
  A["save-pay-line"] = function (id) {
    var l = arr("payroll").filter(function (x) { return String(x.id) === String(id); })[0];
    if (!l) return;
    function v(k, fb) { var el = document.getElementById("p_" + k); return el ? el.value.trim() : fb; }
    D.api({ action: "savePayroll", pin: S.pin, line: {
      id: l.id, month: l.month, employeeId: l.employeeId, employeeName: l.employeeName,
      basic: v("basic", l.basic), allowances: v("allow", l.allowances),
      overtime: v("ot", l.overtime), bonus: v("bonus", l.bonus),
      otherDeductions: v("other", l.otherDeductions), loanDeduction: v("loan", l.loanDeduction),
      absenceDeduction: l.absenceDeduction
    } }).then(function () { D.closeModal(); D.toast("اتحسب السطر من جديد"); reload(); })
      .catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  /* الإجمالي مش مخزّن في كل سطر مسير — بنحسبه من بنود السطر بدل ما نعرض/نطبع خانة فاضية */
  function lineGross(l) {
    l = l || {};
    return num(l.gross) || (num(l.basic) + num(l.allowances) + num(l.overtime) + num(l.bonus));
  }

  /* ---------- كشف الراتب المفصّل ---------- */
  /* بنود الخصم لسطر واحد — مجموعها لازم يساوي عمود «الخصومات» بالهللة */
  A["pay-deduct"] = function (id) {
    var l = arr("payroll").filter(function (x) { return String(x.id) === String(id); })[0];
    if (!l) return;
    var parts = [
      ["غياب", num(l.absenceDeduction), num(l.absentDays) ? D.pl(num(l.absentDays), "يوم") + " غياب" : ""],
      ["تأخير", num(l.lateDeduction), num(l.lateMinutes) ? num(l.lateMinutes) + " دقيقة" : ""],
      ["تأمينات (حصة العامل)", num(l.employeeInsurance || l.insurance), num(l.insuranceBase) ? "على أجر تأميني " + money0(num(l.insuranceBase)) : ""],
      ["ضريبة دخل", num(l.tax), ""],
      ["صندوق الشهداء", num(l.martyrsFund), ""],
      ["سلفة", num(l.loanDeduction), ""],
      ["خصومات أخرى (جزاءات)", num(l.otherDeductions), ""]
    ];
    var total = parts.reduce(function (a, x) { return a + x[1]; }, 0);
    D.modal("<h2>بنود الخصم — " + esc(l.employeeName || "") + "</h2>" +
      '<p class="small muted">' + esc(monthLabel(l.month)) + "</p>" +
      '<div class="table-wrap"><table class="data"><thead><tr><th>البند</th><th class="money">المبلغ</th></tr></thead><tbody>' +
        parts.map(function (x) {
          return "<tr><td>" + esc(x[0]) + (x[2] ? '<div class="cell-sub">' + esc(x[2]) + "</div>" : "") +
            '</td><td class="money">' + esc(money0(x[1])) + "</td></tr>";
        }).join("") +
        '<tr><td><b>الإجمالي</b></td><td class="money"><b>' + esc(money0(total)) + "</b></td></tr>" +
      "</tbody></table></div>" +
      '<div class="stack" style="gap:8px;margin-top:10px"><button class="btn" data-act="print-payslip" data-id="' + esc(l.id) + '">كشف الراتب كامل</button>' +
      '<button class="btn" data-act="close-modal">إغلاق</button></div>');
  };

  A["print-payslip"] = function (id) {
    var l = arr("payroll").filter(function (x) { return String(x.id) === String(id); })[0];
    if (!l) return;
    var e = empById(l.employeeId);
    D.api({ action: "payslip", month: l.month, employeeId: l.employeeId }).then(function (slip) {
      openSlip(slip, l, e);
    }).catch(function () {
      /* لو الباك-إند لسه قديم، بنطبع من بيانات السطر نفسه */
      openSlip(null, l, e);
    });
  };

  function deptLabel(v) {
    if (!v) return "";
    var deps = (D.S.hr || {}).departments || [];
    var hit = deps.filter(function (d) { return String(d.id) === String(v); })[0];
    return hit ? String(hit.name || "") : String(v);
  }

  /* ---------- كشف الرواتب الكامل على نفس ترويسة الخطابات ---------- */
  function registerHTML(lines, m) {
    function setting(key) {
      var row = ((D.S.hr || {}).settings || []).filter(function (x) { return String(x.key) === key; })[0];
      return row ? String(row.value || "") : "";
    }
    var legal = setting("company.name") || ((window.MASAR_CONFIG && MASAR_CONFIG.companyName) || "مسار");
    var brandEn = setting("company.brandName") || setting("company.nameEn") || "";
    /* الريجستر 16 عمود: الأرقام لوحدها والعملة في الترويسة — الحروف بتاكل عرض العمود */
    function amt(v) {
      return new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num(v) || 0);
    }
    var cols = [
      ["الموظف", function (l) { return l.employeeName || ""; }, "text"],
      ["الكود", function (l) { return (empById(l.employeeId) || {}).code || ""; }, "text"],
      ["الأساسي", function (l) { return l.basic; }, "num"],
      ["البدلات", function (l) { return l.allowances; }, "num"],
      ["إضافي", function (l) { return l.overtime; }, "num"],
      ["مكافأة", function (l) { return l.bonus; }, "num"],
      ["إجمالي", function (l) { return lineGross(l); }, "num"],
      ["غياب", function (l) { return l.absenceDeduction; }, "num"],
      ["تأخير", function (l) { return l.lateDeduction; }, "num"],
      ["تأمينات", function (l) { return l.employeeInsurance || l.insurance; }, "num"],
      ["ضريبة", function (l) { return l.tax; }, "num"],
      ["شهداء", function (l) { return l.martyrsFund; }, "num"],
      ["سلفة", function (l) { return l.loanDeduction; }, "num"],
      ["خصم آخر", function (l) { return l.otherDeductions; }, "num"],
      /* مجموع الخصومات: الإجمالي − المجموع = الصافي، والمحاسب يقدر يجمع بالورقة */
      ["إجمالي الخصومات", function (l) {
        return num(l.absenceDeduction) + num(l.lateDeduction) + num(l.employeeInsurance || l.insurance) +
          num(l.tax) + num(l.martyrsFund) + num(l.loanDeduction) + num(l.otherDeductions);
      }, "num"],
      ["الصافي", function (l) { return l.net; }, "num"]
    ];
    var totals = {};
    cols.forEach(function (c, i) {
      if (c[2] !== "num") return;
      totals[i] = lines.reduce(function (a, l) { return a + (num(c[1](l)) || 0); }, 0);
    });
    var head = "<tr>" + cols.map(function (c) { return "<th>" + esc(c[0]) + "</th>"; }).join("") + "</tr>";
    var body = lines.map(function (l) {
      return "<tr>" + cols.map(function (c, i) {
        return "<td" + (c[2] === "num" ? ' class="n"' : "") + ">" + esc(c[2] === "num" ? amt(c[1](l)) : c[1](l)) + "</td>";
      }).join("") + "</tr>";
    }).join("");
    var totalRow = "<tr class='tot'>" + cols.map(function (c, i) {
      if (i === 0) return "<td>الإجمالي (" + lines.length + ")</td>";
      if (c[2] !== "num") return "<td></td>";
      return '<td class="n">' + esc(amt(totals[i])) + "</td>";
    }).join("") + "</tr>";

    var html = "<!doctype html><html lang='ar-EG' dir='rtl'><head><meta charset='utf-8'>" +
      "<title>كشف رواتب — " + esc(monthLabel(m)) + "</title><style>" + D.brandVars() +
      "@page{size:A4 landscape;margin:12mm}" +
      "body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:#12211f;margin:0;background:#fff;font-size: 12px}" +
      ".sheet{max-width:100%;margin:0 auto}" +
      ".head{display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid var(--brand);padding-bottom:10px;margin-bottom:12px}" +
      ".brand{display:flex;align-items:center;gap:10px}.mark{width:34px;height:34px;border-radius:9px;background:var(--brand);color:#fff;display:grid;place-items:center;font-weight:800}" +
      ".brand b{font-size:15px}.brand span{display:block;font-size: 12px;color:#6b7c79}" +
      ".title{font-size:14px;font-weight:800;color:var(--brand)}" +
      /* الريجستر 16 عمود: عرض الورقة الأفقي 273مم، فالجداول بتاخد 10.5px
         وحشو 4px عشان ما يطلعش عمود بره الورقة */
      "table{width:100%;border-collapse:collapse;table-layout:fixed}th{background:#f1f7f5;text-align:right;padding:4px 3px;border:1px solid #dbe7e4;font-size:12px;font-weight:700;line-height:1.25}" +
      "td{padding:4px 3px;border:1px solid #dbe7e4;font-size:12px;line-height:1.3}td.n{text-align:left;white-space:nowrap;font-variant-numeric:tabular-nums}" +
      "tr.tot td{font-weight:800;background:#f8fbfa}" +
      ".sign{margin-top:22px;display:flex;justify-content:space-between;font-size: 12px;color:#41524f}" +
      ".sign div{width:30%;border-top:1px solid #9fb3ae;padding-top:6px;text-align:center}" +
      ".foot{margin-top:12px;border-top:1px solid #dbe7e4;padding-top:6px;font-size: 12px;color:#6b7c79;display:flex;justify-content:space-between}" +
      "</style></head><body><div class='sheet'>" +
      "<div class='head'><div class='brand'><div class='mark'>" + esc(String(legal).trim().charAt(0) || "م") + "</div><div><b>" + esc(legal) +
        "</b><span>" + esc(brandEn || "مسار") + "</span></div></div>" +
      "<div class='title'>كشف رواتب — " + esc(monthLabel(m)) +
        "<div style='font-size:12px;font-weight:400;color:#6b7c79'>كل المبالغ بـ " + esc(currency()) + "</div></div></div>" +
      "<table><thead>" + head + "</thead><tbody>" + body + totalRow + "</tbody></table>" +
      "<div class='sign'><div>أعدّه: الموارد البشرية</div><div>اعتمده: مدير الموارد البشرية</div><div>اعتماد المالية</div></div>" +
      "<div class='foot'><span>" + esc(legal) + (brandEn ? " — " + esc(brandEn) : "") + "</span><span>طُبع في " + esc(D.fmtDate(today())) + "</span></div>" +
      "</div></body></html>";

    var w = window.open("", "_blank");
    if (!w) { D.toast("المتصفح منع فتح نافذة الطباعة", true); return; }
    w.document.open(); w.document.write(html); w.document.close(); w.focus();
    setTimeout(function () { try { w.print(); } catch (err) {} }, 500);
  }

  A["pay-register"] = function () {
    var m = month();
    var rows = lines(m);
    if (!rows.length) { D.toast("مفيش سطور في الشهر ده", true); return; }
    registerHTML(rows, m);
  };

  function openSlip(slip, l, e) {
    function setting(key) {
      var row = ((D.S.hr || {}).settings || []).filter(function (x) { return String(x.key) === key; })[0];
      return row ? String(row.value || "") : "";
    }
    var brand = setting("company.name") ||
      ((window.MASAR_CONFIG && MASAR_CONFIG.companyName) ? String(MASAR_CONFIG.companyName).split(/\s*[–-]\s*/)[0] : "مسار");
    var brandSub = setting("company.brandName") || setting("company.nameEn") || "كشف راتب";
    var cur = slip && slip.currency ? slip.currency : currency();
    var snapItems = [];
    try { snapItems = JSON.parse(l.itemsJson || "[]") || []; } catch (e) { snapItems = []; }
    var earnings = slip ? slip.earnings : (snapItems.length
      ? snapItems.map(function (it) { return { label: it.name, amount: num(it.amount) }; })
        .concat(num(l.overtime) ? [{ label: "أجر إضافي", amount: num(l.overtime) }] : [])
        .concat(num(l.bonus) ? [{ label: "مكافأة", amount: num(l.bonus) }] : [])
      : [
        { label: "الراتب الأساسي", amount: num(l.basic) },
        { label: "بدلات", amount: num(l.allowances) },
        { label: "أجر إضافي", amount: num(l.overtime) },
        { label: "مكافأة", amount: num(l.bonus) }
      ]);
    var deductions = slip ? slip.deductions : [
      { label: "غياب", amount: num(l.absenceDeduction) },
      { label: "تأخير" + (num(l.lateMinutes) ? " (" + num(l.lateMinutes) + " دقيقة)" : ""), amount: num(l.lateDeduction) },
      { label: "تأمينات", amount: num(l.employeeInsurance || l.insurance) },
      { label: "ضريبة دخل", amount: num(l.tax) },
      { label: "صندوق الشهداء", amount: num(l.martyrsFund) },
      { label: "سلفة", amount: num(l.loanDeduction) },
      { label: "خصومات أخرى", amount: num(l.otherDeductions) }
    ];
    var gross = slip ? (num(slip.gross) || lineGross(l)) : lineGross(l);
    var ded = slip ? num(slip.totalDeductions) : (num(l.absenceDeduction) + num(l.lateDeduction) + num(l.employeeInsurance || l.insurance) + num(l.tax) + num(l.martyrsFund) + num(l.loanDeduction) + num(l.otherDeductions));
    var net = slip ? num(slip.net) : num(l.net);
    var emp = (slip && slip.employee) || {};
    /* كل بند بيظهر، وحتى الصفر بيتطبع 0.00 ج.م — سطر فاضي بيبان كأن قيمة ضايعة */
    function amt(v) { return num(v) ? money(v) : "0.00 ج.م"; }
    function rows(list) {
      return list.map(function (x) {
        return "<tr><td>" + esc(x.label) + "</td><td>" + esc(amt(x.amount)) + "</td></tr>";
      }).join("");
    }
    var html = "<!doctype html><html lang='ar-EG' dir='rtl'><head><meta charset='utf-8'>" +
      "<title>كشف راتب — " + esc(emp.name || l.employeeName || "") + " — " + esc(monthLabel(l.month)) + "</title>" +
      "<style>" + D.brandVars() + "@page{size:A4;margin:14mm}body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:#12211f;margin:0;background:#fff}" +
      ".slip{max-width:720px;margin:0 auto}.head{display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid var(--brand);padding-bottom:12px;margin-bottom:18px}" +
      ".brand{display:flex;align-items:center;gap:10px}.mark{width:38px;height:38px;border-radius:10px;background:var(--brand);color:#fff;display:grid;place-items:center;font-weight:800;font-size:18px}" +
      ".brand b{font-size:18px}.brand span{display:block;font-size:12px;color:#6b7c79}.title{font-size:15px;font-weight:800;color:var(--brand)}" +
      ".meta{display:grid;grid-template-columns:1fr 1fr;gap:6px 18px;font-size:13px;margin-bottom:16px}" +
      ".meta div{display:flex;justify-content:space-between;border-bottom:1px dotted #d8e3e0;padding:4px 0}" +
      "table{width:100%;border-collapse:collapse;font-size:13px;margin-bottom:12px}th{background:#f1f7f5;text-align:right;padding:8px;border:1px solid #dbe7e4;font-size:12.5px}" +
      "td{padding:8px;border:1px solid #dbe7e4}tr.strong td{font-weight:800;background:#f8fbfa}" +
      ".net{display:flex;justify-content:space-between;background:var(--brand);color:#fff;padding:12px 14px;border-radius:10px;font-size:16px;font-weight:800;margin-top:6px}" +
      ".sign{margin-top:34px;display:flex;justify-content:space-between;font-size:12px;color:#41524f}.sign div{width:45%;border-top:1px solid #9fb3ae;padding-top:6px;text-align:center}" +
      ".foot{margin-top:22px;font-size: 12px;color:#6b7c79;display:flex;justify-content:space-between;border-top:1px solid #dbe7e4;padding-top:10px}</style></head><body><div class='slip'>" +
      "<div class='head'><div class='brand'><div class='mark'>" + esc(String(brand).trim().charAt(0) || "م") + "</div><div><b>" + esc(brand) + "</b><span>" + esc(brandSub) + "</span></div></div>" +
      "<div class='title'>" + esc(monthLabel(l.month)) + "</div></div>" +
      "<div class='meta'>" +
        "<div><span>الموظف</span><b>" + esc(emp.name || l.employeeName || "—") + "</b></div>" +
        "<div><span>الكود</span><b>" + esc(emp.code || (e ? e.code : "") || "—") + "</b></div>" +
        "<div><span>المسمى الوظيفي</span><b>" + esc(emp.jobTitle || (e ? e.jobTitle : "") || "—") + "</b></div>" +
        "<div><span>الإدارة</span><b>" + esc(deptLabel(emp.department) || deptLabel(e && e.department) || "—") + "</b></div>" +
        "<div><span>رقم التأمين</span><b>" + esc(emp.insuranceNo || (e ? e.insuranceNo : "") || "—") + "</b></div>" +
        "<div><span>العملة</span><b>" + esc(cur) + "</b></div>" +
      "</div>" +
      "<table><thead><tr><th colspan='2'>المستحقات</th></tr></thead><tbody>" + rows(earnings) +
        "<tr class='strong'><td>إجمالي المستحقات</td><td>" + esc(amt(gross)) + "</td></tr></tbody></table>" +
      "<table><thead><tr><th colspan='2'>الاستقطاعات</th></tr></thead><tbody>" + rows(deductions) +
        "<tr class='strong'><td>إجمالي الاستقطاعات</td><td>" + esc(amt(ded)) + "</td></tr></tbody></table>" +
      "<div class='net'><span>الصافي المستحق</span><span>" + esc(amt(net)) + "</span></div>" +
      /* شهر خروج: الكشف لازم يقول إن ده مرتب جزئي، وإلا يبان كأنه خصم كبير */
      ((String(l.partial) === "1" || String(l.partial) === "true")
        ? "<p style='font-size: 12px;color:#8a5a00;margin-top:8px'>شهر خروج — مرتب جزئي على " + esc(D.pl(num(l.workedDays), "يوم عمل")) +
          " من " + esc(num(l.workDays) || 26) + ". الباقي (مكافأة نهاية الخدمة وبدل الإجازات) في كشف التسوية.</p>"
        : "") +
      (slip && num(slip.employerInsurance) ? "<p style='font-size: 12px;color:#6b7c79;margin-top:8px'>حصة صاحب العمل في التأمينات (مش من الراتب): " + esc(money(slip.employerInsurance)) + "</p>" : "") +
      /* أيام الفترة ظاهرة: غياب / إجازة مدفوعة / بدون أجر — عشان الخصم يبقى مفهوم سطر بسطر */
      ((num(l.absentDays) || num(l.paidLeaveDays) || num(l.unpaidLeaveDays))
        ? "<p style='font-size: 12px;color:#41524f;margin-top:8px'>أيام الفترة" +
          (l.periodFrom && l.periodTo ? " (" + esc(l.periodFrom) + " → " + esc(l.periodTo) + ")" : "") + ": " +
          "غياب " + esc(num(l.absentDays) || 0) + " · إجازة مدفوعة " + esc(num(l.paidLeaveDays) || 0) +
          " · إجازة بدون أجر " + esc(num(l.unpaidLeaveDays) || 0) + "</p>"
        : "") +
      "<div class='sign'><div>توقيع الموظف</div><div>الموارد البشرية</div></div>" +
      "<div class='foot'><span>صادر في " + esc(D.fmtDate(today())) + "</span><span>" + esc(brand) + "</span></div>" +
      "</div></body></html>";
    var w = window.open("", "_blank");
    if (!w) { D.toast("المتصفح منع فتح نافذة الطباعة", true); return; }
    w.document.open(); w.document.write(html); w.document.close(); w.focus();
    setTimeout(function () { try { w.print(); } catch (err) {} }, 500);
  }

  window.PayrollViews = VIEWS;
})();
