/* مسار — مهلة الجلسة (Design System)
   جلسة البوابة واللوحة بتقفل بعد 30 دقيقة بدون نشاط، وبترجّع المستخدم لصفحة الدخول
   برسالة واضحة بدل ما يفتح صفحة ويطلع خطأ «الجلسة انتهت» من الباك-إند.
   الاستخدام: MasarSessionGuard.start({ key, idleMinutes, loginUrl }); */
(function () {
  "use strict";
  var LAST = "masar.lastActivity.v1";
  var cfg = { key: "masar.session.v1", idleMinutes: 30, loginUrl: "login.html" };

  function now() { return Date.now(); }
  function last() {
    var v = 0;
    try { v = Number(sessionStorage.getItem(LAST) || 0); } catch (e) {}
    return v || 0;
  }
  function touch() {
    try { sessionStorage.setItem(LAST, String(now())); } catch (e) {}
  }
  function expired() {
    var l = last();
    if (!l) return false;
    return (now() - l) > cfg.idleMinutes * 60 * 1000;
  }
  function clearSession() {
    try { sessionStorage.removeItem(cfg.key); sessionStorage.removeItem(LAST); } catch (e) {}
  }
  function redirectOut() {
    /* علامة في sessionStorage كمان، لأن بعض التحويلات بتشيل الكويري */
    try { sessionStorage.setItem("masar.expired", "1"); } catch (e) {}
    var sep = cfg.loginUrl.indexOf("?") >= 0 ? "&" : "?";
    location.href = cfg.loginUrl + sep + "expired=1";
  }
  function check() {
    var has = false;
    try { has = !!sessionStorage.getItem(cfg.key); } catch (e) {}
    if (!has) return;
    if (expired()) { clearSession(); redirectOut(); }
  }
  function start(opts) {
    if (opts) {
      if (opts.key) cfg.key = opts.key;
      if (opts.idleMinutes) cfg.idleMinutes = opts.idleMinutes;
      if (opts.loginUrl) cfg.loginUrl = opts.loginUrl;
    }
    /* الأول نتأكد إن الجلسة ما انتهتش وهي مقفولة، وبعد كده نبدأ نعد النشاط */
    check();
    if (!document.body) return;
    touch();
    ["click", "keydown", "touchstart", "scroll"].forEach(function (ev) {
      window.addEventListener(ev, touch, { passive: true });
    });
    setInterval(check, 60 * 1000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) check(); });
  }

  window.MasarSessionGuard = { start: start, check: check, expired: expired, touch: touch, config: cfg };
})();
