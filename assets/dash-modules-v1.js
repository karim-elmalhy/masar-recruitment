/* ============================================================
   مسار — شاشات الموديولات (دفعة 1)
   • تفاصيل الرواتب   (بيانات Payroll الحقيقية + كشف الراتب)
   • الهيكل التنظيمي   (الإدارات والمناصب من Departments + Employees)
   • التأهيل           (المرشحين اللي وصلوا لمرحلة التعيين)
   • الخدمة الذاتية    (مدخل بوابة الموظف والمدير)
   • العهد والأصول     (محتاجة جداول في الباك-إند — مفيش بيانات وهمية)
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  if (!D) return;
  var S = D.S, esc = D.esc, num = D.num, money = D.money, fmtDate = D.fmtDate;
  var VIEWS = D.VIEWS;
  var A = window.DashActions || (window.DashActions = {});

  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  function hr() { return S.hr || {}; }
  function arr(k) { var v = hr()[k]; return Object.prototype.toString.call(v) === "[object Array]" ? v : []; }
  function curMonth() { return String(S.payMonth || new Date().toISOString().slice(0, 7)); }
  function monthLabel(m) {
    var s = String(m || "");
    if (s.length < 7) return s;
    return MONTHS[Number(s.slice(5, 7)) - 1] + " " + s.slice(0, 4);
  }
  function prevMonth(m) {
    var y = Number(String(m).slice(0, 4)), mo = Number(String(m).slice(5, 7)) - 1;
    var d = new Date(y, mo - 1, 1);
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2);
  }
  function employees() { return arr("employees"); }
  function empById(id) {
    return employees().filter(function (e) { return String(e.id) === String(id); })[0] || null;
  }
  function depts() { return arr("departments"); }
  function activeEmps() { return employees().filter(function (e) { return String(e.status) !== "ended"; }); }
  function num0(v) { var n = num(v); return isNaN(n) ? 0 : n; }

  function notYet(title, why, items) {
    return {
      title: title,
      crumb: "لسه مش مبنية",
      html: '<div class="card"><div class="card-head"><h2>' + esc(title) + '</h2><span class="badge warn">محتاجة جداول في الباك-إند</span></div>' +
        '<p>' + esc(why) + "</p>" +
        '<ul style="line-height:2;margin-top:8px">' + (items || []).map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" +
        '<p class="small muted" style="margin-top:12px">مفيش بيانات وهمية هنا عن قصد: الشاشة بتظهر لما يكون ليها تخزين حقيقي في الشيت.</p></div>'
    };
  }

  /* ============================================================
     1) تفاصيل الرواتب — كل مكوّن في سطر، والفرق عن الشهر اللي فات
     ============================================================ */
  VIEWS.payslips = function () {
    var m = curMonth(), pm = prevMonth(m);
    var rows = arr("payroll").filter(function (l) { return String(l.month) === m; });
    if (S.empFocus) rows = rows.filter(function (l) { return String(l.employeeId) === String(S.empFocus); });
    var prevRows = arr("payroll").filter(function (l) { return String(l.month) === pm; });
    var prevByEmp = {};
    prevRows.forEach(function (l) { prevByEmp[String(l.employeeId)] = num0(l.net); });

    var t = { gross: 0, ded: 0, net: 0 };
    rows.forEach(function (l) {
      t.gross += num0(l.gross) || (num0(l.basic) + num0(l.allowances) + num0(l.overtime) + num0(l.bonus));
      t.ded += num0(l.absenceDeduction) + num0(l.employeeInsurance || l.insurance) + num0(l.tax) +
        num0(l.martyrsFund) + num0(l.loanDeduction) + num0(l.otherDeductions);
      t.net += num0(l.net);
    });

    function deltaCell(l) {
      var prev = prevByEmp[String(l.employeeId)];
      if (prev === undefined) return '<span class="small muted">أول شهر</span>';
      var d = num0(l.net) - prev;
      if (!d) return '<span class="small muted">ثابت</span>';
      var up = d > 0;
      return '<span class="badge ' + (up ? "ok" : "bad") + '" dir="ltr">' + (up ? "+" : "−") + esc(money(Math.abs(d))) + "</span>";
    }

    var body = rows.length
      ? '<div class="table-wrap"><table class="data" id="slipTable"><thead><tr>' +
          "<th>الموظف</th><th>الأساسي</th><th>البدلات</th><th>إضافي/مكافأة</th><th>الإجمالي</th>" +
          "<th>غياب</th><th>تأمينات</th><th>ضريبة</th><th>سلفة</th><th>الصافي</th><th>مقابل الشهر اللي فات</th><th></th>" +
          "</tr></thead><tbody>" +
          rows.map(function (l) {
            var e = empById(l.employeeId);
            return '<tr data-slip-row="1">' +
              '<td><div style="font-weight:700">' + esc(l.employeeName || (e ? e.name : "—")) + "</div>" +
                '<div class="small muted">' + esc(e ? (e.code || "") + (e.jobTitle ? " · " + e.jobTitle : "") : "") + "</div></td>" +
              "<td>" + esc(money(l.basic)) + "</td><td>" + esc(money(l.allowances)) + "</td>" +
              "<td>" + esc(money(num0(l.overtime) + num0(l.bonus))) + "</td>" +
              '<td style="font-weight:700">' + esc(money(num0(l.gross) || (num0(l.basic) + num0(l.allowances) + num0(l.overtime) + num0(l.bonus)))) + "</td>" +
              "<td>" + esc(money(l.absenceDeduction)) + "</td><td>" + esc(money(l.employeeInsurance || l.insurance)) + "</td>" +
              "<td>" + esc(money(l.tax)) + "</td><td>" + esc(money(l.loanDeduction)) + "</td>" +
              '<td style="font-weight:800">' + esc(money(l.net)) + "</td>" +
              "<td>" + deltaCell(l) + "</td>" +
              '<td class="nowrap"><button class="btn small" data-act="print-payslip" data-id="' + esc(l.id) + '">كشف الراتب</button></td></tr>';
          }).join("") + "</tbody></table></div>"
      : '<div class="empty"><strong>مفيش رواتب محسوبة لـ' + esc(monthLabel(m)) + "</strong>افتح «دورات الرواتب» واضغط «تشغيل رواتب الشهر»، وبعدها هتلاقي كل مكوّن هنا.</div>";

    return {
      title: "تفاصيل الرواتب",
      crumb: monthLabel(m) + " · " + rows.length + " سطر",
      html:
        '<div class="card"><div class="card-head"><h2>مكوّنات الشهر</h2><span class="spacer"></span>' +
          '<input class="input" id="slipMonth" type="month" value="' + esc(m) + '" style="max-width:170px" aria-label="شهر الرواتب">' +
          '<input class="input" id="slipSearch" type="search" placeholder="ابحث باسم الموظف أو الكود" style="max-width:240px" aria-label="بحث في الرواتب">' +
          '<button class="btn small" type="button" data-act="export-payslips">تصدير Excel</button>' +
        "</div>" +
        '<div class="grid kpis">' +
          '<div class="kpi"><div class="num">' + rows.length + '</div><div class="lbl">سطر محسوب</div></div>' +
          '<div class="kpi"><div class="num">' + esc(money(t.gross)) + '</div><div class="lbl">إجمالي المستحقات</div></div>' +
          '<div class="kpi"><div class="num">' + esc(money(t.ded)) + '</div><div class="lbl">إجمالي الخصومات</div></div>' +
          '<div class="kpi"><div class="num">' + esc(money(t.net)) + '</div><div class="lbl">الصافي للصرف</div></div>' +
        "</div></div>" +
        '<div class="card" style="margin-top:16px"><div class="card-head"><h2>كل مكوّن على حدة</h2>' +
          '<span class="small muted">اضغط «كشف الراتب» للنسخة المطبوعة</span></div>' + body + "</div>",
      after: function () {
        var mi = document.getElementById("slipMonth");
        if (mi) mi.addEventListener("change", function () {
          S.payMonth = mi.value; D.render();
        });
        var si = document.getElementById("slipSearch");
        if (si) si.addEventListener("input", function () {
          var q = si.value.trim();
          var table = document.getElementById("slipTable");
          if (!table) return;
          Array.prototype.forEach.call(table.tBodies[0].rows, function (tr) {
            tr.style.display = !q || tr.textContent.indexOf(q) >= 0 ? "" : "none";
          });
        });
      }
    };
  };

  A["export-payslips"] = function () {
    var m = curMonth();
    var rows = arr("payroll").filter(function (l) { return String(l.month) === m; });
    if (S.empFocus) rows = rows.filter(function (l) { return String(l.employeeId) === String(S.empFocus); });
    var headers = ["الموظف", "الشهر", "الأساسي", "البدلات", "إضافي", "مكافأة", "الإجمالي", "غياب",
      "تأمينات", "ضريبة", "صندوق الشهداء", "سلفة", "خصومات أخرى", "الصافي", "الحالة"];
    var out = rows.map(function (l) {
      var e = empById(l.employeeId);
      return [l.employeeName || (e ? e.name : ""), monthLabel(m), num0(l.basic), num0(l.allowances), num0(l.overtime),
        num0(l.bonus), num0(l.gross) || (num0(l.basic) + num0(l.allowances)), num0(l.absenceDeduction),
        num0(l.employeeInsurance || l.insurance), num0(l.tax), num0(l.martyrsFund), num0(l.loanDeduction),
        num0(l.otherDeductions), num0(l.net), l.status || ""];
    });
    D.xlsxDownload("masar-payroll-" + m + ".xlsx", "الرواتب", headers, out);
  };

  /* ============================================================
     2) الهيكل التنظيمي — الإدارات، مديرها، والمناصب اللي تحتها
     ============================================================ */
  VIEWS.org_structure = function () {
    var list = depts();
    var people = activeEmps();
    var byDept = {};
    people.forEach(function (e) {
      var k = String(e.department || "");
      (byDept[k] = byDept[k] || []).push(e);
    });
    var noDept = people.filter(function (e) { return !e.department; });
    var managers = people.filter(function (e) {
      return people.some(function (x) { return String(x.managerId) === String(e.id); });
    });

    var cards = list.map(function (d) {
      var team = byDept[String(d.id)] || byDept[String(d.name)] || [];
      var mgr = empById(d.managerId);
      return '<div class="card"><div class="card-head"><h2>' + esc(d.name) + '</h2>' +
          '<span class="badge">' + team.length + " موظف</span></div>" +
        '<p class="small muted">المدير: ' + esc(mgr ? mgr.name : "غير محدد") + "</p>" +
        (team.length
          ? '<ul style="line-height:2;margin-top:8px">' + team.map(function (e) {
              return "<li>" + esc(e.name) + ' <span class="small muted">— ' + esc(e.jobTitle || "") + "</span></li>";
            }).join("") + "</ul>"
          : '<p class="small muted">مفيش موظفين مربطين بالإدارة دي لسه.</p>') +
        "</div>";
    }).join("");

    var mgrCards = managers.length
      ? '<div class="card" style="margin-top:16px"><div class="card-head"><h2>خطوط الإدارة</h2></div>' +
        '<table class="data"><thead><tr><th>المدير</th><th>فريقه المباشر</th></tr></thead><tbody>' +
        managers.map(function (mgr) {
          var team = people.filter(function (x) { return String(x.managerId) === String(mgr.id); });
          return "<tr><td><b>" + esc(mgr.name) + "</b></td><td>" +
            team.map(function (x) { return esc(x.name); }).join("، ") + "</td></tr>";
        }).join("") + "</tbody></table></div>"
      : "";

    return {
      title: "الهيكل التنظيمي",
      crumb: list.length + " إدارة · " + people.length + " موظف",
      html:
        '<div class="card"><div class="card-head"><h2>إضافة إدارة</h2><span class="spacer"></span></div>' +
          '<div class="grid" style="grid-template-columns:1fr 1fr auto;gap:8px;align-items:end">' +
            '<div class="field"><label for="deptName">اسم الإدارة</label><input class="input" id="deptName" placeholder="مثال: المالية"></div>' +
            '<div class="field"><label for="deptMgr">المدير</label><select class="input" id="deptMgr"><option value="">بدون</option>' +
              employees().map(function (e) { return '<option value="' + esc(e.id) + '">' + esc(e.name) + "</option>"; }).join("") +
            "</select></div>" +
            '<button class="btn primary" data-act="dept-save" type="button">حفظ</button>' +
          "</div></div>" +
        '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:16px">' +
          (cards || '<div class="empty"><strong>مفيش إدارات لسه</strong>أضف أول إدارة من الفورم فوق.</div>') +
        "</div>" + mgrCards +
        (noDept.length ? '<div class="card" style="margin-top:16px"><div class="card-head"><h2>موظفين بدون إدارة</h2>' +
          '<span class="badge warn">' + noDept.length + "</span></div><p>" +
          noDept.map(function (e) { return esc(e.name); }).join("، ") + "</p></div>" : "")
    };
  };

  A["dept-save"] = function () {
    var n = document.getElementById("deptName"), mg = document.getElementById("deptMgr");
    var name = n ? n.value.trim() : "";
    if (!name) { D.toast("اكتب اسم الإدارة الأول", true); return; }
    D.api({ action: "saveDepartment", pin: S.pin, department: { name: name, managerId: mg ? mg.value : "" } })
      .then(function () { D.toast("اتحفظت الإدارة"); return D.loadHr(); })
      .then(function () { D.render(); })
      .catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  /* ============================================================
     3) التأهيل — اللي وصلوا لمرحلة التعيين
     ============================================================ */
  VIEWS.onboarding = function () {
    var hired = (S.candidates || []).filter(function (c) {
      return c.stage === "hired" || c.onboardingStatus;
    });
    var rows = hired.map(function (c) {
      var st = String(c.onboardingStatus || "not_started");
      var label = st === "done" ? "خلص التأهيل" : st === "in_progress" ? "جاري التأهيل" : "لسه مبدأش";
      var cls = st === "done" ? "ok" : st === "in_progress" ? "warn" : "";
      return "<tr><td><b>" + esc(c.name) + "</b></td><td>" + esc(c.jobTitle || "") + "</td>" +
        "<td>" + esc(c.hireDate || c.updatedAt ? fmtDate(c.hireDate || c.updatedAt) : "—") + "</td>" +
        '<td><span class="badge ' + cls + '">' + esc(label) + "</span></td>" +
        '<td class="nowrap">' +
          '<button class="btn small" data-act="onb-start" data-id="' + esc(c.id) + '">ابدأ</button> ' +
          '<button class="btn small primary" data-act="onb-done" data-id="' + esc(c.id) + '">تم التأهيل</button>' +
        "</td></tr>";
    }).join("");

    return {
      title: "التأهيل",
      crumb: hired.length + " داخلين الشركة",
      html: '<div class="card"><div class="card-head"><h2>استقبال الجدد</h2>' +
        '<span class="small muted">المرشح بيتحوّل هنا أول ما يوصل مرحلة «تم التعيين» في التوظيف</span></div>' +
        (hired.length
          ? '<div class="table-wrap"><table class="data"><thead><tr><th>الاسم</th><th>الوظيفة</th><th>تاريخ التعيين</th><th>حالة التأهيل</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></div>"
          : '<div class="empty"><strong>مفيش حد في التأهيل لسه</strong>لما تعيّن مرشح من «التوظيف» هيظهر هنا تلقائيًا، وتقدر تتابع خطوات استقباله.</div>') +
        '<p class="small muted" style="margin-top:12px">خطوات التأهيل التفصيلية (توقيع العقد، استلام الجهاز، التعريف بالإدارات) محتاجة جدول مستقل في الباك-إند — دلوقتي الشاشة بتتابع الحالة على ملف المرشح نفسه.</p></div>'
    };
  };

  function onbSet(id, status) {
    var c = (S.candidates || []).filter(function (x) { return String(x.id) === String(id); })[0];
    if (!c) return;
    var next = JSON.parse(JSON.stringify(c));
    next.onboardingStatus = status;
    D.saveCandidate(next, "تأهيل: " + (status === "done" ? "تم" : "بدأ")).then(function () {
      D.toast(status === "done" ? "تم التأهيل" : "بدأ التأهيل");
      D.render();
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  }
  A["onb-start"] = function (id) { onbSet(id, "in_progress"); };
  A["onb-done"] = function (id) { onbSet(id, "done"); };

  /* ============================================================
     4) الخدمة الذاتية — مدخل بوابة الموظف والمدير
     ============================================================ */
  VIEWS.self_service = function () {
    var items = [
      ["me.html", "بوابة الموظف", "يشوف قسيمة راتبه، رصيد إجازاته، مستنداته، وتقييمه من الموبايل."],
      ["team.html", "بوابة المدير", "يعتمد إجازات فريقه ويشوف اللي مستني قراره."],
      ["self-review.html", "التقييم الذاتي", "لينك بيتبعت للموظف يقيّم نفسه قبل جلسة التقييم."],
      ["login.html", "دخول الموظفين", "كل موظف بيدخل بكود الدخول اللي بيتعمله من شاشة الموظفين."]
    ];
    return {
      title: "الخدمة الذاتية",
      crumb: "بوابة الموظف والمدير",
      html: '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px">' +
        items.map(function (x) {
          return '<div class="card"><div class="card-head"><h2>' + esc(x[1]) + "</h2></div>" +
            "<p>" + esc(x[2]) + "</p>" +
            '<a class="btn" href="' + esc(x[0]) + '" target="_blank" rel="noopener">افتح الصفحة</a></div>';
        }).join("") + "</div>" +
        '<p class="small muted" style="margin-top:16px">الصفحات دي مستقلة عن لوحة HR: الموظف بيدخلها بكوده، ومش شايف أي حاجة عن غيره.</p>'
    };
  };

  /* ============================================================
     5) العهد والأصول — محتاجة جداول
     ============================================================ */
  VIEWS.assets = function () {
    return notYet("العهد والأصول",
      "تسليم واسترداد العهد (لابتوب، موبايل، كارت دخول) محتاج جدول Custody في الشيت وربطه بملف الموظف.",
      ["سجل كل عهدة: النوع، الرقم التسلسلي، تاريخ التسليم",
        "إقرار استلام بتوقيع الموظف",
        "تنبيه قبل انتهاء العهدة أو عند ترك الخدمة",
        "استرداد تلقائي في إجراء نهاية الخدمة"]);
  };

  /* ---------- تصدير Excel حقيقي (xlsx) — SheetJS، عناوين عربية وأرقام صح ---------- */
  function xlsxDownload(filename, sheetName, headers, rows) {
    if (!window.XLSX) { D.toast("مكتبة Excel مش محمّلة", true); return false; }
    var aoa = [headers].concat(rows.map(function (r) {
      return r.map(function (v) { return (v === undefined || v === null) ? "" : v; });
    }));
    var ws = window.XLSX.utils.aoa_to_sheet(aoa);
    ws["!cols"] = headers.map(function (h, i) {
      var w = String(h).length + 4;
      rows.slice(0, 200).forEach(function (r) { w = Math.max(w, String(r[i] === undefined ? "" : r[i]).length + 2); });
      return { wch: Math.min(40, w) };
    });
    var wb = window.XLSX.utils.book_new();
    window.XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
    window.XLSX.writeFile(wb, filename);
    D.toast("اتصدّر " + filename);
    return true;
  }

  /* بناء الملف واختباره من غير تنزيل — بنستخدمها في الاختبارات */
  function xlsxBuild(sheetName, headers, rows) {
    var aoa = [headers].concat(rows);
    var ws = window.XLSX.utils.aoa_to_sheet(aoa);
    var wb = window.XLSX.utils.book_new();
    window.XLSX.utils.book_append_sheet(wb, ws, sheetName);
    return window.XLSX.write(wb, { bookType: "xlsx", type: "array" });
  }

  D.xlsxDownload = xlsxDownload;
  D.xlsxBuild = xlsxBuild;
})();
