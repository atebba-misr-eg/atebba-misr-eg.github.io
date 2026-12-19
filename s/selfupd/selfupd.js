/* ميعادك — تنبيه التحديث الذاتي: لما الموقع يتنشر من جديد، المستخدم يشوف شريط ويحدّث بضغطة */
(function(){
  if(window.__miadakUpd) return; window.__miadakUpd = 1;

  var DEMO = !!window.MIADAK_UPD_DEMO;
  var SRC = DEMO ? "/s/selfupd/demo-build.json" : "/index.html";
  var meta = document.querySelector('meta[name="miadak-build"]');
  var cur = meta ? meta.getAttribute("content") : "";
  if(!cur && !DEMO) return;

  var dismissed = "";
  try{ dismissed = localStorage.getItem("miadak_upd_seen") || "" }catch(e){}

  function parse(txt){
    if(DEMO){ try{ return (JSON.parse(txt) || {}).build || "" }catch(e){ return "" } }
    var m = /name="miadak-build"\s+content="([a-z0-9]+)"/.exec(txt || "");
    return m ? m[1] : "";
  }

  var bar = null;
  function hard(){
    if(window.__miadakHardRefresh){ window.__miadakHardRefresh(); return }
    try{
      var base = location.href.split("#")[0].split("?")[0];
      location.replace(base + "?v=" + Date.now() + (location.hash || ""));
    }catch(e){ location.reload() }
  }

  function show(build){
    if(bar) return;
    bar = document.createElement("div");
    bar.id = "updb";
    bar.setAttribute("role", "status");
    bar.innerHTML =
      '<style>#updb{position:fixed;left:10px;right:10px;bottom:10px;z-index:80;background:linear-gradient(135deg,#14b8a6,#0f766e 60%,#0b4f4c);color:#fff;border-radius:14px;padding:10px 12px;box-shadow:0 8px 24px #0b1f1d40;display:flex;align-items:center;gap:10px;font-family:inherit;direction:inherit}'+
      '#updb .ut{flex:1;font-size:13.5px;line-height:1.5}#updb .ut b{display:block;font-size:14px}'+
      '#updb .ug{background:#fff;color:#0f766e;border:0;border-radius:10px;padding:9px 14px;font-weight:bold;font-size:13px;cursor:pointer;white-space:nowrap}'+
      '#updb .ux{background:transparent;border:0;color:#fff;font-size:20px;line-height:1;padding:2px 4px;cursor:pointer;opacity:.85}</style>'+
      '<div class="ut"><b>فيه تحديث جديد لميعادك</b>اضغط لتشوف آخر نسخة من الدليل</div>'+
      '<button class="ug" type="button">حدّث</button>'+
      '<button class="ux" type="button" aria-label="إغلاق">×</button>';
    document.body.appendChild(bar);
    window.__miadakUpdOpen = 1;
    try{
      var ib=document.getElementById("ib");
      if(ib) ib.hidden = true;          /* شريط واحد بس: التحديث أهم من شريط التثبيت */
    }catch(e){}
    bar.querySelector(".ug").onclick = function(){ try{ window.umami&&window.umami.track("selfupd-click") }catch(e){} hard() };
    bar.querySelector(".ux").onclick = function(){
      try{ localStorage.setItem("miadak_upd_seen", build) }catch(e){}
      dismissed = build; bar.remove(); bar = null;
      window.__miadakUpdOpen = 0;
      try{                                   /* رجّع شريط التثبيت لو المستخدم ماكنش أجّله */
        var ib = document.getElementById("ib");
        var later = false;
        try{ var t=+localStorage.getItem("miadak_inst_later"); later = !!(t && Date.now()-t < 7*864e5) }catch(e){}
        if(ib && !later) ib.hidden = false;
      }catch(e){}
    };
  }

  function check(){
    if(document.hidden) return;
    fetch(SRC + (SRC.indexOf("?") > -1 ? "&" : "?") + "u=" + Date.now(), { cache: "no-store" })
      .then(function(r){ return r.text() })
      .then(function(t){
        var b = parse(t);
        if(b && cur && b !== cur && b !== dismissed) show(b);
      })
      .catch(function(){});
  }

  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", check);
  else check();
  setInterval(check, 5 * 60 * 1000);
  document.addEventListener("visibilitychange", function(){ if(!document.hidden) check() });
  window.addEventListener("online", check);
})();
