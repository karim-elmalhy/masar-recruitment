/* ============================================================
   مسار — v11: الحسابات والقيد المحاسبي، ملف التأمينات الشهري،
   فحص كشف الراتب، منشئ التقارير وتعريفاته المحفوظة،
   سجل الشاشات، وأجهزة البصمة. كل شاشة بتقرا من الباك-إند
   وبتقول نتيجتها للمستخدم (نجاح أو خطأ ظاهر).
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  if (!D) return;
  var S = D.S, esc = D.esc, num = D.num, money = D.money;
  var VIEWS = D.VIEWS, A = window.DashActions;
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  function hr() { return S.hr || {}; }
  function arr(k) { var v = hr()[k]; return Object.prototype.toString.call(v) === "[object Array]" ? v : []; }
  function m0(v) { return money(v) || "0 ج.م"; }
  function curMonth() { return String(S.payMonth || (D.thisMonthISO ? D.thisMonthISO() : new Date().toISOString().slice(0, 7))); }
  function monthLabel(m) {
    var s = String(m || "");
    if (s.length < 7) return s;
    return MONTHS[Number(s.slice(5, 7)) - 1] + " " + s.slice(0, 4);
  }
  function guard() {
    if (!S.hrError) return "";
    return '<div class="notice" style="margin-bottom:14px">بيانات النظام مش متاحة: <b>' + esc(S.hrError) + '</b></div>';
  }
  function monthField(id) {
    return '<label class="small muted" for="' + id + '">الشهر</label>' +
      '<input class="input" type="month" id="' + id + '" value="' + esc(curMonth()) + '" style="max-width:170px">';
  }
  function bindMonth(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("change", function () {
      if (!el.value) return;
      S.payMonth = el.value;
      delete CACHE["ins:" + el.value]; delete CACHE["jrn:" + el.value]; delete CACHE["chk:" + el.value];
      D.render();
    });
  }

  var CACHE = {};
  function load(key, action, payload, after) {
    if (CACHE[key]) return CACHE[key];
    CACHE[key] = { loading: true };
    D.api(Object.assign({ action: action, pin: S.pin }, payload || {})).then(function (res) {
      CACHE[key] = res;
      if (after) after();
      D.render();
    }).catch(function (e) {
      CACHE[key] = { error: (e && e.message) || "تعذّر التحميل" };
      D.render();
    });
    return CACHE[key];
  }
  function clearCache() { CACHE = {}; }

  /* ======================= ملف التأمينات الشهري ======================= */
  VIEWS.payroll_insurance = function () {
    var m = curMonth();
    var data = load("ins:" + m, "insuranceFile", { month: m });
    var html = guard() +
      '<div class="card"><div class="card-head"><h2>ملف التأمينات الشهري</h2><span class="spacer"></span>' +
        monthField("insMonth") +
        '<button class="btn small" data-act="ins-print" type="button">طباعة</button>' +
        '<button class="btn small" data-act="ins-export" type="button">Excel</button></div>' +
      '<p class="small muted">حصة العامل وحصة صاحب العمل لكل موظف من سطور مسير الشهر. الأرقام محسوبة على السيرفر من الأجر التأميني المحصور.</p>';
    if (data.loading) html += '<p class="small muted">بيتحمّل…</p>';
    else if (data.error) html += '<div class="error-box">' + esc(data.error) + "</div>";
    else if (!data.rows || !data.rows.length) html += '<div class="empty"><strong>مفيش تأمينات في ' + esc(monthLabel(m)) + "</strong>مفيش موظف عليه تأمينات في المسير ده.</div>";
    else {
      html += '<div class="table-wrap"><table class="data dense" id="insTable"><thead><tr>' +
        "<th>الكود</th><th>الموظف</th><th>الرقم التأميني</th><th class=\"money\">الأجر التأميني</th><th class=\"money\">حصة العامل</th><th class=\"money\">حصة صاحب العمل</th><th class=\"money\">الإجمالي</th></tr></thead><tbody>" +
        data.rows.map(function (r) {
          return "<tr><td>" + esc(r.code || "—") + "</td><td>" + esc(r.name) + "</td><td class=\"ltr\">" + esc(r.insuranceNo || "—") +
            '</td><td class="money">' + esc(m0(r.base)) + '</td><td class="money">' + esc(m0(r.ee)) +
            '</td><td class="money">' + esc(m0(r.er)) + '</td><td class="money strong">' + esc(m0(r.total)) + "</td></tr>";
        }).join("") +
        '<tr><td colspan="3"><b>الإجمالي — ' + esc(data.count) + " موظف</b></td><td class=\"money strong\">" + esc(m0(data.totals.base)) +
        '</td><td class="money strong">' + esc(m0(data.totals.ee)) + '</td><td class="money strong">' + esc(m0(data.totals.er)) +
        '</td><td class="money strong">' + esc(m0(data.totals.total)) + "</td></tr></tbody></table></div>";
    }
    html += "</div>";
    return { title: "ملف التأمينات الشهري", crumb: monthLabel(m), html: html, after: function () { bindMonth("insMonth"); } };
  };
  A["ins-print"] = function () {
    var m = curMonth(); var d = CACHE["ins:" + m];
    if (!d || !d.rows || !d.rows.length) { D.toast("مفيش بيانات تتصدّر", true); return; }
    window.MasarExport.pdf("ملف التأمينات — " + monthLabel(m), ["الكود", "الموظف", "الرقم التأميني", "الأجر التأميني", "حصة العامل", "حصة صاحب العمل", "الإجمالي"],
      d.rows.map(function (r) { return [r.code, r.name, r.insuranceNo, r.base, r.ee, r.er, r.total]; }));
  };
  A["ins-export"] = function () {
    var m = curMonth(); var d = CACHE["ins:" + m];
    if (!d || !d.rows || !d.rows.length) { D.toast("مفيش بيانات تتصدّر", true); return; }
    window.MasarExport.excel("masar-insurance-" + m, "ملف التأمينات — " + monthLabel(m), ["الكود", "الموظف", "الرقم التأميني", "الأجر التأميني", "حصة العامل", "حصة صاحب العمل", "الإجمالي"],
      d.rows.map(function (r) { return [r.code, r.name, r.insuranceNo, r.base, r.ee, r.er, r.total]; }));
    D.toast("اتنزّل ملف Excel");
  };

  /* ======================= القيد المحاسبي ======================= */
  VIEWS.payroll_journal = function () {
    var m = curMonth();
    var data = load("jrn:" + m, "payrollJournal", { month: m });
    var html = guard() +
      '<div class="card"><div class="card-head"><h2>القيد المحاسبي لكشف الراتب</h2><span class="spacer"></span>' +
        monthField("jrnMonth") +
        '<button class="btn small" data-act="jrn-export" type="button">Excel</button>' +
        '<button class="btn small" data-act="jrn-print" type="button">طباعة</button>' +
        '<button class="btn small" data-act="go" data-id="accounts" type="button">شجرة الحسابات</button></div>' +
      '<p class="small muted">القيد بيتكوّن من سطور المسير وملف الترحيل في شجرة الحسابات. لازم يكون المدين = الدائن.</p>';
    if (data.loading) html += '<p class="small muted">بيتحمّل…</p>';
    else if (data.error) html += '<div class="error-box">' + esc(data.error) + "</div>";
    else {
      html += '<div class="file-actions" style="justify-content:flex-start;margin-bottom:10px">' +
        (data.balanced ? '<span class="badge ok">القيد متوازن</span>' : '<span class="badge bad">القيد غير متوازن</span>') +
        '<span class="badge">مدين ' + esc(m0(data.totals.debit)) + '</span>' +
        '<span class="badge">دائن ' + esc(m0(data.totals.credit)) + '</span>' +
        '<span class="badge">' + esc({ draft: "مسودة", approved: "معتمد", paid: "مصروف" }[data.status] || data.status) + "</span></div>" +
        '<div class="table-wrap"><table class="data dense"><thead><tr><th>الحساب</th><th>اسم الحساب</th><th class="money">مدين</th><th class="money">دائن</th></tr></thead><tbody>' +
        data.accounts.map(function (a) {
          return "<tr><td class=\"ltr\">" + esc(a.account) + "</td><td>" + esc(a.accountName) + '</td><td class="money">' +
            esc(a.debit ? m0(a.debit) : "—") + '</td><td class="money">' + esc(a.credit ? m0(a.credit) : "—") + "</td></tr>";
        }).join("") +
        '<tr><td colspan="2"><b>الإجمالي</b></td><td class="money strong">' + esc(m0(data.totals.debit)) +
        '</td><td class="money strong">' + esc(m0(data.totals.credit)) + "</td></tr></tbody></table></div>" +
        '<h3 style="margin:16px 0 8px">تفصيل السطور</h3>' +
        '<div class="table-wrap"><table class="data dense"><thead><tr><th>الحساب</th><th>البيان</th><th class="money">مدين</th><th class="money">دائن</th></tr></thead><tbody>' +
        data.lines.map(function (l) {
          return "<tr><td class=\"ltr\">" + esc(l.account) + "</td><td>" + esc(l.memo) + '</td><td class="money">' +
            esc(l.debit ? m0(l.debit) : "—") + '</td><td class="money">' + esc(l.credit ? m0(l.credit) : "—") + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    html += "</div>";
    return { title: "القيد المحاسبي", crumb: monthLabel(m), html: html, after: function () { bindMonth("jrnMonth"); } };
  };
  A["jrn-export"] = function () {
    var m = curMonth(); var d = CACHE["jrn:" + m];
    if (!d || !d.accounts) { D.toast("مفيش بيانات تتصدّر", true); return; }
    window.MasarExport.excel("masar-journal-" + m, "القيد المحاسبي — " + monthLabel(m), ["الحساب", "اسم الحساب", "مدين", "دائن"],
      d.accounts.map(function (a) { return [a.account, a.accountName, a.debit, a.credit]; }));
    D.toast("اتنزّل ملف Excel");
  };
  A["jrn-print"] = function () {
    var m = curMonth(); var d = CACHE["jrn:" + m];
    if (!d || !d.accounts) { D.toast("مفيش بيانات تتصدّر", true); return; }
    window.MasarExport.pdf("القيد المحاسبي — " + monthLabel(m), ["الحساب", "اسم الحساب", "مدين", "دائن"],
      d.accounts.map(function (a) { return [a.account, a.accountName, a.debit, a.credit]; }));
  };

  /* ======================= شجرة الحسابات وملف الترحيل ======================= */
  VIEWS.accounts = function () {
    var accounts = arr("accounts");
    var map = arr("postingMap");
    var types = { asset: "أصول", liability: "التزامات", equity: "حقوق ملكية", expense: "مصروفات", revenue: "إيرادات" };
    var html = guard() +
      '<div class="card"><div class="card-head"><h2>شجرة الحسابات</h2><span class="spacer"></span>' +
        '<button class="btn small primary" data-act="acc-new" type="button">حساب جديد</button></div>' +
      (accounts.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الكود</th><th>الاسم</th><th>النوع</th><th>الحالة</th><th></th></tr></thead><tbody>' +
        accounts.map(function (a) {
          return '<tr><td class="ltr">' + esc(a.code) + "</td><td>" + esc(a.name) + "</td><td>" + esc(types[a.type] || a.type) +
            "</td><td>" + (String(a.active) === "0" ? '<span class="badge">موقوف</span>' : '<span class="badge ok">مفعّل</span>') +
            '</td><td class="nowrap"><button class="btn small" data-act="acc-edit" data-id="' + esc(a.id) + '">تعديل</button> ' +
            '<button class="btn small danger" data-act="acc-del" data-id="' + esc(a.id) + '">حذف</button></td></tr>';
        }).join("") + "</tbody></table></div>" : '<div class="empty"><strong>مفيش حسابات</strong>اضغط «حساب جديد» أو أعد تحميل الصفحة لزرع الشجرة الافتراضية.</div>') +
      "</div>" +
      '<div class="card" style="margin-top:14px"><div class="card-head"><h2>ملف الترحيل والاستحقاقات</h2><span class="spacer"></span>' +
        '<button class="btn small primary" data-act="posting-save" type="button">حفظ الترحيل</button></div>' +
      '<p class="small muted">كل بند في كشف الراتب بيروح لحساب مدين وحساب دائن. عدّل الحسابات واحفظ.</p>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>البند</th><th>حساب مدين</th><th>حساب دائن</th></tr></thead><tbody>' +
      map.map(function (p) {
        return '<tr><td>' + esc(p.label || p.key) + '</td><td><select class="select" data-pm="' + esc(p.key) + '" data-side="debit" aria-label="حساب مدين">' +
          '<option value="">—</option>' + accounts.map(function (a) { return '<option value="' + esc(a.code) + '"' + (String(a.code) === String(p.debitAccount) ? " selected" : "") + ">" + esc(a.code + " — " + a.name) + "</option>"; }).join("") +
          '</select></td><td><select class="select" data-pm="' + esc(p.key) + '" data-side="credit" aria-label="حساب دائن">' +
          '<option value="">—</option>' + accounts.map(function (a) { return '<option value="' + esc(a.code) + '"' + (String(a.code) === String(p.creditAccount) ? " selected" : "") + ">" + esc(a.code + " — " + a.name) + "</option>"; }).join("") +
          "</select></td></tr>";
      }).join("") + "</tbody></table></div></div>";
    return { title: "شجرة الحسابات والترحيل", crumb: "الإعدادات المحاسبية للقيد", html: html };
  };
  A["acc-new"] = function () { accountModal({}); };
  A["acc-edit"] = function (id) {
    var a = arr("accounts").filter(function (x) { return String(x.id) === String(id); })[0];
    if (!a) { D.toast("الحساب مش موجود", true); return; }
    accountModal(a);
  };
  function accountModal(a) {
    D.modal("<h2>" + (a.id ? "تعديل حساب" : "حساب جديد") + "</h2>" +
      '<div class="field"><label for="acCode">الكود</label><input class="input" id="acCode" dir="ltr" value="' + esc(a.code || "") + '"></div>' +
      '<div class="field"><label for="acName">الاسم</label><input class="input" id="acName" value="' + esc(a.name || "") + '"></div>' +
      '<div class="field"><label for="acType">النوع</label><select class="select" id="acType">' +
        [["asset", "أصول"], ["liability", "التزامات"], ["equity", "حقوق ملكية"], ["expense", "مصروفات"], ["revenue", "إيرادات"]].map(function (t) {
          return '<option value="' + t[0] + '"' + ((a.type || "expense") === t[0] ? " selected" : "") + ">" + t[1] + "</option>";
        }).join("") + "</select></div>" +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:12px">' +
        '<button class="btn primary" data-act="acc-save" data-id="' + esc(a.id || "") + '">حفظ</button>' +
        '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  }
  A["acc-save"] = function (id) {
    var payload = { id: id || "", code: (document.getElementById("acCode") || {}).value, name: (document.getElementById("acName") || {}).value, type: (document.getElementById("acType") || {}).value };
    D.api({ action: "saveAccount", pin: S.pin, account: payload }).then(function () {
      D.closeModal(); D.toast("اتحفظ الحساب");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["acc-del"] = function (id) {
    if (!window.confirm("تحذف الحساب؟")) return;
    D.api({ action: "deleteAccount", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذف الحساب"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };
  A["posting-save"] = function () {
    var rows = [];
    Array.prototype.forEach.call(document.querySelectorAll("select[data-pm]"), function (s) {
      var key = s.getAttribute("data-pm"), side = s.getAttribute("data-side");
      var row = rows.filter(function (r) { return r.key === key; })[0];
      if (!row) { row = { key: key }; rows.push(row); }
      row[side === "debit" ? "debitAccount" : "creditAccount"] = s.value;
    });
    D.api({ action: "savePostingMap", pin: S.pin, rows: rows }).then(function (res) {
      D.toast("اتحفظ الترحيل (" + (res.saved || 0) + " بند)");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  /* ======================= منشئ التقارير ======================= */
  VIEWS.report_builder = function () {
    var data = load("builder", "reportBuilderData", {});
    var st = S.builder || (S.builder = { datasetId: "employees", columns: [], from: "", to: "", status: "", name: "" });
    var html = guard() + '<div class="card"><div class="card-head"><h2>منشئ التقارير</h2></div>';
    if (data.loading) html += '<p class="small muted">بيتحمّل…</p>';
    else if (data.error) html += '<div class="error-box">' + esc(data.error) + "</div>";
    else {
      var ds = data.datasets.filter(function (d) { return d.id === st.datasetId; })[0] || data.datasets[0];
      if (st.datasetId !== ds.id) { st.datasetId = ds.id; st.columns = []; }
      html += '<div class="grid two">' +
        '<div><div class="field"><label for="rbDataset">مصدر البيانات</label><select class="select" id="rbDataset">' +
          data.datasets.map(function (d) { return '<option value="' + d.id + '"' + (d.id === ds.id ? " selected" : "") + ">" + esc(d.label) + "</option>"; }).join("") + "</select></div>" +
        '<div class="field"><label>الأعمدة</label><div style="display:flex;flex-wrap:wrap;gap:8px">' +
          ds.fields.map(function (f) {
            var on = st.columns.indexOf(f.key) >= 0;
            return '<label style="display:flex;align-items:center;gap:4px;font-size:12.5px"><input type="checkbox" data-rbcol="' + f.key + '"' + (on ? " checked" : "") + ">" + esc(f.label) + "</label>";
          }).join("") + "</div></div></div>" +
        '<div><div class="field"><label for="rbFrom">من</label><input class="input" type="date" id="rbFrom" value="' + esc(st.from || "") + '"></div>' +
        '<div class="field"><label for="rbTo">إلى</label><input class="input" type="date" id="rbTo" value="' + esc(st.to || "") + '"></div>' +
        '<div class="field"><label for="rbStatus">الحالة</label><input class="input" id="rbStatus" placeholder="مثال: active" value="' + esc(st.status || "") + '"></div>' +
        '<div class="file-actions" style="justify-content:flex-start;margin-top:10px">' +
          '<button class="btn primary" data-act="rb-run" type="button">عرض التقرير</button>' +
          '<button class="btn" data-act="rb-save" type="button">حفظ التعريف</button></div></div></div>' +
        '<h3 style="margin:16px 0 8px">تعريفات جاهزة</h3><div class="file-actions" style="flex-wrap:wrap;justify-content:flex-start">' +
        (data.presets || []).map(function (p) {
          return '<button class="btn small" data-act="rb-preset" data-id="' + esc(p.id) + '" type="button">' + esc(p.name) + "</button>";
        }).join("") + "</div>" +
        ((data.defs || []).length ? '<h3 style="margin:16px 0 8px">تعريفات محفوظة</h3>' +
          '<div class="table-wrap"><table class="data"><thead><tr><th>الاسم</th><th>المصدر</th><th></th></tr></thead><tbody>' +
          data.defs.map(function (d) {
            return "<tr><td>" + esc(d.name) + "</td><td>" + esc(d.datasetId) + '</td><td class="nowrap">' +
              '<button class="btn small" data-act="rb-loaddef" data-id="' + esc(d.id) + '">فتح</button> ' +
              '<button class="btn small danger" data-act="rb-deldef" data-id="' + esc(d.id) + '">حذف</button></td></tr>';
          }).join("") + "</tbody></table></div>" : "");
      var r = CACHE["report"];
      if (r && r.loading) html += '<p class="small muted" style="margin-top:12px">بيتشغّل التقرير…</p>';
      else if (r && r.error) html += '<div class="error-box" style="margin-top:12px">' + esc(r.error) + "</div>";
      else if (r && r.columns) {
        html += '<h3 style="margin:16px 0 8px">نتيجة التقرير (' + esc(r.count) + " صف)</h3>" +
          '<div class="file-actions" style="justify-content:flex-start;margin-bottom:8px">' +
          '<button class="btn small" data-act="rb-export" type="button">Excel</button>' +
          '<button class="btn small" data-act="rb-print" type="button">طباعة</button></div>' +
          (r.count ? '<div class="table-wrap"><table class="data dense"><thead><tr>' +
            r.columns.map(function (c) { return "<th>" + esc(c.label) + "</th>"; }).join("") + "</tr></thead><tbody>" +
            r.rows.map(function (row) { return "<tr>" + row.map(function (v) { return "<td>" + esc(v === "" || v === null || v === undefined ? "—" : v) + "</td>"; }).join("") + "</tr>"; }).join("") +
            "</tbody></table></div>" : '<div class="empty"><strong>مفيش نتائج</strong>جرّب توسّع الفترة أو غيّر الفلتر.</div>');
      }
    }
    html += "</div>";
    return { title: "منشئ التقارير", crumb: "اختر المصدر والأعمدة والفترة", html: html, after: function () {
      var sel = document.getElementById("rbDataset");
      if (sel) sel.addEventListener("change", function () { st.datasetId = sel.value; st.columns = []; D.render(); });
    } };
  };
  function readBuilder() {
    var st = S.builder || {};
    var cols = [];
    Array.prototype.forEach.call(document.querySelectorAll("input[data-rbcol]:checked"), function (c) { cols.push(c.getAttribute("data-rbcol")); });
    st.columns = cols;
    st.from = (document.getElementById("rbFrom") || {}).value || "";
    st.to = (document.getElementById("rbTo") || {}).value || "";
    st.status = (document.getElementById("rbStatus") || {}).value || "";
    S.builder = st;
    return st;
  }
  A["rb-run"] = function () {
    var st = readBuilder();
    delete CACHE["report"]; CACHE["report"] = { loading: true };
    D.api({ action: "runReport", pin: S.pin, datasetId: st.datasetId, columns: st.columns, from: st.from, to: st.to, filters: st.status ? { status: st.status } : {} })
      .then(function (res) { CACHE["report"] = res; D.toast("التقرير جاهز (" + (res.count || 0) + " صف)"); D.render(); })
      .catch(function (e) { CACHE["report"] = { error: (e && e.message) || "تعذّر تشغيل التقرير" }; D.render(); });
  };
  A["rb-preset"] = function (id) {
    var d = CACHE["builder"];
    var p = d && (d.presets || []).filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    S.builder = { datasetId: p.datasetId, columns: (p.columns || []).slice(), from: "", to: "", status: "", name: p.name };
    if (p.filters && p.filters.status) S.builder.status = p.filters.status;
    D.toast("اتحمّل التعريف: " + p.name);
    D.render();
  };
  A["rb-save"] = function () {
    var st = readBuilder();
    var name = window.prompt("اسم التقرير المحفوظ:", st.name || "");
    if (!name) return;
    st.name = name;
    D.api({ action: "saveReportDef", pin: S.pin, def: { name: name, datasetId: st.datasetId, columns: st.columns, filters: st.status ? { status: st.status } : {} } })
      .then(function () { D.toast("اتحفظ التعريف"); delete CACHE["builder"]; return D.loadHr().then(function () { D.render(); }); })
      .catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["rb-loaddef"] = function (id) {
    var d = arr("reportDefs").filter(function (x) { return String(x.id) === String(id); })[0];
    if (!d) { D.toast("التعريف مش موجود", true); return; }
    var f = {}; try { f = JSON.parse(d.filters || "{}"); } catch (e) {}
    S.builder = { datasetId: d.datasetId, columns: String(d.columns || "").split(",").filter(Boolean), from: "", to: "", status: f.status || "", name: d.name };
    D.toast("اتفتح التعريف: " + d.name);
    D.render();
  };
  A["rb-deldef"] = function (id) {
    if (!window.confirm("تحذف التعريف المحفوظ؟")) return;
    D.api({ action: "deleteReportDef", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذف التعريف"); delete CACHE["builder"]; return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };
  A["rb-export"] = function () {
    var r = CACHE["report"];
    if (!r || !r.columns) { D.toast("شغّل التقرير الأول", true); return; }
    window.MasarExport.excel("masar-report", "تقرير", r.columns.map(function (c) { return c.label; }), r.rows);
    D.toast("اتنزّل ملف Excel");
  };
  A["rb-print"] = function () {
    var r = CACHE["report"];
    if (!r || !r.columns) { D.toast("شغّل التقرير الأول", true); return; }
    window.MasarExport.pdf("تقرير", r.columns.map(function (c) { return c.label; }), r.rows);
  };

  /* ======================= سجل الشاشات ======================= */
  VIEWS.screen_log = function () {
    var st = S.screenLogF || (S.screenLogF = { from: "", to: "" });
    var data = load("slog:" + st.from + ":" + st.to, "screenLogList", { params: { from: st.from, to: st.to, limit: 300 } });
    var html = guard() + '<div class="card"><div class="card-head"><h2>سجل الشاشات</h2><span class="spacer"></span>' +
      '<label class="small muted" for="slFrom">من</label><input class="input" type="date" id="slFrom" value="' + esc(st.from) + '" style="max-width:150px">' +
      '<label class="small muted" for="slTo">إلى</label><input class="input" type="date" id="slTo" value="' + esc(st.to) + '" style="max-width:150px">' +
      '<button class="btn small" data-act="slog-filter" type="button">تصفية</button>' +
      '<button class="btn small" data-act="slog-export" type="button">Excel</button></div>' +
      '<p class="small muted">مين فتح أي شاشة وامتى — بيتسجل تلقائيًا مع كل تنقّل.</p>';
    if (data.loading) html += '<p class="small muted">بيتحمّل…</p>';
    else if (data.error) html += '<div class="error-box">' + esc(data.error) + "</div>";
    else if (!data.rows || !data.rows.length) html += '<div class="empty"><strong>مفيش زيارات في الفترة دي</strong>الفتح الجديد للشاشات هيتسجل هنا.</div>';
    else {
      html += '<div class="table-wrap"><table class="data dense"><thead><tr><th>الوقت</th><th>المستخدم</th><th>الدور</th><th>الشاشة</th><th>العنوان</th></tr></thead><tbody>' +
        data.rows.map(function (r) {
          return "<tr><td class=\"nowrap\">" + esc(D.fmtDateTime ? D.fmtDateTime(r.at) : r.at) + "</td><td>" + esc(r.userName || r.userId || "—") +
            "</td><td>" + esc(r.role || "") + "</td><td class=\"ltr\">" + esc(r.view) + "</td><td>" + esc(r.title || "") + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    html += "</div>";
    return { title: "سجل الشاشات", crumb: (data.total || 0) + " زيارة", html: html };
  };
  A["slog-filter"] = function () {
    S.screenLogF = { from: (document.getElementById("slFrom") || {}).value || "", to: (document.getElementById("slTo") || {}).value || "" };
    D.render();
  };
  A["slog-export"] = function () {
    var st = S.screenLogF || { from: "", to: "" };
    var d = CACHE["slog:" + st.from + ":" + st.to];
    if (!d || !d.rows || !d.rows.length) { D.toast("مفيش بيانات تتصدّر", true); return; }
    window.MasarExport.excel("masar-screen-log", "سجل الشاشات", ["الوقت", "المستخدم", "الدور", "الشاشة", "العنوان"],
      d.rows.map(function (r) { return [r.at, r.userName, r.role, r.view, r.title]; }));
    D.toast("اتنزّل ملف Excel");
  };

  /* ======================= أجهزة البصمة ======================= */
  VIEWS.devices = function () {
    var devices = arr("devices");
    var log = arr("deviceSyncLog");
    var html = guard() + '<div class="card"><div class="card-head"><h2>أجهزة البصمة</h2><span class="spacer"></span>' +
      '<button class="btn small primary" data-act="dev-new" type="button">جهاز جديد</button></div>' +
      '<p class="small muted">سجّل أجهزة البصمة وربطها بفروعها. السحب التلقائي من الجهاز محتاج رابط الجهاز (API) — التسجيل هنا للربط والتوثيق، والاستيراد من ملف CSV من شاشة «استيراد البصمة».</p>' +
      (devices.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الجهاز</th><th>الرقم التسلسلي</th><th>الفرع</th><th>الحالة</th><th>آخر سحب</th><th></th></tr></thead><tbody>' +
        devices.map(function (d) {
          return "<tr><td>" + esc(d.name) + '</td><td class="ltr">' + esc(d.serial) + "</td><td>" + esc(d.branch || "—") +
            "</td><td>" + (d.status === "inactive" ? '<span class="badge">موقوف</span>' : '<span class="badge ok">مفعّل</span>') +
            "</td><td>" + esc(d.lastSyncAt ? (D.fmtDateTime ? D.fmtDateTime(d.lastSyncAt) : d.lastSyncAt) : "—") +
            '</td><td class="nowrap"><button class="btn small" data-act="dev-edit" data-id="' + esc(d.id) + '">تعديل</button> ' +
            '<button class="btn small danger" data-act="dev-del" data-id="' + esc(d.id) + '">حذف</button></td></tr>';
        }).join("") + "</tbody></table></div>"
        : '<div class="empty"><strong>مفيش أجهزة مسجلة</strong>اضغط «جهاز جديد» وسجّل اسم الجهاز والرقم التسلسلي.</div>') +
      "</div>" +
      '<div class="card" style="margin-top:14px"><div class="card-head"><h3>سجل سحب الماكينات</h3></div>' +
      (log.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الوقت</th><th>الجهاز</th><th>بواسطة</th><th>عدد البصمات</th></tr></thead><tbody>' +
        log.map(function (r) { return "<tr><td>" + esc(r.at) + "</td><td>" + esc(r.deviceId) + "</td><td>" + esc(r.by || "") + "</td><td>" + esc(r.count || 0) + "</td></tr>"; }).join("") +
        "</tbody></table></div>" : '<p class="small muted">مفيش عمليات سحب مسجلة.</p>') + "</div>";
    return { title: "أجهزة البصمة", crumb: "الربط وسجل السحب", html: html };
  };
  A["dev-new"] = function () { deviceModal({}); };
  A["dev-edit"] = function (id) {
    var d = arr("devices").filter(function (x) { return String(x.id) === String(id); })[0];
    if (!d) { D.toast("الجهاز مش موجود", true); return; }
    deviceModal(d);
  };
  function deviceModal(d) {
    D.modal("<h2>" + (d.id ? "تعديل جهاز" : "جهاز جديد") + "</h2>" +
      '<div class="field"><label for="dvName">اسم الجهاز</label><input class="input" id="dvName" value="' + esc(d.name || "") + '"></div>' +
      '<div class="field"><label for="dvSerial">الرقم التسلسلي</label><input class="input" id="dvSerial" dir="ltr" value="' + esc(d.serial || "") + '"></div>' +
      '<div class="field"><label for="dvBranch">الفرع</label><input class="input" id="dvBranch" value="' + esc(d.branch || "") + '"></div>' +
      '<div class="field"><label for="dvStatus">الحالة</label><select class="select" id="dvStatus">' +
        '<option value="active"' + (d.status !== "inactive" ? " selected" : "") + ">مفعّل</option>" +
        '<option value="inactive"' + (d.status === "inactive" ? " selected" : "") + ">موقوف</option></select></div>" +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:12px">' +
        '<button class="btn primary" data-act="dev-save" data-id="' + esc(d.id || "") + '">حفظ</button>' +
        '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  }
  A["dev-save"] = function (id) {
    var payload = { id: id || "", name: (document.getElementById("dvName") || {}).value, serial: (document.getElementById("dvSerial") || {}).value,
      branch: (document.getElementById("dvBranch") || {}).value, status: (document.getElementById("dvStatus") || {}).value };
    D.api({ action: "saveDevice", pin: S.pin, device: payload }).then(function () {
      D.closeModal(); D.toast("اتحفظ الجهاز");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["dev-del"] = function (id) {
    if (!window.confirm("تحذف الجهاز؟")) return;
    D.api({ action: "deleteDevice", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذف الجهاز"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  /* ======================= فحص كشف الراتب داخل شاشة الرواتب ======================= */
  var origPayroll = VIEWS.payroll;
  if (origPayroll) {
    VIEWS.payroll = function () {
      var out = origPayroll();
      if (!out || !out.html || out.__noCheck) return out;
      var m = curMonth();
      var chk = load("chk:" + m, "payrollCheck", { month: m });
      var box = "";
      if (chk.loading) box = '<div class="card" style="margin-bottom:12px"><h3>فحص كشف الراتب قبل الاعتماد</h3><p class="small muted">بيتحمّل…</p></div>';
      else if (chk.error) box = '<div class="card" style="margin-bottom:12px"><h3>فحص كشف الراتب قبل الاعتماد</h3><div class="error-box">' + esc(chk.error) + "</div></div>";
      else {
        var blocks = chk.notes.filter(function (n) { return n.severity === "block"; });
        var infos = chk.notes.filter(function (n) { return n.severity !== "block"; });
        box = '<div class="card" style="margin-bottom:12px"><div class="card-head"><h3>فحص كشف الراتب قبل الاعتماد</h3>' +
          (chk.period ? '<span class="badge">فترة الرواتب: ' + esc(chk.period.from) + ' → ' + esc(chk.period.to) + '</span>' : '') +
          '<span class="spacer"></span>' +
          (blocks.length ? '<span class="badge bad">' + blocks.length + " مهم</span>" : '<span class="badge ok">مفيش ملاحظات مانعة</span>') +
          '<span class="badge">' + infos.length + " للعلم</span></div>" +
          (chk.notes.length ? '<ul style="margin:8px 0;padding-inline-start:18px;font-size:13px;line-height:1.8">' +
            blocks.concat(infos).map(function (n) {
              return "<li>" + (n.severity === "block" ? '<span class="badge bad">مهم</span> ' : '<span class="badge">للعلم</span> ') + esc(n.message) + "</li>";
            }).join("") + "</ul>" : '<p class="small muted">مفيش ملاحظات — الكشف جاهز للمراجعة والاعتماد.</p>') + "</div>";
      }
      var marker = out.html.indexOf('<div class="card"');
      out.html = marker >= 0 ? out.html.slice(0, marker) + box + out.html.slice(marker) : box + out.html;
      return out;
    };
  }

  /* ======================= فهرس الإعدادات ======================= */
  var origSettings = VIEWS.settings;
  if (origSettings) {
    VIEWS.settings = function () {
      var out = origSettings();
      var cards = [
        ["setup", "أول تشغيل", "خطوات إعداد الشركة"],
        ["org_structure", "الهيكل التنظيمي", "الإدارات والمناصب"],
        ["shifts", "الورديات", "المواعيد والسماح"],
        ["punch_locations", "مواقع البصمة", "نقاط البصمة من الموبايل"],
        ["devices", "أجهزة البصمة", "الربط وسجل السحب"],
        ["leave_policy", "سياسة الإجازات", "الأنواع والاستحقاق"],
        ["holidays", "العطلات الرسمية", "التقويم"],
        ["payroll", "الرواتب والأرقام القانونية", "البنود والنسب"],
        ["accounts", "شجرة الحسابات والترحيل", "القيد المحاسبي"],
        ["users", "المستخدمون", "ربط الحساب بملف الموظف"],
        ["permissions", "الصلاحيات", "الأدوار والشاشات"],
        ["audit", "سجل التغييرات", "مين غيّر إيه"],
        ["screen_log", "سجل الشاشات", "من فتح أي شاشة"],
        ["letters", "الخطابات", "القوالب والترقيم"],
        ["expiry", "تنبيهات الانتهاء", "العقود والمستندات"],
        ["forms", "النماذج والطباعة", "نماذج جاهزة"]
      ];
      var index = '<div class="card" style="margin-bottom:14px"><div class="card-head"><h2>فهرس الإعدادات</h2></div>' +
        '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px">' +
        cards.map(function (c) {
          return '<button class="btn" style="text-align:start;justify-content:flex-start;min-height:56px;flex-direction:column;align-items:flex-start" data-act="go" data-id="' + c[0] + '" type="button">' +
            "<b>" + esc(c[1]) + '</b><span class="small muted">' + esc(c[2]) + "</span></button>";
        }).join("") + "</div></div>";
      out.html = index + out.html;
      return out;
    };
  }


  /* ======================= المهام والمهارات ======================= */
  function skillById(id) { return arr("skills").filter(function (s) { return String(s.id) === String(id); })[0] || null; }
  function empById(id) { return arr("employees").filter(function (e) { return String(e.id) === String(id); })[0] || null; }
  function scaleLabel(level) {
    var sc = arr("skillScales").filter(function (s) { return num(s.level) === num(level); })[0];
    return sc ? sc.label : String(level);
  }
  function levelOptions(sel) {
    var sc = arr("skillScales");
    if (!sc.length) sc = [{ level: 1, label: "مبتدئ" }, { level: 2, label: "أساسي" }, { level: 3, label: "متوسط" }, { level: 4, label: "متقدم" }, { level: 5, label: "خبير" }];
    return sc.map(function (s) { return '<option value="' + esc(s.level) + '"' + (num(sel) === num(s.level) ? " selected" : "") + ">" + esc(s.level + " — " + s.label) + "</option>"; }).join("");
  }

  VIEWS.skills = function () {
    var skills = arr("skills");
    var scales = arr("skillScales");
    var html = guard() +
      '<div class="card"><div class="card-head"><h2>مكتبة المهارات</h2><span class="spacer"></span>' +
        '<button class="btn small primary" data-act="skl-new" type="button">مهارة جديدة</button></div>' +
      '<p class="small muted">تعريف المهارات نفسها، وبعدها تُنسب للموظفين وتُطلب في متطلبات الوظائف.</p>' +
      (skills.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الكود</th><th>المهارة</th><th>التصنيف</th><th>الحالة</th><th></th></tr></thead><tbody>' +
        skills.map(function (s) {
          return '<tr><td class="ltr">' + esc(s.code) + "</td><td>" + esc(s.name) + "</td><td>" + esc(s.category || "—") +
            "</td><td>" + (String(s.active) === "0" ? '<span class="badge">موقوفة</span>' : '<span class="badge ok">مفعّلة</span>') +
            '</td><td class="nowrap"><button class="btn small" data-act="skl-edit" data-id="' + esc(s.id) + '">تعديل</button> ' +
            '<button class="btn small danger" data-act="skl-del" data-id="' + esc(s.id) + '">حذف</button></td></tr>';
        }).join("") + "</tbody></table></div>" : '<div class="empty"><strong>مفيش مهارات</strong>اضغط «مهارة جديدة» وابدأ بتعريف أول مهارة.</div>') +
      "</div>" +
      '<div class="card" style="margin-top:14px"><div class="card-head"><h2>مقياس المستويات</h2></div>' +
      '<p class="small muted">المستوى من 1 إلى 5 ويُستخدم في مهارات الموظفين ومتطلبات الوظائف.</p>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>المستوى</th><th>الاسم</th><th>الوصف</th></tr></thead><tbody>' +
      scales.map(function (s) {
        return "<tr><td>" + esc(s.level) + '</td><td><input class="input" id="scL' + esc(s.level) + '" value="' + esc(s.label) + '"></td>' +
          '<td><input class="input" id="scD' + esc(s.level) + '" value="' + esc(s.description || "") + '"></td></tr>';
      }).join("") + "</tbody></table></div>" +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:10px"><button class="btn small primary" data-act="scale-save" type="button">حفظ المقياس</button></div></div>';
    return { title: "مكتبة المهارات", crumb: skills.length + " مهارة", html: html };
  };
  A["skl-new"] = function () { skillModal({}); };
  A["skl-edit"] = function (id) {
    var s = skillById(id);
    if (!s) { D.toast("المهارة مش موجودة", true); return; }
    skillModal(s);
  };
  function skillModal(s) {
    D.modal("<h2>" + (s.id ? "تعديل مهارة" : "مهارة جديدة") + "</h2>" +
      '<div class="field"><label for="skCode">الكود (اختياري)</label><input class="input" id="skCode" dir="ltr" value="' + esc(s.code || "") + '"></div>' +
      '<div class="field"><label for="skName">اسم المهارة</label><input class="input" id="skName" value="' + esc(s.name || "") + '"></div>' +
      '<div class="field"><label for="skCat">التصنيف</label><input class="input" id="skCat" placeholder="مثال: فنية، سلوكية" value="' + esc(s.category || "") + '"></div>' +
      '<div class="field"><label for="skActive">الحالة</label><select class="select" id="skActive">' +
        '<option value="1"' + (String(s.active) !== "0" ? " selected" : "") + ">مفعّلة</option>" +
        '<option value="0"' + (String(s.active) === "0" ? " selected" : "") + ">موقوفة</option></select></div>" +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:12px">' +
        '<button class="btn primary" data-act="skl-save" data-id="' + esc(s.id || "") + '">حفظ</button>' +
        '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  }
  A["skl-save"] = function (id) {
    var payload = { id: id || "", code: (document.getElementById("skCode") || {}).value, name: (document.getElementById("skName") || {}).value,
      category: (document.getElementById("skCat") || {}).value, active: (document.getElementById("skActive") || {}).value };
    D.api({ action: "saveSkill", pin: S.pin, skill: payload }).then(function () {
      D.closeModal(); D.toast("اتحفظت المهارة"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["skl-del"] = function (id) {
    if (!window.confirm("تحذف المهارة؟ هتتشال من مهارات الموظفين ومتطلبات الوظائف كمان.")) return;
    D.api({ action: "deleteSkill", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذفت المهارة"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };
  A["scale-save"] = function () {
    var scales = arr("skillScales");
    var calls = scales.map(function (s) {
      return D.api({ action: "saveSkillScale", pin: S.pin, scale: {
        level: s.level, label: (document.getElementById("scL" + s.level) || {}).value, description: (document.getElementById("scD" + s.level) || {}).value
      } });
    });
    Promise.all(calls).then(function () { D.toast("اتحفظ المقياس"); return D.loadHr().then(function () { D.render(); }); })
      .catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  /* مصفوفة المهارات: مهارات كل موظف + الفجوة مع متطلبات وظيفته */
  VIEWS.skill_matrix = function () {
    var skills = arr("skills").filter(function (s) { return String(s.active) !== "0"; });
    var emps = arr("employees").filter(function (e) { return String(e.status) !== "ended"; });
    var es = arr("employeeSkills"), js = arr("jobSkills");
    var st = S.skillF || (S.skillF = { dept: "" });
    var depts = arr("departments");
    if (st.dept) emps = emps.filter(function (e) { return String(e.department) === String(st.dept); });
    var cur = {};
    es.forEach(function (x) { cur[String(x.employeeId) + "|" + String(x.skillId)] = x; });
    var reqsByTitle = {};
    js.forEach(function (r) { (reqsByTitle[String(r.jobTitle).trim()] = reqsByTitle[String(r.jobTitle).trim()] || []).push(r); });

    function gapOf(emp) {
      var reqs = reqsByTitle[String(emp.jobTitle || "").trim()] || [];
      var gaps = [];
      reqs.forEach(function (r) {
        var have = cur[String(emp.id) + "|" + String(r.skillId)];
        var lv = have ? num(have.level) : 0;
        if (lv < num(r.requiredLevel)) gaps.push({ skill: skillById(r.skillId), need: num(r.requiredLevel), have: lv });
      });
      return gaps;
    }

    var html = guard() + '<div class="card"><div class="card-head"><h2>مصفوفة المهارات</h2><span class="spacer"></span>' +
      '<select class="select" id="sklDept" aria-label="الإدارة" style="max-width:170px"><option value="">كل الإدارات</option>' +
        depts.map(function (d) { return '<option value="' + esc(d.id) + '"' + (String(d.id) === String(st.dept) ? " selected" : "") + ">" + esc(d.name) + "</option>"; }).join("") +
      "</select></div>" +
      '<p class="small muted">كل خانة = مستوى الموظف في المهارة. اضغط الخانة تعدّل المستوى. عمود «الفجوة» بيقارن مهارات الموظف بمتطلبات مسمّاه الوظيفي.</p>' +
      (emps.length && skills.length ? '<div class="table-wrap desk-only"><table class="data dense"><thead><tr><th>الموظف</th><th>المسمى</th>' +
        skills.map(function (s) { return "<th>" + esc(s.name) + "</th>"; }).join("") + "<th>الفجوة</th></tr></thead><tbody>" +
        emps.map(function (e) {
          var gaps = gapOf(e);
          return "<tr><td><div class=\"cell-name\">" + esc(e.name) + '</div><div class="cell-sub">' + esc(e.code || "") + "</div></td><td>" + esc(e.jobTitle || "—") + "</td>" +
            skills.map(function (s) {
              var x = cur[String(e.id) + "|" + String(s.id)];
              var lv = x ? num(x.level) : 0;
              return '<td><button class="btn small" data-act="esk-edit" data-id="' + esc(e.id) + '" data-skill="' + esc(s.id) + '">' +
                (lv ? '<span class="badge ok">' + esc(lv) + "</span>" : '<span class="muted">—</span>') + "</button></td>";
            }).join("") +
            "<td>" + (gaps.length ? '<span class="badge warn">' + gaps.length + " ناقص</span>" : (Object.keys(reqsByTitle).length ? '<span class="badge ok">مطابق</span>' : '<span class="muted">مفيش متطلبات</span>')) + "</td></tr>";
        }).join("") + "</tbody></table></div>" : '<div class="empty"><strong>مفيش بيانات كفاية</strong>لازم موظفين ومهارات معرّفة.</div>') +
      (emps.length && skills.length ? '<div class="mobile-cards">' + emps.map(function (e) {
        var gaps = gapOf(e);
        var mine = skills.map(function (s) {
          var x = cur[String(e.id) + "|" + String(s.id)];
          return x ? s.name + " " + x.level : null;
        }).filter(Boolean);
        return '<div class="mobile-card"><div class="mc-top"><div class="mc-name">' + esc(e.name) + '</div><span class="spacer"></span>' +
          (gaps.length ? '<span class="badge warn">' + gaps.length + " ناقص</span>" : '<span class="badge ok">مطابق</span>') + "</div>" +
          '<div class="mc-meta">' + esc(e.jobTitle || "—") + " · " + esc(mine.length ? mine.join(" · ") : "مفيش مهارات مسجلة") + "</div></div>";
      }).join("") + "</div>" : "") +
      "</div>";
    return { title: "مصفوفة المهارات", crumb: emps.length + " موظف × " + skills.length + " مهارة", html: html, after: function () {
      var sel = document.getElementById("sklDept");
      if (sel) sel.addEventListener("change", function () { S.skillF = { dept: sel.value }; D.render(); });
    } };
  };
  A["esk-edit"] = function (empId, el) {
    var skillId = el && el.getAttribute ? el.getAttribute("data-skill") : "";
    var e = empById(empId), s = skillById(skillId);
    if (!e || !s) { D.toast("البيانات مش موجودة", true); return; }
    var x = arr("employeeSkills").filter(function (k) { return String(k.employeeId) === String(empId) && String(k.skillId) === String(skillId); })[0];
    D.modal("<h2>مهارة " + esc(e.name) + " — " + esc(s.name) + "</h2>" +
      '<div class="field"><label for="esLevel">المستوى</label><select class="select" id="esLevel">' +
        '<option value="0"' + (!x ? " selected" : "") + ">— بدون مستوى —</option>" + levelOptions(x ? x.level : 0) + "</select></div>" +
      '<div class="field"><label for="esNote">ملاحظة</label><input class="input" id="esNote" value="' + esc(x ? (x.note || "") : "") + '"></div>' +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:12px">' +
        '<button class="btn primary" data-act="esk-save" data-id="' + esc(empId) + '" data-skill="' + esc(skillId) + '">حفظ</button>' +
        (x ? '<button class="btn danger" data-act="esk-del" data-id="' + esc(x.id) + '">حذف المهارة</button>' : "") +
        '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["esk-save"] = function (empId, el) {
    var skillId = el && el.getAttribute ? el.getAttribute("data-skill") : "";
    var level = num((document.getElementById("esLevel") || {}).value);
    if (!level) { D.toast("اختار مستوى من 1 لـ5", true); return; }
    D.api({ action: "saveEmployeeSkill", pin: S.pin, item: { employeeId: empId, skillId: skillId, level: level, note: (document.getElementById("esNote") || {}).value } })
      .then(function () { D.closeModal(); D.toast("اتحفظ المستوى"); return D.loadHr().then(function () { D.render(); }); })
      .catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["esk-del"] = function (id) {
    D.api({ action: "deleteEmployeeSkill", pin: S.pin, id: id }).then(function () {
      D.closeModal(); D.toast("اتحذفت المهارة من الموظف"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  /* متطلبات الوظائف */
  VIEWS.job_skills = function () {
    var js = arr("jobSkills");
    var titles = {};
    arr("employees").forEach(function (e) { if (e.jobTitle) titles[String(e.jobTitle).trim()] = true; });
    js.forEach(function (r) { if (r.jobTitle) titles[String(r.jobTitle).trim()] = true; });
    var list = Object.keys(titles).sort();
    var html = guard() + '<div class="card"><div class="card-head"><h2>متطلبات الوظائف</h2><span class="spacer"></span>' +
      '<button class="btn small primary" data-act="jsk-new" type="button">متطلب جديد</button></div>' +
      '<p class="small muted">كل متطلب مربوط بالمسمى الوظيفي، وكل من يشغل الوظيفة يرثه. الفجوة بتظهر في «مصفوفة المهارات».</p>' +
      (js.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الوظيفة</th><th>المهارة</th><th>المستوى المطلوب</th><th>ملاحظة</th><th></th></tr></thead><tbody>' +
        js.map(function (r) {
          var s = skillById(r.skillId);
          return "<tr><td>" + esc(r.jobTitle) + "</td><td>" + esc(s ? s.name : "—") + "</td><td>" + esc(r.requiredLevel + " — " + scaleLabel(r.requiredLevel)) +
            "</td><td>" + esc(r.note || "") + '</td><td><button class="btn small danger" data-act="jsk-del" data-id="' + esc(r.id) + '">حذف</button></td></tr>';
        }).join("") + "</tbody></table></div>" : '<div class="empty"><strong>مفيش متطلبات</strong>اضغط «متطلب جديد» واختار الوظيفة والمهارة والمستوى المطلوب.</div>') +
      "</div>";
    return { title: "متطلبات الوظائف", crumb: list.length + " وظيفة", html: html };
  };
  A["jsk-new"] = function () {
    var skills = arr("skills");
    if (!skills.length) { D.toast("عرّف مهارة في المكتبة الأول", true); return; }
    var titles = {};
    arr("employees").forEach(function (e) { if (e.jobTitle) titles[String(e.jobTitle).trim()] = true; });
    arr("jobSkills").forEach(function (r) { if (r.jobTitle) titles[String(r.jobTitle).trim()] = true; });
    var list = Object.keys(titles).sort();
    D.modal("<h2>متطلب مهارة جديد</h2>" +
      '<div class="field"><label for="jsTitle">المسمى الوظيفي</label><input class="input" id="jsTitle" list="jsTitles" placeholder="اكتب أو اختار">' +
        '<datalist id="jsTitles">' + list.map(function (t) { return '<option value="' + esc(t) + '">'; }).join("") + "</datalist></div>" +
      '<div class="field"><label for="jsSkill">المهارة</label><select class="select" id="jsSkill">' +
        skills.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.name) + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label for="jsLevel">المستوى المطلوب</label><select class="select" id="jsLevel">' + levelOptions(3) + "</select></div>" +
      '<div class="field"><label for="jsNote">ملاحظة</label><input class="input" id="jsNote"></div>' +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:12px">' +
        '<button class="btn primary" data-act="jsk-save">حفظ</button><button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["jsk-save"] = function () {
    var payload = { jobTitle: (document.getElementById("jsTitle") || {}).value, skillId: (document.getElementById("jsSkill") || {}).value,
      requiredLevel: num((document.getElementById("jsLevel") || {}).value), note: (document.getElementById("jsNote") || {}).value };
    D.api({ action: "saveJobSkill", pin: S.pin, item: payload }).then(function () {
      D.closeModal(); D.toast("اتحفظ المتطلب"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["jsk-del"] = function (id) {
    if (!window.confirm("تحذف المتطلب؟")) return;
    D.api({ action: "deleteJobSkill", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذف المتطلب"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  /* المهام */
  VIEWS.tasks = function () {
    var tasks = arr("tasks");
    var st = S.taskF || (S.taskF = { status: "" });
    var list = st.status ? tasks.filter(function (t) { return String(t.status) === st.status; }) : tasks;
    var STATUS = { open: "مفتوحة", in_progress: "جارية", done: "تمت" };
    var PRI = { low: "منخفضة", normal: "عادية", high: "عالية" };
    var html = guard() + '<div class="card"><div class="card-head"><h2>المهام</h2><span class="spacer"></span>' +
      '<select class="select" id="taskStatusF" aria-label="الحالة" style="max-width:150px"><option value="">كل الحالات</option>' +
        Object.keys(STATUS).map(function (k) { return '<option value="' + k + '"' + (st.status === k ? " selected" : "") + ">" + STATUS[k] + "</option>"; }).join("") +
      "</select>" +
      '<button class="btn small primary" data-act="task-new" type="button">مهمة جديدة</button></div>' +
      (list.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>المهمة</th><th>المسند إليه</th><th>الاستحقاق</th><th>الأولوية</th><th>الحالة</th><th></th></tr></thead><tbody>' +
        list.map(function (t) {
          var e = empById(t.assigneeId);
          return "<tr><td><div class=\"cell-name\">" + esc(t.title) + '</div><div class="cell-sub">' + esc(t.description || "") + "</div></td><td>" + esc(e ? e.name : "—") +
            '</td><td class="nowrap">' + esc(t.dueDate ? D.fmtDate(t.dueDate) : "—") + "</td><td>" + esc(PRI[t.priority] || t.priority || "") +
            '</td><td><span class="badge ' + (t.status === "done" ? "ok" : t.status === "in_progress" ? "warn" : "") + '">' + esc(STATUS[t.status] || t.status) + "</span></td>" +
            '<td class="nowrap"><button class="btn small" data-act="task-edit" data-id="' + esc(t.id) + '">تعديل</button> ' +
            (t.status !== "done" ? '<button class="btn small" data-act="task-done" data-id="' + esc(t.id) + '">تمّت</button> ' : "") +
            '<button class="btn small danger" data-act="task-del" data-id="' + esc(t.id) + '">حذف</button></td></tr>';
        }).join("") + "</tbody></table></div>" : '<div class="empty"><strong>مفيش مهام</strong>اضغط «مهمة جديدة» وأسندها لموظف بتاريخ استحقاق.</div>') +
      "</div>";
    return { title: "المهام", crumb: list.length + " مهمة", html: html, after: function () {
      var sel = document.getElementById("taskStatusF");
      if (sel) sel.addEventListener("change", function () { S.taskF = { status: sel.value }; D.render(); });
    } };
  };
  A["task-new"] = function () { taskModal({}); };
  A["task-edit"] = function (id) {
    var t = arr("tasks").filter(function (x) { return String(x.id) === String(id); })[0];
    if (!t) { D.toast("المهمة مش موجودة", true); return; }
    taskModal(t);
  };
  function taskModal(t) {
    var emps = arr("employees").filter(function (e) { return String(e.status) !== "ended"; });
    D.modal("<h2>" + (t.id ? "تعديل مهمة" : "مهمة جديدة") + "</h2>" +
      '<div class="field"><label for="tkTitle">العنوان</label><input class="input" id="tkTitle" value="' + esc(t.title || "") + '"></div>' +
      '<div class="field"><label for="tkDesc">الوصف</label><input class="input" id="tkDesc" value="' + esc(t.description || "") + '"></div>' +
      '<div class="field"><label for="tkAssignee">المسند إليه</label><select class="select" id="tkAssignee"><option value="">— بدون —</option>' +
        emps.map(function (e) { return '<option value="' + esc(e.id) + '"' + (String(t.assigneeId) === String(e.id) ? " selected" : "") + ">" + esc(e.name) + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label for="tkDue">تاريخ الاستحقاق</label><input class="input" type="date" id="tkDue" value="' + esc(t.dueDate || "") + '"></div>' +
      '<div class="field"><label for="tkStatus">الحالة</label><select class="select" id="tkStatus">' +
        '<option value="open"' + ((t.status || "open") === "open" ? " selected" : "") + ">مفتوحة</option>" +
        '<option value="in_progress"' + (t.status === "in_progress" ? " selected" : "") + ">جارية</option>" +
        '<option value="done"' + (t.status === "done" ? " selected" : "") + ">تمت</option></select></div>" +
      '<div class="field"><label for="tkPri">الأولوية</label><select class="select" id="tkPri">' +
        '<option value="low"' + (t.priority === "low" ? " selected" : "") + ">منخفضة</option>" +
        '<option value="normal"' + ((t.priority || "normal") === "normal" ? " selected" : "") + ">عادية</option>" +
        '<option value="high"' + (t.priority === "high" ? " selected" : "") + ">عالية</option></select></div>" +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:12px">' +
        '<button class="btn primary" data-act="task-save" data-id="' + esc(t.id || "") + '">حفظ</button>' +
        '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  }
  A["task-save"] = function (id) {
    var payload = { id: id || "", title: (document.getElementById("tkTitle") || {}).value, description: (document.getElementById("tkDesc") || {}).value,
      assigneeId: (document.getElementById("tkAssignee") || {}).value, dueDate: (document.getElementById("tkDue") || {}).value,
      status: (document.getElementById("tkStatus") || {}).value, priority: (document.getElementById("tkPri") || {}).value };
    D.api({ action: "saveTask", pin: S.pin, task: payload }).then(function () {
      D.closeModal(); D.toast("اتحفظت المهمة"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["task-done"] = function (id) {
    var t = arr("tasks").filter(function (x) { return String(x.id) === String(id); })[0];
    if (!t) return;
    var payload = { id: t.id, title: t.title, description: t.description, assigneeId: t.assigneeId, dueDate: t.dueDate, priority: t.priority, status: "done" };
    D.api({ action: "saveTask", pin: S.pin, task: payload }).then(function () {
      D.toast("المهمة اتقفلت"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["task-del"] = function (id) {
    if (!window.confirm("تحذف المهمة؟")) return;
    D.api({ action: "deleteTask", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذفت المهمة"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  /* ======================= لوحة التحكم الشاملة ======================= */
  /* كل كارت بيقرا من نفس مصفوفات S.hr اللي الشاشة بتقرا منها، أو من نفس
     إجراء الباك-إند اللي الشاشة بتناديه — فالرقم على الكارت ما يخالفش الشاشة. */
  function dArr(k) { var v = (S.hr || {})[k]; return Object.prototype.toString.call(v) === "[object Array]" ? v : []; }
  function dToday() { return D.todayISO ? D.todayISO() : new Date().toISOString().slice(0, 10); }
  function dMonth() { return D.thisMonthISO ? D.thisMonthISO() : new Date().toISOString().slice(0, 7); }
  function dActive() { return dArr("employees").filter(function (e) { return String(e.status) !== "ended"; }); }
  function dPlural(n, w) { return D.pl ? D.pl(n, w) : (n + " " + w); }
  function dashCard(o) {
    /* o: { title, value, note, go, empty, tone } */
    var val = o.empty ? '<span class="dash-empty">' + esc(o.empty) + "</span>" : '<div class="num">' + esc(o.value) + "</div>";
    return '<button class="kpi dash-card" type="button" data-act="go" data-id="' + esc(o.go) + '">' +
      '<div class="dash-title">' + esc(o.title) + "</div>" + val +
      (o.note ? '<div class="hint">' + esc(o.note) + "</div>" : "") +
      (o.tone ? '<span class="badge ' + o.tone + '" style="margin-top:4px">' + esc(o.badge || "") + "</span>" : "") +
      "</button>";
  }
  function dashSections() {
    var today = dToday(), month = dMonth();
    var emps = dArr("employees"), active = dActive();
    var att = dArr("attendance");
    var todayAtt = att.filter(function (r) { return String(r.date || "").slice(0, 10) === today; });
    var present = todayAtt.filter(function (r) { return r.status === "present" || r.status === "remote"; }).length;
    var late = todayAtt.filter(function (r) { return r.status === "late"; }).length;
    var absent = todayAtt.filter(function (r) { return r.status === "absent"; }).length;
    var recorded = {};
    todayAtt.forEach(function (r) { recorded[String(r.employeeId)] = true; });
    var missing = active.filter(function (e) { return !recorded[String(e.id)]; }).length;

    var leaves = dArr("leaves");
    var pendingLeaves = leaves.filter(function (l) { return l.status === "pending"; }).length;
    var monthLeaves = leaves.filter(function (l) { return String(l.fromDate || "").slice(0, 7) === month; }).length;
    var bals = dArr("leaveBalances").filter(function (b) { return num(b.remaining !== undefined ? b.remaining : b.available) > 0; }).length;

    var payLines = dArr("payroll").filter(function (l) { return String(l.month) === month; });
    var payNet = 0, payCost = 0, payGross = 0;
    payLines.forEach(function (l) {
      payNet += num(l.net); payGross += num(l.gross) || (num(l.basic) + num(l.allowances) + num(l.overtime) + num(l.bonus));
      payCost += num(l.costToCompany) || (num(l.gross) + num(l.employerInsurance));
    });
    var payStatus = payLines.length && payLines.every(function (l) { return l.status === "paid"; }) ? "مصروفة"
      : payLines.length && payLines.every(function (l) { return l.status === "approved" || l.status === "paid"; }) ? "معتمدة" : "مسودة";

    var openTasks = dArr("tasks").filter(function (t) { return t.status !== "done"; });
    var overdue = openTasks.filter(function (t) { return t.dueDate && String(t.dueDate).slice(0, 10) < today; }).length;

    /* فجوة المهارات: نفس قاعدة مصفوفة المهارات */
    var es = dArr("employeeSkills"), js = dArr("jobSkills");
    var curSkill = {};
    es.forEach(function (x) { curSkill[String(x.employeeId) + "|" + String(x.skillId)] = num(x.level); });
    var reqByTitle = {};
    js.forEach(function (r) { (reqByTitle[String(r.jobTitle || "").trim()] = reqByTitle[String(r.jobTitle || "").trim()] || []).push(r); });
    var gapCount = 0;
    active.forEach(function (e) {
      var reqs = reqByTitle[String(e.jobTitle || "").trim()] || [];
      reqs.forEach(function (r) { if ((curSkill[String(e.id) + "|" + String(r.skillId)] || 0) < num(r.requiredLevel)) gapCount++; });
    });

    var devices = dArr("devices");
    var lastSync = "";
    devices.forEach(function (d) { if (d.lastSyncAt && d.lastSyncAt > lastSync) lastSync = d.lastSyncAt; });

    var cycles = dArr("reviewCycles").filter(function (c) { return c.status !== "closed"; }).length;
    var runningTrainings = dArr("trainings").filter(function (t) { return t.status === "running" || t.status === "open"; }).length;
    var openReq = dArr("requests").filter(function (r) { return r.status === "open" || r.status === "in_progress"; }).length;
    var openGrv = dArr("grievances").filter(function (g) { return g.status === "open" || g.status === "under_review"; }).length;
    var custodyHeld = dArr("custody").filter(function (c) { return String(c.status) === "handed"; }).length;
    var openJobs = (S.jobs || []).filter(function (j) { return j.status === "open"; }).length;
    var candidates = (S.candidates || []).length;
    var defs = dArr("reportDefs").length;
    var skills = dArr("skills").length;
    var accounts = dArr("accounts").length;

    /* الأرقام اللي بتيجي من إجراءات: القيد، التأمينات، سجل الشاشات */
    var dc = S.dash = S.dash || {};
    var journal = dc["jrn:" + month], ins = dc["ins:" + month], slog = dc["slog:" + today];

    var cards = [
      dashCard({ title: "الموظفون", value: emps.length ? active.length : "", empty: emps.length ? "" : "لسه مفيش موظفين", note: emps.length ? emps.length + " ملف · " + dPlural(active.length, "على رأس العمل") : "ابدأ بإضافة أول موظف", go: "employees" }),
      dashCard({ title: "الحضور النهاردة", value: todayAtt.length ? (present + late) : "", empty: todayAtt.length ? "" : "مفيش سجلات اليوم", note: todayAtt.length ? "حضور " + present + " · تأخير " + late + " · غياب " + absent + " · بدون سجل " + missing : "لسه محدش سجّل حضور", go: "attendance", tone: absent ? "warn" : "", badge: absent ? absent + " غايب" : "" }),
      dashCard({ title: "الإجازات", value: leaves.length ? pendingLeaves : "", empty: leaves.length ? "" : "مفيش طلبات إجازة", note: leaves.length ? "بانتظار القرار " + pendingLeaves + " · طلبات الشهر " + monthLeaves + " · أرصدة متاحة " + bals : "ابدأ بطلب إجازة", go: "leave_requests", tone: pendingLeaves ? "warn" : "", badge: pendingLeaves ? "محتاجة قرار" : "" }),
      dashCard({ title: "الرواتب — " + monthLabel(month), value: payLines.length ? m0(payNet) : "", empty: payLines.length ? "" : "لسه مفيش مسير للشهر", note: payLines.length ? payStatus + " · إجمالي " + m0(payGross) + " · تكلفة الشركة " + m0(payCost) : "شغّل رواتب الشهر من شاشة الرواتب", go: "payroll", tone: payLines.length && payStatus === "مسودة" ? "warn" : payLines.length ? "ok" : "", badge: payLines.length ? payStatus : "" }),
      dashCard({ title: "القيد المحاسبي", value: journal && journal.accounts ? (journal.balanced ? "متوازن" : "غير متوازن") : "", empty: journal && journal.accounts ? "" : (journal && journal.error ? "مش متاح" : "بيتحمّل…"), note: journal && journal.accounts ? "مدين " + m0(journal.totals.debit) + " · دائن " + m0(journal.totals.credit) : "من سطور المسير وملف الترحيل", go: "payroll_journal", tone: journal && journal.accounts ? (journal.balanced ? "ok" : "bad") : "" }),
      dashCard({ title: "ملف التأمينات", value: ins && ins.rows ? ins.count : "", empty: ins && ins.rows ? (ins.count ? "" : "مفيش تأمينات للشهر") : (ins && ins.error ? "مش متاح" : "بيتحمّل…"), note: ins && ins.rows && ins.count ? "إجمالي " + m0(ins.totals.total) + " · عامل " + m0(ins.totals.ee) : "حصة العامل وصاحب العمل", go: "payroll_insurance" }),
      dashCard({ title: "المهام", value: dArr("tasks").length ? openTasks.length : "", empty: dArr("tasks").length ? "" : "مفيش مهام", note: dArr("tasks").length ? (overdue ? overdue + " متأخرة عن الاستحقاق" : "مفيش متأخر") : "أضف أول مهمة", go: "tasks", tone: overdue ? "bad" : "", badge: overdue ? overdue + " متأخرة" : "" }),
      dashCard({ title: "المهارات", value: skills ? skills : "", empty: skills ? "" : "مفيش مهارات معرّفة", note: skills ? (js.length ? gapCount + " فجوة مهارة بين الموظفين ومتطلبات وظائفهم" : "مفيش متطلبات وظائف لسه") : "ابدأ بمكتبة المهارات", go: "skill_matrix", tone: gapCount ? "warn" : "", badge: gapCount ? gapCount + " فجوة" : "" }),
      dashCard({ title: "سجل الشاشات", value: slog && slog.total !== undefined ? slog.total : "", empty: slog && slog.total !== undefined ? (slog.total ? "" : "مفيش نشاط النهاردة") : "بيتحمّل…", note: "زيارات النهاردة", go: "screen_log" }),
      dashCard({ title: "أجهزة البصمة", value: devices.length ? devices.length : "", empty: devices.length ? "" : "مفيش أجهزة مسجلة", note: devices.length ? (lastSync ? "آخر سحب " + D.fmtDateTime(lastSync) : "مفيش سحب مسجل") : "سجّل أول جهاز", go: "devices" }),
      dashCard({ title: "الموافقات", value: pendingLeaves, empty: "", note: pendingLeaves ? "طلبات إجازة بانتظار القرار" : "مفيش طلبات معلقة", go: "approvals" }),
      dashCard({ title: "التقارير", value: defs ? defs : "", empty: defs ? "" : "مفيش تعريفات محفوظة", note: defs ? "تعريف تقرير محفوظ" : "اعمل أول تقرير من المنشئ", go: "report_builder" }),
      dashCard({ title: "التوظيف", value: openJobs, empty: openJobs ? "" : "مفيش وظائف مفتوحة", note: dPlural(candidates, "مرشح"), go: "jobs" }),
      dashCard({ title: "التدريب", value: runningTrainings ? runningTrainings : "", empty: runningTrainings ? "" : "مفيش برامج جارية", note: runningTrainings ? "برنامج جاري أو مفتوح" : "ابدأ ببرنامج", go: "training" }),
      dashCard({ title: "الطلبات والشكاوى", value: openReq ? openReq : "", empty: openReq ? "" : "مفيش طلبات مفتوحة", note: openGrv ? openGrv + " تظلم مستني قرار" : "مفيش تظلمات معلقة", go: "requests" }),
      dashCard({ title: "العهد والأصول", value: custodyHeld ? custodyHeld : "", empty: custodyHeld ? "" : "مفيش عهد مسلّمة", note: "عهد بحوزة الموظفين", go: "assets" }),
      dashCard({ title: "الأداء", value: cycles ? cycles : "", empty: cycles ? "" : "مفيش دورات تقييم مفتوحة", note: "دورات تقييم جارية", go: "performance" }),
      dashCard({ title: "الحركات المستقلة", value: dArr("transactions").length ? dArr("transactions").length : "", empty: dArr("transactions").length ? "" : "مفيش حركات", note: dArr("transactions").length ? "إضافي ومكافآت وخصومات" : "أضف حركة أو استوردها", go: "transactions" }),
      dashCard({ title: "جدول الورديات", value: dArr("roster").length ? dArr("roster").length : "", empty: dArr("roster").length ? "" : "مفيش ورديات مجدولة", note: dArr("roster").length ? "يوم مخطّط للموظفين" : "جدول ورديات الشهر", go: "roster" }),
      dashCard({ title: "شجرة الحسابات", value: accounts ? accounts : "", empty: accounts ? "" : "مفيش حسابات", note: accounts ? dArr("postingMap").length + " بند ترحيل" : "ابدأ بالشجرة", go: "accounts" })
    ].join("");

    var alerts = [];
    if (pendingLeaves) alerts.push(dPlural(pendingLeaves, "طلب") + " إجازة مستنية قرارك.");
    if (overdue) alerts.push(overdue + " مهمة متأخرة عن تاريخ الاستحقاق.");
    if (absent) alerts.push(absent + " موظف مسجل غياب النهاردة.");
    if (payLines.length && payStatus === "مسودة") alerts.push("مسير " + monthLabel(month) + " لسه مسودة — راجعه واعتمده.");
    if (!emps.length) alerts.push("لسه مفيش ملفات موظفين — ابدأ بإضافة أول موظف.");
    if (!accounts) alerts.push("شجرة الحسابات لسه فاضية — افتح الإعدادات المحاسبية.");

    return {
      cards: cards,
      alerts: alerts
    };
  }

  var origOverview = VIEWS.hr_overview;
  VIEWS.hr_overview = function () {
    var out = origOverview ? origOverview() : { title: "نظرة عامة", html: "" };
    var sec = dashSections();
    var today = dToday(), month = dMonth();
    var dc = S.dash = S.dash || {};

    /* تحميل أرقام الإجراءات مرة واحدة لكل يوم/شهر — نفس إجراءات الشاشات */
    var need = [];
    if (!dc["jrn:" + month]) { dc["jrn:" + month] = { loading: true }; need.push(D.api({ action: "payrollJournal", pin: S.pin, month: month }).then(function (r) { dc["jrn:" + month] = r; }).catch(function (e) { dc["jrn:" + month] = { error: (e && e.message) || "مش متاح" }; })); }
    if (!dc["ins:" + month]) { dc["ins:" + month] = { loading: true }; need.push(D.api({ action: "insuranceFile", pin: S.pin, month: month }).then(function (r) { dc["ins:" + month] = r; }).catch(function (e) { dc["ins:" + month] = { error: (e && e.message) || "مش متاح" }; })); }
    if (!dc["slog:" + today]) { dc["slog:" + today] = { loading: true }; need.push(D.api({ action: "screenLogList", pin: S.pin, params: { from: today, to: today, limit: 1 } }).then(function (r) { dc["slog:" + today] = r; }).catch(function (e) { dc["slog:" + today] = { error: (e && e.message) || "مش متاح" }; })); }

    var dash = '<div class="card" style="margin-bottom:14px"><div class="card-head"><h2>كل الوحدات</h2>' +
      '<span class="spacer"></span><button class="btn small" data-act="go" data-id="reports_hub">لوحة التقارير</button></div>' +
      '<div class="grid dash-grid">' + sec.cards + "</div>" +
      '<p class="small muted" style="margin-top:10px">كل كارت بيفتح وحدته، والرقم محسوب من نفس بيانات الشاشة اللي بيفتحها.</p></div>';

    var alertsCard = '<div class="card"><div class="card-head"><h2>محتاج انتباهك</h2></div>' +
      (sec.alerts.length ? '<ul class="small" style="line-height:2;margin:0;padding-inline-start:18px">' + sec.alerts.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + "</ul>"
        : '<p class="small muted">كل حاجة تحت السيطرة.</p>') + "</div>";

    /* نحط شريط الوحدات فوق محتوى النظرة العامة الأصلي، ونستبدل كارت التنبيهات القديم */
    var marker = out.html.indexOf('<div class="grid kpis">');
    if (marker >= 0) {
      var endK = out.html.indexOf("</div>", marker);
      /* نسيب كروت KPI الأصلية ونحط الشريط الجديد بعدها */
      var insertAt = out.html.indexOf('<div class="grid two"', marker);
      if (insertAt < 0) insertAt = out.html.length;
      out.html = out.html.slice(0, insertAt) + dash + alertsCard + out.html.slice(insertAt);
    } else {
      out.html = dash + out.html;
    }
    out.after = function () {
      if (out._after) out._after();
      if (need.length) {
        Promise.all(need).then(function () { D.render(); });
      }
    };
    out._after = null;
    return out;
  };

  /* ======================= نماذج التقييم والعلاوات ======================= */
  VIEWS.perf_templates = function () {
    var tpls = arr("evalTemplates");
    var html = guard() + '<div class="card"><div class="card-head"><h2>نماذج التقييم</h2><span class="spacer"></span>' +
      '<button class="btn small primary" data-act="tpl-new" type="button">نموذج جديد</button></div>' +
      '<p class="small muted">كل نموذج عناصره وأوزانها ومجموعها 100.</p>' +
      (tpls.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>النموذج</th><th>العناصر</th><th>الحالة</th><th></th></tr></thead><tbody>' +
        tpls.map(function (t) {
          var crit = []; try { crit = JSON.parse(t.criteria || "[]"); } catch (e) {}
          return "<tr><td>" + esc(t.name) + "</td><td>" + esc(crit.map(function (c) { return c.name + " (" + c.weight + ")"; }).join(" · ")) +
            "</td><td>" + (String(t.active) === "0" ? '<span class="badge">موقوف</span>' : '<span class="badge ok">مفعّل</span>') +
            '</td><td class="nowrap"><button class="btn small" data-act="tpl-edit" data-id="' + esc(t.id) + '">تعديل</button> ' +
            '<button class="btn small danger" data-act="tpl-del" data-id="' + esc(t.id) + '">حذف</button></td></tr>';
        }).join("") + "</tbody></table></div>" : '<div class="empty"><strong>مفيش نماذج تقييم</strong>اضغط «نموذج جديد» وحدد العناصر والأوزان.</div>') +
      "</div>";
    return { title: "نماذج التقييم", crumb: tpls.length + " نموذج", html: html };
  };
  A["tpl-new"] = function () { templateModal({}); };
  A["tpl-edit"] = function (id) {
    var t = arr("evalTemplates").filter(function (x) { return String(x.id) === String(id); })[0];
    if (!t) { D.toast("النموذج مش موجود", true); return; }
    templateModal(t);
  };
  function templateModal(t) {
    var crit = []; try { crit = JSON.parse(t.criteria || "[]"); } catch (e) {}
    if (!crit.length) crit = [{ name: "الأداء", weight: 50 }, { name: "السلوك", weight: 50 }];
    D.modal("<h2>" + (t.id ? "تعديل نموذج" : "نموذج جديد") + "</h2>" +
      '<div class="field"><label for="tpName">اسم النموذج</label><input class="input" id="tpName" value="' + esc(t.name || "") + '"></div>' +
      '<div class="field"><label>عناصر التقييم والأوزان</label><div id="tpRows">' +
        crit.map(function (c) {
          return '<div class="file-actions" style="justify-content:flex-start;margin-bottom:6px">' +
            '<input class="input tp-cname" placeholder="اسم العنصر" value="' + esc(c.name) + '" style="max-width:220px">' +
            '<input class="input tp-cweight" type="number" min="1" max="100" value="' + esc(c.weight) + '" style="max-width:90px">' +
            '<button class="btn small danger" type="button" data-act="tpl-row-del">حذف</button></div>';
        }).join("") + "</div>" +
        '<button class="btn small" type="button" data-act="tpl-row-add">+ عنصر</button></div>' +
      '<div class="field"><label for="tpActive">الحالة</label><select class="select" id="tpActive">' +
        '<option value="1"' + (String(t.active) !== "0" ? " selected" : "") + ">مفعّل</option>" +
        '<option value="0"' + (String(t.active) === "0" ? " selected" : "") + ">موقوف</option></select></div>" +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:12px">' +
        '<button class="btn primary" data-act="tpl-save" data-id="' + esc(t.id || "") + '">حفظ</button>' +
        '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  }
  A["tpl-row-add"] = function () {
    var host = document.getElementById("tpRows");
    if (!host) return;
    var div = document.createElement("div");
    div.className = "file-actions";
    div.style.cssText = "justify-content:flex-start;margin-bottom:6px";
    div.innerHTML = '<input class="input tp-cname" placeholder="اسم العنصر" style="max-width:220px">' +
      '<input class="input tp-cweight" type="number" min="1" max="100" value="10" style="max-width:90px">' +
      '<button class="btn small danger" type="button" data-act="tpl-row-del">حذف</button>';
    host.appendChild(div);
  };
  A["tpl-row-del"] = function (id, el) {
    var row = el && el.closest ? el.closest("div") : null;
    if (row) row.parentNode.removeChild(row);
  };
  A["tpl-save"] = function (id) {
    var crit = [];
    Array.prototype.forEach.call(document.querySelectorAll("#tpRows .tp-cname"), function (inp) {
      var w = inp.parentNode.querySelector(".tp-cweight");
      crit.push({ name: inp.value, weight: num(w ? w.value : 0) });
    });
    var payload = { id: id || "", name: (document.getElementById("tpName") || {}).value, criteria: JSON.stringify(crit),
      active: (document.getElementById("tpActive") || {}).value };
    D.api({ action: "saveTemplate", pin: S.pin, template: payload }).then(function () {
      D.closeModal(); D.toast("اتحفظ النموذج"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["tpl-del"] = function (id) {
    if (!window.confirm("تحذف النموذج؟")) return;
    D.api({ action: "deleteTemplate", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذف النموذج"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  VIEWS.rewards = function () {
    var list = arr("rewards");
    var st = S.rewardF || (S.rewardF = { status: "" });
    if (st.status) list = list.filter(function (r) { return String(r.status) === st.status; });
    var TY = { raise: "علاوة", bonus: "مكافأة", promotion: "ترقية" };
    var ST = { proposed: "مقترح", applied: "مطبّق", rejected: "مستبعد" };
    var html = guard() + '<div class="card"><div class="card-head"><h2>العلاوات والمكافآت والترقيات</h2><span class="spacer"></span>' +
      '<select class="select" id="rwdStatusF" aria-label="الحالة" style="max-width:150px"><option value="">كل الحالات</option>' +
        Object.keys(ST).map(function (k) { return '<option value="' + k + '"' + (st.status === k ? " selected" : "") + ">" + ST[k] + "</option>"; }).join("") +
      "</select>" +
      '<button class="btn small primary" data-act="rwd-new" type="button">مقترح جديد</button></div>' +
      (list.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>النوع</th><th class="money">القيمة</th><th>السبب</th><th>الحالة</th><th></th></tr></thead><tbody>' +
        list.map(function (r) {
          return "<tr><td>" + esc(r.employeeName || "—") + "</td><td>" + esc(TY[r.type] || r.type) + '</td><td class="money">' + (r.type === "promotion" ? "—" : esc(m0(r.amount))) +
            "</td><td>" + esc(r.reason || "") + '</td><td><span class="badge ' + (r.status === "applied" ? "ok" : r.status === "rejected" ? "bad" : "warn") + '">' + esc(ST[r.status] || r.status) + "</span></td>" +
            '<td class="nowrap">' + (r.status === "proposed"
              ? '<button class="btn small" data-act="rwd-apply" data-id="' + esc(r.id) + '">تطبيق</button> ' +
                '<button class="btn small" data-act="rwd-reject" data-id="' + esc(r.id) + '">استبعاد</button> '
              : "") +
            '<button class="btn small danger" data-act="rwd-del" data-id="' + esc(r.id) + '">حذف</button></td></tr>';
        }).join("") + "</tbody></table></div>" : '<div class="empty"><strong>مفيش مقترحات</strong>اضغط «مقترح جديد» وأضف علاوة أو مكافأة أو ترقية.</div>') +
      "</div>";
    return { title: "العلاوات والمكافآت", crumb: list.length + " مقترح", html: html, after: function () {
      var sel = document.getElementById("rwdStatusF");
      if (sel) sel.addEventListener("change", function () { S.rewardF = { status: sel.value }; D.render(); });
    } };
  };
  A["rwd-new"] = function () {
    var emps = arr("employees").filter(function (e) { return String(e.status) !== "ended"; });
    D.modal("<h2>مقترح جديد</h2>" +
      '<div class="field"><label for="rwEmp">الموظف</label><select class="select" id="rwEmp">' +
        emps.map(function (e) { return '<option value="' + esc(e.id) + '">' + esc(e.name) + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label for="rwType">النوع</label><select class="select" id="rwType"><option value="raise">علاوة</option><option value="bonus">مكافأة</option><option value="promotion">ترقية</option></select></div>' +
      '<div class="field"><label for="rwAmount">القيمة</label><input class="input" type="number" id="rwAmount" min="0"></div>' +
      '<div class="field"><label for="rwReason">السبب</label><input class="input" id="rwReason"></div>' +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:12px">' +
        '<button class="btn primary" data-act="rwd-save">حفظ</button><button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["rwd-save"] = function () {
    var payload = { employeeId: (document.getElementById("rwEmp") || {}).value, type: (document.getElementById("rwType") || {}).value,
      amount: num((document.getElementById("rwAmount") || {}).value), reason: (document.getElementById("rwReason") || {}).value };
    D.api({ action: "saveReward", pin: S.pin, reward: payload }).then(function () {
      D.closeModal(); D.toast("اتحفظ المقترح"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["rwd-apply"] = function (id) {
    D.api({ action: "decideReward", pin: S.pin, id: id, status: "applied" }).then(function () {
      D.toast("اتطبّق المقترح"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر التطبيق", true); });
  };
  A["rwd-reject"] = function (id) {
    D.api({ action: "decideReward", pin: S.pin, id: id, status: "rejected" }).then(function () {
      D.toast("اتستبعد المقترح"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الاستبعاد", true); });
  };
  A["rwd-del"] = function (id) {
    if (!window.confirm("تحذف المقترح؟")) return;
    D.api({ action: "deleteReward", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذف المقترح"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  /* ======================= قواعد التنبيهات ======================= */
  VIEWS.alert_rules = function () {
    var rules = arr("alertRules");
    var log = arr("alertLog");
    var RECIP = { hr: "الموارد البشرية", manager: "المدير المباشر", dept_manager: "مدير الإدارة", employee: "الموظف", owner: "صاحب الشركة", group: "مجموعة مستخدمين" };
    var SCHED = { daily: "كل يوم صباحًا", weekly: "أول كل أسبوع", monthly: "أول كل شهر" };
    var html = guard() + '<div class="card"><div class="card-head"><h2>قواعد التنبيهات</h2><span class="spacer"></span>' +
      '<input class="input" id="alTestTo" type="email" placeholder="بريد الاختبار" dir="ltr" style="max-width:220px">' +
      '<button class="btn small" data-act="alert-test" type="button">إرسال تجربة</button></div>' +
      '<p class="small muted">كل تنبيه معطّل حتى تفعّله. «قبلها بـ» عدد الأيام قبل الاستحقاق. البريد بيتبعت من MailApp في Apps Script.</p>' +
      (rules.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>التنبيه</th><th>مفعّل</th><th>المستلم</th><th>الموعد</th><th>قبلها بـ (يوم)</th><th>البريد</th><th>الإشعار</th><th></th></tr></thead><tbody>' +
        rules.map(function (r) {
          return '<tr><td>' + esc(r.label) + '</td>' +
            '<td><input type="checkbox" data-al-enabled="' + esc(r.key) + '"' + (String(r.enabled) === "1" ? " checked" : "") + "></td>" +
            '<td><select class="select" data-al-recipients="' + esc(r.key) + '">' + Object.keys(RECIP).map(function (k) { return '<option value="' + k + '"' + (String(r.recipients) === k ? " selected" : "") + ">" + RECIP[k] + "</option>"; }).join("") + "</select></td>" +
            '<td><select class="select" data-al-schedule="' + esc(r.key) + '">' + Object.keys(SCHED).map(function (k) { return '<option value="' + k + '"' + (String(r.schedule) === k ? " selected" : "") + ">" + SCHED[k] + "</option>"; }).join("") + "</select></td>" +
            '<td><input class="input" type="number" min="0" data-al-days="' + esc(r.key) + '" value="' + esc(r.daysBefore || 0) + '" style="max-width:80px"></td>' +
            '<td><input type="checkbox" data-al-email="' + esc(r.key) + '"' + (String(r.email) === "1" ? " checked" : "") + "></td>" +
            '<td><input type="checkbox" data-al-push="' + esc(r.key) + '"' + (String(r.push) === "1" ? " checked" : "") + "></td>" +
            '<td><button class="btn small primary" data-act="alert-save" data-id="' + esc(r.key) + '" type="button">حفظ</button></td></tr>';
        }).join("") + "</tbody></table></div>" : '<div class="empty"><strong>مفيش قواعد</strong>أعد تحميل الصفحة لزرع القواعد الافتراضية.</div>') +
      "</div>" +
      (function () {
        var sch = arr("alertSchedules");
        var TY = { fixed_time: "وقت ثابت في اليوم", after_shift_start: "بعد بداية الوردية", after_shift_end: "بعد نهاية الوردية" };
        return '<div class="card" style="margin-top:14px"><div class="card-head"><h3>مواعيد التنبيهات</h3><span class="spacer"></span>' +
          '<button class="btn small primary" data-act="as-new" type="button">موعد جديد</button></div>' +
          '<p class="small muted">وقت ثابت في اليوم، أو بعد بداية/نهاية وردية كل موظف بإزاحة بالدقائق.</p>' +
          (sch.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموعد</th><th>النوع</th><th>الوقت / الإزاحة</th><th>الحالة</th><th></th></tr></thead><tbody>' +
            sch.map(function (x) {
              return "<tr><td>" + esc(x.name) + "</td><td>" + esc(TY[x.type] || x.type) + "</td><td>" +
                (x.type === "fixed_time" ? esc(x.time) : esc("+ " + (x.offsetMinutes || 0) + " دقيقة")) + "</td><td>" +
                (String(x.active) === "0" ? '<span class="badge">موقوف</span>' : '<span class="badge ok">مفعّل</span>') +
                '</td><td><button class="btn small danger" data-act="as-del" data-id="' + esc(x.id) + '">حذف</button></td></tr>';
            }).join("") + "</tbody></table></div>" : '<p class="small muted">مفيش مواعيد.</p>') + "</div>";
      })() +
      '<div class="card" style="margin-top:14px"><div class="card-head"><h3>سجل الإرسال</h3></div>' +
      (log.length ? '<div class="table-wrap"><table class="data dense"><thead><tr><th>الوقت</th><th>القاعدة</th><th>المستلم</th><th>القناة</th><th>الحالة</th><th>ملاحظة</th></tr></thead><tbody>' +
        log.map(function (x) {
          return "<tr><td class=\"nowrap\">" + esc(D.fmtDateTime ? D.fmtDateTime(x.at) : x.at) + "</td><td>" + esc(x.ruleKey) + "</td><td>" + esc(x.recipient) +
            "</td><td>" + esc(x.channel) + '</td><td><span class="badge ' + (x.status === "sent" ? "ok" : "bad") + '">' + esc(x.status === "sent" ? "تم الإرسال" : "فشل") + "</span></td><td>" + esc(x.note || "") + "</td></tr>";
        }).join("") + "</tbody></table></div>" : '<p class="small muted">مفيش رسائل مسجلة.</p>') + "</div>";
    return { title: "قواعد التنبيهات", crumb: rules.length + " قاعدة", html: html };
  };
  A["alert-save"] = function (key) {
    function val(sel) { var el = document.querySelector(sel); return el ? (el.type === "checkbox" ? (el.checked ? "1" : "0") : el.value) : ""; }
    var rule = { key: key, enabled: val('[data-al-enabled="' + key + '"]'), recipients: val('[data-al-recipients="' + key + '"]'),
      schedule: val('[data-al-schedule="' + key + '"]'), daysBefore: num(val('[data-al-days="' + key + '"]')),
      email: val('[data-al-email="' + key + '"]'), push: val('[data-al-push="' + key + '"]') };
    D.api({ action: "saveAlertRule", pin: S.pin, rule: rule }).then(function () {
      D.toast("اتحفظت قاعدة التنبيه"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["as-new"] = function () {
    D.modal("<h2>موعد تنبيه جديد</h2>" +
      '<div class="field"><label for="asName">اسم الموعد</label><input class="input" id="asName"></div>' +
      '<div class="field"><label for="asType">النوع</label><select class="select" id="asType">' +
        '<option value="fixed_time">وقت ثابت في اليوم</option>' +
        '<option value="after_shift_start">بعد بداية الوردية</option>' +
        '<option value="after_shift_end">بعد نهاية الوردية</option></select></div>' +
      '<div class="field"><label for="asTime">الوقت (لو وقت ثابت)</label><input class="input" type="time" id="asTime" value="08:00"></div>' +
      '<div class="field"><label for="asOffset">الإزاحة بالدقائق (لو بعد الوردية)</label><input class="input" type="number" id="asOffset" min="0" max="720" value="0"></div>' +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:12px">' +
        '<button class="btn primary" data-act="as-save">حفظ</button><button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["as-save"] = function () {
    var payload = { name: (document.getElementById("asName") || {}).value, type: (document.getElementById("asType") || {}).value,
      time: (document.getElementById("asTime") || {}).value, offsetMinutes: num((document.getElementById("asOffset") || {}).value) };
    D.api({ action: "saveAlertSchedule", pin: S.pin, schedule: payload }).then(function () {
      D.closeModal(); D.toast("اتحفظ الموعد"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["as-del"] = function (id) {
    if (!window.confirm("تحذف الموعد؟")) return;
    D.api({ action: "deleteAlertSchedule", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذف الموعد"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };
  A["alert-test"] = function () {
    var to = (document.getElementById("alTestTo") || {}).value || "";
    if (!to) { D.toast("اكتب بريد للاختبار", true); return; }
    D.api({ action: "alertTest", pin: S.pin, to: to }).then(function () {
      D.toast("اتبعت رسالة تجربة إلى " + to); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الإرسال", true); });
  };

  /* ======================= تحليل الرواتب ======================= */
  VIEWS.payroll_analysis = function () {
    var m = curMonth();
    var lines = arr("payroll").filter(function (l) { return String(l.month) === m; });
    var depts = arr("departments"), emps = arr("employees");
    var deptOf = {};
    emps.forEach(function (e) { deptOf[String(e.id)] = String(e.department || ""); });
    var deptName = {};
    depts.forEach(function (d) { deptName[String(d.id)] = d.name; });
    var byDept = {};
    var t = { gross: 0, net: 0, insurance: 0, employer: 0, tax: 0, absence: 0, overtime: 0, bonus: 0, cost: 0 };
    lines.forEach(function (l) {
      var g = num(l.gross) || (num(l.basic) + num(l.allowances) + num(l.overtime) + num(l.bonus));
      var dept = deptName[deptOf[String(l.employeeId)]] || "بدون إدارة";
      if (!byDept[dept]) byDept[dept] = { dept: dept, count: 0, gross: 0, net: 0, insurance: 0, absence: 0, cost: 0 };
      var b = byDept[dept];
      b.count++; b.gross += g; b.net += num(l.net);
      b.insurance += num(l.employeeInsurance || l.insurance);
      b.absence += num(l.absenceDeduction);
      b.cost += num(l.costToCompany) || (g + num(l.employerInsurance));
      t.gross += g; t.net += num(l.net); t.insurance += num(l.employeeInsurance || l.insurance);
      t.employer += num(l.employerInsurance); t.tax += num(l.tax); t.absence += num(l.absenceDeduction);
      t.overtime += num(l.overtime); t.bonus += num(l.bonus);
      t.cost += num(l.costToCompany) || (g + num(l.employerInsurance));
    });
    var rows = Object.keys(byDept).map(function (k) { return byDept[k]; }).sort(function (a, b) { return b.net - a.net; });
    var html = guard() + '<div class="card"><div class="card-head"><h2>تحليل الرواتب — ' + esc(monthLabel(m)) + '</h2><span class="spacer"></span>' +
      monthField("panMonth") +
      '<button class="btn small" data-act="pan-export" type="button">Excel</button>' +
      '<button class="btn small danger" data-act="pan-delrun" type="button">حذف مسير الشهر</button></div>';
    if (!lines.length) html += '<div class="empty"><strong>مفيش مسير للشهر ده</strong>شغّل الرواتب من شاشة الرواتب.</div>';
    else {
      html += '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px">' +
        [["الإجمالي", m0(t.gross)], ["الصافي", m0(t.net)], ["التأمينات (عامل)", m0(t.insurance)], ["حصة الشركة", m0(t.employer)],
         ["الضريبة", m0(t.tax)], ["خصم الغياب", m0(t.absence)], ["الإضافي", m0(t.overtime)], ["المكافآت", m0(t.bonus)], ["تكلفة الشركة", m0(t.cost)]]
        .map(function (x) { return '<div class="card kpi-tile" style="margin:0"><div class="small muted">' + esc(x[0]) + '</div><div style="font-size:18px;font-weight:800">' + esc(x[1]) + "</div></div>"; }).join("") + "</div>" +
        '<div class="table-wrap"><table class="data"><thead><tr><th>الإدارة</th><th>عدد</th><th class="money">الإجمالي</th><th class="money">الصافي</th><th class="money">تأمينات</th><th class="money">خصم غياب</th><th class="money">التكلفة</th></tr></thead><tbody>' +
        rows.map(function (b) {
          return "<tr><td>" + esc(b.dept) + "</td><td>" + b.count + '</td><td class="money">' + esc(m0(b.gross)) +
            '</td><td class="money">' + esc(m0(b.net)) + '</td><td class="money">' + esc(m0(b.insurance)) +
            '</td><td class="money">' + esc(m0(b.absence)) + '</td><td class="money">' + esc(m0(b.cost)) + "</td></tr>";
        }).join("") +
        '<tr><td><b>الإجمالي</b></td><td><b>' + lines.length + '</b></td><td class="money strong">' + esc(m0(t.gross)) +
        '</td><td class="money strong">' + esc(m0(t.net)) + '</td><td class="money strong">' + esc(m0(t.insurance)) +
        '</td><td class="money strong">' + esc(m0(t.absence)) + '</td><td class="money strong">' + esc(m0(t.cost)) + "</td></tr></tbody></table></div>";
    }
    html += "</div>";
    return { title: "تحليل الرواتب", crumb: monthLabel(m), html: html, after: function () { bindMonth("panMonth"); } };
  };
  A["pan-export"] = function () {
    var m = curMonth();
    var lines = arr("payroll").filter(function (l) { return String(l.month) === m; });
    if (!lines.length) { D.toast("مفيش بيانات تتصدّر", true); return; }
    window.MasarExport.excel("masar-payroll-analysis-" + m, "تحليل الرواتب — " + monthLabel(m),
      ["الموظف", "الإجمالي", "الصافي", "التأمينات", "خصم الغياب", "التكلفة"],
      lines.map(function (l) { return [l.employeeName || "", l.gross || "", l.net || "", l.employeeInsurance || l.insurance || "", l.absenceDeduction || 0, l.costToCompany || ""]; }));
    D.toast("اتنزّل ملف Excel");
  };
  A["pan-delrun"] = function () {
    var m = curMonth();
    if (!window.confirm("حذف كل سطور مسير " + monthLabel(m) + "؟ المسودة بس هي اللي بتتحذف.")) return;
    D.api({ action: "deletePayrollRun", pin: S.pin, month: m }).then(function (res) {
      D.toast("اتحذف المسير (" + (res.deleted || 0) + " سطر)"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  /* ======================= v15: جدول الورديات ======================= */
  VIEWS.roster = function () {
    var st = S.rosterF || (S.rosterF = { month: curMonth() });
    var m = st.month;
    var y = Number(m.slice(0, 4)), mo = Number(m.slice(5, 7));
    var days = new Date(y, mo, 0).getDate();
    var emps = arr("employees").filter(function (e) { return String(e.status) !== "ended"; });
    var shifts = arr("shifts");
    var shiftById = {};
    shifts.forEach(function (s) { shiftById[String(s.id)] = s; });
    var map = {};
    arr("roster").forEach(function (r) { map[String(r.employeeId) + "|" + String(r.date).slice(0, 10)] = r; });
    var head = "<tr><th>الموظف</th>";
    for (var d = 1; d <= days; d++) head += '<th style="min-width:34px">' + d + "</th>";
    head += "</tr>";
    var rows = emps.map(function (e) {
      var tds = "<td><div class=\"cell-name\">" + esc(e.name) + '</div></td>';
      for (var d = 1; d <= days; d++) {
        var iso = m + "-" + (d < 10 ? "0" : "") + d;
        var r = map[String(e.id) + "|" + iso];
        var sh = r ? shiftById[String(r.shiftId)] : null;
        tds += '<td><button class="btn small" style="padding:2px 6px;min-width:30px" data-act="rst-edit" data-id="' + esc(e.id) + '" data-date="' + iso + '" title="' + esc(iso) + '">' + (sh ? esc(String(sh.name || "").slice(0, 2)) : "·") + "</button></td>";
      }
      return "<tr>" + tds + "</tr>";
    }).join("");
    var html = guard() + '<div class="card"><div class="card-head"><h2>جدول الورديات</h2><span class="spacer"></span>' + monthField("rstMonth") + "</div>" +
      '<p class="small muted">اضغط أي خانة تحدد وردية الموظف في اليوم ده. الحضور والانصراف والغياب بيتبعوا الوردية.</p>' +
      (emps.length ? '<div class="table-wrap" style="overflow-x:auto"><table class="data dense"><thead>' + head + "</thead><tbody>" + rows + "</tbody></table></div>"
        : '<div class="empty"><strong>مفيش موظفين</strong>ضيف موظفين الأول.</div>') + "</div>";
    return { title: "جدول الورديات", crumb: monthLabel(m), html: html, after: function () {
      var el = document.getElementById("rstMonth");
      if (el) el.addEventListener("change", function () { if (el.value) { S.rosterF = { month: el.value }; D.render(); } });
    } };
  };
  A["rst-edit"] = function (empId, el) {
    var date = el && el.getAttribute ? el.getAttribute("data-date") : "";
    var e = empById(empId);
    var cur = arr("roster").filter(function (r) { return String(r.employeeId) === String(empId) && String(r.date).slice(0, 10) === date; })[0];
    var shifts = arr("shifts");
    D.modal("<h2>وردية " + esc(e ? e.name : "") + " — " + esc(date) + "</h2>" +
      '<div class="field"><label for="rstShift">الوردية</label><select class="select" id="rstShift"><option value="">— بدون وردية —</option>' +
        shifts.map(function (s) { return '<option value="' + esc(s.id) + '"' + (cur && String(cur.shiftId) === String(s.id) ? " selected" : "") + ">" + esc(s.name + " · " + s.startTime + "–" + s.endTime) + "</option>"; }).join("") + "</select></div>" +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:12px">' +
        '<button class="btn primary" data-act="rst-save" data-id="' + esc(empId) + '" data-date="' + esc(date) + '">حفظ</button>' +
        '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["rst-save"] = function (empId, el) {
    var date = el && el.getAttribute ? el.getAttribute("data-date") : "";
    var shiftId = (document.getElementById("rstShift") || {}).value || "";
    D.api({ action: "saveRosterCell", pin: S.pin, cell: { employeeId: empId, date: date, shiftId: shiftId } }).then(function () {
      D.closeModal(); D.toast("اتحفظت الوردية"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  /* ======================= v15: بصمة يدوية ======================= */
  var origAtt = VIEWS.attendance;
  if (origAtt) {
    VIEWS.attendance = function () {
      var out = origAtt();
      if (!out || !out.html) return out;
      out.html += '<div class="card" style="margin-top:12px"><div class="card-head"><h3>بصمة يدوية</h3><span class="spacer"></span>' +
        '<button class="btn small primary" data-act="mp-new" type="button">＋ بصمة</button></div>' +
        '<p class="small muted">سجّل حضور أو انصراف لموظف في يوم محدد. البصمة المستقبلية مرفوضة.</p></div>';
      return out;
    };
  }
  A["mp-new"] = function () {
    var emps = arr("employees").filter(function (e) { return String(e.status) !== "ended"; });
    D.modal("<h2>بصمة يدوية</h2>" +
      '<div class="field"><label for="mpEmp">الموظف</label><select class="select" id="mpEmp">' +
        emps.map(function (e) { return '<option value="' + esc(e.id) + '">' + esc(e.name) + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label for="mpDate">التاريخ</label><input class="input" type="date" id="mpDate" value="' + esc(D.todayISO ? D.todayISO() : "") + '"></div>' +
      '<div class="field"><label for="mpTime">الوقت</label><input class="input" type="time" id="mpTime"></div>' +
      '<div class="field"><label for="mpType">النوع</label><select class="select" id="mpType"><option value="auto">تلقائي</option><option value="in">حضور</option><option value="out">انصراف</option></select></div>' +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:12px">' +
        '<button class="btn primary" data-act="mp-save">تسجيل البصمة</button><button class="btn" data-act="close-modal">إغلاق</button></div>');
  };
  A["mp-save"] = function () {
    var payload = { employeeId: (document.getElementById("mpEmp") || {}).value, date: (document.getElementById("mpDate") || {}).value,
      time: (document.getElementById("mpTime") || {}).value, type: (document.getElementById("mpType") || {}).value };
    if (!payload.time) { D.toast("الوقت مطلوب", true); return; }
    D.api({ action: "manualPunch", pin: S.pin, punch: payload }).then(function (res) {
      D.closeModal(); D.toast("اتسجلت البصمة" + (res.action === "checkIn" ? " (حضور)" : "")); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر التسجيل", true); });
  };

  /* ======================= v15: الحركات المستقلة ======================= */
  VIEWS.transactions = function () {
    var list = arr("transactions");
    var st = S.txFilter || (S.txFilter = { type: "" });
    if (st.type) list = list.filter(function (t) { return String(t.type) === st.type; });
    var TY = { overtime: "إضافي", bonus: "مكافأة", deduction: "خصم" };
    var html = guard() + '<div class="card"><div class="card-head"><h2>الحركات المستقلة</h2><span class="spacer"></span>' +
      '<select class="select" id="txTypeF" style="max-width:150px"><option value="">كل الأنواع</option>' +
        Object.keys(TY).map(function (k) { return '<option value="' + k + '"' + (st.type === k ? " selected" : "") + ">" + TY[k] + "</option>"; }).join("") +
      "</select>" +
      '<button class="btn small" data-act="tx-import" type="button">استيراد</button>' +
      '<button class="btn small primary" data-act="tx-new" type="button">حركة جديدة</button></div>' +
      '<p class="small muted">إضافي ومكافآت وخصومات لشهر محدد — بتدخل مسير الشهر تلقائيًا وقت الحساب.</p>' +
      (list.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>النوع</th><th>التاريخ</th><th>الشهر</th><th class="money">المبلغ</th><th>ملاحظة</th><th></th></tr></thead><tbody>' +
        list.map(function (t) {
          return "<tr><td>" + esc(t.employeeName || "—") + "</td><td>" + esc(TY[t.type] || t.type) + '</td><td class="nowrap">' + esc(t.date ? D.fmtDate(t.date) : "—") +
            '</td><td class="ltr">' + esc(t.month || "") + '</td><td class="money">' + esc(m0(t.amount)) + "</td><td>" + esc(t.note || "") +
            '</td><td><button class="btn small danger" data-act="tx-del" data-id="' + esc(t.id) + '">حذف</button></td></tr>';
        }).join("") + "</tbody></table></div>" : '<div class="empty"><strong>مفيش حركات</strong>اضغط «حركة جديدة» أو «استيراد».</div>') + "</div>";
    return { title: "الحركات المستقلة", crumb: list.length + " حركة", html: html, after: function () {
      var sel = document.getElementById("txTypeF");
      if (sel) sel.addEventListener("change", function () { S.txFilter = { type: sel.value }; D.render(); });
    } };
  };
  A["tx-new"] = function () {
    var emps = arr("employees").filter(function (e) { return String(e.status) !== "ended"; });
    D.modal("<h2>حركة جديدة</h2>" +
      '<div class="field"><label for="txEmp">الموظف</label><select class="select" id="txEmp">' + emps.map(function (e) { return '<option value="' + esc(e.id) + '">' + esc(e.name) + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label for="txType">النوع</label><select class="select" id="txType"><option value="overtime">إضافي</option><option value="bonus">مكافأة</option><option value="deduction">خصم</option></select></div>' +
      '<div class="field"><label for="txDate">التاريخ</label><input class="input" type="date" id="txDate" value="' + esc(D.todayISO ? D.todayISO() : "") + '"></div>' +
      '<div class="field"><label for="txMonth">شهر الصرف</label><input class="input" type="month" id="txMonth" value="' + esc(curMonth()) + '"></div>' +
      '<div class="field"><label for="txAmount">المبلغ</label><input class="input" type="number" id="txAmount" min="0"></div>' +
      '<div class="field"><label for="txNote">ملاحظة</label><input class="input" id="txNote"></div>' +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:12px">' +
        '<button class="btn primary" data-act="tx-save">حفظ</button><button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["tx-save"] = function () {
    var payload = { employeeId: (document.getElementById("txEmp") || {}).value, type: (document.getElementById("txType") || {}).value,
      date: (document.getElementById("txDate") || {}).value, month: (document.getElementById("txMonth") || {}).value,
      amount: num((document.getElementById("txAmount") || {}).value), note: (document.getElementById("txNote") || {}).value };
    D.api({ action: "saveTransaction", pin: S.pin, transaction: payload }).then(function () {
      D.closeModal(); D.toast("اتحفظت الحركة"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["tx-del"] = function (id) {
    if (!window.confirm("تحذف الحركة؟")) return;
    D.api({ action: "deleteTransaction", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذفت الحركة"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };
  A["tx-import"] = function () {
    D.modal("<h2>استيراد حركات</h2>" +
      '<p class="small muted">أعمدة CSV: كود الموظف، النوع (overtime/bonus/deduction)، التاريخ YYYY-MM-DD، الشهر YYYY-MM، المبلغ، ملاحظة.</p>' +
      '<div class="field"><label for="txImpText">الصق المحتوى</label><textarea class="input" id="txImpText" rows="7" dir="ltr" placeholder="MSR-010,bonus,2027-01-10,2027-01,500,مكافأة"></textarea></div>' +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:12px">' +
        '<button class="btn primary" data-act="tx-imp-save">رفع</button>' +
        '<button class="btn" data-act="tx-template">تحميل قالب</button>' +
        '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["tx-template"] = function () {
    var blob = new Blob(["\uFEFF" + "كود الموظف,النوع,التاريخ,الشهر,المبلغ,ملاحظة\nMSR-010,bonus,2027-01-10,2027-01,500,مكافأة"], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "masar-transactions-template.csv"; a.click();
    D.toast("اتنزّل القالب");
  };
  A["tx-imp-save"] = function () {
    var raw = ((document.getElementById("txImpText") || {}).value || "").trim();
    if (!raw) { D.toast("الصق البيانات الأول", true); return; }
    var lines = raw.split(/\r?\n/).filter(function (l) { return l.trim(); });
    var rows = lines.map(function (l) {
      var c = l.split(",").map(function (x) { return x.trim(); });
      if (c[0] && /كود|code/i.test(c[0])) return null;
      return { code: c[0], type: c[1], date: c[2], month: c[3], amount: num(c[4]), note: c[5] || "" };
    }).filter(Boolean);
    D.api({ action: "importTransactions", pin: S.pin, rows: rows }).then(function (res) {
      D.closeModal();
      D.toast("اتسجل " + (res.created || 0) + " حركة" + (res.skipped ? " · متخطى " + res.skipped : "") + ((res.errors && res.errors.length) ? " — " + res.errors[0] : ""), (res.skipped || 0) > 0);
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الاستيراد", true); });
  };

  /* ======================= v15: العملات والأبعاد ======================= */
  VIEWS.currencies = function () {
    var curs = arr("currencies"), dims = arr("dimensions");
    var html = guard() +
      '<div class="card"><div class="card-head"><h2>العملات</h2><span class="spacer"></span>' +
        '<button class="btn small primary" data-act="cur-new" type="button">عملة جديدة</button></div>' +
      (curs.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الكود</th><th>الاسم</th><th>الرمز</th><th>سعر الصرف</th><th>أساسية</th><th>الحالة</th><th></th></tr></thead><tbody>' +
        curs.map(function (c) {
          return '<tr><td class="ltr">' + esc(c.code) + "</td><td>" + esc(c.name) + "</td><td>" + esc(c.symbol || "") +
            "</td><td>" + esc(c.rate) + "</td><td>" + (String(c.isBase) === "1" ? '<span class="badge ok">أساسية</span>' : "—") +
            "</td><td>" + (String(c.active) === "0" ? '<span class="badge">موقوفة</span>' : '<span class="badge ok">مفعّلة</span>') +
            '</td><td><button class="btn small danger" data-act="cur-del" data-id="' + esc(c.id) + '">حذف</button></td></tr>';
        }).join("") + "</tbody></table></div>" : '<p class="small muted">مفيش عملات مسجلة — أضف العملة الأساسية (مثل EGP).</p>') + "</div>" +
      '<div class="card" style="margin-top:14px"><div class="card-head"><h2>الأبعاد المالية</h2><span class="spacer"></span>' +
        '<button class="btn small primary" data-act="dim-new" type="button">بُعد جديد</button></div>' +
      (dims.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>البُعد</th><th>النوع</th><th>القيم</th><th></th></tr></thead><tbody>' +
        dims.map(function (d) {
          return "<tr><td>" + esc(d.name) + "</td><td>" + esc(d.type === "branch" ? "فرع" : d.type === "project" ? "مشروع" : "مركز تكلفة") +
            "</td><td>" + esc(d.values || "") + '</td><td><button class="btn small danger" data-act="dim-del" data-id="' + esc(d.id) + '">حذف</button></td></tr>';
        }).join("") + "</tbody></table></div>" : '<p class="small muted">مفيش أبعاد مسجلة.</p>') + "</div>";
    return { title: "العملات والأبعاد المالية", crumb: "الإعدادات المحاسبية", html: html };
  };
  A["cur-new"] = function () {
    D.modal("<h2>عملة جديدة</h2>" +
      '<div class="field"><label for="cuCode">الكود</label><input class="input" id="cuCode" dir="ltr" placeholder="EGP"></div>' +
      '<div class="field"><label for="cuName">الاسم</label><input class="input" id="cuName" placeholder="جنيه مصري"></div>' +
      '<div class="field"><label for="cuSymbol">الرمز</label><input class="input" id="cuSymbol" placeholder="ج.م"></div>' +
      '<div class="field"><label for="cuRate">سعر الصرف</label><input class="input" type="number" id="cuRate" value="1"></div>' +
      '<div class="field"><label><input type="checkbox" id="cuBase"> العملة الأساسية</label></div>' +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:12px">' +
        '<button class="btn primary" data-act="cur-save">حفظ</button><button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["cur-save"] = function () {
    var payload = { code: (document.getElementById("cuCode") || {}).value, name: (document.getElementById("cuName") || {}).value,
      symbol: (document.getElementById("cuSymbol") || {}).value, rate: num((document.getElementById("cuRate") || {}).value),
      isBase: (document.getElementById("cuBase") || {}).checked ? "1" : "0" };
    D.api({ action: "saveCurrency", pin: S.pin, currency: payload }).then(function () {
      D.closeModal(); D.toast("اتحفظت العملة"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["cur-del"] = function (id) {
    if (!window.confirm("تحذف العملة؟")) return;
    D.api({ action: "deleteCurrency", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذفت العملة"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };
  A["dim-new"] = function () {
    D.modal("<h2>بُعد مالي جديد</h2>" +
      '<div class="field"><label for="dmName">الاسم</label><input class="input" id="dmName"></div>' +
      '<div class="field"><label for="dmType">النوع</label><select class="select" id="dmType"><option value="cost_center">مركز تكلفة</option><option value="branch">فرع</option><option value="project">مشروع</option></select></div>' +
      '<div class="field"><label for="dmVals">القيم (مفصولة بفاصلة)</label><input class="input" id="dmVals"></div>' +
      '<div class="file-actions" style="justify-content:flex-start;margin-top:12px">' +
        '<button class="btn primary" data-act="dim-save">حفظ</button><button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["dim-save"] = function () {
    var payload = { name: (document.getElementById("dmName") || {}).value, type: (document.getElementById("dmType") || {}).value, values: (document.getElementById("dmVals") || {}).value };
    D.api({ action: "saveDimension", pin: S.pin, dimension: payload }).then(function () {
      D.closeModal(); D.toast("اتحفظ البُعد"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };
  A["dim-del"] = function (id) {
    if (!window.confirm("تحذف البُعد؟")) return;
    D.api({ action: "deleteDimension", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذف البُعد"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  /* ======================= تسجيل فتح الشاشات ======================= */





  var lastLogged = "";
  var logQueue = [], logTimer = null;
  function flushScreenLog() {
    if (logTimer) { clearTimeout(logTimer); logTimer = null; }
    if (!logQueue.length) return;
    var batch = logQueue.slice(0, 50); logQueue = [];
    try { D.api({ action: "logScreen", views: batch }).catch(function () {}); } catch (e) {}
  }
  window.MasarScreenLog = function (view, title) {
    if (D.DEMO || !view) return;
    if (lastLogged === view) return;
    lastLogged = view;
    logQueue.push({ view: view, title: title || "" });
    if (logQueue.length >= 25) { flushScreenLog(); return; }
    if (!logTimer) logTimer = setTimeout(flushScreenLog, 8000);
  };
  window.addEventListener("pagehide", flushScreenLog);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flushScreenLog(); });

  /* ======================= القائمة ======================= */
  if (D.addNav) {
    D.addNav("payroll", [["payroll_insurance", "ملف التأمينات"], ["payroll_journal", "القيد المحاسبي"], ["payroll_analysis", "تحليل الرواتب"]]);
    D.addNav("reports", [["report_builder", "منشئ التقارير"], ["screen_log", "سجل الشاشات"]]);
    D.addNav("settings", [["accounts", "شجرة الحسابات"], ["devices", "أجهزة البصمة"], ["screen_log", "سجل الشاشات"]]);
    D.addNav("att", [["devices", "أجهزة البصمة"]]);
    D.addNav("perf", [["tasks", "المهام"], ["skills", "مكتبة المهارات"], ["skill_matrix", "مصفوفة المهارات"], ["job_skills", "متطلبات الوظائف"]]);
    D.addNav("perf", [["perf_templates", "نماذج التقييم"], ["rewards", "العلاوات والمكافآت"]]);
    D.addNav("home", [["alert_rules", "قواعد التنبيهات"]]);
    D.addNav("att", [["roster", "جدول الورديات"]]);
    D.addNav("payroll", [["transactions", "الحركات المستقلة"]]);
    D.addNav("settings", [["currencies", "العملات والأبعاد"]]);
  }

  /* ======================= ملف الموظف: المهارات والمهام ======================= */
  var origEmployee = VIEWS.employee;
  if (origEmployee) {
    VIEWS.employee = function () {
      var out = origEmployee();
      if (!out || !out.html) return out;
      var empId = S.sel;
      var e = arr("employees").filter(function (x) { return String(x.id) === String(empId); })[0];
      if (!e) return out;
      var mine = arr("employeeSkills").filter(function (x) { return String(x.employeeId) === String(empId); });
      var reqs = arr("jobSkills").filter(function (r) { return String(r.jobTitle || "").trim() === String(e.jobTitle || "").trim(); });
      var gaps = reqs.filter(function (r) {
        var have = mine.filter(function (x) { return String(x.skillId) === String(r.skillId); })[0];
        return !have || num(have.level) < num(r.requiredLevel);
      });
      var myTasks = arr("tasks").filter(function (t) { return String(t.assigneeId) === String(empId) && t.status !== "done"; });
      var skillsHtml = '<div class="card" style="margin-top:14px"><div class="card-head"><h3>المهارات</h3><span class="spacer"></span>' +
        '<button class="btn small" data-act="go" data-id="skill_matrix">مصفوفة المهارات</button></div>' +
        (mine.length ? '<div class="file-actions" style="justify-content:flex-start;flex-wrap:wrap">' +
          mine.map(function (x) {
            var sk = skillById(x.skillId);
            return '<span class="badge ok">' + esc((sk ? sk.name : "—") + " · " + x.level) + "</span>";
          }).join("") + "</div>" : '<p class="small muted">مفيش مهارات مسجلة للموظف ده.</p>') +
        (reqs.length ? '<p class="small muted" style="margin-top:8px">' + (gaps.length
          ? "فجوة " + gaps.length + " من متطلبات «" + esc(e.jobTitle || "") + "»: " + gaps.map(function (r) { var sk = skillById(r.skillId); return esc((sk ? sk.name : "") + " (مطلوب " + r.requiredLevel + ")"); }).join("، ")
          : "مطابق لمتطلبات «" + esc(e.jobTitle || "") + "».") + "</p>" : "") + "</div>";
      var tasksHtml = '<div class="card" style="margin-top:14px"><div class="card-head"><h3>المهام المفتوحة</h3><span class="spacer"></span>' +
        '<button class="btn small" data-act="go" data-id="tasks">كل المهام</button></div>' +
        (myTasks.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>المهمة</th><th>الاستحقاق</th><th>الحالة</th></tr></thead><tbody>' +
          myTasks.map(function (t) {
            return "<tr><td>" + esc(t.title) + '</td><td class="nowrap">' + esc(t.dueDate ? D.fmtDate(t.dueDate) : "—") +
              "</td><td>" + esc({ open: "مفتوحة", in_progress: "جارية" }[t.status] || t.status) + "</td></tr>";
          }).join("") + "</tbody></table></div>" : '<p class="small muted">مفيش مهام مفتوحة للموظف ده.</p>') + "</div>";
      out.html += skillsHtml + tasksHtml;
      return out;
    };
  }
})();