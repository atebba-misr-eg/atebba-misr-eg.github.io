(function(){var K="miadak";function dec(t){if(/^[0-9+]+$/.test(t))return t;try{t=t.replace(/-/g,"+").replace(/_/g,"/");while(t.length%4)t+="=";var b=atob(t),o="";for(var i=0;i<b.length;i++)o+=String.fromCharCode(b.charCodeAt(i)^K.charCodeAt(i%K.length));return o}catch(e){return ""}}
window.phDec=dec;
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-ph]");if(!a)return;e.preventDefault();var n=dec(a.getAttribute("data-ph"));if(n)location.href="tel:"+n},true)})();
