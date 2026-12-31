/* ============================================================
   مسار — كتابة المبالغ بالحروف العربية بشكل صحيح (تمييز العدد)
   1 جنيه · 2 جنيهان · 3–10 جنيهات · 11–99 جنيهًا · 100+ جنيه
   ونفس القاعدة على ألف / مليون.
   الملف بيشتغل في المتصفح (window.ArabicAmount) وفي Node (module.exports).
   ============================================================ */
(function (root) {
  "use strict";
  var ONES = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة",
    "عشرة", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر", "ستة عشر", "سبعة عشر",
    "ثمانية عشر", "تسعة عشر"];
  var TENS = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"];
  var HUND = ["", "مائة", "مائتان", "ثلاثمائة", "أربعمائة", "خمسمائة", "ستمائة", "سبعمائة", "ثمانمائة", "تسعمائة"];

  function under100(n) {
    if (n < 20) return ONES[n];
    var t = Math.floor(n / 10), o = n % 10;
    return o ? ONES[o] + " و" + TENS[t] : TENS[t];
  }
  function under1000(n) {
    var h = Math.floor(n / 100), r = n % 100;
    var out = HUND[h];
    if (r) out = out ? out + " و" + under100(r) : under100(r);
    return out;
  }
  /* اسم العدد المناسب لجزء من الأجزاء: ألف/ألفان/آلاف/ألفًا */
  function groupWord(g, nouns) {
    if (!g) return "";
    if (g === 1) return nouns.one;
    if (g === 2) return nouns.two;
    var words = under1000(g);
    var r = g % 100;
    if (r >= 3 && r <= 10) return words + " " + nouns.few;
    if (r >= 11) return words + " " + nouns.many;
    return words + " " + nouns.one;
  }
  var THOUSANDS = { one: "ألف", two: "ألفان", few: "آلاف", many: "ألفًا" };
  var MILLIONS = { one: "مليون", two: "مليونان", few: "ملايين", many: "مليونًا" };

  /* المبلغ بالحروف من غير اسم العملة */
  function words(n) {
    n = Math.round(Math.abs(Number(n) || 0));
    if (n === 0) return "صفر";
    var millions = Math.floor(n / 1000000);
    var thousands = Math.floor((n % 1000000) / 1000);
    var rest = n % 1000;
    var groups = [
      { v: millions, nouns: MILLIONS },
      { v: thousands, nouns: THOUSANDS },
      { v: rest, nouns: null }
    ];
    /* آخر مجموعة غير صفرية بتيجي قبل اسم العملة، فبتاخد الصيغة المفردة:
       «مائتان وخمسون ألف جنيه» مش «ألفًا» */
    var lastIdx = -1;
    groups.forEach(function (g, i) { if (g.v) lastIdx = i; });
    var parts = [];
    groups.forEach(function (g, i) {
      if (!g.v) return;
      var w = under1000(g.v);
      if (!g.nouns) { parts.push(w); return; }
      if (i === lastIdx) {
        parts.push(w === "واحد" ? g.nouns.one : w + " " + g.nouns.one);
      } else {
        parts.push(groupWord(g.v, g.nouns));
      }
    });
    return parts.join(" و");
  }

  /* اسم العملة حسب آخر رقم في المبلغ */
  function currencyForm(n, one, two, few, many, single) {
    var r = n % 100;
    if (n === 1) return one;
    if (n === 2) return two;
    if (r >= 3 && r <= 10) return few;
    if (r >= 11) return many;
    return single; /* 100، 1000، 1,000,000 وأي رقم باقيه صفر أو 1 أو 2 */
  }

  function amount(n, opts) {
    opts = opts || {};
    var num = Math.round(Math.abs(Number(n) || 0));
    if (num === 0) return "صفر " + (opts.single || "جنيه");
    /* 1 و2 بتيجي في صيغة المثنى/المفرد من غير كلمة عدد قبلها */
    if (num === 1) return opts.one || "جنيه واحد";
    if (num === 2) return opts.two || "جنيهان";
    var cur = currencyForm(num,
      opts.one || "جنيه واحد", opts.two || "جنيهان", opts.few || "جنيهات",
      opts.many || "جنيهًا", opts.single || "جنيه");
    return words(num) + " " + cur;
  }

  var api = { words: words, amount: amount };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.ArabicAmount = api;
})(typeof window !== "undefined" ? window : null);
