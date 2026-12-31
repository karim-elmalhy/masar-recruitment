/* ============================================================
   مسار — الخطابات الرسمية (خارج الشركة)
   شاشة واحدة: اختار القالب، اختار الموظفين، عدّل الجهة والموضوع، معاينة وطباعة.
   التخطيط نفسه جاي من MasarLetter — نفس التخطيط لكل الخطابات.
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  if (!D || !window.MasarLetter) return;
  var S = D.S, esc = D.esc, num = D.num;
  var VIEWS = D.VIEWS, A = window.DashActions;

  function activeEmployees() {
    return ((S.hr && S.hr.employees) || []).filter(function (e) { return String(e.status || "active") === "active"; });
  }
  var state = { picked: null, addressee: ["السادة / الهيئة القومية للتأمين الاجتماعي", "مكتب تأمينات الهرم"], office: "" };

  function pickedIds() {
    if (!state.picked) state.picked = activeEmployees().map(function (e) { return String(e.id); });
    return state.picked;
  }

  VIEWS.letters_official = function () {
    var emps = activeEmployees();
    var picked = pickedIds();
    var rows = emps.map(function (e) {
      return '<label class="chk"><input type="checkbox" data-act="letters-pick" value="' + esc(e.id) + '"' +
        (picked.indexOf(String(e.id)) >= 0 ? " checked" : "") + "> " + esc(e.name) + (e.code ? " — " + esc(e.code) : "") + "</label>";
    }).join("");
    var body = '<div class="card"><div class="card-head"><h2>خطاب التأمينات الاجتماعية</h2>' +
      '<span class="spacer"></span><button class="btn small" data-act="letters-all">تحديد الكل</button>' +
      '<button class="btn small" data-act="letters-none">إلغاء التحديد</button>' +
      '<button class="btn small primary" data-act="letters-preview">معاينة</button>' +
      '<button class="btn small" data-act="letters-print">طباعة</button></div>' +
      '<div class="grid two">' +
        '<div class="field"><label for="ltTo1">السطر الأول للجهة</label><input class="input" id="ltTo1" value="' + esc(state.addressee[0]) + '"></div>' +
        '<div class="field"><label for="ltTo2">السطر التاني للجهة</label><input class="input" id="ltTo2" value="' + esc(state.addressee[1]) + '"></div>' +
      '</div>' +
      '<div class="field" style="margin-top:10px"><label>الموظفون في الخطاب (' + picked.length + ' من ' + emps.length + ')</label>' +
        '<div class="chk-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px;max-height:220px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:8px">' + (rows || '<span class="small muted">مفيش موظفين على رأس العمل.</span>') + "</div></div>" +
      '<p class="small muted" style="margin-top:10px">الخطاب بيطلع بترويسة الشركة من الإعدادات (الاسم القانوني والبراند والسجل التجاري)، وبيتطبع A4 — الجدول بيتكرر رأسه لو زاد عن صفحة.</p>' +
      '</div>' +
      '<div id="letterPreview" style="margin-top:14px"></div>';
    return { title: "الخطابات الرسمية", crumb: "", html: body };
  };

  A["letters-pick"] = function (id, el) {
    var list = pickedIds().slice();
    var v = String(el.value);
    if (el.checked) { if (list.indexOf(v) < 0) list.push(v); }
    else list = list.filter(function (x) { return x !== v; });
    state.picked = list;
    D.render();
  };
  A["letters-all"] = function () { state.picked = activeEmployees().map(function (e) { return String(e.id); }); D.render(); };
  A["letters-none"] = function () { state.picked = []; D.render(); };

  function buildLetter() {
    var emps = activeEmployees().filter(function (e) { return pickedIds().indexOf(String(e.id)) >= 0; });
    var n = emps.length;
    var rows = emps.map(function (e, i) {
      return [String(i + 1), e.name || "", e.nationalId || "", e.jobTitle || "", MasarLetter.dt(e.hireDate) || ""];
    });
    return MasarLetter.render({
      addressee: [document.getElementById("ltTo1") ? document.getElementById("ltTo1").value : state.addressee[0],
                  document.getElementById("ltTo2") ? document.getElementById("ltTo2").value : state.addressee[1]],
      subject: "التأمين الاجتماعي على عدد (" + n + ") من العاملين بالشركة",
      greeting: "تحية طيبة وبعد،",
      body: "بالإشارة إلى الموضوع أعلاه، نرفق لسيادتكم بيانًا بأسماء عدد (" + n + ") من العاملين بالشركة " +
        "المطلوب التأمين الاجتماعي عليهم، وذلك لاستكمال الإجراءات المقررة قانونًا.",
      table: { head: ["م", "الاسم", "الرقم القومي", "الوظيفة", "تاريخ بدء العمل"], rows: rows },
      closing: "وتفضلوا بقبول فائق الاحترام والتقدير،",
      signature: { managerTitle: "المدير المسئول", stampTitle: "ختم الشركة" }
    });
  }

  A["letters-preview"] = function () {
    var host = document.getElementById("letterPreview");
    if (!host) return;
    if (!pickedIds().length) { D.toast("اختار موظف واحد على الأقل", true); return; }
    host.innerHTML = '<div class="card" style="padding:10px">' + buildLetter() + "</div>";
  };

  A["letters-print"] = function () {
    if (!pickedIds().length) { D.toast("اختار موظف واحد على الأقل", true); return; }
    var html = buildLetter();
    var w = window.open("", "_blank");
    if (!w) { D.toast("المتصفح منع فتح نافذة الطباعة", true); return; }
    w.document.write('<!doctype html><html lang="ar-EG" dir="rtl"><head><meta charset="utf-8"><title>خطاب التأمينات الاجتماعية</title>' +
      '<link rel="stylesheet" href="assets/letters-v1.css"></head><body>' + html + "</body></html>");
    w.document.close();
    setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 350);
  };

  if (D.addNav) D.addNav("settings", [["letters_official", "الخطابات الرسمية"]]);
})();
