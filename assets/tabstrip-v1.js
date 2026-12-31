/* مسار — شريط التابات الأفقي (Design System)
   المشكلة: شريط بيتسحب أفقيًا بيفضل يقطّع تاب نص كلمة عند الحافة، فبيبان كأنه باج
   مش «في كمان». الحل هنا مرة واحدة وكل الصفحات بتستخدمه:
   - بادينج 12px على الطرفين (في CSS) عشان أول تاب وآخر تاب ما يلزقوش في الحافة
   - scroll-snap عشان لما السحب يخلص التابات تقف على حدود تاب كامل مش نصه
   - تلاشي 20px على الحافة اللي فيها محتوى مخفي، وبيتشال لما توصل لآخر الشريط
   الاستخدام:  MasarTabStrip.bind(document.getElementById("tabs")) */
(function () {
  "use strict";
  function sync(el) {
    if (!el) return;
    var max = el.scrollWidth - el.clientWidth;
    var pos = Math.abs(el.scrollLeft);
    el.classList.toggle("fade-start", pos > 2);
    el.classList.toggle("fade-end", max > 2 && pos < max - 2);
  }
  function bind(el) {
    if (!el || el.__tabStripBound) { sync(el); return; }
    el.__tabStripBound = true;
    el.addEventListener("scroll", function () { sync(el); }, { passive: true });
    if (window.ResizeObserver) {
      try { new ResizeObserver(function () { sync(el); }).observe(el); } catch (e) {}
    }
    sync(el);
  }
  window.MasarTabStrip = { bind: bind, sync: sync };
})();
