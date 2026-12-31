/* ============================================================
   مسار — استيراد الحضور من ماكينة البصمة
   ملف Excel أو CSV → خريطة أعمدة (كود، تاريخ، حضور، انصراف) → معاينة
   → ترحيل لجدول الحضور. التكرار بيتكشف على (الموظف + التاريخ) ويتخطى،
   ومفيش أكشن جديد: saveAttendance الموجود بس.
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
  function st() {
    if (!S.attImp) S.attImp = { fileName: "", headers: [], rows: [], map: null, done: null };
    return S.attImp;
  }
  function emps() { return arr("employees").filter(function (e) { return String(e.status) !== "ended"; }); }
  function empByCode(v) {
    var k = String(v || "").trim().toLowerCase();
    if (!k) return null;
    var list = emps();
    return list.filter(function (e) { return String(e.code || "").trim().toLowerCase() === k; })[0] ||
      list.filter(function (e) { return String(e.name || "").trim() === String(v).trim(); })[0] || null;
  }
  /* تاريخ من أي صيغة شائعة: 2026-12-01 / 01/12/2026 / 1-12-2026 / Excel serial */
  function normDate(v) {
    var s = String(v === undefined || v === null ? "" : v).trim();
    if (!s) return "";
    if (/^\d{5}$/.test(s)) {
      var ms = (Number(s) - 25569) * 86400000;
      return new Date(ms).toISOString().slice(0, 10);
    }
    var m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (m) return m[1] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[3]).slice(-2);
    m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
    if (m) return m[3] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[1]).slice(-2);
    return "";
  }
  function normTime(v) {
    var s = String(v === undefined || v === null ? "" : v).trim();
    if (!s) return "";
    var m = s.match(/(\d{1,2}):(\d{2})/);
    if (m) return ("0" + m[1]).slice(-2) + ":" + m[2];
    if (/^0?\.\d+$/.test(s)) {
      var mins = Math.round(Number(s) * 24 * 60);
      return ("0" + Math.floor(mins / 60)).slice(-2) + ":" + ("0" + (mins % 60)).slice(-2);
    }
    return "";
  }
  function guess(headers) {
    function find(re) {
      for (var i = 0; i < headers.length; i++) if (re.test(String(headers[i]))) return i;
      return -1;
    }
    return {
      code: find(/كود|code|id|رقم/i),
      name: find(/اسم|name|employee/i),
      date: find(/تاريخ|date|day/i),
      in: find(/حضور|دخول|in\b|check.?in|بصمة/i),
      out: find(/انصراف|خروج|out\b|check.?out/i)
    };
  }
  function grace() {
    var sh = arr("shifts")[0] || {};
    var start = String(sh.startTime || "09:00");
    var g = num(sh.graceMinutes) || 15;
    var parts = start.split(":");
    var mins = (Number(parts[0]) || 9) * 60 + (Number(parts[1]) || 0) + g;
    return ("0" + Math.floor(mins / 60)).slice(-2) + ":" + ("0" + (mins % 60)).slice(-2);
  }
  function existingKey(employeeId, date) { return String(employeeId) + "|" + String(date).slice(0, 10); }

  function analyse() {
    var s = st();
    var m = s.map || {};
    var have = {};
    arr("attendance").forEach(function (a) { have[existingKey(a.employeeId, a.date)] = 1; });
    var limit = grace();
    var seen = {};
    var out = [];
    s.rows.forEach(function (r, i) {
      var code = m.code >= 0 ? r[m.code] : "";
      var nm = m.name >= 0 ? r[m.name] : "";
      var emp = empByCode(code) || (nm ? empByCode(nm) : null);
      var date = m.date >= 0 ? normDate(r[m.date]) : "";
      var tIn = m.in >= 0 ? normTime(r[m.in]) : "";
      var tOut = m.out >= 0 ? normTime(r[m.out]) : "";
      var status = !tIn && !tOut ? "absent" : (tIn && tIn > limit ? "late" : "present");
      var problem = "";
      if (!emp) problem = "الكود مش مطابق لموظف: " + (code || nm || "—");
      else if (!date) problem = "التاريخ مش مفهوم";
      else if (have[existingKey(emp.id, date)]) problem = "مسجل قبل كده — هيتخطى";
      else if (seen[existingKey(emp.id, date)]) problem = "مكرر جوه الملف نفسه";
      if (!problem) seen[existingKey(emp.id, date)] = 1;
      out.push({
        line: i + 1, emp: emp, codeRaw: String(code || "").trim(),
        employeeName: emp ? emp.name : (nm || code || "—"),
        date: date, checkIn: tIn, checkOut: tOut, status: status, problem: problem
      });
    });
    return out;
  }

  function parseFile(file, cb) {
    var name = String(file.name || "");
    var reader = new FileReader();
    if (/\.(xlsx|xls)$/i.test(name) && window.XLSX) {
      reader.onload = function () {
        try {
          var wb = window.XLSX.read(new Uint8Array(reader.result), { type: "array" });
          var ws = wb.Sheets[wb.SheetNames[0]];
          var json = window.XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: "" });
          cb(null, json);
        } catch (e) { cb(e.message || "الملف مش مقروء"); }
      };
      reader.readAsArrayBuffer(file);
      return;
    }
    reader.onload = function () {
      var text = String(reader.result || "").replace(/^\uFEFF/, "");
      var rows = text.split(/\r?\n/).filter(function (l) { return l.trim(); }).map(function (l) {
        var cells = [], cur = "", q = false;
        for (var i = 0; i < l.length; i++) {
          var ch = l[i];
          if (ch === '"') { if (q && l[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
          else if ((ch === "," || ch === ";" || ch === "\t") && !q) { cells.push(cur); cur = ""; }
          else cur += ch;
        }
        cells.push(cur);
        return cells;
      });
      cb(null, rows);
    };
    reader.onerror = function () { cb("مش قادر أقرا الملف"); };
    reader.readAsText(file, "utf-8");
  }

  VIEWS.att_import = function () {
    var s = st();
    var rows = s.rows.length ? analyse() : [];
    var ok = rows.filter(function (r) { return !r.problem; });
    var skipped = rows.filter(function (r) { return r.problem && /تخطى|مكرر/.test(r.problem); });
    var failed = rows.filter(function (r) { return r.problem && !/تخطى|مكرر/.test(r.problem); });
    var m = s.map || { code: -1, name: -1, date: -1, "in": -1, out: -1 };

    function sel(key, label) {
      return '<div class="field"><label for="am_' + key + '">' + esc(label) + "</label>" +
        '<select class="select" id="am_' + key + '" data-act="att-map" data-id="' + key + '">' +
        '<option value="-1">— مش موجود —</option>' +
        s.headers.map(function (h, i) {
          return '<option value="' + i + '"' + (Number(m[key]) === i ? " selected" : "") + ">" + esc(h || ("عمود " + (i + 1))) + "</option>";
        }).join("") + "</select></div>";
    }

    var preview = rows.slice(0, 8).map(function (r) {
      return '<div class="mobile-card"><div class="mc-top"><div class="mc-name truncate">' + esc(r.employeeName) + '</div><span class="spacer"></span>' +
        '<span class="badge ' + (r.problem ? "warn" : "ok") + '">' + (r.problem ? "مش هتترحّل" : "جاهز") + "</span></div>" +
        '<div class="mc-meta" style="flex-direction:column;align-items:flex-start;gap:4px">' +
          "<span>التاريخ: " + (r.date ? esc(D.fmtDate(r.date)) : "مش مفهوم") + "</span>" +
          "<span>حضور " + esc(r.checkIn || "—") + " · انصراف " + esc(r.checkOut || "—") + "</span>" +
          (r.problem ? "<span>" + esc(r.problem) + "</span>" : "") +
        "</div></div>";
    }).join("");

    var summary = s.done
      ? '<div class="card"><div class="card-head"><h3>نتيجة الترحيل</h3><span class="hint">أرقام من السيرفر</span></div><div class="kv">' +
          "<dt>اتضاف</dt><dd>" + D.pl(s.done.added, "سطر") + "</dd>" +
          "<dt>اتخطى (مسجل قبل كده أو مكرر)</dt><dd>" + D.pl(s.done.skipped, "سطر") + "</dd>" +
          "<dt>فشل</dt><dd>" + D.pl(s.done.failed, "سطر") + "</dd>" +
          "<dt>اتقرأ من الملف</dt><dd>" + D.pl(s.done.received, "سطر") + "</dd>" +
        "</div>" +
        ((s.doneFailures || []).length
          ? '<div class="file-actions" style="margin-top:10px"><button class="btn small" data-act="att-failures">تنزيل الصفوف الفاشلة (CSV)</button></div>' +
            '<p class="small muted" style="margin-top:6px">أول أسباب الفشل: ' +
            esc(s.doneFailures.slice(0, 3).map(function (f) { return (f.code || "") + " — " + (f.reason || ""); }).join(" · ")) + "</p>"
          : "") +
        "</div>"
      : "";

    return {
      title: "استيراد الحضور", crumb: "من ماكينة البصمة",
      html: '<div class="page-head"><div>' +
        '<p class="small muted">ارفع ملف البصمة (Excel أو CSV)، ظبّط الأعمدة، وشوف المعاينة قبل الترحيل. التكرار على (الموظف + التاريخ) بيتخطى ومش بيعدّل سطر موجود.</p></div>' +
        '<div class="file-actions"><label class="btn primary" for="attFile" style="cursor:pointer">اختيار ملف</label>' +
        '<input id="attFile" type="file" accept=".csv,.xlsx,.xls,text/csv" data-act="att-file" hidden></div></div>' +
        (s.fileName
          ? (s.done
              ? '<p class="approval-count">' + esc(s.fileName) + " · آخر ترحيل: " +
                  (s.done.added ? "اتضاف " + D.pl(s.done.added, "سطر") : "مفيش سطور اتضافت") + " · " +
                  (s.done.skipped ? "اتخطى " + D.pl(s.done.skipped, "سطر") : "مفيش سطور اتخطت") + " · " +
                  (s.done.failed ? "فشل " + D.pl(s.done.failed, "سطر") : "مفيش فشل") + "</p>"
              : '<p class="approval-count">' + esc(s.fileName) + " · " + D.pl(rows.length, "سطر") + " في الملف" +
                  (rows.length ? " · المعاينة: جاهز " + ok.length + " · متوقع تخطيه " + skipped.length + " · متوقع فشل " + failed.length : "") + "</p>")
          : "") +
        (s.headers.length
          ? '<div class="card"><div class="card-head"><h3>خريطة الأعمدة</h3></div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px">' +
              sel("code", "كود الموظف") + sel("name", "اسم الموظف (بديل)") + sel("date", "التاريخ") + sel("in", "وقت الحضور") + sel("out", "وقت الانصراف") +
            "</div>" +
            '<div class="file-actions" style="margin-top:12px">' +
              '<button class="btn primary" data-act="att-commit"' + (rows.length ? "" : " disabled") + ">ترحيل " + esc(D.pl(rows.length, "سطر")) + "</button>" +
              '<button class="btn" data-act="att-clear">مسح الملف</button>' +
            "</div></div>" +
            '<div class="mobile-cards">' + preview + "</div>"
          : '<div class="card"><p class="small muted">لسه مرفعتش ملف. ارفع تصدير البصمة وهنقرا الأعمدة ونقترح الخريطة لوحدنا.</p></div>') +
        summary,
      after: function () {
        var inp = document.getElementById("attFile");
        if (inp) inp.addEventListener("change", function () { handleFile(this.files && this.files[0]); });
        Array.prototype.forEach.call(document.querySelectorAll("[data-act=\"att-map\"]"), function (sel) {
          sel.addEventListener("change", function () { setMap(this.getAttribute("data-id"), this.value); });
        });
      }
    };
  };

  function handleFile(file) {
    if (!file) return;
    parseFile(file, function (err, table) {
      if (err) { D.toast(err, true); return; }
      var clean = (table || []).filter(function (r) { return r && r.some(function (c) { return String(c || "").trim(); }); });
      if (!clean.length) { D.toast("الملف فاضي", true); return; }
      var headers = clean[0].map(function (h, i) { return String(h || "").trim() || ("عمود " + (i + 1)); });
      var s = st();
      s.fileName = file.name;
      s.headers = headers;
      s.rows = clean.slice(1);
      s.map = guess(headers);
      s.done = null;
      D.render();
      D.toast("اتقرأ " + D.pl(s.rows.length, "سطر"));
    });
  }
  A["att-file"] = function (id, act, ev) {
    var el = ev && ev.target;
    handleFile(el && el.files && el.files[0]);
  };
  function setMap(key, value) {
    var s = st();
    s.map = s.map || {};
    s.map[key] = Number(value);
    s.done = null;
    D.render();
  }
  A["att-map"] = function (id, act, ev) {
    var el = ev && ev.target;
    setMap(id, el && el.value);
  };
  A["att-clear"] = function () {
    S.attImp = null;
    D.render();
  };
  A["att-commit"] = function () {
    var all = analyse();
    if (!all.length) { D.toast("مفيش سطور في الملف", true); return; }
    var okN = all.filter(function (r) { return !r.problem; }).length;
    if (!window.confirm("ترحيل " + D.pl(all.length, "سطر") + " حضور؟ (" + D.pl(okN, "سطر") + " جاهز في المعاينة، والباقي السيرفر هو اللي بيحكم عليه)")) return;
    var s = st();
    var payload = all.map(function (r) {
      return { line: r.line, code: r.codeRaw || (r.emp && r.emp.code) || "",
        employeeId: r.emp ? r.emp.id : "", date: r.date,
        status: r.status, checkIn: r.checkIn, checkOut: r.checkOut };
    });
    var CHUNK = 200;
    var done = { added: 0, skipped: 0, failed: 0, received: 0, failures: [] };
    var chunks = [];
    for (var i = 0; i < payload.length; i += CHUNK) chunks.push(payload.slice(i, i + CHUNK));
    var sent = 0;
    var chain = Promise.resolve();
    chunks.forEach(function (part, idx) {
      chain = chain.then(function () {
        return D.api({ action: "importAttendance", pin: S.pin, rows: part, source: "import" })
          .then(function (res) {
            if (res && res.ok === false) throw new Error(res.error || "النداء فشل");
            /* السيرفر بيرجّع adds كمصفوفة السطور اللي اتضافت، مش رقم — لو قريت res.added بس
               النتيجة بتطلع أصفار بعد ترحيل ناجح، وده أسوأ من مفيش نتيجة. */
            done.added += Array.isArray(res.adds) ? res.adds.length : (num(res.added) || 0);
            done.skipped += num(res.skipped) || 0;
            done.failed += num(res.failed) || 0;
            done.received += num(res.received) || part.length;
            (res.failures || []).forEach(function (f) { done.failures.push(f); });
            sent += part.length;
            D.toast("اترحّل " + sent + " من " + payload.length);
          });
      });
    });
    chain.then(function () {
      s.done = done;
      s.doneFailures = done.failures.slice();
      return D.loadHr().then(function () {
        D.render();
        D.toast("خلص الترحيل: " + (done.added ? "اتضاف " + D.pl(done.added, "سطر") : "مفيش سطور اتضافت") + " · " +
          (done.skipped ? "اتخطى " + D.pl(done.skipped, "سطر") : "مفيش سطور اتخطت") + " · " +
          (done.failed ? "فشل " + D.pl(done.failed, "سطر") : "مفيش فشل"));
      });
    }).catch(function (e) {
      s.done = done;
      s.doneFailures = done.failures.slice();
      D.render();
      D.toast(e.message || "الترحيل وقف في النص", true);
    });
  };

  /* تنزيل الصفوف الفاشلة كـ CSV عشان يصلّح الملف ويرفع الفشل بس */
  A["att-failures"] = function () {
    var s = st();
    var list = (s && s.doneFailures) || [];
    if (!list.length) { D.toast("مفيش صفوف فاشلة", true); return; }
    var rows = [["line", "code", "date", "reason"]].concat(list.map(function (f) {
      return [f.line || "", f.code || "", f.date || "", f.reason || ""];
    }));
    var csv = "\uFEFF" + rows.map(function (r) {
      return r.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(",");
    }).join("\n");
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "masar-attendance-failures.csv";
    a.click();
    D.toast("اتنزّل ملف الصفوف الفاشلة");
  };

  if (D.addNav) D.addNav("att", [["att_import", "استيراد البصمة"]]);
})();
