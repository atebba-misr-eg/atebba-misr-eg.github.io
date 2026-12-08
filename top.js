/* قائمة «الأكثر زيارة»: شريط مقفول تحت البحث، بيفتح بالضغط.
   الأرقام بتيجي من popular.json (بيتحدّث من Umami)، ومفيش أي عدد زيارات بيظهر للزائر. */
(function(){
if(window.__topbar)return;window.__topbar=1;
var tries=0;
var wait=setInterval(function(){
  tries++;
  if(tries>120){clearInterval(wait);return}
  if(typeof data!=="undefined"&&data.length&&document.getElementById("svc")&&typeof lid==="function"){
    clearInterval(wait);go();
  }
},300);

function go(){
  var st=document.createElement("style");
  st.textContent=[
    '#pvtw{margin:10px 0 0}',
    '#pvtbtn{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;background:#fff;border:1px solid #d9e6e4;border-radius:14px;padding:9px 12px;color:#0f2f2c;font-family:inherit;font-size:14px;font-weight:800;cursor:pointer;box-shadow:0 2px 10px #0f2f2c0d;-webkit-tap-highlight-color:transparent}',
    '#pvtbtn .pvi{font-size:17px;line-height:1}',
    '#pvtbtn .pvt{flex:1;text-align:right}',
    '#pvtbtn .pvs{font-size:11.5px;font-weight:700;color:#7b8b89;background:#f2f7f6;border-radius:999px;padding:3px 9px}',
    '#pvtbtn .pva{color:#0f766e;font-weight:800;transition:transform .2s}',
    '#pvtw.on #pvtbtn .pva{transform:rotate(180deg)}',
    '#pvtp{margin-top:6px;background:#fff;border:1px solid #d9e6e4;border-radius:14px;padding:4px 8px;box-shadow:0 2px 10px #0f2f2c0d}',
    '#pvtp[hidden]{display:none}',
    '.pvtr{display:flex;align-items:center;gap:9px;padding:9px 4px;text-decoration:none;color:inherit;border-bottom:1px solid #eef4f3}',
    '.pvtr:last-child{border-bottom:0}',
    '.pvn{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}',
    '.pvn b{font-size:13.5px;font-weight:800;color:#0f2f2c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pvn i{font-style:normal;font-size:11.5px;color:#7b8b89;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pvg{flex:none;color:#0f766e;font-weight:800;font-size:16px;line-height:1}',
    '.pvtt{font-size:11.5px;color:#93a3a1;font-weight:700;padding:6px 4px 4px;text-align:center;border-top:1px solid #eef4f3}',
    '.pvtm{font-size:12.5px;color:#7b8b89;text-align:center;padding:10px 4px}',
    'html.dark #pvtbtn{background:#16231f;border-color:#243634;color:#e4efed}',
    'html.dark #pvtbtn .pvs{background:#1b3a36;color:#9ee0d6}',
    'html.dark #pvtbtn .pva{color:#7fd4c9}',
    'html.dark #pvtp{background:#16231f;border-color:#243634}',
    'html.dark .pvtr{border-bottom-color:#243634}',
    'html.dark .pvn b{color:#e4efed}',
    'html.dark .pvn i{color:#9db4b0}',
    'html.dark .pvg{color:#7fd4c9}',
    'html.dark .pvtt{color:#9db4b0;border-top-color:#243634}'
  ].join("");
  document.head.appendChild(st);

  var svc=document.getElementById("svc");
  var wrap=document.createElement("div");
  wrap.id="pvtw";
  wrap.innerHTML='<button type="button" id="pvtbtn" aria-expanded="false" aria-controls="pvtp"><span class="pvi" aria-hidden="true">🔥</span><span class="pvt">الأكثر زيارة</span><span class="pvs">آخر ٧ أيام</span><span class="pva" aria-hidden="true">▾</span></button><div id="pvtp" hidden><div id="pvtl"><div class="pvtm">بنحمّل القائمة…</div></div><div class="pvtt">بيتحدّث أوتوماتيك كل ساعة</div></div>';
  svc.parentNode.insertBefore(wrap,svc);

  var btn=document.getElementById("pvtbtn");
  var pan=document.getElementById("pvtp");
  var box=document.getElementById("pvtl");
  var open=false,busy=false,timer=null,idmap=null;

  function buildMap(){
    if(idmap)return idmap;
    idmap={};
    for(var i=0;i<data.length;i++){var c=data[i],id=lid(c);if(!idmap[id])idmap[id]=c}
    return idmap;
  }
  function nz(s){
    return String(s||"").replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/[^\p{L}\p{N}]/gu,"").toLowerCase();
  }
  function cardExact(name){
    for(var i=0;i<data.length;i++){if(data[i]["الاسم"]===name)return data[i]}
    return null;
  }
  function cardFuzzy(name){
    var i,c;
    var k=nz(name);
    if(!k)return null;
    for(i=0;i<data.length;i++){if(nz(data[i]["الاسم"])===k)return data[i]}
    if(k.length<8)return null;
    var best=null,bl=0;
    for(i=0;i<data.length;i++){
      c=data[i];var ck=nz(c["الاسم"]);
      if(ck.length>=8&&(ck.indexOf(k)===0||k.indexOf(ck)===0)&&ck.length>bl){best=c;bl=ck.length}
    }
    return best;
  }
  function rows(items){
    var out=[],seen={},map=buildMap();
    for(var i=0;i<items.length&&out.length<10;i++){
      var it=items[i]||{},c=null;
      if(it.name)c=cardExact(it.name);
      if(!c&&it.id)c=map[it.id];
      if(!c&&it.name)c=cardFuzzy(it.name);
      if(!c)continue;
      var id=lid(c);
      if(seen[id])continue;
      seen[id]=1;
      out.push({id:id,name:c["الاسم"],meta:[c["التخصص"]||c["النوع"],c["المنطقة"]].filter(Boolean).join(" · ")});
    }
    return out;
  }
  function paint(json){
    var rs=rows((json&&json.items)||[]);
    if(!rs.length){box.innerHTML='<div class="pvtm">لسه مفيش بيانات كفاية.</div>';return}
    box.innerHTML=rs.map(function(r){
      return '<a class="pvtr" href="#p='+r.id+'"><span class="pvn"><b>'+esc(r.name)+'</b><i>'+esc(r.meta)+'</i></span><span class="pvg" aria-hidden="true">‹</span></a>';
    }).join("");
  }
  function load(){
    if(busy)return;busy=true;
    fetch("popular.json?t="+Date.now(),{cache:"no-store"})
      .then(function(r){return r.json()})
      .then(function(j){paint(j);busy=false})
      .catch(function(){busy=false;if(!box.children.length)box.innerHTML='<div class="pvtm">تعذر تحميل القائمة.</div>'});
  }
  btn.addEventListener("click",function(){
    open=!open;
    btn.setAttribute("aria-expanded",open?"true":"false");
    pan.hidden=!open;
    if(open)wrap.classList.add("on");else wrap.classList.remove("on");
    if(open){
      if(!pan.getAttribute("data-loaded")){pan.setAttribute("data-loaded","1");load()}
      try{ev("top-open",{})}catch(e){}
      if(!timer)timer=setInterval(function(){if(open)load()},60000);
    }else if(timer){clearInterval(timer);timer=null}
  });

  function sync(){
    var home=!(typeof cat!=="undefined"?cat:"")&&!document.getElementById("q").value.trim();
    wrap.hidden=!home;
  }
  var row=document.querySelector("#listview .row");
  if(row&&window.MutationObserver){
    new MutationObserver(sync).observe(row,{attributes:true,attributeFilter:["hidden","style"]});
  }
  document.getElementById("q").addEventListener("input",sync);
  window.addEventListener("hashchange",function(){setTimeout(sync,30)});
  sync();
}
})();
