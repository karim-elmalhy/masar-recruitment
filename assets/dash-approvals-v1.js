/* ============================================================
   مسار — موافقاتي (للمدير، وبتشتغل على الموبايل)
   قائمة واحدة بكل اللي مستني قرار: إجازات، أذونات، مأموريات، طلبات.
   قرار + سبب اختياري، والأكشنز الموجودة هي اللي بتنفّذ — مفيش أكشن جديد.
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
  /* تاريخ بصيغة عربية واحدة مع البوابة: 31 ديسمبر 2026 */
  function dt(v) { return v ? D.fmtDate(v) : "—"; }

  function pending() {
    var out = [];
    arr("leaves").filter(function (l) { return String(l.status) === "pending"; }).forEach(function (l) {
      out.push({ kind: "leave", id: l.id, employeeId: l.employeeId, who: l.employeeName || empName(l.employeeId), what: "طلب إجازة " + dt(l.fromDate) + " → " + dt(l.toDate), detail: num(l.days) ? D.pl(num(l.days), "يوم") : "", type: "إجازة" });
    });
    arr("permissions").filter(function (p) { return String(p.status) === "pending"; }).forEach(function (p) {
      out.push({ kind: "permission", id: p.id, employeeId: p.employeeId, who: p.employeeName || empName(p.employeeId), what: "إذن " + dt(p.date) + " " + (p.fromTime || "") + "–" + (p.toTime || ""), detail: p.reason || "", type: "إذن" });
    });
    arr("missions").filter(function (m) { return String(m.status) === "pending"; }).forEach(function (m) {
      out.push({ kind: "mission", id: m.id, employeeId: m.employeeId, who: m.employeeName || empName(m.employeeId), what: "مأمورية " + (m.destination || "") + " · " + dt(m.fromDate), detail: m.purpose || "", type: "مأمورية" });
    });
    arr("requests").filter(function (r) { return String(r.status) === "pending"; }).forEach(function (r) {
      var isData = String(r.type) === "data_change";
      out.push({ kind: "request", id: r.id, employeeId: r.employeeId, who: r.employeeName || empName(r.employeeId), what: r.subject || "طلب",
        detail: r.note || "", type: isData ? "تعديل بيانات" : "طلب", done: isData,
        changes: isData ? dataChanges(r) : [] });
    });
    return out;
  }
  /* نفس مفاتيح DATA_CHANGE_FIELDS في الباك-إند */
  var DATA_FIELDS = { phone: "الموبايل", email: "الإيميل", address: "العنوان", bankAccount: "الحساب البنكي", birthDate: "تاريخ الميلاد" };

  function dataChanges(r) {
    var asked = {};
    try { asked = JSON.parse(r.details || "{}"); } catch (e) { asked = {}; }
    var emp = arr("employees").filter(function (x) { return String(x.id) === String(r.employeeId); })[0] || {};
    return Object.keys(asked).map(function (k) {
      return { label: DATA_FIELDS[k] || k, from: String(emp[k] === undefined || emp[k] === null ? "" : emp[k]), to: String(asked[k]) };
    });
  }

  function empName(id) {
    var e = arr("employees").filter(function (x) { return String(x.id) === String(id); })[0];
    return e ? e.name : "—";
  }

  VIEWS.approvals = function () {
    var all = pending();
    var tab = S.apprTab || "mine";
    /* طلبات فريقي: الموظفين اللي ليهم مدير مباشر مسجّل */
    var list = tab === "team" ? all.filter(function (it) {
      var e = arr("employees").filter(function (x) { return String(x.id) === String(it.employeeId); })[0];
      return e && e.managerId;
    }) : all;
    var tabs = '<div class="file-actions" style="margin-bottom:10px">' +
      '<button class="btn small' + (tab === "mine" ? " active" : "") + '" data-act="appr-tab" data-id="mine">بانتظاري</button>' +
      '<button class="btn small' + (tab === "team" ? " active" : "") + '" data-act="appr-tab" data-id="team">طلبات فريقي</button></div>';
    var cards = list.map(function (it) {
      return '<div class="card" style="margin-bottom:10px"><div class="card-head"><h2>' + esc(it.type) + ' — ' + esc(it.who) + "</h2>" +
        '<span class="spacer"></span><span class="badge">' + esc(it.what) + "</span></div>" +
        (it.detail ? '<p class="small muted">' + esc(it.detail) + "</p>" : "") +
        (it.changes && it.changes.length ? '<div class="field" style="margin-top:8px"><label>التعديل المطلوب</label>' +
          it.changes.map(function (c) {
            return '<div class="small" style="padding:6px 0;border-bottom:1px solid var(--line)">' +
              "<b>" + esc(c.label) + "</b>" +
              '<div class="muted" style="margin-top:2px">من: ' + esc(c.from || "—") + "</div>" +
              '<div style="color:var(--brand);font-weight:700">إلى: ' + esc(c.to || "—") + "</div></div>";
          }).join("") + "</div>" : "") +
        '<div class="field" style="margin-top:8px"><label for="rsn_' + esc(it.id) + '">سبب القرار (اختياري)</label>' +
          '<input class="input" id="rsn_' + esc(it.id) + '" placeholder="مثال: تغطية الفريق"></div>' +
        '<div class="approval-actions">' +
          '<button class="btn primary" data-act="approval-yes" data-id="' + esc(it.id) + '" data-kind="' + esc(it.kind) + '">موافقة</button>' +
          '<button class="btn danger" data-act="approval-no" data-id="' + esc(it.id) + '" data-kind="' + esc(it.kind) + '">رفض</button>' +
          (it.done ? '<button class="btn" data-act="approval-done" data-id="' + esc(it.id) + '">تم التنفيذ</button>' : "") +
        "</div>" +
        (it.done ? '<p class="small muted" style="margin:8px 0 0">«تم التنفيذ» بيطبّق التعديل على ملف الموظف. الموافقة بتسجّل القرار بس.</p>' : "") +
        "</div>";
    }).join("");
    return {
      title: "موافقاتي", crumb: "طلبات مستنية قرارك",
      html: tabs + (list.length ? '<p class="approval-count" style="margin:0 0 10px">' + D.pl(list.length, "طلب") + " مستني قرارك — " +
          list.map(function (x) { return x.type; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(" · ") + "</p>" +
          '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px">' + cards + "</div>"
        : '<div class="card"><div class="empty"><strong>مفيش طلبات مستنية منك</strong>كل الطلبات اللي عليك اتقررت.</div></div>')
    };
  };

  A["appr-tab"] = function (id) { S.apprTab = id === "team" ? "team" : "mine"; D.render(); };

  function decide(kind, id, decision) {
    var reason = (document.getElementById("rsn_" + id) || {}).value || "";
    var req;
    if (kind === "leave") req = { action: "saveLeave", pin: S.pin, leave: { id: id }, decision: decision === "approved" ? "approved" : "rejected", note: reason };
    else if (kind === "permission") req = { action: "decidePermission", pin: S.pin, id: id, decision: decision, note: reason };
    else if (kind === "mission") req = { action: "decideMission", pin: S.pin, id: id, decision: decision, note: reason };
    else req = { action: "saveRequest", pin: S.pin, request: { id: id, status: decision, note: reason } };
    D.api(req).then(function () {
      D.toast(decision === "approved" ? "اتعمد الطلب" : "اترفض الطلب");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر تسجيل القرار", true); });
  }
  A["approval-yes"] = function (id, el) { decide(el.getAttribute("data-kind"), id, "approved"); };
  A["approval-no"] = function (id, el) { decide(el.getAttribute("data-kind"), id, "rejected"); };
  /* تنفيذ الطلب: بيقفل الطلب وبينفّذ أثره (تعديل البيانات بيتطبّق على الملف) */
  A["approval-done"] = function (id) {
    var reason = (document.getElementById("rsn_" + id) || {}).value || "";
    D.api({ action: "saveRequest", pin: S.pin, request: { id: id, status: "done", note: reason } }).then(function () {
      D.toast("اتنفّذ الطلب");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر تنفيذ الطلب", true); });
  };

  if (D.addNav) D.addNav("home", [["approvals", "موافقاتي"]]);
})();
