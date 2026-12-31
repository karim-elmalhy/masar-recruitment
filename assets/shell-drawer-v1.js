(function () {
  "use strict";
  var MQ = 899;
  function shell() { return document.querySelector(".shell"); }
  function sidebar() { return document.querySelector(".sidebar"); }
  function isMobile() { return window.innerWidth <= MQ; }

  function ensureScrim() {
    var sh = shell();
    if (!sh) return null;
    var sc = sh.querySelector(".drawer-scrim");
    if (!sc) {
      sc = document.createElement("div");
      sc.className = "drawer-scrim";
      sc.setAttribute("aria-hidden", "true");
      sh.appendChild(sc);
      sc.addEventListener("click", close);
    }
    return sc;
  }
  function ensureClose() {
    var sb = sidebar();
    if (!sb) return null;
    var brand = sb.querySelector(".side-brand");
    if (!brand) return null;
    var btn = brand.querySelector(".drawer-close");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "drawer-close";
      btn.setAttribute("aria-label", "إغلاق القائمة");
      btn.textContent = "\u00d7";
      brand.appendChild(btn);
      btn.addEventListener("click", close);
    }
    return btn;
  }
  function open() {
    var sh = shell();
    if (!sh) return;
    ensureScrim(); ensureClose();
    sh.classList.add("drawer-open");
    document.body.classList.add("drawer-locked");
    var t = document.getElementById("sideToggle");
    if (t) t.setAttribute("aria-expanded", "true");
    var first = sidebar() && sidebar().querySelector(".nav-btn");
    if (first && first.focus) { try { first.focus({ preventScroll: true }); } catch (e) {} }
  }
  function close() {
    var sh = shell();
    if (!sh) return;
    sh.classList.remove("drawer-open");
    document.body.classList.remove("drawer-locked");
    var t = document.getElementById("sideToggle");
    if (t) t.setAttribute("aria-expanded", "false");
  }
  /* على الموبايل الزرار بيفتح الدرج، فالوصف لازم يقول «فتح» مش «طي» */
  function syncLabel() {
    var t = document.getElementById("sideToggle");
    if (!t) return;
    if (isMobile()) { t.setAttribute("aria-label", "فتح القائمة"); t.setAttribute("title", "فتح القائمة"); }
    else { t.setAttribute("aria-label", "طي القائمة الجانبية"); t.setAttribute("title", "طي القائمة"); }
  }

  function toggle() {
    var sh = shell();
    if (!sh) return;
    if (sh.classList.contains("drawer-open")) close(); else open();
  }

  function wire() {
    syncLabel();
    window.addEventListener("resize", syncLabel);
    var t = document.getElementById("sideToggle");
    if (t && !t.__drawerWired) {
      t.__drawerWired = true;
      /* على الموبايل: الهامبرجر يفتح الدرج بدل ما يطوي السايدبار */
      t.addEventListener("click", function (ev) {
        if (!isMobile()) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
        toggle();
      }, true);
      t.setAttribute("aria-controls", "nav");
    }
    var nav = document.getElementById("nav");
    if (nav && !nav.__drawerWired) {
      nav.__drawerWired = true;
      nav.addEventListener("click", function (ev) {
        if (!isMobile()) return;
        if (ev.target.closest && ev.target.closest(".nav-btn, .nav-sub-btn, [data-nav]")) close();
      });
    }
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && shell() && shell().classList.contains("drawer-open")) close();
    });
    window.addEventListener("resize", function () {
      if (!isMobile()) { close(); }
    });
    ensureScrim(); ensureClose();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
