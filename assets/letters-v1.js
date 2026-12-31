/* ============================================================
   مسار — تخطيط الخطاب الرسمي (مكوّن واحد لكل الخطابات والنماذج)
   المكوّن بيبني نفس ترتيب الخطاب الورقي:
   ترويسة (الاسم القانوني في النص + خط + البراند) · الجهة المرسل إليها ·
   شريط الموضوع · تحية · النص · جدول · خاتمة · توقيع · تذييل.
   كل قطعة سلوت مسمّى، فأي خطاب جديد = قالب مش تخطيط جديد.
   ============================================================ */
(function (root) {
  "use strict";

  function esc(s) {
    return String(s === undefined || s === null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function setting(key) {
    var rows = (root.D && root.D.S && root.D.S.hr && root.D.S.hr.settings) || [];
    var hit = rows.filter(function (r) { return String(r.key) === key; })[0];
    return hit && hit.value !== undefined && hit.value !== null ? String(hit.value) : "";
  }
  function dotted(v, width) {
    if (String(v || "").trim()) return esc(v);
    var n = width || 22;
    return '<span class="ltr-dots">' + new Array(n + 1).join(".") + "</span>";
  }
  /* التواريخ في أي ورقة رسمية بأسماء الشهور العربية — «15/05/2022» مش مقروءة في خطاب */
  var AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  function dt(v) {
    var s = String(v || "").slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return s || "";
    var d = Number(s.slice(8, 10)), m = Number(s.slice(5, 7));
    if (!(m >= 1 && m <= 12) || !(d >= 1 && d <= 31)) return s;
    return d + " " + AR_MONTHS[m - 1] + " " + s.slice(0, 4);
  }

  /* ---- القطع (slots) ---- */
  function header() {
    var legal = setting("company.name") || "شركة ……………………";
    var brand = setting("company.brandName");
    var logo = setting("company.logoUrl");
    var addr = setting("company.address");
    return '<header class="lt-head">' +
      (logo ? '<img class="lt-logo" src="' + esc(logo) + '" alt="">' : "") +
      '<div class="lt-legal">' + esc(legal) + "</div>" +
      '<div class="lt-rule"></div>' +
      (brand ? '<div class="lt-brand">' + esc(brand) + "</div>" : "") +
      (addr ? '<div class="lt-addr">' + esc(addr) + "</div>" : "") +
      "</header>";
  }
  function addressee(lines) {
    var rows = (lines || []).filter(function (x) { return String(x || "").trim(); });
    if (!rows.length) return "";
    return '<div class="lt-to">' + rows.map(function (l) { return "<div>" + esc(l) + "</div>"; }).join("") + "</div>";
  }
  function subject(text) {
    if (!String(text || "").trim()) return "";
    return '<div class="lt-subject">الموضوع: ' + esc(text) + "</div>";
  }
  function greeting(text) {
    return '<p class="lt-greet">' + esc(text || "تحية طيبة وبعد،") + "</p>";
  }
  function body(text) {
    if (!String(text || "").trim()) return "";
    return '<p class="lt-body">' + esc(text).replace(/\n/g, "<br>") + "</p>";
  }
  function table(spec) {
    if (!spec || !spec.rows || !spec.rows.length) return "";
    var head = (spec.head || []).map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("");
    var rows = spec.rows.map(function (r) {
      return "<tr>" + r.map(function (c) {
        var latin = /^[\d\s.,:\/\-A-Za-z]+$/.test(String(c || "")) && String(c || "").trim() !== "";
        return "<td" + (latin ? ' dir="ltr"' : "") + ">" + esc(c) + "</td>";
      }).join("") + "</tr>";
    }).join("");
    return '<table class="lt-table"><thead><tr>' + head + "</tr></thead><tbody>" + rows + "</tbody></table>";
  }
  function closing(text) {
    return text ? '<p class="lt-closing">' + esc(text) + "</p>" : "";
  }
  function signature(spec) {
    var s = spec || {};
    return '<table class="lt-sig"><tbody><tr>' +
      '<td class="lt-sig-cell"><div class="lt-sig-title">' + esc(s.managerTitle || "المدير المسئول") + "</div>" +
        '<div class="lt-sig-line">الاسم: <span class="lt-dots"></span></div>' +
        '<div class="lt-sig-line">التوقيع: <span class="lt-dots"></span></div></td>' +
      '<td class="lt-sig-cell lt-stamp"><div class="lt-sig-title">' + esc(s.stampTitle || "ختم الشركة") + "</div></td>" +
      "</tr></tbody></table>";
  }
  /* الأرقام القانونية: مبنطبعش رقم مش مؤكد. الفاضي بيتكتب «غير مسجل»،
     والرقم اللي شكله تجريبي (123456 / 000 / 1122334) بيتعامل زي الفاضي —
     ورقة بتروح لمصلحة التأمينات برقم مخترع أسوأ من ورقة ناقصة. */
  function legalNo(v, placeholder) {
    var t = String(v || "").trim();
    if (!t) return placeholder || "غير مسجل";
    if (/^(\d)\1{2,}$/.test(t)) return "غير مسجل";
    if (/^\d{1,3}-\d{1,3}-\d{1,3}$/.test(t)) return "غير مسجل";
    if (/^(12345\d*|112233\d*|1234567\d*|0000\d*)$/.test(t)) return "غير مسجل";
    return t;
  }
  function footer() {
    var cr = setting("company.commercialRegister");
    var tax = setting("company.taxId");
    var ins = setting("company.insuranceNo");
    var crTxt = legalNo(cr, "");
    return '<footer class="lt-foot">' +
      "<span>السجل التجاري: " + (crTxt ? esc(crTxt) : dotted("", 18)) + "</span>" +
      '<span>الرقم التأميني للمنشأة: ' + (legalNo(ins, "") ? esc(legalNo(ins, "")) : "غير مسجل") + "</span>" +
      "<span>الرقم الضريبي: " + esc(legalNo(tax, "")) + "</span>" +
      "</footer>";
  }

  function render(spec) {
    var s = spec || {};
    return '<div class="letter">' +
      header() +
      addressee(s.addressee) +
      subject(s.subject) +
      greeting(s.greeting) +
      body(s.body) +
      table(s.table) +
      closing(s.closing) +
      signature(s.signature) +
      footer() +
      "</div>";
  }

  var api = { render: render, esc: esc, dt: dt, setting: setting,
    header: header, addressee: addressee, subject: subject, body: body, table: table,
    closing: closing, signature: signature, footer: footer };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.MasarLetter = api;
})(typeof window !== "undefined" ? window : null);
