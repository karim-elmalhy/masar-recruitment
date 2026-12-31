/* ============================================================
   مسار — ملف المرشح الكامل
   ملخص + توافق + تايم لاين + سؤال الوظيفة + مقابلات + تقييم
   + عرض + رسائل + سجل. كل حقل هنا موجود في سجل الباك-إند.
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  var S = D.S, esc = D.esc, num = D.num, money = D.money;
  var A = window.DashActions;

  function stageBadge(stage) {
    return '<span class="badge ' + D.bucketOf(stage) + '">' + esc(D.stageLabel(stage)) + "</span>";
  }
  function tagsOf(c) {
    return String(c.tags || "").split(/[,،]/).map(function (t) { return t.trim(); }).filter(Boolean);
  }
  function waText(c) {
    var job = c.jobTitle || "الوظيفة";
    var co = (D.cfg.shortName || "مسار");
    var byStage = {
      new: "أهلاً " + c.name + "، أنا من فريق التوظيف في " + co + ". وصلنا طلبك على وظيفة " + job + " وحابين نتكلم معاك. إمتى يناسبك؟",
      contacted: "أهلاً " + c.name + "، بخصوص وظيفة " + job + " في " + co + "، لسه مهتم؟",
      replied: "أهلاً " + c.name + "، تمام، هكمل معاك في خطوات وظيفة " + job + ".",
      no_reply: "أهلاً " + c.name + "، حاولنا نتواصل معاك بخصوص وظيفة " + job + " في " + co + ". لو لسه مهتم ردّ عليّ هنا.",
      interview_scheduled: "أهلاً " + c.name + "، تأكيد ميعاد المقابلة لوظيفة " + job + " في " + co + " يوم " +
        (c.interviewAt ? D.fmtDateTime(c.interviewAt) : "—") + ". في انتظارك.",
      offer_sent: "أهلاً " + c.name + "، بعتنالك عرض العمل لوظيفة " + job + " في " + co + ". لو عندك أي استفسار أنا موجود.",
      rejected: "أهلاً " + c.name + "، شكرًا لتقديمك على وظيفة " + job + " في " + co + ". في المرحلة دي اخترنا مرشح تاني، وبنتمنالك التوفيق."
    };
    return byStage[c.stage] || byStage.new;
  }

  function compatBars(c) {
    var k = D.compat(c);
    var rows = [["المهارات", k.skills], ["الخبرة", k.experience], ["المؤهل", k.education], ["اكتمال البيانات", k.completeness]];
    return '<div class="bars">' + rows.map(function (r) {
      return '<div class="bar-row"><span class="muted">' + r[0] + '</span><span class="bar"><i style="width:' + r[1] + '%"></i></span><b class="small">' + r[1] + "%</b></div>";
    }).join("") + "</div>" +
    '<p class="small muted" style="margin:8px 0 0">محسوبة من بيانات الطلب ومتطلبات الوظيفة، مش تقييم بشرى.</p>';
  }

  function timeline(c) {
    var order = ["new", "contacted", "replied", "interview_scheduled", "interview_attended", "evaluated", "offer_sent", "offer_accepted", "hired"];
    var idx = order.indexOf(c.stage);
    var items = order.map(function (s, i) {
      var state = idx < 0 ? "" : i < idx ? "done" : i === idx ? "current" : "";
      var when = "";
      if (i === 0) when = c.createdAt ? D.fmtDate(c.createdAt) : "";
      if (i === idx && c.stageChangedAt) when = D.fmtDate(c.stageChangedAt);
      return '<div class="tl-item ' + state + '"><div class="tl-dot-col"><span class="tl-dot"></span>' +
        (i < order.length - 1 ? '<span class="tl-line"></span>' : "") + "</div>" +
        '<div class="tl-body"><div class="tl-title">' + esc(D.stageLabel(s)) + "</div>" +
        '<div class="tl-when">' + (when || (i <= idx ? "" : "لسه")) + "</div></div></div>";
    }).join("");
    var extra = "";
    if (["rejected", "withdrawn", "no_show", "offer_rejected"].indexOf(c.stage) >= 0) {
      extra = '<div class="tl-item current"><div class="tl-dot-col"><span class="tl-dot"></span></div>' +
        '<div class="tl-body"><div class="tl-title">' + esc(D.stageLabel(c.stage)) + "</div>" +
        '<div class="tl-when">' + esc(c.reason || "") + "</div></div></div>";
    }
    return '<div class="timeline">' + items + extra + "</div>";
  }

  window.DashViews.candidate = function () {
    var c = D.candById(S.sel);
    if (!c) {
      return { title: "ملف المرشح", html: '<div class="empty"><strong>المرشح مش موجود</strong>ارجع لقائمة المرشحين.</div>' };
    }
    var sc = D.scoreOf(c);
    var k = D.compat(c);
    var tags = tagsOf(c);
    var notes = D.parseNotes(c.notes);
    var outgoing = notes.filter(function (n) { return n.author !== "المرشح"; });
    var incoming = notes.filter(function (n) { return n.author === "المرشح"; });
    var logs = S.logs.filter(function (l) { return l.candidateId === c.id; });
    var wa = D.waNumber(c.phone);

    var summary =
      '<div class="card">' +
        '<div class="ring-wrap">' +
          '<div class="ring" style="--val:' + sc.value + '"><b>' + sc.value + "</b></div>" +
          '<div><div style="font-weight:800">' + (sc.manual ? "درجة الفرز" : "درجة التوافق") + "</div>" +
          '<div class="ring-lbl">' + (sc.manual ? "مسجلة يدويًا" : "محسوبة من البيانات") + "</div>" +
          '<div class="ring-lbl">من 100</div></div>' +
        "</div>" +
        '<div class="kv" style="margin-top:14px">' +
          "<dt>الموبايل</dt><dd class=\"ltr\">" + esc(c.phone || "—") + "</dd>" +
          "<dt>الإيميل</dt><dd class=\"ltr small\">" + esc(c.email || "—") + "</dd>" +
          "<dt>المدينة</dt><dd>" + esc(c.city || "—") + "</dd>" +
          "<dt>الخبرة</dt><dd>" + (c.experienceYears !== "" && c.experienceYears != null ? esc(c.experienceYears) + " سنة" : "—") + "</dd>" +
          "<dt>الراتب الحالي</dt><dd>" + (money(c.currentSalary) || "—") + "</dd>" +
          "<dt>الراتب المتوقع</dt><dd>" + (money(c.expectedSalary) || "—") + "</dd>" +
          "<dt>فترة الإشعار</dt><dd>" + esc(c.noticePeriod || "—") + "</dd>" +
          "<dt>متاح من</dt><dd>" + esc(c.availableStart || "—") + "</dd>" +
          "<dt>محاولات التواصل</dt><dd>" + esc(c.contactAttempts || 0) + "</dd>" +
        "</div>" +
        (nextStep(c) ? '<div class="next-step">الخطوة التالية: <b>' + esc(nextStep(c)) + "</b></div>" : "") +
      "</div>" +
      '<div class="card"><div class="card-head"><h3>درجة التوافق</h3></div>' + compatBars(c) + "</div>" +
      '<div class="card"><div class="card-head"><h3>الوسوم</h3></div>' +
        '<div class="tags" id="tagBox">' + (tags.length ? tags.map(function (t) {
          return '<span class="tag">' + esc(t) + ' <button type="button" data-act="del-tag" data-id="' + esc(c.id) + '" data-tag="' + esc(t) + '" aria-label="حذف">×</button></span>';
        }).join("") : '<span class="small muted">مفيش وسوم</span>') + "</div>" +
        '<div class="composer"><input class="input" id="newTag" placeholder="وسم جديد…"><button class="btn small" type="button" data-act="add-tag" data-id="' + esc(c.id) + '">إضافة</button></div>' +
      "</div>" +
      '<div class="card"><div class="card-head"><h3>الملفات</h3></div>' +
        (c.cvUrl ? '<a class="ltr small" href="' + esc(c.cvUrl) + '" target="_blank" rel="noopener">' + esc(c.cvUrl) + "</a>"
          : c.cvFileName ? '<div class="small">' + esc(c.cvFileName) + " (مرفوع على Drive)</div>"
          : '<div class="small muted">مفيش سيرة ذاتية.</div>') +
      "</div>";

    var sections =
      '<div class="card"><div class="card-head"><h3>سؤال الوظيفة</h3></div>' +
        (jobQuestion(c) ? '<div class="small muted" style="margin-bottom:6px">' + esc(jobQuestion(c)) + "</div>" : "") +
        (c.customAnswer ? '<div style="font-weight:700">' + esc(c.customAnswer) + "</div>"
          : '<div class="small muted">المرشح مكتبش إجابة.</div>') +
      "</div>" +

      '<div class="card"><div class="card-head"><h3>المقابلات</h3></div>' +
        (c.interviewAt || c.interviewer
          ? '<div class="small">' + (c.interviewAt ? "الميعاد: <b>" + esc(D.fmtDateTime(c.interviewAt)) + "</b>" : "") +
            (c.interviewer ? " · المحاور: " + esc(c.interviewer) : "") + "</div>"
          : '<div class="small muted">مفيش مقابلة محددة.</div>') +
        '<div class="grid two" style="margin-top:10px">' +
          '<div class="field"><label for="ivAt">ميعاد المقابلة</label><input class="input" id="ivAt" type="datetime-local" value="' +
            esc((c.interviewAt || "").slice(0, 16)) + '">' +
            '<div class="hint-line" id="ivHint">' + (c.interviewAt ? esc(D.fmtDateTime(c.interviewAt)) : "اختار الميعاد") + "</div></div>" +
          '<div class="field"><label for="ivBy">المحاور</label><input class="input" id="ivBy" value="' + esc(c.interviewer || "") + '"></div>' +
        "</div>" +
        '<div style="margin-top:10px"><button class="btn primary small" type="button" data-act="save-interview" data-id="' + esc(c.id) + '">حفظ الميعاد</button></div>' +
      "</div>" +

      '<div class="card"><div class="card-head"><h3>التقييم</h3>' +
        (D.avgScore(c) ? '<span class="hint">المتوسط ' + D.avgScore(c).toFixed(1) + "/5</span>" : "") + "</div>" +
        '<div class="scores" id="scores">' + D.SCORE_FIELDS.map(function (f) {
          var val = num(c[f[0]]);
          return '<div class="score-row"><span class="lbl">' + esc(f[1]) + "</span>" +
            '<span class="stars" data-field="' + f[0] + '" data-picked="' + (val || "") + '">' + [1, 2, 3, 4, 5].map(function (n) {
              return '<button class="star" type="button" data-act="score" data-id="' + esc(c.id) + '" data-field="' + f[0] + '" data-value="' + n + '" aria-pressed="' + (val === n) + '" aria-label="' + esc(f[1]) + " " + n + ' من 5">' + n + "</button>";
            }).join("") + "</span>" +
            '<span class="score-val">' + (val || "—") + "</span></div>";
        }).join("") + "</div>" +
        '<div class="field" style="margin-top:10px"><label for="rec">التوصية</label>' +
          '<select class="select" id="rec">' + ['|—', 'strong_hire|توظيف قوي', 'hire|توظيف', 'hold|مؤجل', 'no_hire|رفض'].map(function (o) {
            var p = o.split("|");
            return '<option value="' + p[0] + '"' + ((c.recommendation || "") === p[0] ? " selected" : "") + ">" + p[1] + "</option>";
          }).join("") + "</select></div>" +
        '<div class="field" style="margin-top:10px"><label for="evalNotes">ملاحظات التقييم</label>' +
          '<textarea class="textarea" id="evalNotes">' + esc(c.evaluationNotes || "") + "</textarea></div>" +
        '<div style="margin-top:10px"><button class="btn primary small" type="button" data-act="save-eval" data-id="' + esc(c.id) + '">حفظ التقييم</button></div>' +
      "</div>" +

      '<div class="card"><div class="card-head"><h3>العرض</h3>' +
        (c.offerApprovalStatus === "approved" ? '<span class="badge ok">معتمد</span>' : '<span class="badge warn">محتاج اعتماد</span>') + "</div>" +
        '<div class="kv">' +
          "<dt>الراتب</dt><dd>" + (money(c.offerSalary) || "—") + "</dd>" +
          "<dt>تاريخ الإرسال</dt><dd>" + (c.offerSentAt ? esc(D.fmtDate(c.offerSentAt)) : "—") + "</dd>" +
          "<dt>حالة العرض</dt><dd>" + esc(c.offerStatus || "—") + "</dd>" +
          "<dt>اعتمده</dt><dd>" + esc(c.offerApprovedBy || "—") + "</dd>" +
        "</div>" +
        '<div class="grid two" style="margin-top:10px">' +
          '<div class="field"><label for="ofSal">راتب العرض</label><input class="input" id="ofSal" type="number" value="' + esc(c.offerSalary || "") + '"></div>' +
          '<div class="field"><label for="ofBy">من اعتمد</label><input class="input" id="ofBy" value="' + esc(c.offerApprovedBy || "") + '"></div>' +
        "</div>" +
        '<div class="file-actions" style="margin-top:10px;justify-content:flex-start">' +
          '<button class="btn small" type="button" data-act="offer-approve" data-id="' + esc(c.id) + '">اعتماد</button>' +
          '<button class="btn primary small" type="button" data-act="offer-send" data-id="' + esc(c.id) + '">إرسال العرض</button>' +
          '<button class="btn small" type="button" data-act="offer-accept" data-id="' + esc(c.id) + '">قبول</button>' +
          '<button class="btn danger small" type="button" data-act="offer-reject" data-id="' + esc(c.id) + '">رفض</button>' +
        "</div>" +
      "</div>" +

      '<div class="card"><div class="card-head"><h3>الرسائل</h3>' +
        (S.caps.messages ? '<span class="badge ok">سجل رسائل مفعّل</span>' : '<span class="badge warn">الصادر من الملاحظات</span>') + "</div>" +
        '<div class="thread">' +
          (outgoing.length + incoming.length ? outgoing.concat(incoming).sort(function (a, b) {
            return String(a.at || "").localeCompare(String(b.at || ""));
          }).map(function (n) {
            var isIn = n.author === "المرشح";
            return '<div class="msg ' + (isIn ? "in" : "out") + '">' + esc(n.text) +
              '<div class="when">' + esc(n.at || "") + " · " + esc(n.author || "HR") + "</div></div>";
          }).join("") : '<div class="small muted">مفيش رسائل مسجلة.</div>') +
        "</div>" +
        '<div class="composer"><input class="input" id="msgInput" placeholder="اكتب رسالة للمرشح…">' +
          '<button class="btn primary small" type="button" data-act="send-msg" data-id="' + esc(c.id) + '">إرسال</button></div>' +
        '<p class="small muted" style="margin:8px 0 0">' +
          (S.caps.messages ? "الرسائل بتتسجل في جدول الرسائل." : "الصادر بيتسجل في ملاحظات المرشح (الحقل الموجود في الباك-إند). الردود الواردة بتحتاج الإضافة الاختيارية Code.gs.addendum.gs.") +
        "</p>" +
      "</div>" +

      '<div class="card"><div class="card-head"><h3>السجل</h3></div>' +
        (logs.length ? '<div class="timeline">' + logs.map(function (l) {
          return '<div class="tl-item done"><div class="tl-dot-col"><span class="tl-dot"></span><span class="tl-line"></span></div>' +
            '<div class="tl-body"><div class="tl-title">' + esc(l.note || l.type) + "</div>" +
            '<div class="tl-when">' + esc(D.fmtDateTime(l.createdAt)) + "</div></div></div>";
        }).join("") + "</div>" : '<div class="small muted">مفيش سجل لسه.</div>') +
      "</div>";

    return {
      after: function () {
        var iv = document.getElementById("ivAt");
        var hint = document.getElementById("ivHint");
        if (iv && hint) {
          iv.addEventListener("change", function () {
            hint.textContent = iv.value ? D.fmtDateTime(new Date(iv.value).toISOString()) : "اختار الميعاد";
          });
        }
      },
      title: c.name || "ملف المرشح",
      crumb: (c.jobTitle || "") + " · رقم " + c.id,
      html:
        '<div class="file-head">' +
          '<button class="btn small" type="button" data-act="go" data-id="candidates">رجوع</button>' +
          '<div class="avatar" aria-hidden="true">' + esc((c.name || "؟").trim().charAt(0)) + "</div>" +
          "<div><h2>" + esc(c.name || "—") + "</h2>" +
            '<div class="meta">' + esc(c.jobTitle || "—") + " · " + esc(c.city || "") +
            " · خبرة " + esc(c.experienceYears || 0) + " سنة</div></div>" +
          stageBadge(c.stage) +
          '<div class="file-actions">' +
            '<span class="small muted">' + (c.tags ? esc(c.tags) : "") + "</span>" +
            '<button class="btn small" type="button" data-act="delete-candidate" data-id="' + esc(c.id) + '">حذف المرشح</button>' +
          "</div>" +
        "</div>" +
        '<div class="file-bar">' +
          '<button class="btn primary small" data-act="log-contact" data-id="' + esc(c.id) + '">تسجيل تواصل</button>' +
          '<button class="btn small" data-act="move-interview" data-id="' + esc(c.id) + '">نقلة المقابلة</button>' +
          '<button class="btn danger small" data-act="do-reject" data-id="' + esc(c.id) + '">رفض</button>' +
          (wa ? '<a class="btn small" href="https://wa.me/' + wa + "?text=" + encodeURIComponent(waText(c)) + '" target="_blank" rel="noopener">واتساب</a>' : "") +
          (c.phone ? '<a class="btn small" href="tel:+' + wa + '">اتصال</a>' : "") +
        "</div>" +
        '<div class="file-layout">' +
          '<div class="file-col">' + summary + "</div>" +
          '<div class="file-col side-2"><div class="card"><div class="card-head"><h3>المسار</h3></div>' + timeline(c) + "</div></div>" +
          '<div class="file-col">' + sections + "</div>" +
        "</div>"
    };
  };

  function nextStep(c) {
    var map = {
      new: "راجع البيانات واتصل بالمرشح",
      contacted: "استنى رد المرشح أو حاول تاني",
      replied: "حدد ميعاد المقابلة",
      no_reply: "محاولة تواصل أخيرة قبل الإغلاق",
      interview_scheduled: "ذكّره بالميعاد وسجّل الحضور",
      interview_attended: "املأ التقييم",
      evaluated: "اعتمد العرض وابعته",
      offer_sent: "تابع رد المرشح على العرض",
      offer_accepted: "ابدأ إجراءات التعيين والتأهيل",
      hired: "كمّل قائمة التأهيل",
      rejected: "مفيش إجراء — ممكن تضيفه لمخزون المواهب",
      withdrawn: "مفيش إجراء",
      no_show: "حدد ميعاد جديد أو اقفل الطلب",
      offer_rejected: "سجّل السبب وارجع لمخزون المواهب"
    };
    return map[c.stage] || "";
  }

  function jobQuestion(c) {
    var j = D.jobById(c.jobId);
    return j && j.customQuestion ? j.customQuestion : "";
  }

  /* ---------------- actions ---------------- */
  function saveWith(c, patch, msg, logNote) {
    var next = JSON.parse(JSON.stringify(c));
    Object.keys(patch).forEach(function (k) { next[k] = patch[k]; });
    return D.saveCandidate(next, logNote).then(function () {
      D.toast(msg || "اتحفظ");
      D.render();
      return next;
    }).catch(function (err) {
      D.toast((err && err.message) || "تعذّر الحفظ", true);
      return null;
    });
  }

  A["log-contact"] = function (id) {
    var c = D.candById(id);
    if (!c) return;
    var patch = {
      contactAttempts: num(c.contactAttempts) + 1,
      stage: c.stage === "new" ? "contacted" : c.stage,
      notes: appendNote(c.notes, "تم تسجيل محاولة تواصل (" + (num(c.contactAttempts) + 1) + ")")
    };
    saveWith(c, patch, "اتسجلت محاولة التواصل", "محاولة تواصل رقم " + (num(c.contactAttempts) + 1));
  };

  function appendNote(raw, text, author) {
    var base = String(raw || "").trim();
    return (base ? base + "\n" : "") + D.noteLine(text, author || "HR");
  }

  A["send-msg"] = function (id) {
    var c = D.candById(id);
    var input = document.getElementById("msgInput");
    var text = input ? input.value.trim() : "";
    if (!c || !text) { D.toast("اكتب الرسالة الأول", true); return; }
    saveWith(c, { notes: appendNote(c.notes, text, "HR") }, "اتسجلت الرسالة", "رسالة للمرشح: " + text);
  };

  A["add-tag"] = function (id) {
    var c = D.candById(id);
    var input = document.getElementById("newTag");
    var t = input ? input.value.trim() : "";
    if (!c || !t) return;
    var tags = tagsOf(c);
    if (tags.indexOf(t) >= 0) { D.toast("الوسم موجود", true); return; }
    tags.push(t);
    saveWith(c, { tags: tags.join(", ") }, "اتضاف الوسم");
  };
  A["del-tag"] = function (id, el) {
    var c = D.candById(id);
    var t = el.getAttribute("data-tag");
    if (!c) return;
    saveWith(c, { tags: tagsOf(c).filter(function (x) { return x !== t; }).join(", ") }, "اتحذف الوسم");
  };

  A["save-interview"] = function (id) {
    var c = D.candById(id);
    if (!c) return;
    var at = document.getElementById("ivAt").value;
    var by = document.getElementById("ivBy").value.trim();
    saveWith(c, {
      interviewAt: at ? new Date(at).toISOString() : "",
      interviewer: by,
      stage: at && /^interview_|^new$|^contacted$|^replied$/.test(c.stage || "") ? "interview_scheduled" : c.stage
    }, "اتحفظ الميعاد");
  };

  A.score = function (id, el) {
    var field = el.getAttribute("data-field");
    var value = el.getAttribute("data-value");
    var group = el.parentElement;
    Array.prototype.forEach.call(group.children, function (b) {
      b.setAttribute("aria-pressed", String(b === el));
    });
    group.setAttribute("data-picked", value);
    group.setAttribute("data-picked-field", field);
  };

  A["save-eval"] = function (id) {
    var c = D.candById(id);
    if (!c) return;
    var patch = {
      recommendation: document.getElementById("rec").value,
      evaluationNotes: document.getElementById("evalNotes").value.trim()
    };
    Array.prototype.forEach.call(document.querySelectorAll("#scores .stars"), function (g) {
      var picked = g.getAttribute("data-picked");
      if (picked) patch[g.getAttribute("data-field")] = Number(picked);
    });
    if (D.avgScore(Object.assign({}, c, patch)) > 0 && c.stage !== "hired" && /^interview_/.test(c.stage || "")) {
      patch.stage = "evaluated";
    }
    saveWith(c, patch, "اتحفظ التقييم");
  };

  function offerPatch(c) {
    return {
      offerSalary: document.getElementById("ofSal").value.trim(),
      offerApprovedBy: document.getElementById("ofBy").value.trim()
    };
  }
  A["offer-approve"] = function (id) {
    var c = D.candById(id);
    if (!c) return;
    var p = offerPatch(c);
    p.offerApprovalStatus = "approved";
    saveWith(c, p, "اتعتمد العرض");
  };
  A["offer-send"] = function (id) {
    var c = D.candById(id);
    if (!c) return;
    var p = offerPatch(c);
    p.stage = "offer_sent";
    p.offerStatus = "sent";
    p.offerSentAt = new Date().toISOString().slice(0, 10);
    saveWith(c, p, "اتبعت العرض");
  };
  A["offer-accept"] = function (id) {
    var c = D.candById(id);
    if (!c) return;
    var p = offerPatch(c);
    p.stage = "offer_accepted"; p.offerStatus = "accepted";
    saveWith(c, p, "اتسجل قبول العرض");
  };
  A["offer-reject"] = function (id) {
    var c = D.candById(id);
    if (!c) return;
    var p = offerPatch(c);
    p.stage = "offer_rejected"; p.offerStatus = "rejected";
    saveWith(c, p, "اتسجل رفض العرض");
  };

  A["delete-candidate"] = function (id) {
    var c = D.candById(id);
    if (!c) return;
    if (!window.confirm("تحذف ملف «" + c.name + "» نهائيًا؟")) return;
    D.api({ action: "deleteCandidate", pin: S.pin, id: id }).then(function () {
      D.toast("اتحذف الملف");
      S.sel = null;
      D.setView("candidates");
      return D.reload();
    }).catch(function (e) { D.toast(e.message || "تعذّر الحذف", true); });
  };

  /* ---------------- modals ---------------- */
  A["move-interview"] = function (id) {
    var c = D.candById(id);
    if (!c) return;
    D.modal("<h2>نقلة المقابلة</h2>" +
      '<div class="field"><label for="mAt">ميعاد المقابلة</label><input class="input" id="mAt" type="datetime-local"></div>' +
      '<div class="field" style="margin-top:10px"><label for="mBy">المحاور</label><input class="input" id="mBy" value="' + esc(c.interviewer || "") + '"></div>' +
      '<div class="modal-foot"><button class="btn primary" type="button" data-act="do-interview" data-id="' + esc(id) + '">حفظ</button>' +
      '<button class="btn" type="button" data-act="close-modal">إلغاء</button></div>');
  };
  A["do-interview"] = function (id) {
    var c = D.candById(id);
    if (!c) return;
    var at = document.getElementById("mAt").value;
    var by = document.getElementById("mBy").value.trim();
    if (!at) { D.toast("حدد الميعاد", true); return; }
    D.closeModal();
    saveWith(c, { interviewAt: new Date(at).toISOString(), interviewer: by, stage: "interview_scheduled" }, "اتحدد ميعاد المقابلة");
  };

  A.reject = function (id) {
    var c = D.candById(id);
    if (!c) return;
    var opts = D.REASONS.rejected.map(function (r) { return '<option value="' + esc(r) + '">' + esc(r) + "</option>"; }).join("");
    D.modal("<h2>رفض المرشح</h2>" +
      '<div class="field"><label for="rjReason">السبب</label><select class="select" id="rjReason">' + opts + "</select></div>" +
      '<div class="modal-foot"><button class="btn danger" type="button" data-act="do-reject" data-id="' + esc(id) + '">تأكيد الرفض</button>' +
      '<button class="btn" type="button" data-act="close-modal">إلغاء</button></div>');
  };
  A["do-reject"] = function (id) {
    var c = D.candById(id);
    if (!c) return;
    var reason = document.getElementById("rjReason").value;
    D.closeModal();
    saveWith(c, { stage: "rejected", reason: reason }, "اتسجل الرفض");
  };

  window.DashFile = { waText: waText };

  /* نجمة التقييم: بتثبت القيمة على المجموعة، و"حفظ التقييم" بيقراها من data-picked */
  A["score"] = function (id, act, ev) {
    var el = (ev && (ev.currentTarget || ev.target));
    if (!el || !el.closest) return;
    var btn = el.closest(".star");
    var grp = btn && btn.parentNode;
    if (!grp) return;
    var val = btn.getAttribute("data-value");
    grp.setAttribute("data-picked", val);
    Array.prototype.forEach.call(grp.querySelectorAll(".star"), function (b) {
      b.setAttribute("aria-pressed", String(b === btn));
    });
    var row = grp.parentNode;
    var out = row ? row.querySelector(".score-val") : null;
    if (out) out.textContent = val;
  };
})();