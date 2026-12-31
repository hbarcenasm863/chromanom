/* ═══ ChromaNom — simulaciones nuevas (simx.js)
   Cada página pone <div data-simx="nombre" data-titulo="…"></div> y este archivo arma el canvas,
   los controles y la animación (con botón de pantalla completa de pantalla.js):
   - destilacion    (ambiente.html)   torre de destilación fraccionada del petróleo
   - polimero       (ambiente.html)   polimerización por adición del etileno
   - sn2            (reacciones.html) ataque por la espalda e inversión del carbono
   - conformaciones (cadenas.html)    proyección de Newman y energía del giro
   - molecula3d     (carbono.html)    moléculas en 3D que se giran con el dedo
   - energia        (reacciones.html) perfil de energía: exotérmica, endotérmica y catalizador
   - diels          (reacciones.html) tres reacciones pericíclicas: Diels-Alder, electrocíclica y ozono + eteno
   - pruebas        (biomoleculas.html)     laboratorio virtual: reactivos que identifican grupos y biomoléculas
   Se pausan solas cuando no se ven y arrancan en pausa si el sistema pide «reducir movimiento».
   Son MODELOS: simplifican la realidad para mostrar la idea central. ═══ */
(function(){
'use strict';
var PI2=Math.PI*2,SIMX={};
/* piezas 3D de Blender: r3d.js va antes en la página; si faltara, se carga aquí */
var YO=document.currentScript&&document.currentScript.src;
function conR3D(f){if(window.R3D||!YO)return f();var s=document.createElement('script');s.src=YO.replace(/[^\/]*$/,'')+'r3d.js'+(YO.match(/\?.*$/)||[''])[0];s.onload=s.onerror=f;document.head.appendChild(s);}
var css='.sx{margin:14px 0;border:1.5px solid #cbd5e1;border-radius:14px;background:#fff;color:#0d2d42;padding:10px;overflow:hidden}'+
'.sx .sx-cv{display:block;margin:0 auto;border-radius:10px;touch-action:none;max-width:100%}'+
'.sx .sx-ctl{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:8px 2px 0}'+
'.sx .sx-seg{display:inline-flex;flex-wrap:wrap;gap:4px}'+
'.sx .sx-seg button,.sx .sx-btn{font:700 .84rem/1.1 inherit;font-family:inherit;border:1.5px solid #94a3b8;background:#fff;color:#0d2d42;border-radius:999px;padding:7px 12px;min-height:34px;cursor:pointer}'+
'.sx .sx-seg button.on,.sx .sx-btn.on{background:#0d2d42;color:#fff;border-color:#0d2d42}'+
'.sx .sx-rng{display:flex;align-items:center;gap:8px;font-size:.85rem;font-weight:700;color:#334155}'+
'.sx .sx-rng input{width:210px;max-width:52vw}'+
'.sx .sx-rng b{font-family:monospace;color:#0f4c75;min-width:5.5em}'+
'.sx .sx-msg{margin-top:8px;font-size:.88rem;line-height:1.6;color:#334155;background:#f1f5f9;border-radius:10px;padding:9px 12px}'+
'@media(max-width:520px){.sx .sx-rng{flex-wrap:wrap;max-width:100%}.sx .sx-rng input{width:100%;max-width:100%;flex:1 1 160px}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function el(tag,attrs,html){var x=document.createElement(tag);for(var k in attrs||{})x.setAttribute(k,attrs[k]);if(html!=null)x.innerHTML=html;return x;}
function coma(v,d){return v.toFixed(d).replace('.',',');}
function rnd(a,b){return a+Math.random()*(b-a);}
function cl(x,a,b){return x<a?a:x>b?b:x;}
function sm(a,b,x){var t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
/* Canvas nítido en cualquier pantalla; en pantalla completa se agranda a lo que quepa. */
function lienzo(box,ratio,alt){
  var cv=el('canvas',{role:'img','aria-label':alt||'Simulación'});cv.className='sx-cv';box.appendChild(cv);
  var ctx=cv.getContext('2d'),o={cv:cv,ctx:ctx,W:0,H:0};
  o.size=function(){var dpr=Math.min(window.devicePixelRatio||1,2),full=box.closest('.en-pantalla'),dentro=!box.classList.contains('sx'),
    lado=full&&window.innerHeight<500&&box.classList.contains('pz-d'),w=lado?Math.max(240,Math.min(box.clientWidth*.56,Math.round((window.innerHeight-108)/ratio))):full?Math.max(280,Math.min(box.clientWidth-(dentro?0:40),1500,Math.round((window.innerHeight-(dentro?220:150))/ratio))):Math.max(280,Math.min((dentro?box.clientWidth:box.clientWidth-22)||640,900));
    o.W=w;o.H=Math.round(w*ratio);cv.style.width=w+'px';cv.style.height=o.H+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(o.H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);};
  o.size();
  o.pos=function(e){var r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*o.W/r.width,y:(e.clientY-r.top)*o.H/r.height};};
  return o;
}
function animar(L,paso){
  var vis=true,corre=!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),ult=0,id=0;
  function cuadro(t){id=0;var dt=ult?Math.min(0.05,(t-ult)/1000):0.016;ult=t;paso(corre?dt:0);if(vis&&corre)pedir();else ult=0;}
  function pedir(){if(!id)id=requestAnimationFrame(cuadro);}
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis)pedir();}).observe(L.cv);
  window.addEventListener('resize',function(){L.size();pedir();});
  if('ResizeObserver' in window){var anc=0;new ResizeObserver(function(){var w=L.cv.parentNode.clientWidth;if(Math.abs(w-anc)>2){anc=w;L.size();pedir();}}).observe(L.cv.parentNode);}
  R3D.alCargar(pedir);pedir();
  return {get corre(){return corre;},alternar:function(){corre=!corre;if(corre)pedir();return corre;},dibujar:pedir,play:function(){corre=true;pedir();}};
}
function fila(box){var f=el('div',{class:'sx-ctl'});box.appendChild(f);return f;}
function boton(cont,txt,fn){var b=el('button',{type:'button',class:'sx-btn'},txt);b.addEventListener('click',function(){fn(b);});cont.appendChild(b);return b;}
function botonPausa(A,cont){return boton(cont,A.corre?'⏸ Pausar':'▶ Animar',function(b){b.textContent=A.alternar()?'⏸ Pausar':'▶ Animar';});}
function deslizador(cont,etq,min,max,paso,val,fn){var l=el('label',{class:'sx-rng'});l.innerHTML='<span>'+etq+'</span>';
  var r=el('input',{type:'range',min:min,max:max,step:paso,value:val});var v=el('b');l.appendChild(r);l.appendChild(v);cont.appendChild(l);
  function upd(){v.textContent=fn(+r.value);}r.addEventListener('input',upd);upd();r._upd=upd;return r;}
function pildoras(cont,ops,ini,fn){var s=el('div',{class:'sx-seg',role:'group'});ops.forEach(function(o){var b=el('button',{type:'button'},o[1]);b.dataset.k=o[0];if(o[0]===ini)b.classList.add('on');s.appendChild(b);});
  s.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;s.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b);});fn(b.dataset.k);});cont.appendChild(s);return s;}
function nota(box,html){var n=el('div',{class:'sx-msg','aria-live':'polite'},html);box.appendChild(n);return n;}
function circ(ctx,x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,PI2);ctx.fillStyle=c;ctx.fill();}
function txt(ctx,t,x,y,c,f,al){ctx.fillStyle=c||'#0d2d42';ctx.font=f||'700 12px sans-serif';ctx.textAlign=al||'left';ctx.fillText(t,x,y);}
function bola(ctx,x,y,r,c){R3D.bola(ctx,x,y,r,c);}
function shade(h,f){var n=parseInt(h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;function m(v){return Math.round(f<0?v*(1+f):v+(255-v)*f);}return 'rgb('+m(r)+','+m(g)+','+m(b)+')';}
var FUENTE='700 12px "Outfit",sans-serif';

/* ── Simulaciones por pasos (el mismo bloque en sim4.js y simx.js) ────────
   Estilo de los videos: una idea por cuadro, rótulos grandes junto a lo que nombran y lo demás atenuado.
   La escena se dibuja SIEMPRE en una hoja imaginaria de 400 de ancho que se agranda o encoge completa: así el
   celular y el computador muestran lo mismo. El estudiante avanza con «Siguiente»; nada pasa solo de cuadro.
   PASOS(caja,{alto,alt,pasos:[{t:título,f:frase,d:segundos,p:function(u,g){…}}]}) · u va de 0 a 1 y se queda en 1. */
var PASOS=window.PASOS||(window.PASOS=(function(){
  var F='"Outfit",system-ui,sans-serif',css='.pz-cv{display:block;margin:0 auto;border-radius:10px;max-width:100%;border:1px solid #e2e8f0}'+
  '.pz-t{max-width:640px;margin:8px auto 0;font-size:.95rem;line-height:1.5;color:#0d2d42;min-height:4.6em}.pz-t b.pz-n{display:block;font-size:1rem;font-weight:800;color:#0f4c75}'+
  '.pz-b{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px auto 2px;max-width:640px}.pz-b button{font:800 .92rem/1.1 inherit;font-family:inherit;min-height:44px;padding:8px 16px;border-radius:999px;border:1.5px solid #94a3b8;background:#fff;color:#0d2d42;cursor:pointer}'+
  '.pz-b .pz-s{background:#0f4c75;border-color:#0f4c75;color:#fff}.pz-b button:disabled{opacity:.4;cursor:default}'+
  '.pz-m{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:0 0 10px}.pz-m button{min-height:42px;padding:6px 16px;border-radius:999px;border:2px solid #cbd5e1;background:#fff;color:#334155;font:800 .88rem/1.1 inherit;font-family:inherit;cursor:pointer}.pz-m button.on{background:#0d2d42;border-color:#0d2d42;color:#fff}'+
  '@media(max-width:480px){.pz-b{gap:6px;flex-wrap:nowrap}.pz-b button{padding:8px 11px;font-size:.86rem;white-space:nowrap}}.en-pantalla .pz-t{font-size:1.1rem;min-height:3.2em}'+
  /* celular acostado en pantalla completa: dibujo a la izquierda y texto con botones a la derecha */
  '@media(orientation:landscape) and (max-height:500px){.en-pantalla .pz-m{margin-bottom:4px}.en-pantalla .pz-p{display:grid;grid-template-columns:auto 1fr;gap:0 14px;align-items:center}.en-pantalla .pz-p .pz-cv{grid-row:1/4}.en-pantalla .pz-p>.sim-msg{grid-column:2;grid-row:3;font-size:.85rem;line-height:1.35;margin:6px 0 0}.en-pantalla .pz-p .pz-t{margin:0;align-self:end}.en-pantalla .pz-p .pz-b{align-self:start}'+
  /* simulaciones sin pasos (clase pz-h): el dibujo ocupa todo el alto y los controles quedan al lado */
  '.con-pantalla.en-pantalla.pz-h{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;align-content:start}.en-pantalla.pz-h>.pz-cv{grid-column:1;grid-row:1/span 9;align-self:start;max-height:none!important}.en-pantalla.pz-h>:not(.pz-cv){grid-column:2;margin-top:0;margin-bottom:0}.con-pantalla.en-pantalla.pz-h>.sim-msg{font-size:.88rem;line-height:1.35}'+
  /* y lo mismo en el modo libre de las que tienen dos modos */
  '.en-pantalla .pz-d:not(.pz-p){display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px;align-content:start}.en-pantalla .pz-d:not(.pz-p)>canvas{grid-column:1;grid-row:1/span 9;align-self:start;margin:0}.en-pantalla .pz-d:not(.pz-p)>:not(canvas){grid-column:2;margin:0}.con-pantalla.en-pantalla .pz-d:not(.pz-p)>.sim-msg{font-size:.84rem;line-height:1.35;padding:6px 10px}.en-pantalla .pz-d:not(.pz-p) button{min-height:38px;padding:5px 10px;font-size:.82rem}.en-pantalla .pz-d:not(.pz-p) input[type=range]{width:90px!important;min-width:0!important}.en-pantalla .pz-d:not(.pz-p) .sim-rng{flex-wrap:wrap;min-width:0}.en-pantalla .pz-d:not(.pz-p)>.sim-ctl{gap:4px 6px}.en-pantalla .pz-d:not(.pz-p) input[type=text]{min-height:36px!important;width:150px!important}}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  function cl(x){return x<0?0:x>1?1:x;}
  function crea(t,c,h){var x=document.createElement(t);if(c)x.className=c;if(h!=null)x.innerHTML=h;return x;}
  /* pinceles sobre la hoja de 400 de ancho */
  function pincel(ctx){var g={ctx:ctx,W:400,H:300,
    /* tramo(u,a,b): avance suave de una parte del paso */
    tr:function(u,a,b){var t=cl((u-a)/(b-a));return t*t*(3-2*t);},
    mz:function(a,b,k){return a+(b-a)*k;},
    a:function(al,f){if(al<=0)return;var o=ctx.globalAlpha;ctx.globalAlpha=o*Math.min(1,al);f();ctx.globalAlpha=o;},
    /* texto con borde claro para que se lea sobre cualquier cosa; \n separa renglones */
    t:function(s,x,y,o){o=o||{};var z=o.s||16;ctx.save();ctx.font=(o.w||800)+' '+z+'px '+F;ctx.textAlign=o.al||'center';ctx.textBaseline='middle';ctx.lineJoin='round';
      String(s).split('\n').forEach(function(l,i){var yy=y+i*z*1.16;if(o.h!==0){ctx.strokeStyle=o.h||'rgba(255,255,255,.92)';ctx.lineWidth=5;ctx.strokeText(l,x,yy);}ctx.fillStyle=o.c||'#0d2d42';ctx.fillText(l,x,yy);});ctx.restore();},
    lin:function(p,c,w,d){ctx.save();ctx.strokeStyle=c;ctx.lineWidth=w||2;ctx.lineCap='round';ctx.lineJoin='round';if(d)ctx.setLineDash(d);ctx.beginPath();p.forEach(function(q,i){i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);});ctx.stroke();ctx.restore();},
    /* línea guía: del rótulo a lo que nombra, con un punto al final */
    guia:function(x1,y1,x2,y2,c){g.lin([[x1,y1],[x2,y2]],c||'#475569',1.8);g.circ(x2,y2,3,c||'#475569');},
    circ:function(x,y,r,c,b,bw){ctx.beginPath();ctx.arc(x,y,r,0,6.2832);if(c){ctx.fillStyle=c;ctx.fill();}if(b){ctx.strokeStyle=b;ctx.lineWidth=bw||2;ctx.stroke();}},
    caja:function(x,y,w,h,r,c,b,bw){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);if(c){ctx.fillStyle=c;ctx.fill();}if(b){ctx.strokeStyle=b;ctx.lineWidth=bw||2;ctx.stroke();}},
    fl:function(x1,y1,x2,y2,c,w){w=w||4;var a=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1),p=w*3;if(L<2)return;var k=Math.min(p,L);
      g.lin([[x1,y1],[x2-Math.cos(a)*k*.8,y2-Math.sin(a)*k*.8]],c,w);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-k*Math.cos(a-.5),y2-k*Math.sin(a-.5));ctx.lineTo(x2-k*Math.cos(a+.5),y2-k*Math.sin(a+.5));ctx.closePath();ctx.fill();},
    onda:function(x1,y1,x2,y2,c,w){var L=Math.hypot(x2-x1,y2-y1),a=Math.atan2(y2-y1,x2-x1),p=[];if(L<14)return;for(var s=0;s<=L-12;s+=2){var o=Math.sin(s*.45)*4;p.push([x1+Math.cos(a)*s-Math.sin(a)*o,y1+Math.sin(a)*s+Math.cos(a)*o]);}
      g.lin(p,c,w||3);g.fl(x2-Math.cos(a)*14,y2-Math.sin(a)*14,x2,y2,c,w||3);},
    bola:function(x,y,r,c){R3D.bola(ctx,x,y,r,c);},vara:function(x1,y1,x2,y2,w,c){R3D.vara(ctx,x1,y1,x2,y2,w,c);}};return g;}
  /* hoja: canvas de 400 × alto que se ajusta al ancho disponible */
  function hoja(caja,alto,alt,ancho){var cv=crea('canvas','pz-cv');cv.setAttribute('role','img');cv.setAttribute('aria-label',alt||'Simulación');caja.appendChild(cv);var ctx=cv.getContext('2d'),g=pincel(ctx),o={cv:cv,ctx:ctx,g:g,k:1};g.H=alto;
    o.size=function(){var pn=caja.closest('.en-pantalla'),cs=getComputedStyle(caja),w=caja.clientWidth?caja.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight):340;if(pn){var baja=window.innerHeight<500,lado=caja.classList.contains('pz-h');w=Math.min(baja&&(lado||caja.classList.contains('pz-p'))?w*.56:w,Math.max(250,(window.innerHeight-(baja?(lado?20:135):290))*400/alto));}else w=Math.min(w,ancho||600);w=Math.max(250,Math.floor(w));
      var d=Math.min(window.devicePixelRatio||1,2),h=Math.round(w*alto/400);cv.style.width=w+'px';cv.style.height=h+'px';cv.width=Math.round(w*d);cv.height=Math.round(h*d);o.k=cv.width/400;};
    o.limpia=function(f){ctx.setTransform(o.k,0,0,o.k,0,0);ctx.globalAlpha=1;ctx.clearRect(0,0,400,alto);ctx.fillStyle=f||'#f8fbff';ctx.fillRect(0,0,400,alto);};
    o.pos=function(e){var r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*400/r.width,y:(e.clientY-r.top)*alto/r.height};};
    return o;}
  function PASOS(caja,cfg){caja.classList.add('pz-p');var h=hoja(caja,cfg.alto||300,cfg.alt,cfg.ancho),i=0,u=0,id=0,ult=0,quieto=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    var tx=crea('div','pz-t');tx.setAttribute('aria-live','polite');caja.appendChild(tx);var bs=crea('div','pz-b');caja.appendChild(bs);
    function bot(c,s,f){var b=crea('button',c,s);b.type='button';b.addEventListener('click',f);bs.appendChild(b);return b;}
    var ba=bot('','◀ Anterior',function(){ir(i-1);}),bv=bot('','↺ Repetir',function(){ir(i);}),bn=bot('pz-s','Siguiente ▶',function(){ir(i<cfg.pasos.length-1?i+1:0);});
    function pinta(){h.limpia(cfg.fondo);cfg.pasos[i].p(u,h.g);}
    function cuadro(t){id=0;var dt=ult?Math.min(.05,(t-ult)/1000):.016;ult=t;u=Math.min(1,u+dt/(cfg.pasos[i].d||2));pinta();if(u<1)pedir();else ult=0;}
    function pedir(){if(!id)id=requestAnimationFrame(cuadro);}
    function ir(k){i=Math.max(0,Math.min(cfg.pasos.length-1,k));u=quieto?1:0;ult=0;var p=cfg.pasos[i],n=cfg.pasos.length;tx.innerHTML='<b class="pz-n">'+(i+1)+' de '+n+' · '+p.t+'</b>'+(typeof p.f==='function'?p.f():p.f);
      ba.disabled=i===0;bn.textContent=i===n-1?'↺ Al inicio':'Siguiente ▶';if(cfg.alPaso)cfg.alPaso(i);pinta();pedir();}
    function medir(){h.size();pinta();}
    h.size();window.addEventListener('resize',medir);if('ResizeObserver' in window){var an=0;new ResizeObserver(function(){var w=caja.clientWidth;if(w&&Math.abs(w-an)>2){an=w;medir();}}).observe(caja);}
    if(window.R3D)R3D.alCargar(pinta);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(pinta);ir(0);
    return {ir:ir,fin:function(){u=1;pinta();},pinta:pinta,get i(){return i;},n:cfg.pasos.length};}
  PASOS.hoja=hoja;
  /* dos modos en la misma simulación; cada uno se arma la primera vez que se ve */
  PASOS.modos=function(box,ops){var m=crea('div','pz-m');m.setAttribute('role','group');box.appendChild(m);var ds=[];
    function ver(k){ds.forEach(function(d,j){d.style.display=j===k?'':'none';m.children[j].classList.toggle('on',j===k);m.children[j].setAttribute('aria-pressed',j===k);});if(!ds[k].dataset.listo){ds[k].dataset.listo='1';ops[k][1](ds[k]);}window.dispatchEvent(new Event('resize'));}
    ops.forEach(function(o,k){var b=crea('button','',o[0]);b.type='button';b.addEventListener('click',function(){ver(k);});m.appendChild(b);var d=crea('div','pz-d');box.appendChild(d);ds.push(d);});ver(0);
    box._prueba=function(a,b){if(!ds[1].dataset.listo)ver(1);return ds[1]._prueba?ds[1]._prueba(a,b):null;};return {ver:ver};};
  return PASOS;
})());

/* ── 1. Destilación fraccionada del petróleo (ambiente.html) ──────────────
   El crudo se calienta; lo que hierve por debajo de la temperatura del horno
   sube por la torre y se condensa en la bandeja donde la temperatura baja de
   su punto de ebullición. Las moléculas más grandes (más fuerzas de London)
   hierven más alto y se quedan más abajo. Los círculos son más grandes en las
   fracciones de cadenas más largas. */
SIMX.destilacion=function(box){PASOS.modos(box,[['Sigue una molécula',destPasos],['Cambia el horno',destLibre]]);};
function destPasos(box){
  /* torre de 118 a 216; la temperatura baja de 380 °C (entrada) a 30 °C arriba, igual que en el modo libre */
  var X0=118,X1=216,Y0=26,YF=318,FR=[['Gases','menos de 40 °C','#0ea5e9',44],['Gasolina','40 a 180 °C','#eab308',126],['Queroseno','180 a 260 °C','#f97316',176],['Diésel','260 a 350 °C','#a16207',236],['Aceites y parafinas','más de 350 °C','#64748b',290]];
  function T(y){return 30+350*Math.max(0,Math.min(1,(y-Y0)/(YF-Y0)));}
  function cad(g,x,y,n,c,al){g.a(al==null?1:al,function(){var p=[],e=5.2;for(var i=0;i<n;i++)p.push([x+(i-(n-1)/2)*e,y+(i%2?3:-3)]);R3D.tubo(g.ctx,p,5.5,c);});}
  function torre(g,act){var sin=act===-1;var c=g.ctx,q=c.createLinearGradient(0,Y0,0,350);q.addColorStop(0,'#bfdbfe');q.addColorStop(.55,'#fde68a');q.addColorStop(1,'#fca5a5');g.caja(X0,Y0-14,X1-X0,358,34,q,'#475569',3);
    FR.forEach(function(f,i){var s=act==null||act===i;g.a(s?1:.32,function(){if(i)g.lin([[X0+3,f[3]],[X1-26,f[3]]],f[2],5);g.lin([[X1,f[3]-(i?0:4)],[X1+16,f[3]-(i?0:4)]],f[2],8);if(sin)return;g.t(f[0],X1+22,f[3]-8,{s:17,al:'left',c:'#0d2d42'});g.t(f[1],X1+22,f[3]+11,{s:15,al:'left',c:'#475569',w:700});});});
    g.lin([[60,YF],[X0,YF]],'#7c2d12',10);g.t('crudo',56,YF-18,{s:17,c:'#7c2d12'});g.t('380 °C',56,YF+20,{s:17,c:'#b91c1c'});g.t('más frío',58,30,{s:16,c:'#0369a1'});g.fl(58,62,58,42,'#0369a1',3);}
  function temp(g,y){g.t(Math.round(T(y))+' °C',X0-8,y,{s:19,al:'right',c:'#9a3412'});}
  var NO=9,yn=126;
  PASOS(box,{alto:392,ancho:560,alt:'Destilación del petróleo siguiendo una molécula: sube como vapor y se condensa donde la torre está más fría que su punto de ebullición',pasos:[
   {t:'El crudo caliente entra a la torre',d:3,f:'Un horno lo calienta a unos 380 °C y gran parte se vuelve vapor. La torre está caliente abajo y fría arriba.',p:function(u,g){torre(g);[[4,150,.1],[9,185,.25],[13,152,.4],[16,172,.55],[24,167,.05]].forEach(function(m,i){var k=g.tr(u,m[2],m[2]+.45),pes=i===4;cad(g,g.mz(70,m[1],Math.min(1,k*2)),pes?g.mz(YF,352,Math.max(0,k*2-1)):g.mz(YF,72+i*56,Math.max(0,k*2-1)),pes?13:m[0]*.55+2|0,pes?'#111827':['#0ea5e9','#eab308','#f97316','#a16207'][i],k>0?1:0);});
     g.a(g.tr(u,.6,.9),function(){g.t('asfalto: no se evapora, queda abajo',230,382,{s:16,c:'#111827'});});}},
   {t:'Sigue una molécula de 9 carbonos',d:3.4,f:'Es el <b>nonano</b>, una parte de la gasolina: hierve a 151 °C. Aquí la torre está más caliente, así que sigue como vapor y sube.',p:function(u,g){torre(g,-1);var y=g.mz(YF-10,172,g.tr(u,.1,.95));cad(g,167,y,NO,'#ca8a04');temp(g,y);g.t('nonano, C₉H₂₀\nhierve a 151 °C',X1+20,Math.max(140,y-10),{s:17,al:'left',c:'#854d0e'});g.guia(X1+16,y,196,y,'#854d0e');}},
   {t:'Aquí hay menos de 151 °C: pasa a líquido',d:3.2,f:'En esta bandeja la torre está a unos 140 °C, menos que su punto de ebullición. El nonano se <b>condensa</b>.',p:function(u,g){torre(g,1);var y=g.mz(172,yn-9,g.tr(u,.05,.6));cad(g,160,y,NO,'#ca8a04');temp(g,y);g.a(g.tr(u,.65,.9),function(){g.t('pasa a\nlíquido',62,yn+34,{s:18,c:'#1d4ed8'});g.circ(160,y,30,null,'#1d4ed8',3);});}},
   {t:'Sale por el tubo de la gasolina',d:3,f:'Con él salen las demás moléculas que hierven entre 40 y 180 °C: juntas forman la <b>gasolina</b>.',p:function(u,g){torre(g,1);[0,1,2].forEach(function(i){var k=g.tr(u,.1+i*.18,.6+i*.18);cad(g,g.mz(150-i*4,352,k),g.mz(yn-9,yn-17+i*15,k),[9,7,8][i],'#ca8a04',.35+.65*k);});}},
   {t:'Cadena larga abajo, cadena corta arriba',d:3,f:'Las cadenas largas se atraen más (fuerzas de London): hierven más alto y se condensan más abajo. Las cortas llegan arriba.',p:function(u,g){torre(g);[4,8,12,15,24].forEach(function(n,i){g.a(g.tr(u,.08+i*.15,.25+i*.15),function(){if(n>20){/* C₂₄: hierve a 391 °C; va doblada para que quepa */var p=[],y=FR[i][3]-11,e=5.2,j;for(j=0;j<12;j++)p.push([135+j*e,y-13+(j%2?3:-3)]);for(j=11;j>=0;j--)p.push([135+j*e,y+(j%2?3:-3)]);R3D.tubo(g.ctx,p,5.5,'#475569');}else cad(g,164,FR[i][3]-(i?11:0),n,['#0284c7','#ca8a04','#ea580c','#854d0e','#475569'][i]);});});}}
  ]});
}
function destLibre(box){
  var L=lienzo(box,0.82,'Torre de destilación fraccionada del petróleo con partículas que suben y se condensan en cada bandeja'),ctx=L.ctx;
  var F=[{n:'Gases',h:'menos de 40 °C',r:'C₁–C₄',bp:30,y:.12,c:'#0ea5e9',u:'gas de cocina (GLP)',w:3},
         {n:'Gasolina',h:'40–180 °C',r:'C₅–C₁₀',bp:110,y:.29,c:'#eab308',u:'combustible de carros y motos',w:5},
         {n:'Queroseno',h:'180–260 °C',r:'C₁₀–C₁₆',bp:220,y:.45,c:'#f97316',u:'combustible de aviones',w:3},
         {n:'Diésel',h:'260–350 °C',r:'C₁₄–C₂₀',bp:305,y:.61,c:'#a16207',u:'buses y camiones',w:3},
         {n:'Aceites y parafinas',h:'más de 350 °C',r:'C₂₀–C₄₀',bp:400,y:.75,c:'#64748b',u:'lubricantes y velas',w:2}];
  var Th=380,P=[],cont=[0,0,0,0,0],asf=0,acu=0,tot=0;
  var c1=fila(box);
  deslizador(c1,'Temperatura del horno',250,450,10,Th,function(v){Th=v;return v+' °C';});
  boton(c1,'↺ Vaciar tanques',function(){cont=[0,0,0,0,0];asf=0;P=[];});
  var msg=nota(box,'');
  function geo(){var W=L.W,H=L.H;return {x0:W*.30,x1:W*.52,y0:H*.05,y1:H*.90,feed:H*.82};}
  function temp(y,g){return 30+(Th-30)*cl((y-g.y0)/(g.feed-g.y0),0,1);}
  function nuevo(){var g=geo(),k=Math.random()*14|0,t=k<2?0:k<5?1:k<8?2:k<11?3:k<13?4:5;
    return {k:t,x:g.x0-L.W*.05,y:g.feed,e:'entra',vx:0};}
  function paso(dt){
    var g=geo(),W=L.W,H=L.H;
    acu+=dt;while(acu>0.09){acu-=0.09;if(P.length<110)P.push(nuevo());}
    P.forEach(function(p){
      var f=p.k<5?F[p.k]:null;
      if(p.e==='entra'){p.x+=W*.22*dt;if(p.x>=g.x0+W*.04){p.x=g.x0+W*.04+rnd(0,W*.1);p.e=(!f||Th<f.bp+10)?'residuo':'sube';}}
      else if(p.e==='sube'){p.y-=H*.17*dt;p.x+=rnd(-1,1)*30*dt;p.x=cl(p.x,g.x0+8,g.x1-8);var ty=f.k===0?g.y0+4:f.y*H;if(p.k===0){if(p.y<=g.y0+6){p.e='sale';p.vx=0;}}else if(p.y<=ty){p.y=ty;p.e='lado';}}
      else if(p.e==='lado'){p.x+=W*.22*dt;if(p.x>g.x1+W*.1){p.e='tanque';}}
      else if(p.e==='sale'){p.y-=H*.12*dt;if(p.y<H*.01){p.e='fin';cont[0]++;}}
      else if(p.e==='residuo'){p.y+=H*.1*dt;p.x+=rnd(-1,1)*20*dt;if(p.y>g.y1-8){p.e='fin';asf++;}}
      if(p.e==='tanque'){p.e='fin';cont[p.k]++;}
    });
    P=P.filter(function(p){return p.e!=='fin';});
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#f8fbff';ctx.fillRect(0,0,W,H);
    /* torre con degradado de temperatura */
    var gr=ctx.createLinearGradient(0,g.y0,0,g.y1);gr.addColorStop(0,'#bfdbfe');gr.addColorStop(.55,'#fde68a');gr.addColorStop(1,'#fca5a5');
    var tl=g.x1-g.x0,ta=(g.y1-g.y0)/.9;ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(g.x0+tl/2,g.y0+2,tl/2,H*.028,0,Math.PI,PI2);ctx.lineTo(g.x1,g.y1);ctx.ellipse(g.x0+tl/2,g.y1,tl/2,H*.03,0,0,Math.PI);ctx.closePath();ctx.fill();
    if(!R3D.img(ctx,'torre',g.x0-tl*.045,g.y0-ta*.05,tl*1.09,ta)){ctx.strokeStyle='#0d2d42';ctx.lineWidth=2.5;ctx.strokeRect(g.x0,g.y0,tl,g.y1-g.y0);}
    /* horno */
    R3D.vara(ctx,W*.17,g.feed,g.x0,g.feed,H*.022,'#92400e');if(W>=480)txt(ctx,'crudo →',W*.23,g.feed-H*.022,'#7c2d12',FUENTE,'center');
    if(!R3D.img(ctx,'horno',W*.03,g.feed-H*.155,W*.155,W*.155*252/189)){ctx.fillStyle='#7f1d1d';ctx.fillRect(W*.04,g.feed-H*.07,W*.14,H*.14);}
    txt(ctx,(W<480?'':'Horno: ')+Th+' °C',W*.108,g.feed-H*.155+W*.155*252/189+H*.03,'#7f1d1d',FUENTE,'center');
    /* bandejas y salidas */
    F.forEach(function(f,i){var y=i===0?g.y0+4:f.y*H;
      if(i>0&&!R3D.img(ctx,'placa',g.x0+2,y-H*.008,g.x1-g.x0-4,H*.02,{c:f.c})){ctx.strokeStyle=f.c;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(g.x0,y);ctx.lineTo(g.x1,y);ctx.stroke();}
      R3D.tubo(ctx,[[g.x1-2,y],[g.x1+W*.035,y],[g.x1+W*.035,y+H*.075],[g.x1+W*.07,y+H*.075]],H*.016,f.c);
      var tx=g.x1+W*.065,ty=y+H*.035,tw=W*.34,th=H*.082,ll=Math.min(1,cont[i]/40);
      ctx.save();ctx.beginPath();if(ctx.roundRect)ctx.roundRect(tx+2,ty+2,tw-4,th-4,th*.45);else ctx.rect(tx,ty,tw,th);ctx.clip();ctx.fillStyle='#fff';ctx.fillRect(tx,ty,tw,th);ctx.fillStyle=f.c;ctx.fillRect(tx,ty+th*(1-ll),tw,th*ll);ctx.restore();
      if(!R3D.img(ctx,'tanque',tx,ty,tw,th)){ctx.strokeStyle='#64748b';ctx.lineWidth=1.5;ctx.strokeRect(tx,ty,tw,th);}
      txt(ctx,f.n,tx+4,ty-5,'#0d2d42','800 '+Math.max(13,Math.round(W/52))+'px "Outfit",sans-serif');
      ctx.lineWidth=4;ctx.strokeStyle='rgba(255,255,255,.95)';ctx.font='700 '+Math.max(12,Math.round(W/60))+'px "Outfit",sans-serif';ctx.textAlign='center';ctx.strokeText(f.h,tx+tw/2,ty+th*.64);ctx.lineWidth=1;txt(ctx,f.h,tx+tw/2,ty+th*.64,'#334155',ctx.font,'center');
      var junto=i===4&&W<480;/* ahí el horno taparía el número */if(!junto)txt(ctx,Math.round(temp(y,g))+' °C',g.x0-6,y+4,'#475569','800 '+Math.max(12,Math.round(W/60))+'px "Outfit",sans-serif','right');});
    /* partículas */
    P.forEach(function(p){var f=p.k<5?F[p.k]:null;bola(ctx,p.x,p.y,(f?3+p.k*1.1:8)*Math.max(1,W/760),f?f.c:'#1f2937');});
    var ha=H*.045*Math.min(1,.25+asf/60);ctx.fillStyle='#111827';ctx.beginPath();ctx.ellipse(g.x0+(g.x1-g.x0)/2,g.y1,(g.x1-g.x0)/2-3,H*.024,0,0,Math.PI);ctx.lineTo(g.x0+3,g.y1-ha);ctx.ellipse(g.x0+(g.x1-g.x0)/2,g.y1-ha,(g.x1-g.x0)/2-3,H*.012,0,Math.PI,PI2);ctx.fill();txt(ctx,'Residuo (asfalto): '+asf,g.x0,g.y1+H*.075,'#111827',FUENTE);
    if(W>=480)txt(ctx,'más frío ↑',g.x0-6,g.y0+H*.055,'#0369a1',FUENTE,'right');if(W>=480)txt(ctx,'más caliente ↓',g.x0-6,g.y1-H*.01,'#b91c1c',FUENTE,'right');
    var vap=F.filter(function(f){return Th>=f.bp+10;}).length;
    msg.innerHTML=Th<410?'Con el horno a <b>'+Th+' °C</b> las fracciones más pesadas no alcanzan a evaporarse y se van con el residuo. Sube la temperatura y mira cuántas más salen.':
      '<b>Cada fracción se condensa donde la torre está más fría que su punto de ebullición.</b> Los círculos más grandes son moléculas más largas: tienen más fuerzas de London, hierven más alto y se quedan abajo; las pequeñas suben hasta arriba.';
  }
  var A=animar(L,paso);botonPausa(A,c1);
};

/* ── 2. SN2: el ataque por la espalda y la inversión del carbono ─────────
   Reacción modelo: HO⁻ + CH₃Br → CH₃OH + Br⁻. Se ve de lado: el HO⁻ entra
   por el lado opuesto al Br, los tres H se abren como un paraguas hasta
   quedar en un plano (estado de transición) y se invierten. Abajo, el
   diagrama de energía con la posición actual. */
SIMX.sn2=function(box){
  var L=lienzo(box,0.78,'Reacción SN2: el ion hidróxido ataca el carbono por el lado opuesto al bromo y la molécula se invierte'),ctx=L.ctx;
  var xi=0,auto=true,espera=0;
  var c1=fila(box);
  var rg=deslizador(c1,'Avance de la reacción',0,100,1,0,function(v){xi=v/100;auto=false;return Math.round(v)+' %';});
  rg.addEventListener('input',function(){auto=false;A.dibujar();});
  var bPl=boton(c1,'▶ Animar',function(b){auto=!auto;if(auto&&xi>=1)xi=0;b.textContent=auto?'⏸ Pausar':'▶ Animar';A.play();});
  var msg=nota(box,'');
  function E(x){return 62*Math.exp(-Math.pow((x-.5)/.17,2))-30*sm(.35,.95,x)+8*(1-sm(0,.25,x))*0;}
  function paso(dt){
    if(auto){if(xi<1){xi=Math.min(1,xi+dt*.22);espera=0;}else{espera+=dt;if(espera>1.6){xi=0;}}rg.value=Math.round(xi*100);rg._upd();bPl.textContent='⏸ Pausar';}
    var W=L.W,H=L.H,s=W/15.5,cx=W*.5,cy=H*.31;
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#f8fbff';ctx.fillRect(0,0,W,H);
    var phi=(109.5-39*xi)*Math.PI/180,hx=1.1*Math.cos(phi),hr=1.1*Math.sin(phi);
    var dL=1.5+0.5*sm(0,.5,xi)+1.7*sm(.5,1,xi),dN=4.2-2.0*sm(0,.5,xi)-0.5*sm(.5,1,xi);
    var C={x:cx,y:cy},Nu={x:cx-dN*s,y:cy},LG={x:cx+dL*s,y:cy};
    var Hs=[{x:hx,y:hr,z:0},{x:hx+.38,y:-hr*.5,z:1},{x:hx-.38,y:-hr*.5,z:-1}];
    function enlace(a,b,solido,gr){if(solido){R3D.vara(ctx,a.x,a.y,b.x,b.y,Math.max(6,s*.24),'#94a3b8');return;}ctx.strokeStyle='#334155';ctx.lineWidth=gr||3;ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([]);}
    var wN=sm(.3,.7,xi),wL=1-sm(.3,.7,xi);
    /* enlaces C–Nu y C–LG */
    ctx.globalAlpha=.25+.75*wN;enlace(Nu,C,xi>.75,2+2*wN);ctx.globalAlpha=.25+.75*wL;enlace(C,LG,xi<.25,2+2*wL);ctx.globalAlpha=1;
    Hs.forEach(function(h){var p={x:cx+h.x*s,y:cy-h.y*s};
      if(h.z>=0){R3D.vara(ctx,C.x,C.y,p.x,p.y,s*(h.z>0?.26:.2),'#94a3b8');return;}
      ctx.setLineDash([4,4]);ctx.strokeStyle='#334155';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(C.x,C.y);ctx.lineTo(p.x,p.y);ctx.stroke();ctx.setLineDash([]);});
    bola(ctx,C.x,C.y,s*.58,'#475569');txt(ctx,'C',C.x,C.y+4,'#fff','800 '+Math.round(s*.5)+'px sans-serif','center');
    Hs.forEach(function(h){var p={x:cx+h.x*s,y:cy-h.y*s};bola(ctx,p.x,p.y,s*.34,'#e2e8f0');txt(ctx,'H',p.x,p.y+3.5,'#0d2d42','700 '+Math.round(s*.34)+'px sans-serif','center');});
    bola(ctx,Nu.x,Nu.y,s*.55,'#ef4444');txt(ctx,'O',Nu.x,Nu.y+4,'#fff','800 '+Math.round(s*.48)+'px sans-serif','center');
    bola(ctx,Nu.x-s*.55,Nu.y-s*.42,s*.3,'#e2e8f0');
    bola(ctx,LG.x,LG.y,s*.9,'#9a3412');txt(ctx,'Br',LG.x,LG.y+5,'#fff','800 '+Math.round(s*.6)+'px sans-serif','center');
    var lc=function(t,p,c){txt(ctx,t,p.x,p.y,c||'#b91c1c','800 '+Math.round(s*.75)+'px sans-serif','center');};
    lc(xi<.3?'−':xi<.7?'δ−':'',{x:Nu.x,y:Nu.y-s*.95});lc(xi<.3?'δ−':xi<.7?'δ−':'−',{x:LG.x,y:LG.y-s*1.3});
    /* flecha de ataque */
    if(xi<.5){ctx.strokeStyle='#16a34a';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(Nu.x+s*.7,Nu.y+s*1.05);ctx.quadraticCurveTo((Nu.x+C.x)/2,Nu.y+s*1.9,C.x-s*.6,C.y+s*.85);ctx.stroke();txt(ctx,'ataque por la espalda',(Nu.x+C.x)/2,Nu.y+s*2.4,'#15803d',FUENTE,'center');}
    /* diagrama de energía */
    var gx=W*.12,gw=W*.76,gy=H*.93,gh=H*.34;
    ctx.strokeStyle='#94a3b8';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(gx,gy-gh-4);ctx.lineTo(gx,gy);ctx.lineTo(gx+gw,gy);ctx.stroke();
    txt(ctx,'Energía',gx+4,gy-gh-8,'#475569','700 11px sans-serif');txt(ctx,'avance de la reacción →',gx+gw,gy+14,'#475569','700 11px sans-serif','right');
    ctx.strokeStyle='#2563eb';ctx.lineWidth=2.5;ctx.beginPath();for(var i=0;i<=100;i++){var x=i/100,y=gy-(E(x)+34)/100*gh*1.0;i?ctx.lineTo(gx+gw*x,y):ctx.moveTo(gx+gw*x,y);}ctx.stroke();
    bola(ctx,gx+gw*xi,gy-(E(xi)+34)/100*gh,7.5,'#dc2626');
    txt(ctx,'reactivos',gx+gw*.04,gy-gh*.3,'#475569','700 10px sans-serif');txt(ctx,'productos',gx+gw*.96,gy-gh*.05,'#475569','700 10px sans-serif','right');
    txt(ctx,'estado de transición',gx+gw*.5,gy-gh*1.0-6,'#475569','700 10px sans-serif','center');
    msg.innerHTML=xi<.2?'<b>Reactivos.</b> El HO⁻ se acerca al carbono por el lado <b>opuesto</b> al bromo: ahí el Br no le estorba y no lo repele.':
      xi<.45?'El HO⁻ empieza a formar un enlace con el carbono mientras el enlace C−Br se debilita. Los tres H se van aplanando.':
      xi<.58?'<b>Estado de transición.</b> El carbono queda rodeado de cinco grupos: los tres H, en un plano y con su enlace completo; el O y el Br, a lado y lado, con enlaces a medias. Es el punto más alto de energía; solo dura un instante, y todo ocurre en <b>un solo paso</b>.':
      xi<.95?'El Br se aleja con el par de electrones del enlace y los H siguen abriéndose hacia el otro lado.':
      '<b>Productos.</b> La molécula quedó <b>invertida</b>, como un paraguas que el viento voltea. Por eso, si el carbono era quiral, la SN2 da un producto con la configuración invertida (inversión de Walden).';
  }
  var A=animar(L,paso);
};

/* ── 3. Polimerización por adición del etileno (ambiente.html) ───────────
   El extremo activo de la cadena abre el doble enlace de un monómero y se une a él:
   la cadena crece de a una unidad. */
SIMX.polimero=function(box){PASOS.modos(box,[['La primera unión, despacio',poliPasos],['Mira crecer la cadena',poliLibre]]);};
function poliPasos(box){
  var CC='#475569',HH='#cbd5e1',NV='#15803d',Y=140;
  function hs(g,x,y,al){g.a(al==null?1:al,function(){g.vara(x,y,x-9,y-38,5,'#94a3b8');g.vara(x,y,x+9,y+38,5,'#94a3b8');g.bola(x-9,y-40,10,HH);g.bola(x+9,y+40,10,HH);g.t('H',x-9,y-40,{s:13,h:0,c:'#334155'});g.t('H',x+9,y+40,{s:13,h:0,c:'#334155'});});}
  function C(g,x,y){g.circ(x,y,18,CC,'#334155',1.5);g.t('C',x,y+1,{s:17,c:'#fff',h:CC});}
  function activo(g,x,y,al){g.a((al==null?1:al)*.75,function(){g.circ(x,y,30,'rgba(250,204,21,.7)','#ca8a04',2.5);});}
  /* cadena (dos carbonos) a la izquierda; et: posición del etileno; ab: 0 doble, 1 abierto y unido */
  function esc(g,et,ab){var a=40,b=108,c=et,d=et+68;
    activo(g,b,Y,1-ab);activo(g,d,Y,ab);
    g.vara(-10,Y,a,Y,8,'#94a3b8');g.vara(a,Y,b,Y,8,'#94a3b8');
    g.vara(c,Y-5*(1-ab),d,Y-5*(1-ab),7,'#64748b');
    /* el segundo enlace gira desde C=C hasta quedar entre la cadena y el etileno */
    var x1=g.mz(c,b,ab),x2=g.mz(d,c,ab),yy=Y+g.mz(5,0,ab)+Math.sin(ab*3.1416)*26;g.vara(x1,yy,x2,yy,8,NV);
    [a,b,c,d].forEach(function(x){hs(g,x,Y);});[a,b,c,d].forEach(function(x){C(g,x,Y);});}
  PASOS(box,{alto:290,alt:'Cómo se une un etileno a la cadena de polietileno: el doble enlace se abre y uno de sus enlaces une las dos piezas',pasos:[
   {t:'El etileno tiene un doble enlace',d:2,f:'El <b>etileno</b> (eteno) es la pieza que se repite, el <b>monómero</b>. Mira el enlace verde: es el que va a cambiar.',p:function(u,g){var c=160,d=240;g.vara(c,Y-6,d,Y-6,9,'#64748b');g.vara(c,Y+6,d,Y+6,9,NV);hs(g,c,Y);hs(g,d,Y);C(g,c,Y);C(g,d,Y);
     g.t('etileno: CH₂=CH₂',200,30,{s:20});g.a(g.tr(u,.3,.7),function(){g.t('este enlace va a cambiar',200,250,{s:19,c:NV});g.guia(200,238,200,154,NV);});}},
   {t:'Llega al extremo activo',d:2.8,f:'La cadena solo crece por una punta, el <b>extremo activo</b> (en amarillo). El etileno se acerca a ella.',p:function(u,g){esc(g,g.mz(300,206,g.tr(u,.1,.9)),0);g.t('cadena que crece',84,30,{s:18});g.t('etileno',g.mz(330,246,g.tr(u,.1,.9)),62,{s:18});g.t('extremo activo',108,250,{s:18,c:'#854d0e'});g.guia(108,239,108,172,'#854d0e');}},
   {t:'El doble enlace se abre',d:4.6,f:'Uno de los dos enlaces del C=C se abre y sirve para unir el etileno a la cadena. No sobra ni sale nada.',p:function(u,g){var k=g.tr(u,.15,.8);esc(g,g.mz(206,176,k),k);g.a(1-k*3,function(){g.t('antes: C=C',246,250,{s:20,c:NV});});
     g.a(g.tr(u,.8,.95),function(){g.t('nuevo enlace C−C',142,30,{s:20,c:NV});g.guia(142,41,142,134,NV);});}},
   {t:'Ahora todos son enlaces sencillos',d:2.2,f:'El extremo activo pasa a la nueva punta. Allí llega otro etileno y todo se repite.',p:function(u,g){esc(g,176,1);g.t('antes: C=C',90,30,{s:20,c:'#64748b'});g.fl(150,30,196,30,'#64748b',4);g.t('después: C−C',280,30,{s:20,c:NV});g.t('nuevo extremo activo',244,250,{s:18,c:'#854d0e'});g.guia(244,239,244,172,'#854d0e');}},
   {t:'Miles de veces: polietileno',d:4,f:'Se forma una cadena larguísima, el <b>polietileno</b> de las bolsas. Como solo se suman piezas, es una <b>polimerización por adición</b>.',p:function(u,g){var n=2+Math.floor(g.tr(u,0,.92)*14)*2,e=11.6,p=[],i;for(i=0;i<n;i++)p.push([22+i*e,Y+(i%2?9:-9)]);activo(g,p[n-1][0],p[n-1][1],.9);R3D.tubo(g.ctx,p,8,'#94a3b8');p.forEach(function(q,k){g.bola(q[0],q[1],6.5,k%4<2?CC:'#94a3b8');});
     g.t('unidades de etileno: '+n/2,200,60,{s:20});g.t('una cadena real tiene miles',200,226,{s:18,c:'#475569'});}}
  ]});
}
function poliLibre(box){
  var L=lienzo(box,0.6,'Cadena de polietileno que crece cuando monómeros de etileno se unen al extremo activo'),ctx=L.ctx;
  var N=26,M=[],chain=[],activo=true,acu=0,ult=0;
  var c1=fila(box);
  deslizador(c1,'Etileno disponible',8,50,1,N,function(v){N=v;return v+' moléculas';});
  boton(c1,'⛔ Terminar la cadena',function(){activo=false;});
  boton(c1,'↺ Nueva cadena',function(){chain=[];activo=true;ini();});
  var msg=nota(box,'');
  function paso0(){return Math.max(13,L.W/46);}
  function pto(n){var st=paso0(),per=Math.max(6,Math.floor((L.W-70)/st)),row=Math.floor(n/per),c=n%per,x=row%2?L.W-35-c*st:35+c*st;return {x:x,y:L.H*.18+row*L.H*.22+(n%2?-st*.28:st*.28)};}
  function ini(){chain=[pto(0),pto(1)];}
  ini();
  function mono(){var m={x:rnd(20,L.W-20),y:rnd(20,L.H-24),a:rnd(0,PI2),vx:rnd(-30,30),vy:rnd(-30,30)};return m;}
  function paso(dt){
    chain=chain.map(function(_,q){return pto(q);});var W=L.W,H=L.H,fin=chain[chain.length-1];
    while(M.length<N)M.push(mono());M.length=N;
    M.forEach(function(m,i){m.x+=m.vx*dt;m.y+=m.vy*dt;m.a+=rnd(-1,1)*dt*3;m.vx+=rnd(-1,1)*60*dt;m.vy+=rnd(-1,1)*60*dt;
      var v=Math.hypot(m.vx,m.vy);if(v>90){m.vx*=90/v;m.vy*=90/v;}
      if(m.x<10||m.x>W-10)m.vx*=-1;if(m.y<10||m.y>H-10)m.vy*=-1;m.x=cl(m.x,6,W-6);m.y=cl(m.y,6,H-6);
      if(activo&&chain.length<260){var dx=fin.x-m.x,dy=fin.y-m.y,d=Math.hypot(dx,dy);
        if(d<paso0()*16){m.vx+=dx/d*260*dt;m.vy+=dy/d*260*dt;}
        if(d<paso0()*.9){var k=chain.length;chain.push(pto(k),pto(k+1));M.splice(i,1);}}});
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#f8fbff';ctx.fillRect(0,0,W,H);
    var r=paso0()*.36;
    M.forEach(function(m){ctx.save();ctx.translate(m.x,m.y);ctx.rotate(m.a);var h=paso0()*.62;[-1,1].forEach(function(q){R3D.vara(ctx,-h*.6,q*r*.42,h*.6,q*r*.42,r*.42,'#94a3b8');});bola(ctx,-h*.6,0,r*.9,'#14b8a6');bola(ctx,h*.6,0,r*.9,'#14b8a6');ctx.restore();});
    R3D.tubo(ctx,chain.map(function(p){return [p.x,p.y];}),r*.75,'#94a3b8');chain.forEach(function(p){bola(ctx,p.x,p.y,r,'#475569');});
    if(activo){var f=chain[chain.length-1],pu=1+.25*Math.sin(Date.now()/160);ctx.beginPath();ctx.arc(f.x,f.y,r*2.1*pu,0,PI2);ctx.fillStyle='rgba(250,204,21,.45)';ctx.fill();bola(ctx,f.x,f.y,r*1.2,'#eab308');var ea='extremo activo';ctx.font='800 12px sans-serif';var ew=ctx.measureText(ea).width+14,ex=cl(f.x-ew/2,6,W-ew-6),ey=f.y+r*3.2;ctx.fillStyle='rgba(255,255,255,.93)';ctx.strokeStyle='#eab308';ctx.lineWidth=1.5;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(ex,ey,ew,20,10);else ctx.rect(ex,ey,ew,20);ctx.fill();ctx.stroke();txt(ctx,ea,ex+7,ey+14,'#854d0e','800 12px sans-serif');}
    var n=chain.length/2;txt(ctx,'Unidades en la cadena: '+n,10,H-8,'#0d2d42',FUENTE);txt(ctx,'Masa molar ≈ '+Math.round(n*28).toLocaleString('es-CO')+' g/mol',W-10,H-8,'#0d2d42',FUENTE,'right');
    txt(ctx,'verde: etileno (C=C) · gris: cadena (C−C)',10,17,'#0f766e','800 13px "Outfit",sans-serif');
    msg.innerHTML=activo?'Cada monómero que toca el <b>extremo activo</b> abre su doble enlace C=C y queda unido a la cadena con un enlace C−C; el extremo activo pasa a la nueva punta. No se pierde nada: es una <b>polimerización por adición</b>. Con más etileno, la cadena crece más rápido.':
      '<b>Cadena terminada.</b> El polietileno solo tiene enlaces C−C y C−H: apolares y muy estables. Por eso los plásticos casi no reaccionan ni se degradan; una cadena real tiene miles de unidades, no unas pocas.';
  }
  var A=animar(L,paso);
};

/* ── 4. Conformaciones: proyección de Newman y energía (cadenas.html) ───── */
SIMX.conformaciones=function(box){
  box.classList.add('pz-h');var L=PASOS.hoja(box,430,'Molécula vista de costado, la misma vista de frente (proyección de Newman) y la curva de energía del giro',560),g=L.g,ctx=L.ctx;
  var mol='etano',th=60,auto=false,meta=null,CM='#b45309',dicho='';
  var msg=nota(box,'');
  var c1=fila(box);
  pildoras(c1,[['etano','Etano'],['butano','Butano (giro C2−C3)']],mol,function(k){mol=k;meta=null;auto=false;bA.textContent='▶ Girar solo';th=k==='etano'?60:180;rg.value=th;rg._upd();ops();A.dibujar();});
  var c3=fila(box);
  function ops(){c3.innerHTML='';(mol==='etano'?[['Alternada',60],['Eclipsada',120]]:[['Anti (180°)',180],['Eclipsada (120°)',120],['Gauche (60°)',60],['Eclipsada CH₃−CH₃ (0°)',0]]).forEach(function(o){boton(c3,o[0],function(){auto=false;bA.textContent='▶ Girar solo';meta=o[1];A.play();});});}
  var c2=fila(box);
  var rg=deslizador(c2,'Giro del carbono de atrás',0,360,1,th,function(v){th=v;return Math.round(v)+'°';});
  rg.addEventListener('input',function(){auto=false;meta=null;bA.textContent='▶ Girar solo';A.dibujar();});
  var bA=boton(c2,'▶ Girar solo',function(b){auto=!auto;meta=null;b.textContent=auto?'⏸ Detener':'▶ Girar solo';A.play();});
  function En(t){t=t*Math.PI/180;return mol==='etano'?6*(1+Math.cos(3*t)):9.767+2.267*Math.cos(t)-0.267*Math.cos(2*t)+7.233*Math.cos(3*t);}
  function nombre(t){if(mol==='etano')return Math.abs(((t%120)+120)%120-60)<4?'alternada (la más estable)':(((t%120)+120)%120<4||((t%120)+120)%120>116)?'eclipsada (la menos estable)':'intermedia';
    var u=((t%360)+360)%360;if(Math.abs(u-180)<6)return 'anti (la más estable)';if(Math.abs(u-60)<6||Math.abs(u-300)<6)return 'gauche';if(u<6||u>354)return 'eclipsada, CH₃ con CH₃ (la menos estable)';if(Math.abs(u-120)<6||Math.abs(u-240)<6)return 'eclipsada, CH₃ con H';return 'intermedia';}
  function grupo(x,y,me,del){if(me)g.circ(x,y,17,CM,'#7c2d12',1.5);else g.bola(x,y,12.5,del?'#fca5a5':'#cbd5e1');g.t(me?'CH₃':'H',x,y+1,{s:14,h:0,c:me?'#fff':(del?'#450a0a':'#1e293b')});}
  function paso(dt){
    if(auto&&dt>0){th=(th+dt*25)%360;rg.value=Math.round(th);v0();}
    else if(meta!=null){var df=meta-th;if(dt===0||Math.abs(df)<1){th=meta;meta=null;}else th+=(df>0?1:-1)*Math.min(Math.abs(df),dt*70);rg.value=Math.round(th);v0();}
    function v0(){rg.nextSibling.textContent=Math.round(th)+'°';}
    L.limpia('#fff');g.caja(0,0,400,216,0,'#f8fbff');
    var t=th*Math.PI/180,B=-Math.PI/2,i,mb=mol==='butano';
    /* ── de costado: el eje C−C es horizontal; el ojo mira desde la izquierda ── */
    var a=98,b=162,cy=112,LR=46,su=[];
    for(i=0;i<3;i++){su.push({c:0,an:B+i*PI2/3,me:mb&&!i});su.push({c:1,an:B+t+i*PI2/3,me:mb&&!i});}
    su.forEach(function(s){s.z=Math.cos(s.an);s.x=(s.c?b:a)+(s.c?15:-15)+s.z*9;s.y=cy+Math.sin(s.an)*LR+s.z*12;});
    su.sort(function(p,q){return p.z-q.z;});
    function una(s){var x=s.c?b:a;g.vara(x,cy,s.x,s.y,7,s.c?'#64748b':'#dc2626');grupo(s.x,s.y,s.me,!s.c);}
    su.filter(function(s){return s.z<-.05;}).forEach(una);g.vara(a,cy,b,cy,9,'#94a3b8');g.bola(b,cy,14,'#64748b');g.bola(a,cy,14,'#dc2626');su.filter(function(s){return s.z>=-.05;}).forEach(una);
    g.t('De costado',118,16,{s:17});
    /* ojo y flecha */
    ctx.save();ctx.translate(20,cy);ctx.beginPath();ctx.moveTo(-14,0);ctx.quadraticCurveTo(0,-15,14,0);ctx.quadraticCurveTo(0,15,-14,0);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#0f4c75';ctx.lineWidth=2.5;ctx.stroke();ctx.restore();g.circ(22,cy,6,'#0f4c75');g.fl(38,cy,64,cy,'#0f4c75',4);g.t('miras\ndesde aquí',36,cy+30,{s:14,c:'#0f4c75'});
    /* ── de frente: Newman ── */
    var cx=300,R=38;g.t('De frente (Newman)',cx,16,{s:17});cy=113;
    for(i=0;i<3;i++){var w=B+t+i*PI2/3,C=Math.cos(w),S=Math.sin(w);g.vara(cx+C*R*.9,cy+S*R*.9,cx+C*R*1.55,cy+S*R*1.55,8,'#64748b');grupo(cx+C*R*1.75,cy+S*R*1.75,mb&&!i,0);}
    g.circ(cx,cy,R,'#fff','#64748b',4);
    for(i=0;i<3;i++){var q=B+i*PI2/3;g.vara(cx,cy,cx+Math.cos(q)*R*.75,cy+Math.sin(q)*R*.75,8,'#dc2626');grupo(cx+Math.cos(q)*R*.88,cy+Math.sin(q)*R*.88,mb&&!i,1);}
    g.bola(cx,cy,7,'#dc2626');
    g.t('rojo: carbono de adelante',92,207,{s:14,c:'#b91c1c'});g.t('gris: carbono de atrás',300,207,{s:14,c:'#475569'});
    /* ── curva ── */
    var gx=30,gw=350,gy=386,gh=118,Em=mb?19.5:12.4,X=function(v){return gx+gw*v/360;},Y=function(v){return gy-En(v)/Em*gh;},p=[];
    g.t('Energía',gx-24,238,{s:15,al:'left',c:'#334155'});g.lin([[gx,250],[gx,gy],[gx+gw,gy]],'#94a3b8',2);
    [0,60,120,180,240,300,360].forEach(function(v){g.t(v+'°',X(v),gy+14,{s:14,c:'#475569',w:700});});g.t('ángulo de giro del carbono de atrás',gx+gw/2,gy+33,{s:15,c:'#334155'});
    for(i=0;i<=360;i+=3)p.push([X(i),Y(i)]);g.lin(p,'#2563eb',3.5);
    if(mb){g.t('anti',X(180),Y(180)-17,{s:16,c:'#166534'});g.t('gauche',X(60),Y(60)-17,{s:16,c:'#166534'});g.t('gauche',X(300),Y(300)-17,{s:16,c:'#166534'});g.t('eclipsada',X(120),Y(120)-15,{s:16,c:'#b91c1c'});g.t('eclipsada',X(240),Y(240)-15,{s:16,c:'#b91c1c'});}
    else{[60,180,300].forEach(function(v){g.t('alternada',X(v),Y(v)-17,{s:16,c:'#166534'});});[120,240].forEach(function(v){g.t('eclipsada',X(v),Y(v)-14,{s:16,c:'#b91c1c'});});}
    var tt=((th%360)+360)%360;if(th===360)tt=360;g.bola(X(tt),Y(tt),9,'#f59e0b');
    var tx='Conformación <b>'+nombre(th)+'</b> · '+coma(Math.max(0,En(th)),0)+' kJ/mol. '+(mb?'Los dos CH₃ (en color café) se estorban: la forma más estable los deja lo más lejos posible.':'Si los enlaces de adelante tapan a los de atrás, sus electrones se repelen más. La diferencia es tan poca que el etano gira sin parar.');
    if(tx!==dicho)msg.innerHTML=dicho=tx;
  }
  var A=animar({cv:L.cv,size:L.size},paso);ops();
  box._prueba=function(m,v){mol=m;ops();th=v;rg.value=v;paso(0);};
};

/* ── 5. Moléculas en 3D que se giran con el dedo (carbono.html) ───────── */
SIMX.molecula3d=function(box){
  var L=lienzo(box,0.62,'Modelo de bolas y varillas de una molécula que se gira arrastrando'),ctx=L.ctx;
  var COL={C:'#475569',H:'#e2e8f0'},RAD={C:.55,H:.34};
  function metano(){var s=1.09/Math.sqrt(3),a=[{e:'C',p:[0,0,0]}],b=[];[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].forEach(function(v,i){a.push({e:'H',p:[v[0]*s,v[1]*s,v[2]*s]});b.push([0,i+1]);});return {a:a,b:b};}
  function etano(){var a=[{e:'C',p:[-.77,0,0]},{e:'C',p:[.77,0,0]}],b=[[0,1]],k=2;for(var i=0;i<3;i++){var f=i*PI2/3;
    a.push({e:'H',p:[-.77-1.09*.334,1.09*.943*Math.cos(f),1.09*.943*Math.sin(f)]});b.push([0,k++]);
    a.push({e:'H',p:[.77+1.09*.334,1.09*.943*Math.cos(f+Math.PI/3),1.09*.943*Math.sin(f+Math.PI/3)]});b.push([1,k++]);}return {a:a,b:b};}
  function eteno(){var a=[{e:'C',p:[-.67,0,0]},{e:'C',p:[.67,0,0]}],b=[[0,1]],ang=58.5*Math.PI/180;
    [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(function(v,i){a.push({e:'H',p:[v[0]*(.67+1.09*Math.cos(ang)),v[1]*1.09*Math.sin(ang),0]});b.push([v[0]<0?0:1,i+2]);});return {a:a,b:b};}
  function etino(){return {a:[{e:'C',p:[-.6,0,0]},{e:'C',p:[.6,0,0]},{e:'H',p:[-1.66,0,0]},{e:'H',p:[1.66,0,0]}],b:[[0,1],[0,2],[1,3]]};}
  function benceno(){var a=[],b=[];for(var i=0;i<6;i++){var f=i*Math.PI/3;a.push({e:'C',p:[1.4*Math.cos(f),1.4*Math.sin(f),0]});}
    for(i=0;i<6;i++){f=i*Math.PI/3;a.push({e:'H',p:[2.49*Math.cos(f),2.49*Math.sin(f),0]});b.push([i,(i+1)%6]);b.push([i,6+i]);}return {a:a,b:b};}
  function ciclohexano(){var a=[],b=[];for(var i=0;i<6;i++){var f=i*Math.PI/3,up=i%2===0,z=up?.25:-.25;a.push({e:'C',p:[1.45*Math.cos(f),1.45*Math.sin(f),z]});}
    for(i=0;i<6;i++){f=i*Math.PI/3;up=i%2===0;z=up?.25:-.25;var sg=up?1:-1;a.push({e:'H',p:[1.45*Math.cos(f),1.45*Math.sin(f),z+sg*1.09]});
      a.push({e:'H',p:[1.45*Math.cos(f)+1.09*.943*Math.cos(f),1.45*Math.sin(f)+1.09*.943*Math.sin(f),z-sg*1.09*.334]});b.push([i,(i+1)%6]);b.push([i,6+2*i]);b.push([i,7+2*i]);}return {a:a,b:b};}
  var MOL={metano:{n:'Metano',f:'CH₄',g:metano(),t:'Carbono <b>sp³</b>: tetraédrico, los cuatro enlaces C−H forman ángulos de <b>109,5°</b>.'},
    etano:{n:'Etano',f:'C₂H₆',g:etano(),t:'Dos carbonos <b>sp³</b> unidos por un enlace σ simple que puede girar. Cada carbono es un tetraedro (109,5°).'},
    eteno:{n:'Eteno',f:'C₂H₄',g:eteno(),t:'Carbonos <b>sp²</b>: la molécula es <b>plana</b> con ángulos de unos <b>120°</b>. El doble enlace (σ + π) no gira.'},
    etino:{n:'Etino',f:'C₂H₂',g:etino(),t:'Carbonos <b>sp</b>: la molécula es <b>lineal</b> (180°), con un triple enlace (una σ y dos π).'},
    benceno:{n:'Benceno',f:'C₆H₆',g:benceno(),t:'Seis carbonos <b>sp²</b> en un anillo <b>plano</b> con ángulos de 120° y todos los enlaces C−C iguales (1,40 Å).'},
    ciclohexano:{n:'Ciclohexano (silla)',f:'C₆H₁₂',g:ciclohexano(),t:'Seis carbonos <b>sp³</b>: el anillo no es plano sino una <b>silla</b>, sin tensión, con 109,5° en cada carbono. Hay H axiales (arriba/abajo) y ecuatoriales.'}};
  var k='metano',ry=.6,rx=-.35,auto=true,drag=null;
  var c1=fila(box);pildoras(c1,Object.keys(MOL).map(function(x){return [x,MOL[x].n];}),k,function(x){k=x;ry=.6;rx=-.35;A.dibujar();});
  var c2=fila(box);var bA=boton(c2,'⏸ Girar solo',function(b){auto=!auto;b.textContent=auto?'⏸ Girar solo':'▶ Girar solo';A.play();});
  var msg=nota(box,'');
  L.cv.style.cursor='grab';
  L.cv.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:e.clientY};L.cv.setPointerCapture(e.pointerId);auto=false;bA.textContent='▶ Girar solo';});
  L.cv.addEventListener('pointermove',function(e){if(!drag)return;ry+=(e.clientX-drag.x)*.012;rx+=(e.clientY-drag.y)*.012;drag={x:e.clientX,y:e.clientY};A.dibujar();});
  ['pointerup','pointercancel'].forEach(function(n){L.cv.addEventListener(n,function(){drag=null;});});
  function paso(dt){
    if(auto&&!drag)ry+=dt*.7;
    var W=L.W,H=L.H,m=MOL[k],G=m.g,s=Math.min(W,H*1.55)/(k==='benceno'||k==='ciclohexano'?10.5:6.6);
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#f8fbff';ctx.fillRect(0,0,W,H);
    var cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx);
    var P=G.a.map(function(a){var x=a.p[0],y=a.p[1],z=a.p[2],x1=x*cy+z*sy,z1=-x*sy+z*cy,y1=y*cx-z1*sx,z2=y*sx+z1*cx;var f=1/(1-z2*.06);return {x:W/2+x1*s*f,y:H/2+y1*s*f,z:z2,f:f,e:a.e};});
    var items=[];G.b.forEach(function(b){var p=P[b[0]],q=P[b[1]];items.push({z:(p.z+q.z)/2,b:[p,q]});});P.forEach(function(p){items.push({z:p.z,a:p});});
    items.sort(function(u,v){return u.z-v.z;});
    items.forEach(function(it){
      if(it.b){var p=it.b[0],q=it.b[1];var gv=Math.max(5,s*.15*(p.f+q.f)/2),u=s*RAD[p.e]*.5*p.f,v0=s*RAD[q.e]*.5*q.f,nv=p.e==='C'&&q.e==='C'?(k==='eteno'?2:k==='etino'?3:1):1,dx=q.y-p.y,dy=p.x-q.x,d=Math.hypot(dx,dy)||1;if(nv>1)gv*=.72;
        /* la varilla llega solo hasta la superficie de cada esfera */
        u=Math.min(u,d*.42)/d;v0=Math.min(v0,d*.42)/d;p={x:p.x-dy*u,y:p.y+dx*u};q={x:q.x+dy*v0,y:q.y-dx*v0};
        for(var v=0;v<nv;v++){var of=(v-(nv-1)/2)*gv*1.5;R3D.vara(ctx,p.x+dx/d*of,p.y+dy/d*of,q.x+dx/d*of,q.y+dy/d*of,gv,'#94a3b8');}}
      else{var a=it.a,r=s*RAD[a.e]*.62*a.f;bola(ctx,a.x,a.y,r,COL[a.e]==='#e2e8f0'?'#cbd5e1':COL[a.e]);}});
    txt(ctx,m.n+' · '+m.f,12,22,'#0d2d42','800 15px "Outfit",sans-serif');txt(ctx,'gris = carbono · claro = hidrógeno · arrastra para girar',12,H-10,'#64748b','700 11px sans-serif');
    msg.innerHTML=m.t;
  }
  var A=animar(L,paso);
};

/* ── 6. Energía de la reacción: exotérmica, endotérmica y catalizador (reacciones.html) ──
   Perfil de energía de tres reacciones orgánicas. La bolita es un choque entre moléculas: su
   energía se sortea según la temperatura; si alcanza la energía de activación (Ea) supera la
   barrera y reacciona, si no, vuelve a los reactivos. ΔH son valores reales aproximados (en fase
   gaseosa, salvo la combustión, con H₂O líquida); las Ea y la energía de los choques son
   ILUSTRATIVAS (a escala didáctica) para que la diferencia se vea. */
SIMX.energia=function(box){
  var RX={
    hidro:{n:'Hidrogenación del eteno',r:'C₂H₄ + H₂',p:'C₂H₆',dH:-137,Ea:180,Ec:45,
      cat:'níquel o platino',
      t:'Es una <b>adición</b>: el H₂ se rompe sobre la superficie del metal y se suma al doble enlace. Sin catalizador la barrera es altísima; con Ni o Pt baja mucho.'},
    deshid:{n:'Deshidratación del etanol',r:'CH₃CH₂OH',p:'C₂H₄ + H₂O',dH:45,Ea:210,Ec:150,
      cat:'ácido sulfúrico',
      t:'Es una <b>eliminación</b>: sale una molécula de agua y aparece el doble enlace. Como es endotérmica, hay que calentar de forma continua: si se deja de calentar, la reacción se frena.'},
    comb:{n:'Combustión del metano',r:'CH₄ + 2 O₂',p:'CO₂ + 2 H₂O (líquida)',dH:-890,Ea:240,Ec:120,
      cat:'platino',
      t:'Es una <b>oxidación</b> por radicales. Aunque libera muchísima energía, necesita una chispa que aporte la Ea para empezar; después el propio calor liberado mantiene la reacción.'}
  };
  var L=lienzo(box,0.62,'Perfil de energía de una reacción: barrera de activación, diferencia de energía entre reactivos y productos, y choques de moléculas que la superan o no'),ctx=L.ctx;
  var k='hidro',cat=false,TC=25,Yc={};
  var c1=fila(box);
  pildoras(c1,[['hidro','Hidrogenación (exotérmica)'],['deshid','Deshidratación (endotérmica)'],['comb','Combustión (exotérmica)']],k,function(q){k=q;reiniciar();});
  var c2=fila(box);
  var bC=boton(c2,'Catalizador: no',function(b){cat=!cat;b.classList.toggle('on',cat);b.textContent='Catalizador: '+(cat?'sí ('+RX[k].cat+')':'no');reiniciar();});
  var rg=deslizador(c2,'Temperatura',25,225,5,TC,function(v){TC=v;return v+' °C';});
  rg.addEventListener('input',function(){reiniciar();});
  var bR=boton(c2,'↺ Reiniciar conteo',function(){reiniciar();});
  var msg=nota(box,'');
  function sdo(x){x=(x-.2)/.6;return x<=0?0:x>=1?1:x*x*(3-2*x);}
  function pico(x){var u=(x-.5)/.16;return Math.exp(-u*u);}
  function curva(dH,Ea){var key=dH+'_'+Ea;if(Yc[key])return Yc[key];
    function mk(h){var a=[];for(var i=0;i<=200;i++){var x=i/200;a.push(dH*sdo(x)+h*pico(x));}return a;}
    function mx(a){var m=-1e9;a.forEach(function(v){if(v>m)m=v;});return m;}
    var lo=0,hi=6*Ea;for(var n=0;n<40;n++){var mid=(lo+hi)/2;if(mx(mk(mid))<Ea)lo=mid;else hi=mid;}
    return (Yc[key]=mk((lo+hi)/2));}
  var i,dir,stop,exito,espera,E,att,ok;
  function Ea(){var r=RX[k];return cat?r.Ec:r.Ea;}
  function Y(){var r=RX[k];return curva(r.dH,Ea());}
  function nuevo(){var Em=60*(TC+273)/298;E=-Em*Math.log(1-Math.random());if(E>400)E=400;att++;
    i=0;dir=1;exito=E>=Ea();
    if(exito)stop=200;else{var a=Y();stop=0;for(var j=0;j<=100;j++){if(a[j]>=E){stop=j;break;}}}}
  function reiniciar(){bC.textContent='Catalizador: '+(cat?'sí ('+RX[k].cat+')':'no');att=0;ok=0;espera=0;nuevo();A&&A.dibujar();}
  function flecha(x,y1,y2,c,etq,lado){ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y1);ctx.lineTo(x,y2);ctx.stroke();
    var d=y2>y1?-1:1;[[y1,-d],[y2,d]].forEach(function(p){ctx.beginPath();ctx.moveTo(x,p[0]);ctx.lineTo(x-5,p[0]+p[1]*9);ctx.lineTo(x+5,p[0]+p[1]*9);ctx.closePath();ctx.fill();});
    var f='800 '+Math.max(11,Math.round(L.W*.02))+'px "Outfit",sans-serif',izq=(lado||8)<0;ctx.font=f;var w=ctx.measureText(etq).width,tx=x+(lado||8),ty=(y1+y2)/2+4;
    ctx.fillStyle='rgba(248,251,255,.88)';ctx.fillRect(izq?tx-w-3:tx-3,ty-Math.round(L.W*.02),w+6,Math.round(L.W*.026));
    txt(ctx,etq,tx,ty,c,f,izq?'right':'left');}
  function paso(dt){
    var r=RX[k],a=Y(),a0=curva(r.dH,r.Ea);
    if(espera>0){espera-=dt;if(espera<=0)nuevo();}
    else{var v=(exito?70:55)*dt;i+=dir*v;
      if(dir===1&&i>=stop){i=stop;if(exito){ok++;espera=1.1;}else dir=-1;}
      else if(dir===-1&&i<=0){i=0;espera=.2;}}
    var W=L.W,H=L.H,x0=W*.1,pw=W*.86,y0=H*.88,ph=H*.74,rango=Math.max(r.Ea,0)-Math.min(0,r.dH),yMin=Math.min(0,r.dH)-rango*.12,yMax=r.Ea+rango*.12;
    function PX(ii){return x0+ii/200*pw;}function PY(e){return y0-(e-yMin)/(yMax-yMin)*ph;}
    var fs=Math.max(10,Math.round(W*.017));
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#f8fbff';ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='#94a3b8';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x0,H*.06);ctx.lineTo(x0,y0);ctx.lineTo(x0+pw,y0);ctx.stroke();
    txt(ctx,'Energía',4,H*.05,'#475569','700 '+fs+'px sans-serif','left');
    txt(ctx,'Avance de la reacción →',x0+pw,y0+Math.round(fs*1.9),'#475569','700 '+fs+'px sans-serif','right');
    txt(ctx,r.n,x0+pw,H*.05,'#0d2d42','800 '+Math.round(fs*1.15)+'px "Outfit",sans-serif','right');
    /* nivel de los reactivos (referencia) */
    ctx.setLineDash([5,4]);ctx.strokeStyle='#64748b';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x0,PY(0));ctx.lineTo(x0+pw,PY(0));ctx.stroke();ctx.setLineDash([]);
    /* energía del choque actual */
    if(espera<=0||!exito){ctx.setLineDash([2,4]);ctx.strokeStyle='#f59e0b';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x0,PY(E));ctx.lineTo(x0+pw,PY(E));ctx.stroke();ctx.setLineDash([]);}
    /* curva sin catalizador (si hay catalizador, queda tenue) */
    if(cat){ctx.setLineDash([6,4]);ctx.strokeStyle='#94a3b8';ctx.lineWidth=2;ctx.beginPath();a0.forEach(function(e,j){j?ctx.lineTo(PX(j),PY(e)):ctx.moveTo(PX(j),PY(e));});ctx.stroke();ctx.setLineDash([]);}
    ctx.strokeStyle='#2563eb';ctx.lineWidth=3;ctx.beginPath();a.forEach(function(e,j){j?ctx.lineTo(PX(j),PY(e)):ctx.moveTo(PX(j),PY(e));});ctx.stroke();
    /* flechas de Ea y ΔH */
    flecha(PX(100),PY(0),PY(Ea()),'#c2410c','Ea ilustrativa: '+Ea()+' kJ/mol',9);
    var xd=PX(188);flecha(xd,PY(0),PY(r.dH),r.dH<0?'#15803d':'#7c3aed','ΔH = '+(r.dH>0?'+':'−')+Math.abs(r.dH)+' kJ/mol (tablas)',-8);
    /* formulas */
    txt(ctx,r.r,PX(16),PY(0)-8,'#0d2d42','800 '+fs+'px "Outfit",sans-serif','left');
    txt(ctx,r.p,PX(200)-4,PY(r.dH)+(r.dH<0?Math.round(fs*1.7):-8),'#0d2d42','800 '+fs+'px "Outfit",sans-serif','right');
    /* bolita (choque) */
    var bx=PX(i),by=PY(a[Math.round(i)]),rad=Math.max(7,W*.013);
    bola(ctx,bx,by-rad,rad,exito&&i>=198?'#16a34a':'#f59e0b');
    if(exito&&espera>0){var c=r.dH<0?'#dc2626':'#2563eb';txt(ctx,r.dH<0?'🔥 sale calor al entorno':'❄ toma calor del entorno',PX(200)-4,y0-Math.round(fs*.6)-(r.dH<0?0:Math.round(ph*.1)),c,'800 '+fs+'px "Outfit",sans-serif','right');}
    var pc=att?Math.round(100*ok/att):0;
    var exo=r.dH<0;
    msg.innerHTML='<b>'+(exo?'Exotérmica (ΔH &lt; 0)':'Endotérmica (ΔH &gt; 0)')+'</b>: '+(exo?'los productos quedan con <b>menos</b> energía que los reactivos y la diferencia sale al entorno como calor.':'los productos quedan con <b>más</b> energía que los reactivos: el sistema la toma del entorno.')+
      ' '+r.t+'<br>Choques: <b>'+att+'</b> · lograron reaccionar: <b>'+ok+'</b> ('+pc+' %). La línea punteada naranja es la energía del choque: solo reacciona si pasa por encima de la barrera. '+
      (cat?'<br>El <b>catalizador</b> ('+r.cat+') baja la Ea de '+r.Ea+' a '+r.Ec+' kJ/mol por otro camino de reacción, pero <b>ΔH no cambia</b>: no hace la reacción «más exotérmica».':'<br>Sube la temperatura: más choques superan la barrera y la reacción es más rápida, pero <b>ΔH sigue igual</b>.')+
      '<br><small>ΔH: valores de tablas a 25 °C (hidrogenación y deshidratación en fase gaseosa; combustión con agua líquida). La Ea y la energía de los choques están a escala ilustrativa: sirven para comparar con y sin catalizador, no son medidas experimentales.</small>';
  }
  var A=null;att=0;ok=0;espera=0;nuevo();
  A=animar(L,paso);
};

/* ── 7. Laboratorio virtual de pruebas químicas (grupos.html) ──────────────
   Cada reactivo se agrega a una muestra y se ve el resultado en el tubo. Dos modos:
   «Explorar» (eliges muestra y reactivo) y «Muestra misteriosa» (la muestra está oculta:
   haces pruebas, anotas en la bitácora y decides qué tipo de compuesto es).
   Resultados de libro de texto a temperatura ambiente o con baño de agua; son un MODELO. */
SIMX.pruebas=function(box){
  var st=document.createElement('style');st.textContent='.sx select{font:700 .85rem inherit;font-family:inherit;border:1.5px solid #94a3b8;border-radius:10px;padding:7px 10px;min-height:34px;background:#fff;color:#0d2d42;max-width:100%}'+
    '.sx .sx-log{margin-top:8px;overflow-x:auto}.sx .sx-log table{border-collapse:collapse;font-size:.82rem;width:100%}.sx .sx-log th,.sx .sx-log td{border:1px solid #cbd5e1;padding:5px 8px;text-align:left}.sx .sx-log th{background:#f1f5f9}'+
    '.sx .sx-log .p{color:#15803d;font-weight:800}.sx .sx-log .n{color:#b91c1c;font-weight:800}.sx .sx-log .a{color:#b45309;font-weight:700}.sx .sx-mx td,.sx .sx-mx th{text-align:center;padding:4px 6px}.sx .sx-mx td:first-child,.sx .sx-mx th:first-child{text-align:left}.sx details.sx-det{margin-top:10px;font-size:.84rem}.sx details.sx-det summary{cursor:pointer;font-weight:800;color:#0f4c75}';
  document.head.appendChild(st);
  var AG='#e0f2fe';
  var MU={al1:{n:'Etanol',t:'Alcohol primario',c:AG},al2:{n:'Propan-2-ol',t:'Alcohol secundario',c:AG},al3:{n:'2-metilpropan-2-ol',t:'Alcohol terciario',c:AG},
    fen:{n:'Fenol',t:'Fenol',c:AG},ald:{n:'Etanal',t:'Aldehído alifático',c:AG},bza:{n:'Benzaldehído',t:'Aldehído aromático',c:AG},cet:{n:'Propanona',t:'Cetona',c:AG},
    aci:{n:'Ácido etanoico (vinagre)',t:'Ácido carboxílico',c:AG},glu:{n:'Glucosa',t:'Azúcar reductor',c:AG},sac:{n:'Sacarosa (azúcar de mesa)',t:'Azúcar no reductor',c:AG},
    alm:{n:'Almidón (maicena)',t:'Almidón',c:'#f1f5f9',turb:1},pro:{n:'Clara de huevo',t:'Proteína',c:'#fef3c7'},lip:{n:'Aceite vegetal',t:'Lípido',c:'#fcd34d'}};
  var KS=Object.keys(MU),ORG=['al1','al2','al3','fen','ald','bza','cet','aci'];
  var RE={
    tollens:{n:'Tollens',f:'Ag(NH₃)₂⁺ en medio básico',nota:'baño de agua tibia',base:'#e5e7eb',ef:'espejo',pos:['ald','bza','glu'],
      tp:'Espejo de plata en la pared del tubo: el aldehído se oxida a carboxilato (la sal del ácido) y el Ag⁺ se reduce a plata metálica (RCHO + 2 Ag⁺ + 3 OH⁻ → RCOO⁻ + 2 Ag + 2 H₂O).',
      tn:'Sin espejo: la muestra no tiene un grupo aldehído libre que reduzca el Ag⁺.',
      ov:{cet:'Sin espejo: las cetonas no se oxidan con un oxidante tan suave. Por eso Tollens distingue aldehídos de cetonas.',sac:'Sin espejo: en la sacarosa los dos azúcares están unidos por sus extremos reductores, así que no hay aldehído libre.'},
      op:{glu:'Espejo de plata: la glucosa, en su forma abierta, tiene un grupo aldehído. Es un azúcar reductor.'}},
    fehling:{n:'Fehling',f:'Cu²⁺ con tartrato en medio básico',nota:'se calienta suavemente',base:'#1d4ed8',ef:'ppt',cp:'#b91c1c',pos:['ald','glu'],
      tp:'Precipitado rojo ladrillo de Cu₂O: el aldehído se oxida y el Cu²⁺ (azul) se reduce a Cu⁺.',
      tn:'Sigue azul: no hay un aldehído alifático ni un azúcar reductor que reduzca el Cu²⁺.',
      ov:{bza:'Sigue azul: los aldehídos aromáticos no reaccionan con Fehling (sí con Tollens). Así se distinguen unos de otros.',cet:'Sigue azul: las cetonas no reducen el Cu²⁺.',sac:'Sigue azul: la sacarosa no es azúcar reductor.'},
      op:{glu:'Precipitado rojo ladrillo: la glucosa reduce el Cu²⁺ a Cu₂O. Es un azúcar reductor.'}},
    benedict:{n:'Benedict',f:'Cu²⁺ con citrato y carbonato',nota:'se calienta en baño de agua',base:'#2563eb',ef:'ppt',cp:'#ea580c',pos:['glu','ald'],
      tp:'Precipitado naranja a rojo ladrillo de Cu₂O: los azúcares reductores reducen el Cu²⁺. Cuanto más azúcar, más rojizo.',
      tn:'Sigue azul: no hay azúcar reductor (ni aldehído alifático).',
      ov:{sac:'Sigue azul: la sacarosa no es reductora (sí lo sería después de hidrolizarla con ácido).',alm:'Sigue azul: el almidón tiene muy pocos extremos reductores y no alcanza a dar color.',bza:'Sigue azul: los aldehídos aromáticos no reducen el reactivo de Benedict.'}},
    bicarb:{n:'Bicarbonato de sodio',f:'NaHCO₃',nota:'',base:'#e5e7eb',ef:'burbujas',pos:['aci'],
      tp:'Burbujeo de CO₂: el ácido carboxílico cede H⁺ al bicarbonato (RCOOH + NaHCO₃ → RCOONa + H₂O + CO₂).',
      tn:'Sin burbujas: la muestra no es lo bastante ácida para desprender CO₂.',
      ov:{fen:'Sin burbujas: el fenol es ácido, pero mucho más débil que un ácido carboxílico y no desplaza al CO₂. Se reconoce con FeCl₃.'}},
    fecl3:{n:'Cloruro de hierro III',f:'FeCl₃',nota:'',base:'#fde047',ef:'color',cp:'#6d28d9',pos:['fen'],
      tp:'Color violeta intenso: el fenol forma un complejo con el ion Fe³⁺.',tn:'Sigue amarillo pálido (el color del propio FeCl₃): no hay un fenol.'},
    lugol:{n:'Lugol',f:'I₂ en KI',nota:'',base:'#d97706',ef:'color',cp:'#1e1b4b',pos:['alm'],
      tp:'Azul-negro: el yodo entra en la hélice del almidón y forma un complejo coloreado.',tn:'Sigue pardo-amarillo (el color del Lugol): no hay almidón.'},
    biuret:{n:'Biuret',f:'NaOH y CuSO₄ diluido',nota:'',base:'#60a5fa',ef:'color',cp:'#7c3aed',pos:['pro'],
      tp:'Violeta: el Cu²⁺ se une a los enlaces peptídicos, así que hay proteína.',tn:'Sigue azul: no hay enlaces peptídicos.'},
    sudan:{n:'Sudán III',f:'colorante liposoluble',nota:'',base:'#e5e7eb',ef:'gotas',pos:['lip'],ap:['glu','sac','alm','pro','lip'],
      tp:'Capa y gotas teñidas de rojo-naranja: el colorante se disuelve en grasas y aceites, no en el agua.',tn:'No se tiñe nada: el colorante no se disuelve en la parte acuosa.',
      nc:{c:'rgba(239,68,68,.78)',t:'Resultado no concluyente (falso positivo): el Sudán III también se disuelve en disolventes orgánicos como el etanol o la propanona y tiñe toda la solución de rojo-naranja, aunque la muestra no sea un lípido. Por eso esta prueba se usa en alimentos y muestras acuosas.'}},
    dicr:{n:'Dicromato de potasio',f:'K₂Cr₂O₇ con ácido sulfúrico',nota:'',base:'#f97316',ef:'color',cp:'#15803d',pos:['al1','al2','ald','bza'],ap:['al1','al2','al3','ald','bza','cet','aci'],
      tp:'De naranja a verde: el alcohol primario o secundario, o el aldehído, se oxida y el Cr⁶⁺ se reduce a Cr³⁺.',tn:'Sigue naranja: la muestra no se oxida con facilidad.',
      ov:{al3:'Sigue naranja: el alcohol terciario no tiene H en el carbono del −OH y no se oxida.',cet:'Sigue naranja: las cetonas no se oxidan con facilidad.'},
      nc:{c:'#78350f',t:'Resultado no concluyente: con fenoles, azúcares y proteínas el dicromato ácido produce oxidaciones complicadas que oscurecen la mezcla. No sirve para identificarlos; se usa para alcoholes y compuestos carbonílicos.'}},
    lucas:{n:'Lucas',f:'ZnCl₂ en HCl concentrado',nota:'a temperatura ambiente',base:'#e5e7eb',ef:'turbio',pos:['al3','al2'],ap:ORG,
      tp:'Se enturbia: el alcohol pasa a cloruro de alquilo, que no se disuelve en el reactivo.',tn:'Sin turbidez: el alcohol primario casi no reacciona a temperatura ambiente.',
      op:{al3:'Turbidez inmediata: en el alcohol terciario el enlace C−O se rompe con facilidad, y pasa a cloruro de alquilo.',al2:'Turbidez lenta (en la práctica, unos 5 minutos): en el alcohol secundario el enlace C−O se rompe más despacio.'},
      ov:{fen:'Sin cambio: el fenol no reacciona con el reactivo de Lucas.',ald:'Sin cambio: no es un alcohol.',bza:'Sin cambio: no es un alcohol.',cet:'Sin cambio: no es un alcohol.',aci:'Sin cambio: no es un alcohol.'},
      nc:{c:'#d6d3d1',t:'Resultado no concluyente: el reactivo de Lucas se usa con alcoholes en muestras orgánicas. Con azúcares, almidón, proteínas o aceites el ácido concentrado los descompone o no los mezcla, y el cambio no se puede interpretar como la turbidez de un alcohol.'}}};
  var ORD=['tollens','fehling','benedict','bicarb','fecl3','lugol','biuret','sudan','dicr','lucas'];
  function res(r,s){var R=RE[r];
    if(R.ap&&R.ap.indexOf(s)<0)return {e:'nc',t:R.nc.t};
    if(R.pos.indexOf(s)>=0)return {e:'pos',t:(R.op&&R.op[s])||R.tp};
    return {e:'neg',t:(R.ov&&R.ov[s])||R.tn};}
  var L=lienzo(box,0.5,'Dos tubos de ensayo: la muestra sola y el resultado después de agregar el reactivo'),ctx=L.ctx;
  var modo='explorar',sel='al1',oculta=null,cur=null,t=0,log={},burb=[],fin=false;
  var c1=fila(box);
  pildoras(c1,[['explorar','Explorar'],['misterio','🕵️ Muestra misteriosa']],modo,function(k){modo=k;if(k==='misterio')nueva();else{sel=sel||'al1';reiniciar();}ui();});
  var sMu=el('select',{'aria-label':'Muestra'});KS.forEach(function(k){sMu.appendChild(el('option',{value:k},MU[k].n));});sMu.value=sel;
  sMu.addEventListener('change',function(){sel=sMu.value;reiniciar();});c1.appendChild(sMu);
  var bN=boton(c1,'🎲 Nueva muestra',function(){nueva();});
  var c2=fila(box);c2.appendChild(el('span',{class:'sx-rng'},'<span>Reactivo:</span>'));
  var pr=el('div',{class:'sx-seg',role:'group','aria-label':'Reactivos'});c2.appendChild(pr);
  ORD.forEach(function(k){var b=el('button',{type:'button'},RE[k].n);b.dataset.k=k;pr.appendChild(b);});
  pr.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||fin&&modo==='misterio')return;probar(b.dataset.k);});
  var c3=fila(box);var sT=el('select',{'aria-label':'Tipo de compuesto'});sT.appendChild(el('option',{value:''},'¿Qué tipo de compuesto es?'));
  KS.forEach(function(k){sT.appendChild(el('option',{value:k},MU[k].t));});c3.appendChild(sT);
  var bC=boton(c3,'✔ Comprobar',function(){comprobar();});
  var msg=nota(box,'Elige una muestra y un reactivo para ver qué pasa en el tubo.');
  var lg=el('div',{class:'sx-log'});box.appendChild(lg);
  function nombre(){return modo==='misterio'?'Muestra ?':MU[sel].n;}
  function muestra(){return modo==='misterio'?oculta:sel;}
  function ui(){sMu.style.display=modo==='explorar'?'':'none';bN.style.display=modo==='misterio'?'':'none';c3.style.display=modo==='misterio'?'':'none';pintaLog();}
  function nueva(){oculta=KS[Math.floor(Math.random()*KS.length)];fin=false;sT.value='';reiniciar();msg.innerHTML='Hay una <b>muestra misteriosa</b>. Prueba los reactivos que quieras y anota: ¿qué tipo de compuesto es? Escoge la respuesta y pulsa «Comprobar».';}
  function reiniciar(){log={};cur=null;t=0;burb=[];pintaLog();if(modo==='explorar')msg.innerHTML='Elige un reactivo para agregarlo a <b>'+MU[sel].n+'</b>.';A&&A.dibujar();}
  function probar(r){cur=r;t=0;burb=[];var o=res(r,muestra());log[r]=o.e;pintaLog();A.play();
    var R=RE[r];msg.innerHTML='<b>'+R.n+'</b> ('+R.f+')'+(R.nota?' · '+R.nota:'')+' sobre <b>'+nombre()+'</b>: '+(o.e==='pos'?'<b style="color:#15803d">positiva</b>. ':o.e==='neg'?'<b style="color:#b91c1c">negativa</b>. ':'<b style="color:#b45309">⚠ no concluyente</b>. ')+o.t;}
  function pintaLog(){var h='<table><thead><tr><th>Reactivo</th><th>Resultado</th></tr></thead><tbody>',n=0;
    ORD.forEach(function(r){if(log[r]){n++;h+='<tr><td>'+RE[r].n+'</td><td class="'+(log[r]==='pos'?'p':log[r]==='neg'?'n':'a')+'">'+(log[r]==='pos'?'(+) positiva':log[r]==='neg'?'(−) negativa':'⚠ no concluyente')+'</td></tr>';}});
    lg.innerHTML=n?'<div style="font-weight:800;margin:4px 0 2px">📒 Bitácora de '+nombre()+'</div>'+h+'</tbody></table>':'';}
  function comprobar(){if(!sT.value){msg.innerHTML='Primero escoge un tipo de compuesto en la lista.';return;}
    fin=true;var ok=sT.value===oculta,M=MU[oculta];
    var pos=ORD.filter(function(r){return res(r,oculta).e==='pos';}).map(function(r){return RE[r].n;});
    msg.innerHTML=(ok?'✅ <b>¡Correcto!</b> ':'❌ <b>No era ese.</b> ')+'La muestra era <b>'+M.n+'</b> ('+M.t.toLowerCase()+'). '+(pos.length?'Da positivas: '+pos.join(', ')+'.':'No da positiva ninguna de estas pruebas: se reconoce por descarte.')+' Pulsa «Nueva muestra» para otra.';}
  /* dibujo */
  function tubo(cx,top,w,h,liq,o){
    var r=w/2,yb=top+h-r,nivel=top+h*.30;
    function trazo(){ctx.beginPath();ctx.moveTo(cx-r,top);ctx.lineTo(cx-r,yb);ctx.arc(cx,yb,r,Math.PI,0,true);ctx.lineTo(cx+r,top);}
    ctx.save();trazo();ctx.closePath();ctx.clip();
    ctx.fillStyle=liq;ctx.fillRect(cx-r,nivel,w,top+h-nivel);
    if(o.turb){ctx.fillStyle='rgba(248,250,252,'+(.88*o.turb)+')';ctx.fillRect(cx-r,nivel,w,top+h-nivel);}
    if(o.ppt){ctx.fillStyle=o.ppt;var hh=h*.16*Math.min(1,o.pk);ctx.beginPath();ctx.ellipse(cx,top+h-hh*.45,r*.95,hh,0,0,PI2);ctx.fill();ctx.fillRect(cx-r,top+h-hh,w,hh);}
    if(o.espejo){var g=ctx.createLinearGradient(cx-r,0,cx+r,0);g.addColorStop(0,'rgba(248,250,252,'+o.espejo+')');g.addColorStop(.4,'rgba(100,116,139,'+o.espejo+')');g.addColorStop(1,'rgba(226,232,240,'+o.espejo+')');
      ctx.strokeStyle=g;ctx.lineWidth=14;ctx.beginPath();ctx.moveTo(cx-r+6,nivel);ctx.lineTo(cx-r+6,yb);ctx.arc(cx,yb,r-6,Math.PI,0,true);ctx.lineTo(cx+r-6,nivel);ctx.stroke();}
    if(o.gotas){ctx.fillStyle='rgba(239,68,68,'+o.gotas+')';ctx.fillRect(cx-r,nivel,w,h*.07);for(var i=0;i<5;i++){bola(ctx,cx-r*.6+i*r*.3,nivel+h*.18+(i%2)*h*.12,r*.16,'rgba(239,68,68,'+o.gotas+')');}}
    /* volumen del cilindro y superficie del líquido */
    var sv=ctx.createLinearGradient(cx-r,0,cx+r,0);sv.addColorStop(0,'rgba(13,45,66,.22)');sv.addColorStop(.22,'rgba(255,255,255,.22)');sv.addColorStop(.6,'rgba(255,255,255,0)');sv.addColorStop(1,'rgba(13,45,66,.25)');ctx.fillStyle=sv;ctx.fillRect(cx-r,nivel,w,top+h-nivel);
    ctx.restore();
    ctx.beginPath();ctx.ellipse(cx,nivel,r*.97,r*.16,0,0,PI2);ctx.fillStyle=o.turb?'#f1f5f9':liq;ctx.fill();ctx.fillStyle='rgba(255,255,255,.35)';ctx.fill();ctx.strokeStyle='rgba(13,45,66,.22)';ctx.lineWidth=1;ctx.stroke();
    if(!R3D.img(ctx,'tubo_ensayo',cx-r*1.147,top-h*.02,w*1.147,h*1.03)){ctx.strokeStyle='#475569';ctx.lineWidth=3;trazo();ctx.stroke();}}
  function paso(dt){
    t=Math.min(1,t+dt/2.2);var W=L.W,H=L.H,w=Math.min(W*.14,82),top=H*.2,h=H*.62,s=muestra(),M=MU[s]||MU.al1,fs=Math.max(11,Math.round(W*.02));
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#f8fbff';ctx.fillRect(0,0,W,H);
    var x1=W*.27,x2=W*.73;
    txt(ctx,nombre(),x1,H*.1,'#0d2d42','800 '+(fs+1)+'px "Outfit",sans-serif','center');
    tubo(x1,top,w,h,modo==='misterio'?'#e2e8f0':M.c,{turb:(modo==='misterio'?0:(M.turb?1:0))});
    var o=cur?res(cur,s):null,R=cur?RE[cur]:null;
    txt(ctx,cur?R.n:'Reactivo',x2,H*.1,'#0d2d42','800 '+(fs+1)+'px "Outfit",sans-serif','center');
    /* flecha con gotero */
    ctx.strokeStyle='#94a3b8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(W*.4,H*.5);ctx.lineTo(W*.58,H*.5);ctx.stroke();ctx.beginPath();ctx.moveTo(W*.6,H*.5);ctx.lineTo(W*.56,H*.46);ctx.lineTo(W*.56,H*.54);ctx.closePath();ctx.fillStyle='#94a3b8';ctx.fill();
    txt(ctx,cur?'+ '+R.n:'+ reactivo',W*.5,H*.43,'#64748b','700 '+fs+'px sans-serif','center');
    if(cur&&R.nota)txt(ctx,(cur==='lucas'?'':'🔥 ')+R.nota,W*.5,H*.6,'#c2410c','700 '+(fs-1)+'px sans-serif','center');
    if(!cur){tubo(x2,top,w,h,'rgba(226,232,240,.6)',{});txt(ctx,'elige un reactivo',x2,top+h+Math.round(fs*1.8),'#64748b','700 '+fs+'px sans-serif','center');}
    else if(o.e==='nc'){tubo(x2,top,w,h,R.nc.c,{});txt(ctx,'⚠ no concluyente',x2,top+h+Math.round(fs*1.6),'#b45309','800 '+(fs+1)+'px "Outfit",sans-serif','center');}
    else{var pos=o.e==='pos',op={},liq=R.base;
      if(pos&&R.ef==='color')liq=mezcla(R.base,R.cp,t);
      if(pos&&R.ef==='ppt')op.ppt=R.cp,op.pk=sm(.1,.9,t);
      if(pos&&R.ef==='espejo')op.espejo=sm(.2,1,t);
      if(pos&&R.ef==='gotas')op.gotas=sm(.1,.8,t);
      if(R.ef==='turbio')op.turb=pos?sm(0,1,cur==='lucas'&&s==='al2'?t*.55:t):0;
      if(R.ef==='ppt'&&!pos&&false)op={};
      tubo(x2,top,w,h,liq,op);
      if(pos&&R.ef==='burbujas'&&t>.1){if(Math.random()<.5)burb.push({x:x2+rnd(-w*.35,w*.35),y:top+h*.9,r:rnd(2,5),v:rnd(30,70)});
        burb.forEach(function(b){b.y-=b.v*dt;});burb=burb.filter(function(b){return b.y>top+h*.3;});
        burb.forEach(function(b){ctx.globalAlpha=.8;bola(ctx,b.x,b.y,b.r*1.15,'#dbeafe');ctx.globalAlpha=1;});}
      txt(ctx,pos?'(+)':'(−)',x2,top+h+Math.round(fs*1.6),pos?'#15803d':'#b91c1c','800 '+(fs+4)+'px "Outfit",sans-serif','center');}
  }
  function mezcla(a,b,k){function h(x){var n=parseInt(x.slice(1),16);return [n>>16,n>>8&255,n&255];}var p=h(a),q=h(b);return 'rgb('+p.map(function(v,i){return Math.round(v+(q[i]-v)*k);}).join(',')+')';}
  /* tabla de referencia con todos los resultados */
  (function(){var d=el('details',{class:'sx-det'});var h='<summary>📊 Tabla de referencia con todos los resultados</summary><div class="sx-log"><table class="sx-mx"><thead><tr><th>Muestra</th>'+ORD.map(function(r){return '<th>'+RE[r].n.replace('Cloruro de hierro III','FeCl₃').replace('Dicromato de potasio','Dicromato').replace('Bicarbonato de sodio','NaHCO₃')+'</th>';}).join('')+'</tr></thead><tbody>';
    KS.forEach(function(sk){h+='<tr><td>'+MU[sk].n+'</td>'+ORD.map(function(r){var e=res(r,sk).e;return '<td class="'+(e==='pos'?'p':e==='neg'?'n':'a')+'">'+(e==='pos'?'+':e==='neg'?'−':'⚠')+'</td>';}).join('')+'</tr>';});
    h+='</tbody></table></div><p style="margin:6px 0 0"><b>+</b> positiva · <b>−</b> negativa · <b>⚠</b> no concluyente (falso positivo o reacciones complicadas). Resultados de libro de texto a temperatura ambiente o con baño de agua; compáralos con tu guía de laboratorio.</p>';
    d.innerHTML=h;box.appendChild(d);})();
  var A=null;ui();A=animar(L,paso);
};

/* ── 8. Reacciones pericíclicas (reacciones.html) ──────────────────────────
   Tres ejemplos en un solo paso, con un anillo de electrones que se mueve a la vez
   (sin radicales ni iones): Diels-Alder [4+2], cierre electrocíclico de un trieno [6π]
   y cicloadición 1,3-dipolar del ozono al eteno (primer paso de la ozonólisis).
   MODELO: vista plana, sin los H. */
SIMX.diels=function(box){
  var L=lienzo(box,0.56,'Reacción pericíclica en un solo paso: los enlaces se rompen y se forman a la vez con un anillo de seis electrones, y el perfil de energía tiene una sola barrera'),ctx=L.ctx;
  /* cada átomo: l = rótulo, s = posición inicial, e = posición final (y hacia abajo);
     enlaces: [a, b, orden inicial, orden final]; flechas: [[a,b],[c,d],dx,dy] (de la mitad de a–b a la mitad de c–d) */
  var hex=function(k,ex){var a=(-90+60*k)*Math.PI/180;return [1.15*Math.cos(a),1.15*Math.sin(a)+.7];};
  var EJ={
    da:{n:'Diels-Alder',
      atoms:[{l:'CH₂',s:[-1.5,.15],e:[-1.25,0]},{l:'CH',s:[-.75,-.9],e:[-.75,-.9]},{l:'CH',s:[.75,-.9],e:[.75,-.9]},{l:'CH₂',s:[1.5,.15],e:[1.25,0]},{l:'CH₂',s:[-.75,3.1],e:[-.75,1.0]},{l:'CH₂',s:[.75,3.1],e:[.75,1.0]}],
      bonds:[[0,1,2,1],[1,2,1,2],[2,3,2,1],[4,5,2,1],[0,4,0,1],[3,5,0,1]],
      arrows:[[[0,1],[1,2],-.2,-.5],[[2,3],[3,5],.55,.1],[[4,5],[0,4],-.45,.1]],
      a:['buta-1,3-dieno (dieno)','eteno (dienófilo)'],f:'ciclohexeno',
      t:['<b>Reactivos.</b> El buta-1,3-dieno (dieno: cuatro carbonos con dos dobles enlaces) y el eteno (dienófilo: un doble enlace) se acercan.','<b>Estado de transición cíclico.</b> Los enlaces π se rompen y los σ nuevos se forman <b>al mismo tiempo</b>: seis electrones giran en un anillo. No hay radicales ni iones.','<b>Producto.</b> Ciclohexeno: dos enlaces σ C−C nuevos cierran el anillo y el doble enlace queda en el centro del antiguo dieno.'],
      nota:'Cicloadición [4+2]: cuatro electrones del dieno y dos del dienófilo. Es exotérmica (ΔH ≈ −170 kJ/mol) y su barrera es de unos 115 kJ/mol (valores aproximados).'},
    ec:{n:'Electrocíclica',
      atoms:[0,1,2,3,4,5].map(function(k){var p=hex(k),q=hex(k),sh=k===0?[-.5,.1]:k===5?[.5,.1]:[0,0];return {l:(k===0||k===5)?'CH₂':'CH',s:[p[0]+(k===0?.9:k===5?-.9:0),p[1]+(k===0||k===5?-.45:0)],e:q};}),
      bonds:[[0,1,2,1],[1,2,1,2],[2,3,2,1],[3,4,1,2],[4,5,2,1],[0,5,0,1]],
      arrows:[[[4,5],[3,4],.45,.05],[[2,3],[1,2],-.05,-.4],[[0,1],[0,5],-.5,.2]],
      a:['hexa-1,3,5-trieno','(una sola molécula)'],f:'ciclohexa-1,3-dieno',
      t:['<b>Reactivo.</b> El hexa-1,3,5-trieno: tres dobles enlaces alternados en una cadena. Los dos extremos están lejos.','<b>Estado de transición cíclico.</b> Los extremos de la cadena se acercan y los seis electrones π se reacomodan <b>a la vez</b>. Una sola molécula, sin intermediarios.','<b>Producto.</b> 1,3-Ciclohexadieno: se forma un enlace σ entre los extremos y quedan dos dobles enlaces en el anillo.'],
      nota:'Cierre electrocíclico [6π]: ocurre al calentar y no necesita otro reactivo. Es una reacción reversible; este es solo el sentido del cierre.'},
    oz:{n:'Ozono + eteno',
      atoms:[{l:'O',s:[-.8,.1],e:[-.95,-.2]},{l:'O',s:[0,-.9],e:[0,-.9]},{l:'O',s:[.8,.1],e:[.95,-.2]},{l:'CH₂',s:[-.7,3.1],e:[-.6,1.0]},{l:'CH₂',s:[.7,3.1],e:[.6,1.0]}],
      bonds:[[0,1,2,1],[1,2,1,1],[3,4,2,1],[3,0,0,1],[4,2,0,1]],
      arrows:[[[3,4],[3,0],-.45,.1],[[0,1],[1,1],-.1,-.35],[[2,2],[4,2],.5,0]],
      a:['ozono, O₃','eteno'],f:'molozónido',
      t:['<b>Reactivos.</b> El ozono (O₃) y el eteno se acercan. El ozono tiene sus electrones repartidos entre los tres oxígenos; aquí se dibuja una sola de sus formas, sin cargas.','<b>Estado de transición cíclico.</b> El doble enlace C=C y los electrones del ozono se reacomodan <b>a la vez</b> y se cierra un anillo de cinco átomos.','<b>Producto.</b> Molozónido: un anillo de cinco átomos (dos carbonos y tres oxígenos). Es el primer paso de la <b>ozonólisis</b> de los alquenos.'],
      nota:'Cicloadición 1,3-dipolar: seis electrones en total. El molozónido se reordena enseguida y, con un reductor, da aldehídos o cetonas (ver Ozonólisis en Alquenos).'}};
  var k='da',p=0,auto=false,flujo=true;
  var c0=fila(box);
  pildoras(c0,[['da','Diels-Alder [4+2]'],['ec','Electrocíclica [6π]'],['oz','Ozono + eteno (1,3-dipolar)']],k,function(q){k=q;p=0;rg.value=0;rg._upd();auto=false;bA.textContent='▶ Animar';A.dibujar();});
  var c1=fila(box);
  var rg=deslizador(c1,'Avance de la reacción',0,100,1,0,function(v){p=v/100;return Math.round(v)+' %';});
  rg.addEventListener('input',function(){auto=false;bA.textContent='▶ Animar';A.dibujar();});
  var bA=boton(c1,'▶ Animar',function(b){if(p>=.995){p=0;rg.value=0;rg._upd();}auto=!auto;b.textContent=auto?'⏸ Pausar':'▶ Animar';A.play();});
  boton(c1,'Flechas de electrones: sí',function(b){flujo=!flujo;b.textContent='Flechas de electrones: '+(flujo?'sí':'no');A.dibujar();});
  var msg=nota(box,'');
  function paso(dt){
    if(auto){p=Math.min(1,p+dt/5);rg.value=Math.round(p*100);rg._upd();if(p>=1){auto=false;bA.textContent='▶ Animar';}}
    var D=EJ[k],W=L.W,H=L.H,mx=W*.33,my=H*.28,s=Math.min(W*.17,H*.13),fs=Math.max(11,Math.round(W*.02)),q=sm(.1,.9,p);
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#f8fbff';ctx.fillRect(0,0,W,H);
    var P=D.atoms.map(function(a){return [mx+(a.s[0]+(a.e[0]-a.s[0])*q)*s,my+(a.s[1]+(a.e[1]-a.s[1])*q)*s];});
    txt(ctx,'Vista plana (sin dibujar los H)',W*.02,H-8,'#64748b','700 '+(fs-1)+'px sans-serif');
    D.bonds.forEach(function(e){var o=e[2]+(e[3]-e[2])*sm(.2,.8,p),x1=P[e[0]][0],y1=P[e[0]][1],x2=P[e[1]][0],y2=P[e[1]][1],dx=y2-y1,dy=x1-x2,d=Math.hypot(dx,dy)||1;dx=dx/d*s*.08;dy=dy/d*s*.08;
      function ln(a,ox,oy,dash){if(!dash){R3D.vara(ctx,x1+ox,y1+oy,x2+ox,y2+oy,Math.max(5,s*.09),'#64748b');return;}ctx.setLineDash([6,5]);ctx.strokeStyle='rgba(13,45,66,'+a+')';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x1+ox,y1+oy);ctx.lineTo(x2+ox,y2+oy);ctx.stroke();ctx.setLineDash([]);}
      if(o<=1){if(o>.03)ln(o,0,0,o<.97);}else{var a2=o-1;ln(1,-dx,-dy,false);ln(Math.max(.15,a2),dx,dy,a2<.97);}});
    D.atoms.forEach(function(a,i){bola(ctx,P[i][0],P[i][1],s*.29,a.l==='O'?'#fca5a5':'#e2e8f0');
      txt(ctx,a.l,P[i][0],P[i][1]+4,a.l==='O'?'#991b1b':'#0d2d42','800 '+Math.max(10,Math.round(s*.2))+'px "Outfit",sans-serif','center');});
    var ymax=0;P.forEach(function(a){if(a[1]>ymax)ymax=a[1];});
    if(p<.5){txt(ctx,D.a[0],mx,my-s*1.3,'#0f766e','800 '+fs+'px "Outfit",sans-serif','center');txt(ctx,D.a[1],mx,ymax+s*.75,'#9a3412','800 '+fs+'px "Outfit",sans-serif','center');}
    if(p>.9)txt(ctx,D.f,mx,ymax+s*.75,'#0d2d42','800 '+(fs+2)+'px "Outfit",sans-serif','center');
    if(flujo&&p>.08&&p<.92){var kk=sm(.08,.3,p)*(1-sm(.72,.92,p));
      function mid(i,j){return [(P[i][0]+P[j][0])/2,(P[i][1]+P[j][1])/2];}
      D.arrows.forEach(function(r){var u=mid(r[0][0],r[0][1]),v=mid(r[1][0],r[1][1]);if(Math.hypot(u[0]-v[0],u[1]-v[1])<2)v=[v[0]+s*.3,v[1]-s*.2];
        ctx.strokeStyle='rgba(220,38,38,'+kk+')';ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=2.5;
        var cxp=(u[0]+v[0])/2+r[2]*s,cyp=(u[1]+v[1])/2+r[3]*s;ctx.beginPath();ctx.moveTo(u[0],u[1]);ctx.quadraticCurveTo(cxp,cyp,v[0],v[1]);ctx.stroke();
        var ang=Math.atan2(v[1]-cyp,v[0]-cxp);ctx.beginPath();ctx.moveTo(v[0],v[1]);ctx.lineTo(v[0]-9*Math.cos(ang-.45),v[1]-9*Math.sin(ang-.45));ctx.lineTo(v[0]-9*Math.cos(ang+.45),v[1]-9*Math.sin(ang+.45));ctx.closePath();ctx.fill();});
      txt(ctx,'seis electrones se mueven a la vez',mx,ymax+s*1.15,'rgba(220,38,38,'+kk+')','800 '+fs+'px "Outfit",sans-serif','center');}
    var gx=W*.66,gw=W*.31,gy=H*.8,gh=H*.52;
    ctx.strokeStyle='#94a3b8';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(gx,gy-gh-8);ctx.lineTo(gx,gy);ctx.lineTo(gx+gw,gy);ctx.stroke();
    txt(ctx,'Energía',gx,gy-gh-12,'#475569','700 '+(fs-1)+'px sans-serif');txt(ctx,'avance →',gx+gw,gy+fs*1.6,'#475569','700 '+(fs-1)+'px sans-serif','right');
    function E(x){return .62*Math.exp(-Math.pow((x-.45)/.17,2))-.22*sm(.2,.8,x);}
    var base=gy-gh*.45;ctx.strokeStyle='#2563eb';ctx.lineWidth=3;ctx.beginPath();for(var x=0;x<=1.001;x+=.01){var xx=gx+gw*x,yy=base-E(x)*gh*1.1;x?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.stroke();
    bola(ctx,gx+gw*p,base-E(p)*gh*1.1,8,'#dc2626');
    txt(ctx,'un solo paso',gx+gw*.45,base-.62*gh*1.1-12,'#0d2d42','800 '+(fs-1)+'px "Outfit",sans-serif','center');
    msg.innerHTML=(p<.25?D.t[0]:p<.75?D.t[1]:D.t[2])+'<br><small>'+D.nota+' El perfil de energía es el mismo esquema de una sola barrera para los tres ejemplos.</small>';
  }
  var A=animar(L,paso);
};

function iniciar(){document.querySelectorAll('[data-simx]').forEach(function(b){if(b.dataset.listo)return;b.dataset.listo='1';b.classList.add('sx');
  if(!b.getAttribute('data-pantalla'))b.setAttribute('data-pantalla',b.getAttribute('data-titulo')||'la simulación');
  var f=SIMX[b.dataset.simx];if(f)try{f(b);}catch(e){b.innerHTML='<p>No se pudo iniciar la simulación.</p>';if(window.console)console.error(e);}});
  if(window.PANTALLA_MONTAR)window.PANTALLA_MONTAR();}
function empezar(){conR3D(iniciar);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',empezar);else empezar();
window.SIMX=SIMX;
})();
