/* ============================================================
   مسار — معالج أول تشغيل
   الشيت الجديد بيبدأ فاضي، وكل شاشة فيه بتقرا إعدادات محدش بيوصلها
   (أرقام قانونية، هيكل، أنواع إجازات، شرائح تأخير، مواقع بصمة).
   المعالج ده هو الباب: كل خطوة بتكتب بإجراء موجود في الباك-إند،
   والمراجعة بتقول اللي لسه فاضي قبل ما يخلص، والخطوة بتتحفظ عشان
   اللي يقف في النص يرجع لنفس المكان.
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  if (!D) return;
  var S = D.S, esc = D.esc, num = D.num;
  var VIEWS = D.VIEWS, A = window.DashActions;

  var STEP_KEY = "masar.setup.step";

  var STEPS = [
    { id: "company", name: "هوية الشركة", hint: "الاسم والعنوان والأرقام القانونية — دي اللي بتطلع في كل خطاب وكشف راتب." },
    { id: "org", name: "الهيكل التنظيمي", hint: "الإدارات اللي الموظفين هيتوزعوا عليها." },
    { id: "leave", name: "الإجازات", hint: "أنواع الإجازات ومجموعة كل موظف." },
    { id: "payroll", name: "الرواتب والتأخير", hint: "شرائح التأخير والعملة اللي المسير بيتحسب بيها." },
    { id: "punch", name: "مواقع البصمة", hint: "الأماكن اللي الموظف يقدر يسجّل حضوره منها." },
    { id: "review", name: "المراجعة", hint: "اللي لسه فاضي، وخطوة الرجوع لكل واحد." }
  ];

  function st() {
    if (!S.setup) S.setup = { step: readStep(), done: false, saved: "", error: "" };
    return S.setup;
  }
  function readStep() {
    try {
      var v = window.localStorage.getItem(STEP_KEY);
      var n = v === null ? 0 : Number(v);
      return isFinite(n) && n >= 0 && n < STEPS.length ? n : 0;
    } catch (e) { return 0; }
  }
  function writeStep(i) {
    try { window.localStorage.setItem(STEP_KEY, String(i)); } catch (e) {}
  }
  function go(i) {
    var s = st();
    s.step = Math.max(0, Math.min(STEPS.length - 1, i));
    s.saved = "";
    s.error = "";
    writeStep(s.step);
    D.render();
  }
  function settings() { return (S.hr && S.hr.settings) || []; }
  function setting(key) {
    var row = settings().filter(function (x) { return String(x.key) === String(key); })[0];
    return row ? String(row.value === undefined || row.value === null ? "" : row.value) : "";
  }
  function arr(k) {
    var v = (S.hr || {})[k];
    return Object.prototype.toString.call(v) === "[object Array]" ? v : [];
  }
  /* شرائح التأخير مش جزء من hrData — بنقراها من إجراء lateBrackets
     (نفس القارئ اللي شاشة الرواتب بتستخدمه) */
  function lateBr() {
    return window.MasarLateBrackets ? window.MasarLateBrackets() : [];
  }
  /* مواقع البصمة مش جزء من hrData — ليها إجراء خاص (punchLocations) */
  function punchLocs() {
    if (!S.punchLocs) S.punchLocs = { list: null, busy: false };
    var st2 = S.punchLocs;
    if (!st2.list && !st2.busy) {
      st2.busy = true;
      api({ action: "punchLocations" }).then(function (r) {
        st2.list = (r && r.locations) || [];
        st2.busy = false;
        D.render();
      }).catch(function () { st2.list = []; st2.busy = false; D.render(); });
    }
    return st2.list || [];
  }
  function punchList() { return S.punchLocs && S.punchLocs.list ? S.punchLocs.list : []; }

  var COMPANY_FIELDS = [
    ["company.name", "اسم الشركة القانوني", "text", true],
    ["company.nameEn", "الاسم بالإنجليزي", "text", false],
    ["company.address", "العنوان", "text", true],
    ["company.phone", "التليفون", "tel", false],
    ["company.commercialRegister", "السجل التجاري", "text", true],
    ["company.taxId", "الرقم الضريبي", "text", true],
    ["company.insuranceNo", "الرقم التأميني للمنشأة", "text", true],
    ["company.logoUrl", "رابط اللوجو", "url", false]
  ];

  function api(body) { return D.api(Object.assign({ pin: S.pin }, body)); }

  /* قائمة ظاهرة في كل المقاسات: mobile-cards مخفية على الديسكتوب،
     فقائمة الإدارات كانت بتختفي على الشاشة الكبيرة. */
  function listBox(rows) {
    if (!rows.length) return "";
    return '<div class="card" style="margin-top:12px">' + rows.map(function (r) {
      return '<div class="result-line" style="border-bottom:1px solid var(--line);padding:8px 0">' +
        '<span>' + r.text + "</span>" +
        '<span class="spacer"></span>' + (r.badge || "") + "</div>";
    }).join("") + "</div>";
  }

  /* ---------- الخطوات ---------- */
  function stepCompany() {
    var fields = COMPANY_FIELDS.map(function (f) {
      var val = setting(f[0]);
      return '<div class="field"><label for="su_' + f[0].replace(/\./g, "_") + '">' + esc(f[1]) +
        (f[3] ? " *" : "") + "</label>" +
        '<input class="input" id="su_' + f[0].replace(/\./g, "_") + '" type="' + f[2] + '"' +
        (f[2] === "url" ? ' dir="ltr"' : "") +
        ' value="' + esc(val) + '"></div>';
    }).join("");
    return '<div class="card"><div class="card-head"><h3>هوية الشركة</h3><span class="hint">بتتطبع في كل خطاب وكشف راتب</span></div>' +
      '<div class="grid two">' + fields + "</div>" +
      '<p class="small muted" style="margin-top:10px">اللي تسيبه فاضي هيطلع في الورق «غير مسجل» — مش هنطبع رقم من عندنا.</p>' +
      '<div class="file-actions" style="margin-top:12px"><button class="btn primary" data-act="setup-company-save">حفظ ومتابعة</button></div>' +
      "</div>";
  }

  function stepOrg() {
    var deps = arr("departments");
    var rows = deps.map(function (d) {
      return { text: "<b>" + esc(d.name || "") + '</b> <span class="muted">' + esc(d.code || "من غير كود") + "</span>",
        badge: '<span class="badge ok">محفوظة</span>' };
    });
    return '<div class="card"><div class="card-head"><h3>الإدارات</h3><span class="hint">' + D.pl(deps.length, "إدارة") + "</span></div>" +
      '<div class="grid two">' +
        '<div class="field"><label for="suDepName">اسم الإدارة *</label><input class="input" id="suDepName" placeholder="مثال: المالية"></div>' +
        '<div class="field"><label for="suDepCode">الكود</label><input class="input" id="suDepCode" dir="ltr" placeholder="FIN"></div>' +
      "</div>" +
      '<div class="file-actions" style="margin-top:12px"><button class="btn" data-act="setup-dep-save">أضف إدارة</button>' +
        '<button class="btn primary" data-act="setup-go" data-id="' + (st().step + 1) + '">متابعة</button></div>' +
      "</div>" +
      listBox(rows);
  }

  function stepLeave() {
    var types = arr("leaveTypes");
    var groups = arr("leaveGroups");
    var typeCards = types.map(function (t) {
      return '<span class="chip">' + esc(t.name || t.code || "") + "</span>";
    }).join(" ");
    var groupRows = groups.map(function (g) {
      return { text: "<b>" + esc(g.name || "") + '</b> <span class="muted">' + esc(g.code || "") + "</span>",
        badge: '<span class="badge ok">محفوظة</span>' };
    });
    var typeOpts = types.map(function (t) {
      return '<option value="' + esc(t.code) + '">' + esc(t.name || t.code) + "</option>";
    }).join("");
    return '<div class="card"><div class="card-head"><h3>أنواع الإجازات</h3><span class="hint">' + D.pl(types.length, "نوع") + "</span></div>" +
      (types.length ? '<div class="chip-row">' + typeCards + "</div>"
        : '<p class="small muted">مفيش أنواع إجازات لسه — الأنواع الافتراضية بتتحمّل من الإعدادات، ولو الشيت جديد ابدأ بإضافة نوع من تحت.</p>') +
      '<div class="grid two" style="margin-top:12px">' +
        '<div class="field"><label for="suTypeName">اسم النوع</label><input class="input" id="suTypeName" placeholder="مثال: إجازة زواج"></div>' +
        '<div class="field"><label for="suTypeCode">الكود</label><input class="input" id="suTypeCode" dir="ltr" placeholder="marriage"></div>' +
        '<div class="field"><label for="suTypeDays">أيام في السنة</label><input class="input" id="suTypeDays" type="number" min="0" value="0"></div>' +
        '<div class="field"><label for="suTypePaid">مدفوعة؟</label><select class="input" id="suTypePaid"><option value="true">مدفوعة</option><option value="false">بدون راتب</option></select></div>' +
      "</div>" +
      '<div class="file-actions" style="margin-top:12px"><button class="btn" data-act="setup-type-save">أضف نوع</button></div>' +
      "</div>" +
      '<div class="card" style="margin-top:12px"><div class="card-head"><h3>مجموعة إجازات</h3><span class="hint">' + D.pl(groups.length, "مجموعة") + "</span></div>" +
      (types.length
        ? '<div class="grid two">' +
            '<div class="field"><label for="suGrpName">اسم المجموعة</label><input class="input" id="suGrpName" placeholder="مثال: مجموعة المكتب"></div>' +
            '<div class="field"><label for="suGrpCode">الكود</label><input class="input" id="suGrpCode" dir="ltr" placeholder="office"></div>' +
            '<div class="field"><label for="suGrpTypes">الأنواع</label><select class="input" id="suGrpTypes" multiple size="4">' + typeOpts + "</select></div>" +
          "</div>" +
          '<div class="file-actions" style="margin-top:12px"><button class="btn" data-act="setup-group-save">أضف مجموعة</button>' +
            '<button class="btn primary" data-act="setup-go" data-id="' + (st().step + 1) + '">متابعة</button></div>'
        : '<p class="small muted">أضف نوع إجازة الأول، بعدها تقدر تعمل مجموعة.</p>') +
      "</div>" +
      listBox(groupRows);
  }

  function stepPayroll() {
    var brackets = lateBr();
    var currency = setting("payroll.currency") || "EGP";
    var rows = brackets.map(function (b) {
      return { text: "<b>" + esc(b.fromMinute || 0) + " – " + esc(b.toMinute || "∞") + " دقيقة</b> " +
        '<span class="muted">' + esc(b.formula || "من غير معادلة") + "</span>",
        badge: '<span class="badge ok">محفوظة</span>' };
    });
    return '<div class="card"><div class="card-head"><h3>الرواتب وشرائح التأخير</h3><span class="hint">' + D.pl(brackets.length, "شريحة") + "</span></div>" +
      '<div class="grid two">' +
        '<div class="field"><label for="suCur">عملة المسير</label><input class="input" id="suCur" dir="ltr" value="' + esc(currency) + '"></div>' +
        '<div class="field"><label for="suFrom">الشريحة من (دقيقة)</label><input class="input" id="suFrom" type="number" min="1" value="1"></div>' +
        '<div class="field"><label for="suTo">لحد (دقيقة)</label><input class="input" id="suTo" type="number" min="1" value="15"></div>' +
        '<div class="field"><label for="suFormula">المعادلة</label><input class="input" id="suFormula" dir="ltr" placeholder="minutes*0.5"></div>' +
      "</div>" +
      '<div class="file-actions" style="margin-top:12px">' +
        '<button class="btn" data-act="setup-currency-save">حفظ العملة</button>' +
        '<button class="btn" data-act="setup-bracket-save">أضف شريحة</button>' +
        '<button class="btn primary" data-act="setup-go" data-id="' + (st().step + 1) + '">متابعة</button></div>' +
      "</div>" +
      listBox(rows);
  }

  function stepPunch() {
    var locs = punchLocs();
    var rows = locs.map(function (l) {
      return { text: "<b>" + esc(l.name || "") + '</b> <span class="muted" dir="ltr">' + esc(l.lat) + ", " + esc(l.lng) + " · " + esc(l.radiusMeters || "") + "m</span>",
        badge: '<span class="badge ok">محفوظ</span>' };
    });
    return '<div class="card"><div class="card-head"><h3>مواقع البصمة</h3><span class="hint">' + D.pl(locs.length, "موقع") + "</span></div>" +
      '<div class="grid two">' +
        '<div class="field"><label for="suLocName">اسم الموقع</label><input class="input" id="suLocName" placeholder="المصنع — برج العرب"></div>' +
        '<div class="field"><label for="suLocRadius">نصف القطر (متر)</label><input class="input" id="suLocRadius" type="number" min="50" value="150"></div>' +
        '<div class="field"><label for="suLocLat">خط العرض</label><input class="input" id="suLocLat" dir="ltr" placeholder="30.9"></div>' +
        '<div class="field"><label for="suLocLng">خط الطول</label><input class="input" id="suLocLng" dir="ltr" placeholder="29.5"></div>' +
      "</div>" +
      '<div class="file-actions" style="margin-top:12px"><button class="btn" data-act="setup-loc-save">أضف موقع</button>' +
        '<button class="btn primary" data-act="setup-go" data-id="' + (st().step + 1) + '">متابعة</button></div>' +
      "</div>" +
      listBox(rows);
  }

  function reviewItems() {
    var out = [];
    COMPANY_FIELDS.forEach(function (f) {
      if (!String(setting(f[0]) || "").trim()) out.push({ step: 0, text: f[1] + " مش متسجل" });
    });
    if (!arr("departments").length) out.push({ step: 1, text: "مفيش إدارات — الموظف مش هيتوزّع على حاجة" });
    if (!arr("leaveTypes").length) out.push({ step: 2, text: "مفيش أنواع إجازات" });
    if (!arr("leaveGroups").length) out.push({ step: 2, text: "مفيش مجموعة إجازات" });
    if (!lateBr().length) out.push({ step: 3, text: "مفيش شرائح تأخير — الخصم هيفضل صفر" });
    if (S.punchLocs && S.punchLocs.list && !S.punchLocs.list.length) out.push({ step: 4, text: "مفيش مواقع بصمة — الحضور من الموبايل مش هيشتغل" });
    else if (!S.punchLocs || !S.punchLocs.list) punchLocs();
    if (!arr("employees").length) out.push({ step: -1, text: "مفيش موظفين — أضف أول موظف من شاشة الموظفين بعد ما تخلص" });
    return out;
  }

  function stepReview() {
    var items = reviewItems();
    var list = items.map(function (it) {
      return '<div class="setup-review-row">' +
        '<span class="badge warn">ناقص</span>' +
        '<span class="setup-review-text">' + esc(it.text) + "</span>" +
        (it.step >= 0 ? '<button class="btn small" data-act="setup-go" data-id="' + it.step + '">افتح الخطوة</button>' : "") +
        "</div>";
    }).join("");
    return '<div class="card"><div class="card-head"><h3>المراجعة قبل الإنهاء</h3><span class="hint">' +
      (items.length
        ? (items.length === 1 ? "عنصر واحد ناقص" : items.length === 2 ? "عنصران ناقصان"
          : items.length + " عناصر ناقصة")
        : "كل حاجة متسجلة") + "</span></div>" +
      (items.length
        ? '<p class="small muted">اللي تحت ده لسه فاضي، وكل واحد بيوديك على الخطوة اللي تملّيه. تقدر تنهي المعالج وتكمّل بعدين — الشغل اللي حفظته مش بيضيع.</p>' +
          '<div style="margin-top:10px">' + list + "</div>"
        : '<p class="small muted">كل خطوات التشغيل متسجلة. ابدأ من شاشة الموظفين.</p>') +
      '<div class="file-actions" style="margin-top:12px">' +
        '<button class="btn" data-act="setup-go" data-id="0">رجوع للبداية</button>' +
        '<button class="btn primary" data-act="setup-finish">إنهاء المعالج</button></div>' +
      "</div>";
  }

  VIEWS.setup = function () {
    var s = st();
    var step = STEPS[s.step] || STEPS[0];
    var stepper = '<div class="setup-steps">' + STEPS.map(function (x, i) {
      return '<button class="chip' + (i === s.step ? " ok" : "") + '" data-act="setup-go" data-id="' + i + '" type="button">' +
        (i + 1) + ". " + esc(x.name) + "</button>";
    }).join("") + "</div>";
    var body = [stepCompany, stepOrg, stepLeave, stepPayroll, stepPunch, stepReview][s.step] || stepReview;
    return {
      title: "أول تشغيل", crumb: "الخطوة " + (s.step + 1) + " من " + STEPS.length,
      html: '<div class="page-head"><div>' +
        '<p class="small muted">' + esc(step.hint) + "</p></div>" +
        '<div class="file-actions">' + (s.done ? '<span class="badge ok">المعالج اتخلص</span>' : "") + "</div></div>" +
        stepper +
        (s.error ? '<div class="error-box" role="alert">' + esc(s.error) + "</div>" : "") +
        (s.saved ? '<p class="small muted" style="margin:0 0 10px">' + esc(s.saved) + "</p>" : "") +
        body()
    };
  };

  /* ---------- الإجراءات ---------- */
  function fieldVal(id) { var el = document.getElementById(id); return el ? el.value : ""; }
  function afterSave(msg) {
    var s = st();
    s.saved = msg;
    s.error = "";
    S.punchLocs = null;
    return D.loadHr().then(function () { return punchLocs(); }).then(function () { D.render(); });
  }
  function failed(e) {
    var s = st();
    s.error = (e && e.message) || "ماحصلش حفظ";
    D.render();
  }

  A["setup-go"] = function (id) { go(Number(id)); };

  A["setup-company-save"] = function () {
    var s = st();
    s.error = "";
    var pairs = COMPANY_FIELDS.map(function (f) {
      return [f[0], String(fieldVal("su_" + f[0].replace(/\./g, "_")) || "").trim()];
    });
    if (!pairs[0][1]) { s.error = "اسم الشركة مطلوب — هو اللي بيطلع في كل ورقة."; D.render(); return; }
    var chain = Promise.resolve();
    pairs.forEach(function (p) {
      chain = chain.then(function () { return api({ action: "saveSetting", key: p[0], value: p[1] }); });
    });
    chain.then(function () {
      st().saved = "اتحفظت هوية الشركة.";
      go(st().step + 1);
    }).catch(failed);
  };

  A["setup-dep-save"] = function () {
    var name = String(fieldVal("suDepName") || "").trim();
    var code = String(fieldVal("suDepCode") || "").trim();
    if (!name) { failed({ message: "اكتب اسم الإدارة." }); return; }
    api({ action: "saveDepartment", department: { name: name, code: code } })
      .then(function () { return afterSave("اتضافت إدارة " + name + "."); })
      .catch(failed);
  };

  A["setup-type-save"] = function () {
    var name = String(fieldVal("suTypeName") || "").trim();
    var code = String(fieldVal("suTypeCode") || "").trim();
    if (!name || !code) { failed({ message: "اكتب اسم النوع والكود." }); return; }
    api({ action: "saveLeaveType", type: {
      name: name, code: code, daysPerYear: num(fieldVal("suTypeDays")) || 0,
      paid: fieldVal("suTypePaid") === "true", active: true
    } }).then(function () { return afterSave("اتضاف نوع " + name + "."); }).catch(failed);
  };

  A["setup-group-save"] = function () {
    var name = String(fieldVal("suGrpName") || "").trim();
    var code = String(fieldVal("suGrpCode") || "").trim();
    var sel = document.getElementById("suGrpTypes");
    var codes = sel ? [].filter.call(sel.options, function (o) { return o.selected; }).map(function (o) { return o.value; }) : [];
    if (!name || !code) { failed({ message: "اكتب اسم المجموعة والكود." }); return; }
    if (!codes.length) { failed({ message: "اختار نوع واحد على الأقل للمجموعة." }); return; }
    api({ action: "saveLeaveGroup", group: { name: name, code: code, types: codes, active: true } })
      .then(function () { return afterSave("اتضافت مجموعة " + name + "."); }).catch(failed);
  };

  A["setup-currency-save"] = function () {
    api({ action: "saveSetting", key: "payroll.currency", value: String(fieldVal("suCur") || "EGP").trim() })
      .then(function () { return afterSave("اتحفظت العملة."); }).catch(failed);
  };

  A["setup-bracket-save"] = function () {
    var from = num(fieldVal("suFrom"));
    var to = num(fieldVal("suTo"));
    if (!from) { failed({ message: "«من دقيقة» لازم 1 على الأقل." }); return; }
    api({ action: "saveLateBracket", bracket: { fromMinute: from, toMinute: to, formula: String(fieldVal("suFormula") || "").trim() } })
      .then(function () { return afterSave("اتضافت شريحة تأخير."); }).catch(failed);
  };

  A["setup-loc-save"] = function () {
    var name = String(fieldVal("suLocName") || "").trim();
    var lat = Number(fieldVal("suLocLat")), lng = Number(fieldVal("suLocLng"));
    if (!name) { failed({ message: "اكتب اسم الموقع." }); return; }
    if (!isFinite(lat) || !isFinite(lng) || (!lat && !lng)) { failed({ message: "الإحداثيات مطلوبة (خط العرض وخط الطول)." }); return; }
    api({ action: "savePunchLocation", location: { name: name, lat: lat, lng: lng, radiusMeters: num(fieldVal("suLocRadius")) || 150 } })
      .then(function () { return afterSave("اتضاف موقع " + name + "."); }).catch(failed);
  };

  A["setup-finish"] = function () {
    /* النجمة على الحقل معناها إجباري: الأرقام القانونية بتمنع الإنهاء لحد ما تتسجل */
    var missing = COMPANY_FIELDS.filter(function (f) {
      return f[3] && !String(setting(f[0]) || "").trim();
    }).map(function (f) { return f[1]; });
    if (missing.length) {
      st().error = "مش هينفع ننهي المعالج قبل ما تسجّل: " + missing.join(" · ");
      D.render();
      return;
    }
    api({ action: "saveSetting", key: "setup.done", value: "true" })
      .then(function () {
        st().done = true;
        writeStep(STEPS.length - 1);
        return D.loadHr().then(function () {
          st().saved = "المعالج اتقفل. أي خانة سبتها فاضية هتفضل «غير مسجل» في الورق لحد ما تملّيها.";
          D.render();
        });
      })
      .catch(failed);
  };

  /* ---------- إدارة مواقع البصمة بعد المعالج ----------
     المعالج هو الباب الأول، لكن الـHR محتاج يضيف/يعدّل موقع بعد كده.
     الإجراءين موجودين (savePunchLocation / deletePunchLocation) — شاشة بس. */
  VIEWS.punch_locations = function () {
    var locs = punchLocs();
    var rows = locs.map(function (l) {
      return '<div class="result-line" style="border-bottom:1px solid var(--line);padding:8px 0;flex-wrap:wrap;gap:8px">' +
        "<b>" + esc(l.name || "") + "</b>" +
        '<span class="muted" dir="ltr">' + esc(l.lat) + ", " + esc(l.lng) + " · " + esc(l.radiusMeters || "") + "م</span>" +
        '<span class="spacer"></span>' +
        '<button class="btn small" data-act="pl-edit" data-id="' + esc(l.id) + '">تعديل</button>' +
        '<button class="btn small danger" data-act="pl-del" data-id="' + esc(l.id) + '">حذف</button>' +
        "</div>";
    }).join("");
    return {
      title: "مواقع البصمة", crumb: D.pl(locs.length, "موقع"),
      html: '<div class="page-head"><div>' +
        '<p class="small muted">الأماكن اللي الموظف يقدر يسجّل حضوره منها من الموبايل. أي موقع بره النطاق بيرفض البصمة.</p></div>' +
        '<div class="file-actions"><button class="btn primary" data-act="pl-edit">موقع جديد</button></div></div>' +
        (locs.length ? '<div class="card">' + rows + "</div>"
          : (window.MasarSetupHint ? window.MasarSetupHint("مفيش مواقع بصمة لسه", 4) : '<div class="empty"><strong>مفيش مواقع</strong></div>'))
    };
  };

  A["pl-edit"] = function (id) {
    var l = punchList().filter(function (x) { return String(x.id) === String(id); })[0] || {};
    D.modal("<h2>" + (l.id ? "تعديل موقع" : "موقع بصمة جديد") + "</h2>" +
      '<input type="hidden" id="plId" value="' + esc(l.id || "") + '">' +
      '<div class="field"><label for="plName">اسم الموقع *</label><input class="input" id="plName" value="' + esc(l.name || "") + '"></div>' +
      '<div class="grid two">' +
        '<div class="field"><label for="plLat">خط العرض *</label><input class="input" id="plLat" dir="ltr" value="' + esc(l.lat === undefined ? "" : l.lat) + '"></div>' +
        '<div class="field"><label for="plLng">خط الطول *</label><input class="input" id="plLng" dir="ltr" value="' + esc(l.lng === undefined ? "" : l.lng) + '"></div>' +
        '<div class="field"><label for="plRadius">نصف القطر (متر)</label><input class="input" id="plRadius" type="number" min="50" value="' + esc(l.radiusMeters || 150) + '"></div>' +
      "</div>" +
      '<div class="error-box" id="plError" role="alert" hidden></div>' +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">إلغاء</button>' +
      '<button class="btn primary" data-act="pl-save">حفظ</button></div>');
  };

  A["pl-save"] = function () {
    var el = document.getElementById("plError");
    function bad(m) { if (el) { el.hidden = false; el.textContent = m; } }
    var name = String(fieldVal("plName") || "").trim();
    var lat = Number(fieldVal("plLat")), lng = Number(fieldVal("plLng"));
    if (!name) { bad("اكتب اسم الموقع."); return; }
    if (!isFinite(lat) || !isFinite(lng) || (!lat && !lng)) { bad("الإحداثيات مطلوبة."); return; }
    var payload = { name: name, lat: lat, lng: lng, radiusMeters: num(fieldVal("plRadius")) || 150 };
    var id = fieldVal("plId");
    if (id) payload.id = id;
    api({ action: "savePunchLocation", location: payload })
      .then(function () { D.closeModal(); return afterSave(id ? "اتعدّل الموقع." : "اتضاف الموقع."); })
      .catch(function (e) { bad((e && e.message) || "ماحصلش حفظ."); });
  };

  A["pl-del"] = function (id) {
    var l = punchList().filter(function (x) { return String(x.id) === String(id); })[0];
    if (!l) return;
    D.modal("<h2>حذف موقع</h2><p>هيتشال موقع <b>" + esc(l.name || "") + "</b> — البصمة من المكان ده مش هتتقبل بعده.</p>" +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">رجوع</button>' +
      '<button class="btn danger" data-act="pl-del-ok" data-id="' + esc(id) + '">احذف</button></div>');
  };
  A["pl-del-ok"] = function (id) {
    api({ action: "deletePunchLocation", id: id })
      .then(function () { D.closeModal(); return afterSave("اتحذف الموقع."); })
      .catch(function (e) { D.toast((e && e.message) || "ماحصلش حذف", true); });
  };

  /* أي شاشة فاضية تقدر تنادي الخطوة اللي بتملّيها — الباب واحد مش رسالة عامة */
  A["setup-goto"] = function (id) {
    var s2 = st();
    s2.step = Math.max(0, Math.min(STEPS.length - 1, Number(id) || 0));
    s2.saved = "";
    writeStep(s2.step);
    if (D.setView) D.setView("setup");
  };
  window.MasarSetupHint = function (text, step) {
    return '<div class="empty" style="text-align:start"><strong>' + text + "</strong>" +
      '<div class="file-actions" style="margin-top:10px;justify-content:flex-start">' +
      '<button class="btn small primary" data-act="setup-goto" data-id="' + Number(step) + '">افتح خطوة المعالج</button>' +
      "</div></div>";
  };

  if (D.addNav) D.addNav("settings", [["setup", "أول تشغيل"]]);
  if (D.addNav) D.addNav("att", [["punch_locations", "مواقع البصمة"]]);
})();
