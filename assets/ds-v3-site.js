(function () {
  try {
    var r = document.documentElement;
    var m = localStorage.getItem("masar.ui.mode");
    var t = localStorage.getItem("masar.ui.theme");
    if (m === "dark") r.setAttribute("data-mode", "dark");
    if (t && t !== "violet") r.setAttribute("data-theme", t);
    function syncButtons() {
      var dark = r.getAttribute("data-mode") === "dark";
      document.querySelectorAll("[data-mode-toggle]").forEach(function (btn) {
        btn.setAttribute("aria-pressed", dark ? "true" : "false");
        btn.textContent = dark ? "الوضع النهاري" : "الوضع الليلي";
      });
    }
    document.addEventListener("DOMContentLoaded", function () {
      syncButtons();
      document.querySelectorAll("[data-mode-toggle]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var next = r.getAttribute("data-mode") === "dark" ? "light" : "dark";
          if (next === "dark") r.setAttribute("data-mode", "dark");
          else r.removeAttribute("data-mode");
          try { localStorage.setItem("masar.ui.mode", next); } catch (e) {}
          syncButtons();
        });
      });
    });
  } catch (e) {}
})();
