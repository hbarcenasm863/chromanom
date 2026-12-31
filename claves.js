/* Tarjetas «Palabras clave de esta página» (preentrenamiento, Mayer) para las páginas que no
   cargan sed10.css ni fase4.css. Mismo archivo en ChromaNom e IonNom.
   Uso: <div class="glos claves"><button type="button"><b>Palabra</b><span class="hint">…</span><span class="def">…</span></button></div> */
(function(){
'use strict';
var st=document.createElement('style');
st.textContent='.claves{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px;margin:12px 0}'+
'.claves button{min-height:64px;text-align:left;border:1.5px solid var(--brd,#d0e6f5);border-radius:10px;background:var(--surf,#fff);padding:10px 12px;font-family:inherit;cursor:pointer;color:var(--tx,#0d2d42)}'+
'.claves button b{display:block;font-size:.9rem;color:var(--tx,#0d2d42)}'+
'.claves button span{display:block;font-size:.8rem;margin-top:3px;line-height:1.45;opacity:.85}'+
'.claves button .def{display:none}.claves button.on{border-color:#1a6ea8;box-shadow:inset 4px 0 0 #1a6ea8}'+
'.claves button.on .hint{display:none}.claves button.on .def{display:block;opacity:1}';
document.head.appendChild(st);
function ini(){[].slice.call(document.querySelectorAll('.claves button')).forEach(function(b){
  b.setAttribute('aria-pressed','false');
  b.addEventListener('click',function(){var on=b.classList.toggle('on');b.setAttribute('aria-pressed',on?'true':'false');});});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ini);else ini();
})();
