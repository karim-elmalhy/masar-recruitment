/* مسار — صياغة المبالغ بالعربي للمستندات (Design System)
   القاعدة النحوية: 1 جنيه مصري واحد · 2 جنيهان مصريان · 3–10 جنيهات مصرية
   11–99 جنيهًا مصريًا · 100 وأكثر جنيه مصري. المبالغ اللي فيها كسور بالمفرد.
   نفس القاعدة مطبقة في الباك-إند (moneyAr_) عشان الورق والشاشة ما يختلفوش. */
(function () {
  "use strict";
  function ar(value, unit) {
    var n = Number(value);
    if (!isFinite(n)) n = 0;
    var neg = n < 0;
    n = Math.abs(n);
    var round = Math.round(n * 100) / 100;
    var whole = Math.floor(round + 1e-9);
    var frac = Math.round((round - whole) * 100);
    var figures = round.toLocaleString("en-US", { maximumFractionDigits: 2 });
    var one = unit === "usd" ? "دولار أمريكي" : "جنيه مصري";
    var two = unit === "usd" ? "دولاران أمريكيان" : "جنيهان مصريان";
    var few = unit === "usd" ? "دولارات أمريكية" : "جنيهات مصرية";
    var many = unit === "usd" ? "دولارًا أمريكيًا" : "جنيهًا مصريًا";
    var phrase;
    if (frac) phrase = figures + " " + one;
    else if (whole === 1) phrase = one + " واحد";
    else if (whole === 2) phrase = two;
    else if (whole >= 3 && whole <= 10) phrase = figures + " " + few;
    else if (whole >= 11 && whole <= 99) phrase = figures + " " + many;
    else phrase = figures + " " + one;
    return (neg ? "سالب " : "") + phrase;
  }
  window.MasarMoney = { ar: ar };
})();
