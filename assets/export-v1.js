/* ============================================================
   مسار — تصدير موحّد: Excel (xls بجدول HTML) و PDF (طباعة النافذة)
   بيستخدم نفس عناوين الأعمدة العربي، ومفيش أي اعتماد على مكتبات خارجية.
   ============================================================ */
(function (root) {
  "use strict";
  function esc(s) { return String(s === undefined || s === null ? "" : s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }

  function tableHtml(title, head, rows) {
    return '<table border="1"><thead><tr>' + head.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") +
      "</tr></thead><tbody>" + rows.map(function (r) {
        return "<tr>" + r.map(function (c) {
          var latin = /^[\d\s.,:\/\-A-Za-z]+$/.test(String(c || "")) && String(c || "").trim() !== "";
          return "<td" + (latin ? ' style="mso-number-format:\\@;direction:ltr"' : "") + ">" + esc(c) + "</td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody></table>";
  }

  function excel(name, title, head, rows) {
    var html = '<html dir="rtl"><head><meta charset="utf-8"><style>td,th{font-family:Arial;font-size:11pt;padding:4px}</style></head><body>' +
      "<h3>" + esc(title) + "</h3>" + tableHtml(title, head, rows) + "</body></html>";
    var blob = new Blob(["\ufeff" + html], { type: "application/vnd.ms-excel;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name + ".xls";
    a.click();
  }

  function csv(name, head, rows) {
    var lines = [head].concat(rows);
    var text = lines.map(function (r) { return r.map(function (c) { return '"' + String(c === undefined || c === null ? "" : c).replace(/"/g, '""') + '"'; }).join(","); }).join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" }));
    a.download = name + ".csv";
    a.click();
  }

  function pdf(title, head, rows) {
    var w = window.open("", "_blank");
    if (!w) return false;
    w.document.write('<!doctype html><html lang="ar-EG" dir="rtl"><head><meta charset="utf-8"><title>' + esc(title) + "</title>" +
      "<style>@page{size:A4 landscape;margin:14mm}body{font-family:'IBM Plex Sans Arabic',Tahoma,Arial;font-size:11pt}" +
      "h3{text-align:center}table{width:100%;border-collapse:collapse}th,td{border:1px solid #000;padding:6px;text-align:center}" +
      "thead{display:table-header-group}tr{break-inside:avoid}</style></head><body><h3>" + esc(title) + "</h3>" +
      tableHtml(title, head, rows) + "</body></html>");
    w.document.close();
    setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 300);
    return true;
  }

  var api = { excel: excel, csv: csv, pdf: pdf };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.MasarExport = api;
})(typeof window !== "undefined" ? window : null);
