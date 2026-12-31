/* ============================================================
   مسار — الجزاءات (v10)
   جزاء بيتسجل على الموظف، والمعتمد بس هو اللي بيتخصم في الرواتب.
   الباك-إند: savePenalty / deletePenalty — النطاق relations.
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  var S = D.S, esc = D.esc, num = D.num;
  var VIEWS = D.VIEWS, A = window.DashActions;

  var TYPES = { warning: "إنذار", deduction: "خصم", suspension: "وقف عن العمل", termination: "إنهاء خدمة" };
  var STATUS = { draft: "مسودة", approved: "معتمد", applied: "مطبّق", cancelled: "ملغي" };
  var BADGE = { draft: "", approved: "ok", applied: "ok", cancelled: "" };

  function arr(k) {
    var v = (S.hr || {})[k];
    return Object.prototype.toString.call(v) === "[object Array]" ? v : [];
  }
  function penalties() {
    return arr("penalties").slice().sort(function (a, b) {
      return String(b.effectiveDate || b.issuedAt || "").localeCompare(String(a.effectiveDate || a.issuedAt || ""));
    });
  }
  function emps() { return arr("employees").filter(function (e) { return String(e.status) !== "ended"; }); }
  function empById(id) {
    return arr("employees").filter(function (e) { return String(e.id) === String(id); })[0] || null;
  }
  function today() { return D.todayISO ? D.todayISO() : new Date().toISOString().slice(0, 10); }
  /* الموظف المختار من الزرار اللي اتضغط في ملف الموظف (delegated event) */
  function empFromEvent(ev) {
    try {
      var el = ev && ev.target && ev.target.closest ? ev.target.closest("[data-emp]") : null;
      return el ? (el.getAttribute("data-emp") || "") : "";
    } catch (e) { return ""; }
  }

  function money(v) { return D.money(num(v) || 0); }

  VIEWS.penalties = function () {
    var rows = penalties();
    var total = rows.filter(function (p) { return p.status === "approved" || p.status === "applied"; })
      .reduce(function (a, p) { return a + (num(p.amount) || 0); }, 0);
    var body = rows.length
      ? '<div class="table-wrap"><table class="data"><thead><tr>' +
        "<th>الموظف</th><th>النوع</th><th>السبب</th><th>القيمة</th><th>تاريخ السريان</th><th>الحالة</th><th>أُصدر بواسطة</th><th></th></tr></thead><tbody>" +
        rows.map(function (p) {
          var e = empById(p.employeeId);
          return "<tr><td>" + esc(p.employeeName || (e && e.name) || "—") +
            (e && e.code ? ' <span class="small muted" dir="ltr">' + esc(e.code) + "</span>" : "") + "</td>" +
            "<td>" + esc(TYPES[p.type] || p.type || "—") + "</td>" +
            "<td>" + esc(p.reason || "—") + "</td>" +
            "<td>" + (num(p.amount) ? money(p.amount) : "—") + "</td>" +
            "<td>" + esc(p.effectiveDate ? D.fmtDate(p.effectiveDate) : "—") + "</td>" +
            '<td><span class="badge ' + (BADGE[p.status] || "") + '">' + esc(STATUS[p.status] || p.status || "—") + "</span></td>" +
            "<td>" + esc(p.issuedBy || "—") + "</td>" +
            '<td class="nowrap"><button class="btn small" data-act="penalty-edit" data-id="' + esc(p.id) + '">تعديل</button> ' +
            '<button class="btn small danger" data-act="penalty-del" data-id="' + esc(p.id) + '">حذف</button> ' +
            '<button class="btn small" data-act="form-for" data-id="penalty|' + esc(p.id) + '|' + esc(p.employeeId) + '">نموذج</button></td></tr>';
        }).join("") + "</tbody></table></div>"
      : '<p class="small muted">مفيش جزاءات مسجّلة. سجّل جزاء من الزرار فوق.</p>';

    var cards = rows.map(function (p) {
      var e = empById(p.employeeId);
      return '<div class="mobile-card"><div class="mc-top"><div class="mc-name truncate">' + esc(p.employeeName || (e && e.name) || "—") + '</div><span class="spacer"></span>' +
        '<span class="badge ' + (BADGE[p.status] || "") + '">' + esc(STATUS[p.status] || p.status || "—") + "</span></div>" +
        '<div class="cell-sub">' + esc(TYPES[p.type] || p.type || "جزاء") + (p.reason ? " · " + esc(p.reason) : "") + "</div>" +
        '<div class="mc-meta"><span>' + (num(p.amount) ? money(p.amount) : "بدون خصم") + "</span>" +
          "<span>" + (p.effectiveDate ? "ساري من " + esc(D.fmtDate(p.effectiveDate)) : "من غير تاريخ سريان") + "</span></div>" +
        '<div class="approval-actions">' +
          '<button class="btn small" data-act="penalty-edit" data-id="' + esc(p.id) + '">تعديل</button>' +
          '<button class="btn small" data-act="form-for" data-id="penalty|' + esc(p.id) + '|' + esc(p.employeeId) + '">نموذج</button>' +
        "</div></div>";
    }).join("");
    return {
      title: "الجزاءات",
      crumb: "سجل الجزاءات والخصومات",
      html: '<div class="page-head"><div>' +
        '<p class="small muted">الجزاء المعتمد بس هو اللي بيتخصم في مسير الرواتب. الإجمالي المعتمد: <b>' +
        money(total) + "</b>.</p></div>" +
        '<div class="file-actions"><button class="btn primary" data-act="penalty-edit">تسجيل جزاء</button></div></div>' +
        (rows.length ? '<p class="approval-count">' + D.pl(rows.length, "جزاء") + "</p>" : "") +
        (rows.length ? '<div class="mobile-cards">' + cards + "</div>" : "") +
        '<div class="card desk-only" style="margin-top:12px">' + body + "</div>"
    };
  };

  function form(p) {
    p = p || {};
    var opts = emps().map(function (e) {
      return '<option value="' + esc(e.id) + '"' + (String(p.employeeId) === String(e.id) ? " selected" : "") + ">" +
        esc((e.name || "") + (e.code ? " — " + e.code : "")) + "</option>";
    }).join("");
    function typeOpts() {
      return Object.keys(TYPES).map(function (k) {
        return '<option value="' + k + '"' + ((p.type || "warning") === k ? " selected" : "") + ">" + TYPES[k] + "</option>";
      }).join("");
    }
    function statusOpts() {
      return ["draft", "approved", "applied", "cancelled"].map(function (k) {
        return '<option value="' + k + '"' + ((p.status || "draft") === k ? " selected" : "") + ">" + STATUS[k] + "</option>";
      }).join("");
    }
    return '<h2>' + (p.id ? "تعديل جزاء" : "تسجيل جزاء") + "</h2>" +
      '<input type="hidden" id="penId" value="' + esc(p.id || "") + '">' +
      '<div class="grid two">' +
        '<div class="field"><label for="penEmp">الموظف</label><select class="input" id="penEmp">' + opts + "</select></div>" +
        '<div class="field"><label for="penType">النوع</label><select class="input" id="penType">' + typeOpts() + "</select></div>" +
        '<div class="field"><label for="penAmount">القيمة (جنيه)</label><input class="input" id="penAmount" type="number" min="0" step="1" value="' + esc(p.amount === undefined ? "" : p.amount) + '"></div>' +
        '<div class="field"><label for="penDate">تاريخ السريان</label><input class="input" id="penDate" type="date" value="' + esc(p.effectiveDate || today()) + '"></div>' +
      "</div>" +
      '<div class="field"><label for="penReason">السبب</label><input class="input" id="penReason" value="' + esc(p.reason || "") + '" placeholder="مثال: تكرار التأخير بدون إذن"></div>' +
      '<div class="grid two">' +
        '<div class="field"><label for="penStatus">الحالة</label><select class="input" id="penStatus">' + statusOpts() + "</select></div>" +
        '<div class="field"><label for="penNote">ملاحظة</label><input class="input" id="penNote" value="' + esc(p.note || "") + '"></div>' +
      "</div>" +
      '<div class="error-box" id="penError" role="alert" hidden></div>' +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">إلغاء</button>' +
      '<button class="btn primary" data-act="penalty-save">حفظ</button></div>';
  }

  A["penalty-edit"] = function (id, act, ev) {
    var p = id ? penalties().filter(function (x) { return String(x.id) === String(id); })[0] : null;
    var form0 = p ? p : {};
    /* لو اتفتح من ملف موظف، الجزاء بيتسجل على نفس الموظف */
    var empId = empFromEvent(ev);
    if (!p && empId) form0.employeeId = empId;
    D.modal(form(form0));
  };

  A["penalty-save"] = function () {
    var err = document.getElementById("penError");
    function fail(m) { if (err) { err.hidden = false; err.textContent = m; } }
    var employeeId = document.getElementById("penEmp").value;
    var reason = (document.getElementById("penReason").value || "").trim();
    var amount = Number(document.getElementById("penAmount").value || 0);
    var type = document.getElementById("penType").value;
    if (!employeeId) { fail("اختر الموظف."); return; }
    if (!reason) { fail("اكتب سبب الجزاء."); return; }
    if (isNaN(amount) || amount < 0) { fail("القيمة لازم تكون صفر أو أكتر."); return; }
    if (type === "deduction" && amount <= 0) { fail("جزاء الخصم لازم يكون ليه قيمة."); return; }
    var payload = {
      action: "savePenalty", pin: S.pin,
      penalty: {
        id: document.getElementById("penId").value || undefined,
        employeeId: employeeId,
        type: type,
        reason: reason,
        amount: amount,
        effectiveDate: document.getElementById("penDate").value || today(),
        status: document.getElementById("penStatus").value,
        note: (document.getElementById("penNote").value || "").trim()
      }
    };
    D.api(payload).then(function () {
      D.closeModal();
      return D.loadHr();
    }).then(function () {
      D.toast("اتحفظ الجزاء");
      D.render();
    }).catch(function (e) { fail(e.message || "ماحصلش حفظ."); });
  };

  A["penalty-del"] = function (id) {
    var p = penalties().filter(function (x) { return String(x.id) === String(id); })[0];
    if (!p) return;
    D.modal("<h2>حذف الجزاء</h2><p>هيتشال جزاء <b>" + esc(p.employeeName || "الموظف") +
      "</b> نهائيًا من السجل. لو محتاج تحتفظ بالأثر، خلّيه «ملغي» بدل الحذف.</p>" +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">رجوع</button>' +
      '<button class="btn danger" data-act="penalty-del-ok" data-id="' + esc(id) + '">احذف</button></div>');
  };

  A["penalty-del-ok"] = function (id) {
    D.api({ action: "deletePenalty", id: id, pin: S.pin }).then(function () {
      D.closeModal();
      return D.loadHr();
    }).then(function () { D.toast("اتحذف الجزاء"); D.render(); })
      .catch(function (e) { D.toast(e.message || "ماحصلش حذف", true); });
  };
})();
