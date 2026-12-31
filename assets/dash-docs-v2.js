/* ============================================================
   مسار — المرحلة السادسة: الخطابات وتنبيهات الانتهاء
   قوالب قابلة للتعديل، ترقيم تسلسلي من السيرفر، وطباعة بترويسة.
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  var S = D.S, esc = D.esc, num = D.num;
  var VIEWS = D.VIEWS, A = window.DashActions;

  function hr() { return S.hr || {}; }
  function arr(k) { var v = hr()[k]; return Object.prototype.toString.call(v) === "[object Array]" ? v : []; }
  function templates() { return arr("letterTemplates"); }
  function letters() { return arr("letters").slice().sort(function (a, b) { return String(b.serial).localeCompare(String(a.serial)); }); }
  function emps() { return arr("employees").filter(function (e) { return String(e.status) !== "ended"; }); }
  function empById(id) { return arr("employees").filter(function (e) { return String(e.id) === String(id); })[0] || null; }
  function today() { return new Date().toISOString().slice(0, 10); }
  function brand() {
    return (window.MASAR_CONFIG && MASAR_CONFIG.companyName) ? String(MASAR_CONFIG.companyName).split(/\s*[–-]\s*/)[0] : "مسار";
  }

  var alertsCache = null;
  function ensureAlerts() {
    if (alertsCache || S.alertsBusy) return;
    S.alertsBusy = true;
    D.api({ action: "expiryAlerts", pin: S.pin, days: 60 }).then(function (res) {
      alertsCache = res; S.alertsBusy = false; D.render();
    }).catch(function (e) { S.alertsBusy = false; S.alertsError = e.message; D.render(); });
  }
  function clearAlerts() { alertsCache = null; }

  /* ---------------- الخطابات ---------------- */
  VIEWS.letters = function () {
    var rows = letters();
    var tpls = templates();
    var table = rows.length ? '<div class="table-wrap"><table class="data"><thead><tr>' +
      "<th>الرقم</th><th>الموظف</th><th>الموضوع</th><th>التاريخ</th><th>أُصدر بواسطة</th><th></th></tr></thead><tbody>" +
      rows.map(function (l) {
        return "<tr><td><bdi dir='ltr'>" + esc(l.serial) + "</bdi></td>" +
          "<td>" + esc(l.employeeName || (empById(l.employeeId) || {}).name || "—") + "</td>" +
          "<td>" + esc(l.subject || "—") + "</td>" +
          "<td>" + esc(D.fmtDate(l.issuedAt)) + "</td>" +
          "<td>" + esc(l.issuedBy || "—") + "</td>" +
          '<td class="nowrap"><button class="btn small" data-act="print-letter" data-id="' + esc(l.id) + '">طباعة</button> ' +
          '<button class="btn small danger" data-act="del-letter" data-id="' + esc(l.id) + '">حذف</button></td></tr>';
      }).join("") + "</tbody></table></div>"
      : '<div class="empty"><strong>مفيش خطابات لسه</strong>اضغط «إصدار خطاب» واختار القالب والموظف.</div>';

    var cards = '<div class="mobile-cards">' + rows.map(function (l) {
      return '<div class="mobile-card"><div class="mc-top"><span class="mc-name">' + esc(l.employeeName || "") + "</span>" +
        '<span class="badge"><bdi dir="ltr">' + esc(l.serial) + "</bdi></span></div>" +
        '<div class="mc-meta"><span>' + esc(l.subject || "") + "</span><span>" + esc(D.fmtDate(l.issuedAt)) + "</span></div>" +
        '<div class="file-actions"><button class="btn small" data-act="print-letter" data-id="' + esc(l.id) + '">طباعة</button>' +
        '<button class="btn small danger" data-act="del-letter" data-id="' + esc(l.id) + '">حذف</button></div></div>';
    }).join("") + "</div>";

    var tplList = tpls.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>القالب</th><th>الموضوع</th><th>لمين</th><th>الحالة</th><th></th></tr></thead><tbody>' +
      tpls.map(function (t) {
        return "<tr><td><div style=\"font-weight:700\">" + esc(t.name) + '</div><div class="cell-sub"><bdi dir="ltr">' + esc(t.code) + "</bdi></div></td>" +
          "<td>" + esc(t.subject || "—") + "</td>" +
          "<td>" + (String(t.audience) === "external" ? "جهة خارجية" : "الموظف") + "</td>" +
          "<td>" + (String(t.active) === "false" ? '<span class="badge">موقوف</span>' : '<span class="badge ok">مفعّل</span>') + "</td>" +
          '<td><button class="btn small" data-act="edit-template" data-id="' + esc(t.id) + '">تعديل</button> ' +
          '<button class="btn small primary" data-act="issue-letter" data-id="' + esc(t.id) + '">إصدار</button></td></tr>';
      }).join("") + "</tbody></table></div>" : '<p class="small muted">مفيش قوالب.</p>';

    return {
      title: "الخطابات",
      crumb: "قوالب + ترقيم تسلسلي + طباعة",
      html: '<div class="card"><div class="card-head"><h2>الخطابات الصادرة</h2><span class="spacer"></span>' +
          '<button class="btn small primary" data-act="issue-letter">إصدار خطاب</button></div>' +
          '<div class="result-line" style="justify-content:flex-start;gap:8px;margin-bottom:10px">' +
            '<span class="badge">' + rows.length + " خطاب</span>" +
            '<span class="badge">الرقم الجاي: <bdi dir="ltr">' + esc(nextSerialGuess()) + "</bdi></span></div>" +
          table + cards + "</div>" +
        '<div class="card"><div class="card-head"><h2>القوالب</h2><span class="spacer"></span>' +
          '<button class="btn small" data-act="edit-template">قالب جديد</button></div>' + tplList + "</div>"
    };
  };

  function nextSerialGuess() {
    var y = today().slice(0, 4);
    var max = 0;
    letters().forEach(function (l) {
      var s = String(l.serial || "");
      if (s.indexOf("LET-" + y + "-") !== 0) return;
      var n = Number(s.slice(("LET-" + y + "-").length));
      if (n > max) max = n;
    });
    return "LET-" + y + "-" + String(max + 1).padStart(4, "0");
  }

  A["issue-letter"] = function (tplId) {
    var tpls = templates();
    if (!tpls.length) { D.toast("ضيف قالب الأول", true); return; }
    var chosen = tpls.filter(function (t) { return String(t.id) === String(tplId); })[0] || tpls[0];
    var empOpts = emps().map(function (e) { return '<option value="' + esc(e.id) + '">' + esc(e.name) + "</option>"; }).join("");
    var tplOpts = tpls.map(function (t) {
      return '<option value="' + esc(t.id) + '"' + (t.id === chosen.id ? " selected" : "") + ">" + esc(t.name) + "</option>";
    }).join("");
    D.modal("<h2>إصدار خطاب</h2>" +
      '<div class="field"><label for="ltTpl">القالب</label><select class="select" id="ltTpl">' + tplOpts + "</select></div>" +
      '<div class="field" style="margin-top:10px"><label for="ltEmp">الموظف</label><select class="select" id="ltEmp">' + empOpts + "</select></div>" +
      '<div class="field" style="margin-top:10px"><label for="ltSubject">الموضوع</label><input class="input" id="ltSubject" value="' + esc(chosen.subject || "") + '"></div>' +
      '<div class="field" style="margin-top:10px"><label for="ltBody">النص (المتغيرات بتتعبّى تلقائيًا)</label>' +
        '<textarea class="textarea" id="ltBody" style="min-height:180px">' + esc(chosen.body || "") + "</textarea></div>" +
      '<div class="hint-box" style="margin-top:8px">المتغيرات المتاحة: {{name}} {{jobTitle}} {{department}} {{basicSalary}} {{hireDate}} {{nationalId}} {{insuranceNo}} {{contractEnd}} {{today}} {{serial}}</div>' +
      '<div class="modal-foot"><button class="btn primary" data-act="save-letter">إصدار</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
    var sel = document.getElementById("ltTpl");
    if (sel) sel.addEventListener("change", function () {
      var t = tpls.filter(function (x) { return String(x.id) === sel.value; })[0];
      if (!t) return;
      document.getElementById("ltSubject").value = t.subject || "";
      document.getElementById("ltBody").value = t.body || "";
    });
  };

  A["save-letter"] = function () {
    function v(k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; }
    if (!v("ltEmp")) { D.toast("اختار الموظف", true); return; }
    if (!v("ltBody")) { D.toast("نص الخطاب فاضي", true); return; }
    D.api({ action: "issueLetter", pin: S.pin, letter: {
      employeeId: v("ltEmp"), templateId: v("ltTpl"), subject: v("ltSubject"), body: v("ltBody")
    } }).then(function (res) {
      D.closeModal();
      D.toast("اتصدر الخطاب برقم " + (res && res.letter ? res.letter.serial : ""));
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الإصدار", true); });
  };

  A["del-letter"] = function (id) {
    if (!window.confirm("تحذف الخطاب؟ الرقم التسلسلي مش هيتعاد استخدامه.")) return;
    D.api({ action: "deleteLetter", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذف"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  A["print-letter"] = function (id) {
    var l = letters().filter(function (x) { return String(x.id) === String(id); })[0];
    if (!l) return;
    var e = empById(l.employeeId) || {};
    var html = "<!doctype html><html lang='ar' dir='rtl'><head><meta charset='utf-8'>" +
      "<title>" + esc(l.subject || "خطاب") + " — " + esc(l.serial) + "</title>" +
      "<style>@page{size:A4;margin:22mm}body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:#12211f;line-height:2;margin:0}" +
      ".sheet{max-width:720px;margin:0 auto}.head{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #0b5e52;padding-bottom:10px;margin-bottom:26px}" +
      ".brand{font-weight:800;font-size:19px;color:#0b5e52}.brand small{display:block;font-weight:400;font-size:12px;color:#6b7c79}" +
      ".serial{font-size:12px;color:#6b7c79;text-align:left}.serial b{display:block;color:#12211f;font-size:13px}" +
      ".subject{font-weight:800;font-size:16px;margin:0 0 18px}.body{white-space:pre-wrap;font-size:14.5px}" +
      ".sign{margin-top:52px;display:flex;justify-content:space-between;font-size:12.5px;color:#41524f}" +
      ".sign div{width:45%;border-top:1px solid #9fb3ae;padding-top:6px;text-align:center}" +
      ".foot{margin-top:34px;font-size:11px;color:#8a9a96;text-align:center;border-top:1px solid #dbe7e4;padding-top:8px}</style></head><body><div class='sheet'>" +
      "<div class='head'><div class='brand'>" + esc(brand()) + "<small>إدارة الموارد البشرية</small></div>" +
      "<div class='serial'>الرقم<bdi dir='ltr'>" + esc(l.serial) + "</bdi><b>" + esc(D.fmtDate(l.issuedAt)) + "</b></div></div>" +
      "<div class='subject'>" + esc(l.subject || "") + "</div>" +
      "<div class='body'>" + esc(l.body || "") + "</div>" +
      "<div class='sign'><div>توقيع الموظف</div><div>مدير الموارد البشرية</div></div>" +
      "<div class='foot'>" + esc(brand()) + " · " + esc(e.code || "") + " · " + esc(l.issuedBy || "") + "</div>" +
      "</div></body></html>";
    var w = window.open("", "_blank");
    if (!w) { D.toast("المتصفح منع فتح نافذة الطباعة", true); return; }
    w.document.open(); w.document.write(html); w.document.close(); w.focus();
    setTimeout(function () { try { w.print(); } catch (err) {} }, 500);
  };

  A["edit-template"] = function (id) {
    var t = templates().filter(function (x) { return String(x.id) === String(id); })[0] || {};
    D.modal("<h2>" + (t.id ? "تعديل قالب" : "قالب جديد") + "</h2>" +
      '<div class="grid two">' +
        '<div class="field"><label for="tpName">الاسم *</label><input class="input" id="tpName" value="' + esc(t.name || "") + '"></div>' +
        '<div class="field"><label for="tpCode">الكود</label><input class="input" id="tpCode" value="' + esc(t.code || "") + '"></div>' +
        '<div class="field"><label for="tpSubject">الموضوع</label><input class="input" id="tpSubject" value="' + esc(t.subject || "") + '"></div>' +
        '<div class="field"><label for="tpAudience">لمين</label><select class="select" id="tpAudience">' +
          '<option value="external"' + (String(t.audience) === "external" ? " selected" : "") + ">جهة خارجية</option>" +
          '<option value="employee"' + (String(t.audience) === "employee" ? " selected" : "") + ">الموظف</option></select></div></div>" +
      '<div class="field" style="margin-top:10px"><label for="tpBody">النص *</label>' +
        '<textarea class="textarea" id="tpBody" style="min-height:200px">' + esc(t.body || "") + "</textarea></div>" +
      '<div class="field" style="margin-top:10px"><label for="tpNote">ملاحظة</label><input class="input" id="tpNote" value="' + esc(t.note || "") + '"></div>' +
      '<div class="modal-foot"><button class="btn primary" data-act="save-template"' + (t.id ? ' data-id="' + esc(t.id) + '"' : "") + ">حفظ</button>" +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["save-template"] = function (id) {
    function v(k) { var el = document.getElementById(k); return el ? el.value.trim() : ""; }
    if (!v("tpName") || !v("tpBody")) { D.toast("الاسم والنص مطلوبين", true); return; }
    var t = { name: v("tpName"), code: v("tpCode"), subject: v("tpSubject"), audience: v("tpAudience"), body: v("tpBody"), note: v("tpNote"), active: "true" };
    if (id) t.id = id;
    D.api({ action: "saveLetterTemplate", pin: S.pin, template: t }).then(function () {
      D.closeModal(); D.toast("اتحفظ القالب"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  /* ---------------- تنبيهات الانتهاء ---------------- */
  VIEWS.expiry = function () {
    ensureAlerts();
    var data = alertsCache;
    var alerts = data ? data.alerts : [];
    var expired = alerts.filter(function (a) { return a.daysLeft < 0; });
    var soon = alerts.filter(function (a) { return a.daysLeft >= 0; });
    function row(a) {
      var tone = a.daysLeft < 0 ? "bad" : a.daysLeft <= 30 ? "warn" : "ok";
      var label = a.daysLeft < 0 ? "منتهي من " + Math.abs(a.daysLeft) + " يوم"
        : a.daysLeft === 0 ? "بينتهي النهارده" : "فاضل " + a.daysLeft + " يوم";
      return "<tr><td>" + esc(a.employeeName || "—") + "</td>" +
        "<td>" + esc(a.title) + "</td>" +
        "<td>" + (a.kind === "contract" ? "عقد" : "مستند") + "</td>" +
        "<td>" + esc(D.fmtDate(a.dueDate)) + "</td>" +
        '<td><span class="badge ' + tone + '">' + esc(label) + "</span></td></tr>";
    }
    var body = alerts.length
      ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>البند</th><th>النوع</th><th>التاريخ</th><th>الحالة</th></tr></thead><tbody>' +
        alerts.map(row).join("") + "</tbody></table></div>" +
        '<div class="mobile-cards">' + alerts.map(function (a) {
          return '<div class="mobile-card"><div class="mc-top"><span class="mc-name">' + esc(a.employeeName || "") + "</span>" +
            '<span class="badge ' + (a.daysLeft < 0 ? "bad" : a.daysLeft <= 30 ? "warn" : "ok") + '">' +
            (a.daysLeft < 0 ? "منتهي" : a.daysLeft + " يوم") + "</span></div>" +
            '<div class="mc-meta"><span>' + esc(a.title) + "</span><span>" + esc(D.fmtDate(a.dueDate)) + "</span></div></div>";
        }).join("") + "</div>"
      : (data ? '<div class="empty"><strong>مفيش حاجة قربت تنتهي</strong>كل المستندات والعقود سليمة خلال 60 يوم.</div>'
        : '<p class="small muted">بيحمّل…</p>');

    return {
      title: "تنبيهات الانتهاء",
      crumb: "مستندات وعقود خلال 60 يوم",
      html: '<div class="card"><div class="card-head"><h2>قرب ينتهي</h2><span class="spacer"></span>' +
          '<button class="btn small" data-act="refresh-alerts">تحديث</button></div>' +
        '<div class="result-line" style="justify-content:flex-start;gap:8px;margin-bottom:10px">' +
          '<span class="badge bad">منتهي: ' + expired.length + "</span>" +
          '<span class="badge warn">قرب ينتهي: ' + soon.length + "</span></div>" +
        body +
        (S.alertsError ? '<div class="error-box" style="margin-top:12px">' + esc(S.alertsError) + "</div>" : "") +
        '<p class="small muted" style="margin-top:12px">التنبيهات بتتحسب من تاريخ انتهاء المستندات في ملف الموظف ومن تاريخ نهاية العقد. ضيف التواريخ في ملف الموظف عشان تظهر هنا.</p>' +
        "</div>"
    };
  };
  A["refresh-alerts"] = function () { clearAlerts(); ensureAlerts(); D.render(); };

  /* ---------------- القائمة ---------------- */
  (function registerNav() {
    var NAV = D.NAV;
    if (!Array.isArray(NAV)) return;
    var has = {};
    NAV.forEach(function (n) { if (!n.group) has[n[0]] = true; });
    var wanted = [["letters", "الخطابات", "📄"], ["expiry", "تنبيهات الانتهاء", "⏰"]];
    var missing = wanted.filter(function (w) { return !has[w[0]]; });
    if (!missing.length) return;
    var at = -1;
    for (var i = 0; i < NAV.length; i++) { if (!NAV[i].group && NAV[i][0] === "holidays") { at = i; break; } }
    if (at < 0) { for (i = 0; i < NAV.length; i++) { if (!NAV[i].group && NAV[i][0] === "leave_policy") { at = i; break; } } }
    NAV.splice.apply(NAV, [at + 1, 0].concat(missing));
  })();

  window.DocsViews = VIEWS;
})();
