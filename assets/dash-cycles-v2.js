/* ============================================================
   مسار — المرحلة السابعة: دورات التقييم
   فتح دورة، متابعة التقييم الذاتي وتقييم المدير، وإقفال الدورة.
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  var S = D.S, esc = D.esc, num = D.num;
  var VIEWS = D.VIEWS, A = window.DashActions;

  var SCORE_KEYS = ["scoreWork", "scoreQuality", "scoreTeamwork", "scoreInitiative", "scoreDiscipline"];
  var SCORE_LABELS = {
    scoreWork: "جودة الأداء", scoreQuality: "إتقان العمل", scoreTeamwork: "العمل الجماعي",
    scoreInitiative: "المبادرة", scoreDiscipline: "الالتزام"
  };
  var CYCLE_STATUS = { draft: "مسودة", open: "مفتوحة", closed: "مقفولة" };
  /* أوزان المعايير: الباك-إند بيرجّعها JSON على الدورة، والافتراضي متساوي (20 لكل بند) */
  function weightsOf(c) {
    var out = {}, raw = c && c.criteriaWeights;
    SCORE_KEYS.forEach(function (k) { out[k] = 20; });
    if (!raw) return out;
    var obj = raw;
    if (typeof raw === "string") { try { obj = JSON.parse(raw); } catch (e) { obj = null; } }
    if (!obj || typeof obj !== "object") return out;
    SCORE_KEYS.forEach(function (k) {
      var v = num(obj[k]);
      if (obj[k] !== undefined && obj[k] !== null && obj[k] !== "" && v >= 0) out[k] = v;
    });
    return out;
  }
  function weightsTotal(w) {
    return SCORE_KEYS.reduce(function (a, k) { return a + num(w[k]); }, 0);
  }
  function weightPct(w, k) {
    var t = weightsTotal(w);
    return t ? Math.round((num(w[k]) / t) * 1000) / 10 : 0;
  }
  /* نوع الدورة: شهري / ربع سنوي / نصف سنوي / سنوي — بيتخزن في عمود type الموجود */
  var CYCLE_TYPES = [["monthly", "شهري"], ["quarterly", "ربع سنوي"], ["half", "نصف سنوي"], ["annual", "سنوي"]];
  function typeLabel(t) {
    var hit = CYCLE_TYPES.filter(function (x) { return x[0] === String(t || ""); })[0];
    return hit ? hit[1] : "سنوي";
  }
  /* مقياس التقدير: الدرجة من 5 → تقدير مفهوم للمدير والموظف */
  function ratingLabel(v) {
    var x = num(v);
    if (!x && x !== 0) return "—";
    if (x >= 4.5) return "ممتاز";
    if (x >= 3.5) return "جيد جدًا";
    if (x >= 2.5) return "جيد";
    if (x >= 1.5) return "مقبول";
    return "ضعيف";
  }
  function ratingBadge(v) {
    var t = ratingLabel(v);
    if (t === "—") return "—";
    var tone = /ممتاز|جيد جدًا/.test(t) ? "ok" : /جيد/.test(t) ? "" : "warn";
    return '<span class="badge ' + tone + '">' + esc(t) + "</span>";
  }

  function hr() { return S.hr || {}; }
  function arr(k) { var v = hr()[k]; return Object.prototype.toString.call(v) === "[object Array]" ? v : []; }
  function cycles() { return arr("reviewCycles").slice().sort(function (a, b) { return String(b.year).localeCompare(String(a.year)); }); }
  function allReviews() { return arr("reviews"); }
  function emps() { return arr("employees"); }
  function empById(id) { return emps().filter(function (e) { return String(e.id) === String(id); })[0] || null; }
  function reviewsOf(cycleId) { return allReviews().filter(function (r) { return String(r.cycleId) === String(cycleId); }); }
  function today() { return D.todayISO ? D.todayISO() : new Date().toISOString().slice(0, 10); }

  function progressOf(cycleId) {
    var rows = reviewsOf(cycleId);
    var selfDone = 0, mgrDone = 0, ack = 0, selfSum = 0, mgrSum = 0;
    rows.forEach(function (r) {
      if (r.selfSubmittedAt) { selfDone++; selfSum += num(r.selfTotal); }
      if (r.managerSubmittedAt || r.status === "final") { mgrDone++; mgrSum += num(r.total); }
      if (r.acknowledgedAt) ack++;
    });
    return {
      total: rows.length, selfDone: selfDone, mgrDone: mgrDone, ack: ack,
      selfPct: rows.length ? Math.round(selfDone / rows.length * 100) : 0,
      mgrPct: rows.length ? Math.round(mgrDone / rows.length * 100) : 0,
      avgSelf: selfDone ? Math.round(selfSum / selfDone * 100) / 100 : 0,
      avgMgr: mgrDone ? Math.round(mgrSum / mgrDone * 100) / 100 : 0
    };
  }

  function bar(pct, tone) {
    return '<div style="height:8px;border-radius:99px;background:#eef4f2;overflow:hidden;min-width:80px">' +
      '<div style="height:100%;width:' + Math.max(0, Math.min(100, pct)) + "%;background:" +
      (tone === "ok" ? "#0b5e52" : tone === "warn" ? "#b7791f" : "#94a3a0") + '"></div></div>';
  }

  VIEWS.cycles = function () {
    var list = cycles();
    var sel = S.cycleId || (list[0] ? list[0].id : "");
    var cur = list.filter(function (c) { return String(c.id) === String(sel); })[0] || list[0];

    var cycleRows = list.map(function (c) {
      var p = progressOf(c.id);
      return '<tr' + (cur && c.id === cur.id ? ' style="background:#f5fbf9"' : "") + ">" +
        '<td><div style="font-weight:700">' + esc(c.name) + '</div><div class="cell-sub">' + esc(c.year) + " · " + esc(typeLabel(c.type)) + " · " + esc(CYCLE_STATUS[c.status] || c.status) + "</div></td>" +
        '<td class="nowrap">' + esc(c.selfFrom || "—") + " → " + esc(c.selfTo || "—") + "</td>" +
        '<td class="nowrap">' + esc(c.managerFrom || "—") + " → " + esc(c.managerTo || "—") + "</td>" +
        "<td>" + p.selfDone + "/" + p.total + "</td>" +
        "<td>" + p.mgrDone + "/" + p.total + "</td>" +
        '<td><button class="btn small" data-act="open-cycle-view" data-id="' + esc(c.id) + '">فتح</button></td></tr>';
    }).join("");

    var body;
    if (!cur) {
      body = '<div class="empty"><strong>مفيش دورات تقييم</strong>اعمل دورة جديدة وابدأ.</div>';
    } else {
      var p = progressOf(cur.id);
      var rows = reviewsOf(cur.id);
      var table = rows.length ? '<div class="table-wrap"><table class="data"><thead><tr>' +
        "<th>الموظف</th><th>تقييم ذاتي</th><th>درجة المدير</th><th>الحالة</th><th>إقرار الموظف</th><th></th>" +
        "</tr></thead><tbody>" + rows.map(function (r) {
          var e = empById(r.employeeId);
          var st = r.status === "final" ? '<span class="badge ok">نهائي</span>' : '<span class="badge warn">مفتوح</span>';
          return "<tr><td>" + esc(r.employeeName || (e ? e.name : "—")) + "</td>" +
            "<td>" + (r.selfSubmittedAt ? '<span class="badge ok">' + esc(r.selfTotal || "—") + "</span>"
              : '<span class="badge">لسه</span>') + "</td>" +
            "<td>" + (r.managerSubmittedAt || r.status === "final" ? '<b>' + esc(r.total || "—") + "</b> / 5 " + ratingBadge(r.total) : "—") + "</td>" +
            "<td>" + st + "</td>" +
            "<td>" + (r.acknowledgedAt ? '<span class="badge ok">أقر</span>' : '<span class="badge">—</span>') + "</td>" +
            '<td class="nowrap"><button class="btn small primary" data-act="manager-review" data-id="' + esc(r.id) + '">تقييم المدير</button> ' +
            '<button class="btn small" data-act="self-link" data-id="' + esc(r.id) + '">رابط التقييم الذاتي</button> ' +
            '<button class="btn small" data-act="review-report" data-id="' + esc(r.id) + '">تقرير الموظف</button></td></tr>';
        }).join("") + "</tbody></table></div>"
        : '<div class="empty"><strong>مفيش تقييمات في الدورة دي</strong>اضغط «فتح الدورة» عشان تتولّد لكل الموظفين.</div>';

      var scored = rows.filter(function (r) { return r.managerSubmittedAt || r.status === "final" || num(r.total) > 0; });
      var compare = scored.length ? '<div class="card" style="margin-top:14px"><div class="card-head"><h2>مقارنة الدورة</h2><span class="spacer"></span>' +
          '<button class="btn small" data-act="cycles-print">طباعة</button>' +
          '<button class="btn small" data-act="cycles-export">تصدير CSV</button></div>' +
          '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th>' +
            SCORE_KEYS.map(function (k) { return "<th>" + esc(SCORE_LABELS[k]) + "</th>"; }).join("") +
            "<th>المتوسط</th><th>التقدير</th><th>ملاحظة المدير</th></tr></thead><tbody>" +
          scored.map(function (r) {
            return "<tr><td>" + esc(r.employeeName || "—") + "</td>" +
              SCORE_KEYS.map(function (k) { return "<td>" + esc(r[k] === undefined || r[k] === "" ? "—" : r[k]) + "</td>"; }).join("") +
              "<td><b>" + esc(r.total || "—") + "</b></td><td>" + ratingBadge(r.total) + "</td>" +
              '<td class="small">' + esc(r.managerNote || "—") + "</td></tr>";
          }).join("") + "</tbody></table></div>" +
          '<p class="small muted">المقياس من 5 لكل بند: 4.5+ ممتاز · 3.5+ جيد جدًا · 2.5+ جيد · 1.5+ مقبول · أقل ضعيف. المشاركون في الدورة: ' + D.pl(rows.length, "موظف") + ".</p></div>"
        : "";
      body = '<div class="card"><div class="card-head"><h2>' + esc(cur.name) + '</h2><span class="spacer"></span>' +
          (cur.status !== "closed" ? '<button class="btn small primary" data-act="open-cycle" data-id="' + esc(cur.id) + '">' + (cur.status === "open" ? "توليد التقييمات الناقصة" : "فتح الدورة / توليد التقييمات") + "</button>" : "") +
          '<button class="btn small" data-act="edit-cycle" data-id="' + esc(cur.id) + '">تعديل التواريخ</button>' +
          (cur.status === "open" ? '<button class="btn small danger" data-act="close-cycle" data-id="' + esc(cur.id) + '">إقفال الدورة</button>' : "") +
          "</div>" +
        '<div class="grid kpis" style="margin-bottom:12px">' +
          kpi("التقييم الذاتي", p.selfDone + " / " + p.total, p.selfPct, "ok") +
          kpi("تقييم المدير", p.mgrDone + " / " + p.total, p.mgrPct, "warn") +
          kpi("إقرار الموظفين", p.ack + " / " + p.total, p.total ? Math.round(p.ack / p.total * 100) : 0, "") +
          kpi("متوسط الذاتي", p.avgSelf || "—", null, "") +
          kpi("متوسط المدير", p.avgMgr || "—", null, "") +
        "</div>" +
        '<div class="result-line" style="justify-content:flex-start;gap:8px;margin-bottom:10px">' +
          '<span class="badge ' + (cur.status === "open" ? "ok" : cur.status === "closed" ? "" : "warn") + '">' + esc(CYCLE_STATUS[cur.status] || cur.status) + "</span>" +
          '<span class="badge">ذاتي: ' + esc(cur.selfFrom || "—") + " → " + esc(cur.selfTo || "—") + "</span>" +
          '<span class="badge">مدير: ' + esc(cur.managerFrom || "—") + " → " + esc(cur.managerTo || "—") + "</span></div>" +
        table + "</div>" + compare;
    }

    return {
      title: "دورات التقييم",
      crumb: "تقييم ذاتي → تقييم مدير → إقرار الموظف",
      html: '<div class="card"><div class="card-head"><h2>الدورات</h2><span class="spacer"></span>' +
          '<button class="btn small primary" data-act="edit-cycle">دورة جديدة</button></div>' +
        '<div class="table-wrap"><table class="data"><thead><tr><th>الدورة</th><th>التقييم الذاتي</th><th>تقييم المدير</th><th>ذاتي مكتمل</th><th>مدير مكتمل</th><th></th></tr></thead><tbody>' +
        cycleRows + "</tbody></table></div></div>" + body
    };
  };

  function kpi(label, value, pct, tone) {
    return '<div class="kpi"><div class="kpi-label">' + esc(label) + '</div><div class="kpi-value">' + esc(value) + "</div>" +
      (pct === null ? "" : bar(pct, tone)) + "</div>";
  }

  A["open-cycle-view"] = function (id) { S.cycleId = id; D.render(); };

  A["open-cycle"] = function (id) {
    if (!window.confirm("فتح الدورة هيعمل تقييم لكل موظف على رأس العمل ويدّي كل واحد رابط تقييم ذاتي. نكمل؟")) return;
    D.api({ action: "openCycle", pin: S.pin, id: id }).then(function (res) {
      D.toast("اتعمل " + (res.created || 0) + " تقييم (موجود قبل كده " + (res.skipped || 0) + ")");
      return D.loadHr().then(function () { S.cycleId = id; D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر فتح الدورة", true); });
  };

  A["close-cycle"] = function (id) {
    if (!window.confirm("إقفال الدورة؟ مش هينفع تتفتح تاني.")) return;
    D.api({ action: "closeCycle", pin: S.pin, id: id }).then(function () {
      D.toast("اتقفلت الدورة"); return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الإقفال", true); });
  };

  A["edit-cycle"] = function (id) {
    var c = cycles().filter(function (x) { return String(x.id) === String(id); })[0] || {};
    function f(label, key, type, val) {
      /* حقل التاريخ بيتعرض بصيغة المتصفح (mm/dd/yyyy)، فبنكتب الترتيب العربي جانبه
         عشان المستخدم ما يقراهاش كإنها إنجليزية */
      var hint = type === "date" ? ' <span class="muted" style="font-size:12px">(يوم/شهر/سنة)</span>' : "";
      return '<div class="field"><label for="cy_' + key + '">' + label + hint + "</label>" +
        '<input class="input" id="cy_' + key + '" type="' + (type || "text") + '" value="' + esc(val || "") + '"></div>';
    }
    D.modal("<h2>" + (c.id ? "تعديل دورة" : "دورة تقييم جديدة") + "</h2>" +
      '<div class="grid two">' + f("اسم الدورة *", "name", "text", c.name) + f("السنة", "year", "number", c.year || today().slice(0, 4)) +
        '<div class="field"><label for="cy_type">نوع الدورة</label><select class="select" id="cy_type">' +
          CYCLE_TYPES.map(function (t) {
            return '<option value="' + t[0] + '"' + (String(c.type || "annual") === t[0] ? " selected" : "") + ">" + t[1] + "</option>";
          }).join("") + "</select></div>" +
        f("بداية الفترة", "startDate", "date", c.startDate) + f("نهاية الفترة", "endDate", "date", c.endDate) +
        f("تقييم ذاتي من", "selfFrom", "date", c.selfFrom) + f("تقييم ذاتي إلى", "selfTo", "date", c.selfTo) +
        f("تقييم المدير من", "managerFrom", "date", c.managerFrom) + f("تقييم المدير إلى", "managerTo", "date", c.managerTo) + "</div>" +
      '<div class="field" style="margin-top:10px"><label for="cy_note">ملاحظة</label><input class="input" id="cy_note" value="' + esc(c.note || "") + '"></div>' +
      (function () {
        var w = weightsOf(c);
        return '<h3 style="margin:14px 0 6px;font-size:14px">أوزان المعايير</h3>' +
          '<p class="small muted" style="margin:0 0 6px">الوزن نسبي — الدرجة النهائية = مجموع (درجة البند × وزنه) ÷ مجموع الأوزان. سيبه 20 لكل بند لو متساوي.</p>' +
          /* شريط أفقي مضغوط: خمس خانات وزن في صف واحد بدل ما النموذج يطول */
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' + SCORE_KEYS.map(function (k) {
            return '<div class="field" style="flex:1 1 84px;min-width:84px;margin:0">' +
              '<label for="cy_w_' + k + '" style="font-size:12px;white-space:nowrap">' + SCORE_LABELS[k] + ' <span class="muted">(' + weightPct(w, k) + '%)</span></label>' +
              '<input class="input" id="cy_w_' + k + '" type="number" min="0" step="1" value="' + esc(w[k]) + '" style="padding:6px 8px;height:34px"></div>';
          }).join("") + "</div>";
      })() +
      '<div class="modal-foot"><button class="btn primary" data-act="save-cycle"' + (c.id ? ' data-id="' + esc(c.id) + '"' : "") + ">حفظ</button>" +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["save-cycle"] = function (id) {
    function v(k) { var el = document.getElementById("cy_" + k); return el ? el.value.trim() : ""; }
    if (!v("name")) { D.toast("اكتب اسم الدورة", true); return; }
    var w = {};
    SCORE_KEYS.forEach(function (k) {
      var el = document.getElementById("cy_w_" + k);
      w[k] = el ? num(el.value) : 20;
    });
    if (weightsTotal(w) <= 0) { D.toast("مجموع أوزان المعايير لازم يكون أكبر من صفر", true); return; }
    var c = { name: v("name"), year: v("year"), startDate: v("startDate"), endDate: v("endDate"),
      selfFrom: v("selfFrom"), selfTo: v("selfTo"), managerFrom: v("managerFrom"), managerTo: v("managerTo"),
      note: v("note"), type: (document.getElementById("cy_type") || {}).value || "annual", criteriaWeights: w };
    if (id) c.id = id;
    D.api({ action: "saveReviewCycle", pin: S.pin, cycle: c }).then(function (res) {
      D.closeModal(); D.toast("اتحفظت الدورة");
      return D.loadHr().then(function () { if (res && res.cycle) S.cycleId = res.cycle.id; D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  A["manager-review"] = function (id) {
    var r = allReviews().filter(function (x) { return String(x.id) === String(id); })[0];
    if (!r) return;
    var e = empById(r.employeeId);
    D.modal("<h2>تقييم " + esc(r.employeeName || (e ? e.name : "")) + "</h2>" +
      '<p class="small muted">من 0 لـ 5 لكل بند. لو الموظف سلّم تقييم ذاتي، شوفه في الجدول قبل ما تحكم.</p>' +
      /* الخمس بنود في شريط واحد بيمشي من اليمين للشمال — في RTL البند الفردي
         ما ينفعش يقع في الشبكة ناحية الشمال ويسيب فراغ على اليمين */
      (function () {
        var w = weightsOf(cycles().filter(function (x) { return String(x.id) === String(r.cycleId); })[0]);
        var hasW = weightsTotal(w) > 0;
        return '<div style="display:flex;gap:8px;flex-wrap:wrap">' + SCORE_KEYS.map(function (k) {
          return '<div class="field" style="flex:1 1 84px;min-width:84px;margin:0">' +
            '<label for="mr_' + k + '" style="font-size:12px;white-space:nowrap">' + SCORE_LABELS[k] +
            (hasW ? ' <span class="muted">(' + weightPct(w, k) + '%)</span>' : "") + "</label>" +
            '<input class="input" id="mr_' + k + '" type="number" min="0" max="5" step="0.5" value="' + esc(r[k] === undefined ? "" : r[k]) + '" style="padding:6px 8px;height:34px"></div>';
        }).join("") + "</div>";
      })() +
      '<div class="field" style="margin-top:10px"><label for="mr_note">ملاحظة المدير</label>' +
        '<textarea class="textarea" id="mr_note">' + esc(r.managerNote || "") + "</textarea></div>" +
      (r.selfSubmittedAt ? '<div class="hint-box" style="margin-top:8px">تقييم الموظف الذاتي: <b>' + esc(r.selfTotal || "—") + "</b> / 5</div>" : "") +
      '<div class="modal-foot"><button class="btn primary" data-act="save-manager-review" data-id="' + esc(r.id) + '">حفظ نهائي</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  };
  A["save-manager-review"] = function (id) {
    var scores = {};
    SCORE_KEYS.forEach(function (k) {
      var el = document.getElementById("mr_" + k);
      if (el && el.value !== "") scores[k] = el.value;
    });
    var note = (document.getElementById("mr_note") || {}).value || "";
    D.api({ action: "submitManagerReview", pin: S.pin, id: id, scores: scores, note: note })
      .then(function () { D.closeModal(); D.toast("اتحفظ التقييم نهائي"); return D.loadHr().then(function () { D.render(); }); })
      .catch(function (e) { D.toast(e.message || "تعذّر الحفظ", true); });
  };

  A["self-link"] = function (id) {
    var r = allReviews().filter(function (x) { return String(x.id) === String(id); })[0];
    if (!r || !r.selfToken) { D.toast("مفيش رابط للتقريب ده", true); return; }
    var url = location.origin + location.pathname.replace(/[^/]*$/, "") + "self-review.html?t=" + encodeURIComponent(r.selfToken);
    D.modal("<h2>رابط التقييم الذاتي</h2>" +
      '<p class="small muted">ابعت الرابط ده للموظف — بيفتح صفحة تقييم ذاتي من غير كلمة مرور.</p>' +
      '<div class="field"><input class="input" id="selfUrl" value="' + esc(url) + '" readonly dir="ltr"></div>' +
      '<div class="modal-foot"><button class="btn primary" data-act="copy-self-link">نسخ</button>' +
      '<button class="btn" data-act="close-modal">إغلاق</button></div>');
  };
  A["copy-self-link"] = function () {
    var el = document.getElementById("selfUrl");
    if (!el) return;
    el.select();
    try { document.execCommand("copy"); D.toast("اتنسخ الرابط"); } catch (e) { D.toast("انسخه بإيدك", true); }
  };

  /* تقرير الموظف: بند بند، ذاتي مقابل المدير، والدرجة النهائية والتقدير —
     ده اللي بيتسلّم للموظف، فيلازم يقول من فين جت كل درجة */
  A["review-report"] = function (id) {
    var r = allReviews().filter(function (x) { return String(x.id) === String(id); })[0];
    if (!r) return;
    var e = empById(r.employeeId) || {};
    var c = cycles().filter(function (x) { return String(x.id) === String(r.cycleId); })[0] || {};
    var name = r.employeeName || e.name || "";
    var wts = weightsOf(c);
    var equal = SCORE_KEYS.every(function (k) { return num(wts[k]) === num(wts[SCORE_KEYS[0]]); });
    var rows = SCORE_KEYS.map(function (k) {
      var self = r["self" + k.charAt(0).toUpperCase() + k.slice(1)];
      return [SCORE_LABELS[k], self === undefined || self === "" ? "—" : self, r[k] === undefined || r[k] === "" ? "—" : r[k], weightPct(wts, k) + "%"];
    });
    var w = window.open("", "_blank");
    if (!w) { D.toast("المتصفح منع فتح نافذة الطباعة", true); return; }
    w.document.open();
    w.document.write("<!doctype html><html lang='ar-EG' dir='rtl'><head><meta charset='utf-8'>" +
      "<title>تقرير تقييم — " + esc(name) + "</title><style>@page{size:A4;margin:16mm}" +
      "body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:#12211f;margin:0}" +
      "h1{font-size:18px;margin:0 0 4px}h2{font-size:14px;margin:18px 0 8px;color:#0b5e52}" +
      ".muted{color:#6b7c79;font-size:12px}" +
      "table{width:100%;border-collapse:collapse;margin-top:6px}th,td{border:1px solid #dbe7e4;padding:7px;text-align:right;font-size:13px}" +
      "th{background:#f1f7f5}.tot{font-weight:800;background:#f8fbfa}" +
      ".note{border:1px solid #dbe7e4;border-radius:8px;padding:10px;margin-top:10px;font-size:13px;line-height:1.7}" +
      ".sign{margin-top:28px;display:flex;justify-content:space-between;font-size:12px;color:#41524f}" +
      ".sign div{width:30%;border-top:1px solid #9fb3ae;padding-top:6px;text-align:center}</style></head><body>" +
      "<h1>تقرير تقييم الأداء</h1>" +
      "<div class='muted'>" + esc(name) + (e.code ? " · " + esc(e.code) : "") + (e.jobTitle ? " · " + esc(e.jobTitle) : "") + "</div>" +
      "<div class='muted'>" + esc(c.name || "دورة تقييم") + " · " + esc(c.year || "") + " · " + esc(typeLabel(c.type)) +
        (c.startDate && c.endDate ? " · الفترة " + esc(c.startDate) + " → " + esc(c.endDate) : "") + "</div>" +
      "<h2>البنود</h2><table><thead><tr><th>البند</th><th>تقييم الموظف الذاتي</th><th>تقييم المدير</th><th>الوزن</th></tr></thead><tbody>" +
        rows.map(function (x) { return "<tr><td>" + esc(x[0]) + "</td><td>" + esc(x[1]) + "</td><td>" + esc(x[2]) + "</td><td>" + esc(x[3]) + "</td></tr>"; }).join("") +
        "<tr class='tot'><td>" + (equal ? "المتوسط من 5" : "الدرجة من 5 (موزونة بالأوزان)") + "</td><td>" + esc(r.selfTotal || "—") + "</td><td>" + esc(r.total || "—") + "</td><td>" + (equal ? "—" : "100%") + "</td></tr>" +
      "</tbody></table>" +
      "<p style='font-size:13px'>التقدير النهائي: <b>" + esc(ratingLabel(r.total)) + "</b>" +
        (r.reviewer ? " · المقيّم: " + esc(r.reviewer) : "") + "</p>" +
      (r.managerNote ? "<div class='note'><b>ملاحظة المدير:</b> " + esc(r.managerNote) + "</div>" : "") +
      (r.employeeComment ? "<div class='note'><b>تعليق الموظف:</b> " + esc(r.employeeComment) + "</div>" : "") +
      "<div class='sign'><div>توقيع الموظف</div><div>المدير المباشر</div><div>الموارد البشرية</div></div>" +
      "</body></html>");
    w.document.close();
    w.focus();
    setTimeout(function () { try { w.print(); } catch (err) {} }, 400);
  };

  A["cycles-print"] = function () { window.print(); };
  A["cycles-export"] = function () {
    var cur = cycles().filter(function (c) { return String(c.id) === String(S.cycleId); })[0] || cycles()[0];
    if (!cur) { D.toast("مفيش دورة مختارة", true); return; }
    var rows = reviewsOf(cur.id).filter(function (r) { return r.managerSubmittedAt || r.status === "final" || num(r.total) > 0; });
    var head = ["الموظف"].concat(SCORE_KEYS.map(function (k) { return SCORE_LABELS[k]; })).concat(["المتوسط", "التقدير", "ملاحظة المدير"]);
    var lines = [head];
    rows.forEach(function (r) {
      lines.push([r.employeeName || ""].concat(SCORE_KEYS.map(function (k) { return r[k] === undefined ? "" : r[k]; }))
        .concat([r.total || "", ratingLabel(r.total), r.managerNote || ""]));
    });
    var csv = lines.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(","); }).join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = "cycle-" + (cur.name || "review") + ".csv"; a.click();
    D.toast("اتصدّرت مقارنة الدورة");
  };

  (function registerNav() {
    if (D.addNav) D.addNav("perf", [["cycles", "دورات التقييم"]]);
  })();

  window.CycleViews = VIEWS;
})();
