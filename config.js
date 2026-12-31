/* =====================================================================
   إعدادات منصة «مسار» — عدّل هنا فقط:
   - webAppUrl: الصق رابط Google Apps Script Web App (بينتهي بـ /exec)
     بعد نشره. لو سبته فاضي "" المنصة هتشتغل في «وضع تجريبي» ببيانات
     محفوظة في المتصفح (localStorage) ورقم الدخول التجريبي 1234.
   - companyName: اسم الشركة اللي هيظهر للمتقدمين وفي رسائل واتساب.
   ملحوظة: كلمة مرور الداشبورد الحقيقية (ADMIN_PIN) لا تُكتب هنا أبدًا؛
   مكانها Script Properties داخل Apps Script فقط.
   ===================================================================== */
window.MASAR_CONFIG = {
  companyName: "مسار – منصة التوظيف",
  webAppUrl: "https://script.google.com/macros/s/AKfycbyCsVyu7J69Q8tIFdopT0So8krj6NfA1pfzu328MdyaAJ5fcCLFy7kHGVevPTlejK1kNA/exec",
  demoPin: "1234"
};
