/* ============================================================
   مسار — المرحلة التاسعة: سجل التغييرات والإشعارات
   مين غيّر إيه وامتى، وإشعارات للفريق والموظفين.
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  var S = D.S, esc = D.esc, num = D.num;
  var VIEWS = D.VIEWS, A = window.DashActions;

  var ACTION_LABEL = { create: "إنشاء", update: "تعديل", delete: "حذف" };
  var ACTION_TONE = { create: "ok", update: "info", delete: "danger" };
  var TYPE_LABEL = { info: "عام", leave: "إجازة", payroll: "راتب", document: "مستند", contract: "عقد", review: "تقييم", request: "طلب", system: "النظام" };
  /* الجمهور بيتعرض بعربي — «role:hr» كانت بتطلع «hr» للمستخدم */
  var AUDIENCE_LABEL = { all: "كل الموظفين", "role:hr": "فريق HR", "role:manager": "المديرين" };
  function audienceAr(n) {
    if (AUDIENCE_LABEL[n.audience]) return AUDIENCE_LABEL[n.audience];
    if (n.audience === "role") return AUDIENCE_LABEL["role:" + String(n.userId || "").replace("role:", "")] || "فريق";
    var e = ((S.hr && S.hr.employees) || []).filter(function (x) { return String(x.id) === String(n.userId || n.employeeId); })[0];
    return e ? e.name : "موظف";
  }

  function filters() {
    if (!S.auditFilters) S.auditFilters = { entity: "", actorId: "", action: "", q: "", from: "", to: "" };
    return S.auditFilters;
  }
  function data() { return S.auditData || { rows: [], total: 0, entities: [], actors: [] }; }

  function ensureAudit(force) {
    if (S.auditBusy) return;
    if (S.auditLoaded && !force) return;
    S.auditBusy = true;
    var f = filters();
    D.api({ action: "auditList", pin: S.pin, params: { entity: f.entity, actorId: f.actorId, action: f.action, q: f.q, from: f.from, to: f.to, limit: 200 } })
      .then(function (res) {
        S.auditData = res; S.auditLoaded = true; S.auditBusy = false; D.render();
      })
      .catch(function (e) {
        S.auditBusy = false; S.auditError = e.message || String(e); D.render();
      });
  }
  function reload() { S.auditLoaded = false; ensureAudit(true); }

  function ensureNotices(force) {
    if (S.noticesBusy) return;
    if (S.noticesLoaded && !force) return;
    S.noticesBusy = true;
    D.api({ action: "listNotifications", pin: S.pin, params: { limit: 200 } })
      .then(function (res) {
        S.noticesData = res; S.noticesLoaded = true; S.noticesBusy = false; D.render();
      })
      .catch(function (e) { S.noticesBusy = false; S.noticesError = e.message || String(e); D.render(); });
  }
  function reloadNotices() { S.noticesLoaded = false; ensureNotices(true); }

  function diffCell(r) {
    if (r.action !== "update" || !r.field) return "—";
    return '<span class="cell-sub">' + esc(r.field) + "</span><div>" +
      (r.from ? '<span class="muted" style="text-decoration:line-through">' + esc(r.from) + "</span> → " : "") +
      "<b>" + esc(r.to || "—") + "</b></div>";
  }

  /* ---------------- سجل التغييرات ---------------- */
  VIEWS.audit = function () {
    ensureAudit(false);
    var f = filters();
    var d = data();
    var rows = d.rows || [];

    var entityOpts = '<option value="">كل السجلات</option>' +
      (d.entities || []).map(function (e) {
        return '<option value="' + esc(e.entity) + '"' + (f.entity === e.entity ? " selected" : "") + ">" + esc(e.label) + " (" + num(e.count) + ")</option>";
      }).join("");
    var actorOpts = '<option value="">كل الأشخاص</option>' +
      (d.actors || []).map(function (a) {
        return '<option value="' + esc(a.name) + '"' + (f.actorId === a.name ? " selected" : "") + ">" + esc(a.name) + " (" + num(a.count) + ")</option>";
      }).join("");

    var filterBar =
      '<div class="toolbar" style="display:flex;gap:8px;flex-wrap:wrap;align-items:end;margin-bottom:14px">' +
      '<div class="field" style="min-width:170px"><label>السجل</label><select class="input" id="auEntity">' + entityOpts + "</select></div>" +
      '<div class="field" style="min-width:170px"><label>الشخص</label><select class="input" id="auActor">' + actorOpts + "</select></div>" +
      '<div class="field" style="min-width:130px"><label>العملية</label><select class="input" id="auAction">' +
      '<option value="">الكل</option>' +
      Object.keys(ACTION_LABEL).map(function (k) { return '<option value="' + k + '"' + (f.action === k ? " selected" : "") + ">" + ACTION_LABEL[k] + "</option>"; }).join("") +
      "</select></div>" +
      '<div class="field" style="min-width:150px"><label>من تاريخ</label><input class="input" type="date" id="auFrom" value="' + esc(f.from) + '"></div>' +
      '<div class="field" style="min-width:150px"><label>لتاريخ</label><input class="input" type="date" id="auTo" value="' + esc(f.to) + '"></div>' +
      '<div class="field" style="flex:1;min-width:180px"><label>بحث</label><input class="input" id="auQ" value="' + esc(f.q) + '" placeholder="اسم، حقل، قيمة..."></div>' +
      '<button class="btn primary" data-act="au-apply">تطبيق</button>' +
      '<button class="btn" data-act="au-clear">مسح</button>' +
      "</div>";

    var head = kpiRow(
      card("إجمالي التغييرات", num(d.total || 0), "كل اللي اتسجل") +
      card("معروض دلوقتي", num(rows.length), "بعد الفلاتر") +
      card("أكتر شخص بيعدّل", (d.actors && d.actors[0]) ? d.actors[0].name : "—", (d.actors && d.actors[0]) ? num(d.actors[0].count) + " تغيير" : "مفيش بيانات"));

    var body;
    if (S.auditError) {
      body = '<div class="empty"><strong>السجل مش متاح</strong>' + esc(S.auditError) + "</div>";
    } else if (!S.auditLoaded) {
      body = '<div class="empty"><strong>بيحمّل…</strong>لحظة</div>';
    } else if (!rows.length) {
      body = '<div class="empty"><strong>مفيش تغييرات في الفلتر ده</strong>جرّب توسّع المدى أو امسح الفلاتر.</div>';
    } else {
      var table = '<div class="table-wrap"><table class="data"><thead><tr>' +
        "<th>الوقت</th><th>الشخص</th><th>العملية</th><th>السجل</th><th>التفاصيل</th></tr></thead><tbody>" +
        rows.map(function (r) {
          return "<tr><td class=\"nowrap\">" + esc(String(r.at || "").replace("T", " ")) + "</td>" +
            "<td>" + esc(r.actorName || "—") + '<div class="cell-sub">' + esc(r.actorRole || "") + "</div></td>" +
            '<td><span class="badge ' + (ACTION_TONE[r.action] || "") + '">' + esc(ACTION_LABEL[r.action] || r.action) + "</span></td>" +
            "<td>" + esc(r.entityLabel2 || r.entity) + '<div class="cell-sub">' + esc(r.entityLabel || r.entityId || "") + "</div></td>" +
            "<td>" + diffCell(r) + "</td></tr>";
        }).join("") + "</tbody></table></div>";

      var cards = '<div class="mobile-cards">' + rows.map(function (r) {
        return '<div class="mobile-card"><div class="mc-top"><span class="mc-name">' + esc(r.actorName || "—") + "</span>" +
          '<span class="badge ' + (ACTION_TONE[r.action] || "") + '">' + esc(ACTION_LABEL[r.action] || r.action) + "</span></div>" +
          '<div class="mc-meta"><span>' + esc(r.entityLabel2 || r.entity) + " — " + esc(r.entityLabel || "") + "</span>" +
          "<span>" + esc(String(r.at || "").replace("T", " ")) + "</span></div>" +
          (r.action === "update" && r.field ? '<div class="cell-sub">' + esc(r.field) + ": " + esc(r.from) + " → " + esc(r.to) + "</div>" : "") +
          "</div>";
      }).join("") + "</div>";
      body = table + cards;
    }

    return {
      title: "سجل التغييرات",
      crumb: "مين غيّر إيه وامتى",
      html: head + filterBar + body,
      after: function () { bind(); }
    };
  };

  function card(label, value, sub) {
    return '<div class="kpi"><div class="lbl">' + esc(label) + "</div>" +
      '<div class="num">' + esc(value) + "</div>" +
      '<div class="cell-sub">' + esc(sub || "") + "</div></div>";
  }
  function kpiRow(inner) { return '<div class="grid kpis" style="margin-bottom:16px">' + inner + "</div>"; }

  function bind() {
    var map = { auEntity: "entity", auActor: "actorId", auAction: "action", auFrom: "from", auTo: "to", auQ: "q" };
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", function () { filters()[map[id]] = el.value; reload(); });
    });
    var q = document.getElementById("auQ");
    if (q) q.addEventListener("keydown", function (e) { if (e.key === "Enter") { filters().q = q.value; reload(); } });
  }

  A["au-apply"] = function () {
    var map = { auEntity: "entity", auActor: "actorId", auAction: "action", auFrom: "from", auTo: "to", auQ: "q" };
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) filters()[map[id]] = el.value;
    });
    reload();
  };
  A["au-clear"] = function () { S.auditFilters = { entity: "", actorId: "", action: "", q: "", from: "", to: "" }; reload(); };

  /* ---------------- الإشعارات ---------------- */
  VIEWS.notices = function () {
    ensureNotices(false);
    var d = S.noticesData || { rows: [], total: 0 };
    var rows = d.rows || [];
    var unread = rows.filter(function (n) { return !n.readAt; }).length;

    var composer =
      '<div class="card" style="margin-bottom:16px"><div class="card-head"><h3>إرسال إشعار</h3></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<div class="field" style="min-width:200px"><label>العنوان</label><input class="input" id="ntTitle" placeholder="مثال: موعد صرف الراتب"></div>' +
      '<div class="field" style="flex:1;min-width:240px"><label>النص</label><input class="input" id="ntBody" placeholder="تفاصيل مختصرة"></div>' +
      '<div class="field" style="min-width:150px"><label>النوع</label><select class="input" id="ntType">' +
      Object.keys(TYPE_LABEL).map(function (k) { return '<option value="' + k + '">' + TYPE_LABEL[k] + "</option>"; }).join("") +
      "</select></div>" +
      '<div class="field" style="min-width:170px"><label>لمين</label><select class="input" id="ntAudience">' +
      '<option value="all">كل الموظفين</option><option value="role:hr">فريق HR</option><option value="role:manager">المديرين</option></select></div>' +
      '<button class="btn primary" data-act="nt-send">إرسال</button>' +
      '<button class="btn" data-act="nt-expiry">تشغيل تنبيهات الانتهاء</button>' +
      "</div></div>";

    var cards = rows.map(function (n) {
      return '<div class="mobile-card"><div class="mc-top"><div class="mc-name truncate">' + esc(n.title || "إشعار") + '</div><span class="spacer"></span>' +
        (n.readAt ? '<span class="badge ok">مقروء</span>' : '<span class="badge info">جديد</span>') + "</div>" +
        '<div class="cell-sub">' + esc(n.body || "") + "</div>" +
        '<div class="mc-meta"><span>' + esc(TYPE_LABEL[n.type] || n.type || "عام") + "</span>" +
          "<span>" + esc(audienceAr(n)) + "</span>" +
          "<span>" + (n.at ? esc(D.fmtDateTime(n.at)) : "من غير وقت") + "</span></div></div>";
    }).join("");

    var body;
    if (S.noticesError) body = '<div class="empty"><strong>الإشعارات مش متاحة</strong>' + esc(S.noticesError) + "</div>";
    else if (!S.noticesLoaded) body = '<div class="empty"><strong>بيحمّل…</strong>لحظة</div>';
    else if (!rows.length) body = '<div class="empty"><strong>مفيش إشعارات لسه</strong>ابعت أول إشعار من الفورم فوق، أو شغّل تنبيهات الانتهاء.</div>';
    else {
      body = '<div class="mobile-cards">' + cards + "</div>" +
        '<div class="card desk-only" style="margin-top:12px"><div class="table-wrap"><table class="data"><thead><tr><th>الوقت</th><th>العنوان</th><th>لمين</th><th>النوع</th><th>الحالة</th></tr></thead><tbody>' +
        rows.map(function (n) {
          return "<tr><td class=\"nowrap\">" + esc(n.at ? D.fmtDateTime(n.at) : "—") + "</td>" +
            "<td><b>" + esc(n.title) + '</b><div class="cell-sub">' + esc(n.body || "") + "</div></td>" +
            "<td>" + esc(audienceAr(n)) + "</td>" +
            "<td>" + esc(TYPE_LABEL[n.type] || n.type || "عام") + "</td>" +
            "<td>" + (n.readAt ? '<span class="badge ok">مقروء</span>' : '<span class="badge info">جديد</span>') + "</td></tr>";
        }).join("") + "</tbody></table></div></div>";
    }

    return {
      title: "الإشعارات",
      crumb: "تنبيهات الفريق والموظفين",
      html: kpiRow(
        card("إجمالي الإشعارات", num(d.total || rows.length), "كل اللي اتبعت") +
        card("لسه جديد", num(unread), "محدش علّم عليه مقروء")) + composer + body,
      after: function () { }
    };
  };

  A["nt-send"] = function () {
    var title = (document.getElementById("ntTitle") || {}).value || "";
    var body = (document.getElementById("ntBody") || {}).value || "";
    var type = (document.getElementById("ntType") || {}).value || "info";
    var aud = (document.getElementById("ntAudience") || {}).value || "all";
    if (!title.trim()) return D.toast("العنوان مطلوب", true);
    var notification = { title: title.trim(), body: body.trim(), type: type, audience: "all" };
    if (aud.indexOf("role:") === 0) { notification.audience = "role"; notification.role = aud.slice(5); }
    D.api({ action: "sendNotification", pin: S.pin, notification: notification })
      .then(function () { D.toast("الإشعار اتبعت"); reloadNotices(); })
      .catch(function (e) { D.toast(e.message || "فشل الإرسال", true); });
  };

  A["nt-expiry"] = function () {
    D.api({ action: "runExpiryNotices", pin: S.pin })
      .then(function (res) {
        D.toast("اتعمل " + num((res && res.created) || 0) + " تنبيه");
        reloadNotices();
      })
      .catch(function (e) { D.toast(e.message || "فشل التشغيل", true); });
  };

  (function registerNav() {
    /* القائمة بقت مجموعات موديولات: كل عنصر {id,name,icon,items:[[view,label],...]} */
    var NAV = D.NAV;
    if (!Array.isArray(NAV)) return;
    var has = {};
    NAV.forEach(function (g) {
      (g.items || []).forEach(function (it) { has[it[0]] = true; });
    });
    function groupFor(id) {
      for (var i = 0; i < NAV.length; i++) if (NAV[i].id === id) return NAV[i];
      return null;
    }
    var settings = groupFor("settings");
    if (settings && settings.items) {
      if (!has.audit) settings.items.push(["audit", "سجل التغييرات"]);
      if (!has.notices) settings.items.push(["notices", "الإشعارات"]);
    }
  })();

  window.AuditViews = VIEWS;
})();
