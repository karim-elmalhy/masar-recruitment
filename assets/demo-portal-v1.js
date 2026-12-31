/* مسار — وضع العرض التجريبي للبوابة (employee + manager)
   يشتغل بس لو الرابط فيه ?demo=1. مفيش أي اتصال بالباك-إند. */
(function () {
  "use strict";
  /* بيشتغل في حالتين: الإعدادات من غير webAppUrl (نسخة محلية/QA)، أو ?demo=1.
     لو الإعدادات مربوطة بباك-إند حقيقي، العلم لازم يكون في الرابط. */
  var CFG0 = window.MASAR_CONFIG || {};
  var flag = false;
  try { flag = new URLSearchParams(window.location.search).has("demo"); } catch (e) {}
  var on = !CFG0.webAppUrl || flag;
  if (!on) return;
  /* أي انتقال بين صفحات البوابة لازم يشيل العلم معاه، وإلا الصفحة اللي بعدها
     بتفتح من غير بيانات وتقول «الجلسة انتهت». */
  window.MasarDemoFlag = flag ? "?demo=1" : "";
  window.masarDemoHref = function (href) {
    if (!window.MasarDemoFlag || !href) return href;
    return href + (href.indexOf("?") >= 0 ? "&demo=1" : "?demo=1");
  };

  var page = (location.pathname.split("/").pop() || "me.html").toLowerCase();

  var EMP = {
    name: "محمود عبد الرحمن", code: "MSR-014", jobTitle: "أخصائي موارد بشرية",
    department: "الموارد البشرية", phone: "0100 000 0000", email: "mahmoud@masar.example",
    hireDate: "2023-03-01", contractType: "دائم", contractEnd: "2027-02-28"
  };

  var ME = {
    ok: true,
    employee: EMP,
    leaves: [
      { id: "lv1", type: "annual", fromDate: "2026-12-20", toDate: "2026-12-24", days: 5, status: "pending" },
      { id: "lv2", type: "sick", fromDate: "2026-11-03", toDate: "2026-11-04", days: 2, status: "approved" },
      { id: "lv3", type: "annual", fromDate: "2026-08-10", toDate: "2026-08-14", days: 5, status: "approved" },
      { id: "lv4", type: "unpaid", fromDate: "2026-05-18", toDate: "2026-05-18", days: 1, status: "rejected" }
    ],
    requests: [
      { id: "rq1", subject: "خطاب تعريف للسفارة", status: "in_progress", createdAt: "2026-12-28",
        timeline: [{ action: "created", at: "2026-12-28" }, { action: "in_progress", at: "2026-12-29", actorName: "سلمى فتحي" }] },
      { id: "rq2", subject: "تعديل بيانات الحساب البنكي", status: "open", createdAt: "2026-12-30",
        timeline: [{ action: "created", at: "2026-12-30" }] },
      { id: "rq3", subject: "طلب إجازة سنوية", status: "done", createdAt: "2026-12-18",
        timeline: [{ action: "created", at: "2026-12-18" }, { action: "approved", at: "2026-12-19", actorName: "أ. سامي" }, { action: "done", at: "2026-12-19" }] },
      { id: "rq4", subject: "شهادة خبرة", status: "done", createdAt: "2026-10-02",
        timeline: [{ action: "created", at: "2026-10-02" }, { action: "done", at: "2026-10-03", actorName: "سلمى فتحي" }] }
    ],
    attendance: [
      { date: "2026-12-31", status: "present" }, { date: "2026-12-30", status: "present" },
      { date: "2026-12-29", status: "late" }, { date: "2026-12-28", status: "present" },
      { date: "2026-12-25", status: "absent" }, { date: "2026-12-24", status: "present" }
    ],
    payroll: [
      { id: "pr1", month: "2026-12", net: 18450, status: "draft" },
      { id: "pr2", month: "2026-11", net: 18450, status: "paid" },
      { id: "pr3", month: "2026-10", net: 17900, status: "paid" }
    ],
    reviews: [
      { id: "rv1", period: "2026-Q3", total: 4.2, rating: "يتجاوز التوقعات", managerNote: "التزام ممتاز بمواعيد التسليم.", acknowledgedAt: null, status: "final" },
      { id: "rv2", period: "2026-Q2", total: 3.8, rating: "يفي بالتوقعات", acknowledgedAt: "2026-07-14", status: "final" }
    ]
  };

  var DOCS = {
    ok: true,
    documents: [
      { id: "d1", title: "عقد العمل 2023", type: "contract", issuedAt: "2023-03-01", fileUrl: "" },
      { id: "d2", title: "شهادة تأمينات", type: "certificate", issuedAt: "2026-01-12", fileUrl: "" },
      { id: "d3", title: "بطاقة الرقم القومي", type: "id", issuedAt: "2022-09-01", expiresAt: "2027-09-01", fileUrl: "" }
    ]
  };

  var CATALOG = {
    ok: true,
    services: [
      { code: "leave", name: "طلب إجازة", description: "سنوية، مرضية، عارضة أو بدون أجر", category: "الإجازات", slaHours: 24, fields: ["type", "fromDate", "toDate", "reason"] },
      { code: "letter", name: "خطاب تعريف", description: "خطاب رسمي موجه لجهة خارجية", category: "الخطابات", slaHours: 48, fields: ["purpose", "addressedTo", "language"] },
      { code: "advance", name: "سلفة راتب", description: "سلفة تُخصم على أقساط", category: "الماليات", slaHours: 72, fields: ["amount", "installments", "reason"] },
      { code: "fixdata", name: "تعديل بيانات", description: "تصحيح بيانات على ملفك", category: "البيانات", slaHours: 48, fields: ["field", "newValue"] }
    ]
  };

  var NOTICES = {
    ok: true,
    notifications: [
      { id: "n1", title: "قسيمة ديسمبر جاهزة للمراجعة", body: "المرتب اتعمل مسودة ومستني اعتماد." },
      { id: "n2", title: "تقييم الربع الرابع", body: "التقييم الذاتي مفتوح لحد 10 يناير." }
    ]
  };

  var TEAM = {
    ok: true,
    team: [
      { name: "سلمى فتحي", jobTitle: "أخصائي توظيف", code: "MSR-021" },
      { name: "أحمد كمال", jobTitle: "محاسب", code: "MSR-009" },
      { name: "مريم سعيد", jobTitle: "منسق موارد بشرية", code: "MSR-017" },
      { name: "يوسف عادل", jobTitle: "مسؤول حضور", code: "MSR-023" }
    ],
    pendingLeaves: [
      { id: "lvA", employeeName: "سلمى فتحي", type: "annual", fromDate: "2027-01-05", toDate: "2027-01-07", days: 3 },
      { id: "lvB", employeeName: "أحمد كمال", type: "emergency", fromDate: "2026-12-30", toDate: "2026-12-30", days: 1 },
      { id: "lvC", employeeName: "يوسف عادل", type: "sick", fromDate: "2026-12-29", toDate: "2026-12-30", days: 2 }
    ],
    pendingRequests: [
      { id: "rqX", subject: "خطاب تعريف للبنك", employeeName: "مريم سعيد", status: "open", createdAt: "2026-12-29" },
      { id: "rqY", subject: "سلفة راتب", employeeName: "يوسف عادل", status: "in_progress", createdAt: "2026-12-27" }
    ]
  };

  var SESSION = {
    token: "demo-token",
    user: page === "team.html"
      ? { name: "مدير النظام", role: "manager", email: "manager@masar.example" }
      : { name: EMP.name, role: "employee", code: EMP.code, email: EMP.email }
  };

  /* الدخول في الوضع التجريبي: بيقبل بيانات العرض بس، وبيرفض أي حاجة تانية
     عشان التجربة ماتبانش كأن أي كلمة سر بتفتح. */
  var DEMO_LOGIN = { identity: "employee@masar.example", password: "demo1234" };

  function answer(payload) {
    var a = (payload && payload.action) || "";
    if (a === "login") {
      var okId = String(payload.identity || "").trim().toLowerCase() === DEMO_LOGIN.identity;
      var okPw = String(payload.password || "") === DEMO_LOGIN.password;
      if (okId && okPw) return Promise.resolve({ ok: true, token: SESSION.token, user: SESSION.user });
      return Promise.resolve({ ok: false, error: "بيانات الدخول غير صحيحة (وضع تجريبي: " + DEMO_LOGIN.identity + " / " + DEMO_LOGIN.password + ")" });
    }
    var body = { meData: ME, teamData: TEAM, myDocuments: DOCS, serviceCatalog: CATALOG, myNotifications: NOTICES }[a];
    if (body) return Promise.resolve(JSON.parse(JSON.stringify(body)));
    if (a === "readNotification") return Promise.resolve({ ok: true, readAt: new Date().toISOString() });
    if (a === "decideLeave") {
      try {
        var KEY2 = "masar.demo.decided.v1";
        var done = JSON.parse(localStorage.getItem(KEY2) || "[]");
        if (done.indexOf(String(payload.id)) < 0) done.push(String(payload.id));
        localStorage.setItem(KEY2, JSON.stringify(done));
      } catch (e) {}
      /* في الوضع التجريبي لازم القرار يغيّر الحالة فعلاً، وإلا الزرار بيبان ميت */
      var lv = (TEAM.pendingLeaves || []).filter(function (x) { return String(x.id) === String(payload.id); })[0];
      if (lv) {
        lv.status = payload.decision === "rejected" ? "rejected" : "approved";
        lv.decidedAt = new Date().toISOString();
        TEAM.pendingLeaves = TEAM.pendingLeaves.filter(function (x) { return String(x.id) !== String(lv.id); });
        TEAM.decidedLeaves = (TEAM.decidedLeaves || []).concat([lv]);
      }
      return Promise.resolve({ ok: true });
    }
    if (a === "createCase") {
      var c = (payload && payload.fields) || {};
      if (!c.subject && !(payload && payload.subject)) {
        return Promise.resolve({ ok: false, error: "اكتب موضوع الطلب الأول." });
      }
      return Promise.resolve({ ok: true, caseNo: "REQ-DEMO-01" });
    }
    if (a === "saveLeave") {
      var lv0 = (payload && payload.leave) || {};
      if (!lv0.fromDate || !lv0.toDate) return Promise.resolve({ ok: false, error: "اختار تاريخ البداية والنهاية." });
      if (String(lv0.toDate) < String(lv0.fromDate)) return Promise.resolve({ ok: false, error: "تاريخ النهاية قبل البداية." });
      return Promise.resolve({ ok: true, leave: lv0 });
    }
    if (a === "submitSelfReview") {
      if (!payload || !payload.token) return Promise.resolve({ ok: false, error: "الرابط غير صحيح." });
      return Promise.resolve({ ok: true, total: 4 });
    }
    if (a === "ackReview") return Promise.resolve({ ok: true });
    /* أي إجراء تاني مش مدعوم في الوضع التجريبي بيرجع خطأ صريح،
       مش نجاح وهمي — عشان مايخفيش عيب في الشاشة */
    return Promise.resolve({ ok: false, error: "الإجراء ده مش متاح في الوضع التجريبي: " + a });
  }

  /* الطلبات اللي اتقرر فيها تفضل مقررة بعد إعادة التحميل (وضع تجريبي) */
  try {
    var DONE = JSON.parse(localStorage.getItem("masar.demo.decided.v1") || "[]");
    if (DONE.length) {
      TEAM.pendingLeaves = (TEAM.pendingLeaves || []).filter(function (l) { return DONE.indexOf(String(l.id)) < 0; });
    }
  } catch (e) {}

  window.MasarDemo = { on: true, session: SESSION, answer: answer, me: ME, team: TEAM };
})();
