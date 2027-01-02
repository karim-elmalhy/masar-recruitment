/* ============================================================
   مسار — إنهاء الخدمة (Offboarding)
   شاشة واحدة: كل موظف على رأس العمل، وإيه اللي لسه مانع إنهاءه:
   عهدة مُسلّمة، سلفة مفتوحة، طلب مفتوح. والأرشفة بتحصل من هنا.
   مفيش أكشن جديد: archiveEmployee / restoreEmployee الموجودين بس.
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
  function activeEmps() {
    return arr("employees").filter(function (e) { return String(e.status) !== "ended"; });
  }
  function endedEmps() {
    return arr("employees").filter(function (e) { return String(e.status) === "ended"; });
  }
  function byEmp(list, id) {
    return (list || []).filter(function (x) { return String(x.employeeId) === String(id); });
  }

  /* اللي بيمنع الإخلاء — كله محسوب من بيانات موجودة، مش خانة جديدة */
  function blockers(e) {
    var out = [];
    var held = byEmp(arr("custody"), e.id).filter(function (c) { return String(c.status) === "handed"; });
    if (held.length) {
      out.push({
        key: "custody",
        text: D.pl(held.length, "عهدة") + " لسه مُسلّمة: " + held.map(function (c) { return c.itemName || "عهدة"; }).join("، "),
        ids: held.map(function (c) { return c.id; })
      });
    }
    var loans = byEmp(arr("loans"), e.id).filter(function (l) {
      var st = String(l.status || "");
      return st !== "closed" && st !== "paid" && st !== "settled" && (num(l.remaining) || num(l.amount) || 0) > 0;
    });
    if (loans.length) {
      var total = loans.reduce(function (a, l) { return a + (num(l.remaining) || num(l.amount) || 0); }, 0);
      out.push({ key: "loans", text: D.pl(loans.length, "سلفة") + " لسه مفتوحة بقيمة " + D.money(total) });
    }
    var open = byEmp(arr("requests"), e.id).filter(function (r) {
      return String(r.status) === "open" || String(r.status) === "in_progress";
    });
    if (open.length) {
      out.push({ key: "requests", text: D.pl(open.length, "طلب") + " مفتوح لسه محتاج يتقفل" });
    }
    return out;
  }

  var REASONS = { resignation: "استقالة", termination: "فصل", contract_end: "انتهاء العقد" };
  function reasonOf(e) {
    var r = String((e && e.exitReason) || "");
    return REASONS[r] ? r : "";
  }

  function clearanceFor(e) {
    var b = blockers(e);
    return { emp: e, blockers: b, ready: b.length === 0 };
  }
  /* نفس قاعدة الإخلاء متاحة للتقارير — رقمين لنفس الحاجة مرفوضين */
  window.MasarClearance = clearanceFor;

  VIEWS.offboarding = function () {
    var allRows = activeEmps().map(clearanceFor);
    var flt = String(S.offFilter || "all");
    if (flt !== "all" && flt !== "none" && !REASONS[flt]) flt = "all";
    var rows = flt === "all" ? allRows : allRows.filter(function (r) { return flt === "none" ? !reasonOf(r.emp) : reasonOf(r.emp) === flt; });
    var ready = allRows.filter(function (r) { return r.ready; });
    var ended = endedEmps();
    var byReason = { resignation: 0, termination: 0, contract_end: 0, none: 0 };
    allRows.forEach(function (r) { var k = reasonOf(r.emp); byReason[k || "none"]++; });
    var chips = [["all", "الكل (" + allRows.length + ")"]].concat(Object.keys(REASONS).map(function (k) {
      return [k, REASONS[k] + " (" + byReason[k] + ")"];
    })).concat(byReason.none ? [["none", "من غير سبب (" + byReason.none + ")"]] : []);

    var cards = rows.map(function (r) {
      var e = r.emp;
      return '<div class="mobile-card"><div class="mc-top"><div class="mc-name truncate">' + esc(e.name || "—") + '</div><span class="spacer"></span>' +
        '<span class="badge ' + (r.ready ? "ok" : "warn") + '">' + (r.ready ? "جاهز للإنهاء" : "فيه موانع") + "</span>" +
        (reasonOf(e) ? ' <span class="badge">' + esc(REASONS[reasonOf(e)]) + "</span>" : "") + "</div>" +
        (function () {
          if (!r.blockers.length) return '<div class="mc-meta"><span>مفيش موانع — العهد والسلف والطلبات مقفولة.</span></div>';
          return '<div class="mc-meta" style="flex-direction:column;align-items:flex-start;gap:4px">' +
            r.blockers.map(function (b) { return "<span>• " + esc(b.text) + "</span>"; }).join("") + "</div>";
        })() +
        '<div class="approval-actions">' +
          '<button class="btn small" data-act="offboard-check" data-id="' + esc(e.id) + '">فحص الإخلاء</button>' +
          '<button class="btn small danger" data-act="offboard-archive" data-id="' + esc(e.id) + '"' + (r.ready ? "" : " disabled") + ">إنهاء الخدمة</button>" +
        "</div></div>";
    }).join("");

    var endedCards = ended.map(function (e) {
      return '<div class="mobile-card"><div class="mc-top"><div class="mc-name truncate">' + esc(e.name || "—") + '</div><span class="spacer"></span>' +
        '<span class="badge">منتهي</span>' + (reasonOf(e) ? ' <span class="badge">' + esc(REASONS[reasonOf(e)]) + "</span>" : "") + "</div>" +
        '<div class="cell-sub">' + esc(e.jobTitle || "من غير مسمى وظيفي") + (e.archivedAt ? " · أُرشف " + esc(D.fmtDate(e.archivedAt)) : "") + "</div>" +
        '<div class="approval-actions"><button class="btn small" data-act="offboard-restore" data-id="' + esc(e.id) + '">رجّعه للعمل</button></div>' +
        "</div>";
    }).join("");

    return {
      title: "إنهاء الخدمة", crumb: "الإخلاء والأرشفة",
      html: '<div class="page-head"><div>' +
        '<p class="small muted">الإنهاء بيتقفل لما العهد ترجع والسلف والطلبات تتقفل. الأرشفة مش بتمسح الملف، بتخرجه من القوائم الحية.</p></div>' +
        "</div>" +
        '<p class="approval-count">' + D.pl(rows.length, "موظف") + " على رأس العمل · " +
          (ready.length === 0 ? "مفيش حد جاهز للإنهاء دلوقتي"
            : ready.length === 1 ? "موظف واحد جاهز للإنهاء"
            : ready.length === 2 ? "موظفان جاهزان للإنهاء"
            : ready.length + " موظفين جاهزين للإنهاء") +
          (ended.length ? " · مؤرشف: " + D.pl(ended.length, "ملف") : "") + "</p>" +
        '<div class="file-actions" style="flex-wrap:wrap;margin-bottom:10px">' + chips.map(function (c) {
          return '<button class="btn small' + (flt === c[0] ? " active" : "") + '" data-act="offboard-filter" data-id="' + c[0] + '">' + esc(c[1]) + "</button>";
        }).join("") + "</div>" +
        (rows.length ? '<div class="table-wrap desk-only"><table class="data"><thead><tr><th>الموظف</th><th>سبب الإنهاء</th><th>الحالة</th><th>الموانع</th><th></th></tr></thead><tbody>' +
          rows.map(function (r) {
            var e = r.emp;
            return "<tr><td>" + esc(e.name || "—") + '<div class="cell-sub">' + esc(e.jobTitle || "") + "</div></td>" +
              "<td>" + (reasonOf(e) ? '<span class="badge">' + esc(REASONS[reasonOf(e)]) + "</span>" : '<span class="small muted">من غير سبب</span>') + "</td>" +
              '<td><span class="badge ' + (r.ready ? "ok" : "warn") + '">' + (r.ready ? "جاهز للإنهاء" : "فيه موانع") + "</span></td>" +
              '<td class="small">' + (r.blockers.length ? esc(r.blockers.map(function (b) { return b.text; }).join(" · ")) : "مفيش") + "</td>" +
              '<td class="nowrap"><button class="btn small" data-act="offboard-check" data-id="' + esc(e.id) + '">فحص الإخلاء</button> ' +
              '<button class="btn small danger" data-act="offboard-archive" data-id="' + esc(e.id) + '"' + (r.ready ? "" : " disabled") + ">إنهاء الخدمة</button></td></tr>";
          }).join("") + "</tbody></table></div>"
          : '<p class="small muted">مفيش موظفين بالسبب ده على رأس العمل.</p>') +
        '<div class="mobile-cards">' + (cards || '<p class="small muted">مفيش موظفين بالسبب ده على رأس العمل.</p>') + "</div>" +
        (ended.length ? '<h3 style="margin:18px 0 8px">ملفات مؤرشفة</h3><div class="mobile-cards">' + endedCards + "</div>" : "")
    };
  };

  A["offboard-check"] = function (id) {
    var e = activeEmps().filter(function (x) { return String(x.id) === String(id); })[0];
    if (!e) return;
    var r = clearanceFor(e);
    D.modal("<h2>فحص الإخلاء — " + esc(e.name || "") + "</h2>" +
      (r.ready
        ? '<p class="small muted">كل حاجة مقفولة: العهد رجعت، مفيش سلف مفتوحة، مفيش طلبات مفتوحة.</p>'
        : '<ul style="margin:8px 0 0;padding-inline-start:18px">' +
            r.blockers.map(function (b) { return "<li>" + esc(b.text) + "</li>"; }).join("") + "</ul>") +
      '<div class="modal-foot">' +
        '<button class="btn" data-act="close-modal">إغلاق</button>' +
        (r.ready ? '<button class="btn danger" data-act="offboard-archive" data-id="' + esc(e.id) + '">إنهاء الخدمة وأرشفة</button>' : "") +
      "</div>");
  };

  A["offboard-archive"] = function (id) {
    var e = activeEmps().filter(function (x) { return String(x.id) === String(id); })[0];
    if (!e) return;
    var r = clearanceFor(e);
    if (!r.ready) { D.toast("فيه موانع لسه — اقفلها الأول", true); return; }
    /* نفس نافذة إنهاء الخدمة اللي في ملف الموظف — تاريخ آخر يوم عمل مطلوب */
    if (window.DashActions && window.DashActions["emp-exit"]) { window.DashActions["emp-exit"](id); return; }
    D.toast("شاشة إنهاء الخدمة مش محمّلة", true);
  };

  A["offboard-filter"] = function (id) {
    S.offFilter = String(id || "all");
    D.render();
  };

  A["offboard-restore"] = function (id) {
    D.api({ action: "restoreEmployee", pin: S.pin, id: id })
      .then(function () { return D.loadHr(); })
      .then(function () { D.toast("رجع للعمل"); D.render(); })
      .catch(function (err) { D.toast(err.message || "ماحصلش رجوع", true); });
  };

  /* القائمة: «التأهيل» بقت «التأهيل والإنهاء»، والشاشة جوه نفس المجموعة */
  (D.NAV || []).forEach(function (g) {
    if (g && g.id === "onboarding") g.name = "التأهيل والإنهاء";
  });
  if (D.addNav) D.addNav("onboarding", [["offboarding", "إنهاء الخدمة"]]);
})();
