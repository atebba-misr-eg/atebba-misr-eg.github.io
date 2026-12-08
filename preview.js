/* نسخة معاينة تجريبية: ما بتشتغلش غير لو الرابط فيه ?preview=1 */
(function(){
if(window.__pv)return;window.__pv=1;
if(!/[?&]preview=1/.test(location.search))return;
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
    '#pvb{position:sticky;top:0;z-index:50;background:#fff3dc;color:#7a5200;text-align:center;font-weight:800;font-size:12px;padding:4px 8px}',
    '#pvtw{margin:10px 0 0}',
    '#pvtbtn{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;background:#fff;border:1px solid #d9e6e4;border-radius:14px;padding:9px 12px;color:#0f2f2c;font-family:inherit;font-size:14px;font-weight:800;cursor:pointer;box-shadow:0 2px 10px #0f2f2c0d;-webkit-tap-highlight-color:transparent}',
    '#pvtbtn .pvi{font-size:17px;line-height:1}',
    '#pvtbtn .pvt{flex:1;text-align:right}',
    '#pvtbtn .pvs{font-size:11.5px;font-weight:700;color:#7b8b89;background:#f2f7f6;border-radius:999px;padding:3px 9px}',
    '#pvtbtn .pva{color:#0f766e;font-weight:800;transition:transform .2s}',
    '#pvtw.on #pvtbtn .pva{transform:rotate(180deg)}',
    '#pvtp{margin-top:6px;background:#fff;border:1px solid #d9e6e4;border-radius:14px;padding:6px 8px 4px;box-shadow:0 2px 10px #0f2f2c0d}',
    '#pvtp[hidden]{display:none}',
    '.pvtt{font-size:11.5px;color:#93a3a1;font-weight:700;padding:2px 4px 6px;text-align:center}',
    '.pvtr{display:flex;align-items:center;gap:9px;padding:7px 4px;text-decoration:none;color:inherit;border-bottom:1px solid #eef4f3}',
    '.pvtr:last-child{border-bottom:0}',
    '.pvr{flex:none;width:22px;height:22px;border-radius:50%;background:#eef4f3;color:#5b6b69;display:grid;place-items:center;font-size:12px;font-weight:800}',
    '.pvr.hot{background:linear-gradient(135deg,#ffb347,#ff8a3d);color:#fff}',
    '.pvn{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}',
    '.pvn b{font-size:13.5px;font-weight:800;color:#0f2f2c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pvn i{font-style:normal;font-size:11.5px;color:#7b8b89;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pvc{flex:none;font-size:12px;font-weight:800;color:#0f766e;background:#e6f4f1;border-radius:999px;padding:2px 9px;min-width:26px;text-align:center}',
    '.pvtm{font-size:12.5px;color:#7b8b89;text-align:center;padding:10px 4px}',
    'html.dark #pvb{background:#2a2410;color:#f6d365}',
    'html.dark #pvtbtn{background:#16231f;border-color:#243634;color:#e4efed}',
    'html.dark #pvtbtn .pvs{background:#1b3a36;color:#9ee0d6}',
    'html.dark #pvtbtn .pva{color:#7fd4c9}',
    'html.dark #pvtp{background:#16231f;border-color:#243634}',
    'html.dark .pvtr{border-bottom-color:#243634}',
    'html.dark .pvr{background:#1b3a36;color:#9ee0d6}',
    'html.dark .pvn b{color:#e4efed}',
    'html.dark .pvn i{color:#9db4b0}',
    'html.dark .pvc{background:#1b3a36;color:#9ee0d6}',
    'html.dark .pvtt{color:#9db4b0}'
  ].join("");
  document.head.appendChild(st);

  var bar=document.createElement("div");
  bar.id="pvb";
  bar.textContent="🧪 نسخة معاينة تجريبية: مش ظاهرة لباقي الناس";
  document.body.insertBefore(bar,document.body.firstChild);

  var svc=document.getElementById("svc");
  var wrap=document.createElement("div");
  wrap.id="pvtw";
  wrap.innerHTML='<button type="button" id="pvtbtn" aria-expanded="false" aria-controls="pvtp"><span class="pvi" aria-hidden="true">🔥</span><span class="pvt">الأكثر زيارة</span><span class="pvs">آخر ٧ أيام</span><span class="pva" aria-hidden="true">▾</span></button><div id="pvtp" hidden><div class="pvtt">عدد مرات فتح الكارت · آخر تحديث <span id="pvtu">—</span></div><div id="pvtl" class="pvtl"><div class="pvtm">بنحمّل الأرقام…</div></div></div>';
  svc.parentNode.insertBefore(wrap,svc);

  var btn=document.getElementById("pvtbtn");
  var pan=document.getElementById("pvtp");
  var box=document.getElementById("pvtl");
  var stamp=document.getElementById("pvtu");
  var open=false,busy=false,timer=null;

  function fmt(iso){
    var d=new Date(iso);
    if(isNaN(d.getTime()))return "—";
    var h=d.getHours(),m=d.getMinutes(),ap=h<12?"ص":"م";
    h=h%12;if(h===0)h=12;
    return h+":"+(m<10?"0":"")+m+" "+ap;
  }
  function nz(s){
    return String(s||"").replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/[^\p{L}\p{N}]/gu,"").toLowerCase();
  }
  function cardOf(name){
    var i,c;
    for(i=0;i<data.length;i++){if(data[i]["الاسم"]===name)return data[i]}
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
  var idmap=null;
  function buildMap(){
    if(idmap)return idmap;
    idmap={};
    for(var i=0;i<data.length;i++){var c=data[i],id=lid(c);if(!idmap[id])idmap[id]=c}
    return idmap;
  }
  function rows(items){
    var out=[],seen={},map=buildMap();
    for(var i=0;i<items.length&&out.length<10;i++){
      var it=items[i]||{},c=it.id?map[it.id]:null;
      if(!c&&it.name)c=cardOf(it.name);
      if(!c)continue;
      var id=lid(c);
      if(seen[id])continue;
      seen[id]=1;
      out.push({
        id:id,
        name:c["الاسم"],
        meta:[c["التخصص"]||c["النوع"],c["المنطقة"]].filter(Boolean).join(" · "),
        n:Number(it.n)||0
      });
    }
    return out;
  }
  function paint(json){
    var items=(json&&json.items)||[];
    stamp.textContent=json&&json.updated?fmt(json.updated):"—";
    var rs=rows(items);
    if(!rs.length){box.innerHTML='<div class="pvtm">لسه مفيش بيانات كفاية.</div>';return}
    box.innerHTML=rs.map(function(r,i){
      return '<a class="pvtr" href="#p='+r.id+'"><span class="pvr'+(i<3?" hot":"")+'">'+(i+1)+'</span><span class="pvn"><b>'+esc(r.name)+'</b><i>'+esc(r.meta)+'</i></span><span class="pvc">'+r.n+'</span></a>';
    }).join("");
  }
  function load(){
    if(busy)return;busy=true;
    fetch("popular.json?t="+Date.now(),{cache:"no-store"})
      .then(function(r){return r.json()})
      .then(function(j){paint(j);busy=false})
      .catch(function(){busy=false;if(!box.children.length)box.innerHTML='<div class="pvtm">تعذر تحميل الأرقام.</div>'});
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
