/* ============================================================
   مسار — حساب رصيد الإجازة في النماذج المطبوعة
   القاعدة (تعريف واحد، مستخدم في الصفين):
     الرصيد قبل الطلب = المستحق − المستخدم
     الرصيد بعد الطلب = اللي قبل − أيام الطلب
   لو مفيش استحقاق أو مفيش بيانات استخدام: الاتنين «—».
   لو الطلب أكبر من المتاح: «الرصيد لا يكفي» بدل رقم سالب.
   بيشتغل في المتصفح (window.LeaveMath) وفي Node (module.exports).
   ============================================================ */
(function (root) {
  "use strict";

  function rows(entitled, used, days) {
    var ent = Number(entitled), usd = Number(used), d = Number(days) || 0;
    var hasEnt = entitled !== null && entitled !== undefined && entitled !== "" && !isNaN(ent);
    var hasUsed = used !== null && used !== undefined && used !== "" && !isNaN(usd);
    if (!hasEnt || !hasUsed) return { before: "—", after: "—", short: false, ok: false };
    var before = ent - usd;
    if (d > before) return { before: before + " يوم", after: "الرصيد لا يكفي", short: true, ok: true, beforeN: before, afterN: before - d };
    return { before: before + " يوم", after: (before - d) + " يوم", short: false, ok: true, beforeN: before, afterN: before - d };
  }

  var api = { rows: rows };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.LeaveMath = api;
})(typeof window !== "undefined" ? window : null);
