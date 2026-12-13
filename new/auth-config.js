/* ميعادك — إعدادات تسجيل الدخول (مش سرية، دي إعدادات العميل العلنية من Firebase).
   سايبة فاضية لحد ما مشروع ميعادك يتفعّل فيه تسجيل جوجل.
   لما تتوفر، بتبقى بالشكل ده:

   window.MIADAK_AUTH = {
     apiKey: "...", authDomain: "miadak.firebaseapp.com", projectId: "miadak",
     appId: "...", databaseURL: "https://miadak-default-rtdb.firebaseio.com"
   };
*/
window.MIADAK_AUTH = window.MIADAK_AUTH || null;
