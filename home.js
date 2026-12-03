(function(){
var h=document.querySelector("header");if(!h||document.getElementById("hb"))return;
var br=h.querySelector(".brand"),spa=!!document.getElementById("nav"),href=(br&&br.getAttribute("href"))||"./";
var st=document.createElement("style");
st.textContent="#hb{position:fixed;top:0;left:0;right:0;height:48px;z-index:45;display:flex;align-items:center;justify-content:center;background:linear-gradient(160deg,#08524c 0%,#0f766e 58%,#14917f 100%);box-shadow:0 6px 18px #0f766e40;transform:translateY(-110%);transition:transform .2s;direction:rtl}#hb.on{transform:none}#hb a{display:flex;align-items:center;justify-content:center;gap:9px;min-width:130px;height:48px;padding:0 18px;color:#fff;text-decoration:none;font-size:22px;font-weight:800;font-family:inherit;-webkit-tap-highlight-color:transparent}#hb .lg{width:30px;height:30px;border-radius:10px;background:#fff;display:grid;place-items:center;box-shadow:0 4px 10px #0003}body.sopen #hb{display:none}";
document.head.appendChild(st);
var b=document.createElement("div");b.id="hb";
b.innerHTML='<a href="'+href+'" aria-label="ميعادك - الصفحة الرئيسية"><span class="lg"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h5l2.5-6 4 12 2.5-6H22"/></svg></span>ميعادك</a>';
document.body.appendChild(b);
b.firstChild.addEventListener("click",function(e){if(spa){e.preventDefault();if(location.hash)location.href=location.pathname;else location.reload()}});
function upd(){var r=(br||h).getBoundingClientRect();b.classList.toggle("on",r.bottom<4)}
window.addEventListener("scroll",upd,{passive:true});window.addEventListener("resize",upd);window.addEventListener("hashchange",function(){setTimeout(upd,50)});upd();
})();
