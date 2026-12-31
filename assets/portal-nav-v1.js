/* مسار — تنقل البوابة على الموبايل (Design System)
   الشريط الأفقي فوق مش بيستوعب 10 تابات على 390px فبيقطع تاب نص كلمة.
   البديل: بار سفلي بـ5 وجهات أساسية + «المزيد» لبقية الشاشات.
   الشريط الأفقي بيفضل للشاشات الأعرض (لوحة HR والتابلت).
   الاستخدام:
     MasarPortalNav.mount({ root, tabs:[{id,label}], primary:[ids], more:[ids], active, onSelect });
*/
(function () {
  "use strict";
  var sheetEl = null;

  function closeSheet() {
    if (sheetEl && sheetEl.parentNode) sheetEl.parentNode.removeChild(sheetEl);
    sheetEl = null;
  }

  function openSheet(more, tabs, active, onSelect) {
    closeSheet();
    var wrap = document.createElement("div");
    wrap.className = "pnav-sheet";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-label", "باقي الشاشات");
    wrap.innerHTML =
      '<div class="pnav-sheet-card">' +
        '<div class="pnav-sheet-head"><b>باقي الشاشات</b>' +
          '<button class="pnav-x" type="button" aria-label="إغلاق">إغلاق</button></div>' +
        '<div class="pnav-sheet-grid">' +
          more.map(function (id) {
            var t = tabs.filter(function (x) { return x.id === id; })[0];
            if (!t) return "";
            return '<button class="pnav-sheet-item' + (id === active ? " on" : "") + '" type="button" data-pnav="' + id + '">' + t.label + "</button>";
          }).join("") +
        "</div></div>";
    document.body.appendChild(wrap);
    sheetEl = wrap;
    wrap.addEventListener("click", function (e) {
      if (e.target === wrap || (e.target.className || "").indexOf("pnav-x") >= 0) { closeSheet(); return; }
      var b = e.target.closest ? e.target.closest("[data-pnav]") : null;
      if (b) { closeSheet(); onSelect(b.getAttribute("data-pnav")); }
    });
  }

  function mount(opts) {
    var o = opts || {};
    var tabs = o.tabs || [];
    var primary = (o.primary || []).filter(function (id) { return tabs.some(function (t) { return t.id === id; }); });
    var more = (o.more || tabs.map(function (t) { return t.id; }).filter(function (id) { return primary.indexOf(id) < 0; }));
    var active = o.active;
    var onSelect = o.onSelect || function () {};
    var root = o.root || document.body;

    var old = document.querySelector(".pnav");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var bar = document.createElement("nav");
    bar.className = "pnav";
    bar.setAttribute("aria-label", "تنقل البوابة");
    bar.innerHTML =
      primary.map(function (id) {
        var t = tabs.filter(function (x) { return x.id === id; })[0];
        return '<button class="pnav-item' + (id === active ? " on" : "") + '" type="button" data-pnav="' + id + '"' +
          (id === active ? ' aria-current="page"' : "") + ">" + t.label + "</button>";
      }).join("") +
      '<button class="pnav-item pnav-more' + (more.indexOf(active) > -1 ? " on" : "") + '" type="button" data-pnav-more="1">' +
        "المزيد</button>";
    root.appendChild(bar);

    bar.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-pnav]") : null;
      if (b) { onSelect(b.getAttribute("data-pnav")); return; }
      if (e.target.closest("[data-pnav-more]")) openSheet(more, tabs, active, onSelect);
    });
  }

  window.MasarPortalNav = { mount: mount, close: closeSheet };
})();
