/* ============================================================
   مسار — شاشات v10: التظلمات، التدريب، العهد، التأهيل
   كل شاشة: قائمة + إضافة/تعديل + الإجراءات، والباك-إند هو الحكم.
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  var S = D.S, esc = D.esc, num = D.num;
  var VIEWS = D.VIEWS, A = window.DashActions;

  function arr(k) {
    var v = (S.hr || {})[k];
    return Object.prototype.toString.call(v) === "[object Array]" ? v : [];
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

  function val(id) { var el = document.getElementById(id); return el ? el.value : ""; }
  function fail(id, m) { var el = document.getElementById(id); if (el) { el.hidden = false; el.textContent = m; } }
  function empOptions(sel) {
    return emps().map(function (e) {
      return '<option value="' + esc(e.id) + '"' + (String(sel) === String(e.id) ? " selected" : "") + ">" +
        esc((e.name || "") + (e.code ? " — " + e.code : "")) + "</option>";
    }).join("");
  }
  function save(action, key, obj, onDone) {
    var payload = { action: action, pin: S.pin };
    payload[key] = obj;
    return D.api(payload).then(function (res) {
      D.closeModal();
      return D.loadHr().then(function () { if (onDone) onDone(res); D.render(); });
    }).catch(function (e) { fail("v10Error", e.message || "ماحصلش حفظ."); });
  }

  /* ---------------- التظلمات ---------------- */
  var G_STATUS = { open: "مفتوح", under_review: "تحت المراجعة", accepted: "مقبول", rejected: "مرفوض" };
  function grievances() {
    return arr("grievances").slice().sort(function (a, b) {
      return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
    });
  }
  VIEWS.grievances = function () {
    var rows = grievances();
    var body = rows.length
      ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>الموضوع</th><th>الحالة</th><th>القرار</th><th>قررها</th><th>التاريخ</th><th></th></tr></thead><tbody>' +
        rows.map(function (g) {
          var e = empById(g.employeeId);
          return "<tr><td>" + esc(g.employeeName || (e && e.name) || "—") + "</td>" +
            "<td>" + esc(g.subject || "—") + "</td>" +
            '<td><span class="badge ' + (g.status === "accepted" ? "ok" : "") + '">' + esc(G_STATUS[g.status] || g.status || "—") + "</span></td>" +
            "<td>" + esc(g.decision || "—") + "</td>" +
            "<td>" + esc(g.decidedBy || "—") + "</td>" +
            "<td>" + esc(g.createdAt ? D.fmtDate(g.createdAt) : "—") + "</td>" +
            '<td class="nowrap"><button class="btn small" data-act="grievance-edit" data-id="' + esc(g.id) + '">تعديل</button> ' +
            '<button class="btn small" data-act="grievance-decide" data-id="' + esc(g.id) + '">قرار</button> ' +
            '<button class="btn small" data-act="form-for" data-id="grievance|' + esc(g.id) + '|' + esc(g.employeeId) + '">نموذج</button></td></tr>';
        }).join("") + "</tbody></table></div>"
      : '<p class="small muted">مفيش تظلمات مسجّلة. سجّل تظلم من الزرار فوق.</p>';
    var openCount = rows.filter(function (g) { return String(g.status) === "open" || String(g.status) === "under_review"; }).length;
    var gcards = rows.map(function (g) {
      var e = empById(g.employeeId);
      return '<div class="mobile-card"><div class="mc-top"><div class="mc-name truncate">' + esc(g.subject || "—") + '</div><span class="spacer"></span>' +
        '<span class="badge ' + (g.status === "accepted" ? "ok" : "") + '">' + esc(G_STATUS[g.status] || g.status || "—") + "</span></div>" +
        '<div class="cell-sub">' + esc(g.employeeName || (e && e.name) || "بدون موظف") + (g.createdAt ? " · " + esc(D.fmtDate(g.createdAt)) : "") + "</div>" +
        (g.decision ? '<div class="mc-meta"><span>القرار: ' + esc(g.decision) + "</span></div>" : "") +
        '<div class="approval-actions">' +
          '<button class="btn small" data-act="grievance-edit" data-id="' + esc(g.id) + '">تعديل</button>' +
          '<button class="btn small primary" data-act="grievance-decide" data-id="' + esc(g.id) + '">قرار</button>' +
        "</div></div>";
    }).join("");
    return {
      title: "التظلمات", crumb: "سجل التظلمات والقرارات",
      html: '<div class="page-head"><div>' +
        '<p class="small muted">الموظف بيقدّم تظلمه من بوابته، وHR بيقرر هنا. القرار بيتسجل باسم اللي قرر.</p></div>' +
        '<div class="file-actions"><button class="btn primary" data-act="grievance-edit">تسجيل تظلم</button></div></div>' +
        (rows.length ? '<p class="approval-count">' + D.pl(rows.length, "تظلم") + (openCount
          ? " · " + (openCount === rows.length
              ? (openCount === 1 ? "مستني قرار" : "كلهم مستنيين قرار")
              : (openCount === 1 ? "منهم واحد مستني قرار" : "منهم " + openCount + " مستنيين قرار"))
          : "") + "</p>" : "") +
        (rows.length ? '<div class="mobile-cards">' + gcards + "</div>" : "") +
        '<div class="card desk-only" style="margin-top:12px">' + body + "</div>"
    };
  };
  A["grievance-edit"] = function (id) {
    var g = id ? grievances().filter(function (x) { return String(x.id) === String(id); })[0] : {};
    g = g || {};
    D.modal("<h2>" + (g.id ? "تعديل تظلم" : "تسجيل تظلم") + "</h2>" +
      '<input type="hidden" id="grId" value="' + esc(g.id || "") + '">' +
      '<div class="field"><label for="grEmp">الموظف</label><select class="input" id="grEmp">' + empOptions(g.employeeId) + "</select></div>" +
      '<div class="field"><label for="grSubject">الموضوع</label><input class="input" id="grSubject" value="' + esc(g.subject || "") + '"></div>' +
      '<div class="field"><label for="grDetails">التفاصيل</label><textarea class="input" id="grDetails" rows="4">' + esc(g.details || "") + "</textarea></div>" +
      '<div class="error-box" id="v10Error" role="alert" hidden></div>' +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">إلغاء</button>' +
      '<button class="btn primary" data-act="grievance-save">حفظ</button></div>');
  };
  A["grievance-save"] = function () {
    var subject = val("grSubject").trim(), details = val("grDetails").trim();
    if (!subject) { fail("v10Error", "اكتب موضوع التظلم."); return; }
    if (!details) { fail("v10Error", "اكتب تفاصيل التظلم."); return; }
    save("saveGrievance", "grievance", {
      id: val("grId") || undefined, employeeId: val("grEmp"), subject: subject, details: details
    }, function () { D.toast("اتحفظ التظلم"); });
  };
  A["grievance-decide"] = function (id) {
    var g = grievances().filter(function (x) { return String(x.id) === String(id); })[0];
    if (!g) return;
    D.modal("<h2>قرار التظلم</h2><p class=\"small muted\">" + esc(g.subject || "") + "</p>" +
      '<div class="field"><label for="grDec">القرار</label><select class="input" id="grDec">' +
      '<option value="under_review">تحت المراجعة</option><option value="accepted">مقبول</option><option value="rejected">مرفوض</option></select></div>' +
      '<div class="field"><label for="grNote">سبب القرار</label><input class="input" id="grNote" value="' + esc(g.decision || "") + '"></div>' +
      '<div class="error-box" id="v10Error" role="alert" hidden></div>' +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">إلغاء</button>' +
      '<button class="btn primary" data-act="grievance-decide-ok" data-id="' + esc(id) + '">سجّل القرار</button></div>');
  };
  A["grievance-decide-ok"] = function (id) {
    D.api({ action: "decideGrievance", pin: S.pin, id: id, decision: val("grDec"), note: val("grNote") })
      .then(function () { D.closeModal(); return D.loadHr(); })
      .then(function () { D.toast("اتسجل القرار"); D.render(); })
      .catch(function (e) { fail("v10Error", e.message || "ماحصلش تسجيل."); });
  };

  /* ---------------- التدريب ---------------- */
  var T_STATUS = { planned: "مخطط", open: "مفتوح", running: "جاري", done: "منتهي", cancelled: "ملغي" };
  /* نوع البرنامج: القيم الداخلية إنجليزي واللي بيظهر عربي */
  var T_MODE = { in_person: "حضوري", online: "أونلاين", blended: "مدمج" };
  var C_TYPE = { laptop: "لابتوب", phone: "موبايل", keys: "مفاتيح", car: "سيارة", uniform: "زي رسمي", other: "أخرى" };
  var E_STATUS = { nominated: "مرشّح", enrolled: "مسجّل", attended: "حضر", completed: "أتم", dropped: "انسحب" };
  function trainings() { return arr("trainings"); }
  function enrollments() { return arr("trainingEnrollments"); }
  VIEWS.training = function () {
    var trs = trainings(), ens = enrollments();
    var trTable = trs.length
      ? '<div class="table-wrap"><table class="data"><thead><tr><th>البرنامج</th><th>الجهة</th><th>من</th><th>إلى</th><th>ساعات</th><th>تكلفة</th><th>الحالة</th><th>المرشحون</th><th></th></tr></thead><tbody>' +
        trs.map(function (t) {
          var n = ens.filter(function (e) { return String(e.trainingId) === String(t.id); }).length;
          return "<tr><td>" + esc(t.title || "—") + "</td><td>" + esc(t.provider || "—") + "</td>" +
            "<td>" + esc(t.startDate ? D.fmtDate(t.startDate) : "—") + "</td><td>" + esc(t.endDate ? D.fmtDate(t.endDate) : "—") + "</td>" +
            "<td>" + (num(t.hours) || "—") + "</td><td>" + (num(t.cost) ? D.money(num(t.cost)) : "—") + "</td>" +
            '<td><span class="badge">' + esc(T_STATUS[t.status] || t.status || "—") + "</span></td>" +
            "<td>" + n + "</td>" +
            '<td class="nowrap"><button class="btn small" data-act="training-edit" data-id="' + esc(t.id) + '">تعديل</button> ' +
            '<button class="btn small" data-act="enroll-new" data-id="' + esc(t.id) + '">ترشيح</button></td></tr>';
        }).join("") + "</tbody></table></div>"
      : '<p class="small muted">مفيش برامج تدريبية. أضف برنامج من الزرار فوق.</p>';
    var enTable = ens.length
      ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>البرنامج</th><th>الحالة</th><th>الدرجة</th><th></th></tr></thead><tbody>' +
        ens.map(function (e) {
          var t = trs.filter(function (x) { return String(x.id) === String(e.trainingId); })[0] || {};
          return "<tr><td>" + esc(e.employeeName || "—") + "</td><td>" + esc(t.title || "—") + "</td>" +
            '<td><span class="badge">' + esc(E_STATUS[e.status] || e.status || "—") + "</span></td>" +
            "<td>" + (e.score === undefined || e.score === "" ? "—" : esc(e.score)) + "</td>" +
            '<td class="nowrap">' + (e.certificateUrl
              ? '<a class="btn small" href="' + esc(e.certificateUrl) + '" target="_blank" rel="noopener">الشهادة</a> '
              : "") +
              '<button class="btn small" data-act="enroll-status" data-id="' + esc(e.id) + '">تحديث</button></td></tr>';
        }).join("") + "</tbody></table></div>"
      : '<p class="small muted">مفيش ترشيحات لسه.</p>';
    var trCards = trs.map(function (t) {
      var n2 = ens.filter(function (e) { return String(e.trainingId) === String(t.id); }).length;
      return '<div class="mobile-card"><div class="mc-top"><div class="mc-name truncate">' + esc(t.title || "—") + '</div><span class="spacer"></span>' +
        '<span class="badge">' + esc(T_STATUS[t.status] || t.status || "—") + "</span></div>" +
        '<div class="cell-sub">' + esc(t.provider || "بدون جهة") + (t.startDate ? " · " + esc(D.fmtDate(t.startDate)) + (t.endDate ? " ← " + esc(D.fmtDate(t.endDate)) : "") : "") + "</div>" +
        '<div class="mc-meta"><span>' + (num(t.hours) ? D.pl(num(t.hours), "ساعة") : "ساعاته مش محددة") + "</span>" +
          "<span>" + (num(t.cost) ? D.money(num(t.cost)) : "بدون تكلفة") + "</span>" +
          "<span>" + D.pl(n2, "مرشح") + "</span></div>" +
        '<div class="approval-actions">' +
          '<button class="btn small" data-act="training-edit" data-id="' + esc(t.id) + '">تعديل</button>' +
          '<button class="btn small primary" data-act="enroll-new" data-id="' + esc(t.id) + '">ترشيح</button>' +
        "</div></div>";
    }).join("");
    var enCards = ens.map(function (e) {
      var t = trs.filter(function (x) { return String(x.id) === String(e.trainingId); })[0] || {};
      return '<div class="mobile-card"><div class="mc-top"><div class="mc-name truncate">' + esc(e.employeeName || "—") + '</div><span class="spacer"></span>' +
        '<span class="badge">' + esc(E_STATUS[e.status] || e.status || "—") + "</span></div>" +
        '<div class="cell-sub">' + esc(t.title || "—") + "</div>" +
        '<div class="mc-meta"><span>' + (e.score === undefined || e.score === "" ? "بدون درجة" : "الدرجة " + esc(e.score)) + "</span></div>" +
        '<div class="approval-actions">' +
          (e.certificateUrl ? '<a class="btn small" href="' + esc(e.certificateUrl) + '" target="_blank" rel="noopener">الشهادة</a>' : "") +
          '<button class="btn small" data-act="enroll-status" data-id="' + esc(e.id) + '">تحديث الحضور والدرجة</button></div>' +
        "</div>";
    }).join("");
    return {
      title: "التدريب", crumb: "البرامج والترشيحات",
      html: '<div class="page-head"><div>' +
        '<p class="small muted">البرنامج + ترشيح الموظفين + حضورهم ودرجاتهم وشهاداتهم.</p></div>' +
        '<div class="file-actions"><button class="btn primary" data-act="training-edit">برنامج جديد</button></div></div>' +
        '<p class="approval-count">' + D.pl(trs.length, "برنامج") + " · " + D.pl(ens.length, "ترشيح") + "</p>" +
        '<div class="mobile-cards">' + (trCards || '<p class="small muted">مفيش برامج تدريبية. أضف برنامج من الزرار فوق.</p>') + "</div>" +
        '<div class="card desk-only"><h3>البرامج</h3>' + trTable + "</div>" +
        '<h3 style="margin:16px 0 8px">الترشيحات</h3>' +
        '<div class="mobile-cards">' + (enCards || '<p class="small muted">مفيش ترشيحات لسه.</p>') + "</div>" +
        '<div class="card desk-only" style="margin-top:14px"><h3>الترشيحات</h3>' + enTable + "</div>"
    };
  };
  A["training-edit"] = function (id) {
    var t = id ? trainings().filter(function (x) { return String(x.id) === String(id); })[0] : {};
    t = t || {};
    D.modal("<h2>" + (t.id ? "تعديل برنامج" : "برنامج تدريبي جديد") + "</h2>" +
      '<input type="hidden" id="trId" value="' + esc(t.id || "") + '">' +
      '<div class="field"><label for="trTitle">اسم البرنامج</label><input class="input" id="trTitle" value="' + esc(t.title || "") + '"></div>' +
      '<div class="grid two">' +
        '<div class="field"><label for="trProvider">الجهة</label><input class="input" id="trProvider" value="' + esc(t.provider || "") + '"></div>' +
        '<div class="field"><label for="trMode">النوع</label><select class="input" id="trMode">' +
          Object.keys(T_MODE).map(function (k) {
            return '<option value="' + k + '"' + ((t.mode || "in_person") === k ? " selected" : "") + ">" + T_MODE[k] + "</option>";
          }).join("") + "</select></div>" +
        '<div class="field"><label for="trStart">من</label><input class="input" id="trStart" type="date" value="' + esc(t.startDate || "") + '"></div>' +
        '<div class="field"><label for="trEnd">إلى</label><input class="input" id="trEnd" type="date" value="' + esc(t.endDate || "") + '"></div>' +
        '<div class="field"><label for="trHours">الساعات</label><input class="input" id="trHours" type="number" min="0" value="' + esc(t.hours === undefined ? "" : t.hours) + '"></div>' +
        '<div class="field"><label for="trCost">التكلفة</label><input class="input" id="trCost" type="number" min="0" value="' + esc(t.cost === undefined ? "" : t.cost) + '"></div>' +
      "</div>" +
      '<div class="field"><label for="trStatus">الحالة</label><select class="input" id="trStatus">' +
      Object.keys(T_STATUS).map(function (k) {
        return '<option value="' + k + '"' + ((t.status || "planned") === k ? " selected" : "") + ">" + T_STATUS[k] + "</option>";
      }).join("") + "</select></div>" +
      '<div class="error-box" id="v10Error" role="alert" hidden></div>' +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">إلغاء</button>' +
      '<button class="btn primary" data-act="training-save">حفظ</button></div>');
  };
  A["training-save"] = function () {
    var title = val("trTitle").trim();
    if (!title) { fail("v10Error", "اكتب اسم البرنامج."); return; }
    save("saveTraining", "training", {
      id: val("trId") || undefined, title: title, provider: val("trProvider").trim(), mode: val("trMode").trim(),
      startDate: val("trStart"), endDate: val("trEnd"), hours: val("trHours"), cost: val("trCost"), status: val("trStatus")
    }, function () { D.toast("اتحفظ البرنامج"); });
  };
  A["enroll-new"] = function (trainingId, act, ev) {
    var preEmp = empFromEvent(ev);
    D.modal("<h2>ترشيح موظف</h2>" +
      '<div class="field"><label for="enEmp">الموظف</label><select class="input" id="enEmp">' + empOptions(preEmp) + "</select></div>" +
      '<div class="field"><label for="enStatus">الحالة</label><select class="input" id="enStatus">' +
      Object.keys(E_STATUS).map(function (k) { return '<option value="' + k + '">' + E_STATUS[k] + "</option>"; }).join("") +
      "</select></div>" +
      '<div class="error-box" id="v10Error" role="alert" hidden></div>' +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">إلغاء</button>' +
      '<button class="btn primary" data-act="enroll-save" data-id="' + esc(trainingId) + '">رشّح</button></div>');
  };
  A["enroll-save"] = function (trainingId) {
    save("enrollTraining", "enrollment", {
      trainingId: trainingId, employeeId: val("enEmp"), status: val("enStatus")
    }, function () { D.toast("اترشّح الموظف"); });
  };
  A["enroll-status"] = function (id) {
    var e = enrollments().filter(function (x) { return String(x.id) === String(id); })[0];
    if (!e) return;
    D.modal("<h2>تحديث الترشيح</h2><p class=\"small muted\">" + esc(e.employeeName || "") + "</p>" +
      '<div class="field"><label for="esStatus">الحالة</label><select class="input" id="esStatus">' +
      Object.keys(E_STATUS).map(function (k) {
        return '<option value="' + k + '"' + (e.status === k ? " selected" : "") + ">" + E_STATUS[k] + "</option>";
      }).join("") + "</select></div>" +
      '<div class="field"><label for="esScore">الدرجة (0–100)</label><input class="input" id="esScore" type="number" min="0" max="100" value="' + esc(e.score === undefined ? "" : e.score) + '"></div>' +
      '<div class="field"><label for="esCert">رابط الشهادة</label><input class="input" id="esCert" dir="ltr" value="' + esc(e.certificateUrl || "") + '"></div>' +
      '<div class="error-box" id="v10Error" role="alert" hidden></div>' +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">إلغاء</button>' +
      '<button class="btn primary" data-act="enroll-status-ok" data-id="' + esc(id) + '">حفظ</button></div>');
  };
  A["enroll-status-ok"] = function (id) {
    D.api({ action: "setEnrollmentStatus", pin: S.pin, id: id, status: val("esStatus"), score: val("esScore"), certificateUrl: val("esCert") })
      .then(function () { D.closeModal(); return D.loadHr(); })
      .then(function () { D.toast("اتحدث الترشيح"); D.render(); })
      .catch(function (e) { fail("v10Error", e.message || "ماحصلش تحديث."); });
  };

  /* ---------------- العهد والأصول ---------------- */
  var C_STATUS = { handed: "مُسلّمة", returned: "مستردة", lost: "مفقودة" };
  function custody() { return arr("custody"); }
  VIEWS.assets = function () {
    var rows = custody();
    var open = rows.filter(function (c) { return String(c.status) === "handed"; });
    var value = open.reduce(function (a, c) { return a + (num(c.value) || 0); }, 0);
    var body = rows.length
      ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>العهدة</th><th>السيريال</th><th>القيمة</th><th>التسليم</th><th>الاسترداد</th><th>الحالة</th><th></th></tr></thead><tbody>' +
        rows.map(function (c) {
          return "<tr><td>" + esc(c.employeeName || "—") + "</td><td>" + esc(c.itemName || "—") + "</td>" +
            '<td dir="ltr">' + esc(c.serial || "—") + "</td>" +
            "<td>" + (num(c.value) ? D.money(num(c.value)) : "—") + "</td>" +
            "<td>" + esc(c.handedAt ? D.fmtDate(c.handedAt) : "—") + "</td><td>" + esc(c.returnedAt ? D.fmtDate(c.returnedAt) : "—") + "</td>" +
            '<td><span class="badge ' + (c.status === "returned" ? "ok" : "") + '">' + esc(C_STATUS[c.status] || c.status || "—") + "</span></td>" +
            '<td class="nowrap"><button class="btn small" data-act="custody-edit" data-id="' + esc(c.id) + '">تعديل</button>' +
            (String(c.status) === "handed" ? ' <button class="btn small" data-act="custody-return" data-id="' + esc(c.id) + '">استرداد</button>' : "") +
            ' <button class="btn small" data-act="form-for" data-id="custody|' + esc(c.id) + '|' + esc(c.employeeId) + '">نموذج</button>' +
            "</td></tr>";
        }).join("") + "</tbody></table></div>"
      : '<p class="small muted">مفيش عهد مسجّلة. سجّل عهدة من الزرار فوق.</p>';
    var cards = rows.map(function (c) {
      return '<div class="mobile-card"><div class="mc-top"><div class="mc-name truncate">' + esc(c.itemName || "—") + '</div><span class="spacer"></span>' +
        '<span class="badge ' + (c.status === "returned" ? "ok" : "") + '">' + esc(C_STATUS[c.status] || c.status || "—") + "</span></div>" +
        '<div class="cell-sub">' + esc(c.employeeName || "—") + (c.serial ? ' · <span dir="ltr">' + esc(c.serial) + "</span>" : "") + "</div>" +
        '<div class="mc-meta"><span>' + (num(c.value) ? D.money(num(c.value)) : "بدون قيمة") + "</span>" +
          "<span>" + (c.handedAt ? "تسليم " + esc(D.fmtDate(c.handedAt)) : "من غير تاريخ تسليم") + "</span>" +
          (c.returnedAt ? "<span>استرداد " + esc(D.fmtDate(c.returnedAt)) + "</span>" : "") + "</div>" +
        '<div class="approval-actions">' +
          '<button class="btn small" data-act="custody-edit" data-id="' + esc(c.id) + '">تعديل</button>' +
          (String(c.status) === "handed" ? '<button class="btn small primary" data-act="custody-return" data-id="' + esc(c.id) + '">استرداد</button>' : "") +
          '<button class="btn small" data-act="form-for" data-id="custody|' + esc(c.id) + '|' + esc(c.employeeId) + '">نموذج</button>' +
        "</div></div>";
    }).join("");
    return {
      title: "العهد والأصول", crumb: "تسليم واسترداد العهد",
      html: '<div class="page-head"><div>' +
        '<p class="small muted">العهد المُسلّمة دلوقتي قيمتها <b>' + D.money(value) + "</b> — دي اللي لسه في إيد الموظفين.</p></div>" +
        '<div class="file-actions"><button class="btn primary" data-act="custody-edit">تسليم عهدة</button></div></div>' +
        (rows.length ? '<p class="approval-count">' + D.pl(rows.length, "عهدة") +
          (open.length === rows.length
            ? (rows.length === 1 ? " · لسه مُسلّمة" : " · كلها لسه مُسلّمة")
            : (open.length ? " · منها " + D.pl(open.length, "عهدة") + " لسه مُسلّمة" : " · كلها مستردة")) + "</p>" : "") +
        (rows.length ? '<div class="mobile-cards">' + cards + "</div>" : "") +
        '<div class="card desk-only" style="margin-top:12px">' + body + "</div>"
    };
  };
  A["custody-edit"] = function (id, act, ev) {
    var c = id ? custody().filter(function (x) { return String(x.id) === String(id); })[0] : {};
    c = c || {};
    var empId = empFromEvent(ev);
    if (!c.id && empId) c.employeeId = empId;
    D.modal("<h2>" + (c.id ? "تعديل عهدة" : "تسليم عهدة") + "</h2>" +
      '<input type="hidden" id="cuId" value="' + esc(c.id || "") + '">' +
      '<div class="field"><label for="cuEmp">الموظف</label><select class="input" id="cuEmp">' + empOptions(c.employeeId) + "</select></div>" +
      '<div class="grid two">' +
        '<div class="field"><label for="cuType">النوع</label><select class="input" id="cuType">' +
          Object.keys(C_TYPE).map(function (k) {
            return '<option value="' + k + '"' + ((c.itemType || "other") === k ? " selected" : "") + ">" + C_TYPE[k] + "</option>";
          }).join("") + "</select></div>" +
        '<div class="field"><label for="cuName">اسم العهدة</label><input class="input" id="cuName" value="' + esc(c.itemName || "") + '"></div>' +
        '<div class="field"><label for="cuSerial">السيريال</label><input class="input" id="cuSerial" dir="ltr" value="' + esc(c.serial || "") + '"></div>' +
        '<div class="field"><label for="cuValue">القيمة</label><input class="input" id="cuValue" type="number" min="0" value="' + esc(c.value === undefined ? "" : c.value) + '"></div>' +
        '<div class="field"><label for="cuHanded">تاريخ التسليم</label><input class="input" id="cuHanded" type="date" value="' + esc(c.handedAt || today()) + '"></div>' +
        '<div class="field"><label for="cuDue">تاريخ الاستحقاق</label><input class="input" id="cuDue" type="date" value="' + esc(c.dueBack || "") + '"></div>' +
      "</div>" +
      '<div class="error-box" id="v10Error" role="alert" hidden></div>' +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">إلغاء</button>' +
      '<button class="btn primary" data-act="custody-save">حفظ</button></div>');
  };
  A["custody-save"] = function () {
    var name = val("cuName").trim();
    if (!name) { fail("v10Error", "اكتب اسم العهدة."); return; }
    save("saveCustody", "custody", {
      id: val("cuId") || undefined, employeeId: val("cuEmp"), itemType: val("cuType").trim(), itemName: name,
      serial: val("cuSerial").trim(), value: val("cuValue"), handedAt: val("cuHanded"), dueBack: val("cuDue")
    }, function () { D.toast("اتسجلت العهدة"); });
  };
  A["custody-return"] = function (id) {
    D.api({ action: "returnCustody", pin: S.pin, id: id })
      .then(function () { return D.loadHr(); })
      .then(function () { D.toast("اتستردت العهدة"); D.render(); })
      .catch(function (e) { D.toast(e.message || "ماحصلش استرداد", true); });
  };

  /* ---------------- التأهيل ---------------- */
  function tasks() { return arr("onboardingTasks"); }
  VIEWS.onboarding = function () {
    var rows = tasks();
    var open = rows.filter(function (t) { return !t.done; });
    var body = rows.length
      ? '<div class="table-wrap"><table class="data"><thead><tr><th>الموظف</th><th>المهمة</th><th>المسؤول</th><th>الاستحقاق</th><th>الحالة</th><th></th></tr></thead><tbody>' +
        rows.map(function (t) {
          return "<tr><td>" + esc(t.employeeName || "—") + "</td><td>" + esc(t.task || "—") + "</td>" +
            "<td>" + esc(t.owner || "—") + "</td><td>" + esc(t.dueDate || "—") + "</td>" +
            '<td><span class="badge ' + (t.done ? "ok" : "") + '">' + (t.done ? "خلصت" : "مفتوحة") + "</span></td>" +
            '<td class="nowrap">' + (t.done ? "" : '<button class="btn small" data-act="onboarding-done" data-id="' + esc(t.id) + '">تمّت</button> ') +
            '<button class="btn small" data-act="onboarding-edit" data-id="' + esc(t.id) + '">تعديل</button></td></tr>';
        }).join("") + "</tbody></table></div>"
      : '<p class="small muted">مفيش مهام تأهيل. ضيف مهمة من الزرار فوق.</p>';
    return {
      title: "استقبال الجدد", crumb: "التأهيل",
      html: '<div class="page-head"><div><h1>استقبال الجدد</h1>' +
        '<p class="small muted">مهام مفتوحة: <b>' + open.length + "</b> من " + rows.length + ".</p></div>" +
        '<div class="file-actions"><button class="btn primary" data-act="onboarding-edit">مهمة جديدة</button></div></div>' +
        '<div class="card">' + body + "</div>"
    };
  };
  A["onboarding-edit"] = function (id, act, ev) {
    var t = id ? tasks().filter(function (x) { return String(x.id) === String(id); })[0] : {};
    t = t || {};
    var empId = empFromEvent(ev);
    if (!t.id && empId) t.employeeId = empId;
    D.modal("<h2>" + (t.id ? "تعديل مهمة" : "مهمة تأهيل") + "</h2>" +
      '<input type="hidden" id="obId" value="' + esc(t.id || "") + '">' +
      '<div class="field"><label for="obEmp">الموظف</label><select class="input" id="obEmp">' + empOptions(t.employeeId) + "</select></div>" +
      '<div class="field"><label for="obTask">المهمة</label><input class="input" id="obTask" value="' + esc(t.task || "") + '"></div>' +
      '<div class="grid two">' +
        '<div class="field"><label for="obOwner">المسؤول</label><input class="input" id="obOwner" value="' + esc(t.owner || "HR") + '"></div>' +
        '<div class="field"><label for="obDue">الاستحقاق</label><input class="input" id="obDue" type="date" value="' + esc(t.dueDate || "") + '"></div>' +
      "</div>" +
      '<div class="error-box" id="v10Error" role="alert" hidden></div>' +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">إلغاء</button>' +
      '<button class="btn primary" data-act="onboarding-save">حفظ</button></div>');
  };
  A["onboarding-save"] = function () {
    var task = val("obTask").trim();
    if (!task) { fail("v10Error", "اكتب اسم المهمة."); return; }
    save("saveOnboardingTask", "task", {
      id: val("obId") || undefined, employeeId: val("obEmp"), task: task,
      owner: val("obOwner").trim(), dueDate: val("obDue")
    }, function () { D.toast("اتحفظت المهمة"); });
  };
  A["onboarding-done"] = function (id) {
    var t = tasks().filter(function (x) { return String(x.id) === String(id); })[0];
    if (!t) return;
    save("saveOnboardingTask", "task", {
      id: t.id, employeeId: t.employeeId, task: t.task, owner: t.owner, dueDate: t.dueDate, done: true
    }, function () { D.toast("المهمة خلصت"); });
  };
})();
