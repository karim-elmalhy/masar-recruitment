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
  var state = { tpl: "insurance", empId: "", picked: null, addressee: ["السادة / الهيئة القومية للتأمين الاجتماعي", "مكتب تأمينات الهرم"], fields: {} };

  function settingOf(key) {
    var rows = (S.hr && S.hr.settings) || [];
    var hit = rows.filter(function (r) { return String(r.key) === key; })[0];
    return hit && hit.value !== undefined && hit.value !== null ? String(hit.value) : "";
  }
  function today() { return D.todayISO ? D.todayISO() : new Date().toISOString().slice(0, 10); }
  function money(v) { return (num(v) || 0).toLocaleString("en-US", { maximumFractionDigits: 0 }) + " ج.م"; }

  /* ---------- القوالب ----------
     كل قالب بيرجّع سلوتات MasarLetter، فالتخطيط واحد والقالب بيغيّر المحتوى بس. */
  var TEMPLATES = {
    insurance: {
      name: "خطاب التأمينات الاجتماعية", mode: "multi", subject: function (n) { return "التأمين الاجتماعي على عدد (" + n + ") من العاملين بالشركة"; },
      body: function (emps) {
        return "بالإشارة إلى الموضوع أعلاه، نرفق لسيادتكم بيانًا بأسماء عدد (" + emps.length + ") من العاملين بالشركة " +
          "المطلوب التأمين الاجتماعي عليهم، وذلك لاستكمال الإجراءات المقررة قانونًا.";
      },
      table: function (emps) {
        return { head: ["م", "الاسم", "الرقم القومي", "الوظيفة", "تاريخ بدء العمل"],
          /* الخانة الفاضية في خطاب بيروح لجهة حكومية لازم تتقال «غير مسجل» مش تسيب بياض */
          rows: emps.map(function (e, i) {
            return [String(i + 1), e.name || "غير مسجل", e.nationalId || "غير مسجل", e.jobTitle || "غير مسجل", MasarLetter.dt(e.hireDate) || "غير مسجل"];
          }) };
      }
    },
    salary: {
      name: "شهادة راتب", mode: "single",
      addressee: ["السادة / الجهة المطلوب تقديمها إليها", ""],
      subject: function () { return "شهادة راتب"; },
      body: function (emps, f) {
        var e = emps[0] || {};
        return "نشهد بأن السيد/ " + (e.name || "……………") + " — كود " + (e.code || "………") + " — يعمل لدينا بوظيفة " +
          (e.jobTitle || "……………") + " بإدارة " + (deptName(e.department) || "……………") +
          "، وراتبه الشهري الإجمالي " + money(e.basicSalary) + " (فقط " + wordsOf(e.basicSalary) + ")." +
          (f.purpose ? "\nوقد أُعطيت له هذه الشهادة بناءً على طلبه لتقديمها إلى " + f.purpose + "." : "\nوقد أُعطيت له هذه الشهادة بناءً على طلبه.");
      }
    },
    experience: {
      name: "شهادة خبرة", mode: "single",
      addressee: ["السادة / من يهمه الأمر", ""],
      subject: function () { return "شهادة خبرة"; },
      body: function (emps) {
        var e = emps[0] || {};
        return "نشهد بأن السيد/ " + (e.name || "……………") + " قد عمل لدينا بوظيفة " + (e.jobTitle || "……………") +
          " خلال الفترة من " + (MasarLetter.dt(e.hireDate) || "………") + " وحتى " + (e.contractEnd ? MasarLetter.dt(e.contractEnd) : "تاريخه") +
          "، وقد اتسم خلالها بالكفاءة والالتزام وحُسن السلوك، ونتمنى له التوفيق في خطواته القادمة.";
      }
    },
    warning: {
      name: "إنذار", mode: "single", internal: true,
      subject: function () { return "إنذار كتابي"; },
      body: function (emps, f) {
        var e = emps[0] || {};
        return "بالإشارة إلى " + (f.reason || "المخالفة الموضحة") + "، نوجه إليكم هذا الإنذار طبقًا لأحكام قانون العمل " +
          "ولائحة الجزاءات المعمول بها بالشركة، ونحيطكم بأن تكرار المخالفة يعرّضكم لتوقيع جزاءات أشد." +
          "\nويُحفظ هذا الإنذار في ملفكم الوظيفي.";
      }
    },
    clearance: {
      name: "إخلاء طرف", mode: "single", internal: true,
      subject: function () { return "إخلاء طرف"; },
      body: function (emps, f) {
        var e = emps[0] || {};
        return "نشهد بأن السيد/ " + (e.name || "……………") + " — كود " + (e.code || "………") + " — قد أنهى إجراءات " +
          "تسليم ما بعهدته من مستندات وأصول وعهد، وتمت تسوية مستحقاته، ولا يوجد له أي التزامات قبل الشركة." +
          (f.lastDay ? "\nوقد كان آخر يوم عمل له " + MasarLetter.dt(f.lastDay) + "." : "");
      },
      signature: { managerTitle: "المدير المسئول", stampTitle: "ختم الشركة" }
    }
  };

  function deptName(id) {
    var d = ((S.hr && S.hr.departments) || []).filter(function (x) { return String(x.id) === String(id); })[0];
    return d ? d.name : "";
  }
  function wordsOf(v) {
    if (!window.ArabicAmount) return "";
    try { return window.ArabicAmount.amount(num(v)) + " لا غير"; } catch (e) { return ""; }
  }
  function pickedIds() {
    if (!state.picked) state.picked = activeEmployees().map(function (e) { return String(e.id); });
    return state.picked;
  }

  function buildLetter() {
    var t = TEMPLATES[state.tpl] || TEMPLATES.insurance;
    var list = activeEmployees();
    var emps = t.mode === "multi"
      ? list.filter(function (e) { return pickedIds().indexOf(String(e.id)) >= 0; })
      : list.filter(function (e) { return String(e.id) === String(state.empId || (list[0] && list[0].id)); });
    if (!emps.length) return null;
    var f = state.fields || {};
    return MasarLetter.render({
      addressee: t.addressee || state.addressee,
      subject: t.subject(emps.length, f),
      greeting: "تحية طيبة وبعد،",
      body: t.body(emps, f),
      table: t.table ? t.table(emps, f) : null,
      closing: "وتفضلوا بقبول فائق الاحترام والتقدير،",
      signature: t.signature || { managerTitle: "المدير المسئول", stampTitle: "ختم الشركة" }
    });
  }

  VIEWS.letters_official = function () {
    var t = TEMPLATES[state.tpl] || TEMPLATES.insurance;
    var list = activeEmployees();
    var empOpts = list.map(function (e) {
      return '<option value="' + esc(e.id) + '"' + (String(state.empId || (list[0] && list[0].id)) === String(e.id) ? " selected" : "") + ">" + esc(e.name) + (e.code ? " — " + esc(e.code) : "") + "</option>";
    }).join("");
    var tplOpts = Object.keys(TEMPLATES).map(function (k) {
      return '<option value="' + k + '"' + (state.tpl === k ? " selected" : "") + ">" + esc(TEMPLATES[k].name) + "</option>";
    }).join("");
    var extra = "";
    if (state.tpl === "salary") extra = '<div class="field"><label for="lf_purpose">جهة تقديم الشهادة</label><input class="input" id="lf_purpose" value="' + esc(state.fields.purpose || "") + '"></div>';
    if (state.tpl === "warning") extra = '<div class="field"><label for="lf_reason">سبب الإنذار</label><input class="input" id="lf_reason" value="' + esc(state.fields.reason || "") + '"></div>';
    if (state.tpl === "clearance") extra = '<div class="field"><label for="lf_lastDay">آخر يوم عمل</label><input class="input" id="lf_lastDay" type="date" value="' + esc(state.fields.lastDay || today()) + '"></div>';
    var picker = t.mode === "multi"
      ? '<div class="field" style="margin-top:10px"><label>الموظفون في الخطاب (' + pickedIds().length + ' من ' + list.length + ')</label>' +
        '<div class="chk-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px;max-height:200px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:8px">' +
        (list.map(function (e) {
          return '<label class="chk"><input type="checkbox" data-act="letters-pick" value="' + esc(e.id) + '"' + (pickedIds().indexOf(String(e.id)) >= 0 ? " checked" : "") + "> " + esc(e.name) + "</label>";
        }).join("") || '<span class="small muted">مفيش موظفين على رأس العمل.</span>') + "</div></div>"
      : '<div class="grid two" style="margin-top:10px"><div class="field"><label for="lf_emp">الموظف</label><select class="select" id="lf_emp" data-act="letters-emp">' + empOpts + "</select></div>" + extra + "</div>";
    var body = '<div class="card"><div class="card-head"><h2>الخطابات الرسمية</h2><span class="spacer"></span>' +
      '<button class="btn small" data-act="letters-preview">معاينة</button>' +
      '<button class="btn small primary" data-act="letters-print">طباعة / PDF</button></div>' +
      '<div class="grid two"><div class="field"><label for="lf_tpl">القالب</label><select class="select" id="lf_tpl" data-act="letters-tpl">' + tplOpts + "</select></div>" +
      (t.mode === "multi" ? "" : '<div class="field"><label>القالب الداخلي</label><div class="small muted" style="padding-top:10px">' + (t.internal ? "خطاب داخلي — بدون جهة خارجية" : "خطاب خارجي") + "</div></div>") + "</div>" +
      (t.mode === "multi" ? '<div class="grid two" style="margin-top:10px"><div class="field"><label for="ltTo1">السطر الأول للجهة</label><input class="input" id="ltTo1" value="' + esc(state.addressee[0]) + '"></div><div class="field"><label for="ltTo2">السطر التاني للجهة</label><input class="input" id="ltTo2" value="' + esc(state.addressee[1]) + '"></div></div>' : "") +
      picker +
      '<p class="small muted" style="margin-top:10px">كل الخطابات بتطلع بترويسة الشركة من الإعدادات (الاسم القانوني والبراند واللوجو والسجل التجاري)، على A4، وبتقرا القيم وقت الطباعة.</p>' +
      '</div><div id="letterPreview" style="margin-top:14px"></div>';
    return { title: "الخطابات الرسمية", crumb: "", html: body };
  };

  A["letters-tpl"] = function (id, el) {
    state.tpl = el.value; state.fields = {}; D.render();
  };
  A["letters-emp"] = function (id, el) { state.empId = el.value; D.render(); };
  A["letters-pick"] = function (id, el) {
    var list = pickedIds().slice(), v = String(el.value);
    if (el.checked) { if (list.indexOf(v) < 0) list.push(v); } else list = list.filter(function (x) { return x !== v; });
    state.picked = list; D.render();
  };

  function collectFields() {
    ["purpose", "reason", "lastDay"].forEach(function (k) {
      var el = document.getElementById("lf_" + k);
      if (el) state.fields[k] = el.value;
    });
    var t1 = document.getElementById("ltTo1"), t2 = document.getElementById("ltTo2");
    if (t1 && t2) state.addressee = [t1.value, t2.value];
  }

  A["letters-preview"] = function () {
    collectFields();
    var host = document.getElementById("letterPreview");
    if (!host) return;
    var html = buildLetter();
    if (!html) { D.toast("اختار موظف واحد على الأقل", true); return; }
    host.innerHTML = '<div class="card" style="padding:10px">' + html + "</div>";
  };

  A["letters-print"] = function () {
    collectFields();
    var html = buildLetter();
    if (!html) { D.toast("اختار موظف واحد على الأقل", true); return; }
    var w = window.open("", "_blank");
    if (!w) { D.toast("المتصفح منع فتح نافذة الطباعة", true); return; }
    w.document.write('<!doctype html><html lang="ar-EG" dir="rtl"><head><meta charset="utf-8"><title>' +
      esc((TEMPLATES[state.tpl] || {}).name || "خطاب") + '</title><link rel="stylesheet" href="assets/letters-v1.css"></head><body>' + html + "</body></html>");
    w.document.close();
    setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 350);
  };

  if (D.addNav) D.addNav("settings", [["letters_official", "الخطابات الرسمية"]]);
})();
