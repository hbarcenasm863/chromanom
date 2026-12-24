/* ═══════════════════════════════════════════════════════════════════════
   ChromaNom — utilidades de la Fase 4 (orbitales, propiedades,
   biomoléculas y ambiente). Se carga después de fx-libro.js.
   - .glos button      → voltea la tarjeta (pre-entrenamiento de Mayer)
   - .pasos            → muestra un paso del ejemplo resuelto a la vez
   - [data-fx="…"]     → dibuja la fórmula con el motor FX (sin paréntesis)
   - F4.clasificador() → tarjetas con botones de categoría y retroalimentación
   - F4.problemas()    → problemas numéricos al azar con solución
   ═══════════════════════════════════════════════════════════════════════ */
(function(){
'use strict';
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}

function glosario(){
  $$('.glos button').forEach(function(b){
    b.setAttribute('aria-pressed','false');
    b.addEventListener('click',function(){var on=!b.classList.contains('on');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');});
  });
}

function pasos(){
  $$('.pasos').forEach(function(box){
    var li=$$('li',box);if(!li.length)return;
    var n=1;
    var ctl=document.createElement('div');ctl.className='pasos-ctl';
    ctl.innerHTML='<button type="button" class="btn-sm prim" data-a="sig">Siguiente paso →</button><button type="button" class="btn-sm" data-a="todo">Ver todos</button><button type="button" class="btn-sm" data-a="rei">↺ Empezar de nuevo</button>';
    box.appendChild(ctl);
    function pinta(nuevo){li.forEach(function(x,i){x.classList.toggle('oculto',i>=n);x.classList.toggle('nuevo',nuevo&&i===n-1);});
      ctl.querySelector('[data-a=sig]').disabled=n>=li.length;
      ctl.querySelector('[data-a=sig]').textContent=n>=li.length?'✓ Ejemplo completo':'Siguiente paso ('+(n+1)+' de '+li.length+') →';}
    ctl.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
      var a=b.dataset.a;if(a==='sig'&&n<li.length){n++;pinta(true);}else if(a==='todo'){n=li.length;pinta(false);}else if(a==='rei'){n=1;pinta(false);}});
    pinta(false);
  });
}

function formulas(){
  if(typeof FX==='undefined')return;
  $$('[data-fx]').forEach(function(el){
    el.innerHTML='<span class="fx-in"><span class="fx-sr">'+(el.getAttribute('aria-label')||el.dataset.fx.replace(/[⟦⟧|]/g,' '))+'</span><span aria-hidden="true">'+FX.mol(el.dataset.fx)+'</span></span>';
    el.classList.add('fxm');
  });
}

/* Clasificador: items=[{t:'texto', ok:'categoría', fb:'por qué'}], cats=['A','B'] */
function clasificador(box,items,cats,onDone){
  if(typeof box==='string')box=document.getElementById(box);if(!box)return;
  var hechos=0,bien=0;
  box.classList.add('clasif');
  box.innerHTML=items.map(function(it,i){
    return '<div class="item" data-i="'+i+'">'+it.t+'<div class="seg">'+cats.map(function(c){return '<button type="button" data-c="'+c+'">'+c+'</button>';}).join('')+'</div><small aria-live="polite"></small></div>';
  }).join('');
  box.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    var card=b.closest('.item'),it=items[+card.dataset.i];if(card.dataset.listo)return;
    var ok=b.dataset.c===it.ok;
    if(!card.dataset.intento){card.dataset.intento='1';if(ok)bien++;}
    if(ok){card.dataset.listo='1';card.classList.remove('fail');card.classList.add('ok');b.classList.add('on');
      $$('button',card).forEach(function(x){x.disabled=true;});card.querySelector('small').innerHTML='✓ '+it.fb;hechos++;
      if(hechos===items.length&&onDone)onDone(bien,items.length);}
    else{card.classList.add('fail');b.disabled=true;card.querySelector('small').innerHTML='✗ No es «'+b.dataset.c+'». '+(it.pista||'Revisa la explicación de arriba e inténtalo otra vez.');}
  });
}

function problemas(box,gens,titulo){
  if(typeof box==='string')box=document.getElementById(box);if(!box)return;
  var claves=Object.keys(gens),k=claves[0],p=null,bien=0,hechos=0;
  box.classList.add('calc');
  box.innerHTML='<div class="pasos-h">'+(titulo||'Problemas al azar')+'</div><div class="seg" role="group">'+claves.map(function(c,i){return '<button type="button" data-k="'+c+'"'+(i?'':' class="on"')+'>'+gens[c].t+'</button>';}).join('')+'</div>'+
    '<div class="calc-out pb-q" aria-live="polite"></div><div class="calc-row"><label>Tu respuesta:</label><input class="pb-r" inputmode="decimal"><span class="pb-u"></span><button type="button" class="btn-sm prim pb-ok">Revisar</button><button type="button" class="btn-sm pb-ver">Ver la solución</button><button type="button" class="btn-sm pb-otro">🔀 Otro problema</button></div><div class="calc-out pb-out" aria-live="polite">Resuelve en tu cuaderno y escribe el resultado.</div>';
  var q=box.querySelector('.pb-q'),r=box.querySelector('.pb-r'),u=box.querySelector('.pb-u'),o=box.querySelector('.pb-out');
  function nuevo(){p=gens[k].g();q.innerHTML=p.q;u.textContent=p.u||'';r.value='';o.className='calc-out pb-out';o.innerHTML='Resuelve en tu cuaderno y escribe el resultado.'+(hechos?' · Correctos: '+bien+' de '+hechos:'');}
  box.querySelector('.seg').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;k=b.dataset.k;$$('.seg button',box).forEach(function(x){x.classList.toggle('on',x===b);});nuevo();});
  box.querySelector('.pb-otro').addEventListener('click',nuevo);
  box.querySelector('.pb-ver').addEventListener('click',function(){o.className='calc-out pb-out';o.innerHTML='<b>Solución:</b> '+p.sol;});
  function revisar(){var v=parseFloat(String(r.value).replace(/\s/g,'').replace(',','.'));if(isNaN(v)){o.className='calc-out pb-out fail';o.innerHTML='Escribe un número (puedes usar coma decimal).';return;}
    var tol=p.tol!=null?p.tol:0.02,ok=Math.abs(v-p.r)<=Math.max(Math.abs(p.r)*tol,1e-9);hechos++;if(ok)bien++;
    o.className='calc-out pb-out '+(ok?'ok':'fail');o.innerHTML=(ok?'✅ <b>¡Correcto!</b> ':'🔎 <b>Todavía no.</b> Revisa las unidades y los pasos. ')+(ok?p.sol:'')+' · Correctos: '+bien+' de '+hechos;}
  box.querySelector('.pb-ok').addEventListener('click',revisar);r.addEventListener('keydown',function(e){if(e.key==='Enter')revisar();});
  nuevo();
}

function iniciar(){glosario();pasos();formulas();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
window.F4={clasificador:clasificador,problemas:problemas,formulas:formulas};
})();
