/* ============================================================
   مسار — نواة لوحة التحكم
   بتتكلم نفس عقد الـ Apps Script بتاع الموقع:
     adminData (pin) -> {ok, jobs, candidates, logs, schemaVersion}
     saveCandidate (pin, candidate, expectedUpdatedAt)
     saveJob / deleteJob / deleteCandidate
   ولو config.webAppUrl فاضي بتشتغل بوضع تجريبي محلي.
   ============================================================ */
(function () {
  "use strict";

  var cfg = window.MASAR_CONFIG || {};
  var cfgUrl = cfg.webAppUrl || "";
  var apiUrl = cfgUrl;
  /* ?api= و ?demo= للتجربة المحلية بس. لو فيه webAppUrl مضبوط في الإعدادات،
     مفيش أي طريقة من اللينك تغيّر الوجهة أو تفتح وضع تجريبي —
     يعني مفيش PIN تجريبي بيفتح اللوحة على النسخة الحقيقية. */
  try {
    var qp = new URLSearchParams(window.location.search);
    if (!cfgUrl && qp.has("api")) apiUrl = qp.get("api");
  } catch (e) {}
  var FORCE_DEMO = false;
  try { FORCE_DEMO = !cfgUrl && new URLSearchParams(window.location.search).has("demo"); } catch (e) {}
  var DEMO = !apiUrl || FORCE_DEMO;
  var DEMO_KEY = "masar.dash.demo.v1";

  var STAGES = [
    ["new", "جديد"], ["contacted", "تم التواصل"], ["replied", "رد"], ["no_reply", "مردش"],
    ["interview_scheduled", "مقابلة مجدولة"], ["interview_attended", "حضر المقابلة"],
    ["no_show", "نوشو (لم يحضر)"], ["evaluated", "تم التقييم"], ["offer_sent", "عرض مرسل"],
    ["offer_accepted", "قبل العرض"], ["offer_rejected", "رفض العرض"], ["hired", "تم التعيين"],
    ["rejected", "مرفوض"], ["withdrawn", "انسحب"]
  ];
  var STAGE_LABEL = {};
  STAGES.forEach(function (s) { STAGE_LABEL[s[0]] = s[1]; });
  var BUCKET = {
    new: "new", contacted: "reviewed", replied: "reviewed", no_reply: "reviewed",
    interview_scheduled: "interview", interview_attended: "interview",
    no_show: "interview", evaluated: "interview",
    offer_sent: "offer", offer_accepted: "offer", offer_rejected: "offer", hired: "offer",
    rejected: "rejected", withdrawn: "rejected"
  };
  var REASONS = {
    rejected: ["خبرة غير كافية", "الراتب المتوقع أعلى من الميزانية", "غير مناسب للوظيفة", "تقييم المقابلة ضعيف", "المؤهل غير مطابق", "أخرى"],
    withdrawn: ["قبل وظيفة تانية", "ظروف شخصية", "مكان العمل بعيد", "غيّر رأيه", "أخرى"],
    no_show: ["اعتذر قبل الميعاد", "ظرف طارئ", "قبل وظيفة تانية", "الميعاد مكانش مناسب", "مردش على التأكيد", "أخرى"],
    offer_rejected: ["الراتب أقل من المتوقع", "قبل عرض تاني", "مكان العمل بعيد", "مواعيد العمل مش مناسبة", "مفيش تأمينات/مزايا كافية", "أخرى"]
  };
  var SCORE_FIELDS = [
    ["scoreTechnical", "المهارات الفنية"], ["scoreCommunication", "التواصل"],
    ["scoreExperience", "الخبرة"], ["scoreCulture", "التوافق مع الثقافة"],
    ["scoreProblemSolving", "حل المشكلات"], ["scoreMotivation", "الدافعية"]
  ];

  /* ---------------- helpers ---------------- */
  function esc(v) {
    return String(v === undefined || v === null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function num(v) {
    if (v === "" || v === null || v === undefined) return 0;
    var n = Number(String(v).replace(/[^\d.-]/g, ""));
    return isNaN(n) ? 0 : n;
  }
  function money(v) {
    if (v === "" || v === null || v === undefined) return "";
    var n = num(v);
    if (!n) return "";
    /* خانتين عشريتين دايماً: 65,897.1 و65,897.10 مش نفس الرقم في عين المحاسب */
    return new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + " ج.م";
  }
  var dFmt = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "short", year: "numeric" });
  /* ساعة 24: ar-EG افتراضيًا 12 ساعة («06:58 م») — والقاعدة عندنا 24 */
  var tFmt = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  /* حجب البيانات الحساسة في العروض (الرقم القومي/الحساب البنكي/التأميني) */
  function mask(v) {
    var t = String(v === undefined || v === null ? '' : v).trim();
    if (!t) return '—';
    return t.length <= 4 ? '****' : '****' + t.slice(-4);
  }
  function fmtDate(iso) {
    if (!iso) return "—";
    var d = new Date(iso);
    return isNaN(d.getTime()) ? "—" : dFmt.format(d);
  }
  function fmtDateTime(iso) {
    if (!iso) return "—";
    var d = new Date(iso);
    return isNaN(d.getTime()) ? "—" : dFmt.format(d) + " · " + tFmt.format(d);
  }
  function nowISO() { return new Date().toISOString(); }
  function daysBetween(a, b) {
    var x = new Date(a), y = new Date(b || Date.now());
    if (isNaN(x.getTime())) return 0;
    return Math.max(0, Math.round((y - x) / 86400000));
  }
  function waNumber(phone) {
    var d = String(phone || "").replace(/\D/g, "");
    if (d.indexOf("00") === 0) d = d.slice(2);
    if (d.indexOf("0") === 0) d = "20" + d.slice(1);
    return d;
  }
  function stageLabel(s) { return STAGE_LABEL[s] || s || "—"; }
  function bucketOf(s) { return BUCKET[s] || "new"; }

  function parseNotes(raw) {
    return String(raw || "").split("\n").map(function (l) { return l.trim(); }).filter(Boolean).map(function (line) {
      var m = line.match(/^\[([^\]·]+)·\s*([^\]]+)\]\s*([\s\S]*)$/);
      if (m) return { at: m[1].trim(), author: m[2].trim(), text: m[3].trim() };
      return { at: "", author: "HR", text: line };
    });
  }
  function noteLine(text, author) {
    var d = new Date();
    function p(n) { return n < 10 ? "0" + n : String(n); }
    var stamp = d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
    return "[" + stamp + " · " + (author || "HR") + "] " + text;
  }

  /* ---------------- state ---------------- */
  var S = {
    pin: null, jobs: [], candidates: [], logs: [], schemaVersion: null, caps: {}, navOpen: {},
    view: "overview", sel: null,
    filters: { q: "", job: "", stage: "", tag: "" },
    busy: false, lastSync: null,
    hr: { employees: [], departments: [], attendance: [], leaves: [], settings: [{ key: "company.name", value: "Virginia Olive", label: "اسم الشركة" }, { key: "company.legalLine", value: "", label: "السطر القانوني" }] },
    hrError: null, hrCaps: {}, attDate: null, attTab: "day", payMonth: null, reqFilter: "open"
  };
  try { S.pin = sessionStorage.getItem("masar.dash.pin"); } catch (e) {}
  /* جلسة المستخدم المسمّى: توكن + بياناته. محفوظة في localStorage عشان
     الريفريش ما يطلّعوش برّه. الـ PIN بيفضل في sessionStorage زي ما كان. */
  S.token = null; S.user = null; S.role = "hr_admin";
  var SESSION_KEY = "masar.dash.session";
  function saveSession(token, user) {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify({ token: token, user: user })); } catch (e) {}
  }
  function readSession() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      return (o && o.token) ? o : null;
    } catch (e) { return null; }
  }
  function clearSession() { try { localStorage.removeItem(SESSION_KEY); } catch (e) {} }
  (function restoreSession() {
    var s0 = readSession();
    if (!s0) return;
    S.token = s0.token; S.user = s0.user || null; S.role = (s0.user && s0.user.role) || "employee";
    S.pin = null;
  })();

  /* أي مجموعة في القائمة مسموحة لمين */
  var ROLE_NAV = {
    hr_admin: "*",
    hr_manager: ["home", "people", "org", "recruit", "onboarding", "att", "leaves",
      "perf", "training", "relations", "assets", "reports", "self_service"],
    payroll_officer: ["home", "att", "payroll", "reports", "self_service"],
    recruiter: ["home", "recruit", "reports", "self_service"],
    manager: ["home", "self_service"],
    employee: ["self_service"]
  };
  var ROLE_LABEL = {
    hr_admin: "المالك", hr_manager: "مدير موارد بشرية", payroll_officer: "مسؤول رواتب",
    recruiter: "مسؤول توظيف", manager: "مدير مباشر", employee: "موظف"
  };
  function navAllowed(groupId) {
    var allow = ROLE_NAV[S.role || "hr_admin"];
    if (!allow || allow === "*") return true;
    return allow.indexOf(groupId) >= 0;
  }

  /* ---------------- transport ---------------- */
  function ApiError(code, message) {
    this.name = "ApiError"; this.code = code || "error";
    this.message = message || "حدث خطأ غير متوقع";
  }
  ApiError.prototype = Object.create(Error.prototype);

  function unwrap(data, actionName) {
    if (!data || typeof data !== "object") throw new ApiError("bad", "الخادم رجّع رد غير مفهوم. راجع webAppUrl.");
    if (data.ok !== true) {
      var err = data.error;
      var msg = typeof err === "string" ? err : (err && (err.message || err.error)) || "الخادم رفض الطلب.";
      /* الباك إند القديم بيرد «إجراء غير معروف» — بنقولها بهدوء: النسخة محتاجة تحديث،
         وبنسمّي الإجراء عشان يبقى واضح الشاشة دي بتفتح إيه. مش بنرمي خطأ خام. */
      var unknownAction = msg.indexOf("إجراء غير معروف") >= 0 || msg.indexOf("أمر غير معروف") >= 0;
      if (unknownAction) {
        var act = actionName || (data && data.action) || "";
        msg = "الباك-إند محتاج تحديث: الشاشة دي بتستخدم إجراء مش موجود في النسخة اللي على السيرفر" +
          (act ? " (" + act + ")" : "") +
          ". الصق ملف masar-backend.js الجديد في Apps Script واعمل Deploy → New version، وبعدها الشاشة هتشتغل زي ما هي.";
      }
      throw new ApiError(unknownAction ? "unknown_action" : ((err && err.code) || "server"), msg);
    }
    return data;
  }

  /* طابور طلبات: كل POST يمشي لوحده ورا اللي قبله — مفيش تزاحم على قفل السيرفر */
  var __q = Promise.resolve();
  function isLockErr_(msg) { return /lock timeout|another process was holding the lock/i.test(String(msg || "")); }
  function postOnce(payload) {
    var ctl = null, timer = null;
    try { ctl = new AbortController(); } catch (e) {}
    if (ctl) timer = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 20000);
    var opt = {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload), redirect: "follow"
    };
    if (ctl) opt.signal = ctl.signal;
    return fetch(apiUrl, opt).then(function (r) {
      if (timer) clearTimeout(timer);
      return r.text().then(function (t) {
        try { return unwrap(JSON.parse(t), payload && payload.action); }
        catch (e) {
          if (e instanceof ApiError) throw e;
          throw new ApiError("bad", "الخادم رجّع رد غير مفهوم. راجع webAppUrl.");
        }
      });
    }, function (err) {
      if (timer) clearTimeout(timer);
      if (err && err.name === "AbortError") throw new ApiError("timeout", "السيرفر اتأخر في الرد. جرّب تاني.");
      throw new ApiError("network", "تعذّر الاتصال بالخادم. راجع الإنترنت وحاول تاني.");
    });
  }
  /* طلبات خفيفة (سجل شاشات وغيره) مش بتدخل الطابور ومش بتعطّل الطلبات الحرجة */
  var LIGHT_ACTIONS = { logScreen: 1, readNotification: 1, readAllNotifications: 1 };
  function post(payload) {
    if (payload && LIGHT_ACTIONS[payload.action]) {
      return postOnce(payload).catch(function () { return { ok: true, skipped: true }; });
    }
    var run = function () {
      var attempt = 0;
      function tryOnce() {
        attempt++;
        return postOnce(payload).catch(function (err) {
          if (isLockErr_(err && err.message) && attempt < 3) {
            return new Promise(function (res) { setTimeout(res, 400 + Math.floor(Math.random() * 400)); }).then(tryOnce);
          }
          if (isLockErr_(err && err.message)) throw new ApiError("busy", "السيرفر مشغول، بنعيد المحاولة… جرّب تاني بعد لحظة.");
          throw err;
        });
      }
      return tryOnce();
    };
    var p = __q.then(run, run);
    __q = p.catch(function () {});
    return p;
  }

  /* ---------------- demo store (نفس شكل الباك-إند) ---------------- */
  function seed() {
    var y = new Date().getFullYear();
    function ago(n) { var d = new Date(); d.setDate(d.getDate() - n); return d.toISOString(); }
    var jobs = [
      { id: "job_demo_1", title: "أخصائي موارد بشرية", department: "الموارد البشرية", location: "الإسكندرية",
        type: "دوام كامل", headcount: 2, salaryMin: 12000, salaryMax: 16000, salaryNote: "", status: "open",
        description: "دورة التوظيف كاملة من الإعلان لحد العرض.", requirements: "خبرة سنتين على الأقل، إجادة Excel.",
        customQuestion: "إيه أهم مؤشر بتقيس بيه نجاح التوظيف؟", priority: "urgent", hiringManager: "أ. سامي",
        targetDate: "", approvalStatus: "approved", createdAt: ago(12), updatedAt: ago(1) },
      { id: "job_demo_2", title: "مندوب مبيعات", department: "المبيعات", location: "القاهرة", type: "دوام كامل",
        headcount: 3, salaryMin: 10000, salaryMax: 0, salaryNote: "10,000 + عمولة", status: "open",
        description: "زيارة عملاء التجزئة والجملة.", requirements: "خبرة سنة، رخصة قيادة.",
        customQuestion: "", priority: "normal", approvalStatus: "approved", createdAt: ago(20), updatedAt: ago(3) }
    ];
    function cand(o) {
      var base = {
        email: "", city: "", experienceYears: "", expectedSalary: "", currentSalary: "", source: "فيسبوك",
        education: "بكالوريوس / ليسانس", graduationYear: "", militaryStatus: "", age: "",
        noticePeriod: "أسبوعين", availableStart: "", customAnswer: "", cvUrl: "", cvFileName: "",
        stage: "new", contactAttempts: 0, interviewAt: "", interviewer: "",
        scoreTechnical: 0, scoreCommunication: 0, scoreExperience: 0, scoreCulture: 0,
        scoreProblemSolving: 0, scoreMotivation: 0, recommendation: "", skills: "", tags: "",
        screeningScore: "", screeningNotes: "", talentPool: "", offerApprovalStatus: "", offerApprovedBy: "",
        onboardingStatus: "", onboardingChecklist: "", stageChangedAt: ago(2), evaluationNotes: "",
        offerSalary: "", offerSentAt: "", offerStatus: "", reason: "", notes: "",
        createdAt: ago(4), updatedAt: ago(1)
      };
      Object.keys(o).forEach(function (k) { base[k] = o[k]; });
      return base;
    }
    var candidates = [
      cand({ id: "cand_demo_1", jobId: "job_demo_1", jobTitle: "أخصائي موارد بشرية", name: "محمود عبد الرحمن (تجريبي)",
        phone: "01122334455", email: "mahmoud.demo@example.com", city: "الإسكندرية", age: 28,
        experienceYears: 3, currentSalary: 11900, expectedSalary: 14000, graduationYear: 2016,
        education: "دبلوم دراسات عليا", militaryStatus: "أدى الخدمة", noticePeriod: "شهر",
        skills: "Excel, توظيف, مقابلات", tags: "أولوية, توظيف",
        customAnswer: "زمن الإغلاق وجودة التعيين.", cvFileName: "Mahmoud-CV.pdf",
        stage: "interview_scheduled", interviewAt: ago(-2), interviewer: "أ. سامي – مدير القسم",
        screeningScore: 88, contactAttempts: 1,
        notes: "[" + y + "-12-17 12:00 · HR] أهلاً محمود، شكرًا لتقديمك على وظيفة مندوب مبيعات.\n[" + y + "-12-18 11:00 · المرشح] تمام، متاح." })
    ];
    return { jobs: jobs, candidates: candidates, logs: [
      { id: "log_demo_1", candidateId: "cand_demo_1", candidateName: "محمود عبد الرحمن (تجريبي)",
        jobId: "job_demo_1", type: "application", note: "قدّم على وظيفة أخصائي موارد بشرية", createdAt: ago(4) },
      { id: "log_demo_2", candidateId: "cand_demo_1", candidateName: "محمود عبد الرحمن (تجريبي)",
        jobId: "job_demo_1", type: "stage", note: "تغيّرت الحالة إلى «مقابلة مجدولة»", createdAt: ago(1) }
    ] };
  }
  function demoLoad() {
    var raw = null;
    try { raw = localStorage.getItem(DEMO_KEY); } catch (e) {}
    if (raw) { try { return JSON.parse(raw); } catch (e) {} }
    var s = seed(); demoSave(s); return s;
  }
  function demoSave(s) { try { localStorage.setItem(DEMO_KEY, JSON.stringify(s)); } catch (e) {} }
  function demoLog(s, c, type, note) {
    s.logs.unshift({ id: "log_" + Date.now().toString(36), candidateId: c.id, candidateName: c.name,
      jobId: c.jobId, type: type, note: note, createdAt: nowISO() });
  }

  var DEMO_HR_KEY = "masar.dash.hr.v1";
  function demoHrLoad() {
    var raw = null;
    try { raw = localStorage.getItem(DEMO_HR_KEY); } catch (e) {}
    if (raw) { try { return JSON.parse(raw); } catch (e) {} }
    var d = demoHr();
    demoHrSave(d);
    return d;
  }
  var DEMO_SALARY_KINDS = { basic: "أساسي", housing: "بدل سكن", transport: "بدل انتقال", mobile: "بدل موبايل", variable: "متغير", other: "بند آخر" };
  function demoHrSave(d) { try { localStorage.setItem(DEMO_HR_KEY, JSON.stringify(d)); } catch (e) {} }

  function mergeDemo(a, b) { var o = {}; Object.keys(a || {}).forEach(function (k) { o[k] = a[k]; }); Object.keys(b || {}).forEach(function (k) { o[k] = b[k]; }); return o; }

  function demoHr() {
    var now = new Date();
    var y = now.getFullYear(), mo = now.getMonth();
    function iso(d) { return d.toISOString().slice(0, 10); }
    function monthOf(offset) {
      var d = new Date(y, mo - offset, 1);
      return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2);
    }
    var month = monthOf(0), prev = monthOf(1);
    var depts = [
      { id: "d1", name: "الموارد البشرية" },
      { id: "d2", name: "المبيعات" },
      { id: "d3", name: "التشغيل" },
      { id: "d4", name: "المالية" }
    ];
    var people = [
      ["سلمى فتحي", "أخصائي توظيف", "d1", "2023-02-01", 14500],
      ["أحمد كمال", "محاسب", "d4", "2022-06-15", 16000],
      ["مريم سعيد", "منسق موارد بشرية", "d1", "2024-01-08", 11000],
      ["يوسف عادل", "مسؤول حضور", "d3", "2023-09-03", 9500],
      ["هالة منصور", "مدير مبيعات", "d2", "2021-11-20", 24000],
      ["طارق سامي", "مندوب مبيعات", "d2", "2024-04-02", 8500],
      ["نورهان فؤاد", "مسؤول تشغيل", "d3", "2022-03-14", 12500],
      ["عمر جلال", "مندوب مبيعات", "d2", "2025-02-10", 8000]
    ];
    /* الموظف التجريبي بيحمل نفس أعمدة جدول Employees بالظبط — عشان الكارت
       والقائمة والرواتب والتقارير يعرضوا نفس الأرقام، مفيش خانة فاضية بلا سبب */
    var employees = people.map(function (p, i) {
      var basic = p[4];
      return {
        id: "emp_demo_" + (i + 1), code: "MSR-0" + (10 + i), name: p[0], jobTitle: p[1],
        department: p[2], hireDate: p[3], status: "active",
        phone: "0100000000" + i, email: "emp" + (i + 1) + "@masar.example",
        contractType: "دائم", contractEnd: (y + 1) + "-" + ("0" + ((i % 6) + 1)).slice(-2) + "-28",
        managerId: i === 0 ? "" : "emp_demo_1",
        grade: "G" + ((i % 3) + 1),
        basicSalary: basic,
        allowances: Math.round(basic * 0.15),
        insuranceNo: "INS-" + (1000 + i),
        nationalId: "290010112345" + ("0" + (10 + i)).slice(-2),
        birthDate: (1990 + (i % 8)) + "-0" + ((i % 9) + 1) + "-1" + (i % 9),
        address: "الإسكندرية — عنوان تجريبي",
        shiftId: "", weeklyOff: ""
      };
    });
    var statuses = ["present", "present", "present", "late", "present", "absent", "present", "remote", "leave"];
    var attendance = [];
    var days = Math.min(now.getDate(), 21);
    for (var d = days; d >= 1; d--) {
      var day = new Date(y, mo, d);
      var dow = day.getDay();
      if (dow === 5 || dow === 6) continue;
      employees.forEach(function (e, i) {
        var st = statuses[(d + i) % statuses.length];
        attendance.push({ id: "att_" + d + "_" + i, employeeId: e.id, date: iso(day), status: st,
          checkIn: st === "absent" || st === "leave" ? "" : "09:" + ("0" + ((i * 3 + d) % 50)).slice(-2),
          checkOut: st === "absent" || st === "leave" ? "" : "17:" + ("0" + ((i * 7 + d) % 50)).slice(-2) });
      });
    }
    var leaves = [
      { id: "lv_demo_1", employeeId: "emp_demo_1", type: "annual", fromDate: month + "-20", toDate: month + "-24", days: 5, status: "pending", substituteName: "مريم سعيد", createdAt: month + "-12" },
      { id: "lv_demo_2", employeeId: "emp_demo_3", type: "sick", fromDate: month + "-15", toDate: month + "-16", days: 2, status: "pending", createdAt: month + "-14" },
      { id: "lv_demo_3", employeeId: "emp_demo_4", type: "casual", fromDate: month + "-08", toDate: month + "-08", days: 1, status: "approved", createdAt: month + "-06" },
      { id: "lv_demo_4", employeeId: "emp_demo_6", type: "annual", fromDate: prev + "-25", toDate: prev + "-28", days: 4, status: "approved", createdAt: prev + "-20" }
    ];
    /* بنود المرتب: نفس البنود اللي الشاشة بتقراها، والمسير بيتحسب منها */
    var salaryItems = [];
    employees.forEach(function (e, i) {
      var basic = people[i][4];
      var allow = Math.round(basic * 0.15);
      var housing = Math.round(allow * 0.6), transport = Math.round(allow * 0.3), mobile = allow - housing - transport;
      salaryItems.push({ id: "si_" + e.id + "_1", employeeId: e.id, name: "الراتب الأساسي", kind: "basic", amount: basic, insurable: "1", active: "1", sortOrder: 0 });
      salaryItems.push({ id: "si_" + e.id + "_2", employeeId: e.id, name: "بدل سكن", kind: "housing", amount: housing, insurable: "1", active: "1", sortOrder: 1 });
      salaryItems.push({ id: "si_" + e.id + "_3", employeeId: e.id, name: "بدل انتقال", kind: "transport", amount: transport, insurable: "1", active: "1", sortOrder: 2 });
      salaryItems.push({ id: "si_" + e.id + "_4", employeeId: e.id, name: "بدل موبايل", kind: "mobile", amount: mobile, insurable: "0", active: "1", sortOrder: 3 });
    });
    function demoItemsFor(empId) {
      return salaryItems.filter(function (x) { return String(x.employeeId) === String(empId) && String(x.active) !== "0"; });
    }
    function demoItemTotals(items) {
      var basic = 0, allow = 0, insBase = 0;
      items.forEach(function (it) {
        if (it.kind === "basic") basic += Number(it.amount) || 0; else allow += Number(it.amount) || 0;
        if (String(it.insurable) === "1") insBase += Number(it.amount) || 0;
      });
      return { basic: basic, allowances: allow, gross: basic + allow, insBase: insBase };
    }
    var payroll = [];
    [month, prev].forEach(function (m, mi) {
      employees.forEach(function (e, i) {
        var items = demoItemsFor(e.id);
        var tt = demoItemTotals(items);
        var ded = mi === 0 ? 0 : Math.round(tt.basic * 0.02);
        /* التأمينات على البنود الخاضعة بس، والتكلفة على الشركة = الإجمالي + حصة صاحب العمل */
        var ins = Math.round(tt.insBase * 0.11);
        var employer = Math.round(tt.insBase * 0.1875);
        var tax = Math.round(Math.max(0, (tt.gross - ins - 6000)) * 0.10);
        var martyrs = Math.round(tt.gross * 0.002);
        payroll.push({ id: "pay_" + m + "_" + i, employeeId: e.id, employeeName: e.name, month: m,
          basic: tt.basic, allowances: tt.allowances, overtime: 0, bonus: 0,
          gross: tt.gross, insuranceBase: tt.insBase, employeeInsurance: ins, insurance: ins, employerInsurance: employer,
          tax: tax, martyrsFund: martyrs,
          loanDeduction: 0, absenceDeduction: ded, otherDeductions: 0,
          costToCompany: tt.gross + employer,
          itemsJson: JSON.stringify(items.map(function (it) { return { name: it.name, kind: it.kind, amount: it.amount, insurable: String(it.insurable) === "1" }; })),
          net: tt.gross - ins - tax - martyrs - ded, status: mi === 0 ? "draft" : "paid" });
      });
    });
    var reviews = [
      { id: "rv_demo_1", employeeId: "emp_demo_1", period: "2026-Q3", total: 4.2, status: "final" },
      { id: "rv_demo_2", employeeId: "emp_demo_5", period: "2026-Q3", total: 4.6, status: "final" },
      { id: "rv_demo_3", employeeId: "emp_demo_2", period: "2026-Q2", total: 3.7, status: "final" }
    ];
    var requests = [
      { id: "rq_demo_1", employeeId: "emp_demo_2", subject: "خطاب تعريف للبنك", status: "open", createdAt: month + "-29" },
      { id: "rq_demo_2", employeeId: "emp_demo_4", subject: "سلفة راتب", status: "in_progress", createdAt: month + "-27" },
      { id: "rq_demo_3", employeeId: "emp_demo_3", subject: "تعديل بيانات الحساب", status: "done", createdAt: month + "-20" }
    ];
    var shifts = [
      { id: "sh_demo_1", name: "صباحية", startTime: "09:00", endTime: "17:00", graceMinutes: 15,
        breakStart: "13:00", breakEnd: "14:00", breakMinutes: 60, workDays: "0,1,2,3,4", active: "1" },
      { id: "sh_demo_2", name: "مسائية", startTime: "14:00", endTime: "22:00", graceMinutes: 10,
        breakStart: "18:00", breakEnd: "18:45", breakMinutes: 45, workDays: "0,2,4,6", active: "1" }
    ];
    var permissions = [
      { id: "pm_demo_1", employeeId: "emp_demo_1", employeeName: people[0][0], date: month + "-14", type: "late_arrival",
        fromTime: "09:30", toTime: "10:30", minutes: 60, reason: "ظرف عائلي", status: "pending", createdAt: month + "-13" },
      { id: "pm_demo_2", employeeId: "emp_demo_3", employeeName: people[2][0], date: month + "-09", type: "early_leave",
        fromTime: "15:00", toTime: "17:00", minutes: 120, reason: "موعد طبي", status: "approved",
        decidedBy: "HR", decidedAt: month + "-08", createdAt: month + "-09" }
    ];
    var missions = [
      { id: "ms_demo_1", employeeId: "emp_demo_5", employeeName: people[4][0], scope: "external", destination: "الإسكندرية",
        purpose: "زيارة عميل", fromDate: month + "-18", toDate: month + "-19", days: 2, status: "pending", createdAt: month + "-17" },
      { id: "ms_demo_2", employeeId: "emp_demo_7", employeeName: people[6][0], scope: "internal", destination: "فرع المعادي",
        purpose: "تسليم مستندات", fromDate: month + "-11", toDate: month + "-11", days: 1, status: "approved",
        decidedBy: "HR", decidedAt: month + "-10", createdAt: month + "-11" }
    ];
    var documents = [
      { id: "doc_demo_1", employeeId: "emp_demo_1", type: "contract", title: "عقد العمل", number: "C-2023-014",
        issuedAt: "2023-02-01", expiresAt: (y + 1) + "-02-01", uploadedBy: "HR", createdAt: "2023-02-01" },
      { id: "doc_demo_2", employeeId: "emp_demo_1", type: "id", title: "بطاقة الرقم القومي", number: "2xxxxxxxxxxxx",
        issuedAt: "2022-09-01", expiresAt: month + "-28", uploadedBy: "HR", createdAt: "2022-09-01" },
      { id: "doc_demo_3", employeeId: "emp_demo_2", type: "certificate", title: "شهادة خبرة", issuedAt: "2025-06-01",
        uploadedBy: "HR", createdAt: "2025-06-01" }
    ];
    return {
      ok: true, schemaVersion: 9, employees: employees, departments: depts, attendance: attendance,
      shifts: shifts, permissions: permissions, missions: missions, documents: documents,
      penalties: [
        { id: "pen_demo_1", employeeId: "emp_demo_6", employeeName: people[5][0], type: "warning", status: "approved",
          reason: "تأخير متكرر بدون إذن", amount: 0, action: "إنذار مكتوب",
          effectiveDate: month + "-11", issuedAt: month + "-11", issuedBy: "المالك", createdAt: month + "-11" },
        { id: "pen_demo_2", employeeId: "emp_demo_8", employeeName: people[7][0], type: "deduction", status: "applied",
          reason: "مخالفة تعليمات السلامة", amount: 150, action: "خصم",
          effectiveDate: prev + "-22", issuedAt: prev + "-22", issuedBy: "المالك", createdAt: prev + "-22" }
      ],
      grievances: [
        { id: "grv_demo_1", employeeId: "emp_demo_2", employeeName: people[1][0], subject: "تأخير بدل الانتقال",
          details: "بدل الانتقال اتأخر شهرين.", status: "open", createdAt: month + "-12" },
        { id: "grv_demo_2", employeeId: "emp_demo_7", employeeName: people[6][0], subject: "توزيع الورديات",
          details: "الوردية المسائية اتغيرت بدون إخطار.", status: "accepted", decision: "تمت التسوية مع المدير المباشر",
          decidedBy: "HR", createdAt: prev + "-18" }
      ],
      trainings: [
        { id: "trn_demo_1", title: "أساسيات السلامة والصحة المهنية", provider: "معهد السلامة", mode: "حضوري",
          startDate: month + "-05", endDate: month + "-07", hours: 18, cost: 4500, status: "running" },
        { id: "trn_demo_2", title: "Excel للمحاسبة", provider: "أكاديمية أونلاين", mode: "online",
          startDate: prev + "-10", endDate: prev + "-20", hours: 12, cost: 1800, status: "done" }
      ],
      trainingEnrollments: [
        { id: "enr_demo_1", trainingId: "trn_demo_1", employeeId: "emp_demo_4", employeeName: people[3][0], status: "attended" },
        { id: "enr_demo_2", trainingId: "trn_demo_1", employeeId: "emp_demo_7", employeeName: people[6][0], status: "enrolled" },
        { id: "enr_demo_3", trainingId: "trn_demo_2", employeeId: "emp_demo_2", employeeName: people[1][0], status: "completed", score: 88 }
      ],
      custody: [
        { id: "cus_demo_1", employeeId: "emp_demo_1", employeeName: people[0][0], itemType: "laptop", itemName: "لابتوب Dell 5540",
          serial: "DL-5540-88121", value: 28000, handedAt: "2024-03-01", status: "handed" },
        { id: "cus_demo_2", employeeId: "emp_demo_5", employeeName: people[4][0], itemType: "phone", itemName: "موبايل سامسونج A54",
          serial: "SM-A54-77120", value: 12000, handedAt: "2025-01-15", status: "handed" },
        { id: "cus_demo_3", employeeId: "emp_demo_3", employeeName: people[2][0], itemType: "keys", itemName: "مفاتيح مكتب التشغيل",
          serial: "", value: 0, handedAt: "2024-01-08", returnedAt: "2025-06-30", status: "returned" }
      ],
      onboardingTasks: [
        { id: "onb_demo_1", employeeId: "emp_demo_8", employeeName: people[7][0], task: "توقيع العقد وتسليم صورة البطاقة", owner: "HR", dueDate: month + "-02", done: true },
        { id: "onb_demo_2", employeeId: "emp_demo_8", employeeName: people[7][0], task: "فتح ملف التأمينات", owner: "HR", dueDate: month + "-06", done: false },
        { id: "onb_demo_3", employeeId: "emp_demo_8", employeeName: people[7][0], task: "تسليم اللابتوب والإيميل", owner: "IT", dueDate: month + "-04", done: false },
        { id: "onb_demo_4", employeeId: "emp_demo_6", employeeName: people[5][0], task: "تدريب على نظام المبيعات", owner: "المدير المباشر", dueDate: prev + "-20", done: false }
      ],
      leaves: leaves, payroll: payroll, salaryItems: salaryItems, reviews: reviews, requests: requests, objectives: [],
      leaveTypes: [
        { id: "lt_annual", code: "annual", name: "سنوية", paid: "true", daysPerYear: 21, accrual: "annual", carryoverMax: 7,
          countMode: "working", gender: "any", minDaysPerRequest: 0, maxDaysPerRequest: 0, maxRequestsPerMonth: 0, allowNegative: "false", active: "true" },
        { id: "lt_sick", code: "sick", name: "مرضية", paid: "true", daysPerYear: 15, accrual: "annual", carryoverMax: 0,
          countMode: "working", gender: "any", minDaysPerRequest: 0, maxDaysPerRequest: 0, maxRequestsPerMonth: 0, allowNegative: "false",
          requiresDoc: "true", active: "true" },
        { id: "lt_unpaid", code: "unpaid", name: "بدون راتب", paid: "false", daysPerYear: 0, accrual: "none",
          countMode: "calendar", gender: "any", minDaysPerRequest: 0, maxDaysPerRequest: 30, maxRequestsPerMonth: 2, allowNegative: "true", active: "true" },
        { id: "lt_casual", code: "casual", name: "عارضة", paid: "true", daysPerYear: 6, accrual: "monthly", carryoverMax: 0,
          countMode: "working", gender: "any", minDaysPerRequest: 1, maxDaysPerRequest: 2, maxRequestsPerMonth: 2, allowNegative: "false", active: "true" },
        { id: "lt_maternity", code: "maternity", name: "وضع", paid: "true", daysPerYear: 90, accrual: "none", carryoverMax: 0,
          countMode: "calendar", gender: "female", minDaysPerRequest: 1, maxDaysPerRequest: 90, maxRequestsPerMonth: 1, allowNegative: "false", active: "true" }
      ],
      /* مجموعتان: المكاتب (سنوية/مرضية/بدون راتب) والمصنع (بدون وضع) — مثال للعرض */
      leaveGroups: [
        { id: "lg_office", code: "office", name: "موظفين المكاتب", typeCodes: "annual,sick,casual,unpaid,maternity", active: "true" },
        { id: "lg_field", code: "field", name: "العاملين الميدانيين", typeCodes: "annual,sick,unpaid", active: "true" }
      ],
      lateBrackets: [
        { id: "lb_1", fromMinute: 1, toMinute: 15, formula: "", note: "سماح — بدون خصم", active: "true", sortOrder: 1 },
        { id: "lb_2", fromMinute: 16, toMinute: 30, formula: "minutes * 0.5", note: "نص دقيقة عن كل دقيقة", active: "true", sortOrder: 2 },
        { id: "lb_3", fromMinute: 31, toMinute: 60, formula: "minutes", note: "دقيقة بدقيقة", active: "true", sortOrder: 3 },
        { id: "lb_4", fromMinute: 61, toMinute: 0, formula: "minutes * 2", note: "ضعف المدة", active: "true", sortOrder: 4 }
      ],
      leaveMovements: [
        { id: "lm_1", employeeId: "emp_demo_1", year: String(new Date().getFullYear()), typeCode: "annual", kind: "opening", days: 7, effectiveDate: String(new Date().getFullYear()) + "-01-01", note: "رصيد افتتاحي من 2025" },
        { id: "lm_2", employeeId: "emp_demo_1", year: String(new Date().getFullYear()), typeCode: "annual", kind: "accrual", days: 21, effectiveDate: String(new Date().getFullYear()) + "-01-01", note: "استحقاق السنة" },
        { id: "lm_3", employeeId: "emp_demo_1", year: String(new Date().getFullYear()), typeCode: "annual", kind: "settlement", days: -2, effectiveDate: String(new Date().getFullYear()) + "-03-14", note: "تسوية إدارية معتمدة" },
        { id: "lm_4", employeeId: "emp_demo_1", year: String(new Date().getFullYear()), typeCode: "annual", kind: "leave", days: -5, effectiveDate: String(new Date().getFullYear()) + "-06-02", note: "إجازة معتمدة", refId: "lv_demo_1" }
      ],
      leaveBalances: (employees || []).map(function (e, i) { return { id: "bal_" + e.id, employeeId: e.id, employeeName: e.name, entitled: 21, used: [3, 5, 2, 7, 4, 6, 1, 3][i % 8], carry: 0 }; }),
      holidays: [], approvalSteps: [], loans: [], letters: [], letterTemplates: [],
      reviewCycles: [],
      settings: [{ key: "company.name", value: "شركة الفيافي للصناعات الغذائية", label: "الاسم القانوني" }, { key: "company.nameEn", value: "Virginia Olive", label: "الاسم بالإنجليزي" }, { key: "company.brandName", value: "Virginia Olive", label: "البراند" }, { key: "company.address", value: "", label: "العنوان" }, { key: "company.phone", value: "", label: "التليفون" }, { key: "company.commercialRegister", value: "", label: "السجل التجاري" }, { key: "company.taxId", value: "", label: "الرقم الضريبي" }, { key: "company.insuranceNo", value: "", label: "الرقم التأميني" }, { key: "company.logoUrl", value: "", label: "اللوجو" }, { key: "company.legalLine", value: "", label: "سطر إضافي" }],
      capabilities: { hr: true, payroll: true, performance: true, requests: true, reports: true, auth: true },
      /* نسخة تجريبية من مصفوفة الأدوار اللي الباك-إند بيرجعها في hrData — للعرض بس،
         والشاشة على النسخة المتصلة بتقرا اللي جاي من السيرفر */
      myPermissions: ["*"],
      roleMatrix: {
        myRole: "hr_admin",
        labels: { hr_admin: "المالك", hr_manager: "مدير موارد بشرية", payroll_officer: "مسؤول رواتب", recruiter: "مسؤول توظيف", manager: "مدير مباشر", employee: "موظف" },
        roles: {
          hr_admin: ["*"],
          hr_manager: ["core.read", "recruitment.write", "employees.read", "employees.write", "departments.write",
            "attendance.write", "leaves.write", "leaves.read", "documents.write", "requests.write",
            "performance.write", "performance.read", "letters.write", "letters.read",
            "relations.write", "training.write", "assets.write", "onboarding.write"],
          payroll_officer: ["core.read", "employees.read", "payroll.write", "payroll.run", "payroll.bank", "letters.read"],
          recruiter: ["core.read", "recruitment.write", "employees.read"],
          manager: ["core.read", "employees.read", "leaves.write", "attendance.write", "requests.write"],
          employee: []
        }
      }
    };
  }

  function demoApi(p) {
    return new Promise(function (resolve) {
      setTimeout(function () {
        var s = demoLoad();
        if (p.action === "publicJobs") { resolve({ ok: true, jobs: s.jobs }); return; }
        if (String(p.pin || "") !== String(cfg.demoPin || "1234")) {
          resolve({ ok: false, error: "رقم الدخول غير صحيح." }); return;
        }
        if (p.action === "hrData") { resolve(demoHrLoad()); return; }
        if (p.action === "saveEmployee") {
          var hr = demoHrLoad();
          var emp = p.employee || {};
          if (!emp.name) { resolve({ ok: false, error: "اسم الموظف مطلوب." }); return; }
          if (!String(emp.code || "").trim()) { resolve({ ok: false, error: "كود الموظف مطلوب." }); return; }
          var othersE = (hr.employees || []).filter(function (x) { return String(x.id) !== String(emp.id || ""); });
          var codeDup = othersE.filter(function (x) { return String(x.code || "").trim().toLowerCase() === String(emp.code).trim().toLowerCase(); })[0];
          if (codeDup) { resolve({ ok: false, error: "الكود " + emp.code + " مستخدم بالفعل للموظف " + codeDup.name }); return; }
          var natDup = emp.nationalId ? othersE.filter(function (x) { return String(x.nationalId || "").trim() === String(emp.nationalId).trim(); })[0] : null;
          if (natDup) { resolve({ ok: false, error: "الرقم القومي مسجل بالفعل للموظف " + natDup.name }); return; }
          var softWarn = [];
          var phDup = emp.phone ? othersE.filter(function (x) { return String(x.phone || "").trim() === String(emp.phone).trim(); })[0] : null;
          if (phDup) softWarn.push("الموبايل ده مسجل للموظف " + phDup.name);
          var emDup = emp.email ? othersE.filter(function (x) { return String(x.email || "").trim().toLowerCase() === String(emp.email).trim().toLowerCase(); })[0] : null;
          if (emDup) softWarn.push("الإيميل ده مسجل للموظف " + emDup.name);
          if (emp.id) {
            var found = false;
            var prevEmp = (hr.employees || []).filter(function (x) { return String(x.id) === String(emp.id); })[0] || {};
            var oldGroupCode = String(prevEmp.leaveGroupCode || "");
            hr.employees = (hr.employees || []).map(function (x) { if (x.id === emp.id) { found = true; emp.updatedAt = nowISO(); return emp; } return x; });
            if (!found) hr.employees.push(emp);
            /* تغيير المجموعة وسط السنة: الأنواع الجديدة بتاخد جزء السنة اللي فات */
            if (String(emp.leaveGroupCode || "") !== oldGroupCode) {
              var newGrp = (hr.leaveGroups || []).filter(function (g) { return String(g.code) === String(emp.leaveGroupCode); })[0];
              var oldGrp = (hr.leaveGroups || []).filter(function (g) { return String(g.code) === oldGroupCode; })[0];
              if (newGrp) {
                var oldCodes = String(oldGrp ? oldGrp.typeCodes : "").split(",").map(function (x) { return String(x).trim(); });
                var nowD = new Date();
                var monthsElapsed = nowD.getMonth();
                String(newGrp.typeCodes || "").split(",").map(function (x) { return String(x).trim(); }).filter(Boolean).forEach(function (code) {
                  if (oldCodes.indexOf(code) >= 0) return;
                  var ty = (hr.leaveTypes || []).filter(function (t) { return String(t.code) === code; })[0];
                  if (!ty) return;
                  var days = Math.round((Number(ty.daysPerYear) || 0) / 12 * monthsElapsed * 100) / 100;
                  if (!days) return;
                  var ref = "gswitch:" + nowD.getFullYear() + ":" + code;
                  var dupG = (hr.leaveMovements || []).some(function (m) { return String(m.employeeId) === String(emp.id) && String(m.refId) === ref; });
                  if (dupG) return;
                  upsert(hr.leaveMovements = hr.leaveMovements || [], {
                    employeeId: emp.id, year: String(nowD.getFullYear()), typeCode: code, kind: "accrual", days: days,
                    effectiveDate: nowD.toISOString().slice(0, 10), note: "استحقاق جزئي بعد تغيير المجموعة", refId: ref
                  }, "lm_");
                  softWarn.push("اتسجل استحقاق جزئي لبند " + code);
                });
              }
            }
          } else {
            emp.id = "emp_" + Date.now().toString(36) + Math.floor(Math.random() * 1000);
            emp.code = emp.code || "MSR-" + String((hr.employees || []).length + 1).padStart(3, "0");
            emp.createdAt = nowISO();
            hr.employees = (hr.employees || []).concat([emp]);
          }
          demoHrSave(hr);
          resolve({ ok: true, employee: emp, warnings: softWarn });
          return;
        }
        if (p.action === "savePenalty") {
          var hp = demoHrLoad();
          var pen = p.penalty || {};
          if (!pen.employeeId) { resolve({ ok: false, error: "الموظف مطلوب" }); return; }
          if (!pen.reason) { resolve({ ok: false, error: "سبب الجزاء مطلوب" }); return; }
          var empP = (hp.employees || []).filter(function (x) { return String(x.id) === String(pen.employeeId); })[0];
          if (!empP) { resolve({ ok: false, error: "الموظف مش موجود" }); return; }
          pen.employeeName = empP.name || "";
          pen.amount = Number(pen.amount || 0);
          pen.updatedAt = nowISO();
          hp.penalties = hp.penalties || [];
          if (pen.id) {
            hp.penalties = hp.penalties.map(function (x) { return String(x.id) === String(pen.id) ? pen : x; });
          } else {
            pen.id = "pen_" + Date.now().toString(36);
            pen.createdAt = pen.updatedAt;
            pen.issuedBy = pen.issuedBy || "المالك";
            hp.penalties.unshift(pen);
          }
          demoHrSave(hp);
          resolve({ ok: true, penalty: pen });
          return;
        }
        if (p.action === "deletePenalty") {
          var hp2 = demoHrLoad();
          hp2.penalties = (hp2.penalties || []).filter(function (x) { return String(x.id) !== String(p.id); });
          demoHrSave(hp2);
          resolve({ ok: true });
          return;
        }
        /* ---- v10 في الوضع التجريبي: نفس أشكال الرد بتاعة الباك-إند ---- */
        var V10 = {
          saveGrievance: ["grievances", "grievance"], decideGrievance: ["grievances", "grievance"],
          saveTraining: ["trainings", "training"], enrollTraining: ["trainingEnrollments", "enrollment"],
          setEnrollmentStatus: ["trainingEnrollments", "enrollment"],
          saveCustody: ["custody", "custody"], returnCustody: ["custody", "custody"],
          saveOnboardingTask: ["onboardingTasks", "task"]
        };
        if (V10[p.action]) {
          var hv = demoHrLoad();
          var key = V10[p.action][0];
          if (p.action === "enrollTraining") {
            var tid = (p.enrollment || {}).trainingId;
            if (!tid || !(hv.trainings || []).some(function (x) { return String(x.id) === String(tid); })) {
              resolve({ ok: false, error: "البرنامج مش موجود" }); return;
            }
          }
          hv[key] = hv[key] || [];
          var empOf = function (id) {
            var e = (hv.employees || []).filter(function (x) { return String(x.id) === String(id); })[0];
            return e ? e.name : "";
          };
          if (p.action === "decideGrievance" || p.action === "returnCustody") {
            var one = hv[key].filter(function (x) { return String(x.id) === String(p.id); })[0];
            if (!one) { resolve({ ok: false, error: "السجل مش موجود" }); return; }
            if (p.action === "decideGrievance") { one.status = p.decision; one.decision = p.note || ""; one.decidedBy = "المالك"; one.decidedAt = nowISO(); }
            else { one.status = "returned"; one.returnedAt = nowISO().slice(0, 10); }
            one.updatedAt = nowISO();
            demoHrSave(hv); resolve({ ok: true }); return;
          }
          if (p.action === "setEnrollmentStatus") {
            var en0 = hv[key].filter(function (x) { return String(x.id) === String(p.id); })[0];
            if (!en0) { resolve({ ok: false, error: "الترشيح مش موجود" }); return; }
            en0.status = p.status;
            if (p.score !== undefined && p.score !== "") en0.score = Number(p.score);
            if (p.certificateUrl) en0.certificateUrl = p.certificateUrl;
            if (p.status === "completed") en0.completedAt = nowISO();
            en0.updatedAt = nowISO();
            demoHrSave(hv); resolve({ ok: true }); return;
          }
          var obj = p[V10[p.action][1]] || {};
          var needsEmp = p.action !== "saveTraining";
          if (needsEmp && !obj.employeeId) { resolve({ ok: false, error: "الموظف مطلوب" }); return; }
          if (needsEmp) obj.employeeName = empOf(obj.employeeId);
          obj.updatedAt = nowISO();
          if (obj.id) {
            hv[key] = hv[key].map(function (x) { return String(x.id) === String(obj.id) ? obj : x; });
          } else {
            obj.id = key.slice(0, 3) + "_" + Date.now().toString(36);
            obj.createdAt = obj.updatedAt;
            if (p.action === "saveGrievance") obj.status = obj.status || "open";
            if (p.action === "saveCustody") { obj.status = obj.status || "handed"; obj.handedAt = obj.handedAt || nowISO().slice(0, 10); }
            if (p.action === "saveTraining") obj.status = obj.status || "planned";
            if (p.action === "enrollTraining") obj.status = obj.status || "nominated";
            if (p.action === "saveOnboardingTask") { obj.done = String(obj.done) === "true" || obj.done === true; if (obj.done) obj.doneAt = nowISO().slice(0, 10); }
            hv[key].unshift(obj);
          }
          demoHrSave(hv); resolve({ ok: true }); return;
        }
        if (p.action === "saveDocument") {
          var hdoc = demoHrLoad();
          var doc = p.document || {};
          if (!doc.title) { resolve({ ok: false, error: "عنوان المستند مطلوب" }); return; }
          if (doc.id) {
            hdoc.documents = (hdoc.documents || []).map(function (x) { return x.id === doc.id ? doc : x; });
          } else {
            doc.id = "doc_" + Date.now().toString(36);
            doc.createdAt = nowISO();
            hdoc.documents = (hdoc.documents || []).concat([doc]);
          }
          demoHrSave(hdoc);
          resolve({ ok: true, document: doc });
          return;
        }
        if (p.action === "deleteDocument") {
          var hdel = demoHrLoad();
          hdel.documents = (hdel.documents || []).filter(function (x) { return x.id !== p.id; });
          demoHrSave(hdel);
          resolve({ ok: true });
          return;
        }
        if (p.action === "saveShift") {
          var hs = demoHrLoad();
          var sh = p.shift || {};
          if (!sh.name) { resolve({ ok: false, error: "اسم الوردية مطلوب" }); return; }
          if (sh.id) { hs.shifts = (hs.shifts || []).map(function (x) { return x.id === sh.id ? sh : x; }); }
          else { sh.id = "sh_" + Date.now().toString(36); hs.shifts = (hs.shifts || []).concat([sh]); }
          demoHrSave(hs);
          resolve({ ok: true, shift: sh });
          return;
        }
        if (p.action === "deleteShift") {
          var hsd = demoHrLoad();
          hsd.shifts = (hsd.shifts || []).filter(function (x) { return x.id !== p.id; });
          demoHrSave(hsd);
          resolve({ ok: true });
          return;
        }
        if (p.action === "savePermission" || p.action === "saveMission") {
          var hp = demoHrLoad();
          var isPerm = p.action === "savePermission";
          var rec = (isPerm ? p.permission : p.mission) || {};
          var key = isPerm ? "permissions" : "missions";
          if (rec.id) {
            hp[key] = (hp[key] || []).map(function (x) { return x.id === rec.id ? x : x; });
            hp[key] = (hp[key] || []).map(function (x) { return x.id === rec.id ? Object.assign({}, x, rec) : x; });
          } else {
            rec.id = (isPerm ? "pm_" : "ms_") + Date.now().toString(36);
            rec.createdAt = nowISO();
            hp[key] = (hp[key] || []).concat([rec]);
          }
          demoHrSave(hp);
          resolve({ ok: true, record: rec });
          return;
        }
        if (p.action === "decidePermission" || p.action === "decideMission") {
          var hd2 = demoHrLoad();
          var isP = p.action === "decidePermission";
          var k2 = isP ? "permissions" : "missions";
          var target = (hd2[k2] || []).filter(function (x) { return x.id === p.id; })[0];
          if (!target) { resolve({ ok: false, error: "الطلب غير موجود" }); return; }
          target.status = p.decision;
          target.decidedBy = p.by || "HR";
          target.decidedAt = nowISO();
          hd2[k2] = (hd2[k2] || []).map(function (x) { return x.id === target.id ? target : x; });
          if (p.decision === "approved") {
            var days = 1, dates = [];
            if (isP) { dates = [String(target.date).slice(0, 10)]; }
            else {
              var a = new Date(String(target.fromDate).slice(0, 10) + "T00:00:00Z").getTime();
              var b = new Date(String(target.toDate || target.fromDate).slice(0, 10) + "T00:00:00Z").getTime();
              days = Math.min(31, Math.max(1, Math.round((b - a) / 86400000) + 1));
              for (var i = 0; i < days; i++) dates.push(new Date(a + i * 86400000).toISOString().slice(0, 10));
            }
            dates.forEach(function (dt) {
              hd2.attendance = (hd2.attendance || []).filter(function (r) { return !(r.employeeId === target.employeeId && String(r.date).slice(0, 10) === dt); });
              hd2.attendance.push({ id: "att_" + dt + "_" + target.employeeId, employeeId: target.employeeId, date: dt,
                status: isP ? "permission" : "mission", note: isP ? "إذن" : "مأمورية" });
            });
          }
          demoHrSave(hd2);
          resolve({ ok: true, record: target });
          return;
        }
        if (p.action === "deleteEmployee" || p.action === "archiveEmployee" || p.action === "restoreEmployee") {
          var hd = demoHrLoad();
          var want = p.action === "restoreEmployee" ? "active" : "ended";
          var found = null;
          (hd.employees || []).forEach(function (x) {
            if (String(x.id) === String(p.id) || String(x.code) === String(p.id)) { x.status = want; found = x; }
          });
          demoHrSave(hd);
          resolve({ ok: true, employee: found });
          return;
        }
        if (p.action === "adminData") {
          resolve({ ok: true, jobs: s.jobs, candidates: s.candidates, logs: s.logs,
            schemaVersion: 2, capabilities: {} });
          return;
        }
        if (p.action === "saveCandidate") {
          var c = p.candidate || {};
          var i = -1;
          s.candidates.forEach(function (x, idx) { if (x.id === c.id) i = idx; });
          if (i < 0) { resolve({ ok: false, error: "المرشح غير موجود." }); return; }
          var old = s.candidates[i];
          if (c.stage === "offer_sent" && old.stage !== "offer_sent" && c.offerApprovalStatus !== "approved") {
            resolve({ ok: false, error: "اعتماد العرض مطلوب قبل إرساله." }); return;
          }
          c.updatedAt = nowISO();
          if (old.stage !== c.stage) {
            c.stageChangedAt = nowISO();
            demoLog(s, c, "stage", "تغيّرت الحالة من «" + stageLabel(old.stage) + "» إلى «" + stageLabel(c.stage) + "»");
          }
          s.candidates[i] = c;
          demoSave(s);
          resolve({ ok: true, candidate: c });
          return;
        }
        if (p.action === "saveJob") {
          var j = p.job || {};
          if (j.id) {
            var idx = -1;
            s.jobs.forEach(function (x, k) { if (x.id === j.id) idx = k; });
            if (idx < 0) { resolve({ ok: false, error: "الوظيفة غير موجودة." }); return; }
            j.createdAt = s.jobs[idx].createdAt; j.updatedAt = nowISO();
            s.jobs[idx] = j;
          } else {
            j.id = "job_" + Date.now().toString(36); j.createdAt = nowISO(); j.updatedAt = nowISO();
            s.jobs.unshift(j);
          }
          demoSave(s); resolve({ ok: true, job: j }); return;
        }
        if (p.action === "deleteJob") {
          s.jobs = s.jobs.filter(function (x) { return x.id !== p.id; });
          demoSave(s); resolve({ ok: true }); return;
        }
        if (p.action === "deleteCandidate") {
          s.candidates = s.candidates.filter(function (x) { return x.id !== p.id; });
          demoSave(s); resolve({ ok: true }); return;
        }
        if (p.action === "saveObjective") {
          var ho = demoHrLoad();
          ho.objectives = ho.objectives || [];
          var ob = p.objective || {};
          if (!ob.employeeId) { resolve({ ok: false, error: "اختار الموظف." }); return; }
          if (!ob.title) { resolve({ ok: false, error: "اكتب الهدف." }); return; }
          if (ob.id) {
            var oh = null;
            ho.objectives = ho.objectives.map(function (x) { if (String(x.id) === String(ob.id)) { oh = x = Object.assign(x, ob); } return x; });
            if (!oh) { resolve({ ok: false, error: "الهدف مش موجود." }); return; }
          } else {
            ob.id = "obj_" + Date.now().toString(36);
            ob.createdAt = nowISO();
            ho.objectives = ho.objectives.concat([ob]);
          }
          demoHrSave(ho);
          resolve({ ok: true, objective: ob });
          return;
        }
        if (p.action === "deleteObjective") {
          var hd = demoHrLoad();
          hd.objectives = (hd.objectives || []).filter(function (x) { return String(x.id) !== String(p.id); });
          demoHrSave(hd);
          resolve({ ok: true });
          return;
        }
        if (p.action === "uploadLogo") {
          var hl2 = demoHrLoad();
          var du = String(p.dataUrl || "");
          if (!/^data:image\//.test(du)) { resolve({ ok: false, error: "الملف مش صورة صالحة (PNG أو JPG)." }); return; }
          hl2.settings = (hl2.settings || []).filter(function (x) { return String(x.key) !== "company.logoUrl"; })
            .concat([{ key: "company.logoUrl", value: du, label: "اللوجو" }]);
          demoHrSave(hl2);
          resolve({ ok: true, url: du });
          return;
        }
        if (p.action === "importAttendance") {
          var hi = demoHrLoad();
          hi.attendance = hi.attendance || [];
          var rowsIn = (p.rows || []).slice(0, 1000);
          var byIdD = {}, byCodeD = {};
          (hi.employees || []).forEach(function (e) { byIdD[String(e.id)] = e; if (e.code) byCodeD[String(e.code).toLowerCase()] = e; });
          var existD = {};
          hi.attendance.forEach(function (r) { existD[String(r.employeeId) + "|" + String(r.date).slice(0, 10)] = 1; });
          var seenD = {}, addedD = 0, skipD = 0, failD = 0, failsD = [];
          rowsIn.forEach(function (row, i) {
            var line = row.line || (i + 1);
            var code = String(row.code || "").trim();
            var emp = byIdD[String(row.employeeId || "")] || byCodeD[code.toLowerCase()] || null;
            var date = String(row.date || "").slice(0, 10);
            var status = String(row.status || "present");
            var reason = "";
            if (!emp) reason = "الكود مش مطابق لموظف: " + (code || "—");
            else if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) reason = "تاريخ غير صحيح: " + (date || "—");
            else if (existD[emp.id + "|" + date]) reason = "مسجل قبل كده — اتخطى";
            else if (seenD[emp.id + "|" + date]) reason = "مكرر جوه نفس الملف — اتخطى";
            if (reason) {
              if (reason.indexOf("اتخطى") >= 0) skipD++;
              else { failD++; failsD.push({ line: line, code: code, date: date, reason: reason }); }
              return;
            }
            seenD[emp.id + "|" + date] = 1;
            hi.attendance.push({ id: "att_" + Date.now().toString(36) + addedD, employeeId: emp.id, date: date,
              status: status, checkIn: row.checkIn || "", checkOut: row.checkOut || "", source: p.source || "import" });
            addedD++;
          });
          demoHrSave(hi);
          resolve({ ok: true, added: addedD, skipped: skipD, failed: failD, failures: failsD, received: rowsIn.length });
          return;
        }
        if (p.action === "saveAttendance") {
          var ha = demoHrLoad();
          var rec = p.record || {};
          if (!rec.employeeId) { resolve({ ok: false, error: "الموظف مطلوب" }); return; }
          if (!rec.date) { resolve({ ok: false, error: "التاريخ مطلوب" }); return; }
          ha.attendance = ha.attendance || [];
          var hitA = null;
          ha.attendance = ha.attendance.map(function (x) {
            if (String(x.employeeId) === String(rec.employeeId) && String(x.date).slice(0, 10) === String(rec.date).slice(0, 10)) { hitA = x; return mergeDemo(x, rec); }
            return x;
          });
          if (!hitA) {
            rec.id = "att_" + Date.now().toString(36) + Math.floor(Math.random() * 1000);
            ha.attendance.push(rec);
          }
          demoHrSave(ha);
          resolve({ ok: true, record: rec });
          return;
        }
        if (p.action === "saveLeave") {
          var hl = demoHrLoad();
          hl.leaves = hl.leaves || [];
          var lv = p.leave || {};
          if (lv.id && p.decision) {
            var hit = null;
            hl.leaves = hl.leaves.map(function (x) {
              if (String(x.id) !== String(lv.id)) return x;
              hit = x;
              x.status = p.decision === "rejected" ? "rejected" : (x.stage === "manager" ? "approved" : (x.status === "pending" || x.stage === "hr" ? "approved" : x.status));
              if (p.decision !== "rejected" && x.status !== "approved") x.stage = "hr";
              x.decidedAt = nowISO();
              return x;
            });
            if (!hit) { resolve({ ok: false, error: "الطلب مش موجود." }); return; }
            demoHrSave(hl);
            resolve({ ok: true, leave: hit });
            return;
          }
          if (!lv.fromDate || !lv.toDate) { resolve({ ok: false, error: "اختار تاريخ البداية والنهاية." }); return; }
          if (String(lv.toDate) < String(lv.fromDate)) { resolve({ ok: false, error: "تاريخ النهاية قبل البداية." }); return; }
          if (!lv.employeeId) { resolve({ ok: false, error: "اختار الموظف." }); return; }
          lv.id = lv.id || "lv_" + Date.now().toString(36);
          lv.status = "pending";
          lv.stage = "manager";
          lv.createdAt = lv.createdAt || nowISO();
          hl.leaves = hl.leaves.concat([lv]);
          demoHrSave(hl);
          resolve({ ok: true, leave: lv });
          return;
        }
        /* ---- إجراءات بتناديها الواجهة في الوضع التجريبي ----
           كل واحد بيتحقق من مدخلاته وبيغيّر المخزن، ويرجّع نفس الشكل اللي
           الباك-إند بيرجّعه. مفيش نجاح افتراضي: اللي مش هنا بيرجع خطأ صريح. */
        var hw = demoHrLoad();
        function need(cond, msg) { if (!cond) { resolve({ ok: false, error: msg }); return false; } return true; }
        function upsert(list, item, prefix) {
          if (!item.id) { item.id = prefix + Date.now().toString(36); item.createdAt = nowISO(); list.push(item); }
          else { list = list.map(function (x) { return String(x.id) === String(item.id) ? Object.assign(x, item) : x; }); }
          return item;
        }

        function bsYearOf(d) { return String(d || new Date().toISOString()).slice(0, 4); }

        /* أي تعديل على بنود موظف بيعيد حساب سطور مرتبه في الديمو، عشان الجدول ما يفضلش على أرقام قديمة */
        function recalcPayrollFromItems(hw, empId) {
          (hw.payroll || []).forEach(function (line) {
            if (String(line.employeeId) !== String(empId)) return;
            var items = (hw.salaryItems || []).filter(function (x) { return String(x.employeeId) === String(empId) && String(x.active) !== "0"; });
            if (!items.length) return;
            var basic = 0, allow = 0, insBase = 0;
            items.forEach(function (it) {
              if (it.kind === "basic") basic += Number(it.amount) || 0; else allow += Number(it.amount) || 0;
              if (String(it.insurable) === "1") insBase += Number(it.amount) || 0;
            });
            var gross = basic + allow;
            var ded = line.status === "paid" ? Math.round(basic * 0.02) : 0;
            var ins = Math.round(insBase * 0.11);
            var employer = Math.round(insBase * 0.1875);
            var tax = Math.round(Math.max(0, (gross - ins - 6000)) * 0.10);
            var martyrs = Math.round(gross * 0.002);
            line.basic = basic; line.allowances = allow; line.gross = gross;
            line.insuranceBase = insBase; line.employeeInsurance = ins; line.insurance = ins;
            line.employerInsurance = employer; line.tax = tax; line.martyrsFund = martyrs;
            line.absenceDeduction = ded; line.costToCompany = gross + employer;
            line.itemsJson = JSON.stringify(items.map(function (it) { return { name: it.name, kind: it.kind, amount: it.amount, insurable: String(it.insurable) === "1" }; }));
            line.net = gross - ins - tax - martyrs - ded;
          });
        }
        switch (p.action) {
          case "listNotifications": resolve({ ok: true, notifications: hw.notifications || [] }); return;
          case "auditList": resolve({ ok: true, rows: hw.audit || [] }); return;
          case "expiryAlerts": resolve({ ok: true, alerts: hw.alerts || [] }); return;
          case "runExpiryNotices": resolve({ ok: true, sent: 0 }); return;
          case "payrollSettings": resolve({ ok: true, settings: hw.payrollSettings || {} }); return;
          case "leavePolicy": resolve({ ok: true, policy: hw.leavePolicy || {} }); return;
          case "payslip": {
            var ps = (hw.payroll || []).filter(function (x) { return String(x.id) === String(p.id); })[0];
            if (!need(ps, "كشف الراتب مش موجود.")) return;
            resolve({ ok: true, payslip: ps }); return;
          }
          case "bankFile": {
            var bf = (hw.payroll || []).map(function (x) { return { employeeName: x.employeeName, net: x.net, bank: x.bank || "" }; });
            if (!need(bf.length, "مفيش رواتب متحسوبة الشهر ده.")) return;
            resolve({ ok: true, file: { name: "bank-" + (p.month || "month") + ".csv", rows: bf } }); return;
          }
          case "saveSettings":
            if (!need(p.settings && typeof p.settings === "object", "مفيش إعدادات تتحفظ.")) return;
            hw.settings = Object.assign({}, hw.settings || {}, p.settings); demoHrSave(hw);
            resolve({ ok: true, settings: hw.settings }); return;
          case "saveDepartment": {
            var dep = p.department || {};
            if (!need(dep.name, "اكتب اسم الإدارة.")) return;
            upsert(hw.departments = hw.departments || [], dep, "dep_"); demoHrSave(hw);
            resolve({ ok: true, department: dep }); return;
          }
          case "deleteDepartment":
            if (!need(p.id, "مفيش إدارة محددة.")) return;
            hw.departments = (hw.departments || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true }); return;
          case "saveHoliday": {
            var hol = p.holiday || {};
            if (!need(hol.name, "اكتب اسم العطلة.")) return;
            if (!need(hol.date, "اختار تاريخ العطلة.")) return;
            upsert(hw.holidays = hw.holidays || [], hol, "hol_"); demoHrSave(hw);
            resolve({ ok: true, holiday: hol }); return;
          }
          case "deleteHoliday":
            if (!need(p.id, "مفيش عطلة محددة.")) return;
            hw.holidays = (hw.holidays || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true }); return;
          case "saveLeaveType": {
            var lt = p.type || {};
            if (!need(lt.name, "اكتب اسم نوع الإجازة.")) return;
            upsert(hw.leaveTypes = hw.leaveTypes || [], lt, "lt_"); demoHrSave(hw);
            resolve({ ok: true, type: lt }); return;
          }
          case "deleteLeaveType":
            if (!need(p.id, "مفيش نوع محدد.")) return;
            hw.leaveTypes = (hw.leaveTypes || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true }); return;
          case "assignLeaveGroup": {
            var idsA = Array.isArray(p.employeeIds) ? p.employeeIds : [];
            if (!idsA.length) { resolve({ ok: false, error: "اختار موظف واحد على الأقل" }); return; }
            var movedA = 0;
            hw.employees = (hw.employees || []).map(function (e) {
              if (idsA.indexOf(e.id) < 0) return e;
              movedA++;
              return Object.assign({}, e, { leaveGroupCode: String(p.groupCode || "") });
            });
            demoHrSave(hw); resolve({ ok: true, moved: movedA }); return;
          }
          case "runMonthlyAccrual": {
            var accMonth = String(p.month || (D.thisMonthISO ? D.thisMonthISO() : new Date().toISOString().slice(0, 7)));
            var accMade = 0;
            (hw.leaveTypes || []).filter(function (ty) { return String(ty.accrual) === "monthly"; }).forEach(function (ty) {
              var amt = Math.round((Number(ty.daysPerYear) || 0) / 12 * 100) / 100;
              if (!amt) return;
              (hw.employees || []).forEach(function (e) {
                var ref = "accr:" + accMonth + ":" + ty.code;
                var dup = (hw.leaveMovements || []).some(function (m) { return String(m.employeeId) === String(e.id) && String(m.refId) === ref; });
                if (dup) return;
                upsert(hw.leaveMovements = hw.leaveMovements || [], {
                  employeeId: e.id, year: accMonth.slice(0, 4), typeCode: ty.code, kind: "accrual",
                  days: amt, effectiveDate: accMonth + "-01", note: "استحقاق شهري", refId: ref
                }, "lm_");
                accMade++;
              });
            });
            demoHrSave(hw); resolve({ ok: true, created: accMade, month: accMonth }); return;
          }
          case "lateBrackets":
            resolve({ ok: true, brackets: hw.lateBrackets || [] }); return;
          case "saveLateBracket": {
            var lb = p.bracket || {};
            if (!need(Number(lb.fromMinute), "من دقيقة مطلوبة.")) return;
            upsert(hw.lateBrackets = hw.lateBrackets || [], lb, "lb_");
            demoHrSave(hw); resolve({ ok: true, bracket: lb }); return;
          }
          case "deleteLateBracket":
            hw.lateBrackets = (hw.lateBrackets || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true }); return;
          case "balanceStatement": {
            var bsYear = String(p.year || new Date().getFullYear());
            var rows = (hw.leaveMovements || []).filter(function (m) {
              return String(m.employeeId) === String(p.employeeId) && String(m.year) === bsYear && String(m.typeCode) === String(p.typeCode);
            }).sort(function (a, b) { return String(a.effectiveDate).localeCompare(String(b.effectiveDate)); });
            var run = 0;
            var labels = { opening: "رصيد افتتاحي", accrual: "استحقاق", carryover: "مرحّل من السنة السابقة", settlement: "تسوية", leave: "إجازة مخصومة" };
            var lines = rows.map(function (m) {
              run += Number(m.days) || 0;
              return { id: m.id, date: m.effectiveDate, kind: m.kind, kindLabel: labels[m.kind] || m.kind, days: Number(m.days) || 0, note: m.note || "", balance: run };
            });
            var sum = { opening: 0, accrual: 0, carryover: 0, settlement: 0, leave: 0, total: 0 };
            rows.forEach(function (m) { sum[m.kind] = (sum[m.kind] || 0) + (Number(m.days) || 0); sum.total += Number(m.days) || 0; });
            var empRow = (hw.employees || []).filter(function (e) { return String(e.id) === String(p.employeeId); })[0] || {};
            resolve({ ok: true, employeeId: p.employeeId, employeeName: empRow.name || "", year: bsYear, typeCode: p.typeCode,
              typeName: p.typeCode, lines: lines, summary: sum, available: Math.round(sum.total * 100) / 100 });
            return;
          }
          case "saveLeaveMovement": {
            var mv = p.movement || {};
            if (!need(mv.employeeId, "اختار الموظف.")) return;
            if (!need(Number(mv.days), "الأيام مطلوبة.")) return;
            var mvRow = Object.assign({}, mv, { days: Number(mv.days), year: String(mv.year || bsYearOf(mv.effectiveDate)) });
            upsert(hw.leaveMovements = hw.leaveMovements || [], mvRow, "lm_");
            demoHrSave(hw); resolve({ ok: true, movement: mvRow }); return;
          }
          case "deleteLeaveMovement": {
            var dm = (hw.leaveMovements || []).filter(function (x) { return String(x.id) === String(p.id); })[0];
            if (dm && String(dm.kind) === "leave") { resolve({ ok: false, error: "حركة الإجازة بتتعدل من الطلب نفسه." }); return; }
            for (var mi = (hw.leaveMovements || []).length - 1; mi >= 0; mi--) {
              if (String(hw.leaveMovements[mi].id) === String(p.id)) hw.leaveMovements.splice(mi, 1);
            }
            demoHrSave(hw); resolve({ ok: true }); return;
          }
          case "seedLeaveMovements": {
            var made = 0;
            (hw.leaveBalances || []).forEach(function (b) {
              var exists = (hw.leaveMovements || []).some(function (m) {
                return String(m.employeeId) === String(b.employeeId) && String(m.typeCode) === String(b.typeCode) && String(m.year) === bsYearOf(null);
              });
              if (exists) return;
              upsert(hw.leaveMovements = hw.leaveMovements || [], {
                employeeId: b.employeeId, year: bsYearOf(null), typeCode: b.typeCode, kind: "opening",
                days: Number(b.entitled) || 0, effectiveDate: bsYearOf(null) + "-01-01", note: "رصيد افتتاحي مرحّل"
              }, "lm_");
              made++;
            });
            demoHrSave(hw); resolve({ ok: true, created: made }); return;
          }
          case "leaveGroups":
            resolve({ ok: true, groups: hw.leaveGroups || [], types: hw.leaveTypes || [] }); return;
          case "saveLeaveGroup": {
            var lg = p.group || {};
            if (!need(lg.name, "اكتب اسم المجموعة.")) return;
            if (!need(lg.code, "اكتب كود المجموعة.")) return;
            var lgCodes = Array.isArray(lg.typeCodes) ? lg.typeCodes : String(lg.typeCodes || "").split(",");
            if (!lgCodes.filter(Boolean).length) { resolve({ ok: false, error: "اختار نوع واحد على الأقل." }); return; }
            upsert(hw.leaveGroups = hw.leaveGroups || [], lg, "lg_"); demoHrSave(hw);
            resolve({ ok: true, group: lg }); return;
          }
          case "deleteLeaveGroup": {
            var lgUsed = (hw.employees || []).filter(function (e) {
              var g = (hw.leaveGroups || []).filter(function (x) { return String(x.id) === String(p.id); })[0];
              return g && String(e.leaveGroupCode) === String(g.code);
            }).length;
            if (lgUsed) { resolve({ ok: false, error: "المجموعة مستخدمة عند " + D.pl(lgUsed, "موظف") + " — انقلهم الأول." }); return; }
            hw.leaveGroups = (hw.leaveGroups || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true }); return;
          }
          case "generateBalances":
            hw.leaveBalances = (hw.employees || []).map(function (e) { return { id: "bal_" + e.id, employeeId: e.id, employeeName: e.name, entitled: 21, used: 0 }; });
            demoHrSave(hw); resolve({ ok: true, balances: hw.leaveBalances }); return;
          case "adjustBalance": {
            if (!need(p.balance && p.balance.employeeId, "اختار الموظف.")) return;
            upsert(hw.leaveBalances = hw.leaveBalances || [], p.balance, "bal_"); demoHrSave(hw);
            resolve({ ok: true, balance: p.balance }); return;
          }
          case "saveAttendance": {
            var at = p.record || p.attendance || {};
            if (!need(at.employeeId, "اختار الموظف.")) return;
            if (!need(at.date, "اختار التاريخ.")) return;
            upsert(hw.attendance = hw.attendance || [], at, "att_"); demoHrSave(hw);
            resolve({ ok: true, record: at }); return;
          }
          case "saveRequest": {
            var rq = p.request || {};
            if (!need(rq.subject || rq.type, "اكتب موضوع الطلب.")) return;
            upsert(hw.requests = hw.requests || [], rq, "req_"); demoHrSave(hw);
            resolve({ ok: true, request: rq }); return;
          }
          case "deleteRequest":
            if (!need(p.id, "مفيش طلب محدد.")) return;
            hw.requests = (hw.requests || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true }); return;
          case "saveReview": {
            var rv = p.review || {};
            if (!need(rv.employeeId, "اختار الموظف.")) return;
            upsert(hw.reviews = hw.reviews || [], rv, "rev_"); demoHrSave(hw);
            resolve({ ok: true, review: rv }); return;
          }
          case "deleteReview":
            if (!need(p.id, "مفيش تقييم محدد.")) return;
            hw.reviews = (hw.reviews || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true }); return;
          case "submitManagerReview": {
            var rid = p.id || p.reviewId || (p.review && p.review.id);
            if (!need(rid, "مفيش تقييم محدد.")) return;
            var sc = p.scores || {};
            var keys = ["scoreWork", "scoreQuality", "scoreTeamwork", "scoreInitiative", "scoreDiscipline"];
            var sum = 0, n = 0;
            keys.forEach(function (k) { if (sc[k] !== undefined && sc[k] !== "" && !isNaN(Number(sc[k]))) { sum += Number(sc[k]); n++; } });
            hw.reviews = (hw.reviews || []).map(function (x) {
              if (String(x.id) !== String(rid)) return x;
              keys.forEach(function (k) { if (sc[k] !== undefined && sc[k] !== "") x[k] = Number(sc[k]); });
              x.managerNote = p.note || "";
              x.total = n ? Math.round((sum / n) * 100) / 100 : 0;
              x.managerSubmittedAt = nowISO();
              x.status = "final";
              return x;
            });
            demoHrSave(hw); resolve({ ok: true }); return;
          }
          case "saveReviewCycle": {
            var cy = p.cycle || {};
            if (!need(cy.name || cy.title, "اكتب اسم دورة التقييم.")) return;
            upsert(hw.reviewCycles = hw.reviewCycles || [], cy, "cyc_"); demoHrSave(hw);
            resolve({ ok: true, cycle: cy }); return;
          }
          case "openCycle": {
            if (!need(p.id, "مفيش دورة محددة.")) return;
            hw.reviewCycles = (hw.reviewCycles || []).map(function (x) { if (String(x.id) === String(p.id)) x.status = "open"; return x; });
            hw.reviews = hw.reviews || [];
            var made = 0, skipped = 0;
            (hw.employees || []).filter(function (e) { return String(e.status || "active") === "active"; }).forEach(function (e) {
              var exists = hw.reviews.filter(function (r) { return String(r.cycleId) === String(p.id) && String(r.employeeId) === String(e.id); })[0];
              if (exists) { skipped++; return; }
              hw.reviews.push({ id: "rev_" + p.id + "_" + e.id, cycleId: p.id, employeeId: e.id, employeeName: e.name,
                status: "open", selfToken: "self_" + e.id, createdAt: nowISO() });
              made++;
            });
            demoHrSave(hw); resolve({ ok: true, created: made, skipped: skipped }); return;
          }
          case "closeCycle": {
            if (!need(p.id, "مفيش دورة محددة.")) return;
            hw.reviewCycles = (hw.reviewCycles || []).map(function (x) { if (String(x.id) === String(p.id)) x.status = "closed"; return x; });
            demoHrSave(hw); resolve({ ok: true }); return;
          }
          case "saveApprovalStep": {
            var st2 = p.step || {};
            if (!need(st2.level || st2.name, "اكتب اسم الخطوة.")) return;
            upsert(hw.approvalSteps = hw.approvalSteps || [], st2, "step_"); demoHrSave(hw);
            resolve({ ok: true, step: st2 }); return;
          }
          case "salaryItems": {
            var siEmp = p.employeeId || "";
            var siList = (hw.salaryItems || []).filter(function (x) {
              return String(x.active) !== "0" && (!siEmp || String(x.employeeId) === String(siEmp));
            });
            var siTotals = { basic: 0, allowances: 0, gross: 0, insurableBase: 0, count: siList.length };
            siList.forEach(function (it) {
              var amt = Number(it.amount) || 0;
              if (it.kind === "basic") siTotals.basic += amt; else siTotals.allowances += amt;
              if (String(it.insurable) === "1") siTotals.insurableBase += amt;
            });
            siTotals.gross = siTotals.basic + siTotals.allowances;
            resolve({ ok: true, items: siList, totals: siTotals, kinds: DEMO_SALARY_KINDS }); return;
          }
          case "saveSalaryItem": {
            var si = p.item || {};
            if (!need(si.employeeId, "اختار الموظف.")) return;
            if (!need(String(si.name || "").trim(), "اكتب اسم البند.")) return;
            var siKind = DEMO_SALARY_KINDS[si.kind] ? si.kind : "other";
            var siAmt = Number(si.amount) || 0;
            if (siAmt < 0) { resolve({ ok: false, error: "المبلغ ما ينفعش يكون سالب." }); return; }
            if (siKind === "basic") {
              var otherBasic = (hw.salaryItems || []).filter(function (x) {
                return String(x.employeeId) === String(si.employeeId) && String(x.kind) === "basic" &&
                  String(x.id) !== String(si.id || "") && String(x.active) !== "0";
              });
              if (otherBasic.length) { resolve({ ok: false, error: "الموظف عنده بند أساسي بالفعل — عدّله بدل ما تضيف واحد تاني." }); return; }
            }
            var siBase = si.id ? (hw.salaryItems || []).filter(function (x) { return String(x.id) === String(si.id); })[0] || {} : {};
            var siRow = Object.assign({}, siBase, {
              employeeId: si.employeeId, name: String(si.name).trim(), kind: siKind, amount: siAmt,
              insurable: (si.insurable === true || String(si.insurable) === "1") ? "1" : "0",
              active: "1", note: si.note || "", sortOrder: siKind === "basic" ? 0 : 1
            });
            upsert(hw.salaryItems = hw.salaryItems || [], siRow, "si_");
            recalcPayrollFromItems(hw, si.employeeId);
            demoHrSave(hw); resolve({ ok: true, item: siRow }); return;
          }
          case "deleteSalaryItem": {
            var siDel = (hw.salaryItems || []).filter(function (x) { return String(x.id) === String(p.id); })[0];
            if (!siDel) { resolve({ ok: false, error: "البند مش موجود." }); return; }
            if (String(siDel.kind) === "basic" && demoItemsFor(siDel.employeeId).filter(function (x) { return String(x.kind) === "basic"; }).length <= 1) {
              resolve({ ok: false, error: "ما ينفعش تمسح البند الأساسي الوحيد — الموظف لازم يكون عنده أساسي." }); return;
            }
            /* الحذف بيعدّل نفس المصفوفة عشان حسابات المرتب تشوف التغيير فورًا */
            for (var di = (hw.salaryItems || []).length - 1; di >= 0; di--) {
              if (String(hw.salaryItems[di].id) === String(p.id)) hw.salaryItems.splice(di, 1);
            }
            recalcPayrollFromItems(hw, siDel.employeeId);
            demoHrSave(hw); resolve({ ok: true }); return;
          }
          case "savePayroll": {
            var pr = p.row || p.payrollRow || {};
            if (!need(pr.employeeId, "اختار الموظف.")) return;
            upsert(hw.payroll = hw.payroll || [], pr, "pay_"); demoHrSave(hw);
            resolve({ ok: true, row: pr }); return;
          }
          case "runPayroll": {
            var month2 = p.month || "";
            var emps = (hw.employees || []).filter(function (e) { return e.status !== "archived"; });
            if (!need(emps.length, "مفيش موظفين على رأس العمل.")) return;
            hw.payroll = hw.payroll || [];
            var made = 0, skipped = 0;
            emps.forEach(function (e) {
              var exists = hw.payroll.filter(function (x) { return String(x.employeeId) === String(e.id) && String(x.month) === String(month2); })[0];
              if (exists) { skipped++; return; }
              var gross = num(e.salary || e.basic || 0);
              hw.payroll.push({ id: "pay_" + e.id + "_" + month2, employeeId: e.id, employeeName: e.name, month: month2, gross: gross, net: Math.round(gross * 0.93), status: "draft" });
              made++;
            });
            demoHrSave(hw);
            resolve({ ok: true, created: made, skipped: skipped, rows: hw.payroll }); return;
          }
          case "approvePayroll":
            if (!need((hw.payroll || []).length, "مفيش مسير معتمد.")) return;
            hw.payroll = (hw.payroll || []).map(function (x) { x.status = "approved"; return x; });
            demoHrSave(hw); resolve({ ok: true }); return;
          case "saveLoan": {
            var ln = p.loan || {};
            if (!need(num(ln.amount) > 0, "اكتب قيمة السلفة.")) return;
            if (!need(ln.employeeId, "اختار الموظف.")) return;
            upsert(hw.loans = hw.loans || [], ln, "loan_"); demoHrSave(hw);
            resolve({ ok: true, loan: ln }); return;
          }
          case "deleteLoan":
            if (!need(p.id, "مفيش سلفة محددة.")) return;
            hw.loans = (hw.loans || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true }); return;
          case "saveLetterTemplate": {
            var tpl = p.template || {};
            if (!need(tpl.name || tpl.title, "اكتب اسم الخطاب.")) return;
            upsert(hw.letterTemplates = hw.letterTemplates || [], tpl, "tpl_"); demoHrSave(hw);
            resolve({ ok: true, template: tpl }); return;
          }
          case "deleteLetter":
            if (!need(p.id, "مفيش خطاب محدد.")) return;
            hw.letters = (hw.letters || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true }); return;
          case "issueLetter": {
            var lt2 = p.letter || {};
            if (!need(lt2.employeeId, "اختار الموظف.")) return;
            if (!need(lt2.templateId || lt2.title, "اختار نوع الخطاب.")) return;
            upsert(hw.letters = hw.letters || [], lt2, "let_"); demoHrSave(hw);
            resolve({ ok: true, letter: lt2 }); return;
          }
          case "sendNotification": {
            var nt2 = p.notification || {};
            if (!need(nt2.title || nt2.text, "اكتب نص الإشعار.")) return;
            upsert(hw.notifications = hw.notifications || [], nt2, "nt_"); demoHrSave(hw);
            resolve({ ok: true, notification: nt2 }); return;
          }          /* ===== v11/v12 demo ===== */
          case "accountsData": {
            if (!hw.accounts || !hw.accounts.length) {
              hw.accounts = [
                { id: "acc_1", code: "1100", name: "النقدية بالخزينة", type: "asset", active: "1" },
                { id: "acc_2", code: "1200", name: "البنوك", type: "asset", active: "1" },
                { id: "acc_3", code: "2100", name: "مستحقات الرواتب (صافي للموظفين)", type: "liability", active: "1" },
                { id: "acc_4", code: "2200", name: "التأمينات الاجتماعية مستحقة", type: "liability", active: "1" },
                { id: "acc_5", code: "2300", name: "مصلحة الضرائب — كسب العمل مستحق", type: "liability", active: "1" },
                { id: "acc_6", code: "2400", name: "صندوق تكريم الشهداء مستحق", type: "liability", active: "1" },
                { id: "acc_7", code: "2500", name: "سلف العاملين", type: "asset", active: "1" },
                { id: "acc_8", code: "2600", name: "خصومات وجزاءات مستحقة", type: "liability", active: "1" },
                { id: "acc_9", code: "5100", name: "مصروف الرواتب والأجور", type: "expense", active: "1" },
                { id: "acc_10", code: "5200", name: "حصة صاحب العمل في التأمينات", type: "expense", active: "1" }
              ];
            }
            if (!hw.postingMap || !hw.postingMap.length) {
              hw.postingMap = [
                { id: "pm_1", key: "salary", label: "الرواتب والبدلات والإضافي والمكافآت", debitAccount: "5100", creditAccount: "2100" },
                { id: "pm_2", key: "absence", label: "خصم الغياب", debitAccount: "2100", creditAccount: "5100" },
                { id: "pm_3", key: "late", label: "خصم التأخير", debitAccount: "2100", creditAccount: "5100" },
                { id: "pm_4", key: "insurance_ee", label: "تأمينات — حصة العامل", debitAccount: "", creditAccount: "2200" },
                { id: "pm_5", key: "insurance_er", label: "تأمينات — حصة صاحب العمل", debitAccount: "5200", creditAccount: "2200" },
                { id: "pm_6", key: "tax", label: "ضريبة كسب العمل", debitAccount: "", creditAccount: "2300" },
                { id: "pm_7", key: "martyrs", label: "صندوق تكريم الشهداء", debitAccount: "", creditAccount: "2400" },
                { id: "pm_8", key: "loans", label: "أقساط السلف", debitAccount: "", creditAccount: "2500" },
                { id: "pm_9", key: "other", label: "خصومات أخرى وجزاءات", debitAccount: "", creditAccount: "2600" }
              ];
            }
            demoHrSave(hw);
            resolve({ ok: true, accounts: hw.accounts, postingMap: hw.postingMap, types: { asset: "أصول", liability: "التزامات", equity: "حقوق ملكية", expense: "مصروفات", revenue: "إيرادات" } });
            return;
          }
          case "saveAccount": {
            var ac = p.account || {};
            if (!need(ac.code && ac.name, "كود الحساب واسمه مطلوبين.")) return;
            if ((hw.accounts || []).some(function (x) { return String(x.code) === String(ac.code) && String(x.id) !== String(ac.id || ""); })) { resolve({ ok: false, error: "كود الحساب مستخدم بالفعل." }); return; }
            upsert(hw.accounts = hw.accounts || [], ac, "acc_"); demoHrSave(hw);
            resolve({ ok: true, account: ac }); return;
          }
          case "deleteAccount": {
            hw.accounts = (hw.accounts || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true, id: p.id }); return;
          }
          case "savePostingMap": {
            (p.rows || []).forEach(function (r) {
              (hw.postingMap || []).forEach(function (x) { if (String(x.key) === String(r.key)) { x.debitAccount = r.debitAccount; x.creditAccount = r.creditAccount; } });
            });
            demoHrSave(hw); resolve({ ok: true, saved: (p.rows || []).length }); return;
          }
          case "payrollJournal": {
            var jl = (hw.payroll || []).filter(function (x) { return String(x.month) === String(p.month); });
            if (!need(jl.length, "مفيش سطر رواتب للشهر ده.")) return;
            var jsum = { gross: 0, net: 0, absence: 0, late: 0, ee: 0, er: 0, tax: 0, martyrs: 0, loans: 0, other: 0 };
            jl.forEach(function (l) {
              jsum.gross += Number(l.gross) || 0; jsum.net += Number(l.net) || 0;
              jsum.absence += Number(l.absenceDeduction) || 0; jsum.late += Number(l.lateDeduction) || 0;
              jsum.ee += Number(l.employeeInsurance || l.insurance) || 0; jsum.er += Number(l.employerInsurance) || 0;
              jsum.tax += Number(l.tax) || 0; jsum.martyrs += Number(l.martyrsFund) || 0;
              jsum.loans += Number(l.loanDeduction) || 0; jsum.other += Number(l.otherDeductions) || 0;
            });
            var jacc = {};
            function jadd(code, d, c, memo) {
              var nm = ((hw.accounts || []).filter(function (x) { return String(x.code) === String(code); })[0] || {}).name || code;
              if (!jacc[code]) jacc[code] = { account: code, accountName: nm, debit: 0, credit: 0 };
              jacc[code].debit += d; jacc[code].credit += c;
            }
            jadd("5100", jsum.gross, jsum.absence + jsum.late, "");
            jadd("2100", 0, jsum.net, "");
            jadd("2200", 0, jsum.ee + jsum.er, "");
            jadd("2300", 0, jsum.tax, "");
            jadd("2400", 0, jsum.martyrs, "");
            jadd("2500", 0, jsum.loans, "");
            jadd("2600", 0, jsum.other, "");
            jadd("5200", jsum.er, 0, "");
            var jagg = Object.keys(jacc).map(function (k) { return jacc[k]; });
            var jtd = jagg.reduce(function (a, x) { return a + x.debit; }, 0), jtc = jagg.reduce(function (a, x) { return a + x.credit; }, 0);
            resolve({ ok: true, month: p.month, lines: [], accounts: jagg, totals: { debit: jtd, credit: jtc }, balanced: Math.abs(jtd - jtc) < 0.01, status: "draft" });
            return;
          }
          case "insuranceFile": {
            var il = (hw.payroll || []).filter(function (x) { return String(x.month) === String(p.month); });
            if (!need(il.length, "مفيش سطر رواتب للشهر ده.")) return;
            var irows = [], itot = { base: 0, ee: 0, er: 0, total: 0 };
            il.forEach(function (l) {
              var e = (hw.employees || []).filter(function (x) { return String(x.id) === String(l.employeeId); })[0] || {};
              var base = Number(l.insuranceBase) || 0, ee = Number(l.employeeInsurance || l.insurance) || 0, er = Number(l.employerInsurance) || 0;
              if (!base && !ee && !er) return;
              irows.push({ employeeId: l.employeeId, code: e.code || "", name: e.name || l.employeeName, insuranceNo: e.insuranceNo || "", base: base, ee: ee, er: er, total: ee + er });
              itot.base += base; itot.ee += ee; itot.er += er;
            });
            itot.total = itot.ee + itot.er;
            resolve({ ok: true, month: p.month, rows: irows, totals: itot, count: irows.length }); return;
          }
          case "payrollCheck": {
            var cl = (hw.payroll || []).filter(function (x) { return String(x.month) === String(p.month); });
            var cnotes = [];
            if (!cl.length) cnotes.push({ severity: "block", code: "no_run", message: "مفيش مسير رواتب للشهر ده." });
            var curMonth = new Date().toISOString().slice(0, 7);
            if (p.month === curMonth) cnotes.push({ severity: "info", code: "open_month", message: "الشهر لسه جاري — الأيام اللي ما خلصتش مش محسوبة غياب." });
            resolve({ ok: true, month: p.month, period: { from: p.month + "-01", to: p.month + "-31" }, notes: cnotes,
              blockers: cnotes.filter(function (n) { return n.severity === "block"; }).length,
              infos: cnotes.filter(function (n) { return n.severity !== "block"; }).length });
            return;
          }
          case "reportBuilderData": {
            resolve({ ok: true, datasets: [
              { id: "employees", label: "الموظفون", fields: [{ key: "code", label: "الكود" }, { key: "name", label: "الاسم" }, { key: "department", label: "الإدارة" }, { key: "jobTitle", label: "المسمى" }, { key: "status", label: "الحالة" }] },
              { id: "payroll", label: "قسائم الرواتب", fields: [{ key: "month", label: "الشهر" }, { key: "employeeName", label: "الموظف" }, { key: "net", label: "الصافي" }] },
              { id: "attendance", label: "الحضور", fields: [{ key: "date", label: "التاريخ" }, { key: "employeeName", label: "الموظف" }, { key: "status", label: "الحالة" }] },
              { id: "leaves", label: "الإجازات", fields: [{ key: "employeeName", label: "الموظف" }, { key: "type", label: "النوع" }, { key: "days", label: "الأيام" }, { key: "status", label: "الحالة" }] },
              { id: "loans", label: "السلف", fields: [{ key: "employeeName", label: "الموظف" }, { key: "amount", label: "المبلغ" }, { key: "remaining", label: "المتبقي" }] }
            ], presets: [{ id: "p_active", name: "موظفون نشطون", datasetId: "employees", columns: ["code", "name", "jobTitle"], filters: {} }], defs: hw.reportDefs || [] });
            return;
          }
          case "runReport": {
            var rds = p.datasetId;
            var rsrc = rds === "employees" ? (hw.employees || []) : rds === "payroll" ? (hw.payroll || []) : rds === "attendance" ? (hw.attendance || []) : rds === "leaves" ? (hw.leaves || []) : (hw.loans || []);
            var rcols = p.columns || [];
            var rrows = rsrc.map(function (r) { return rcols.map(function (c) { return r[c] === undefined ? "" : r[c]; }); });
            resolve({ ok: true, datasetId: rds, columns: rcols.map(function (c) { return { key: c, label: c }; }), rows: rrows, count: rrows.length }); return;
          }
          case "saveReportDef": {
            var rd = p.def || {}; if (!need(rd.name, "اسم التقرير مطلوب.")) return;
            rd.columns = Object.prototype.toString.call(rd.columns) === "[object Array]" ? rd.columns.join(",") : rd.columns;
            rd.filters = typeof rd.filters === "string" ? rd.filters : JSON.stringify(rd.filters || {});
            upsert(hw.reportDefs = hw.reportDefs || [], rd, "rpt_"); demoHrSave(hw); resolve({ ok: true, def: rd }); return;
          }
          case "deleteReportDef": {
            hw.reportDefs = (hw.reportDefs || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true, id: p.id }); return;
          }
          case "logScreen": {
            hw.screenLog = hw.screenLog || [];
            hw.screenLog.push({ id: "sl_" + Date.now().toString(36), at: nowISO(), userId: "owner", userName: "المالك", role: "hr_admin", view: p.view || "", title: p.title || "" });
            if (hw.screenLog.length > 500) hw.screenLog = hw.screenLog.slice(-500);
            demoHrSave(hw); resolve({ ok: true }); return;
          }
          case "screenLogList": resolve({ ok: true, rows: (hw.screenLog || []).slice().reverse().slice(0, 300), total: (hw.screenLog || []).length }); return;
          case "devicesData": resolve({ ok: true, devices: hw.devices || [], syncLog: hw.deviceSyncLog || [], locations: [] }); return;
          case "saveDevice": {
            var dv = p.device || {};
            if (!need(dv.name && dv.serial, "اسم الجهاز والرقم التسلسلي مطلوبين.")) return;
            upsert(hw.devices = hw.devices || [], dv, "dev_"); demoHrSave(hw); resolve({ ok: true, device: dv }); return;
          }
          case "deleteDevice": {
            hw.devices = (hw.devices || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true, id: p.id }); return;
          }
          case "skillsData": {
            if (!hw.skillScales || !hw.skillScales.length) hw.skillScales = [{ level: 1, label: "مبتدئ" }, { level: 2, label: "أساسي" }, { level: 3, label: "متوسط" }, { level: 4, label: "متقدم" }, { level: 5, label: "خبير" }];
            resolve({ ok: true, skills: hw.skills || [], scales: hw.skillScales, employeeSkills: hw.employeeSkills || [], jobSkills: hw.jobSkills || [], tasks: hw.tasks || [] }); return;
          }
          case "saveSkill": {
            var sk = p.skill || {}; if (!need(sk.name, "اسم المهارة مطلوب.")) return;
            if (!sk.code) sk.code = "SK" + String((hw.skills || []).length + 1).padStart(3, "0");
            upsert(hw.skills = hw.skills || [], sk, "skl_"); demoHrSave(hw); resolve({ ok: true, skill: sk }); return;
          }
          case "deleteSkill": {
            hw.skills = (hw.skills || []).filter(function (x) { return String(x.id) !== String(p.id); });
            hw.employeeSkills = (hw.employeeSkills || []).filter(function (x) { return String(x.skillId) !== String(p.id); });
            hw.jobSkills = (hw.jobSkills || []).filter(function (x) { return String(x.skillId) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true, id: p.id }); return;
          }
          case "saveSkillScale": {
            var sc2 = p.scale || {};
            hw.skillScales = (hw.skillScales || []).map(function (x) { return Number(x.level) === Number(sc2.level) ? Object.assign(x, sc2) : x; });
            demoHrSave(hw); resolve({ ok: true, scale: sc2 }); return;
          }
          case "saveEmployeeSkill": {
            var es2 = p.item || {};
            if (!need(es2.employeeId && es2.skillId, "الموظف والمهارة مطلوبين.")) return;
            if (!need(Number(es2.level) >= 1 && Number(es2.level) <= 5, "المستوى من 1 لـ5.")) return;
            hw.employeeSkills = hw.employeeSkills || [];
            var ex = hw.employeeSkills.filter(function (x) { return String(x.employeeId) === String(es2.employeeId) && String(x.skillId) === String(es2.skillId); })[0];
            if (ex) { ex.level = Number(es2.level); ex.note = es2.note || ""; }
            else { es2.id = "esk_" + Date.now().toString(36); hw.employeeSkills.push(es2); }
            demoHrSave(hw); resolve({ ok: true, item: es2 }); return;
          }
          case "deleteEmployeeSkill": {
            hw.employeeSkills = (hw.employeeSkills || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true, id: p.id }); return;
          }
          case "saveJobSkill": {
            var js2 = p.item || {};
            if (!need(js2.jobTitle && js2.skillId, "الوظيفة والمهارة مطلوبين.")) return;
            hw.jobSkills = hw.jobSkills || [];
            var jex = hw.jobSkills.filter(function (x) { return String(x.jobTitle) === String(js2.jobTitle) && String(x.skillId) === String(js2.skillId); })[0];
            if (jex) { jex.requiredLevel = Number(js2.requiredLevel); jex.note = js2.note || ""; }
            else { js2.id = "jsk_" + Date.now().toString(36); hw.jobSkills.push(js2); }
            demoHrSave(hw); resolve({ ok: true, item: js2 }); return;
          }
          case "deleteJobSkill": {
            hw.jobSkills = (hw.jobSkills || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true, id: p.id }); return;
          }
          case "saveTask": {
            var tk = p.task || {}; if (!need(tk.title, "عنوان المهمة مطلوب.")) return;
            upsert(hw.tasks = hw.tasks || [], tk, "tsk_"); demoHrSave(hw); resolve({ ok: true, task: tk }); return;
          }
          case "deleteTask": {
            hw.tasks = (hw.tasks || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true, id: p.id }); return;
          }
          case "perfData": resolve({ ok: true, templates: hw.evalTemplates || [], rewards: hw.rewards || [] }); return;
          case "saveTemplate": {
            var tp = p.template || {}; if (!need(tp.name, "اسم النموذج مطلوب.")) return;
            upsert(hw.evalTemplates = hw.evalTemplates || [], tp, "tpl_"); demoHrSave(hw); resolve({ ok: true, template: tp }); return;
          }
          case "deleteTemplate": {
            hw.evalTemplates = (hw.evalTemplates || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true, id: p.id }); return;
          }
          case "saveReward": {
            var rw = p.reward || {}; if (!need(rw.employeeId, "الموظف مطلوب.")) return;
            upsert(hw.rewards = hw.rewards || [], rw, "rwd_"); demoHrSave(hw); resolve({ ok: true, reward: rw }); return;
          }
          case "decideReward": {
            (hw.rewards || []).forEach(function (x) { if (String(x.id) === String(p.id)) x.status = p.status; });
            demoHrSave(hw); resolve({ ok: true }); return;
          }
          case "deleteReward": {
            hw.rewards = (hw.rewards || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true, id: p.id }); return;
          }
          case "saveRosterCell": {
            var rc = p.cell || {};
            if (!need(rc.employeeId && rc.date, "الموظف والتاريخ مطلوبين.")) return;
            hw.roster = (hw.roster || []).filter(function (x) { return !(String(x.employeeId) === String(rc.employeeId) && String(x.date) === String(rc.date)); });
            if (rc.shiftId) { rc.id = "rst_" + Date.now().toString(36); hw.roster.push(rc); }
            demoHrSave(hw); resolve({ ok: true }); return;
          }
          case "manualPunch": {
            var mp = p.punch || {};
            if (!need(mp.employeeId && mp.date && mp.time, "الموظف والتاريخ والوقت مطلوبين.")) return;
            if (String(mp.date) > nowISO().slice(0, 10)) { resolve({ ok: false, error: "ما ينفعش تسجل بصمة بتاريخ مستقبلي." }); return; }
            hw.attendance = hw.attendance || [];
            var mrec = hw.attendance.filter(function (x) { return String(x.employeeId) === String(mp.employeeId) && String(x.date) === String(mp.date); })[0];
            if (!mrec) { mrec = { id: "att_" + Date.now().toString(36), employeeId: mp.employeeId, date: mp.date, status: "present", checkIn: mp.time, checkOut: "", note: "بصمة يدوية" }; hw.attendance.push(mrec); }
            else if (mrec.checkIn) { mrec.checkOut = mp.time; } else { mrec.checkIn = mp.time; }
            demoHrSave(hw); resolve({ ok: true, record: mrec, action: mrec.checkOut === mp.time ? "checkOut" : "checkIn" }); return;
          }
          case "saveTransaction": {
            var tx = p.transaction || {};
            if (!need(tx.employeeId && tx.type && tx.amount > 0, "الموظف والنوع والمبلغ مطلوبين.")) return;
            var txEmp = (hw.employees || []).filter(function (x) { return String(x.id) === String(tx.employeeId); })[0] || {};
            tx.employeeName = txEmp.name || ""; tx.month = tx.month || String(tx.date || "").slice(0, 7);
            upsert(hw.transactions = hw.transactions || [], tx, "txn_"); demoHrSave(hw); resolve({ ok: true, transaction: tx }); return;
          }
          case "deleteTransaction": {
            hw.transactions = (hw.transactions || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true, id: p.id }); return;
          }
          case "importTransactions": {
            var made = 0, skipped = 0, errs = [];
            (p.rows || []).forEach(function (r) {
              var emp = (hw.employees || []).filter(function (e) { return String(e.code || "").trim() === String(r.code || "").trim(); })[0];
              if (!emp || !(Number(r.amount) > 0)) { skipped++; return; }
              hw.transactions = hw.transactions || [];
              hw.transactions.push({ id: "txn_" + Date.now().toString(36) + made, employeeId: emp.id, employeeName: emp.name, type: r.type, date: r.date, month: r.month, amount: Number(r.amount), note: r.note || "", status: "approved" });
              made++;
            });
            demoHrSave(hw); resolve({ ok: true, created: made, skipped: skipped, errors: errs }); return;
          }
          case "saveCurrency": {
            var cu = p.currency || {}; if (!need(cu.code && cu.name, "الكود والاسم مطلوبين.")) return;
            upsert(hw.currencies = hw.currencies || [], cu, "cur_"); demoHrSave(hw); resolve({ ok: true, currency: cu }); return;
          }
          case "deleteCurrency": {
            hw.currencies = (hw.currencies || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true, id: p.id }); return;
          }
          case "saveDimension": {
            var dm = p.dimension || {}; if (!need(dm.name, "اسم البُعد مطلوب.")) return;
            upsert(hw.dimensions = hw.dimensions || [], dm, "dim_"); demoHrSave(hw); resolve({ ok: true, dimension: dm }); return;
          }
          case "deleteDimension": {
            hw.dimensions = (hw.dimensions || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true, id: p.id }); return;
          }
          case "deletePayrollRun": {
            var dr = (hw.payroll || []).filter(function (x) { return String(x.month) === String(p.month); });
            if (!dr.length) { resolve({ ok: false, error: "مفيش مسير للشهر ده." }); return; }
            if (dr.some(function (x) { return x.status === "approved" || x.status === "paid"; })) { resolve({ ok: false, error: "المسير معتمد أو مصروف." }); return; }
            hw.payroll = (hw.payroll || []).filter(function (x) { return String(x.month) !== String(p.month); });
            demoHrSave(hw); resolve({ ok: true, deleted: dr.length }); return;
          }
          case "alertsData": resolve({ ok: true, rules: hw.alertRules || [], log: hw.alertLog || [], schedules: hw.alertSchedules || [] }); return;
          case "saveAlertSchedule": {
            var as2 = p.schedule || {}; if (!need(as2.name, "اسم الموعد مطلوب.")) return;
            upsert(hw.alertSchedules = hw.alertSchedules || [], as2, "als_"); demoHrSave(hw); resolve({ ok: true, schedule: as2 }); return;
          }
          case "deleteAlertSchedule": {
            hw.alertSchedules = (hw.alertSchedules || []).filter(function (x) { return String(x.id) !== String(p.id); });
            demoHrSave(hw); resolve({ ok: true, id: p.id }); return;
          }
          case "saveAlertRule": {
            (hw.alertRules || []).forEach(function (x) { if (String(x.key) === String((p.rule || {}).key)) Object.assign(x, p.rule); });
            demoHrSave(hw); resolve({ ok: true, rule: p.rule }); return;
          }
          case "alertTest": {
            if (!p.to || String(p.to).indexOf("@") < 0) { resolve({ ok: false, error: "اكتب بريد صحيح." }); return; }
            hw.alertLog = hw.alertLog || [];
            hw.alertLog.push({ id: "all_" + Date.now().toString(36), at: nowISO(), ruleKey: "test", recipient: p.to, channel: "email", status: "sent", note: "وضع تجريبي — مفيش بريد حقيقي" });
            demoHrSave(hw); resolve({ ok: true, sent: true, to: p.to }); return;
          }
        }
        resolve({ ok: false, error: "أمر غير معروف: " + p.action });
      }, 160);
    });
  }

  function api(payload) {
    if (DEMO) return demoApi(payload).then(unwrap);
    var body = payload;
    if (payload && payload.action !== "login") {
      body = {};
      for (var k in payload) if (Object.prototype.hasOwnProperty.call(payload, k)) body[k] = payload[k];
      if (S.token) { delete body.pin; body.token = S.token; }
      else if (S.pin) body.pin = S.pin;
    }
    return post(body).then(unwrap);
  }

  /* ترقيم من السيرفر: بنطلب صفحة واحدة بس (والفلترة والفرز بيحصلوا على كل
     الصفوف جوه Apps Script، فالعدد والترتيب صح على الجدول كله مش على الصفحة).
     لو الباك-إند الملزوق قديم ومش فاهم listPage، بنرجّع null والواجهة بتكمّل
     بالتقسيم المحلي زي ما كانت — مفيش شاشة بتقف. */
  var SRV_PAGE = { ok: null };
  function listPage(opts) {
    opts = opts || {};
    if (SRV_PAGE.ok === false) return Promise.resolve(null);
    var p = { action: "listPage", table: opts.table, page: opts.page || 1, pageSize: opts.pageSize || 25 };
    ["q", "department", "status", "sort", "dir", "month", "year", "typeCode", "employeeId", "excludeEnded"].forEach(function (k) {
      var v = opts[k];
      if (v !== undefined && v !== null && v !== "") p[k] = v;
    });
    return api(p).then(function (res) {
      if (!res || !Array.isArray(res.rows)) { SRV_PAGE.ok = false; return null; }
      SRV_PAGE.ok = true;
      return res;
    }).catch(function (err) {
      /* إجراء مش موجود = نسخة قديمة: بنسكت ونكمّل محلي. أي خطأ تاني بيطلع للمستخدم */
      if (err && err.code === "unknown_action") { SRV_PAGE.ok = false; return null; }
      throw err;
    });
  }

  function adminData() {
    return api({ action: "adminData", pin: S.pin }).then(function (res) {
      S.jobs = res.jobs || [];
      S.candidates = res.candidates || [];
      S.logs = res.logs || [];
      S.schemaVersion = res.schemaVersion === undefined ? null : res.schemaVersion;
      S.caps = res.capabilities || {};
      S.lastSync = new Date();
      return res;
    });
  }

  function saveCandidate(rec, logNote) {
    var next = JSON.parse(JSON.stringify(rec));
    return api({ action: "saveCandidate", pin: S.pin, candidate: next,
      logNote: logNote || "", expectedUpdatedAt: rec.updatedAt || "" })
      .then(function (res) {
        var saved = res.candidate || next;
        var i = -1;
        S.candidates.forEach(function (x, k) { if (x.id === saved.id) i = k; });
        if (i >= 0) S.candidates[i] = saved;
        S.lastSync = new Date();
        return saved;
      });
  }

  /* ---------------- ui plumbing ---------------- */
  var $ = function (id) { return document.getElementById(id); };

  function toast(msg, isError) {
    var t = $("toast");
    t.firstElementChild.textContent = msg;
    t.className = "toast" + (isError ? " error" : "");
    /* على الموبايل: شريط مدمج فوق المحتوى بدل فقاعة عائمة — مش بيغطّي أي كارت */
    var content = $("content");
    var narrow = window.matchMedia("(max-width: 600px)").matches;
    if (narrow && content && content.parentElement) {
      t.classList.add("inline");
      if (t.nextElementSibling !== content) content.parentElement.insertBefore(t, content);
    } else if (t.parentElement !== document.body) {
      t.classList.remove("inline");
      document.body.appendChild(t);
    }
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.hidden = true; }, 4200);
  }

  /* ---------- عدّ عربي صحيح: 1 مفرد، 2 مثنى، 3-10 جمع، 11+ مفرد منصوب ---------- */
  var PLURAL_FORMS = {
    "طلب": ["طلب", "طلبان", "طلبات", "طلبًا"],
    "موظف": ["موظف", "موظفان", "موظفين", "موظفًا"],
    "يوم": ["يوم", "يومان", "أيام", "يومًا"],
    "إدارة": ["إدارة", "إدارتان", "إدارات", "إدارة"],
    "قسم": ["قسم", "قسمان", "أقسام", "قسمًا"],
    "مخالفة": ["مخالفة", "مخالفتان", "مخالفات", "مخالفة"],
    "مستند": ["مستند", "مستندان", "مستندات", "مستندًا"],
    "خطاب": ["خطاب", "خطابان", "خطابات", "خطابًا"],
    "تظلم": ["تظلم", "تظلمان", "تظلمات", "تظلمًا"],
    "شكوى": ["شكوى", "شكويان", "شكاوى", "شكوى"],
    "برنامج": ["برنامج", "برنامجان", "برامج", "برنامجًا"],
    "عهدة": ["عهدة", "عهدتان", "عهد", "عهدة"],
    "دورة": ["دورة", "دورتان", "دورات", "دورة"],
    "سطر": ["سطر", "سطران", "سطور", "سطرًا"],
    "ملف": ["ملف", "ملفان", "ملفات", "ملفًا"],
    "مهمة": ["مهمة", "مهمتان", "مهام", "مهمة"],
    "مرشح": ["مرشح", "مرشحان", "مرشحين", "مرشحًا"],
    "وظيفة": ["وظيفة", "وظيفتان", "وظائف", "وظيفة"],
    "إجازة": ["إجازة", "إجازتان", "إجازات", "إجازة"],
    "سلفة": ["سلفة", "سلفتان", "سلف", "سلفة"],
    "تقييم": ["تقييم", "تقييمان", "تقييمات", "تقييمًا"],
    "تنبيه": ["تنبيه", "تنبيهان", "تنبيهات", "تنبيهًا"],
    "جزاء": ["جزاء", "جزاءان", "جزاءات", "جزاء"]   /* 11+ بيفضل «جزاء» — «جزاءً» مش مقروءة على الشاشة */,
    "ترشيح": ["ترشيح", "ترشيحان", "ترشيحات", "ترشيحًا"],
    "ساعة": ["ساعة", "ساعتان", "ساعات", "ساعة"],
    "جنيه": ["جنيه", "جنيهان", "جنيهات", "جنيهًا"],
    "مأمورية": ["مأمورية", "مأموريتان", "مأموريات", "مأمورية"],
    "إذن": ["إذن", "إذنان", "أذونات", "إذنًا"],
    "وردية": ["وردية", "ورديتان", "ورديات", "وردية"],
    "قسيمة": ["قسيمة", "قسيمتان", "قسائم", "قسيمة"],
    "تقرير": ["تقرير", "تقريران", "تقارير", "تقريرًا"],
    "صلاحية": ["صلاحية", "صلاحيتان", "صلاحيات", "صلاحية"],
    "راتب": ["راتب", "راتبان", "رواتب", "راتبًا"],
    "مستخدم": ["مستخدم", "مستخدمان", "مستخدمين", "مستخدمًا"],
    "سنة": ["سنة", "سنتان", "سنوات", "سنة"],
    "شهر": ["شهر", "شهران", "أشهر", "شهرًا"],
    "شهادة": ["شهادة", "شهادتان", "شهادات", "شهادة"],
    "دقيقة": ["دقيقة", "دقيقتان", "دقائق", "دقيقة"]
  };
  function pl(n, noun) {
    /* جدول واحد للنظام كله: assets/count-ar-v1.js */
    if (window.MasarCount) return window.MasarCount.pl(n, noun);
    n = Number(n) || 0;
    var f = PLURAL_FORMS[noun];
    if (!f) return n + " " + noun;
    if (n === 0) return "0 " + f[0];   /* الصفر بياخد المفرد: «0 طلب» */
    if (n === 2) return f[1];          /* المثنى بيلغي الرقم: «موظفان» مش «2 موظفان» */
    var i = n === 1 ? 0 : (n >= 3 && n <= 10 ? 2 : 3);
    return n + " " + f[i];
  }

  var modalScrollY = 0;
  function lockScroll() {
    modalScrollY = window.scrollY || window.pageYOffset || 0;
    document.body.style.top = -modalScrollY + "px";
    document.body.classList.add("modal-open");
  }
  function unlockScroll() {
    if (!document.body.classList.contains("modal-open")) return;
    document.body.classList.remove("modal-open");
    document.body.style.top = "";
    window.scrollTo(0, modalScrollY);
  }
  function modal(html) {
    var host = $("modalHost");
    host.innerHTML = '<div class="modal-back" data-close="1"><div class="modal" role="dialog" aria-modal="true">' + html + "</div></div>";
    host.querySelector(".modal-back").addEventListener("click", function (e) {
      if (e.target.getAttribute("data-close")) closeModal();
    });
    lockScroll();
    var box = host.querySelector(".modal");
    if (box) box.scrollTop = 0;
  }
  function closeModal() { $("modalHost").innerHTML = ""; unlockScroll(); }

  var VIEWS = {};
  /* ============================================================
     القائمة الرسمية: 15 موديول من دليل الهوية ص8، بالاسم الحرفي.
     الـ id بتاع كل مجموعة ثابت — الموديولات بتضيف صفحاتها عليه.
     ============================================================ */
  /* الترتيب حسب طريقة شغل HR: اليوم ← الأفراد ← الوقت ← المالية ← التطوير ← الخدمات ← المتابعة */
  var NAV_SECTIONS = {
    work: "العمل اليومي", people: "الأفراد", time: "الحضور والإجازات",
    money: "المالية", growth: "الأداء والتطوير", service: "الخدمات", insight: "التقارير والإعدادات"
  };
  var NAV = [
    { id: "home", section: "work", name: "لوحة التحكم", sub: "المؤشرات والموافقات", icon: "overview",
      items: [["hr_overview", "نظرة عامة"], ["approvals", "موافقاتي"], ["alert_center", "مركز التنبيهات"], ["notices", "الإشعارات"]] },
    { id: "people", section: "people", name: "الموظفين", sub: "الملفات والعقود", icon: "users",
      items: [["employees", "القائمة"], ["emp_import", "استيراد CSV"], ["documents", "المستندات"], ["org_structure", "الهيكل التنظيمي"]] },
    { id: "recruit", section: "people", name: "التوظيف", sub: "الاحتياج حتى العرض", icon: "briefcase",
      items: [["candidates", "المرشحين"], ["jobs", "الوظائف"], ["offers", "العروض"], ["interviews", "المقابلات"]] },
    { id: "onboarding", section: "people", name: "التأهيل", sub: "استقبال الجدد", icon: "check",
      items: [["onboarding", "استقبال الجدد"]] },
    { id: "att", section: "time", name: "الحضور", sub: "البصمة والورديات", icon: "clock",
      items: [["attendance", "سجل الحضور"], ["roster", "جدول الورديات"], ["shifts", "الورديات"], ["att_requests", "الأذونات والمأموريات"], ["weekly_offs", "الإجازات الأسبوعية"], ["fingerprint", "البصمة"], ["att_report", "التقرير الشهري"]] },
    { id: "leaves", section: "time", name: "الإجازات", sub: "الأرصدة والطلبات", icon: "calendar",
      items: [["leave_requests", "طلبات الإجازة"], ["leave_balances", "الأرصدة"], ["leave_policy", "سياسة الإجازات"], ["holidays", "العطلات الرسمية"]] },
    { id: "payroll", section: "money", name: "الرواتب", sub: "المسيرات والقسائم", icon: "wallet",
      items: [["payroll", "دورات الرواتب"], ["payslips", "تفاصيل الرواتب"], ["payroll_analysis", "تحليل الرواتب"], ["payroll_insurance", "ملف التأمينات"], ["payroll_journal", "القيد المحاسبي"], ["transactions", "الحركات المستقلة"], ["loans", "السلف"]] },
    { id: "perf", section: "growth", name: "الأداء والتطوير", sub: "التقييم والمهارات", icon: "star",
      items: [["performance", "التقييم"], ["objectives", "الأهداف"], ["skills", "مكتبة المهارات"], ["skill_matrix", "مصفوفة المهارات"], ["job_skills", "متطلبات الوظائف"], ["tasks", "المهام"]] },
    { id: "training", section: "growth", name: "التدريب", sub: "البرامج والشهادات", icon: "target",
      items: [["training", "البرامج التدريبية"], ["training_matrix", "مصفوفة التدريب"]] },
    { id: "relations", section: "service", name: "علاقات العاملين", sub: "الشكاوى ونهاية الخدمة", icon: "inbox",
      items: [["requests", "الطلبات والشكاوى"], ["grievances", "التظلمات"], ["penalties", "الجزاءات"]] },
    { id: "assets", section: "service", name: "العهد والأصول", sub: "التسليم والاسترداد", icon: "key",
      items: [["assets", "العهد والأصول"]] },
    { id: "self_service", section: "service", name: "الخدمة الذاتية", sub: "تطبيق الموظف", icon: "user",
      items: [["self_service", "بوابة الموظف والمدير"]] },
    { id: "reports", section: "insight", name: "التقارير", sub: "التحليلات والتصدير", icon: "chart",
      items: [["reports", "التقارير"], ["reports_hub", "لوحة التقارير"], ["report_builder", "منشئ التقارير"], ["screen_log", "سجل الشاشات"]] },
    { id: "settings", section: "insight", name: "الإعدادات", sub: "الصلاحيات وسير العمل", icon: "settings",
      items: [["settings", "الإعدادات"], ["users", "المستخدمون"], ["permissions", "الصلاحيات"], ["audit", "سجل التغييرات"], ["letters", "الخطابات"], ["setup", "أول تشغيل"]] }
  ];

  /* الصفحات اللي مش في القائمة (تفاصيل) بتنتمي لمجموعة معينة */
  var VIEW_GROUP = {
    employee: "people", candidate: "recruit", review: "perf", job: "recruit",
    cycles: "perf", expiry: "settings", letters: "settings", payslip_detail: "payroll",
    org_structure: "org", onboarding: "onboarding", assets: "assets", self_service: "self_service"
  };

  function groupOfView(view) {
    if (view && VIEW_GROUP[view]) return VIEW_GROUP[view];
    for (var i = 0; i < NAV.length; i++) {
      var items = (NAV[i] && NAV[i].items) || [];
      for (var k = 0; k < items.length; k++) if (items[k][0] === view) return NAV[i].id;
    }
    return (NAV[0] && NAV[0].id) || "home";
  }
  /* أي موديول بيضيف صفحاته بينادي الدالة دي بدل ما يعدّل القائمة بنفسه */
  function addNav(groupId, entries) {
    if (!groupId || !entries) return;   /* حماية: موديول بيضيف على مجموعة مش موجودة */
    var g = null;
    for (var i = 0; i < NAV.length; i++) if (NAV[i] && NAV[i].id === groupId) { g = NAV[i]; break; }
    if (!g) { g = { id: groupId, name: groupId, icon: "▦", items: [] }; NAV.push(g); }
    g.items = g.items || [];
    var has = {};
    g.items.forEach(function (it) { has[it[0]] = true; });
    (entries || []).forEach(function (e) { if (!has[e[0]]) g.items.push([e[0], e[1]]); });
  }
  function navGroupOpen(id) {
    var over = S.navOpen || {};
    if (over[id] !== undefined) return !!over[id];
    return groupOfView(S.view) === id;
  }

  function countFor(key) {
    if (key === "employees") return (S.hr.employees || []).filter(function (e) { return e.status !== "ended"; }).length;
    if (key === "attendance") {
      var pend = (S.hr.leaves || []).filter(function (l) { return l.status === "pending"; }).length;
      return pend || null;
    }
    if (key === "candidates") return S.candidates.length;
    if (key === "jobs") return S.jobs.filter(function (j) { return j.status === "open"; }).length;
    if (key === "offers") return S.candidates.filter(hasOffer).length;
    if (key === "interviews") return S.candidates.filter(function (c) {
      return !!c.interviewAt || /^interview_/.test(c.stage || "");
    }).length;
    if (key === "employees") return S.candidates.filter(function (c) { return c.stage === "hired"; }).length;
    return null;
  }

  function hasOffer(c) {
    return !!(num(c.offerSalary) || c.offerSentAt || c.offerStatus ||
      ["offer_sent", "offer_accepted", "offer_rejected", "hired"].indexOf(c.stage) >= 0);
  }
  function jobById(id) {
    return S.jobs.filter(function (j) { return j.id === id; })[0] || null;
  }
  function candById(id) {
    return S.candidates.filter(function (c) { return c.id === id; })[0] || null;
  }

  var ICON_MAP = { "▦": "overview", "👥": "users", "🕒": "clock", "💵": "wallet", "⭐": "star",
    "📩": "inbox", "📊": "chart", "⚙️": "settings", "⚙": "settings", "👤": "user", "💼": "briefcase",
    "✉️": "letter", "✉": "letter", "🗓️": "calendar", "🗓": "calendar", "🔁": "cycle", "📜": "history",
    "🔔": "bell", "📄": "docs", "📅": "calendar", "⏰": "alert" };
  function navIcon(raw) {
    var name = ICON_MAP[raw] || raw;
    if (window.MasarIcon && window.MasarIcon.svg && /^[a-zA-Z]+$/.test(name || "")) {
      return window.MasarIcon.svg(name);
    }
    return "";   /* مفيش إيموجي كأيقونة */
  }

  /* v3: قائمة جانبية بمستوى واحد — 8 عناصر أساسية، والصفحات الفرعية تابات تحت العنوان */
  var V3_NAV = [
    { id: "v3-home", name: "لوحة القيادة", icon: "overview", groups: ["home"] },
    { id: "v3-people", name: "الموظفين", icon: "users", groups: ["people"] },
    { id: "v3-att", name: "الحضور والإجازات", icon: "calendar", groups: ["att", "leaves"] },
    { id: "v3-payroll", name: "الرواتب", icon: "wallet", groups: ["payroll"] },
    { id: "v3-recruit", name: "التوظيف", icon: "briefcase", groups: ["recruit", "onboarding"] },
    { id: "v3-perf", name: "الأداء", icon: "star", groups: ["perf", "training"] },
    { id: "v3-reports", name: "التقارير", icon: "chart", groups: ["reports"] },
    { id: "v3-settings", name: "الإعدادات", icon: "settings", groups: ["settings", "relations", "assets", "self_service"] }
  ];
  function v3GroupsFor(gid) {
    var g = V3_NAV.filter(function (x) { return x.id === gid; })[0];
    return g ? g.groups : [gid];
  }
  function v3NavItems(gid) {
    var out = [];
    v3GroupsFor(gid).forEach(function (gg) {
      NAV.forEach(function (g) { if (g && g.id === gg && g.items) out = out.concat(g.items); });
    });
    return out;
  }
  function renderNav() {
    var cur = groupOfView(S.view);
    $("nav").innerHTML = V3_NAV.filter(function (v) {
      return v.groups.some(function (gg) { return navAllowed(gg); });
    }).map(function (v) {
      var isActive = v.groups.indexOf(cur) >= 0;
      var items = v3NavItems(v.id).filter(function (it) { return VIEWS[it[0]]; });
      var target = items.length ? items[0][0] : "";
      /* من غير بادج أعداد على عناصر القائمة — التصوّر بيقفل على الأيقونة والاسم */
      var gc = 0;
      return '<button class="nav-btn v3-nav-item' + (isActive ? " active" : "") + '" type="button" data-nav="' + esc(target) + '"' +
        ' data-group="' + esc(v.id) + '" title="' + esc(v.name) + '" aria-label="' + esc(v.name) + '"' + (isActive ? ' aria-current="page"' : "") + '>' +
        '<span class="nav-icon" aria-hidden="true">' + navIcon(v.icon) + "</span>" +
        '<span class="v3-nav-name">' + esc(v.name) + "</span>" +
        (gc ? '<span class="count">' + gc + "</span>" : "") + "</button>";
    }).join("");
    var sb = document.querySelector(".sidebar");
    if (sb) sb.classList.remove("nav-open");
    var nt = document.getElementById("navToggle");
    if (nt) nt.setAttribute("aria-expanded", "false");
  }

  /* ---------- منتقي الوحدات (Ctrl+K) وقائمة المستخدم ---------- */
  function navIndex() {
    var out = [];
    NAV.forEach(function (g) {
      if (!g || !g.items || !navAllowed(g.id)) return;
      g.items.forEach(function (it) { out.push({ view: it[0], label: it[1], group: g.name, section: NAV_SECTIONS[g.section] || "" }); });
    });
    return out;
  }
  var cmdkEl = null;
  function closeCmdk() { if (cmdkEl) { cmdkEl.remove(); cmdkEl = null; } }
  function openCmdk() {
    closeCmdk();
    var idx = navIndex();
    var back = document.createElement("div");
    back.className = "cmdk-back";
    back.innerHTML = '<div class="cmdk" role="dialog" aria-modal="true" aria-label="الانتقال إلى شاشة">' +
      '<input id="cmdkInput" type="search" placeholder="اكتب اسم الشاشة أو الوحدة…" autocomplete="off">' +
      '<div class="cmdk-list" id="cmdkList"></div></div>';
    document.body.appendChild(back);
    cmdkEl = back;
    var input = back.querySelector("#cmdkInput");
    var list = back.querySelector("#cmdkList");
    var sel = 0;
    function renderList() {
      var q = String(input.value || "").trim().toLowerCase();
      var rows = idx.filter(function (x) { return !q || (x.label + " " + x.group + " " + x.section).toLowerCase().indexOf(q) >= 0; });
      if (sel >= rows.length) sel = 0;
      list.innerHTML = rows.length ? rows.map(function (x, i) {
        return '<button type="button" class="cmdk-item' + (i === sel ? " sel" : "") + '" data-cmdk="' + esc(x.view) + '">' +
          "<span>" + esc(x.label) + '</span><span class="grp">' + esc(x.group) + "</span></button>";
      }).join("") : '<div class="cmdk-empty">مفيش نتيجة</div>';
    }
    input.addEventListener("input", function () { sel = 0; renderList(); });
    input.addEventListener("keydown", function (ev) {
      var rows = list.querySelectorAll(".cmdk-item");
      if (ev.key === "ArrowDown") { ev.preventDefault(); sel = Math.min(rows.length - 1, sel + 1); renderList(); }
      else if (ev.key === "ArrowUp") { ev.preventDefault(); sel = Math.max(0, sel - 1); renderList(); }
      else if (ev.key === "Enter") { ev.preventDefault(); var r = rows[sel]; if (r) { var v = r.getAttribute("data-cmdk"); closeCmdk(); setView(v); } }
      else if (ev.key === "Escape") closeCmdk();
    });
    back.addEventListener("click", function (ev) {
      if (ev.target === back) { closeCmdk(); return; }
      var it = ev.target.closest ? ev.target.closest("[data-cmdk]") : null;
      if (it) { var v = it.getAttribute("data-cmdk"); closeCmdk(); setView(v); }
    });
    renderList();
    setTimeout(function () { input.focus(); }, 20);
  }
  function closeUserMenu() { var m = document.getElementById("userMenu"); if (m) m.remove(); }
  function toggleUserMenu() {
    if (document.getElementById("userMenu")) { closeUserMenu(); return; }
    var idn = identity();
    var m = document.createElement("div");
    m.id = "userMenu"; m.className = "user-menu"; m.setAttribute("role", "menu");
    m.innerHTML = '<div class="um-head"><b>' + esc(idn.name) + "</b><span>" + esc(idn.role) + "</span></div>" +
      '<button type="button" data-act="go" data-id="settings">الإعدادات</button>' +
      '<button type="button" data-act="go" data-id="users">المستخدمون</button>' +
      '<button type="button" data-act="logoutBtnMenu">خروج</button>';
    document.body.appendChild(m);
    setTimeout(function () {
      document.addEventListener("click", function once(ev) {
        if (!ev.target.closest || !ev.target.closest("#userMenu")) { closeUserMenu(); document.removeEventListener("click", once); }
      });
    }, 0);
  }
  window.DashActions = window.DashActions || {};
  window.DashActions["logoutBtnMenu"] = function () { closeUserMenu(); logout(); };
  window.DashActions["retry-hr"] = function () {
    S.hrError = null; render();
    bootstrap().then(function () { render(); }).catch(function (err) {
      S.hrError = (err && err.message) || "تعذّر التحميل"; render();
    });
  };

  function setView(view, sel) {
    S.view = view;
    if (sel !== undefined) S.sel = sel;
    render();
    /* الأجزاء الإضافية للشاشة (سلف، جزاءات، ...) بتتجاب عند الطلب */
    try {
      var p = ensureViewParts_(view);
      if (p && p.then) p.then(function () { if (S.view === view) render(); });
    } catch (e) {}
  }

  /* الحروف الأولى من أول كلمتين — للصور الرمزية، ومفيش علامة تعجب ولا شرطة */
  function initials(name) {
    var words = String(name || "").replace(/\s+/g, " ").trim().split(" ").filter(function (w) { return w.length; });
    if (!words.length) return "";
    var out;
    if (words.length === 1) { var w0 = Array.from(words[0]); out = w0.slice(0, 2).join(""); }
    else { out = words.slice(0, 2).map(function (w) { return Array.from(w)[0] || ""; }).join(""); }
    return out || "";
  }

  /* اسم اللي داخل اللوحة ودوره — من الجلسة مش من نص ثابت */
  /* متغيرات العلامة الحالية للوثائق المطبوعة (نافذة لوحدها مش واخدة الـ CSS) */
  function brandVars() {
    var cs = getComputedStyle(document.documentElement);
    function v(n, d) { var x = cs.getPropertyValue(n).trim(); return x || d; }
    return ":root{--brand:" + v("--brand", "") + ";--brand-2:" + v("--brand-2", "") + ";--lime:" + v("--lime", "") + ";--on-dark-3:" + v("--on-dark-3", "") + "}";
  }
  function identity() {
    /* الاسم والمسمى من جلسة الدخول، وبعدها من إعدادات الشركة.
       لو مش مسجل بنكتب «مش مسجل» مرة واحدة بدل ما نكرر «المالك / المالك» */
    function sv(k) {
      var rows = (S.hr && S.hr.settings) || [];
      var r = rows.filter(function (x) { return String(x.key) === k; })[0];
      return r && r.value ? String(r.value).trim() : "";
    }
    var name = (S.user && String(S.user.name || "").trim()) || sv("company.ownerName") || "";
    var role = (S.user && String(S.user.jobTitle || "").trim()) || ROLE_LABEL[S.role] || "";
    if (!name) name = "مش مسجل";
    /* «مش مسجل» مرة واحدة: لو الاسم مش مسجل، المسمى بيفضل فاضي بدل ما يتكرر */
    if (name === "مش مسجل") role = "";
    else if (!role || role === name) role = "مش مسجل";
    return { name: name, role: role, initial: name === "مش مسجل" ? "؟" : initials(name) };
  }
  function applyBrandMark() {
    try {
      var rows = (S.hr && S.hr.settings) || [];
      function sv(k) { var r = rows.filter(function (x) { return String(x.key) === k; })[0]; return r && r.value ? String(r.value) : ""; }
      var logo = sv("company.logoUrl");
      var mark = document.querySelector(".side-mark");
      if (!mark || !logo) return;
      mark.innerHTML = '<img src="' + logo.replace(/"/g, "&quot;") + '" alt="" style="width:100%;height:100%;object-fit:contain;border-radius:10px">';
      mark.classList.add("has-logo");
    } catch (e) {}
  }
  function applyIdentity() {
    applyBrandMark();
    var idn = identity();
    if ($("userName")) $("userName").textContent = idn.name;
    if ($("userRole")) $("userRole").textContent = idn.role;
    if ($("userAv")) $("userAv").textContent = idn.initial || "م";
    if ($("sideUserName")) $("sideUserName").textContent = idn.name;
    if ($("sideUserRole")) $("sideUserRole").textContent = idn.role;
    if ($("sideUserAv")) $("sideUserAv").textContent = idn.initial || "م";
  }

  /* ---------- على الموبايل: أي جدول بيتحوّل كروت تلقائيًا ----------
     الجداول مخفية على الموبايل، فبدل ما كل شاشة تكرر نفس الكود، بنبني
     كروت من نفس الخلايا (والأزرار بتتنقل زي ما هي، والحدث مفوّض). */
  function tablesToCards(root) {
    if (!root || !window.matchMedia || !window.matchMedia("(max-width: 600px)").matches) return;
    var wraps = root.querySelectorAll(".table-wrap");
    Array.prototype.forEach.call(wraps, function (wrap) {
      if (wrap.getAttribute("data-carded") === "1") return;
      /* الجداول اللي الشاشة قالت عليها «للديسكتوب بس» عندها كروت مكتوبة بنفسها */
      if (wrap.closest && wrap.closest(".desk-only")) return;
      var table = wrap.querySelector("table");
      if (!table) return;
      var heads = Array.prototype.map.call(table.querySelectorAll("thead th"), function (th) { return (th.textContent || "").trim(); });
      var rows = table.querySelectorAll("tbody tr");
      if (!rows.length) return;
      var host = document.createElement("div");
      host.className = "mobile-cards";
      Array.prototype.forEach.call(rows, function (tr) {
        var cells = Array.prototype.slice.call(tr.children);
        if (!cells.length) return;
        var last = cells[cells.length - 1];
        var acts = last ? last.querySelectorAll("button, a.btn") : [];
        var body = acts.length ? cells.slice(1, cells.length - 1) : cells.slice(1);
        var card = document.createElement("div");
        card.className = "mobile-card";
        var top = document.createElement("div");
        top.className = "mc-top";
        var nm = document.createElement("div");
        nm.className = "mc-name truncate";
        var nameParts = [];
        if (cells[0]) Array.prototype.forEach.call(cells[0].children, function (ch) {
          var tt = (ch.innerText || "").trim(); if (tt) nameParts.push(tt);
        });
        nm.textContent = nameParts.length ? nameParts.join(" · ") : ((cells[0] && cells[0].innerText.trim()) || "—");
        var sp = document.createElement("span");
        sp.className = "spacer";
        top.appendChild(nm); top.appendChild(sp);
        if (acts.length) {
          var badgeCell = body.length > 1 ? body[body.length - 1] : null;
          if (badgeCell && badgeCell.querySelector(".badge")) top.appendChild(badgeCell.querySelector(".badge").cloneNode(true));
        }
        card.appendChild(top);
        var meta = document.createElement("div");
        meta.className = "mc-meta";
        meta.style.flexDirection = "column";
        meta.style.alignItems = "flex-start";
        meta.style.gap = "4px";
        body.forEach(function (td, i) {
          var val = (td.innerText || "").trim();
          if (!val) return;
          var label = heads[i + 1] || "";
          var line = document.createElement("span");
          line.textContent = (label ? label + ": " : "") + val;
          meta.appendChild(line);
        });
        card.appendChild(meta);
        if (acts.length) {
          var row = document.createElement("div");
          row.className = "approval-actions";
          Array.prototype.forEach.call(acts, function (b) { row.appendChild(b.cloneNode(true)); });
          card.appendChild(row);
        }
        var rowAct = tr.getAttribute("data-act");
        if (rowAct) {
          card.setAttribute("data-act", rowAct);
          if (tr.getAttribute("data-id")) card.setAttribute("data-id", tr.getAttribute("data-id"));
        }
        host.appendChild(card);
      });
      if (host.children.length) {
        wrap.parentNode.insertBefore(host, wrap.nextSibling);
        wrap.setAttribute("data-carded", "1");
      }
    });
  }

  /* زر «تصدير» جوه الشاشة: يظهر بس لو فيه جدول فيه صفوف، وبيتحط مع أزرار الشاشة */
  function mountExportInScreen() {
    var content = $("content");
    if (!content) return;
    var t = content.querySelector("table.data, table");
    var hasRows = t && t.querySelectorAll("tbody tr").length > 0;
    if (!hasRows) return;
    if (content.querySelector("[data-act=\"export-menu\"]")) return;
    /* شاشة ليها شيت «المزيد» بتحط التصدير جواه — مش بنحط زر تاني في وشها */
    if (content.querySelector("[data-export-in-more]")) return;
    var host = content.querySelector(".file-actions") || content.querySelector(".page-head") || content.querySelector(".card-head");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn small";
    btn.setAttribute("data-act", "export-menu");
    btn.textContent = "تصدير";
    if (host) host.appendChild(btn);
  }

  function render() {
    /* مفتاح الدخول: PIN للمالك أو توكن مستخدم مسمّى — الاتنين بيفتحوا اللوحة */
    if (!S.pin && !S.token) { $("appView").hidden = true; $("loginView").hidden = false; return; }
    $("loginView").hidden = true;
    $("appView").hidden = false;
    applyIdentity();
    renderNav();
    var fn = VIEWS[S.view] || VIEWS.hr_overview || VIEWS.overview;
    var out;
    if (S.hrError && S.view !== "overview") {
      out = { title: "تعذّر التحميل", crumb: "",
        html: '<div class="card"><div class="empty"><strong>تعذّر التحميل — إعادة المحاولة</strong>' +
          '<p class="small muted">' + esc(S.hrError) + '</p>' +
          '<button class="btn primary" data-act="retry-hr" type="button">إعادة المحاولة</button></div></div>' };
    } else {
      out = fn();
    }
    $("pageTitle").textContent = out.title || "";
    $("pageTitle").hidden = !out.title;
    var ph = document.querySelector(".page-head");
    if (ph) ph.classList.toggle("compact", !out.title);
    $("pageCrumb").textContent = out.crumb || "";
    var crumbCur = document.getElementById("crumbCur");
    var gid = groupOfView(S.view);
    var gname = "";
    for (var gi = 0; gi < NAV.length; gi++) if (NAV[gi] && NAV[gi].id === gid) gname = NAV[gi].name || "";
    if (crumbCur) {
      crumbCur.textContent = "";
      var cr = document.getElementById("crumbs");
      var secName = "";
      for (var si = 0; si < NAV.length; si++) if (NAV[si] && NAV[si].id === gid && NAV[si].section) secName = NAV_SECTIONS[NAV[si].section] || "";
      if (cr) cr.innerHTML = (secName ? "<span>" + esc(secName) + "</span>" : "") +
        (gname ? "<span>" + esc(gname) + "</span>" : "") +
        (out.title ? '<span class="cur">' + esc(out.title) + "</span>" : "");
    }
    var pah = document.getElementById("pageActions");
    if (pah) pah.innerHTML = out.primary || "";
    var pth = document.getElementById("pageTabs");
    if (pth) {
      var gItems = [], lead = "";
      var secItems = null;
      try { if (window.MasarSettingsSectionOf) secItems = window.MasarSettingsSectionOf(S.view); } catch (e) {}
      if (secItems) {
        lead = '<button type="button" class="ptab ptab-back" data-nav="settings">الإعدادات</button>';
        gItems = secItems.map(function (it) { return [it[0], it[1]]; }).filter(function (it) { return VIEWS[it[0]]; });
      } else {
        NAV.forEach(function (g) { if (g && g.id === gid && g.items) gItems = g.items.slice(); });
        gItems = gItems.filter(function (it) { return VIEWS[it[0]] && it[0] !== "emp_new" && it[0] !== "emp_import"; });
      }
      if (lead || gItems.length > 1) {
        pth.innerHTML = lead + gItems.map(function (it) {
          return '<button type="button" class="ptab' + (S.view === it[0] ? " on" : "") + '" data-nav="' + esc(it[0]) + '"' +
            (S.view === it[0] ? ' aria-current="page"' : "") + ">" + esc(it[1]) + "</button>";
        }).join("");
        pth.hidden = false;
        if (window.MasarTabStrip) window.MasarTabStrip.bind(pth);
      } else { pth.innerHTML = ""; pth.hidden = true; }
    }
    var pfh = document.getElementById("pageFilters");
    if (pfh) { pfh.innerHTML = out.filters || ""; pfh.hidden = !out.filters; }
    var nd = document.getElementById("notifDot");
    if (nd) nd.hidden = !((S.hr && (S.hr.leaves || []).filter(function (l) { return l.status === "pending"; }).length) || 0);
    /* شريط «مفلتر على موظف» — بيظهر في أي شاشة اتفتحت من ملف الموظف */
    var focusBar = "";
    if (S.empFocus) {
      var fe = (S.hr && S.hr.employees || []).filter(function (x) { return String(x.id) === String(S.empFocus); })[0];
      focusBar = '<div class="focus-bar"><span>مفلتر على: <b>' + esc(fe ? fe.name : "موظف") + "</b></span>" +
        '<button class="btn small" type="button" data-act="emp-focus-clear">إظهار الكل</button></div>';
    }
    var v3body = out.html;
    var v3core = !window.MasarV3IsCore || window.MasarV3IsCore(S.view);
    if (!v3core && window.MasarV3Wrap) v3body = window.MasarV3Wrap(S.view, v3body);
    $("content").innerHTML = focusBar + v3body;
    if (!v3core && window.MasarV3Enhance) window.MasarV3Enhance($("content"));
    if (out.after) out.after();
    tablesToCards($("content"));
    mountExportInScreen();
    if ($("sideNote")) $("sideNote").textContent = DEMO ? "وضع تجريبي — بيانات وهمية" : "متصل بالباك-إند";
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    if (typeof window.MasarScreenLog === "function") window.MasarScreenLog(S.view, out.title || "");
  }

  /* تاريخ النهاردة بشهر النهاردة بتوقيت القاهرة — مش UTC.
     من غير كده بين 12 و2 بالليل التاريخ بيرجع يوم ورا ومسير الشهر يختلف عن التقارير. */
  function todayISO() {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    } catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function thisMonthISO() { return todayISO().slice(0, 7); }

  function applyAdmin_(res) {
    res = res || {};
    S.jobs = res.jobs || [];
    S.candidates = res.candidates || [];
    S.logs = res.logs || [];
    S.schemaVersion = res.schemaVersion === undefined ? null : res.schemaVersion;
    S.caps = res.capabilities || {};
    S.lastSync = new Date();
    return res;
  }
  function applyHr_(res, lp) {
    var hr = {
      employees: [], departments: [], attendance: [], leaves: [], settings: [],
      payroll: [], reviews: [], requests: [], objectives: [],
      leaveTypes: [], leaveGroups: [], leaveBalances: [], holidays: [], approvalSteps: [], salaryItems: []
    };
    Object.keys(res || {}).forEach(function (k) {
      if (k === "ok" || k === "capabilities" || k === "schemaVersion") return;
      if (Object.prototype.toString.call(res[k]) === "[object Array]") hr[k] = res[k];
      else if (k === "roleMatrix" || k === "myPermissions") hr[k] = res[k];
    });
    S.hr = hr;
    S.hrCaps = (res && res.capabilities) || {};
    S.hrSchema = (res && res.schemaVersion) || 0;
    S.hrError = null;
    var bals = (lp && lp.balances) || [];
    if (bals.length) {
      hr.leaveBalances = bals.map(function (b) {
        return {
          id: String(b.employeeId) + "-" + String(b.typeCode) + "-" + String(b.year),
          employeeId: b.employeeId, employeeName: b.employeeName, year: b.year,
          type: b.typeName || b.typeCode, leaveType: b.typeName || b.typeCode, typeCode: b.typeCode,
          entitled: b.entitled, used: b.used, pending: b.pending, remaining: b.remaining,
          available: b.available, carried: b.carried, adjusted: b.adjusted, source: b.source,
          unseeded: b.source === "movements" && !(Number(b.entitled) || 0) && !(Number(b.carried) || 0)
        };
      });
    }
    return res;
  }
  /* bootstrap: طلب واحد يجيب كل اللي أول رسم محتاجه */
  function bootstrap() {
    return api({ action: "bootstrap", pin: S.pin }).then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error) || "تعذّر تحميل البيانات");
      if (res.admin) applyAdmin_(res.admin);
      applyHr_(res.hr, res.leavePolicy);
      HR_CORE_PARTS.forEach(function (k) { hrPartsLoaded_()[k] = true; });
      /* بيانات التوظيف تكمل في الخلفية بعد أول رسم */
      setTimeout(function () { if (S.pin || S.token) adminData().catch(function () {}); }, 50);
      return res;
    }).catch(function (err) {
      /* الباك-إند القديم مش فيه bootstrap: رجوع للطلبين قبل أي تصنيف تاني */
      if (err && (err.code === "unknown_action" || /غير معروف/.test(String(err.message || "")))) {
        return Promise.all([adminData(), loadHr()]).then(function () { return { ok: true }; });
      }
      if (err && err.code === "server") throw err;
      S.hrError = err && err.message ? err.message : "تعذّر تحميل بيانات الموظفين";
      throw err;
    });
  }

  var HR_CORE_PARTS = ["employees", "departments", "settings", "attendance", "leaves", "payroll", "leaveTypes", "leaveGroups"];
  var HR_VIEW_PARTS = {
    loans: ["loans"], penalties: ["penalties"], grievances: ["grievances"], training: ["trainings", "trainingEnrollments"],
    training_matrix: ["trainings", "trainingEnrollments"], onboarding: ["onboardingTasks"], assets: ["custody"],
    objectives: ["objectives"], performance: ["reviews", "reviewCycles"], requests: ["requests"],
    letters: ["letters", "letterTemplates"], letters_official: ["letterTemplates"], documents: ["documents"],
    devices: ["devices", "deviceSyncLog"], accounts: ["accounts", "postingMap"], skills: ["skills", "skillScales", "employeeSkills"],
    skill_matrix: ["skills", "employeeSkills"], job_skills: ["jobSkills"], tasks: ["tasks"], rewards: ["rewards"],
    alerts: ["alertRules", "alertLog", "alertSchedules"], alert_center: ["alertRules", "alertLog", "alertSchedules"],
    alert_rules: ["alertRules", "alertSchedules"], roster: ["roster"], transactions: ["transactions", "currencies", "dimensions"],
    permissions: ["permissions", "missions"], missions: ["missions"], reports_hub: ["penalties", "grievances", "trainings", "trainingEnrollments", "custody", "loans"],
    reports: ["penalties", "grievances", "trainings", "custody", "loans"], cycles: ["reviewCycles"], expiry: ["letters", "documents"],
    screen_log: [], payroll_insurance: [], payroll_journal: [], payroll_analysis: [], kpis: ["penalties", "grievances", "trainings", "custody", "loans"],
    /* الشاشات اللي كانت بتفتح فاضية على اللايف لأن أجزاءها مكانتش في الخريطة:
       الملف الشخصي، الطلبات والإذون، البصمة، العطلات، المسيرات، القوالب، باني التقارير،
       الإعدادات، الورديات، الأجازات الأسبوعية، العملات. */
    employee: ["documents", "leaveBalances", "shifts", "trainings", "tasks", "objectives", "employeeSkills", "jobSkills"],
    att_requests: ["permissions", "missions"],
    attendance: ["permissions", "missions"],
    fingerprint: ["shifts"],
    perf_templates: ["evalTemplates"],
    report_builder: ["reportDefs"],
    settings: ["shifts", "skills", "skillScales"],
    shifts: ["shifts"],
    weekly_offs: ["shifts"],
    currencies: ["currencies", "dimensions"]
  };
  function hrPartsLoaded_() { return S.hrParts || (S.hrParts = {}); }
  function loadHrParts_(parts) {
    var have = hrPartsLoaded_();
    var need = (parts || []).filter(function (k) { return !have[k]; });
    if (!need.length) return Promise.resolve();
    return api({ action: "hrData", pin: S.pin, parts: need }).then(function (res) {
      S.hr = S.hr || {};
      Object.keys(res || {}).forEach(function (k) {
        if (k === "ok" || k === "capabilities" || k === "schemaVersion" || k === "roleMatrix" || k === "myPermissions") return;
        if (Object.prototype.toString.call(res[k]) === "[object Array]") S.hr[k] = res[k];
      });
      need.forEach(function (k) { have[k] = true; });
    }).catch(function () {});
  }
  function ensureViewParts_(view) {
    var extra = HR_VIEW_PARTS[view] || [];
    return loadHrParts_(extra);
  }

  function loadHr() {
    /* بعد أي حفظ: بنجيب الأجزاء اللي الشاشات فتحتها فعلاً، مش الجدول كله من أول وجديد.
       أول تحميل (مفيش أجزاء معروفة) بيفضل طلب كامل زي الأول. */
    var have = hrPartsLoaded_();
    var loaded = Object.keys(have).filter(function (k) { return have[k]; });
    var body = { action: "hrData", pin: S.pin };
    if (loaded.length) body.parts = loaded;
    return api(body).then(function (res) {
      /* بناخد كل المصفوفات اللي الباك-إند بيرجعها، مش قائمة ثابتة،
         عشان أي جدول جديد يظهر من غير ما نلمس الملف ده تاني. */
      /* بنبدأ من اللي محمّل أصلاً عشان طلب جزئي ما يمسحش باقي الشاشات */
      var hr = {};
      Object.keys(S.hr || {}).forEach(function (k) { hr[k] = S.hr[k]; });
      ["employees", "departments", "attendance", "leaves", "settings",
        "payroll", "reviews", "requests", "objectives",
        "leaveTypes", "leaveGroups", "leaveBalances", "holidays", "approvalSteps", "salaryItems"].forEach(function (k) {
        if (hr[k] === undefined) hr[k] = [];
      });
      Object.keys(res || {}).forEach(function (k) {
        if (k === "ok" || k === "capabilities" || k === "schemaVersion") return;
        if (Object.prototype.toString.call(res[k]) === "[object Array]") hr[k] = res[k];
        /* كائنات السياسة (مصفوفة الأدوار وصلاحياتي) مش مصفوفات، وبنحتاجها زي ما هي */
        else if (k === "roleMatrix" || k === "myPermissions") hr[k] = res[k];
      });
      S.hr = hr;
      S.hrCaps = res.capabilities || {};
      S.hrSchema = res.schemaVersion || 0;
      S.hrError = null;
      /* hrData بيرجّع صفوف LeaveBalances الخام (التسويات بس). الرصيد الحقيقي
         (المستحق − المستخدم) بيتحسب في الباك إند في leavePolicy، فبنحلّ محل
         الصفوف الخام بالرصيد المحسوب مرة واحدة هنا — كل الشاشات بتقرا
         leaveBalances من مكان واحد، فمفيش شاشة بتقول «مفيش أرصدة» وهي فيها رصيد. */
      /* leavePolicy بيتطلب بس لو الأرصدة جزء من اللي بنعيد تحميله */
      if (loaded.length && loaded.indexOf("leaveBalances") < 0) return res;
      return api({ action: "leavePolicy", pin: S.pin }).then(function (lp) {
        var bals = (lp && lp.balances) || [];
        if (bals.length) {
          hr.leaveBalances = bals.map(function (b) {
            return {
              id: String(b.employeeId) + "-" + String(b.typeCode) + "-" + String(b.year),
              employeeId: b.employeeId, employeeName: b.employeeName, year: b.year,
              type: b.typeName || b.typeCode, leaveType: b.typeName || b.typeCode, typeCode: b.typeCode,
              entitled: b.entitled, used: b.used, pending: b.pending, remaining: b.remaining,
              available: b.available, carried: b.carried, adjusted: b.adjusted, source: b.source,
              /* الحركات فيها خصم الإجازة بس من غير استحقاق مرحّل = الرصيد ده مش رقم حقيقي */
              unseeded: b.source === "movements" && !(Number(b.entitled) || 0) && !(Number(b.carried) || 0)
            };
          });
        }
        return res;
      }).catch(function () { return res; });
    }).catch(function (err) {
      S.hrError = err && err.message ? err.message : "تعذّر تحميل بيانات الموظفين";
      return null;
    });
  }

  function reload() {
    return Promise.all([adminData(), loadHr()]).then(function () {
      render();
    }).catch(function (err) {
      if (err && err.code === "server") { logout(err.message); return; }
      toast(err.message || "تعذّر تحميل البيانات", true);
    });
  }

  /* ---------------- compatibility (محسوبة من البيانات) ---------------- */
  function filled(v) { return v !== "" && v !== null && v !== undefined; }
  function compat(c) {
    var job = jobById(c.jobId) || {};
    var req = String(job.requirements || "") + " " + String(job.description || "");
    var reqYears = (req.match(/خبرة\s*(\d+)/) || [])[1];
    var years = num(c.experienceYears);
    var expPct = reqYears ? Math.min(100, Math.round(years / Math.max(1, num(reqYears)) * 100))
      : (years ? Math.min(100, 50 + years * 10) : 40);

    var skills = String(c.skills || "").toLowerCase();
    var tokens = skills.split(/[,،\s]+/).filter(function (t) { return t.length > 1; });
    var matched = tokens.filter(function (t) { return req.toLowerCase().indexOf(t) >= 0; }).length;
    var skillPct = tokens.length ? Math.round((matched / tokens.length) * 100) : 0;
    if (tokens.length && skillPct === 0) skillPct = 35;

    var eduPct = 60;
    var edu = String(c.education || "");
    if (edu && req.indexOf("بكالوريوس") >= 0) eduPct = /بكالوريوس|ليسانس|ماجستير|دكتوراه/.test(edu) ? 100 : 55;
    else if (edu) eduPct = 75;

    var fields = ["name", "phone", "email", "city", "age", "experienceYears", "education", "skills",
      "currentSalary", "expectedSalary", "noticePeriod", "cvFileName", "cvUrl", "customAnswer"];
    var filledCount = fields.filter(function (f) { return filled(c[f]); }).length;
    var completeness = Math.round(filledCount / fields.length * 100);

    var overall = Math.round(skillPct * 0.3 + expPct * 0.3 + eduPct * 0.15 + completeness * 0.25);
    return {
      skills: skillPct, experience: expPct, education: eduPct, completeness: completeness,
      overall: overall, manual: filled(c.screeningScore) && c.screeningScore !== ""
    };
  }
  function scoreOf(c) {
    if (filled(c.screeningScore) && String(c.screeningScore).trim() !== "") {
      return { value: Math.max(0, Math.min(100, num(c.screeningScore))), manual: true };
    }
    return { value: compat(c).overall, manual: false };
  }
  function avgScore(c) {
    var vals = SCORE_FIELDS.map(function (f) { return num(c[f[0]]); }).filter(function (v) { return v > 0; });
    if (!vals.length) return 0;
    return vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
  }

  /* ---------------- login ---------------- */
  var demoAutoDone = false;
  function showLogin(msg) {
    if (DEMO && !msg && !demoAutoDone) {
      demoAutoDone = true;
      setTimeout(function () { if (!$("loginView").hidden) login("1234"); }, 120);
    }
    $("appView").hidden = true;
    $("loginView").hidden = false;
    var err = $("loginError");
    err.textContent = msg || "";
    err.hidden = !msg;
    var hint = $("loginHint");
    hint.hidden = !DEMO;
    hint.innerHTML = DEMO
      ? "وضع تجريبي: مفيش ربط بـ Apps Script. رقم الدخول <b>1234</b> (من config.js)."
      : "رقم الدخول بيتحقق منه Apps Script بتاعك.";
    setTimeout(function () { var p = $("pin"); if (p) p.focus(); }, 60);
  }

  /* بعد أي دخول ناجح: تحميل البيانات وفتح أول صفحة مسموحة للدور */
  function afterAuth(res) {
    S.jobs = res.jobs || []; S.candidates = res.candidates || []; S.logs = res.logs || [];
    S.schemaVersion = res.schemaVersion === undefined ? null : res.schemaVersion;
    S.caps = res.capabilities || {};
    S.lastSync = new Date();
    var first = firstAllowedView();
    S.view = S.view && S.view !== "overview" && navAllowed(groupOfView(S.view)) ? S.view : first;
    $("loginView").hidden = true;
    render();
    return bootstrap().then(function () { render(); });
  }
  function firstAllowedView() {
    if (S.role === "hr_admin" || S.role === "hr_manager") return "hr_overview";
    if (S.role === "payroll_officer") return "payroll";
    if (S.role === "recruiter") return "candidates";
    return "self_service";
  }
  function loginUser(identity, password) {
    var btn = $("userLoginBtn");
    btn.disabled = true; btn.textContent = "بيتم الدخول…";
    api({ action: "login", identity: identity, password: password }).then(function (res) {
      S.token = res.token; S.user = res.user || null; S.role = (res.user && res.user.role) || "employee";
      S.pin = null;
      saveSession(S.token, S.user);
      return api({ action: "adminData" }).then(afterAuth);
    }).then(function () {
      btn.disabled = false; btn.textContent = "دخول باسم مستخدم";
      if ($("userPass")) $("userPass").value = "";
    }).catch(function (err) {
      btn.disabled = false; btn.textContent = "دخول باسم مستخدم";
      showLogin(err.message || "بيانات الدخول غير صحيحة.");
    });
  }

  function login(pin) {
    var btn = $("loginBtn");
    btn.disabled = true; btn.textContent = "بيتم الدخول…";
    api({ action: "adminData", pin: pin }).then(function (res) {
      S.pin = pin; S.token = null; S.user = null; S.role = "hr_admin";
      clearSession();
      try { sessionStorage.setItem("masar.dash.pin", pin); } catch (e) {}
      S.jobs = res.jobs || []; S.candidates = res.candidates || []; S.logs = res.logs || [];
      S.schemaVersion = res.schemaVersion === undefined ? null : res.schemaVersion;
      S.caps = res.capabilities || {};
      S.lastSync = new Date();
      btn.disabled = false; btn.textContent = "دخول";
      $("pin").value = "";
      return afterAuth(res);
    }).catch(function (err) {
      btn.disabled = false; btn.textContent = "دخول";
      if (window.MASAR_DEBUG) { try { console.log("MASAR_ERR " + (err && err.stack || err)); } catch (e) {} }
      showLogin(err.message || "رقم الدخول غير صحيح.");
    });
  }

  function logout(msg) {
    S.pin = null;
    try { sessionStorage.removeItem("masar.dash.pin"); } catch (e) {}
    clearSession(); S.token = null; S.user = null; S.role = "hr_admin";
    S.candidates = []; S.jobs = []; S.logs = [];
    showLogin(msg);
  }

  /* ---------------- wiring ---------------- */
  function init() {
    var nt = document.getElementById("navToggle");
    if (nt) nt.addEventListener("click", function () {
      var sb = document.querySelector(".sidebar");
      var open = sb.classList.toggle("nav-open");
      nt.setAttribute("aria-expanded", open ? "true" : "false");
    });
    var name = cfg.companyName || "مسار – منصة التوظيف";
    var short = cfg.shortName || "مسار";
    /* الشعار والاسم من الإعدادات وقت الرسم — مفيش شعار متثبت في الكود */
    var sRows = (S.hr && S.hr.settings) || [];
    function sVal(k) { var r = sRows.filter(function (x) { return String(x.key) === k; })[0]; return r && r.value !== undefined && r.value !== null ? String(r.value) : ""; }
    var brandName = sVal("company.brandName") || sVal("company.name") || short;
    var logo = sVal("company.logoUrl");
    var mark = document.querySelector(".side-mark");
    if (mark) {
      if (logo) { mark.innerHTML = '<img src="' + logo.replace(/"/g, "&quot;") + '" alt="" style="width:100%;height:100%;object-fit:contain;border-radius:10px">'; mark.classList.add("has-logo"); }
      else { mark.textContent = initials(brandName) || "م"; mark.classList.add("no-arc"); }
    }
    document.title = "لوحة التحكم — " + name;
    $("sideName").textContent = short;
    $("loginTitle").textContent = "دخول فريق الموارد البشرية — " + short;

    $("loginForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var pin = $("pin").value.trim();
      if (!pin) { showLogin("اكتب رقم الدخول."); return; }
      login(pin);
    });
    if ($("userForm")) $("userForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var id = ($("userEmail").value || "").trim(), pw = $("userPass").value || "";
      if (!id || !pw) { showLogin("اكتب البريد وكلمة السر."); return; }
      loginUser(id, pw);
    });
    $("logoutBtn").addEventListener("click", function () { logout(); });
    var gs = $("globalSearch");
    if (gs) gs.addEventListener("focus", function () { gs.blur(); openCmdk(); });
    var gsBox = gs && gs.closest ? gs.closest(".tb-search") : null;
    if (gsBox) gsBox.addEventListener("click", function () { openCmdk(); });
    var ub = $("userBtn");
    if (ub) ub.addEventListener("click", function (ev) { ev.stopPropagation(); toggleUserMenu(); });
    var sub = document.getElementById("sideUserBtn");
    if (sub) sub.addEventListener("click", function (ev) { ev.stopPropagation(); toggleUserMenu(); });
    document.addEventListener("keydown", function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && (ev.key === "k" || ev.key === "K")) { ev.preventDefault(); openCmdk(); }
      else if (ev.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test((ev.target && ev.target.tagName) || "")) { ev.preventDefault(); openCmdk(); }
      else if (ev.key === "Escape") closeCmdk();
    });
    $("refreshBtn").addEventListener("click", function () {
      reload().then(function () { toast("اتحدّثت البيانات"); });
    });
    if ($("openApply")) $("openApply").addEventListener("click", function () { window.open("careers.html", "_blank", "noopener"); });

    /* ---- الشل: طي السايدبار، بحث عام، إشعارات، حساب ---- */
    var sideToggle = document.getElementById("sideToggle");
    if (sideToggle) sideToggle.addEventListener("click", function () {
      var sh = document.querySelector(".shell");
      if (!sh) return;
      sh.classList.toggle("side-collapsed");
      try { localStorage.setItem("masar.side.collapsed", sh.classList.contains("side-collapsed") ? "1" : "0"); } catch (e) {}
    });
    function applyCollapsed() {
      var sh0 = document.querySelector(".shell");
      if (!sh0) return;
      var want = false;
      try { want = localStorage.getItem("masar.side.collapsed") === "1"; } catch (e) {}
      /* على الموبايل الدرج مش بيتطبق عليه الطي */
      sh0.classList.toggle("side-collapsed", want && window.innerWidth >= 900);
    }
    applyCollapsed();
    window.addEventListener("resize", applyCollapsed);
    var gs = document.getElementById("globalSearch");
    if (gs) {
      gs.addEventListener("keydown", function (ev) {
        if (ev.key !== "Enter") return;
        var q = gs.value.trim();
        if (!q) return;
        S.empFilters = S.empFilters || { q: "", dept: "", status: "" };
        S.empFilters.q = q;
        setView("employees");
      });
    }
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "/" && document.activeElement !== gs && gs) {
        ev.preventDefault();
        gs.focus();
      }
    });
    var notifBtn = document.getElementById("notifBtn");
    if (notifBtn) notifBtn.addEventListener("click", function () { setView("notices"); });
    var userBtn = document.getElementById("userBtn");
    if (userBtn) userBtn.addEventListener("click", function () {
      var idn = identity();
      var ownerOnly = navAllowed("settings");
      modal("<h2>حسابك</h2>" +
        '<p class="small muted">' + esc(idn.name) + " — " + esc(idn.role) + "</p>" +
        '<div class="file-actions" style="justify-content:flex-start;margin-top:12px">' +
        (ownerOnly ? '<button class="btn small" data-act="go" data-id="settings">الإعدادات</button>' +
        '<button class="btn small" data-act="go" data-id="audit">سجل التغييرات</button>' : "") +
        '<button class="btn small danger" data-act="close-modal">إغلاق</button></div>');
    });

    /* عناصر <select> بتنفّذ إجراءها على change مش على click */
    /* تصدير موحّد لأي شاشة فيها جدول: Excel أو PDF من نفس الجدول المعروض */
    function currentTable() {
      var t = document.querySelector("main table.data") || document.querySelector("main table");
      if (!t) return null;
      /* الأعمدة بتتقري بالفهرس: عمود الأزرار (تعديل/حذف/نموذج) مش بيطلع في الملف،
         والعمود اللي فيه لينك بيطلع بالرابط نفسه مش بنص الزرار.
         قبل كده الملف كان بيطلع بعمود زيادة نصه «تعديل حذف نموذج» — ملف بيتبعت لبره. */
      var keep = [], head = [];
      [].forEach.call(t.querySelectorAll("thead th"), function (h, i) {
        var txt = h.innerText.trim();
        if (txt) { keep.push(i); head.push(txt); }
      });
      function cellText(td) {
        if (!td) return "";
        if (td.querySelector && td.querySelector("button")) return "";
        var a = td.querySelector ? td.querySelector("a[href]") : null;
        if (a) return a.getAttribute("href") || "";
        return td.innerText.replace(/\s+/g, " ").trim();
      }
      var rows = [].map.call(t.querySelectorAll("tbody tr"), function (tr) {
        var cells = [].map.call(tr.children, cellText);
        return keep.map(function (i) { return cells[i] === undefined ? "" : cells[i]; });
      });
      if (!head.length || !rows.length) return null;
      return { head: head, rows: rows };
    }
    function exportCurrent(kind) {
      var t = currentTable();
      if (!t) { toast("الشاشة دي مفيش فيها جدول يتصدّر", true); return; }
      var title = (document.querySelector("main h1, main h2") || {}).innerText || document.title;
      var name = "masar-" + (S.view || "export");
      if (!window.MasarExport) { toast("مكتبة التصدير مش محمّلة", true); return; }
      if (kind === "excel") MasarExport.excel(name, title, t.head, t.rows);
      else MasarExport.pdf(title, t.head, t.rows);
      toast(kind === "excel" ? "اتصدّر Excel" : "اتفتح ملف الطباعة/PDF");
    }
    window.DashActions = window.DashActions || {};
    window.DashActions["export-excel"] = function () { closeModal(); exportCurrent("excel"); };
    window.DashActions["export-pdf"] = function () { closeModal(); exportCurrent("pdf"); };
    /* التصدير بقى سياقي: بيتحط جوه الشاشة اللي فيها جدول فعلاً (شوف mountExportInScreen) */
    window.DashActions["export-menu"] = function () {
      var t = currentTable();
      if (!t) { toast("الشاشة دي مفيش فيها حاجة تتصدّر", true); return; }
      modal("<h2>تصدير</h2>" +
        '<div class="stack" style="gap:8px">' +
          '<button class="btn primary" data-act="export-excel">Excel</button>' +
          '<button class="btn" data-act="export-pdf">PDF / طباعة</button>' +
          '<button class="btn" data-act="close-modal">إلغاء</button>' +
        "</div>");
    };

    document.addEventListener("change", function (ev) {
      var el = ev.target.closest ? ev.target.closest("select[data-act]") : null;
      if (!el) return;
      var nm = el.getAttribute("data-act");
      if (window.DashActions && window.DashActions[nm]) {
        window.DashActions[nm](el.getAttribute("data-id") || "", el, ev);
      }
    });

    document.addEventListener("click", function (ev) {
      var grp = ev.target.closest("[data-navgrp]");
      if (grp) {
        var gid = grp.getAttribute("data-navgrp");
        /* في الوضع المطوي الأيقونة بتودّي على أول قسم في المجموعة،
           لأن عناصر المجموعة نفسها مخفية ومفيش حاجة تتفتح */
        var shellEl = document.querySelector(".shell");
        var collapsed = shellEl && shellEl.classList.contains("side-collapsed") && window.innerWidth >= 900;
        if (collapsed) {
          var gdef = NAV.filter(function (x) { return x.id === gid; })[0];
          var firstAllowed = gdef && gdef.items ? gdef.items.filter(function (it) { return navAllowed(gid); })[0] : null;
          if (firstAllowed) { setView(firstAllowed[0]); return; }
        }
        var wasOpen = navGroupOpen(gid);
        S.navOpen = S.navOpen || {};
        /* اقفل/افتح: لو كانت مفتوحة تتقفل، ولو مقفولة تتفتح وتقفل الباقي */
        Object.keys(S.navOpen).forEach(function (k) { S.navOpen[k] = false; });
        S.navOpen[gid] = !wasOpen;
        renderNav();
        /* على الموبايل الدرج يفضل مفتوح لما تفتح/تقفل مجموعة */
        var sbx = document.querySelector(".sidebar");
        if (sbx && window.innerWidth < 900) sbx.classList.add("nav-open");
        return;
      }
      var nav = ev.target.closest("[data-nav]");
      if (nav) { setView(nav.getAttribute("data-nav")); return; }
      var act = ev.target.closest("[data-act]");
      if (!act) return;
      var name = act.getAttribute("data-act");
      var id = act.getAttribute("data-id") || "";
      if (window.DashActions && window.DashActions[name]) {
        ev.preventDefault();
        window.DashActions[name](id, act, ev);
      }
    });

    if (S.token) {
      adminData().then(afterAuth).catch(function (err) {
        /* التوكن انتهى أو اتلغى: نرجع لشاشة الدخول، والـ PIN بيفضل شغال */
        clearSession(); S.token = null; S.user = null; S.role = "hr_admin";
        if (S.pin) { login(S.pin); } else { logout(err.message); }
      });
    } else if (S.pin) {
      bootstrap().then(function () { S.view = "hr_overview"; render(); }).then(function () { render(); })
        .catch(function (err) { logout(err.message); });
    } else {
      showLogin();
    }
  }

  window.D = {
    cfg: cfg, DEMO: DEMO, S: S, STAGES: STAGES, STAGE_LABEL: STAGE_LABEL, REASONS: REASONS,
    SCORE_FIELDS: SCORE_FIELDS, VIEWS: VIEWS, NAV: NAV,
    esc: esc, initials: initials, num: num, mask: mask, pl: pl, money: money, fmtDate: fmtDate, fmtDateTime: fmtDateTime,
    daysBetween: daysBetween, waNumber: waNumber, stageLabel: stageLabel, bucketOf: bucketOf,
    parseNotes: parseNotes, noteLine: noteLine, hasOffer: hasOffer, jobById: jobById, candById: candById,
    compat: compat, scoreOf: scoreOf, avgScore: avgScore, filled: filled,
    api: api, adminData: adminData, saveCandidate: saveCandidate, reload: reload, listPage: listPage,
    loadHr: loadHr, hr: function () { return S.hr; },
    todayISO: todayISO, thisMonthISO: thisMonthISO,
    render: render, setView: setView, renderNav: renderNav, toast: toast, brandVars: brandVars,
    modal: modal, closeModal: closeModal, logout: logout, login: login, addNav: addNav
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
