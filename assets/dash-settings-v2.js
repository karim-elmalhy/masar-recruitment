/* ============================================================
   مسار — الإعدادات على شكل أقسام (v2):
   المنشأة والهوية، المظهر والثيمات، تخصيص لوحة التحكم،
   حقول ملف الموظف، الدرجات، الخدمة الذاتية، صلاحيات المدير،
   تطبيق الموبايل، نهاية الخدمة.
   كل حاجة بتتحفظ في الباك-إند (saveSettings) وبتقول نتيجتها.
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  if (!D) return;
  var S = D.S, esc = D.esc, VIEWS = D.VIEWS, A = window.DashActions;

  function settings() { return (S.hr && S.hr.settings) || []; }
  function setting(k) {
    var r = settings().filter(function (x) { return String(x.key) === k; })[0];
    return r && r.value !== undefined && r.value !== null ? String(r.value) : "";
  }
  function jsonSetting(k, dflt) {
    try { var v = JSON.parse(setting(k) || "null"); return v === null ? dflt : v; } catch (e) { return dflt; }
  }
  function saveRows(rows, msg) {
    return D.api({ action: "saveSettings", pin: S.pin, settings: rows }).then(function () {
      return D.loadHr();
    }).then(function () {
      D.toast(msg || "اتحفظت الإعدادات");
      D.render();
    }).catch(function (e) { D.toast((e && e.message) || "تعذّر الحفظ", true); });
  }
  function userId() { return (S.user && (S.user.id || S.user.email)) || "owner"; }

  /* ---------- الثيمات والخطوط ---------- */
  var THEMES = [
    { id: "violet", name: "فيولت→تركواز (الافتراضي)", c: ["#6d4df2", "#2dd4bf", "#151827"] },
    { id: "olive", name: "زيتوني", c: ["#4d7c0f", "#a3e635", "#14171c"] },
    { id: "navy", name: "كحلي", c: ["#1d4ed8", "#7dd3fc", "#14171c"] },
    { id: "teal", name: "أخضر مزرق", c: ["#0f766e", "#5eead4", "#14171c"] },
    { id: "burgundy", name: "عنابي", c: ["#9f1239", "#fda4af", "#14171c"] },
    { id: "amber", name: "عنبري", c: ["#b45309", "#fde047", "#14171c"] },
    { id: "graphite", name: "جرافيت", c: ["#334155", "#a3e635", "#14171c"] }
  ];
  /* الخط ثابت: IBM Plex Sans Arabic بس (قرار المستخدم) */
  function applyTheme() {
    var root = document.documentElement;
    var th = setting("ui.theme") || "violet";
    if (th && th !== "violet") root.setAttribute("data-theme", th); else root.removeAttribute("data-theme");
    try { localStorage.setItem("masar.ui.theme", th || "violet"); } catch (e) {}
    root.removeAttribute("data-font");
    applyMode();
  }
  /* الوضع تفضيل عرض على الجهاز ده الأول، وبعدين إعداد الشركة لو مفيش تفضيل محلي */
  function localMode() { try { return localStorage.getItem("masar.ui.mode") || ""; } catch (e) { return ""; } }
  function currentMode() {
    var lm = localMode();
    if (lm === "dark" || lm === "light") return lm;
    return setting("ui.mode") === "dark" ? "dark" : "light";
  }
  function applyMode() {
    var m = currentMode();
    if (m === "dark") document.documentElement.setAttribute("data-mode", "dark"); else document.documentElement.removeAttribute("data-mode");
    try { localStorage.setItem("masar.ui.mode", m); } catch (e) {}
  }
  function setMode(m) {
    m = m === "dark" ? "dark" : "light";
    /* التطبيق فوري على الجهاز، والحفظ على السيرفر بعدين.
       قبل كده كان التطبيق مستني نجاح الحفظ — فأي فشل (صلاحية، نسخة قديمة، نت)
       كان الزرار يبان إنه مش شغال والشاشة تفضل زي ما هي. */
    try { localStorage.setItem("masar.ui.mode", m); } catch (e) {}
    applyMode(); D.render();
    D.toast(m === "dark" ? "الوضع الليلي اتفعّل" : "الوضع النهاري اتفعّل");
    return D.api({ action: "saveSettings", pin: S.pin, settings: [{ key: "ui.mode", value: m }] })
      .then(function () { return D.loadHr(); })
      .catch(function () { /* التفضيل المحلي كفاية — مفيش داعي نزعج المستخدم */ });
  }
  window.MasarTheme = { apply: applyTheme, themes: THEMES, mode: currentMode, setMode: setMode };
  applyMode();
  applyTheme();
  var origLoadHr = D.loadHr;
  if (origLoadHr) {
    D.loadHr = function () { return origLoadHr.apply(this, arguments).then(function (r) { applyTheme(); return r; }); };
  }
  var origRender = D.render;
  D.render = function () { applyTheme(); return origRender.apply(this, arguments); };
  document.addEventListener("click", function (ev) {
    if (!ev.target || !ev.target.closest) return;
    if (ev.target.closest("#modeBtn")) { setMode(currentMode() === "dark" ? "light" : "dark"); return; }
    if (ev.target.closest("#modeDay")) { if (currentMode() !== "light") setMode("light"); return; }
    if (ev.target.closest("#modeNight")) { if (currentMode() !== "dark") setMode("dark"); return; }
  });

  /* ---------- الحقول القابلة للتخصيص في ملف الموظف ---------- */
  var EMP_FIELDS = [
    ["name", "الاسم الكامل"], ["phone", "الموبايل"], ["email", "البريد الإلكتروني"],
    ["nationalId", "الرقم القومي"], ["birthDate", "تاريخ الميلاد"], ["address", "العنوان"],
    ["hireDate", "تاريخ التعيين"], ["jobTitle", "المسمى الوظيفي"], ["departmentId", "الإدارة"],
    ["grade", "الدرجة"], ["salary", "الراتب الأساسي"], ["bankAccount", "الحساب البنكي"],
    ["insuranceNo", "الرقم التأميني"], ["emergencyPhone", "هاتف الطوارئ"]
  ];
  function empFieldCfg() {
    var cfg = jsonSetting("hr.empFields", null);
    var map = {};
    EMP_FIELDS.forEach(function (f) { map[f[0]] = "shown"; });
    if (cfg && typeof cfg === "object") Object.keys(cfg).forEach(function (k) { if (map[k] !== undefined) map[k] = cfg[k]; });
    return map;
  }

  /* ---------- الدرجات ---------- */
  function gradesList() {
    var g = jsonSetting("grades.list", null);
    if (g && g.length) return g;
    return [
      { id: "G1", name: "الدرجة الأولى", min: 0, max: 5000 },
      { id: "G2", name: "الدرجة الثانية", min: 5001, max: 10000 },
      { id: "G3", name: "الدرجة الثالثة", min: 10001, max: 20000 }
    ];
  }
  function setGrades(list) { return saveRows([{ key: "grades.list", value: JSON.stringify(list) }], "اتحفظت الدرجات"); }

  /* ---------- تخصيص لوحة التحكم ---------- */
  function dashCfg() {
    var c = jsonSetting("ui.dash." + userId(), null);
    return (c && typeof c === "object") ? c : { order: [], hidden: [] };
  }
  function dashCardsList() {
    var seen = {}, out = [];
    var el = document.querySelector(".dash-grid");
    if (el) {
      Array.prototype.forEach.call(el.querySelectorAll(".dash-card"), function (b) {
        var id = b.getAttribute("data-id");
        if (!id || seen[id]) return;
        seen[id] = 1;
        var t = b.querySelector(".dash-title");
        out.push({ id: id, title: t ? t.textContent : id });
      });
    }
    if (!out.length) {
      [["employees", "الموظفون"], ["attendance", "الحضور النهاردة"], ["leave_requests", "الإجازات"], ["payroll", "الرواتب"],
       ["payroll_journal", "القيد المحاسبي"], ["payroll_insurance", "ملف التأمينات"], ["tasks", "المهام"], ["skill_matrix", "المهارات"],
       ["screen_log", "سجل الشاشات"], ["devices", "أجهزة البصمة"], ["approvals", "الموافقات"], ["report_builder", "التقارير"],
       ["jobs", "التوظيف"], ["training", "التدريب"], ["requests", "الطلبات والشكاوى"]].forEach(function (x) { out.push({ id: x[0], title: x[1] }); });
    }
    return out;
  }
  function applyDash() {
    var cfg = dashCfg(), grid = document.querySelector(".dash-grid");
    if (!grid) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".dash-card"));
    var order = cfg.order || [], hidden = cfg.hidden || [];
    var rank = {};
    order.forEach(function (id, i) { rank[id] = i; });
    cards.forEach(function (c) {
      var id = c.getAttribute("data-id");
      if (hidden.indexOf(id) >= 0) { c.style.display = "none"; return; }
      c.style.display = "";
      c.style.order = rank[id] !== undefined ? String(rank[id]) : String(1000 + cards.indexOf(c));
    });
  }

  /* ======================= الأقسام ======================= */
  var SECTIONS = [
    { name: "المنشأة والهوية", items: [
      ["st_company", "بيانات المنشأة ونهاية الخدمة", "الاسم، العنوان، السجلات، ومكافأة نهاية الخدمة"],
      ["st_brand", "المظهر والهوية", "اللوجو، لون الواجهة، الخط"],
      ["org_structure", "الهيكل التنظيمي", "الإدارات والمناصب"]
    ] },
    { name: "الواجهة وتخصيص الشاشات", items: [
      ["st_dash", "تخصيص لوحة التحكم", "اختار الكروت اللي تظهر وترتيبها"],
      ["st_emp_fields", "حقول ملف الموظف", "إظهار أو إخفاء أو إلزام الحقول"],
      ["st_grades", "الدرجات", "سلّم الدرجات الوظيفية"]
    ] },
    { name: "الخدمة الذاتية والمدير", items: [
      ["st_self_service", "تعديل البيانات من الخدمة الذاتية", "الحقول اللي الموظف يقدر يطلب تعديلها"],
      ["st_manager_perms", "صلاحيات المدير على فريقه", "اللي المدير المباشر يشوفه ويعتمده"]
    ] },
    { name: "الحضور والإجازات", items: [
      ["shifts", "الورديات", "المواعيد وسماح التأخير"],
      ["punch_locations", "مواقع البصمة", "نقاط البصمة من الموبايل"],
      ["leave_policy", "سياسة الإجازات", "الأنواع والاستحقاق"],
      ["holidays", "العطلات الرسمية", "تقويم العطلات"]
    ] },
    { name: "الرواتب والمالية", items: [
      ["payroll", "الرواتب والأرقام القانونية", "البنود والنسب"],
      ["accounts", "شجرة الحسابات والترحيل", "القيد المحاسبي"],
      ["currencies", "العملات والأبعاد", "العملات وأبعاد التحليل"]
    ] },
    { name: "الأمان والصلاحيات", items: [
      ["users", "المستخدمون", "ربط الحساب بملف الموظف"],
      ["permissions", "الصلاحيات", "الأدوار والشاشات"],
      ["audit", "سجل التغييرات", "مين غيّر إيه"],
      ["screen_log", "سجل الشاشات", "من فتح أي شاشة"],
      ["st_testdata", "البيانات التجريبية", "إضافة وحذف سجلات تجريبية"]
    ] },
    { name: "الخطابات والتطبيق", items: [
      ["letters", "الخطابات", "القوالب والترقيم"],
      ["forms", "النماذج والطباعة", "نماذج جاهزة"],
      ["expiry", "تنبيهات الانتهاء", "العقود والمستندات"],
      ["devices", "أجهزة البصمة", "الربط وسجل السحب"],
      ["st_mobile", "تطبيق الموبايل", "قنوات الإشعارات والمسموح إرساله"]
    ] }
  ];

  window.MasarSettingsSectionOf = function (view) {
    if (view === "settings" || view === "setup") return [];
    for (var i = 0; i < SECTIONS.length; i++) {
      for (var k = 0; k < SECTIONS[i].items.length; k++) if (SECTIONS[i].items[k][0] === view) return SECTIONS[i].items;
    }
    if (view === "letters_official") {
      for (var j = 0; j < SECTIONS.length; j++) if (SECTIONS[j].name === "الخطابات والتطبيق") return SECTIONS[j].items;
    }
    return null;
  };

  VIEWS.settings = function () {
    var html = '<div class="card" style="margin-bottom:14px"><div class="card-head"><h2>الإعدادات</h2><span class="spacer"></span>' +
      '<button class="btn small" type="button" data-act="go" data-id="setup">أول تشغيل</button></div>' +
      '<p class="small muted">كل قسم صفحة لوحده، والتغيير بيتحفظ في الباك-إند وبيقول نتيجته.</p></div>';
    SECTIONS.forEach(function (sec) {
      html += '<div class="card" style="margin-bottom:14px"><div class="card-head"><h2>' + esc(sec.name) + "</h2></div>" +
        '<div class="set-grid">' + sec.items.map(function (it) {
          return '<button class="set-card" type="button" data-act="go" data-id="' + it[0] + '"><b>' + esc(it[1]) + "</b><span>" + esc(it[2]) + "</span></button>";
        }).join("") + "</div></div>";
    });
    return { title: "الإعدادات", crumb: SECTIONS.length + " أقسام", html: html };
  };

  /* ---------- بيانات المنشأة ونهاية الخدمة ---------- */
  var COMPANY_FIELDS = [
    ["company.name", "الاسم القانوني", "text"], ["company.nameEn", "الاسم بالإنجليزي", "text"],
    ["company.brandName", "الاسم المختصر (البراند)", "text"], ["company.address", "العنوان", "text"],
    ["company.phone", "التليفون", "text"], ["company.commercialRegister", "السجل التجاري", "text"],
    ["company.taxId", "الرقم الضريبي", "text"], ["company.insuranceNo", "الرقم التأميني للمنشأة", "text"],
    ["company.legalLine", "سطر إضافي في المستندات", "text"]
  ];
  VIEWS.st_company = function () {
    var html = '<div class="card"><div class="card-head"><h2>بيانات المنشأة</h2></div>' +
      '<div class="form-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">' +
      COMPANY_FIELDS.map(function (f) {
        return '<div class="field"><label for="cf_' + f[0].replace(/\./g, "_") + '">' + esc(f[1]) + "</label>" +
          '<input class="input" id="cf_' + f[0].replace(/\./g, "_") + '" data-set="' + f[0] + '" value="' + esc(setting(f[0])) + '"></div>';
      }).join("") + "</div></div>";
    /* نهاية الخدمة: قانون العمل المصري — الأرقام من إعدادات الرواتب (settlement.*) مش من حقول هنا */
    var srows = settings();
    function srow(k) { var r = srows.filter(function (x) { return String(x.key) === k; })[0]; return r || null; }
    var g1 = srow("settlement.gratuity.first5Months"), g2 = srow("settlement.gratuity.after5Months"), g3 = srow("settlement.gratuity.minYears");
    function gv(r, d) { return r && r.value !== undefined && r.value !== "" ? String(r.value) : d; }
    html += '<div class="card"><div class="card-head"><h2>نهاية الخدمة — قانون العمل المصري 14/2025</h2><span class="spacer"></span><span class="badge warn">أرقام المواد تحتاج تأكيد</span></div>' +
      '<p class="small muted">الحساب على أساس قانون العمل المصري (نصف شهر عن كل سنة من الخمس سنين الأولى، وشهر عن كل سنة بعدها)، والأرقام بتتظبط من إعدادات الرواتب. مش حساب سعودي.</p>' +
      '<table class="data"><tbody>' +
      '<tr><td>أول 5 سنين</td><td class="money">' + esc(gv(g1, "0.5")) + ' شهر / سنة</td></tr>' +
      '<tr><td>بعد 5 سنين</td><td class="money">' + esc(gv(g2, "1")) + ' شهر / سنة</td></tr>' +
      '<tr><td>أقل مدة خدمة للاستحقاق</td><td class="money">' + esc(gv(g3, "1")) + ' سنة</td></tr>' +
      '</tbody></table>' +
      '<p class="small muted" style="margin-top:8px">' + esc((g1 && g1.note) || "قانون العمل المصري 14/2025 — رقم المادة يحتاج تأكيد من المراجعة القانونية.") + '</p>' +
      '<div class="page-actions" style="margin-top:10px"><button class="btn small" type="button" data-act="go" data-id="payroll">إعدادات الرواتب</button>' +
      '<button class="btn small" type="button" data-act="go" data-id="compliance">درع الامتثال</button></div></div>';
    html += '<div class="page-actions" style="margin-top:12px"><button class="btn primary" type="button" data-act="st-save-company">حفظ بيانات المنشأة</button></div>';
    return { title: "بيانات المنشأة ونهاية الخدمة", crumb: "الإعدادات › المنشأة والهوية", html: html };
  };
  A["st-save-company"] = function () {
    var rows = [];
    Array.prototype.forEach.call(document.querySelectorAll("[data-set]"), function (el) {
      rows.push({ key: el.getAttribute("data-set"), value: String(el.value || "").trim() });
    });
    if (!setting("company.name") && !rows.some(function (r) { return r.key === "company.name" && r.value; })) { D.toast("الاسم القانوني مطلوب", true); return; }
    saveRows(rows, "اتحفظت بيانات المنشأة");
  };

  /* ---------- المظهر والهوية ---------- */
  VIEWS.st_brand = function () {
    var curTheme = setting("ui.theme") || "violet";
    var curMode = currentMode();
    var logo = setting("company.logoUrl");
    var html = '<div class="card"><div class="card-head"><h2>المظهر والهوية</h2><span class="spacer"></span>' +
      '<span class="badge">المعاينة فورية قبل الحفظ</span></div>' +
      '<h3 style="margin-bottom:8px">لون الواجهة</h3><div class="swatches" id="themeSwatches">' +
      THEMES.map(function (t) {
        return '<button class="swatch" type="button" data-act="st-pick-theme" data-id="' + t.id + '" aria-pressed="' + (t.id === curTheme ? "true" : "false") + '">' +
          '<span class="bar"><i style="background:' + t.c[0] + '"></i><i style="background:' + t.c[1] + '"></i><i style="background:' + t.c[2] + '"></i></span>' +
          '<span class="nm">' + esc(t.name) + "</span></button>";
      }).join("") + "</div>" +
      '<p class="small muted" style="margin-top:6px">الخط ثابت على IBM Plex Sans Arabic. الثيم بيتغير للنظام كله (المسؤول بس اللي بيغيّره).</p>' +
      '<h3 style="margin:16px 0 8px">وضع العرض</h3>' +
      '<div class="swatches">' +
      '<button class="swatch" type="button" data-act="st-pick-mode" data-id="light" aria-pressed="' + (curMode === "light" ? "true" : "false") + '"><span class="nm">نهاري</span></button>' +
      '<button class="swatch" type="button" data-act="st-pick-mode" data-id="dark" aria-pressed="' + (curMode === "dark" ? "true" : "false") + '"><span class="nm">ليلي</span></button></div>' +
      '<h3 style="margin:16px 0 8px">لوجو الشركة</h3>' +
      '<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end">' +
      '<div class="field" style="flex:1 1 260px"><label for="stLogoFile">ارفع صورة (PNG أو JPG أقل من 2 ميجا)</label><input class="input" type="file" id="stLogoFile" accept="image/*"></div>' +
      '<div class="field" style="flex:1 1 260px"><label for="stLogoUrl">أو رابط اللوجو</label><input class="input" id="stLogoUrl" value="' + esc(logo) + '" placeholder="https://…"></div>' +
      '</div><p class="small muted" style="margin-top:6px">اللوجو بيظهر في الطباعة والتقارير والخطابات وقسائم الرواتب.</p>' +
      '<div class="preview-box" id="stPreview" style="margin-top:16px"><div class="pv-head">' +
      (logo ? '<img class="pv-logo" src="' + esc(logo) + '" alt="لوجو الشركة">' : '<span class="side-mark" style="width:34px;height:34px;display:grid;place-items:center;font-size:14px">م</span>') +
      '<b>' + esc(setting("company.brandName") || setting("company.name") || "اسم الشركة") + "</b></div>" +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><span class="badge ok">حاضر</span><span class="badge warn">محتاج قرار</span><span class="badge bad">متأخر</span>' +
      '<button class="btn small primary" type="button">إجراء أساسي</button></div>' +
      '<p class="small muted" style="margin-top:8px">ده شكل الألوان والخط الحاليين على الكروت والأزرار والشارات.</p></div>' +
      '<div class="page-actions" style="margin-top:16px">' +
      '<button class="btn primary" type="button" data-act="st-save-brand">حفظ المظهر والهوية</button>' +
      '<button class="btn" type="button" data-act="st-reset-brand">رجوع للافتراضي</button></div></div>';
    return { title: "المظهر والهوية", crumb: "الإعدادات › المنشأة والهوية", html: html };
  };
  A["st-pick-mode"] = function (id) {
    var m = id === "dark" ? "dark" : "light";
    if (m === "dark") document.documentElement.setAttribute("data-mode", "dark"); else document.documentElement.removeAttribute("data-mode");
    Array.prototype.forEach.call(document.querySelectorAll('[data-act="st-pick-mode"]'), function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-id") === m ? "true" : "false");
    });
    S._brandPick = S._brandPick || {};
    S._brandPick.mode = m;
    D.toast("معاينة: " + (m === "dark" ? "الوضع الليلي" : "الوضع النهاري") + " — اضغط حفظ عشان تثبت");
  };
  A["st-pick-theme"] = function (id) {
    document.documentElement.setAttribute("data-theme", id === "violet" ? "" : id);
    if (id === "violet") document.documentElement.removeAttribute("data-theme");
    Array.prototype.forEach.call(document.querySelectorAll("#themeSwatches .swatch"), function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-id") === id ? "true" : "false");
    });
    S._brandPick = S._brandPick || {};
    S._brandPick.theme = id;
    D.toast("معاينة: " + ((THEMES.filter(function (t) { return t.id === id; })[0] || {}).name || id) + " — اضغط حفظ عشان تثبت");
  };
  A["st-save-brand"] = function () {
    var th = (S._brandPick && S._brandPick.theme) || setting("ui.theme") || "violet";
    var md = (S._brandPick && S._brandPick.mode) || currentMode();
    var urlEl = document.getElementById("stLogoUrl");
    var url = urlEl ? String(urlEl.value || "").trim() : setting("company.logoUrl");
    var rows = [{ key: "ui.theme", value: th }, { key: "ui.mode", value: md }, { key: "company.logoUrl", value: url }];
    S._brandPick = null;
    saveRows(rows, "اتحفظ المظهر والهوية — اتطبّق على كل الشاشات");
  };
  A["st-reset-brand"] = function () {
    S._brandPick = null;
    saveRows([{ key: "ui.theme", value: "violet" }, { key: "ui.mode", value: "light" }], "رجع للهوية الافتراضية");
  };
  A["st-upload-logo"] = function () {
    var input = document.getElementById("stLogoFile");
    var file = input && input.files && input.files[0];
    if (!file) { D.toast("اختار صورة الأول", true); return; }
    if (file.size > 2 * 1024 * 1024) { D.toast("اللوجو أكبر من 2 ميجا", true); return; }
    var reader = new FileReader();
    reader.onload = function () {
      D.api({ action: "uploadLogo", pin: S.pin, dataUrl: String(reader.result || "") }).then(function () {
        return D.loadHr();
      }).then(function () {
        D.toast("اترفع اللوجو — هيظهر في الطباعة والتقارير والقسائم");
        D.render();
      }).catch(function (e) { D.toast((e && e.message) || "تعذّر رفع اللوجو", true); });
    };
    reader.readAsDataURL(file);
  };

  /* ---------- تخصيص لوحة التحكم ---------- */
  VIEWS.st_dash = function () {
    var cfg = dashCfg(), list = dashCardsList();
    var order = (cfg.order || []).filter(function (id) { return list.some(function (c) { return c.id === id; }); });
    list.forEach(function (c) { if (order.indexOf(c.id) < 0) order.push(c.id); });
    var byId = {}; list.forEach(function (c) { byId[c.id] = c; });
    var hidden = cfg.hidden || [];
    var html = '<div class="card"><div class="card-head"><h2>تخصيص لوحة التحكم</h2><span class="spacer"></span>' +
      '<span class="badge">محفوظ لمستخدمك: ' + esc(userId()) + "</span></div>" +
      '<p class="small muted">شيل علامة الكارت عشان يختفي، وحرّكه فوق أو تحت. الترتيب والإخفاء بيتحفظوا ليك لوحدك.</p>' +
      '<div class="order-list" id="dashOrder">' + order.map(function (id, i) {
        var c = byId[id] || { id: id, title: id };
        return '<div class="order-row" data-card="' + esc(id) + '">' +
          '<input type="checkbox" id="dc_' + esc(id) + '" data-dash-vis="' + esc(id) + '"' + (hidden.indexOf(id) < 0 ? " checked" : "") + ">" +
          '<label class="nm" for="dc_' + esc(id) + '">' + esc(c.title) + "</label>" +
          '<button class="btn small mv" type="button" data-act="st-dash-mv" data-id="' + esc(id) + '" data-dir="-1" aria-label="تحريك لفوق" ' + (i === 0 ? "disabled" : "") + ">▲</button>" +
          '<button class="btn small mv" type="button" data-act="st-dash-mv" data-id="' + esc(id) + '" data-dir="1" aria-label="تحريك لتحت" ' + (i === order.length - 1 ? "disabled" : "") + ">▼</button>" +
          "</div>";
      }).join("") + "</div>" +
      '<div class="page-actions" style="margin-top:14px"><button class="btn primary" type="button" data-act="st-save-dash">حفظ التخصيص</button>' +
      '<button class="btn" type="button" data-act="st-reset-dash">رجوع للافتراضي</button></div></div>';
    return { title: "تخصيص لوحة التحكم", crumb: "الإعدادات › الواجهة وتخصيص الشاشات", html: html };
  };
  function dashOrderNow() {
    return Array.prototype.map.call(document.querySelectorAll("#dashOrder .order-row"), function (r) { return r.getAttribute("data-card"); });
  }
  A["st-dash-mv"] = function (id, el) {
    var dir = Number(el.getAttribute("data-dir"));
    var row = el.closest(".order-row");
    var box = document.getElementById("dashOrder");
    if (!row || !box) return;
    if (dir < 0 && row.previousElementSibling) box.insertBefore(row, row.previousElementSibling);
    else if (dir > 0 && row.nextElementSibling) box.insertBefore(row.nextElementSibling, row);
    D.render();
  };
  A["st-save-dash"] = function () {
    var order = dashOrderNow();
    var hidden = [];
    Array.prototype.forEach.call(document.querySelectorAll("[data-dash-vis]"), function (cb) {
      if (!cb.checked) hidden.push(cb.getAttribute("data-dash-vis"));
    });
    if (hidden.length === order.length) { D.toast("لازم تسيب كارت واحد ظاهر على الأقل", true); return; }
    saveRows([{ key: "ui.dash." + userId(), value: JSON.stringify({ order: order, hidden: hidden }) }], "اتحفظ تخصيص لوحة التحكم");
  };
  A["st-reset-dash"] = function () {
    saveRows([{ key: "ui.dash." + userId(), value: JSON.stringify({ order: [], hidden: [] }) }], "رجع ترتيب لوحة التحكم للافتراضي");
  };

  /* ---------- حقول ملف الموظف ---------- */
  VIEWS.st_emp_fields = function () {
    var cfg = empFieldCfg();
    var html = '<div class="card"><div class="card-head"><h2>حقول ملف الموظف</h2></div>' +
      '<p class="small muted">لكل حقل: يظهر، يظهر وإلزامي، أو مخفي. الاختيار بيتحفظ ويتطبق على فورم إضافة وتعديل الموظف.</p>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>الحقل</th><th>الظهور</th></tr></thead><tbody>' +
      EMP_FIELDS.map(function (f) {
        var v = cfg[f[0]] || "shown";
        return '<tr><td class="cell-name">' + esc(f[1]) + "</td><td>" +
          '<select class="select" data-empfield="' + f[0] + '" aria-label="' + esc(f[1]) + '">' +
          [["shown", "ظاهر"], ["required", "ظاهر وإلزامي"], ["hidden", "مخفي"]].map(function (o) {
            return '<option value="' + o[0] + '"' + (v === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
          }).join("") + "</select></td></tr>";
      }).join("") + "</tbody></table></div>" +
      '<div class="page-actions" style="margin-top:14px"><button class="btn primary" type="button" data-act="st-save-empfields">حفظ الحقول</button></div></div>';
    return { title: "حقول ملف الموظف", crumb: "الإعدادات › الواجهة وتخصيص الشاشات", html: html };
  };
  A["st-save-empfields"] = function () {
    var cfg = {};
    Array.prototype.forEach.call(document.querySelectorAll("[data-empfield]"), function (el) {
      cfg[el.getAttribute("data-empfield")] = el.value;
    });
    if (cfg.name === "hidden") { D.toast("اسم الموظف لازم يفضل ظاهر", true); return; }
    saveRows([{ key: "hr.empFields", value: JSON.stringify(cfg) }], "اتحفظت حقول ملف الموظف");
  };

  /* ---------- الدرجات ---------- */
  VIEWS.st_testdata = function () {
    var hr = S.hr || {};
    var tables = ["employees", "departments", "shifts", "attendance", "leaves", "requests", "loans", "payroll", "jobs", "candidates"];
    var counts = tables.map(function (k) {
      var n = (hr[k] || []).filter(function (r) { return String(r.testData) === "true" || r.testData === true; }).length;
      return { k: k, n: n };
    });
    var total = counts.reduce(function (a, c) { return a + c.n; }, 0);
    var list = counts.filter(function (c) { return c.n > 0; }).map(function (c) { return esc(c.k) + ": " + c.n; }).join(" · ");
    return {
      title: "البيانات التجريبية", crumb: "الإعدادات · الأمان والصلاحيات",
      html: '<div class="card"><div class="card-head"><h2>البيانات التجريبية</h2></div>' +
        '<p>عدد السجلات التجريبية الحالية: <b>' + total + '</b>' + (list ? " (" + list + ")" : "") + "</p>" +
        '<p class="small muted">الإضافة بتعلّم كل سجل بـ testData=true. الحذف بيمسح السجلات المعلّمة بس ومش بيلمس أي سجل حقيقي، والحذف نهائي.</p>' +
        '<div class="file-actions" style="justify-content:flex-start;gap:8px">' +
        '<button class="btn primary" type="button" data-act="testdata-add">إضافة بيانات تجريبية</button>' +
        '<button class="btn danger" type="button" data-act="testdata-purge"' + (total ? "" : " disabled") + '>حذف البيانات التجريبية</button>' +
        "</div></div>"
    };
  };
  A["testdata-add"] = function () {
    D.api({ action: "seedTestData", pin: S.pin }).then(function (r) {
      D.toast("اتضاف " + (r.total || 0) + " سجل تجريبي");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّرت الإضافة", true); });
  };
  A["testdata-purge"] = function () {
    var hr = S.hr || {};
    var total = 0;
    ["employees", "departments", "shifts", "attendance", "leaves", "requests", "loans", "payroll", "jobs", "candidates"].forEach(function (k) {
      total += (hr[k] || []).filter(function (r) { return String(r.testData) === "true" || r.testData === true; }).length;
    });
    if (!window.confirm("حذف " + total + " سجل تجريبي؟ الحذف نهائي ومش بيرجع.")) return;
    D.api({ action: "purgeTestData", pin: S.pin }).then(function (r) {
      D.toast("اتمسح " + (r.total || 0) + " سجل تجريبي");
      return D.loadHr().then(function () { D.render(); });
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  VIEWS.st_grades = function () {
    var list = gradesList();
    var html = '<div class="card"><div class="card-head"><h2>الدرجات الوظيفية</h2><span class="spacer"></span>' +
      '<button class="btn small primary" type="button" data-act="st-grade-new">درجة جديدة</button></div>' +
      '<p class="small muted">سلّم الدرجات: اسم الدرجة ونطاق الراتب. بيتحفظ في إعدادات النظام.</p>' +
      (list.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>الكود</th><th>الدرجة</th><th>من</th><th>إلى</th><th></th></tr></thead><tbody>' +
        list.map(function (g, i) {
          return '<tr><td class="money">' + esc(g.id) + '</td><td class="cell-name">' + esc(g.name) + '</td><td class="money">' + esc(g.min) + '</td><td class="money">' + esc(g.max) +
            '</td><td class="nowrap"><button class="btn small" type="button" data-act="st-grade-edit" data-id="' + i + '">تعديل</button> ' +
            '<button class="btn small danger" type="button" data-act="st-grade-del" data-id="' + i + '">حذف</button></td></tr>';
        }).join("") + "</tbody></table></div>" : '<div class="empty"><strong>مفيش درجات</strong>اضغط «درجة جديدة».</div>') + "</div>";
    return { title: "الدرجات", crumb: "الإعدادات › الواجهة وتخصيص الشاشات", html: html };
  };
  function gradeModal(i) {
    var list = gradesList();
    var g = i !== undefined && i !== null && i >= 0 ? list[i] : { id: "G" + (list.length + 1), name: "", min: 0, max: 0 };
    D.modal('<h2>' + (i >= 0 ? "تعديل درجة" : "درجة جديدة") + "</h2>" +
      '<div class="field"><label>الكود</label><input class="input" id="gr_id" value="' + esc(g.id) + '"></div>' +
      '<div class="field"><label>اسم الدرجة</label><input class="input" id="gr_name" value="' + esc(g.name) + '"></div>' +
      '<div style="display:flex;gap:10px"><div class="field" style="flex:1"><label>من (راتب)</label><input class="input" type="number" id="gr_min" value="' + esc(g.min) + '"></div>' +
      '<div class="field" style="flex:1"><label>إلى (راتب)</label><input class="input" type="number" id="gr_max" value="' + esc(g.max) + '"></div></div>' +
      '<div class="modal-foot"><button class="btn primary" type="button" data-act="st-grade-save" data-id="' + (i >= 0 ? i : -1) + '">حفظ</button>' +
      '<button class="btn" type="button" data-act="close-modal">إلغاء</button></div>');
  }
  A["st-grade-new"] = function () { gradeModal(-1); };
  A["st-grade-edit"] = function (id) { gradeModal(Number(id)); };
  A["st-grade-save"] = function (id) {
    var i = Number(id);
    var list = gradesList();
    var g = { id: String((document.getElementById("gr_id") || {}).value || "").trim(), name: String((document.getElementById("gr_name") || {}).value || "").trim(),
      min: Number((document.getElementById("gr_min") || {}).value || 0), max: Number((document.getElementById("gr_max") || {}).value || 0) };
    if (!g.name || !g.id) { D.toast("الكود والاسم مطلوبين", true); return; }
    if (g.max && g.min > g.max) { D.toast("الحد الأدنى أكبر من الأعلى", true); return; }
    if (i >= 0) list[i] = g; else list.push(g);
    D.closeModal();
    setGrades(list);
  };
  A["st-grade-del"] = function (id) {
    var list = gradesList(); list.splice(Number(id), 1); setGrades(list);
  };

  /* ---------- الخدمة الذاتية: تعديل البيانات ---------- */
  var SS_FIELDS = [["phone", "الموبايل"], ["email", "البريد الإلكتروني"], ["address", "العنوان"], ["bankAccount", "الحساب البنكي"], ["emergencyPhone", "هاتف الطوارئ"], ["maritalStatus", "الحالة الاجتماعية"], ["nationalId", "الرقم القومي"]];
  VIEWS.st_self_service = function () {
    var cfg = jsonSetting("hr.ssFields", {});
    var html = '<div class="card"><div class="card-head"><h2>تعديل البيانات من الخدمة الذاتية</h2></div>' +
      '<p class="small muted">اختار الحقول اللي الموظف يقدر يطلب تعديلها، وهل محتاجة اعتماد من المدير ولا لأ.</p>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>الحقل</th><th>يسمح بالتعديل</th><th>يحتاج اعتماد</th></tr></thead><tbody>' +
      SS_FIELDS.map(function (f) {
        var c = cfg[f[0]] || {};
        return '<tr><td class="cell-name">' + esc(f[1]) + "</td>" +
          '<td><input type="checkbox" data-ss-allow="' + f[0] + '"' + (c.allow ? " checked" : "") + ' aria-label="يسمح: ' + esc(f[1]) + '"></td>' +
          '<td><input type="checkbox" data-ss-approve="' + f[0] + '"' + (c.allow && c.approve ? " checked" : "") + ' aria-label="يحتاج اعتماد: ' + esc(f[1]) + '"></td></tr>';
      }).join("") + "</tbody></table></div>" +
      '<div class="page-actions" style="margin-top:14px"><button class="btn primary" type="button" data-act="st-save-ss">حفظ</button></div></div>';
    return { title: "تعديل البيانات من الخدمة الذاتية", crumb: "الإعدادات › الخدمة الذاتية والمدير", html: html };
  };
  A["st-save-ss"] = function () {
    var cfg = {};
    SS_FIELDS.forEach(function (f) {
      var a = document.querySelector('[data-ss-allow="' + f[0] + '"]');
      var ap = document.querySelector('[data-ss-approve="' + f[0] + '"]');
      cfg[f[0]] = { allow: !!(a && a.checked), approve: !!(ap && ap.checked) };
    });
    saveRows([{ key: "hr.ssFields", value: JSON.stringify(cfg) }], "اتحفظت حقول الخدمة الذاتية");
  };

  /* ---------- صلاحيات المدير على فريقه ---------- */
  var MGR_PERMS = [
    ["viewSalary", "يشوف رواتب فريقه"], ["approveLeaves", "يعتمد الإجازات"], ["approveAttendance", "يعتمد الأذونات والمأموريات"],
    ["viewDocuments", "يشوف مستندات فريقه"], ["approveRequests", "يرد على الطلبات والشكاوى"], ["viewEvaluations", "يشوف تقييمات فريقه"],
    ["approveOvertime", "يعتمد الوقت الإضافي"], ["viewDisciplinary", "يشوف الجزاءات"]
  ];
  VIEWS.st_manager_perms = function () {
    var cfg = jsonSetting("hr.managerPerms", { approveLeaves: true, approveAttendance: true });
    var html = '<div class="card"><div class="card-head"><h2>صلاحيات المدير المباشر على فريقه</h2></div>' +
      '<p class="small muted">اللي المدير المباشر يشوفه ويعتمده لفريقه فقط، مش لكل الموظفين.</p>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>الصلاحية</th><th>مفعّلة</th></tr></thead><tbody>' +
      MGR_PERMS.map(function (p) {
        return '<tr><td class="cell-name">' + esc(p[1]) + '</td><td><input type="checkbox" data-mgr="' + p[0] + '"' + (cfg[p[0]] ? " checked" : "") + ' aria-label="' + esc(p[1]) + '"></td></tr>';
      }).join("") + "</tbody></table></div>" +
      '<div class="page-actions" style="margin-top:14px"><button class="btn primary" type="button" data-act="st-save-mgr">حفظ</button></div></div>';
    return { title: "صلاحيات المدير على فريقه", crumb: "الإعدادات › الخدمة الذاتية والمدير", html: html };
  };
  A["st-save-mgr"] = function () {
    var cfg = {};
    MGR_PERMS.forEach(function (p) { var el = document.querySelector('[data-mgr="' + p[0] + '"]'); cfg[p[0]] = !!(el && el.checked); });
    saveRows([{ key: "hr.managerPerms", value: JSON.stringify(cfg) }], "اتحفظت صلاحيات المدير");
  };

  /* ---------- تطبيق الموبايل ---------- */
  var MOBILE_CHANNELS = [["push", "إشعارات التطبيق (Push)"], ["inapp", "داخل التطبيق"], ["email", "بريد إلكتروني"], ["whatsapp", "واتساب"]];
  var MOBILE_EVENTS = [["leave", "طلب إجازة أو قرارها"], ["attendance", "تأخير وغياب"], ["payroll", "صرف الراتب"], ["requests", "الطلبات والشكاوى"], ["alerts", "تنبيهات الانتهاء والمهام"]];
  VIEWS.st_mobile = function () {
    var ch = jsonSetting("hr.mobileChannels", { push: true, inapp: true });
    var ev = jsonSetting("hr.mobileEvents", { leave: true, attendance: true, payroll: true });
    var html = '<div class="card"><div class="card-head"><h2>تطبيق الموبايل</h2></div>' +
      '<h3 style="margin-bottom:8px">قنوات الإشعارات</h3>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>القناة</th><th>مفعّلة</th></tr></thead><tbody>' +
      MOBILE_CHANNELS.map(function (c) {
        return '<tr><td class="cell-name">' + esc(c[1]) + '</td><td><input type="checkbox" data-mob-ch="' + c[0] + '"' + (ch[c[0]] ? " checked" : "") + ' aria-label="' + esc(c[1]) + '"></td></tr>';
      }).join("") + "</tbody></table></div>" +
      '<h3 style="margin:16px 0 8px">إيه اللي مسموح يتبعت</h3>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>النوع</th><th>مسموح</th></tr></thead><tbody>' +
      MOBILE_EVENTS.map(function (c) {
        return '<tr><td class="cell-name">' + esc(c[1]) + '</td><td><input type="checkbox" data-mob-ev="' + c[0] + '"' + (ev[c[0]] ? " checked" : "") + ' aria-label="' + esc(c[1]) + '"></td></tr>';
      }).join("") + "</tbody></table></div>" +
      '<div class="page-actions" style="margin-top:14px"><button class="btn primary" type="button" data-act="st-save-mobile">حفظ</button></div></div>';
    return { title: "تطبيق الموبايل", crumb: "الإعدادات › الخطابات والتطبيق", html: html };
  };
  A["st-save-mobile"] = function () {
    var ch = {}, ev = {};
    MOBILE_CHANNELS.forEach(function (c) { var el = document.querySelector('[data-mob-ch="' + c[0] + '"]'); ch[c[0]] = !!(el && el.checked); });
    MOBILE_EVENTS.forEach(function (c) { var el = document.querySelector('[data-mob-ev="' + c[0] + '"]'); ev[c[0]] = !!(el && el.checked); });
    saveRows([{ key: "hr.mobileChannels", value: JSON.stringify(ch) }, { key: "hr.mobileEvents", value: JSON.stringify(ev) }], "اتحفظت إعدادات تطبيق الموبايل");
  };

  /* ---------- تطبيق تخصيص لوحة التحكم على النظرة العامة ---------- */
  var origOv = VIEWS.hr_overview;
  if (origOv) {
    VIEWS.hr_overview = function () {
      var out = origOv();
      var after = out.after;
      out.after = function () { if (after) after(); applyDash(); };
      return out;
    };
  }

  /* رفع اللوجو من صفحة المظهر */
  document.addEventListener("change", function (ev) {
    if (ev.target && ev.target.id === "stLogoFile") A["st-upload-logo"]();
  });

  /* ======================= استيراد الموظفين: CSV / Excel / Drive ======================= */
  function fillCsv(text) {
    if (A["import-employees"]) A["import-employees"]();
    setTimeout(function () {
      var box = document.getElementById("csvText");
      if (box) { box.value = text; box.dispatchEvent(new Event("input", { bubbles: true })); }
      D.toast("جاهز — راجع البيانات واضغط ابدأ الاستيراد");
    }, 60);
  }
  function csvFromXlsx(data, type) {
    if (!window.XLSX) throw new Error("مكتبة Excel مش متحمّلة");
    var wb = window.XLSX.read(data, { type: type });
    var ws = wb.Sheets[wb.SheetNames[0]];
    return window.XLSX.utils.sheet_to_csv(ws);
  }
  VIEWS.emp_import = function () {
    var html = '<div class="card" style="margin-bottom:14px"><div class="card-head"><h2>استيراد الموظفين</h2></div>' +
      '<p class="small muted">اختار المصدر: ملف CSV، ملف Excel، أو ملف على Google Drive. الاستيراد بيقرا نفس الأعمدة ويقول نتيجته.</p>' +
      '<div class="set-grid">' +
      '<button class="set-card" type="button" data-act="imp-csv"><b>من CSV</b><span>ملف CSV أو لصق المحتوى</span></button>' +
      '<button class="set-card" type="button" data-act="imp-excel"><b>من Excel</b><span>ملف xlsx أو xls — أول شيت</span></button>' +
      '<button class="set-card" type="button" data-act="imp-drive"><b>من Google Drive</b><span>اختار ملف xlsx أو csv من حسابك</span></button>' +
      '</div></div>' +
      '<div class="card"><div class="card-head"><h2>قبل ما تستورد</h2></div>' +
      '<ul class="small" style="line-height:2;margin:0;padding-inline-start:18px">' +
      '<li>الاسم إلزامي، والسطر الأول رؤوس الأعمدة.</li>' +
      '<li>الأعمدة: الاسم، الموبايل، الإيميل، المسمى، الإدارة، الدرجة، تاريخ التعيين، نوع العقد، نهاية العقد، الأساسي، البدلات، التأمينات، الحالة.</li>' +
      '<li>الموظف الموجود بنفس الاسم والموبايل (أو نفس الكود) بيتخطاه الاستيراد ومش بيتكرر.</li></ul></div>';
    return { title: "استيراد موظفين", crumb: "الموظفين", html: html };
  };
  A["imp-csv"] = function () { if (A["import-employees"]) A["import-employees"](); };
  A["imp-excel"] = function () {
    D.modal('<h2>استيراد من Excel</h2>' +
      '<p class="small muted">أول شيت في الملف هو اللي بيتقرا، والسطر الأول رؤوس الأعمدة.</p>' +
      '<div class="field"><label for="impXlsx">ملف Excel</label><input class="input" type="file" id="impXlsx" accept=".xlsx,.xls"></div>' +
      '<div class="error-box" id="impXlsxErr" role="alert" hidden></div>' +
      '<div class="modal-foot"><button class="btn" type="button" data-act="close-modal">إلغاء</button></div>');
    var inp = document.getElementById("impXlsx");
    if (inp) inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var csv = csvFromXlsx(new Uint8Array(rd.result), "array");
          if (!csv || csv.replace(/[,\s]/g, "").length < 3) throw new Error("الملف فاضي");
          fillCsv(csv);
        } catch (e) {
          var eb = document.getElementById("impXlsxErr");
          if (eb) { eb.hidden = false; eb.textContent = "تعذّر قراءة الملف: " + (e.message || e); }
        }
      };
      rd.readAsArrayBuffer(f);
    });
  };
  A["imp-drive"] = function () {
    if (D.DEMO) { D.toast("استيراد Drive متاح على الباك-إند", true); return; }
    D.modal('<h2>استيراد من Google Drive</h2><p class="small muted" id="drvNote">بيتحمّل قائمة الملفات…</p><div id="drvList"></div>' +
      '<div class="modal-foot"><button class="btn" type="button" data-act="close-modal">إلغاء</button></div>');
    D.api({ action: "driveImportList", pin: S.pin }).then(function (r) {
      var files = (r && r.files) || [];
      var note = document.getElementById("drvNote"), list = document.getElementById("drvList");
      if (!note || !list) return;
      if (!files.length) { note.textContent = "مفيش ملفات Excel أو CSV في Drive."; return; }
      note.textContent = files.length + " ملف متاح — اختار واحد:";
      list.innerHTML = '<div class="order-list">' + files.map(function (f) {
        return '<button class="order-row" type="button" data-act="imp-drive-pick" data-id="' + esc(f.id) + '" data-name="' + esc(f.name) + '">' +
          '<span class="nm">' + esc(f.name) + '</span><span class="badge">' + (f.size ? Math.round(f.size / 1024) + " ك.ب" : "") + "</span></button>";
      }).join("") + "</div>";
    }).catch(function (e) { D.toast((e && e.message) || "تعذّر قراءة Drive", true); });
  };
  A["imp-drive-pick"] = function (id, el) {
    var nm = (el && el.getAttribute("data-name")) || "";
    D.toast("بيتحمّل " + nm + "…");
    D.api({ action: "driveImportFile", pin: S.pin, fileId: id }).then(function (r) {
      var b64 = (r && r.base64) || "";
      var mime = String((r && r.mime) || "");
      if (/\.csv$/i.test(nm) || mime === "text/csv") {
        var bin = atob(b64), bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        fillCsv(new TextDecoder("utf-8").decode(bytes));
      } else {
        fillCsv(csvFromXlsx(b64, "base64"));
      }
    }).catch(function (e) { D.toast((e && e.message) || "تعذّر تحميل الملف", true); });
  };

  /* ======================= التنقل في القائمة ======================= */
  /* صفحات الإعدادات بتوصل من فهرس الإعدادات (نقرتين) — مش بتتكرر في القائمة */
  if (D.addNav) D.addNav("settings", []);
})();
