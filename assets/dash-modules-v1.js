/* ============================================================
   مسار — شاشات الموديولات (دفعة 1)
   • تفاصيل الرواتب   (بيانات Payroll الحقيقية + كشف الراتب)
   • الهيكل التنظيمي   (الإدارات والمناصب من Departments + Employees)
   • الخدمة الذاتية    (مدخل بوابة الموظف والمدير)
   (التأهيل والعهد والأصول بقوا شاشات حقيقية في dash-hr-v10.js)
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
  function curMonth() { return String(S.payMonth || (D.thisMonthISO ? D.thisMonthISO() : new Date().toISOString().slice(0, 7))); }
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
      ? '<div class="table-wrap"><table class="data v3-slip-table" id="slipTable"><thead><tr>' +
          "<th>الموظف</th><th>الأساسي</th><th>البدلات</th><th>إضافي/مكافأة</th><th>الإجمالي</th>" +
          "<th>الخصومات</th><th>الصافي</th><th></th>" +
          "</tr></thead><tbody>" +
          rows.map(function (l) {
            var e = empById(l.employeeId);
            var dedParts = [], dedLabels = [];
            if (num0(l.absenceDeduction)) { dedParts.push(num0(l.absenceDeduction)); dedLabels.push("غياب " + money(l.absenceDeduction)); }
            if (num0(l.employeeInsurance || l.insurance)) { dedParts.push(num0(l.employeeInsurance || l.insurance)); dedLabels.push("تأمينات " + money(l.employeeInsurance || l.insurance)); }
            if (num0(l.tax)) { dedParts.push(num0(l.tax)); dedLabels.push("ضريبة " + money(l.tax)); }
            if (num0(l.loanDeduction)) { dedParts.push(num0(l.loanDeduction)); dedLabels.push("سلفة " + money(l.loanDeduction)); }
            if (num0(l.otherDeductions)) { dedParts.push(num0(l.otherDeductions)); dedLabels.push("أخرى " + money(l.otherDeductions)); }
            if (num0(l.martyrsFund)) { dedParts.push(num0(l.martyrsFund)); dedLabels.push("شهداء " + money(l.martyrsFund)); }
            var dedTotal = num0(l.absenceDeduction) + num0(l.employeeInsurance || l.insurance) + num0(l.tax) +
              num0(l.martyrsFund) + num0(l.loanDeduction) + num0(l.otherDeductions);
            return '<tr data-slip-row="1">' +
              '<td class="slip-emp"><div class="slip-name">' + esc(l.employeeName || (e ? e.name : "—")) + "</div>" +
                '<div class="slip-code">' + esc(e ? (e.code || "—") : "—") + "</div>" +
                '<div class="slip-title">' + esc(e && e.jobTitle ? e.jobTitle : "—") + "</div></td>" +
              '<td class="slip-m">' + esc(money(l.basic)) + '</td><td class="slip-m">' + esc(money(l.allowances)) + "</td>" +
              '<td class="slip-m">' + esc(money(num0(l.overtime) + num0(l.bonus))) + "</td>" +
              '<td class="slip-m" style="font-weight:700">' + esc(money(num0(l.gross) || (num0(l.basic) + num0(l.allowances) + num0(l.overtime) + num0(l.bonus)))) + "</td>" +
              '<td class="slip-m slip-ded" title="' + esc(dedLabels.join(" + ")) + '"><b>' + esc(money(dedTotal)) + "</b>" +
                (dedParts.length ? '<span class="slip-ded-parts">' + esc(dedParts.join(" + ")) + "</span>" : "") + "</td>" +
              '<td class="slip-m" style="font-weight:800">' + esc(money(l.net)) + "</td>" +
              '<td class="nowrap"><button class="btn small" data-act="print-payslip" data-id="' + esc(l.id) + '">كشف الراتب</button></td></tr>';
          }).join("") + "</tbody></table></div>"
      : '<div class="empty"><strong>مفيش رواتب محسوبة لـ' + esc(monthLabel(m)) + "</strong>افتح «دورات الرواتب» واضغط «تشغيل رواتب الشهر»، وبعدها هتلاقي كل مكوّن هنا.</div>";

    return {
      title: "تفاصيل الرواتب",
      crumb: monthLabel(m) + " · " + D.pl(rows.length, "سطر"),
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

    /* أقسام تحت الإدارات: parentId على نفس جدول Departments */
    function sectionsOf(id) { return list.filter(function (d) { return String(d.parentId) === String(id); }); }
    function unitCard(d, isSection) {
      var team = byDept[String(d.id)] || byDept[String(d.name)] || [];
      var mgr = empById(d.managerId);
      var subs = isSection ? [] : sectionsOf(d.id);
      return '<div class="card"' + (isSection ? ' style="margin-top:10px;border-inline-start:3px solid var(--line)"' : "") +
        '><div class="card-head"><h2>' + esc(d.name) + '</h2>' +
          '<span class="badge">' + D.pl(team.length, "موظف") + "</span>" +
          '<span class="spacer"></span>' +
          '<button class="btn small" data-act="dept-edit" data-id="' + esc(d.id) + '">تعديل</button></div>' +
        '<p class="small muted">المدير: ' + esc(mgr ? mgr.name : "غير محدد") + (subs.length ? " · " + D.pl(subs.length, "قسم") : "") + "</p>" +
        (subs.length ? subs.map(function (sd) { return unitCard(sd, true); }).join("") : "") +
        (team.length
          ? '<ul style="line-height:2;margin-top:8px">' + team.map(function (e) {
              return "<li>" + esc(e.name) + ' <span class="small muted">— ' + esc(e.jobTitle || "") + "</span></li>";
            }).join("") + "</ul>"
          : '<p class="small muted">مفيش موظفين مربطين بالوحدة دي لسه.</p>') +
        "</div>";
    }
    var cards = list.filter(function (d) { return !d.parentId; }).map(function (d) { return unitCard(d, false); }).join("");

    var legacyCards = list.map(function (d) {
      var team = byDept[String(d.id)] || byDept[String(d.name)] || [];
      var mgr = empById(d.managerId);
      return '<div class="card"><div class="card-head"><h2>' + esc(d.name) + '</h2>' +
          '<span class="badge">' + D.pl(team.length, "موظف") + "</span></div>" +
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
      crumb: D.pl(list.length, "إدارة") + " · " + D.pl(people.length, "موظف"),
      html:
        '<div class="card"><div class="card-head"><h2>إضافة إدارة</h2><span class="spacer"></span></div>' +
          '<div class="grid" style="grid-template-columns:1fr 1fr auto;gap:8px;align-items:end">' +
            '<div class="field"><label for="deptName">اسم الإدارة</label><input class="input" id="deptName" placeholder="مثال: المالية"></div>' +
            '<div class="field"><label for="deptMgr">المدير</label><select class="input" id="deptMgr"><option value="">بدون</option>' +
              employees().map(function (e) { return '<option value="' + esc(e.id) + '">' + esc(e.name) + "</option>"; }).join("") +
            "</select></div>" +
            '<div class="field"><label for="deptParent">تابع لإدارة (اختياري)</label><select class="input" id="deptParent"><option value="">إدارة رئيسية</option>' +
              list.filter(function (d) { return !d.parentId; }).map(function (d) { return '<option value="' + esc(d.id) + '">' + esc(d.name) + "</option>"; }).join("") +
            "</select></div>" +
            '<button class="btn primary" data-act="dept-save" type="button">حفظ</button>' +
          "</div></div>" +
        '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:16px">' +
          /* الفورم فوق هو الطريق — مفيش باب تاني لنفس الحاجة */
          (cards || '<div class="empty"><strong>مفيش إدارات لسه</strong>أضف أول إدارة من الفورم اللي فوق.</div>') +
        "</div>" + mgrCards +
        (noDept.length ? '<div class="card" style="margin-top:16px"><div class="card-head"><h2>موظفين بدون إدارة</h2>' +
          '<span class="badge warn">' + noDept.length + '</span><span class="spacer"></span><span class="small muted">اختار الوحدة لكل موظف واربطه</span></div>' +
          '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>المسمى</th><th>الوحدة</th><th></th></tr></thead><tbody>' +
          noDept.map(function (e) {
            return "<tr><td>" + esc(e.name) + "</td><td>" + esc(e.jobTitle || "—") + "</td>" +
              '<td><select class="select" id="assign_' + esc(e.id) + '"><option value="">— اختار —</option>' +
              list.map(function (d) { return '<option value="' + esc(d.id) + '">' + esc(d.name) + "</option>"; }).join("") + "</select></td>" +
              '<td><button class="btn small primary" data-act="emp-assign" data-id="' + esc(e.id) + '">ربط</button></td></tr>';
          }).join("") + "</tbody></table></div></div>" : "")
    };
  };

  A["dept-save"] = function () {
    var n = document.getElementById("deptName"), mg = document.getElementById("deptMgr");
    var name = n ? n.value.trim() : "";
    if (!name) { D.toast("اكتب اسم الإدارة الأول", true); return; }
    var parent = document.getElementById("deptParent");
    D.api({ action: "saveDepartment", pin: S.pin, department: { name: name, managerId: mg ? mg.value : "", parentId: parent ? parent.value : "" } })
      .then(function () { D.toast("اتحفظت الإدارة"); return D.loadHr(); })
      .then(function () { D.render(); })
      .catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  A["emp-assign"] = function (id) {
    var sel = document.getElementById("assign_" + id);
    if (!sel || !sel.value) { D.toast("اختار الوحدة الأول", true); return; }
    D.api({ action: "saveEmployee", pin: S.pin, employee: { id: id, department: sel.value } })
      .then(function () { D.toast("اتربط الموظف بالوحدة"); return D.loadHr(); })
      .then(function () { D.render(); })
      .catch(function (e) { D.toast(e.message || "تعذّر الربط", true); });
  };

  A["dept-edit"] = function (id) {
    var d = depts().filter(function (x) { return String(x.id) === String(id); })[0];
    if (!d) return;
    var empOpts = '<option value="">بدون</option>' + employees().map(function (e) {
      return '<option value="' + esc(e.id) + '"' + (String(d.managerId) === String(e.id) ? " selected" : "") + ">" + esc(e.name) + "</option>";
    }).join("");
    var parentOpts = '<option value="">إدارة رئيسية</option>' + depts().filter(function (x) {
      return !x.parentId && String(x.id) !== String(d.id);
    }).map(function (x) { return '<option value="' + esc(x.id) + '"' + (String(d.parentId) === String(x.id) ? " selected" : "") + ">" + esc(x.name) + "</option>"; }).join("");
    D.modal("<h2>تعديل وحدة تنظيمية</h2>" +
      '<div class="field"><label for="de_name">الاسم</label><input class="input" id="de_name" value="' + esc(d.name) + '"></div>' +
      '<div class="field" style="margin-top:10px"><label for="de_mgr">المدير</label><select class="select" id="de_mgr">' + empOpts + "</select></div>" +
      '<div class="field" style="margin-top:10px"><label for="de_parent">تابع لإدارة</label><select class="select" id="de_parent">' + parentOpts + "</select></div>" +
      '<div class="modal-foot"><button class="btn primary" data-act="dept-update" data-id="' + esc(d.id) + '">حفظ</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["dept-update"] = function (id) {
    var n = document.getElementById("de_name"), m = document.getElementById("de_mgr"), p = document.getElementById("de_parent");
    if (!n || !n.value.trim()) { D.toast("اكتب اسم الوحدة", true); return; }
    D.api({ action: "saveDepartment", pin: S.pin, department: { id: id, name: n.value.trim(), managerId: m ? m.value : "", parentId: p ? p.value : "" } })
      .then(function () { D.closeModal(); D.toast("اتحفظت الوحدة"); return D.loadHr(); })
      .then(function () { D.render(); })
      .catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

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
