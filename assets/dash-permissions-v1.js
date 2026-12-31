/* ============================================================
   مسار — الصلاحيات
   المصفوفة بتيجي من السيرفر (hrData.roleMatrix) مش مكتوبة هنا، عشان
   الشاشة ما تفترقش عن اللي الباك-إند بيفرضه فعليًا. الشاشة بتوضّح:
   صلاحياتي أنا، مين بيوافق على إيه، وكل دور بياخد أنهي مجموعات.
   ============================================================ */
(function () {
  "use strict";
  var D = window.D;
  if (!D) return;
  var S = D.S, esc = D.esc;
  var VIEWS = D.VIEWS;

  var GROUP_AR = {
    "core.read": "قراءة بيانات اللوحة",
    "recruitment.write": "التوظيف (وظائف ومرشحين)",
    "employees.read": "قراءة ملفات الموظفين",
    "employees.write": "تعديل الموظفين",
    "employees.archive": "أرشفة الموظفين وإنهاء الخدمة",
    "departments.write": "الإدارات والهيكل",
    "attendance.write": "الحضور والأذونات والمأموريات",
    "leaves.write": "الإجازات والموافقة عليها",
    "leaves.read": "قراءة سياسة الإجازات",
    "documents.write": "المستندات",
    "requests.write": "الطلبات والشكاوى",
    "performance.write": "التقييم والأهداف",
    "performance.read": "قراءة التقييم",
    "letters.write": "الخطابات",
    "letters.read": "قراءة الخطابات",
    "relations.write": "الجزاءات والتظلمات",
    "training.write": "التدريب",
    "assets.write": "العهد والأصول",
    "onboarding.write": "التأهيل",
    "payroll.write": "تعديل مسير الرواتب",
    "payroll.run": "تشغيل الرواتب",
    "payroll.approve": "اعتماد الرواتب",
    "payroll.bank": "ملف البنك",
    "payroll.settings": "إعدادات الرواتب",
    "settings.write": "إعدادات الشركة",
    "settings.read": "قراءة الإعدادات",
    "audit.read": "سجل التغييرات (قراءة)",
    "audit.write": "الإشعارات",
    "audit.purge": "تنظيف السجل",
    "users.write": "المستخدمين",
    "users.read": "قراءة المستخدمين"
  };
  function gLabel(g) { return GROUP_AR[g] || g; }

  /* أسئلة الإدارة اللي بتتسأل فعليًا، وكل واحد مرتبط بمجموعة حقيقية */
  var APPROVALS = [
    ["إجازات", "leaves.write"],
    ["أذونات ومأموريات", "attendance.write"],
    ["طلبات وشكاوى", "requests.write"],
    ["جزاءات وتظلمات", "relations.write"],
    ["تشغيل الرواتب", "payroll.run"],
    ["اعتماد الرواتب", "payroll.approve"]
  ];

  function has(groups, g) { return groups.indexOf("*") >= 0 || groups.indexOf(g) >= 0; }

  VIEWS.permissions = function () {
    var rm = (S.hr || {}).roleMatrix;
    var mine = (S.hr || {}).myPermissions || [];
    var roles = (rm && rm.roles) || null;
    var labels = (rm && rm.labels) || {};

    if (!roles) {
      return {
        title: "الصلاحيات", crumb: "الأدوار والموافقات",
        html: '<div class="card"><div class="empty"><strong>مصفوفة الأدوار لسه مش واصلة من السيرفر</strong>' +
          "الشاشة دي بتقرا الصلاحيات من الباك-إند. لو ظهرت الرسالة دي على نسخة متصلة، يبقى الباك-إند لسه على النسخة القديمة ومحتاج تحديث.</div></div>"
      };
    }

    var roleKeys = Object.keys(roles);
    var myLabel = labels[(rm && rm.myRole) || ""] || "المالك";

    var mineCard = '<div class="card"><div class="card-head"><h3>صلاحياتي</h3><span class="hint">' + esc(myLabel) + "</span></div>" +
      (mine.length
        ? '<div class="file-actions" style="flex-wrap:wrap">' + mine.map(function (g) {
            return '<span class="badge ok">' + esc(g === "*" ? "كل الصلاحيات" : gLabel(g)) + "</span>";
          }).join(" ") + "</div>"
        : '<p class="small muted">الدور ده ملهوش أي مجموعة صلاحيات دلوقتي — يعني مايقدرش يفتح اللوحة ولا يوافق على حاجة.</p>') +
      "</div>";

    var apprRows = APPROVALS.map(function (a) {
      return "<tr><td>" + esc(a[0]) + "</td>" + roleKeys.map(function (r) {
        var okr = has(roles[r] || [], a[1]);
        return '<td class="' + (okr ? "" : "muted") + '">' + (okr ? "✓" : "—") + "</td>";
      }).join("") + "</tr>";
    }).join("");

    var apprTable = '<div class="table-wrap desk-only"><table class="data"><thead><tr><th>الموافقة</th>' +
      roleKeys.map(function (r) { return "<th>" + esc(labels[r] || r) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      apprRows + "</tbody></table></div>";

    var apprCards = APPROVALS.map(function (a) {
      var yes = roleKeys.filter(function (r) { return has(roles[r] || [], a[1]); });
      var no = roleKeys.length - yes.length;
      return '<div class="mobile-card perm-card"><div class="mc-top"><div class="mc-name">' + esc(a[0]) + "</div></div>" +
        (yes.length
          ? '<div class="chip-row">' + yes.map(function (r) {
              return '<span class="chip ok">' + esc(labels[r] || r) + "</span>";
            }).join("") + "</div>"
          : '<p class="small muted" style="margin:6px 0 0">مفيش دور بيقدر يوافق على النوع ده</p>') +
        (no ? '<p class="perm-rest">و' + no + " " + (no === 1 ? "دور" : no === 2 ? "دورين" : "أدوار") + " لأ</p>" : "") +
        "</div>";
    }).join("");

    var roleCards = roleKeys.map(function (r) {
      var gs = roles[r] || [];
      var all = gs.indexOf("*") >= 0;
      return '<div class="mobile-card perm-card"><div class="mc-top"><div class="mc-name">' + esc(labels[r] || r) + '</div><span class="spacer"></span>' +
        '<span class="badge">' + (all ? "كل الصلاحيات" : D.pl(gs.length, "مجموعة")) + "</span></div>" +
        (gs.length
          ? '<div class="chip-row">' + (all ? '<span class="chip ok">كل الصلاحيات</span>'
              : gs.map(function (g) { return '<span class="chip">' + esc(gLabel(g)) + "</span>"; }).join("")) + "</div>"
          : '<p class="small muted" style="margin:6px 0 0">مفيش صلاحيات ممنوحة للدور ده</p>') +
        "</div>";
    }).join("");

    return {
      title: "الصلاحيات", crumb: "الأدوار والموافقات",
      html: '<div class="page-head"><div>' +
        '<p class="small muted">الأدوار والمجموعات بتتفرض في الباك-إند، والشاشة دي بتعرضها زي ما هي جاية منه — مش نسخة مكتوبة هنا. كل تعديل بيسجّل في سجل التغييرات.</p></div>' +
        '<div class="file-actions"><button class="btn small" data-act="perm-audit">سجل التغييرات</button></div></div>' +
        '<p class="approval-count">' + D.pl(roleKeys.length, "دور") + " · " + D.pl(APPROVALS.length, "نوع موافقة") + "</p>" +
        mineCard +
        '<h3 style="margin:16px 0 8px">مين بيوافق على إيه</h3>' +
        apprTable +
        '<div class="mobile-cards">' + apprCards + "</div>" +
        '<h3 style="margin:18px 0 8px">الأدوار ومجموعاتها</h3>' +
        '<div class="mobile-cards">' + roleCards + "</div>"
    };
  };

  window.DashActions["perm-audit"] = function () { D.setView("audit"); };
  if (D.addNav) D.addNav("settings", [["permissions", "الصلاحيات"]]);
})();
