/* ============================================================
   مسار — مكتبة النماذج المطبوعة (A4)
   كل نموذج: عنوان + جدول حقول + نص + توقيعات. النص كله في السجل ده،
   فالتعديل بيحصل في مكان واحد، والحقول بتيجي من بيانات الموظف والسجل.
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
  function empById(id) {
    return arr("employees").filter(function (e) { return String(e.id) === String(id); })[0] || null;
  }
  function deptName(id) {
    var d = arr("departments").filter(function (x) { return String(x.id) === String(id); })[0];
    return d ? d.name : "";
  }
  /* أرقام وتواريخ لاتينية زي ما الطلبات */
  function dt(v) {
    var s = String(v || "").slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return s || "—";
    return s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4);
  }
  function money(v) {
    var n = num(v);
    if (isNaN(n)) return "—";
    return n.toLocaleString("en-US", { maximumFractionDigits: 2 }) + " ج.م";
  }
  function today() { return D.todayISO ? D.todayISO() : new Date().toISOString().slice(0, 10); }
  /* اليوم اللي بعد تاريخ معيّن، بالتوقيت المحلي (toISOString كان بيرجّع اليوم اللي قبله في القاهرة) */
  function nextDay(iso) {
    if (!iso) return "";
    var d = new Date(String(iso) + "T00:00:00");
    if (isNaN(d)) return "";
    d.setDate(d.getDate() + 1);
    var m = String(d.getMonth() + 1), dd = String(d.getDate());
    return d.getFullYear() + "-" + (m.length < 2 ? "0" + m : m) + "-" + (dd.length < 2 ? "0" + dd : dd);
  }

  /* عدد أيام الإجازة بين تاريخين، شامل الطرفين، بدون الجمعة والسبت */
  function leaveDays(from, to) {
    if (!from || !to) return 0;
    var a = new Date(String(from) + "T00:00:00"), b = new Date(String(to) + "T00:00:00");
    if (isNaN(a) || isNaN(b) || b < a) return 0;
    var n = 0;
    for (var d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) {
      var w = d.getDay();
      if (w !== 5 && w !== 6) n++;
    }
    return n;
  }
  function empFromEvent(ev) {
    try {
      var el = ev && ev.target && ev.target.closest ? ev.target.closest("[data-emp]") : null;
      return el ? (el.getAttribute("data-emp") || "") : "";
    } catch (e) { return ""; }
  }
  /* هوية الشركة: من إعدادات الشيت الأول، وبعدها config.js، وبعدها اسم محايد.
     الاسم مش متثبت في الكود عشان كريم يغيّره من الإعدادات من غير تعديل ملف. */
  function settingVal(key) {
    var rows = arr("settings");
    var hit = rows.filter(function (r) { return String(r.key) === key; })[0];
    return hit && hit.value !== undefined && hit.value !== "" ? String(hit.value) : "";
  }
  function company() {
    var fromSettings = settingVal("company.name");
    if (fromSettings) return fromSettings;
    var cfg = window.MASAR_CONFIG || {};
    if (cfg.companyName) return String(cfg.companyName).split(/\s*[–-]\s*/)[0];
    return "الشركة";
  }
  function brandName() { return settingVal("company.brandName"); }
  function companyEn() { return settingVal("company.nameEn"); }
  function legalLine() { return settingVal("company.legalLine"); }
  function logoUrl() { return settingVal("company.logoUrl"); }
  /* مبلغ + حروفه: 17,500 ج.م (سبعة عشر ألفًا وخمسمائة جنيه فقط لا غير) */
  function moneyWords(v) {
    var n = num(v);
    if (isNaN(n)) return "—";
    var A = window.ArabicAmount;
    var words = A ? A.amount(n) : "";
    return money(n) + (words ? " (" + words + " فقط لا غير)" : "");
  }
  function employeeLine(e) {
    if (!e) return [];
    return [
      ["اسم الموظف", e.name || ""],
      ["الكود", e.code || ""],
      ["المسمى الوظيفي", e.jobTitle || ""],
      ["الإدارة", deptName(e.department) || ""],
      ["تاريخ التعيين", e.hireDate ? dt(e.hireDate) : ""],
      ["الرقم القومي", e.nationalId || ""]
    ];
  }

  /* ---------------- أرقام بالعربي للكتابة في الشيكات/السلف ---------------- */
  /* ---------------- مرجع النموذج ---------------- */
  var REF = { leave: "LV", mission: "MS", permission: "PR", loan: "LN", experience: "EX", "salary-cert": "SC",
    penalty: "PN", grievance: "GR", custody: "CU", resignation: "RS", "attendance-report": "AR", review: "RV" };
  /* مرجع واضح: نوع النموذج + السنة + رقم تسلسلي من السجل (أرقام لاتينية بس).
     مفيش أي حاجة شكلها كود موظف مقطوع. */
  function refNo(form, r) {
    var year = String(new Date().getFullYear());
    var digits = r && r.id ? String(r.id).replace(/[^0-9]/g, "") : "";
    var seq = digits ? digits.slice(-4) : "0000";
    while (seq.length < 4) seq = "0" + seq;
    return "MSR-" + (REF[form.id] || "FM") + "-" + year + "-" + seq;
  }

  /* ---------------- سجل النماذج ----------------
     note: سطر إرشادي أعلى النموذج · sections: أقسام الحقول · ack: إقرار · stamp: مربع ختم */
  var FORMS = [
    {
      id: "leave", title: "طلب إجازة", group: "الإجازات", record: "leaves",
      note: "يُملأ ويُسلَّم إلى الموارد البشرية قبل 7 أيام على الأقل من تاريخ بداية الإجازة، مع تحديد من ينوب عنك في العمل.",
      sections: function (e, r) {
        var empId = e ? e.id : (r ? r.employeeId : "");
        var bal = arr("leaveBalances").filter(function (b) { return empId && String(b.employeeId) === String(empId); })[0] || {};
        var used = num(bal.used) || 0;
        var ent = num(bal.entitled || bal.total || bal.annual || bal.balance) || 0;
        /* الأيام: من السجل لو متسجلة، وإلا من المدى (من/إلى) بدون الجمعة والسبت */
        var days = r ? num(r.days) || leaveDays(r.fromDate, r.toDate) : 0;
        var hasBal = !!(bal && bal.employeeId);
        var lb = (window.LeaveMath || {}).rows
          ? window.LeaveMath.rows(hasBal ? ent : null, hasBal ? used : null, days)
          : { before: "—", after: "—" };
        return [
          { title: "بيانات الموظف", rows: employeeLine(e) },
          { title: "بيانات الطلب", rows: [
            ["نوع الإجازة", r ? ({ annual: "سنوية", sick: "مرضية", unpaid: "بدون أجر", casual: "عارضة" }[r.type] || r.type) : ""],
            ["من تاريخ", r ? dt(r.fromDate) : ""],
            ["إلى تاريخ", r ? dt(r.toDate) : ""],
            ["عدد الأيام", r ? String(days) : ""],
            ["تاريخ العودة للعمل", r && r.toDate ? dt(nextDay(r.toDate)) : ""],
            ["الرصيد قبل الطلب", lb.before],
            ["الرصيد بعد الطلب", lb.after],
            ["من ينوب عني في العمل", r ? (r.substituteName || r.substitute || "") : ""],
            ["رقم التواصل أثناء الإجازة", e ? (e.phone || "") : ""],
            ["السبب", r ? (r.reason || "") : ""]
          ] }
        ];
      },
      body: "أطلب الموافقة على الإجازة الموضحة أعلاه، وأتعهد بتسليم أعمالي ومهامي المسندة إليّ إلى من ينوب عني قبل بدء الإجازة.",
      sigs: ["الموظف", "المدير المباشر", "الموارد البشرية"]
    },
    {
      id: "mission", title: "نموذج مأمورية", group: "الحضور", record: "missions",
      note: "يُعتمد قبل السفر أو الخروج، ويُرفق به تقرير المأمورية بعد العودة. البدل يُصرف طبقًا للائحة.",
      sections: function (e, r) {
        return [
          { title: "بيانات الموظف", rows: employeeLine(e) },
          { title: "بيانات المأمورية", rows: [
            ["نوع المأمورية", r ? (r.scope === "external" ? "خارجية" : "داخلية") : ""],
            ["الجهة / المكان", r ? (r.destination || "") : ""],
            ["الغرض من المأمورية", r ? (r.purpose || "") : ""],
            ["من تاريخ", r ? dt(r.fromDate) : ""],
            ["إلى تاريخ", r ? dt(r.toDate) : ""],
            ["عدد الأيام", r ? String(r.days || "") : ""],
            ["وسيلة الانتقال", ""],
            ["البدل المطلوب", r && r.allowance ? moneyWords(r.allowance) : ""],
            ["أساس احتساب البدل", r && r.allowanceBasis ? r.allowanceBasis : ""]
          ] }
        ];
      },
      body: "أطلب الموافقة على القيام بالمأمورية الموضحة أعلاه، وأتحمل مسؤولية إنجاز العمل المكلف به وتقديم تقرير مكتوب عنه خلال 3 أيام من العودة.",
      sigs: ["الموظف", "المدير المباشر", "الموارد البشرية", "الاعتماد"]
    },
    {
      id: "permission", title: "إذن انصراف / تأخير", group: "الحضور", record: "permissions",
      note: "يُقدَّم في نفس يوم الانصراف أو التأخير، ولا يُحتسب الإذن إلا بعد اعتماد المدير المباشر.",
      sections: function (e, r) {
        return [
          { title: "بيانات الموظف", rows: employeeLine(e) },
          { title: "بيانات الإذن", rows: [
            ["التاريخ", r ? dt(r.date) : dt(today())],
            ["نوع الإذن", r ? (r.type === "early_leave" ? "انصراف مبكر" : "تأخير صباحي") : ""],
            ["من الساعة", r ? (r.fromTime || "") : ""],
            ["إلى الساعة", r ? (r.toTime || "") : ""],
            ["المدة (دقيقة)", r ? String(r.minutes || "") : ""],
            ["السبب", r ? (r.reason || "") : ""],
            ["الوقت الذي سيُعوَّض به", ""]
          ] }
        ];
      },
      body: "أطلب الإذن الموضح أعلاه، وألتزم بتعويض الوقت المستقطع بما يتفق عليه مع المدير المباشر.",
      sigs: ["الموظف", "المدير المباشر", "الموارد البشرية"]
    },
    {
      id: "loan", title: "طلب سلفة", group: "الرواتب", record: "loans",
      note: "تُقدَّم السلفة بعد استيفاء شروط اللائحة (مدة الخدمة والحد الأقصى)، ويبدأ الخصم من مسير الشهر التالي للاعتماد.",
      sections: function (e, r) {
        var amount = r ? num(r.amount) : 0;
        var inst = r ? num(r.installments) : 0;
        return [
          { title: "بيانات الموظف", rows: employeeLine(e) },
          { title: "بيانات السلفة", rows: [
            ["قيمة السلفة", r ? money(amount) : ""],
            ["القيمة كتابةً", amount ? (window.ArabicAmount ? window.ArabicAmount.amount(amount) + " فقط لا غير" : "") : ""],
            ["سبب السلفة", r ? (r.reason || "") : ""],
            ["عدد الأقساط", inst ? String(inst) : ""],
            ["القسط الشهري", inst ? money(Math.round(amount / inst)) : ""],
            ["الرصيد المتبقي بعد الخصم الأول", inst ? money(amount - Math.round(amount / inst)) : ""],
            ["تاريخ الطلب", r ? dt(r.createdAt) : dt(today())]
          ] }
        ];
      },
      ack: "أقر بأنني اطلعت على قيمة السلفة وعدد أقساطها، وأوافق على خصم القسط الشهري من راتبي حتى السداد الكامل، وعلى تسوية الرصيد المتبقي عند انتهاء خدمتي.",
      body: "أطلب الحصول على السلفة الموضحة أعلاه طبقًا للائحة السلف المعمول بها.",
      sigs: ["الموظف", "المدير المباشر", "الموارد البشرية", "الإدارة المالية"]
    },
    {
      id: "experience", title: "شهادة خبرة", group: "الشهادات", stamp: true,
      note: "تُصدر بناءً على طلب الموظف، ولا تُسلَّم إلا بعد اعتماد الموارد البشرية.",
      sections: function (e) {
        return [{ title: "بيانات الموظف", rows: employeeLine(e) },
          { title: "بيانات الإصدار", rows: [["جهة تقديم الشهادة", ""], ["الغرض من الشهادة", ""], ["تاريخ الإصدار", dt(today())]] }];
      },
      body: function (e) {
        var name = e ? e.name : "…………";
        var title = e && e.jobTitle ? e.jobTitle : "…………";
        var from = e && e.hireDate ? dt(e.hireDate) : "…………";
        return "تشهد إدارة الموارد البشرية بأن السيد/السيدة " + name + " يعمل/تعمل لدينا بوظيفة " + title +
          " اعتبارًا من " + from + " وحتى تاريخه، وأنه/أنها على درجة عالية من الكفاءة والالتزام في العمل.\n" +
          "أُعطيت هذه الشهادة بناءً على طلبه/طلبها دون أدنى مسؤولية على الشركة تجاه أي جهة أخرى.";
      },
      sigs: ["الموارد البشرية", "الاعتماد"]
    },
    {
      id: "salary-cert", title: "شهادة راتب", group: "الشهادات", stamp: true,
      note: "تُصدر للجهات الرسمية والبنوك، وتُطبع على ورق الشركة وتُختم.",
      sections: function (e) {
        var last = arr("payroll").filter(function (l) { return e && String(l.employeeId) === String(e.id); })
          .sort(function (a, b) { return String(b.month).localeCompare(String(a.month)); })[0];
        return [{ title: "بيانات الموظف", rows: employeeLine(e) },
          { title: "بيانات الراتب", rows: [
            ["الراتب الأساسي", e ? moneyWords(e.basicSalary) : ""],
            ["البدلات", e ? money(e.allowances) : ""],
            ["إجمالي آخر مسير معتمد", last ? money(last.net) : ""],
            ["شهر آخر مسير", last ? String(last.month) : ""],
            ["جهة تقديم الشهادة", ""],
            ["تاريخ الإصدار", dt(today())]
          ] }];
      },
      body: "تشهد إدارة الموارد البشرية بأن المذكور/ة أعلاه يعمل/تعمل لدينا بالبيانات الموضحة، وذلك بناءً على طلبه/طلبها لتقديمها للجهة التي تطلبها.",
      sigs: ["الموارد البشرية", "الاعتماد"]
    },
    {
      id: "penalty", title: "إنذار / جزاء", group: "علاقات العاملين", record: "penalties",
      note: "يُوقَّع بحضور الموظف. يحق للموظف الاعتراض كتابةً خلال 7 أيام من تاريخ التوقيع.",
      sections: function (e, r) {
        return [{ title: "بيانات الموظف", rows: employeeLine(e) },
          { title: "بيانات الواقعة والجزاء", rows: [
            ["تاريخ الواقعة", r ? dt(r.effectiveDate) : ""],
            ["وصف الواقعة", r ? (r.reason || "") : ""],
            ["المادة أو اللائحة المخالفة", ""],
            ["نوع الجزاء", r ? ({ warning: "إنذار", deduction: "خصم", suspension: "وقف عن العمل", termination: "إنهاء خدمة" }[r.type] || r.type) : ""],
            ["قيمة الخصم", r ? moneyWords(r.amount) : ""],
            ["تاريخ السريان", r ? dt(r.effectiveDate) : dt(today())],
            ["صادر من", r ? (r.issuedBy || "") : ""]
          ] }];
      },
      ack: "أقر باستلام نسخة من هذا الإنذار وعلمي بمضمونه، وبحقي في الاعتراض كتابةً على إدارة الموارد البشرية خلال 7 أيام من تاريخ التوقيع أدناه.",
      body: "نظرًا لما ثبت من المخالفة الموضحة أعلاه، تم توقيع هذا الجزاء طبقًا للائحة الجزاءات المعمول بها.",
      sigs: ["الموظف (استلم)", "المدير المباشر", "الموارد البشرية"]
    },
    {
      id: "grievance", title: "تظلم", group: "علاقات العاملين", record: "grievances",
      note: "يُقدَّم خلال 7 أيام من تاريخ الواقعة أو القرار، ويُراجع من جهة مستقلة عن التي أصدرت القرار.",
      sections: function (e, r) {
        return [{ title: "بيانات الموظف", rows: employeeLine(e) },
          { title: "بيانات التظلم", rows: [
            ["موضوع التظلم", r ? (r.subject || "") : ""],
            ["ضد قرار / جهة", r ? (r.against || "") : ""],
            ["تفاصيل التظلم", r ? (r.details || "") : ""],
            ["تاريخ تقديم التظلم", r ? dt(r.createdAt) : dt(today())],
            ["المرفقات", ""]
          ] }];
      },
      ack: "أقر بأن البيانات الواردة أعلاه صحيحة، وأتحمل مسؤولية صحتها، وألتزم بنتيجة المراجعة بعد إتاحة الفرصة لي لإبداء أقوالي.",
      body: "أتقدم بهذا التظلم طبقًا للائحة، وأطلب إعادة النظر في القرار الموضح أعلاه من جهة مستقلة عن الجهة التي أصدرته.",
      sigs: ["الموظف", "الموارد البشرية", "الاعتماد"]
    },
    {
      id: "custody", title: "إقرار استلام عهدة", group: "العهد", record: "custody",
      note: "يُوقَّع عند التسليم، وتُحفظ نسخة في ملف الموظف. تُرد العهدة عند طلبها أو عند انتهاء الخدمة.",
      sections: function (e, r) {
        return [{ title: "بيانات الموظف", rows: employeeLine(e) },
          { title: "بيانات العهدة", rows: [
            ["اسم العهدة", r ? (r.itemName || "") : ""],
            ["النوع", r ? (r.itemType || "") : ""],
            ["الرقم التسلسلي", r ? (r.serial || "") : ""],
            ["القيمة", r ? money(r.value) : ""],
            ["تاريخ التسليم", r ? dt(r.handedAt) : dt(today())],
            ["تاريخ الاسترداد المتوقع", r ? dt(r.dueBack) : ""],
            ["حالة العهدة عند التسليم", ""]
          ] }];
      },
      ack: "أقر باستلامي العهدة الموضحة أعلاه بحالة جيدة، وألتزم بالمحافظة عليها واستخدامها في أغراض العمل فقط، وبردّها عند طلبها أو عند انتهاء خدمتي، وأتحمل قيمة الإصلاح أو الاستبدال في حالة التلف أو الفقد بسبب الإهمال.",
      body: "هذا الإقرار يُعد سندًا لاستلام العهدة ولا يُعد بديلًا عن إجراءات المخزن.",
      sigs: ["الموظف (المستلم)", "أمين العهدة", "الموارد البشرية"]
    },
    {
      id: "resignation", title: "طلب استقالة", group: "علاقات العاملين",
      note: "يُقدَّم كتابةً مع مراعاة مدة الإخطار المنصوص عليها في العقد ولوائح العمل.",
      sections: function (e) {
        return [{ title: "بيانات الموظف", rows: employeeLine(e) },
          { title: "بيانات الاستقالة", rows: [
            ["تاريخ تقديم الطلب", dt(today())],
            ["آخر يوم عمل مقترح", ""],
            ["سبب الاستقالة", ""],
            ["العهد التي سيتم تسليمها", ""]
          ] }];
      },
      ack: "أقر بأنني أتقدم باستقالتي بإرادتي الحرة، وألتزم بإتمام إجراءات التسليم والتسلم واسترداد كافة العهد والمستندات قبل آخر يوم عمل، وأتحمل أي التزامات متبقية تجاه الشركة.",
      body: "أتقدم باستقالتي من العمل بالشركة، وأطلب قبولها وإنهاء إجراءات تصفية مستحقاتي وفقًا للقانون ولوائح الشركة.",
      sigs: ["الموظف", "المدير المباشر", "الموارد البشرية", "الاعتماد"]
    },
    {
      id: "attendance-report", title: "تقرير حضور شهري", group: "الحضور", wide: true,
      note: "صادر من سجلات النظام، ويُعتمد من الموارد البشرية والمدير المباشر.",
      sections: function (e) {
        var month = (S.formsMonth || today().slice(0, 7));
        var rows = arr("attendance").filter(function (r) {
          return e && String(r.employeeId) === String(e.id) && String(r.date).indexOf(month) === 0;
        });
        var c = {};
        rows.forEach(function (r) { c[r.status] = (c[r.status] || 0) + 1; });
        return [{ title: "بيانات الموظف", rows: employeeLine(e) },
          { title: "ملخص الشهر " + month, rows: [
            ["أيام الحضور", String(c.present || 0)],
            ["أيام التأخير", String(c.late || 0)],
            ["أيام الغياب", String(c.absent || 0)],
            ["أيام الإجازة", String(c.leave || 0)],
            ["أيام العمل عن بعد", String(c.remote || 0)],
            ["أيام الإذن / المأمورية", String((c.permission || 0) + (c.mission || 0))],
            ["إجمالي السجلات", String(rows.length)]
          ] }];
      },
      body: "هذا التقرير صادر من نظام مسار بناءً على سجلات الحضور المسجلة للشهر الموضح.",
      sigs: ["الموارد البشرية", "المدير المباشر"]
    },
    {
      id: "review", title: "تقييم أداء", group: "الأداء", record: "reviews",
      note: "يُناقش التقييم مع الموظف قبل التوقيع، ويحق له إبداء ملاحظاته خلال أسبوع.",
      sections: function (e, r) {
        return [{ title: "بيانات الموظف", rows: employeeLine(e) },
          { title: "نتيجة التقييم", rows: [
            ["فترة التقييم", r ? (r.period || r.cycle || "") : ""],
            ["إنجاز العمل", r ? String(r.scoreWork === undefined ? "" : r.scoreWork) : ""],
            ["جودة العمل", r ? String(r.scoreQuality === undefined ? "" : r.scoreQuality) : ""],
            ["العمل الجماعي", r ? String(r.scoreTeamwork === undefined ? "" : r.scoreTeamwork) : ""],
            ["المبادرة", r ? String(r.scoreInitiative === undefined ? "" : r.scoreInitiative) : ""],
            ["الالتزام", r ? String(r.scoreDiscipline === undefined ? "" : r.scoreDiscipline) : ""],
            ["الإجمالي", r ? String(r.total === undefined ? "" : r.total) : ""],
            ["التقدير", r ? (r.rating || "") : ""],
            ["نقاط القوة", r ? (r.strengths || "") : ""],
            ["ما يحتاج تطويرًا", r ? (r.improvements || "") : ""]
          ] }];
      },
      ack: "أقر بأن التقييم نوقش معي، ولي الحق في إبداء ملاحظاتي كتابةً خلال أسبوع من تاريخ التوقيع.",
      body: "تم تقييم الأداء وفق معايير التقييم المعتمدة.",
      sigs: ["الموظف", "المدير المباشر", "الموارد البشرية"]
    }
  ];

  function formById(id) { return FORMS.filter(function (f) { return f.id === id; })[0] || null; }
  function recordsFor(form, e) {
    if (!form.record || !e) return [];
    return arr(form.record).filter(function (r) { return String(r.employeeId) === String(e.id); })
      .sort(function (a, b) { return String(b.createdAt || b.date || b.month || "").localeCompare(String(a.createdAt || a.date || a.month || "")); });
  }

  /* ---------------- الورقة نفسها ---------------- */
  function sheetHTML(form, e, r) {
    var sections = (typeof form.sections === "function" ? form.sections(e, r) : []).map(function (sec) {
      var rows = (sec.rows || []).map(function (row) {
        var v = row[1];
        var isLatin = /^[\d\s.,:\/\-A-Za-z+@]+$/.test(String(v || "")) && String(v || "").trim() !== "";
        return '<tr><th>' + esc(row[0]) + "</th><td" + (isLatin ? ' dir="ltr"' : "") + ">" +
          esc(v === undefined || v === "" ? "—" : v) + "</td></tr>";
      }).join("");
      return '<div class="sec-title no-break">' + esc(sec.title) + '</div><table class="sheet-fields"><tbody>' + rows + "</tbody></table>";
    }).join("");
    var bodyText = typeof form.body === "function" ? form.body(e, r) : (form.body || "");
    var sigs = (form.sigs || ["الموظف", "الموارد البشرية"]).map(function (sg) {
      return '<div class="sig"><div class="sig-line"></div><div class="sig-name">' + esc(sg) + "</div>" +
        '<div class="sig-date">التاريخ: ....... / ....... / 20.......</div></div>';
    }).join("");
    var ref = refNo(form, r);
    /* هوية الشركة في التذييل: من الإعدادات وقت الرسم، ونقاط لو مش متسجلة */
    function footerIdentity() {
      var cr = settingVal("company.commercialRegister");
      var ins = settingVal("company.insuranceNo");
      var ph = settingVal("company.phone");
      return "السجل التجاري: " + (cr || "……………") +
        " · الرقم التأميني للمنشأة: " + (ins || "تحت الإنشاء …………") +
        (ph ? " · ت: " + ph : "");
    }
    return '<div class="sheet' + (form.wide ? " wide" : "") + '">' +
      '<header class="sheet-head">' +
        (logoUrl()
          ? '<img class="sheet-logo" src="' + esc(logoUrl()) + '" alt="">'
          : '<div class="sheet-logo" aria-hidden="true">' + esc((brandName() || company()).trim().charAt(0) || "م") + "</div>") +
        "<div><div class=\"sheet-co\">" + esc(company()) + "</div>" +
          (brandName() ? '<div class="sheet-brand" dir="ltr">' + esc(brandName()) + "</div>" : "") +
          '<div class="sheet-sub">إدارة الموارد البشرية</div>' +
          (legalLine() ? '<div class="sheet-legal">' + esc(legalLine()) + "</div>" : "") + "</div>" +
        '<div class="sheet-meta" dir="ltr">' + esc(ref) + "<br>" + esc(dt(today())) +
          (e && e.code ? "<br>" + esc(e.code) : "") + "</div>" +
      "</header>" +
      '<h1 class="sheet-title">' + esc(form.title) + "</h1>" +
      (form.note ? '<div class="sheet-note">' + esc(form.note) + "</div>" : "") +
      sections +
      '<p class="sheet-body">' + esc(bodyText).replace(/\n/g, "<br>") + "</p>" +
      (form.ack ? '<div class="ack"><b>إقرار:</b> ' + esc(form.ack) + "</div>" : "") +
      '<div class="sig-row">' + sigs + "</div>" +
      (form.stamp ? '<div class="stamp">مكان الختم</div>' : "") +
      '<footer class="sheet-foot"><span dir="ltr">' + esc(ref) + "</span>" +
        '<span class="sheet-id">' + footerIdentity() + "</span>" +
        "<span>صفحة 1 من 1</span></footer>" +
      "</div>";
  }

  var PRINT_CSS = [
    /* الهامش على صندوق الصفحة نفسه عشان يطلع هامش ورق حقيقي مش تصغير */
    "@page{size:A4;margin:18mm 14mm}",
    "html{direction:rtl}",
    "[dir='ltr']{direction:ltr;unicode-bidi:isolate}",
    "*{box-sizing:border-box}",
    "html,body{margin:0;padding:0;background:#fff;color:#000}",
    "body{font-family:'IBM Plex Sans Arabic',Tahoma,Arial,sans-serif;font-size:11.5pt;line-height:1.65}",
    ".sheet{width:100%;max-width:182mm;margin:0 auto}",
    ".sheet-head{display:flex;align-items:center;gap:8px;border-bottom:2px solid #000;padding-bottom:4px}",
    ".sheet-logo{width:13mm;height:13mm;border:2px solid #000;border-radius:3mm;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15pt;object-fit:contain}",
    "img.sheet-logo{border:0;width:auto;height:15mm;max-width:34mm}",
    ".sheet-co{font-size:14pt;font-weight:700}",
    ".sheet-brand{font-size:9pt;font-weight:700;letter-spacing:1px;color:#444}",
    ".sheet-id{font-size:8pt}",
    ".sheet-sub{font-size:9.5pt}\n.sheet-legal{font-size:8pt}",
    ".sheet-meta{margin-inline-start:auto;font-size:9pt;text-align:start;white-space:nowrap}",
    ".sheet-title{text-align:center;font-size:14pt;margin:4mm 0 2mm;text-decoration:underline;text-underline-offset:4px}",
    ".sheet-note{font-size:9pt;border:1px solid #000;padding:1.5mm 2.5mm;margin:0 0 3mm}",
    ".sec-title{font-size:10.5pt;font-weight:700;margin:3mm 0 1.5mm;border-bottom:1px solid #000;padding-bottom:.8mm}",
    ".sheet-fields{width:100%;border-collapse:collapse;margin-bottom:3mm}",
    "thead{display:table-header-group}",
    "tfoot{display:table-footer-group}",
    "tr,.no-break{break-inside:avoid;page-break-inside:avoid}",
    ".sheet-fields th,.sheet-fields td{border:1px solid #000;padding:1.4mm 2mm;font-size:10pt;vertical-align:top;line-height:1.45}",
    ".sheet-fields th{width:32%;background:#fff;font-weight:700;text-align:start}",
    ".sheet-body{font-size:10.5pt;margin:2.5mm 0;text-align:justify}",
    ".ack{border:1px solid #000;padding:1.8mm 2.5mm;font-size:9.5pt;margin:2.5mm 0;break-inside:avoid;page-break-inside:avoid}",
    ".sig-row{display:flex;gap:3mm;margin-top:5mm;break-inside:avoid;page-break-inside:avoid}",
    ".sig{flex:1;text-align:center;font-size:9.5pt;break-inside:avoid;page-break-inside:avoid}",
    ".sig-line{border-top:1px solid #000;margin-bottom:1mm;height:9mm}",
    ".sig-name{font-weight:700}",
    ".sig-date{font-size:8.5pt;margin-top:1mm}",
    ".stamp{margin-top:3mm;border:1px dashed #000;height:15mm;width:36mm;font-size:8pt;padding:1mm;break-inside:avoid;page-break-inside:avoid}",
    ".sheet-foot{margin-top:4mm;border-top:1px solid #000;padding-top:1.2mm;font-size:8pt;display:flex;justify-content:space-between;gap:6mm}",
    ".screen-only{display:none !important}",
    "@media print{.sheet{page-break-after:always}.sheet:last-child{page-break-after:auto}}"
  ].join("\n");

  /* ---------------- شاشة النماذج ---------------- */
  VIEWS.forms = function () {
    var groups = {};
    FORMS.forEach(function (f) { (groups[f.group] = groups[f.group] || []).push(f); });
    var cards = Object.keys(groups).map(function (g) {
      return '<div class="card"><div class="card-head"><h3>' + esc(g) + "</h3></div>" +
        '<div class="table-wrap"><table class="data"><thead><tr><th>النموذج</th><th>يُملأ من</th><th></th></tr></thead><tbody>' +
        groups[g].map(function (f) {
          return "<tr><td><b>" + esc(f.title) + "</b></td><td>" +
            (f.record ? "بيانات الموظف + السجل" : "بيانات الموظف") + "</td>" +
            '<td class="nowrap"><button class="btn small" data-act="form-preview" data-id="' + esc(f.id) + '">معاينة</button> ' +
            '<button class="btn small primary" data-act="form-print" data-id="' + esc(f.id) + '">طباعة</button></td></tr>';
        }).join("") + "</tbody></table></div></div>";
    }).join("");
    return {
      title: "النماذج", crumb: "الموارد البشرية",
      html: '<div class="page-head"><div><h1>النماذج والطباعة</h1>' +
        '<p class="small muted">كل نموذج A4 جاهز للطباعة بترويسة الشركة وبيانات الموظف والتوقيعات. اختر النموذج ثم الموظف.</p></div></div>' +
        cards
    };
  };

  function picker(form) {
    var emps = arr("employees").filter(function (e) { return String(e.status) !== "ended"; });
    return '<h2>' + esc(form.title) + "</h2>" +
      '<div class="field"><label for="fEmp">الموظف</label><select class="input" id="fEmp">' +
      emps.map(function (e) { return '<option value="' + esc(e.id) + '">' + esc((e.name || "") + (e.code ? " — " + e.code : "")) + "</option>"; }).join("") +
      "</select></div>" +
      '<div class="field"><label for="fRec">السجل (اختياري — يفضل فاضي لو النموذج هيتكتب بخط اليد)</label>' +
      '<select class="input" id="fRec"></select></div>' +
      '<div class="error-box" id="fErr" role="alert" hidden></div>' +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">إلغاء</button>' +
      '<button class="btn" data-act="form-open" data-id="' + esc(form.id) + '">معاينة</button>' +
      '<button class="btn primary" data-act="form-open-print" data-id="' + esc(form.id) + '">طباعة</button></div>';
  }

  function fillRecordOptions() {
    var form = formById(S.formId);
    var selE = document.getElementById("fEmp"), selR = document.getElementById("fRec");
    if (!form || !selE || !selR) return;
    var e = empById(selE.value);
    var recs = recordsFor(form, e);
    selR.innerHTML = '<option value="">بدون سجل (نموذج فارغ)</option>' + recs.map(function (r) {
      var label = r.subject || r.reason || r.itemName || r.title || r.month || r.period || r.date || r.id;
      return '<option value="' + esc(r.id) + '">' + esc(String(label).slice(0, 60)) + "</option>";
    }).join("");
    selR.disabled = !recs.length;
  }

  A["form-preview"] = function (id) {
    var form = formById(id);
    if (!form) return;
    S.formId = id;
    D.modal(picker(form));
    var selE = document.getElementById("fEmp");
    if (selE) { selE.addEventListener("change", fillRecordOptions); fillRecordOptions(); }
  };

  function currentSheet(print) {
    var form = formById(S.formId);
    var e = empById((document.getElementById("fEmp") || {}).value || S.formEmp);
    var recId = (document.getElementById("fRec") || {}).value || "";
    var r = recId ? recordsFor(form, e).filter(function (x) { return String(x.id) === String(recId); })[0] : null;
    return sheetHTML(form, e, r);
  }

  A["form-open"] = function (id) {
    S.formId = id;
    var html = currentSheet(false);
    var form = formById(id);
    D.modal('<h2>' + esc(form.title) + "</h2>" +
      '<style>' + PRINT_CSS + '</style>' +
      '<div class="form-preview">' + html + "</div>" +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">إغلاق</button>' +
      '<button class="btn primary" data-act="form-open-print" data-id="' + esc(id) + '">طباعة</button></div>');
  };

  A["form-open-print"] = function (id) {
    S.formId = id || S.formId;
    var html = currentSheet(true);
    var form = formById(S.formId);
    var w = window.open("", "_blank");
    if (!w) { D.toast("المتصفح منع فتح نافذة الطباعة", true); return; }
    w.document.write('<!doctype html><html lang="ar-EG" dir="rtl"><head><meta charset="utf-8">' +
      "<title>" + esc(form ? form.title : "نموذج") + "</title><style>" + PRINT_CSS + "</style></head><body>" +
      html + "</body></html>");
    w.document.close();
    setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 400);
  };

  A["form-print"] = A["form-open-print"];

  /* زر «نموذج» على السجلات: بيفتح النموذج المرتبط بالسجل مباشرة */
  A["form-for"] = function (spec) {
    /* spec = "formId|recordId|employeeId" */
    var parts = String(spec || "").split("|");
    var formId = parts[0], recId = parts[1] || "", empId = parts[2] || "";
    S.formId = formId; S.formEmp = empId;
    var form = formById(formId);
    if (!form) return;
    var e = empById(empId);
    var r = recId ? recordsFor(form, e).filter(function (x) { return String(x.id) === String(recId); })[0] : null;
    D.modal('<h2>' + esc(form.title) + "</h2>" +
      '<style>' + PRINT_CSS + '</style>' +
      '<div class="form-preview">' + sheetHTML(form, e, r) + "</div>" +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">إغلاق</button>' +
      '<button class="btn primary" data-act="form-print-current">طباعة</button></div>');
  };

  A["form-print-current"] = function () {
    var html = document.querySelector(".form-preview");
    var form = formById(S.formId);
    var w = window.open("", "_blank");
    if (!w) { D.toast("المتصفح منع فتح نافذة الطباعة", true); return; }
    w.document.write('<!doctype html><html lang="ar-EG" dir="rtl"><head><meta charset="utf-8"><title>' +
      esc(form ? form.title : "نموذج") + "</title><style>" + PRINT_CSS + "</style></head><body>" +
      (html ? html.innerHTML : "") + "</body></html>");
    w.document.close();
    setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 400);
  };

  A["forms-for-emp"] = function (id, act, ev) {
    var empId = empFromEvent(ev);
    var e = empById(empId);
    var groups = {};
    FORMS.forEach(function (f) { (groups[f.group] = groups[f.group] || []).push(f); });
    D.modal("<h2>نماذج — " + esc(e ? e.name : "الموظف") + "</h2>" +
      Object.keys(groups).map(function (g) {
        return '<div class="small muted" style="margin:10px 0 4px">' + esc(g) + "</div>" +
          groups[g].map(function (f) {
            return '<button class="btn small" style="margin:0 4px 4px 0" data-act="form-for" data-id="' +
              esc(f.id) + "||" + esc(empId) + '">' + esc(f.title) + "</button>";
          }).join("");
      }).join("") +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">إغلاق</button></div>');
  };

  if (D.addNav) D.addNav("people", [["forms", "النماذج والطباعة"]]);
  window.MasarForms = { list: FORMS, sheetHTML: sheetHTML, css: PRINT_CSS };
})();
