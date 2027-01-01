/* =====================================================================
   صفحة التقديم — مسار
   بتستخدم نفس عقد الـ API بتاع الموقع الأصلي:
     POST {webAppUrl}  { action:"publicJobs" }                -> {ok, jobs:[…]}
     POST {webAppUrl}  { action:"apply", candidate, cvFile }   -> {ok, id} | {ok:false, error}
   config.js ما اتغيرش: بنقرأ منه webAppUrl و companyName بس.
   ===================================================================== */
(function () {
  "use strict";

  var CONFIG = window.MASAR_CONFIG || {};
  var DEMO = !CONFIG.webAppUrl;

  var SOURCES = ["فيسبوك", "وظائف.كوم / Wuzzuf", "لينكدإن", "ترشيح من موظف", "إعلان داخلي", "واتساب", "أخرى"];
  var EDUCATION = ["ثانوية عامة", "دبلوم", "بكالوريوس / ليسانس", "ماجستير", "دكتوراه", "أخرى"];
  var MILITARY = ["أدى الخدمة", "معافى", "مؤجل", "غير مطلوب / أنثى", "أخرى"];
  var NOTICE = ["متاح فوراً", "أسبوع", "أسبوعين", "شهر", "أكثر من شهر"];

  var moneyFmt = new Intl.NumberFormat("en-US");

  var state = { jobs: [], jobId: "", jobUnavailable: false, cvFile: null, busy: false, done: null };
  var $ = function (id) { return document.getElementById(id); };

  /* ---------------- utils ---------------- */
  function esc(v) {
    return String(v === undefined || v === null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }

  function normalizePhone(raw) {
    var s = String(raw || "")
      .replace(/[\u0660-\u0669]/g, function (ch) { return String(ch.charCodeAt(0) - 0x660); })
      .replace(/[\u06F0-\u06F9]/g, function (ch) { return String(ch.charCodeAt(0) - 0x6F0); });
    var d = s.replace(/[^\d]/g, "");
    if (d.indexOf("0020") === 0) d = d.slice(2);
    else if (/^0201[0125]\d{8}$/.test(d)) d = d.slice(1);
    if (/^01\d{9}$/.test(d)) d = "20" + d.slice(1);
    else if (/^1\d{9}$/.test(d)) d = "20" + d;
    return d;
  }
  function validPhone(raw) {
    var d = normalizePhone(raw);
    return /^201[0125]\d{8}$/.test(d) || (d.length >= 10 && d.length <= 15 && d.indexOf("20") !== 0);
  }
  function salaryRange(j) {
    var a = num(j.salaryMin), b = num(j.salaryMax);
    if (a && b) return moneyFmt.format(a) + " – " + moneyFmt.format(b) + " ج.م.";
    if (a) return "من " + moneyFmt.format(a) + " ج.م.";
    if (b) return "حتى " + moneyFmt.format(b) + " ج.م.";
    return j.salaryNote ? String(j.salaryNote) : "الراتب يُحدد في المقابلة";
  }
  function toast(msg, isError) {
    var t = $("toast");
    t.textContent = msg;
    t.className = "toast show" + (isError ? " error" : "");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.className = "toast"; }, 4200);
  }
  function bdi(text) {
    var b = document.createElement("bdi");
    b.setAttribute("dir", "ltr");
    b.textContent = text;
    return b;
  }

  /* ---------------- API ---------------- */
  function api(payload) {
    if (DEMO) return demoApi(payload);
    return fetch(CONFIG.webAppUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); })
      .catch(function () {
        return { ok: false, error: "تعذّر الاتصال بالخادم. تأكد من الإنترنت وحاول تاني." };
      });
  }

  /* وضع تجريبي محلي لما webAppUrl يكون فاضي (مش الحالة على الموقع الحالي) */
  function demoApi(payload) {
    var KEY = "masar.apply.demo.v1";
    return new Promise(function (resolve) {
      setTimeout(function () {
        if (payload.action === "publicJobs") {
          resolve({ ok: true, jobs: DEMO_JOBS });
          return;
        }
        if (payload.action === "apply") {
          var list = [];
          try { list = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) {}
          var id = "DEMO-" + String(list.length + 1).padStart(4, "0");
          list.push({ id: id, candidate: payload.candidate });
          try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
          resolve({ ok: true, id: id });
          return;
        }
        resolve({ ok: false, error: "أمر غير معروف." });
      }, 300);
    });
  }

  var DEMO_JOBS = [
    { id: "demo-1", title: "أخصائي موارد بشرية", department: "الموارد البشرية", location: "الإسكندرية",
      type: "دوام كامل", headcount: 1, salaryMin: 12000, salaryMax: 16000, status: "open",
      description: "دورة التوظيف كاملة من الإعلان لحد العرض.", requirements: "خبرة سنتين على الأقل.",
      customQuestion: "إيه أهم مؤشر بتقيس بيه نجاح التوظيف؟" },
    { id: "demo-2", title: "مندوب مبيعات", department: "المبيعات", location: "القاهرة", type: "دوام كامل",
      headcount: 3, salaryMin: 10000, salaryMax: 0, salaryNote: "", status: "open",
      description: "زيارة عملاء التجزئة والجملة.", requirements: "رخصة قيادة سارية.", customQuestion: "" }
  ];

  /* ---------------- render: jobs ---------------- */
  function renderJobs() {
    var grid = $("jobsGrid");
    var open = state.jobs.filter(function (j) { return j.status !== "closed"; });
    grid.innerHTML = "";
    $("statJobs").textContent = open.length;
    $("statJobsLabel").textContent = open.length === 1 ? "وظيفة متاحة" : "وظائف متاحة";
    var eyebrow = $("eyebrowText");
    if (eyebrow) eyebrow.textContent = open.length ? "بنستقبل طلبات الآن" : "مفيش وظائف متاحة دلوقتي";
    $("jobsCount").hidden = !open.length;
    $("jobsCount").textContent = open.length + (open.length === 1 ? " وظيفة" : " وظائف");
    $("jobsEmpty").hidden = open.length > 0;
    if (!open.length) { grid.hidden = true; return; }
    grid.hidden = false;

    open.forEach(function (job) {
      var card = document.createElement("article");
      card.className = "job-card";
      card.setAttribute("data-job-id", job.id);

      var top = document.createElement("div");
      top.className = "job-top";
      var tw = document.createElement("div");
      var h3 = document.createElement("h3");
      h3.className = "job-title";
      h3.textContent = job.title || "وظيفة";
      var dept = document.createElement("div");
      dept.className = "job-dept";
      dept.textContent = job.department || "";
      tw.appendChild(h3); tw.appendChild(dept);
      top.appendChild(tw);

      var chips = document.createElement("div");
      chips.className = "job-chips";
      [job.location, job.type].forEach(function (v) {
        if (!v) return;
        var c = document.createElement("span");
        c.className = "chip";
        c.textContent = v;
        chips.appendChild(c);
      });
      var sal = document.createElement("span");
      sal.className = "chip salary";
      sal.appendChild(bdi(salaryRange(job)));
      chips.appendChild(sal);

      var foot = document.createElement("div");
      foot.className = "job-foot";
      var hc = document.createElement("span");
      hc.className = "job-headcount";
      hc.textContent = job.headcount ? "عدد المطلوب: " + job.headcount : "";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-primary btn-sm";
      btn.textContent = "قدّم الآن";
      btn.addEventListener("click", function () { selectJob(job.id, true); });
      foot.appendChild(hc); foot.appendChild(btn);

      card.appendChild(top); card.appendChild(chips); card.appendChild(foot);
      grid.appendChild(card);
    });
  }

  /* ---------------- render: apply ---------------- */
  function fillOptions(selectId, options) {
    var sel = $(selectId);
    options.forEach(function (o) {
      var opt = document.createElement("option");
      opt.value = o;
      opt.textContent = o;
      sel.appendChild(opt);
    });
  }

  function selectJob(id, scroll) {
    var job = state.jobs.filter(function (j) { return j.id === id; })[0];
    if (!job) return;
    state.jobId = id;
    $("sumTitle").textContent = job.title || "";
    $("sumDept").textContent = job.department || "";
    $("sumLocation").textContent = job.location || "";
    var sal = $("sumSalary");
    sal.innerHTML = "";
    sal.appendChild(bdi(salaryRange(job)));
    sal.hidden = false;

    var details = $("jobDetails");
    details.innerHTML = "";
    if (job.description || job.requirements) {
      if (job.description) {
        var h = document.createElement("h3"); h.textContent = "وصف الوظيفة";
        var p = document.createElement("p"); p.textContent = job.description;
        details.appendChild(h); details.appendChild(p);
      }
      if (job.requirements) {
        var h2 = document.createElement("h3"); h2.textContent = "المتطلبات";
        var p2 = document.createElement("p"); p2.textContent = job.requirements;
        details.appendChild(h2); details.appendChild(p2);
      }
      details.hidden = false;
    } else {
      details.hidden = true;
    }

    var cf = $("customField");
    if (job.customQuestion) {
      cf.hidden = false;
      $("customLabel").textContent = job.customQuestion;
    } else {
      cf.hidden = true;
      $("customAnswer").value = "";
    }

    $("thanksSection").hidden = true;
    $("applySection").hidden = false;
    clearErrors();
    if (scroll) {
      $("applySection").scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(function () { $("name").focus({ preventScroll: true }); }, 320);
    }
  }

  /* ---------------- validation ---------------- */
  var FIELD_IDS = {
    name: "name", phone: "phone", email: "email", city: "city", age: "age",
    source: "source", education: "education", graduationYear: "graduationYear",
    militaryStatus: "militaryStatus", experienceYears: "experienceYears", skills: "skills",
    currentSalary: "currentSalary", expectedSalary: "expectedSalary",
    noticePeriod: "noticePeriod", availableStart: "availableStart", customAnswer: "customAnswer",
    cvUrl: "cvUrl"
  };

  /* ربط رسالة الخطأ بالحقل نفسه عشان قارئ الشاشة يسمعها */
  function linkError(el, boxId, msg) {
    if (!el) return;
    if (msg) {
      el.setAttribute("aria-invalid", "true");
      if (boxId) el.setAttribute("aria-describedby", boxId);
    } else {
      el.removeAttribute("aria-invalid");
      if (boxId && el.getAttribute("aria-describedby") === boxId) el.removeAttribute("aria-describedby");
    }
  }

  function setError(field, msg) {
    var box = $("err-" + field);
    if (box) box.textContent = msg || "";
    if (field === "cv") {
      linkError($("dropzone"), "err-cv", msg);
    }
    var el = FIELD_IDS[field] ? $(FIELD_IDS[field]) : null;
    if (el) linkError(el, "err-" + field, msg);
  }
  function clearErrors() {
    Object.keys(FIELD_IDS).forEach(function (f) { setError(f, ""); });
    setError("cv", "");
    $("formError").hidden = true;
    $("formError").textContent = "";
    $("formStatus").textContent = "";
    $("formStatus").className = "form-status";
  }
  function showError(msg) {
    var box = $("formError");
    box.textContent = msg;
    box.hidden = false;
    box.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function readCvFile(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var result = String(reader.result || "");
        resolve({
          name: file.name, size: file.size,
          mimeType: file.type || "application/octet-stream",
          base64: result.indexOf(",") >= 0 ? result.split(",")[1] : result
        });
      };
      reader.onerror = function () { reject(new Error("read")); };
      reader.readAsDataURL(file);
    });
  }
  function validateCvFile(file) {
    if (!file) return "";
    var extOk = /\.(pdf|doc|docx)$/i.test(String(file.name || ""));
    var mime = String(file.mimeType || "");
    var mimeOk = !mime || mime === "application/pdf" || mime === "application/msword" ||
      mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      mime === "application/octet-stream";
    if (!extOk || !mimeOk) return "ملف الـ CV لازم يكون PDF أو Word (.pdf أو .doc أو .docx).";
    return "";
  }

  function validate() {
    var errors = {};
    var name = $("name").value.trim();
    var phone = $("phone").value.trim();
    var email = $("email").value.trim();
    var cvUrl = $("cvUrl").value.trim();
    var year = new Date().getFullYear();
    var job = state.jobs.filter(function (j) { return j.id === state.jobId; })[0];

    if (!state.jobId) errors._top = "اختار وظيفة الأول.";
    if (name.length < 3) errors.name = "اكتب اسمك بالكامل.";
    if (!validPhone(phone)) errors.phone = "رقم الموبايل غير صحيح. اكتبه بصيغة 01xxxxxxxxx.";
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "البريد الإلكتروني غير صحيح.";
    if (cvUrl && !/^https?:\/\//i.test(cvUrl)) errors.cvUrl = "الرابط لازم يبدأ بـ https://";

    var age = $("age").value;
    if (age !== "" && (isNaN(Number(age)) || Number(age) < 16 || Number(age) > 80)) {
      errors.age = "السن لازم يكون بين 16 و80 سنة.";
    }
    var exp = $("experienceYears").value;
    if (exp !== "" && (isNaN(Number(exp)) || Number(exp) < 0 || Number(exp) > 60)) {
      errors.experienceYears = "سنوات الخبرة لازم تكون بين 0 و60 سنة.";
    }
    var gy = $("graduationYear").value;
    if (gy !== "" && (isNaN(Number(gy)) || Number(gy) < 1950 || Number(gy) > year + 1)) {
      errors.graduationYear = "سنة التخرج لازم تكون بين 1950 و" + (year + 1) + ".";
    }
    var cs = $("currentSalary").value, es = $("expectedSalary").value;
    if ((cs !== "" && (isNaN(Number(cs)) || Number(cs) < 0)) || (es !== "" && (isNaN(Number(es)) || Number(es) < 0))) {
      errors.expectedSalary = "الراتب لا يمكن أن يكون رقماً سالباً.";
    }
    if (!state.cvFile && !cvUrl) errors.cv = "ارفع السيرة الذاتية أو حط لينك ليها.";
    if (job && job.customQuestion && !$("customAnswer").value.trim()) {
      errors.customAnswer = "السؤال ده مطلوب للوظيفة.";
    }
    if (state.cvFile) {
      var cvErr = validateCvFile({ name: state.cvFile.name, mimeType: state.cvFile.type });
      if (cvErr) errors.cv = cvErr;
    }
    return errors;
  }

  /* ---------------- live validation (on blur) ---------------- */
  var FIELD_OF_INPUT = {
    name: "name", phone: "phone", email: "email", city: "city", age: "age",
    graduationYear: "graduationYear", experienceYears: "experienceYears",
    currentSalary: "currentSalary", expectedSalary: "expectedSalary",
    cvUrl: "cvUrl", customAnswer: "customAnswer"
  };
  function wireLiveValidation() {
    Object.keys(FIELD_OF_INPUT).forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener("blur", function () {
        var all = validate();
        setError(FIELD_OF_INPUT[id], all[FIELD_OF_INPUT[id]] || "");
      });
      el.addEventListener("input", function () {
        if (el.getAttribute("aria-invalid") === "true") setError(FIELD_OF_INPUT[id], "");
      });
    });
  }

  /* ---------------- submit ---------------- */
  function submit(ev) {
    ev.preventDefault();
    if (state.busy) return;
    clearErrors();

    var errors = validate();
    var keys = Object.keys(errors);
    if (keys.length) {
      keys.forEach(function (k) { if (k !== "_top") setError(k, errors[k]); });
      var first = document.querySelector("#applyForm [aria-invalid='true']");
      if (first) first.focus();
      showError(errors._top || ("فيه " + keys.filter(function (k) { return k !== "_top"; }).length + " حقل محتاج تصحيح."));
      return;
    }

    var candidate = {
      jobId: state.jobId,
      name: $("name").value.trim(),
      phone: $("phone").value.trim(),
      email: $("email").value.trim(),
      city: $("city").value.trim(),
      experienceYears: $("experienceYears").value === "" ? "" : num($("experienceYears").value),
      expectedSalary: $("expectedSalary").value === "" ? "" : num($("expectedSalary").value),
      currentSalary: $("currentSalary").value === "" ? "" : num($("currentSalary").value),
      source: $("source").value || "",
      education: $("education").value || "",
      graduationYear: $("graduationYear").value === "" ? "" : num($("graduationYear").value),
      militaryStatus: $("militaryStatus").value || "",
      age: $("age").value === "" ? "" : num($("age").value),
      noticePeriod: $("noticePeriod").value || "",
      availableStart: $("availableStart").value || "",
      customAnswer: $("customAnswer").value.trim(),
      skills: $("skills").value.trim(),
      cvUrl: $("cvUrl").value.trim(),
      cvFileName: "",
      website: $("website").value,
      consent: !!($("consent") && $("consent").checked),
      consentVersion: "privacy-2026-01"
    };

    /* الموافقة على إشعار الخصوصية شرط قبل الإرسال (ق 151/2020) */
    if (!candidate.consent) {
      var ce = $("err-consent");
      if (ce) ce.textContent = "لازم توافق على إشعار الخصوصية قبل الإرسال.";
      var cb = $("consent");
      if (cb) { cb.setAttribute("aria-invalid", "true"); cb.focus({ preventScroll: true }); }
      if ($("privacyNotice")) $("privacyNotice").scrollIntoView({ block: "center" });
      return;
    }
    var btn = $("submitBtn");
    state.busy = true;
    btn.disabled = true;
    $("formStatus").textContent = "بيتم إرسال الطلب…";
    $("formStatus").className = "form-status";

    function fail(msg) {
      state.busy = false;
      btn.disabled = false;
      btn.innerHTML = "إرسال طلب التقديم";
      $("formStatus").textContent = "";
      showError(msg);
    }

    function proceed(cvData) {
      candidate.cvFileName = cvData ? cvData.name : "";
      api({ action: "apply", candidate: candidate, cvFile: cvData }).then(function (res) {
        if (res && res.ok) {
          state.busy = false;
          btn.disabled = false;
          btn.innerHTML = "إرسال طلب التقديم";
          var job = state.jobs.filter(function (j) { return j.id === state.jobId; })[0];
          showThanks(res.id, job ? job.title : "");
        } else {
          fail((res && res.error) || "حصلت مشكلة أثناء الإرسال. حاول تاني.");
        }
      });
    }

    var file = $("cvFileInput").files && $("cvFileInput").files[0];
    if (file) {
      readCvFile(file).then(function (data) {
        state.cvFile = file;
        proceed(data);
      }, function () {
        fail("تعذّرت قراءة ملف الـ CV. جرّب تختاره تاني أو حط رابط Google Drive.");
      });
    } else {
      proceed(null);
    }
  }

  function showThanks(id, jobTitle) {
    state.done = { id: id, jobTitle: jobTitle };
    $("thanksId").textContent = id || "—";
    $("thanksJob").textContent = jobTitle ? "الوظيفة: " + jobTitle : "";
    $("applySection").hidden = true;
    $("thanksSection").hidden = false;
    $("applyForm").reset();
    state.cvFile = null;
    state.jobId = "";
    clearFile();
    clearErrors();
    $("thanksSection").scrollIntoView({ behavior: "smooth", block: "center" });
    toast("تم استلام طلبك بنجاح");
  }

  /* ---------------- file UI ---------------- */
  function clearFile() {
    state.cvFile = null;
    $("cvFileInput").value = "";
    $("filePill").hidden = true;
    $("dropzone").hidden = false;
    $("cvFileLabel").textContent = "";
  }
  function acceptFile(file) {
    var err = validateCvFile({ name: file.name, mimeType: file.type });
    if (err) { setError("cv", err); return; }
    if (file.size > 5 * 1024 * 1024) {
      setError("cv", "حجم الملف أكبر من 5 ميجا. اختار ملف أصغر أو حط لينك للسيرة.");
      return;
    }
    state.cvFile = file;
    $("cvFileLabel").textContent = file.name + " (" + Math.max(1, Math.round(file.size / 1024)) + " كيلوبايت)";
    $("filePill").hidden = false;
    $("dropzone").hidden = true;
    setError("cv", "");
  }

  /* ---------------- boot ---------------- */
  function brand() {
    var full = String(CONFIG.companyName || "مسار – منصة التوظيف");
    var parts = full.split(/\s*[–-]\s*/);
    var name = parts[0] || "مسار";
    var sub = parts.slice(1).join(" – ") || "منصة التوظيف";
    $("brandName").textContent = name;
    $("brandSub").textContent = sub;
    $("heroName").textContent = name;
    $("footerName").textContent = name;
    document.title = full;
  }

  function deepLinkJobId() {
    var id = "";
    try {
      var m = location.search.match(/[?&]job=([^&]+)/);
      if (m) id = decodeURIComponent(m[1]);
      if (!id && location.hash.indexOf("job=") > -1) {
        var h = location.hash.split("job=")[1];
        if (h) id = decodeURIComponent(h.split("&")[0]);
      }
    } catch (e) {}
    return id;
  }

  function init() {
    brand();
    $("year").textContent = new Date().getFullYear();
    fillOptions("source", SOURCES);
    fillOptions("education", EDUCATION);
    fillOptions("militaryStatus", MILITARY);
    fillOptions("noticePeriod", NOTICE);

    var dz = $("dropzone"), input = $("cvFileInput");
    dz.addEventListener("click", function () { input.click(); });
    dz.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); }
    });
    ["dragenter", "dragover"].forEach(function (evt) {
      dz.addEventListener(evt, function (e) { e.preventDefault(); dz.classList.add("dragover"); });
    });
    ["dragleave", "drop"].forEach(function (evt) {
      dz.addEventListener(evt, function (e) { e.preventDefault(); dz.classList.remove("dragover"); });
    });
    dz.addEventListener("drop", function (e) {
      if (e.dataTransfer.files && e.dataTransfer.files[0]) acceptFile(e.dataTransfer.files[0]);
    });
    input.addEventListener("change", function () {
      if (input.files && input.files[0]) acceptFile(input.files[0]);
    });
    $("removeFile").addEventListener("click", function (e) { e.preventDefault(); clearFile(); });

    /* رسايل الأخطاء بتتقرأ تلقائيًا لما تظهر */
    var errBoxes = document.querySelectorAll(".field-error");
    for (var i = 0; i < errBoxes.length; i++) errBoxes[i].setAttribute("aria-live", "polite");

    var consentBox = $("consent");
    if (consentBox) {
      consentBox.addEventListener("change", function () {
        if (!consentBox.checked) return;
        consentBox.removeAttribute("aria-invalid");
        var ce = $("err-consent");
        if (ce) ce.textContent = "";
      });
    }

    wireLiveValidation();
    $("applyForm").addEventListener("submit", submit);
    $("backToJobs").addEventListener("click", function () { $("applySection").hidden = true; });
    $("anotherJob").addEventListener("click", function () {
      $("thanksSection").hidden = true;
      $("applySection").hidden = true;
      state.jobId = "";
    });
    $("printBtn").addEventListener("click", function () { window.print(); });

    api({ action: "publicJobs" }).then(function (res) {
      if (!res || !res.ok) {
        state.jobs = [];
        renderJobs();
        $("jobsGrid").innerHTML = "";
        var box = document.createElement("div");
        box.className = "empty-state";
        var strong = document.createElement("strong");
        strong.textContent = "تعذّر تحميل الوظائف";
        var span = document.createElement("span");
        span.textContent = (res && res.error) || "حاول تحديث الصفحة بعد شوية.";
        var retry = document.createElement("button");
        retry.type = "button";
        retry.className = "btn btn-secondary btn-sm";
        retry.textContent = "إعادة المحاولة";
        retry.style.marginTop = "12px";
        retry.addEventListener("click", function () { window.location.reload(); });
        box.appendChild(strong); box.appendChild(span); box.appendChild(retry);
        $("jobsGrid").appendChild(box);
        $("jobsGrid").hidden = false;
        return;
      }
      state.jobs = res.jobs || [];
      renderJobs();
      var wanted = deepLinkJobId();
      if (wanted) {
        if (state.jobs.some(function (j) { return j.id === wanted; })) {
          selectJob(wanted, false);
        } else {
          state.jobUnavailable = true;
          var note = $("jobsEmpty");
          note.hidden = false;
          note.querySelector("strong").textContent = "الوظيفة اللي طلبتها مش متاحة حاليًا";
          note.querySelector("span").textContent = "يمكن تكون اتقفلت أو اكتمل العدد المطلوب ليها. شوف الوظائف المتاحة تحت.";
        }
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
