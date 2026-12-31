/* ============================================================
   مسار — المستخدمون (الحسابات والدخول)
   الباك-إند فيه listUsers و saveUser من زمان، ومفيش شاشة بتستخدمهم:
   يعني محدش يقدر يعمل حساب لموظف ولا يغيّر دور من الواجهة.
   الشاشة دي بتستخدم نفس الإجراءين الموجودين — مفيش أكشن جديد.
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  if (!D) return;
  var S = D.S, esc = D.esc, num = D.num;
  var VIEWS = D.VIEWS, A = window.DashActions;

  var ROLE_FALLBACK = {
    hr_admin: "المالك", hr_manager: "مدير موارد بشرية", payroll_officer: "مسؤول رواتب",
    recruiter: "مسؤول توظيف", manager: "مدير مباشر", employee: "موظف"
  };

  function st() {
    if (!S.users) S.users = { list: null, loading: false, error: "" };
    return S.users;
  }
  function roleLabels() {
    var rm = (S.hr || {}).roleMatrix;
    return (rm && rm.labels) || ROLE_FALLBACK;
  }
  function roleLabel(r) { return roleLabels()[r] || r || "—"; }
  function employees() { return (S.hr && S.hr.employees) || []; }
  function empName(id) {
    var e = employees().filter(function (x) { return String(x.id) === String(id); })[0];
    return e ? e.name : "";
  }
  function load() {
    var s = st();
    if (s.loading) return;
    s.loading = true;
    s.error = "";
    D.api({ action: "listUsers", pin: S.pin })
      .then(function (res) {
        s.list = (res && res.users) || [];
        s.loading = false;
        D.render();
      })
      .catch(function (e) {
        s.loading = false;
        s.error = (e && e.message) || "تعذّر تحميل المستخدمين";
        D.render();
      });
  }

  VIEWS.users = function () {
    var s = st();
    if (!s.list && !s.loading && !s.error) load();

    var list = s.list || [];
    var active = list.filter(function (u) { return u.active !== false; });

    var rows = list.map(function (u) {
      return "<tr>" +
        "<td><div class=\"truncate\" style=\"font-weight:700\">" + esc(u.name || "—") + "</div>" +
          '<div class="cell-sub">' + esc(u.email || u.phone || "من غير بريد") + "</div></td>" +
        "<td>" + esc(roleLabel(u.role)) + "</td>" +
        "<td>" + esc(empName(u.employeeId) || "مش مربوط بملف موظف") + "</td>" +
        '<td><span class="badge ' + (u.active === false ? "bad" : "ok") + '">' + (u.active === false ? "موقوف" : "نشط") + "</span></td>" +
        '<td class="nowrap"><button class="btn small" data-act="user-edit" data-id="' + esc(u.id) + '">تعديل</button></td></tr>';
    }).join("");

    var cards = list.map(function (u) {
      return '<div class="mobile-card"><div class="mc-top"><div class="mc-name truncate">' + esc(u.name || "—") + '</div><span class="spacer"></span>' +
        '<span class="badge ' + (u.active === false ? "bad" : "ok") + '">' + (u.active === false ? "موقوف" : "نشط") + "</span></div>" +
        '<div class="cell-sub">' + esc(roleLabel(u.role)) + (u.email ? " · " + esc(u.email) : (u.phone ? " · " + esc(u.phone) : "")) + "</div>" +
        '<div class="mc-meta"><span>' + esc(empName(u.employeeId) || "مش مربوط بملف موظف") + "</span></div>" +
        '<div class="approval-actions"><button class="btn small" data-act="user-edit" data-id="' + esc(u.id) + '">تعديل</button></div></div>';
    }).join("");

    var body;
    if (s.error) {
      body = '<div class="card"><div class="empty"><strong>تعذّر تحميل الحسابات</strong>' + esc(s.error) + "</div></div>";
    } else if (!s.list) {
      body = '<div class="card"><p class="small muted">بنجيب الحسابات من السيرفر…</p></div>';
    } else if (!list.length) {
      body = '<div class="card"><div class="empty"><strong>مفيش حسابات لسه</strong>اعمل حساب لموظف من الزرار فوق — من غيره مفيش حد يقدر يدخل غير حساب الـHR.</div></div>';
    } else {
      body = '<div class="mobile-cards">' + cards + "</div>" +
        '<div class="card desk-only" style="margin-top:12px"><div class="table-wrap"><table class="data"><thead><tr>' +
          "<th>الحساب</th><th>الدور</th><th>ملف الموظف</th><th>الحالة</th><th></th>" +
        "</tr></thead><tbody>" + rows + "</tbody></table></div></div>";
    }

    return {
      title: "المستخدمون", crumb: "الحسابات والدخول",
      html: '<div class="page-head"><div>' +
        '<p class="small muted">كل حساب بيدخل ببريد أو موبايل وكلمة سر، ودوره هو اللي بيحدد الشاشات اللي بيشوفها والموافقات اللي بياخدها. الدور بيتفرض في الباك-إند مش في الواجهة.</p></div>' +
        '<div class="file-actions"><button class="btn primary" data-act="user-edit">حساب جديد</button></div></div>' +
        (s.list && s.list.length ? '<p class="approval-count">' + D.pl(s.list.length, "حساب") + " · نشط: " + active.length + "</p>" : "") +
        body
    };
  };

  function modal(u) {
    var x = u || {};
    var isNew = !x.id;
    var opts = Object.keys(roleLabels()).map(function (r) {
      return '<option value="' + esc(r) + '"' + ((x.role || "employee") === r ? " selected" : "") + ">" + esc(roleLabel(r)) + "</option>";
    }).join("");
    var emps = '<option value="">— مش مربوط —</option>' + employees().map(function (e) {
      return '<option value="' + esc(e.id) + '"' + (String(x.employeeId) === String(e.id) ? " selected" : "") + ">" + esc(e.name) + (e.code ? " — " + esc(e.code) : "") + "</option>";
    }).join("");
    D.modal("<h2>" + (isNew ? "حساب جديد" : "تعديل حساب") + "</h2>" +
      '<input type="hidden" id="uId" value="' + esc(x.id || "") + '">' +
      '<div class="grid two">' +
        '<div class="field"><label for="uName">الاسم *</label><input class="input" id="uName" value="' + esc(x.name || "") + '"></div>' +
        '<div class="field"><label for="uRole">الدور *</label><select class="input" id="uRole">' + opts + "</select></div>" +
        '<div class="field"><label for="uEmail">البريد</label><input class="input" id="uEmail" type="email" dir="ltr" value="' + esc(x.email || "") + '"></div>' +
        '<div class="field"><label for="uPhone">الموبايل</label><input class="input" id="uPhone" dir="ltr" value="' + esc(x.phone || "") + '"></div>' +
        '<div class="field"><label for="uEmp">ملف الموظف</label><select class="input" id="uEmp">' + emps + "</select></div>" +
        '<div class="field"><label for="uActive">الحالة</label><select class="input" id="uActive">' +
          '<option value="true"' + (x.active === false ? "" : " selected") + ">نشط</option>" +
          '<option value="false"' + (x.active === false ? " selected" : "") + ">موقوف</option></select></div>" +
      "</div>" +
      '<div class="field" style="margin-top:10px"><label for="uPass">' + (isNew ? "كلمة السر *" : "كلمة سر جديدة (اتركها فاضية لو مش هتغيّرها)") + "</label>" +
        '<input class="input" id="uPass" type="password" dir="ltr" autocomplete="new-password"></div>' +
      '<div class="error-box" id="uError" role="alert" hidden></div>' +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">إلغاء</button>' +
      '<button class="btn primary" data-act="user-save">حفظ</button></div>');
  }

  function val(id) { var el = document.getElementById(id); return el ? el.value : ""; }
  function fail(m) { var el = document.getElementById("uError"); if (el) { el.hidden = false; el.textContent = m; } }

  A["user-edit"] = function (id) {
    var u = (st().list || []).filter(function (x) { return String(x.id) === String(id); })[0] || null;
    modal(u);
  };

  A["user-save"] = function () {
    var id = val("uId");
    var name = val("uName").trim();
    var email = val("uEmail").trim();
    var phone = val("uPhone").trim();
    var pass = val("uPass");
    if (!name) { fail("اكتب اسم الحساب."); return; }
    if (!email && !phone) { fail("لازم بريد أو موبايل للدخول."); return; }
    if (!id && !pass) { fail("كلمة السر مطلوبة للحساب الجديد."); return; }
    var user = {
      name: name, role: val("uRole"), email: email, phone: phone,
      employeeId: val("uEmp"), active: val("uActive") === "true"
    };
    if (id) user.id = id;
    if (pass) user.password = pass;
    D.api({ action: "saveUser", pin: S.pin, user: user })
      .then(function () {
        D.closeModal();
        D.toast(id ? "اتحدّث الحساب" : "اتعمل الحساب");
        S.users = null;
        D.render();
      })
      .catch(function (e) { fail((e && e.message) || "ماحصلش حفظ الحساب."); });
  };

  if (D.addNav) D.addNav("settings", [["users", "المستخدمون"]]);
})();
