/* ═══════════════════════════════════════════════════════════════════════
   ChromaNom — simulaciones en canvas de la Fase 4
   Cada página pone un <div class="sim" data-sim="nombre"></div> y este
   archivo arma el canvas, los controles y la animación:
   - enlaceH2     (orbitales.html)    dos H que se acercan: nube y energía
   - evaporacion  (propiedades.html)  moléculas que se atraen y se evaporan
   - enzima       (biomoleculas.html) enzimas, sustrato y temperatura
   - invernadero  (ambiente.html)     fotones, suelo y moléculas de CO₂
   - adn, traduccion, jabon (biomoleculas.html) doble hélice y replicación;
                  transcripción y traducción con ARNm y ARNt; micelas de jabón
   Comunes: se ajustan al ancho de la pantalla, se pausan solas cuando no
   se ven (IntersectionObserver), arrancan en pausa si el sistema pide
   «reducir movimiento» y se pueden manejar con el dedo o el mouse.
   Son MODELOS: simplifican la realidad para mostrar la idea central.
   ═══════════════════════════════════════════════════════════════════════ */
(function(){
'use strict';
var PI2=Math.PI*2;
/* piezas 3D de Blender: r3d.js va antes en la página; si faltara, se carga aquí */
var YO=document.currentScript&&document.currentScript.src;
function conR3D(f){if(window.R3D||!YO)return f();var s=document.createElement('script');s.src=YO.replace(/[^\/]*$/,'')+'r3d.js'+(YO.match(/\?.*$/)||[''])[0];s.onload=s.onerror=f;document.head.appendChild(s);}
function el(tag,attrs,html){var x=document.createElement(tag);for(var k in attrs||{})x.setAttribute(k,attrs[k]);if(html!=null)x.innerHTML=html;return x;}
function coma(v,d){return v.toFixed(d).replace('.',',');}
function rnd(a,b){return a+Math.random()*(b-a);}
function gauss(){return (Math.random()+Math.random()+Math.random()-1.5)*1.15;}

/* Canvas nítido en cualquier pantalla y animación que solo corre si se ve. */
function lienzo(box,ratio,alt){
  var cv=el('canvas',{role:'img','aria-label':alt||'Simulación'});cv.className='sim-cv';box.appendChild(cv);
  var ctx=cv.getContext('2d'),o={cv:cv,ctx:ctx,W:0,H:0};
  o.size=function(){var dpr=Math.min(window.devicePixelRatio||1,2),full=box.closest('.en-pantalla'),lado=full&&window.innerHeight<500&&box.classList.contains('pz-d'),w=lado?Math.max(240,Math.min(box.clientWidth*.56,Math.round((window.innerHeight-108)/ratio))):full?Math.max(280,Math.min(box.clientWidth-(box===full?40:0),1500,Math.round((window.innerHeight-(box===full?150:220))/ratio))):Math.max(280,Math.min(box.clientWidth||640,900));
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
  if('ResizeObserver' in window){var anc=0;new ResizeObserver(function(){var w=L.cv.parentNode.clientWidth;if(w&&Math.abs(w-anc)>2){anc=w;L.size();pedir();}}).observe(L.cv.parentNode);}/* al abrir una tarjeta que estaba oculta */
  R3D.alCargar(pedir);pedir();
  return {get corre(){return corre;},alternar:function(){corre=!corre;if(corre)pedir();return corre;},dibujar:pedir,play:function(){corre=true;pedir();}};
}
function botonPausa(A,cont){var b=el('button',{type:'button',class:'btn-sm'},A.corre?'⏸ Pausar':'▶ Animar');
  b.addEventListener('click',function(){b.textContent=A.alternar()?'⏸ Pausar':'▶ Animar';});cont.appendChild(b);return b;}
function fila(box){var f=el('div',{class:'sim-ctl'});box.appendChild(f);return f;}
function deslizador(cont,etq,min,max,paso,val,fn){var l=el('label',{class:'sim-rng'});l.innerHTML='<span>'+etq+'</span>';
  var r=el('input',{type:'range',min:min,max:max,step:paso,value:val});var v=el('b');l.appendChild(r);l.appendChild(v);cont.appendChild(l);
  function upd(){v.textContent=fn(+r.value);}r.addEventListener('input',upd);upd();return r;}
function pildoras(cont,ops,ini,fn){var s=el('div',{class:'seg',role:'group'});ops.forEach(function(o){var b=el('button',{type:'button'},o[1]);b.dataset.k=o[0];if(o[0]===ini)b.classList.add('on');s.appendChild(b);});
  s.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;s.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b);});fn(b.dataset.k);});cont.appendChild(s);return s;}
function nota(box,html){var n=el('div',{class:'sim-msg','aria-live':'polite'},html),cs=box.querySelectorAll('.sim-cv'),c=cs[cs.length-1];if(c)c.insertAdjacentElement('afterend',n);else box.appendChild(n);return n;}

var SIM={};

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
  '.en-pantalla .pz-d:not(.pz-p){display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px;align-content:start}.en-pantalla .pz-d:not(.pz-p)>canvas{grid-column:1;grid-row:1/span 9;align-self:start;margin:0}.en-pantalla .pz-d:not(.pz-p)>:not(canvas){grid-column:2;margin:0}.con-pantalla.en-pantalla .pz-d:not(.pz-p)>.sim-msg{font-size:.84rem;line-height:1.35;padding:6px 10px}.en-pantalla .pz-d:not(.pz-p) button{min-height:38px;padding:5px 10px;font-size:.82rem}.en-pantalla .pz-d:not(.pz-p) .sim-rng input[type=range]{width:110px;min-width:0}.en-pantalla .pz-d:not(.pz-p) .sim-rng{flex-wrap:wrap;min-width:0}.en-pantalla .pz-d:not(.pz-p)>.sim-ctl{gap:4px 6px}.en-pantalla .pz-d:not(.pz-p) input[type=text]{min-height:36px!important;width:150px!important}}';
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


/* ── 1. Dos átomos de hidrógeno que se acercan ───────────────────────────
   Arriba: la nube electrónica, con la densidad (φA ± φB)² de dos orbitales
   1s (radio de Bohr 53 pm), dibujada con puntos al azar. Abajo: la curva
   de energía potencial. Enlazante: curva de Morse del H₂ (De = 436 kJ/mol,
   Re = 74 pm). Antienlazante: curva repulsiva aproximada. Al «soltar», los
   núcleos se mueven con la fuerza −dE/dR: el H₂ queda vibrando cerca de
   74 pm; con el orbital antienlazante los átomos se separan. */
SIM.enlaceH2=function(box){
  var modo='enl',R=220,v=0,libre=false,arr=false,a0=53,De=436,Re=74,am=0.0194,Fz=0;
  function E(r){return modo==='enl'?De*(Math.pow(1-Math.exp(-am*(r-Re)),2)-1):De*0.95*Math.exp(-0.0125*(r-Re));}
  /* puntos FIJOS a cada núcleo: se mueven con él y solo aparecen o desaparecen según la densidad (φA ± φB)², sin parpadeo */
  var PT=[];for(var i=0;i<2200;i++){var rr=-a0/2*Math.log(Math.max(1e-6,Math.random()*Math.random())),an=Math.random()*PI2;PT.push([i%2,rr*Math.cos(an),rr*Math.sin(an),Math.random()*2]);}
  box.classList.add('pz-h');var L=PASOS.hoja(box,440,'Dos átomos de hidrógeno: nube electrónica arriba y curva de energía abajo',560);L.cv.style.touchAction='pan-y';
  var c1=fila(box);
  pildoras(c1,[['enl','σ enlazante (se unen)'],['anti','σ* antienlazante (se separan)']],'enl',function(k){modo=k;v=0;A.dibujar();});
  var c2=fila(box);
  var rg=deslizador(c2,'Distancia entre núcleos',40,320,1,R,function(x){if(!libre)R=x;return Math.round(R)+' pm';});
  function ponR(){rg.value=Math.round(R);rg.nextSibling.textContent=Math.round(R)+' pm';}
  rg.addEventListener('input',function(){libre=false;v=0;R=+rg.value;A.dibujar();});
  var bS=el('button',{type:'button',class:'btn-sm prim'},'Soltar los átomos');c2.appendChild(bS);
  bS.addEventListener('click',function(){libre=true;v=0;A.play();});
  var bE=el('button',{type:'button',class:'btn-sm'},'Ir a 74 pm');c2.appendChild(bE);bE.addEventListener('click',function(){libre=false;v=0;R=74;ponR();A.dibujar();});
  var msg=el('div',{class:'sim-msg','aria-live':'polite'});L.cv.insertAdjacentElement('afterend',msg);
  var s=.86,cx=200,cy=108,dicho='';
  L.cv.addEventListener('pointerdown',function(e){var p=L.pos(e);if(Math.abs(p.x-(cx+R/2*s))<34&&p.y<215){arr=true;libre=false;v=0;L.cv.setPointerCapture(e.pointerId);}});
  L.cv.addEventListener('pointermove',function(e){if(!arr)return;R=Math.max(40,Math.min(320,(L.pos(e).x-cx)*2/s));ponR();A.dibujar();});
  L.cv.addEventListener('pointerup',function(){arr=false;});
  function paso(dt){
    if(libre&&dt>0){var h=.5;for(var i=0;i<6;i++){var F=-(E(R+h)-E(R-h))/(2*h);v+=F/0.012*dt/6*.12;v*=Math.exp(-0.35*dt/6);R+=v*dt/6;if(R<38){R=38;v=Math.abs(v);}if(R>320){R=320;v=0;libre=false;}}ponR();}
    var g=L.g,c=L.ctx,xa=cx-R/2*s,xb=cx+R/2*s;L.limpia('#fff');g.caja(0,0,400,214,0,'#f8fbff');
    Fz=-(E(R+.5)-E(R-.5));
    var junto=modo==='enl'?Math.max(0,Math.min(1,(170-R)/70)):0;
    if(junto>0)g.a(junto,function(){c.save();c.beginPath();c.ellipse(cx,cy,Math.max(12,R/2*s-8),36,0,0,PI2);c.fillStyle='rgba(250,204,21,.45)';c.fill();c.restore();});
    var ro=R/a0,so=Math.exp(-ro)*(1+ro+ro*ro/3),nor=modo==='enl'?1+so:Math.max(.25,1-so);/* mismo número de electrones siempre */
    c.save();c.beginPath();c.rect(0,0,400,214);c.clip();
    PT.forEach(function(p){var x=(p[0]?R/2:-R/2)+p[1],y=p[2],fa=Math.exp(-Math.hypot(x+R/2,y)/a0),fb=Math.exp(-Math.hypot(x-R/2,y)/a0),w=modo==='enl'?fa+fb:fa-fb,k=w*w/(fa*fa+fb*fb)/nor,al=Math.max(0,Math.min(1,(k-p[3])*4+.5));if(al<=0)return;
      c.globalAlpha=al*.6;c.fillStyle='#1a6ea8';c.fillRect(cx+x*s-1.3,cy+y*s-1.3,2.6,2.6);});c.restore();c.globalAlpha=1;
    if(modo==='anti'&&R<240){g.lin([[cx,40],[cx,176]],'#b91c1c',2.5,[6,5]);g.t('nodo: aquí no hay electrones',cx,194,{s:16,c:'#991b1b'});}
    g.bola(xa,cy,15,'#1f4a68');g.bola(xb,cy,15,'#1f4a68');g.t('H',xa,cy+1,{s:16,c:'#fff',h:0});g.t('H',xb,cy+1,{s:16,c:'#fff',h:0});
    /* flechas de fuerza sobre cada núcleo */
    var f=Math.abs(Fz),eq=modo==='enl'&&Math.abs(R-Re)<4,lg=eq||f<.05?0:18+Math.min(30,9*Math.log(1+f*3)),se=Fz<0?1:-1,cf=Fz<0?'#15803d':'#b91c1c';
    if(lg){/* salen por el lado de afuera; la punta dice hacia dónde empuja la fuerza */if(se>0){g.fl(xa-20-lg,cy,xa-18,cy,cf,6);g.fl(xb+20+lg,cy,xb+18,cy,cf,6);}else{g.fl(xa-18,cy,xa-20-lg,cy,cf,6);g.fl(xb+18,cy,xb+20+lg,cy,cf,6);}}
    if(eq){g.t('74 pm: las fuerzas se equilibran',cx,22,{s:18,c:'#0f4c75'});}
    else g.t(lg?(se>0?'la atracción los acerca':'la repulsión los aleja'):'casi no se atraen: están muy lejos',cx,22,{s:18,c:lg?cf:'#475569'});
    if(junto>.6)g.t('electrones entre los núcleos:\natraen a los dos',cx,174,{s:16,c:'#854d0e'});
    /* curva de energía */
    var gx=52,gy=246,gw=330,gh=146,mn=30,mx=330,lo=-480,hi=520,X=function(r){return gx+(r-mn)/(mx-mn)*gw;},Y=function(e){return gy+(hi-Math.max(lo,Math.min(hi,e)))/(hi-lo)*gh;};
    g.t('Energía (kJ/mol)',gx-44,230,{s:15,al:'left',c:'#334155'});g.lin([[gx,gy],[gx,gy+gh],[gx+gw,gy+gh]],'#64748b',1.5);g.lin([[gx,Y(0)],[gx+gw,Y(0)]],'#cbd5e1',1.5,[4,4]);
    [-400,0,400].forEach(function(e){g.t(e<0?'−'+(-e):e,gx-6,Y(e),{s:14,al:'right',c:'#475569',w:700});});[100,200,300].forEach(function(r){g.t(r,X(r),gy+gh+13,{s:14,c:'#475569',w:700});});g.t('distancia entre los núcleos (pm)',gx+gw/2,gy+gh+33,{s:15,c:'#334155'});
    var p=[];for(var r=mn;r<=mx;r+=2)if(E(r)<=hi)p.push([X(r),Y(E(r))]);g.lin(p,modo==='enl'?'#1a6ea8':'#dc2626',3);
    if(modo==='enl'){g.lin([[X(Re),Y(-De)],[X(Re),gy+gh]],'#94a3b8',1.5,[3,4]);g.t('mínimo: 74 pm, −436 kJ/mol',gx+gw,Y(-250),{s:16,c:'#0f4c75',al:'right'});g.guia(gx+gw-118,Y(-250)+11,X(Re)+5,Y(-De)-1,'#0f4c75');}
    g.bola(X(R),Y(E(R)),9,'#f59e0b');
    var t=modo==='enl'?(eq?'<b>Este es el enlace H−H.</b> La energía es la más baja y ninguna fuerza gana. Para romperlo hay que dar 436 kJ/mol.':R<Re?'<b>Demasiado cerca:</b> los núcleos se repelen y la energía sube.':R>250?'Los átomos están lejos y se atraen muy poco. Acércalos con el control o pulsa «Soltar los átomos».':'<b>Se están atrayendo:</b> al acercarse, los electrones quedan entre los dos núcleos y la energía baja.'+(libre?' Al soltarlos, vibran alrededor de 74 pm.':''))
      :'<b>Con el orbital antienlazante no hay enlace:</b> los electrones se van hacia afuera, los núcleos se repelen y la energía siempre es mayor que la de los átomos separados (0).';
    if(t!==dicho)msg.innerHTML=dicho=t;
  }
  var A=animar(L,paso);botonPausa(A,c2);
  box._prueba=function(r,m){if(m)modo=m;R=r;libre=false;ponR();paso(0);return E(R);};
};

/* ── 2. Evaporación: moléculas que se atraen ─────────────────────────────
   Dinámica molecular sencilla en 2D (potencial de Lennard-Jones recortado,
   unidades reducidas, un poco de gravedad para que el líquido quede abajo
   y un termostato que lleva la energía cinética a la temperatura elegida).
   La «intensidad de la atracción» de cada sustancia es un parámetro del
   modelo: crece de London (propano) a dipolo-dipolo (etanal) a puentes de
   hidrógeno (etanol, agua). Las moléculas con menos de 2 vecinas cercanas
   se cuentan como «vapor». */
SIM.evaporacion=function(box){
  var SUST={propano:{e:0.45,c:'#64748b',n:'Propano',f:'fuerzas de London'},etanal:{e:0.8,c:'#b45309',n:'Etanal',f:'dipolo-dipolo'},etanol:{e:1.25,c:'#1a6ea8',n:'Etanol',f:'puentes de hidrógeno',hb:true},agua:{e:1.6,c:'#0891b2',n:'Agua',f:'más puentes de H',hb:true}};
  var PARES={a:['propano','etanal'],b:['etanal','etanol'],c:['etanol','agua']},EXPL={
    a:'Las dos tienen masas parecidas (44 g/mol), pero las moléculas de etanal son polares y se atraen con más fuerza: <b>escapan menos</b>.',
    b:'Entre las moléculas de etanol hay <b>puentes de hidrógeno</b> (líneas punteadas), más fuertes que las atracciones del etanal: <b>escapan menos</b>.',
    c:'Cada molécula de agua puede formar más puentes de hidrógeno que una de etanol: las del agua son las que <b>menos escapan</b>.'};
  var par='b',T0=0.6,Lx=14,Ly=17,N=44,g0=0.12,rc=2.4,SS=[];
  function sistema(sk){var e=SUST[sk].e,P=[],hist=[],nm=0;for(var k=0,j=0;k<N;j++)for(var i=0;i<10&&k<N;i++,k++)P.push({x:1.6+i*1.12+(j%2)*0.5,y:Ly-1-j,vx:gauss()*0.4,vy:gauss()*0.4,am:0});
    function fz(){var n=P.length,i,j;for(i=0;i<n;i++){P[i].ax=0;P[i].ay=g0;}for(i=0;i<n;i++)for(j=i+1;j<n;j++){var dx=P[j].x-P[i].x,dy=P[j].y-P[i].y,r2=dx*dx+dy*dy;if(r2>rc*rc)continue;if(r2<0.64)r2=0.64;var s6=1/(r2*r2*r2),f=24*e*(2*s6*s6-s6)/r2;dx*=f;dy*=f;P[i].ax-=dx;P[i].ay-=dy;P[j].ax+=dx;P[j].ay+=dy;}}
    function corre(sub){var h=0.0064;fz();for(var k=0;k<sub;k++){P.forEach(function(p){p.vx+=p.ax*h/2;p.vy+=p.ay*h/2;p.x+=p.vx*h;p.y+=p.vy*h;if(p.x<0.5){p.x=0.5;p.vx=Math.abs(p.vx);}if(p.x>Lx-0.5){p.x=Lx-0.5;p.vx=-Math.abs(p.vx);}if(p.y<0.5){p.y=0.5;p.vy=Math.abs(p.vy);}if(p.y>Ly-0.5){p.y=Ly-0.5;p.vy=-Math.abs(p.vy);}});
        fz();var ke=0;P.forEach(function(p){p.vx+=p.ax*h/2;p.vy+=p.ay*h/2;var v=p.vx*p.vx+p.vy*p.vy;if(v>40){var c=Math.sqrt(40/v);p.vx*=c;p.vy*=c;}ke+=p.vx*p.vx+p.vy*p.vy;});var T=ke/(2*P.length),lam=Math.sqrt(1+0.02*(T0/Math.max(T,1e-3)-1));P.forEach(function(p){p.vx*=lam;p.vy*=lam;});}}
    function vec(){var v=P.map(function(){return 0;}),en=[];for(var i=0;i<P.length;i++)for(var j=i+1;j<P.length;j++){var r=Math.hypot(P[j].x-P[i].x,P[j].y-P[i].y);if(r<1.6){v[i]++;v[j]++;if(r<1.25)en.push([i,j]);}}return {v:v,en:en};}
    function mide(s){var v=vec();if(s||++nm%3===0)hist.push(v.v.filter(function(x){return x<2;}).length/N*100);if(hist.length>220)hist.shift();return v;}
    function prom(){return Math.round(hist.reduce(function(a,b){return a+b;},0)/Math.max(1,hist.length));}
    function listo(){hist=[];corre(8000);for(var i=0;i<150;i++){corre(28);mide(1);}}
    listo();return {sk:sk,P:P,corre:corre,mide:mide,prom:prom,listo:listo};}
  function armar(){SS=PARES[par].map(sistema);}armar();
  box.classList.add('pz-h');var L=PASOS.hoja(box,342,'Dos recipientes a la misma temperatura con el porcentaje de moléculas que escapó al vapor',640);L.W=400;
  var c1=fila(box);pildoras(c1,[['a','Propano y etanal'],['b','Etanal y etanol'],['c','Etanol y agua']],par,function(k){par=k;armar();A.dibujar();});
  var c2=fila(box);var rg=deslizador(c2,'Temperatura de los dos',0.4,1.2,0.05,T0,function(x){T0=x;return x<0.6?'tibia':x<0.9?'caliente':'muy caliente';});
  rg.addEventListener('change',function(){SS.forEach(function(s){s.listo();});A.dibujar();});
  var msg=el('div',{class:'sim-msg','aria-live':'polite'});L.cv.insertAdjacentElement('afterend',msg);var dicho='';
  function paso(dt){
    if(dt>0)SS.forEach(function(s){s.corre(Math.max(2,Math.min(9,Math.round(dt/0.0055))));});
    var g=L.g,c=L.ctx,s=12.6,pr=[];L.limpia('#fff');
    SS.forEach(function(S,k){var su=SUST[S.sk],ox=k*204+9,oy=48,q=S.mide();pr.push(S.prom());g.t(su.n,ox+88,14,{s:19,c:su.c});g.t(su.f,ox+88,35,{s:15,c:'#475569',w:700});
      g.caja(ox,oy,Lx*s,Ly*s,6,'#f1f8fe');g.a(.35,function(){g.t('vapor',ox+30,oy+16,{s:15,h:0,c:'#0d2d42'});});
      if(su.hb)q.en.forEach(function(e){var a=S.P[e[0]],b=S.P[e[1]];g.lin([[ox+a.x*s,oy+a.y*s],[ox+b.x*s,oy+b.y*s]],'rgba(26,110,168,.75)',2,[3,3]);});
      S.P.forEach(function(p,i){p.am+=((q.v[i]<2?1:0)-p.am)*(dt>0?.2:1);g.bola(ox+p.x*s,oy+p.y*s,s*.5,p.am>.5?'#fbbf24':su.c);});R3D.marco(c,ox+2,oy+2,Lx*s-4,Ly*s-4,4);
      g.t(pr[k]+' %',ox+88,oy+Ly*s+24,{s:28,c:'#92400e'});});
    g.t('moléculas que están en el vapor (amarillas)',200,oy2(),{s:16,c:'#92400e',w:700});
    function oy2(){return 48+Ly*s+53;}
    var tx='<b>A la misma temperatura:</b> '+EXPL[par]+' La que menos escapa necesita más temperatura para hervir.';if(tx!==dicho)msg.innerHTML=dicho=tx;
  }
  var A=animar(L,paso);botonPausa(A,c2);
  box._prueba=function(){var r={};Object.keys(PARES).forEach(function(k){r[k]=PARES[k].map(function(x){return sistema(x).prom();});});return r;};
};

/* ── 3. Enzimas en acción ────────────────────────────────────────────────
   Enzimas (con un sitio activo en forma de muesca) y moléculas de sacarosa
   que se mueven al azar. Si una sacarosa entra al sitio activo de una enzima
   activa, se hidroliza en glucosa + fructosa. La temperatura acelera el
   movimiento (más choques), pero por encima de unos 42 °C las enzimas se
   desnaturalizan poco a poco y pierden el sitio activo. Modelo cualitativo. */
SIM.enzima=function(box){PASOS.modos(box,[['Paso a paso',enzimaPasos],['Cambia la temperatura',enzimaLibre]]);};
function enzimaPasos(box){
  var GL='#16a34a',FR='#eab308',ex=118,ey=160,R=82,LX=ex+R-26;
  /* enzima con el hueco (sitio activo) justo para los dos anillos de la sacarosa */
  function enz(g,x,y,c1,c2){var c=g.ctx,q=c.createRadialGradient(x-28,y-34,10,x,y,R*1.15);q.addColorStop(0,c1);q.addColorStop(1,c2);c.save();c.beginPath();c.arc(x,y,R,0,6.2832);c.fillStyle=q;c.fill();
    c.beginPath();c.arc(x+R-26,y-25,23,0,6.2832);c.arc(x+R-26,y+25,23,0,6.2832);c.rect(x+R-26,y-48,60,96);c.fillStyle='#f8fbff';c.fill();c.restore();}
  function mala(g,x,y){var c=g.ctx;c.beginPath();for(var t=0;t<6.3;t+=.08){var r=R*(.86+.16*Math.sin(t*5+1)+.08*Math.sin(t*3));t?c.lineTo(x+Math.cos(t)*r,y+Math.sin(t)*r):c.moveTo(x+Math.cos(t)*r,y+Math.sin(t)*r);}c.closePath();var q=c.createRadialGradient(x-28,y-34,10,x,y,R*1.1);q.addColorStop(0,'#d6d3d1');q.addColorStop(1,'#a8a29e');c.fillStyle=q;c.fill();}
  function sac(g,x,y,sep,rot){/* sep: separación extra entre los dos anillos; el O del enlace va en el medio */
    if(!rot)g.vara(x,y-25-sep,x,y+25+sep,8,'#64748b');g.bola(x,y-25-sep,18,GL);g.bola(x,y+25+sep,18,FR);}
  function agua(g,x,y,al){g.a(al,function(){g.bola(x+9,y-9,6,'#e2e8f0');g.bola(x+9,y+9,6,'#e2e8f0');g.bola(x,y,10,'#ef4444');});}
  PASOS(box,{alto:310,alt:'La sacarasa rompe la sacarosa paso a paso',pasos:[
   {t:'La enzima y su azúcar',d:2,f:'La <b>sacarasa</b> es una proteína con un hueco, el <b>sitio activo</b>. La <b>sacarosa</b>, el azúcar de la panela, son dos anillos unidos.',p:function(u,g){enz(g,ex,ey,'#c4b5fd','#7c3aed');sac(g,305,ey,0);
     g.t('sacarasa (enzima)',ex,54,{s:18,c:'#5b21b6'});g.a(g.tr(u,.15,.4),function(){g.t('sitio activo',150,276,{s:17,c:'#5b21b6'});g.guia(155,265,170,206,'#5b21b6');});
     g.a(g.tr(u,.4,.65),function(){g.t('sacarosa',305,100,{s:18});g.t('glucosa',332,ey-25,{s:16,c:'#166534',al:'left'});g.t('fructosa',332,ey+25,{s:16,c:'#854d0e',al:'left'});});
     g.a(g.tr(u,.7,1),function(){g.t('enlace glucosídico',270,240,{s:16,c:'#334155'});g.guia(238,229,300,161,'#334155');});}},
   {t:'La sacarosa encaja en el sitio activo',d:2.4,f:'El sitio activo recibe moléculas de cierta forma y se ajusta a ellas. Por eso cada enzima trabaja con su propia sustancia.',p:function(u,g){enz(g,ex,ey,'#c4b5fd','#7c3aed');sac(g,g.mz(305,LX,g.tr(u,.1,.85)),ey,0);g.a(g.tr(u,.85,1),function(){g.t('encaja',290,ey,{s:20,c:'#5b21b6'});g.guia(258,ey,196,ey,'#5b21b6');});}},
   {t:'Entra una molécula de agua',d:3.8,f:'El agua se gasta: un H queda en un azúcar y el OH en el otro. Así se rompe el enlace glucosídico. Es una <b>hidrólisis</b>, «romper con agua».',p:function(u,g){enz(g,ex,ey,'#c4b5fd','#7c3aed');var k=g.tr(u,.05,.5),r=g.tr(u,.6,.95);
     sac(g,LX,ey,r*2,r>.3);
     agua(g,g.mz(330,LX+26,k),g.mz(70,ey,k),1-r);g.a(1-r*4,function(){g.t('H₂O',g.mz(330,LX+26,k)+24,g.mz(70,ey,k)-14,{s:18,c:'#b91c1c',al:'left'});});
     g.a(r*3-2,function(){g.t('el enlace\nse rompió',300,ey-10,{s:18,c:'#b91c1c'});g.guia(256,ey,LX+8,ey,'#b91c1c');g.t('H₂O → H + OH',300,250,{s:17,c:'#334155'});});}},
   {t:'Salen glucosa y fructosa',d:2.6,f:'La sacarasa no se gasta: queda igual y puede recibir otra sacarosa. Lo repite muchísimas veces por segundo.',p:function(u,g){enz(g,ex,ey,'#c4b5fd','#7c3aed');var k=g.tr(u,.1,.8);g.bola(g.mz(LX,300,k),g.mz(ey-27,100,k),18,GL);g.bola(g.mz(LX,300,k),g.mz(ey+27,220,k),18,FR);
     g.a(g.tr(u,.7,1),function(){g.t('glucosa',300,136,{s:18,c:'#166534'});g.t('fructosa',300,256,{s:18,c:'#854d0e'});g.t('lista para otra',ex,268,{s:17,c:'#5b21b6'});});}},
   {t:'Con demasiado calor deja de servir',d:3,f:'En este modelo, por encima de unos 42 °C la enzima se <b>desnaturaliza</b>: pierde su forma y la sacarosa no entra. Pruébalo en «Cambia la temperatura».',p:function(u,g){var k=g.tr(u,.05,.4);g.a(1-k,function(){enz(g,ex,ey,'#c4b5fd','#7c3aed');});g.a(k,function(){mala(g,ex,ey);});
     var v=u<.4?0:u<.7?g.tr(u,.4,.7):1-g.tr(u,.7,1);sac(g,g.mz(330,ex+R+30,v),ey,0);g.a(g.tr(u,.35,.6),function(){g.t('perdió la forma:',200,30,{s:19,c:'#57534e'});g.t('la sacarosa ya no encaja',200,54,{s:19,c:'#57534e'});});g.t('70 °C',ex,276,{s:20,c:'#b91c1c'});}}
  ]});
}
function enzimaLibre(box){
  var L=lienzo(box,box.clientWidth<500?0.92:0.7,'Enzimas que rompen sacarosa en glucosa y fructosa; la temperatura cambia la rapidez'),ctx=L.ctx;
  var T=37,E=[],S=[],Pr=[],tiempo=0,serie=[],cuenta=0;
  function iniciar(){E=[];S=[];Pr=[];tiempo=0;serie=[];cuenta=0;for(var i=0;i<5;i++)E.push({x:0.15+0.17*i,y:0.35+0.3*(i%2),a:rnd(0,PI2),va:rnd(-0.4,0.4),ok:true,ocup:0});
    for(i=0;i<55;i++)S.push({x:rnd(0.05,0.95),y:rnd(0.1,0.9),vx:0,vy:0});}
  iniciar();
  var c1=fila(box);
  deslizador(c1,'Temperatura',0,80,1,T,function(x){T=x;return x+' °C';});
  var bA=el('button',{type:'button',class:'btn-sm'},'➕ Más sacarosa');c1.appendChild(bA);bA.addEventListener('click',function(){for(var i=0;i<12;i++)S.push({x:rnd(0.05,0.95),y:rnd(0.1,0.9),vx:0,vy:0});});
  var bR=el('button',{type:'button',class:'btn-sm'},'↺ Enzimas nuevas');c1.appendChild(bR);bR.addEventListener('click',function(){iniciar();A.dibujar();});
  var msg=nota(box,'');
  function paso(dt){
    var W=L.W,GH=Math.min(92,Math.round(L.H*.3)),H=L.H-GH,ar=W/H,vel=0.012+0.007*T;
    if(dt>0){tiempo+=dt;
      E.forEach(function(e){e.a+=e.va*dt;if(e.ocup>0){e.ocup-=dt;if(e.ocup<=0){var dx=Math.cos(e.a),dy=Math.sin(e.a);Pr.push({x:e.x+dx*0.06,y:e.y+dy*0.06*ar,vx:dx*0.08,vy:dy*0.08,t:'g'},{x:e.x+dx*0.07,y:e.y+dy*0.08*ar,vx:dx*0.05-dy*0.05,vy:dy*0.05+dx*0.05,t:'f'});cuenta++;}}
        if(e.ok&&T>42&&Math.random()<(T-42)*0.03*dt)e.ok=false;});
      S.forEach(function(s){s.vx+=gauss()*vel*dt*6;s.vy+=gauss()*vel*dt*6;s.vx*=0.9;s.vy*=0.9;var sp=Math.hypot(s.vx,s.vy),mx=vel*1.6;if(sp>mx){s.vx*=mx/sp;s.vy*=mx/sp;}
        s.x+=s.vx*dt;s.y+=s.vy*dt*ar;if(s.x<0.02||s.x>0.98)s.vx*=-1;if(s.y<0.04||s.y>0.96)s.vy*=-1;s.x=Math.max(0.02,Math.min(0.98,s.x));s.y=Math.max(0.04,Math.min(0.96,s.y));});
      Pr.forEach(function(p){p.vx+=gauss()*vel*dt*6;p.vy+=gauss()*vel*dt*6;p.vx*=0.92;p.vy*=0.92;p.x+=p.vx*dt;p.y+=p.vy*dt*ar;if(p.x<0.02||p.x>0.98)p.vx*=-1;if(p.y<0.04||p.y>0.96)p.vy*=-1;p.x=Math.max(0.02,Math.min(0.98,p.x));p.y=Math.max(0.04,Math.min(0.96,p.y));});
      if(Pr.length>140)Pr.splice(0,Pr.length-140);
      for(var i=S.length-1;i>=0;i--){var s=S[i];for(var k=0;k<E.length;k++){var e=E[k];if(!e.ok||e.ocup>0)continue;var dxs=(s.x-e.x)*W,dys=(s.y-e.y)*H,dd=Math.hypot(dxs,dys),Rr=Math.min(W,H)*0.075,dang=Math.atan2(dys,dxs)-e.a;dang=Math.atan2(Math.sin(dang),Math.cos(dang));
        if(dd<Rr*1.3&&Math.abs(dang)<0.95){S.splice(i,1);e.ocup=0.45;break;}}}
      if(!serie.length||tiempo-serie[serie.length-1][0]>0.5){serie.push([tiempo,cuenta]);if(serie.length>40)serie.shift();}}
    ctx.clearRect(0,0,W,L.H);ctx.fillStyle='#f0fdf4';ctx.fillRect(0,0,W,H);
    var R=Math.min(W,H)*0.075;
    E.forEach(function(e){var x=e.x*W,y=e.y*H;ctx.save();ctx.translate(x,y);ctx.rotate(e.a);ctx.beginPath();
      if(R3D.img(ctx,e.ok?'enzima':'desnaturalizada',-R*1.22,-R*1.25,R*2.3,R*2.5,{c:e.ok?(e.ocup>0?'#7c3aed':'#8b5cf6'):'#a8a29e'})){ctx.beginPath();}
      else if(e.ok){ctx.moveTo(0,0);ctx.arc(0,0,R,0.45,PI2-0.45);ctx.closePath();ctx.fillStyle=e.ocup>0?'#7c3aed':'#8b5cf6';}
      else{for(var t=0;t<=PI2+0.01;t+=0.3){var rr=R*(0.75+0.25*Math.sin(t*5+1));ctx.lineTo(Math.cos(t)*rr,Math.sin(t)*rr);}ctx.fillStyle='#a8a29e';}
      ctx.fill();if(e.ocup>0){R3D.bola(ctx,R*0.5,-5,6.5,'#16a34a');R3D.bola(ctx,R*0.5,6,6.5,'#eab308');}
      ctx.restore();});
    S.forEach(function(s){var x=s.x*W,y=s.y*H;R3D.bola(ctx,x-5,y,6.5,'#16a34a');R3D.bola(ctx,x+5,y,6.5,'#eab308');});
    Pr.forEach(function(p){R3D.bola(ctx,p.x*W,p.y*H,5.5,p.t==='g'?'#16a34a':'#eab308');});
    // gráfica de productos en el tiempo
    /* va debajo, en su propia franja: nunca tapa una enzima */
    var gw=W-2,gh=GH-26,gx=1,gy=H+6;ctx.fillStyle='#fff';ctx.fillRect(gx,gy,gw,gh+18);ctx.strokeStyle='#cbd5e1';ctx.strokeRect(gx,gy,gw,gh+18);
    ctx.fillStyle='#0d2d42';ctx.font='800 14px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText('Sacarosas hidrolizadas: '+cuenta,gx+8,gy+17);
    if(serie.length>1){var t0=serie[0][0],t1=serie[serie.length-1][0],c0=serie[0][1],c1v=Math.max(c0+1,serie[serie.length-1][1]);ctx.strokeStyle='#7c3aed';ctx.lineWidth=2;ctx.beginPath();
      serie.forEach(function(p,i){var x=gx+6+(p[0]-t0)/Math.max(1e-3,t1-t0)*(gw-12),y=gy+gh+12-(p[1]-c0)/(c1v-c0)*(gh-14);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});ctx.stroke();ctx.lineWidth=1;}
    var act=E.filter(function(e){return e.ok;}).length,rap=0;if(serie.length>4){var a=serie[Math.max(0,serie.length-17)],b=serie[serie.length-1];rap=(b[1]-a[1])/(b[0]-a[0]);}
    msg.innerHTML='Sacarasas activas: <b>'+act+' de '+E.length+'</b> · rapidez en el modelo ≈ <b>'+coma(rap,1)+'</b> sacarosas por segundo. '+(T<15?'En frío las moléculas se mueven despacio y chocan poco con el sitio activo.':T<30?'A esta temperatura las enzimas funcionan, pero más despacio que a 37 °C.':T<=42?'Cerca de 37 °C (la temperatura del cuerpo) las enzimas trabajan bien.':act<E.length?'Por encima de unos 42 °C las enzimas se <b>desnaturalizan</b> (en gris): pierden la forma de su sitio activo y ya no funcionan, aunque las moléculas se muevan más rápido. Pulsa «Enzimas nuevas» para empezar de nuevo.':'A esta temperatura las enzimas empiezan a desnaturalizarse: espera unos segundos y observa.');
  }
  var A=animar(L,paso);botonPausa(A,c1);
};

/* ── 4. Efecto invernadero ───────────────────────────────────────────────
   Fotones de luz solar (amarillos) atraviesan el aire y calientan el suelo.
   El suelo emite infrarrojo (rojo) con una rapidez ∝ T⁴. Las moléculas de
   CO₂ absorben infrarrojo y lo reemiten en cualquier dirección: parte
   vuelve al suelo. Sin CO₂ el modelo se equilibra cerca de −18 °C, la
   temperatura que tendría la Tierra sin efecto invernadero. Es un modelo
   cualitativo: muestra la tendencia, no el valor real de cada año. Con el
   vapor de agua (fijo) y CO₂ de 280 a 420 ppm se calibró para quedar cerca
   de 14–16 °C; sin vapor ni CO₂ se equilibra cerca de −18 °C. */
var TAU_VAPOR=.62,TAU_CO2=.155,VAPOR=22,VEL_INV=2.2,DIV_CO2=20;
SIM.invernadero=function(box){PASOS.modos(box,[['Sigue un solo rayo',invPasos],['Cambia el CO₂ del aire',invLibre]]);};
function invPasos(box){
  var S=256,RO='#b91c1c';
  function co2(g,x,y,v,k){k=k||1;/* se dobla: esa vibración sí absorbe infrarrojo; la de estirarse parejo a los dos lados, no */var d=v?Math.cos(v*62.83)*7:0,o=y+d,q=y-d*.75;g.vara(x-19*k,o,x,q,6*k,'#94a3b8');g.vara(x,q,x+19*k,o,6*k,'#94a3b8');g.bola(x-20*k,o,11*k,'#ef4444');g.bola(x+20*k,o,11*k,'#ef4444');g.bola(x,q,12*k,'#374151');}
  function h2o(g,x,y,k){k=k||1;g.bola(x-11*k,y+9*k,7*k,'#fff');g.bola(x+11*k,y+9*k,7*k,'#fff');g.bola(x,y,11*k,'#ef4444');}
  function fondo(g,cal,sinM){var c=g.ctx,q=c.createLinearGradient(0,0,0,S);q.addColorStop(0,'#cfe8f7');q.addColorStop(1,'#eef8fd');c.fillStyle=q;c.fillRect(0,0,400,S);c.fillStyle=cal?'#fdba74':'#bbf7d0';c.fillRect(0,S,400,54);g.t(cal?'suelo caliente':'suelo',60,S+28,{s:17,c:cal?'#7c2d12':'#14532d',h:0});
    if(!R3D.img(c,'sol',14,6,54,54))g.circ(41,33,24,'#fde047');if(!sinM){co2(g,250,120);h2o(g,350,178);}}
  PASOS(box,{alto:310,alt:'Efecto invernadero siguiendo un solo rayo: luz solar, suelo, infrarrojo y molécula de dióxido de carbono',pasos:[
   {t:'La luz del Sol llega al suelo',d:2.4,f:'La luz solar atraviesa el aire: el CO₂ casi no la absorbe y el vapor de agua absorbe solo una parte. El suelo se calienta.',p:function(u,g){fondo(g,u>.8);var k=g.tr(u,.05,.8);g.fl(66,56,g.mz(66,170,k),g.mz(56,S-2,k),'#ca8a04',6);g.t('luz solar',62,140,{s:18,c:'#854d0e'});
     g.t('CO₂',250,92,{s:18});g.t('vapor de agua (H₂O)',314,212,{s:16});}},
   {t:'El suelo caliente emite infrarrojo',d:2.4,f:'El suelo devuelve esa energía hacia arriba como <b>radiación infrarroja</b>: no se ve, pero se siente como calor.',p:function(u,g){fondo(g,1);var k=g.tr(u,.05,.9);g.onda(170,S-4,g.mz(170,238,k),g.mz(S-4,142,k),RO,4);g.t('infrarrojo',140,196,{s:18,c:RO});g.t('CO₂',250,92,{s:18});}},
   {t:'El CO₂ absorbe el infrarrojo',d:2.6,f:'La molécula de CO₂ toma esa energía y <b>vibra</b> más: se dobla una y otra vez. El vapor de agua (H₂O) también absorbe infrarrojo.',p:function(u,g){fondo(g,1,1);h2o(g,350,178);co2(g,250,120,u||.0001);[34,42].forEach(function(r,i){g.circ(250,120,r+Math.sin(u*30+i)*2,null,'rgba(185,28,28,'+(.55-.2*i)+')',2.5);});g.t('se dobla: vibra',250,60,{s:20,c:RO});g.t('CO₂',178,120,{s:18});}},
   {t:'El CO₂ lo emite otra vez',d:3,f:'Lo emite en <b>cualquier dirección</b>: a veces hacia el espacio y a veces de vuelta hacia el suelo.',p:function(u,g){fondo(g,1);var a=g.tr(u,.05,.45),b=g.tr(u,.5,.95);g.onda(256,106,g.mz(256,300,a),g.mz(106,14,a),RO,4);g.a(g.tr(u,.3,.45),function(){g.t('hacia el espacio',212,30,{s:17,c:RO});});
     g.onda(240,136,g.mz(240,196,b),g.mz(136,S-4,b),RO,4);g.a(g.tr(u,.75,.95),function(){g.t('de vuelta al suelo',108,200,{s:17,c:RO});});}},
   {t:'Con más CO₂ vuelve más calor',d:3,f:'Si hay más CO₂, más infrarrojo vuelve antes de escapar y el suelo queda más caliente. Compruébalo en «Cambia el CO₂ del aire».',p:function(u,g){fondo(g,1,1);g.ctx.fillStyle='#fff';g.ctx.fillRect(198,0,4,310);g.ctx.fillStyle='#ea580c';g.ctx.fillRect(202,S,198,54);
     g.t('menos CO₂',124,24,{s:18});g.t('más CO₂',300,24,{s:18});[[60,110],[140,150]].forEach(function(p){co2(g,p[0],p[1],0,.75);});[[232,90],[300,72],[366,100],[276,152],[316,138],[372,168]].forEach(function(p){co2(g,p[0],p[1],0,.75);});
     var k=g.tr(u,.2,.9);g.onda(60,128,g.mz(60,46,k),g.mz(128,S-4,k),RO,4);[[232,108,222],[308,156,280],[366,184,344]].forEach(function(p){g.onda(p[0],p[1],g.mz(p[0],p[2],k),g.mz(p[1],S-4,k),RO,4);});
     g.ctx.fillStyle='#fdba74';g.ctx.fillRect(0,S,198,54);g.t('suelo caliente',99,S+28,{s:17,c:'#7c2d12',h:0});g.t('suelo más caliente',301,S+28,{s:17,c:'#fff',h:0});}}
  ]});
}
function invLibre(box){
  var L=lienzo(box,0.62,'Modelo del efecto invernadero: luz solar, infrarrojo y moléculas de CO₂'),ctx=L.ctx;
  var ppm=420,Tk=285,Tp=285,F=[],M=[],V=[],acc=0,acs=0,esc=0,vuelve=0,rate0=16,sol=16;
  for(var iv=0;iv<VAPOR;iv++)V.push({x:(iv+0.5)/VAPOR+rnd(-0.03,0.03),y:rnd(0.55,0.8),ex:0});
  function moleculas(){var n=Math.round(ppm/DIV_CO2);while(M.length<n)M.push({x:rnd(0.04,0.96),y:rnd(0.12,0.7),ex:0,a:rnd(0,PI2)});M.length=n;}
  moleculas();if(M[0]){M[0].x=.24;M[0].y=.36;}V[9].x=.42;V[9].y=.7;
  var c1=fila(box);
  deslizador(c1,'CO₂ en el aire',0,1000,10,ppm,function(x){ppm=x;moleculas();return x+' ppm'+(x===280?' (año 1800)':x===420?' (hoy)':'');});
  var conVapor=true;pildoras(c1,[['si','💧 Con vapor de agua'],['no','Sin vapor de agua']],'si',function(k){conVapor=k==='si';A.dibujar();});
  var bR=el('button',{type:'button',class:'btn-sm'},'↺ Reiniciar contadores');c1.appendChild(bR);bR.addEventListener('click',function(){esc=0;vuelve=0;});
  var msg=nota(box,'');
  function paso(dt){
    var W=L.W,H=L.H,suelo=H*0.84;
    if(dt>0){var k=dt*VEL_INV;
      acs+=sol*k;while(acs>=1){acs--;F.push({x:rnd(0.02,0.98)*W,y:0,vx:0,vy:240,t:'s'});}
      acc+=rate0*Math.pow(Tk/255,4)*k;while(acc>=1){acc--;var an=rnd(-1,1);F.push({x:rnd(0.02,0.98)*W,y:suelo-2,vx:Math.sin(an)*190,vy:-Math.cos(an)*190,t:'i',cd:0});Tk-=0.12;}
      for(var i=F.length-1;i>=0;i--){var f=F[i];f.x+=f.vx*k;f.y+=f.vy*k;if(f.cd)f.cd-=k;
        if(f.x<0)f.x+=W;if(f.x>W)f.x-=W;
        if(f.y>=suelo){Tk+=0.12;if(f.t==='i')vuelve++;F.splice(i,1);continue;}
        if(f.y<0&&f.vy<0){if(f.t==='i')esc++;F.splice(i,1);continue;}
        if(f.t==='i'){
          /* absorción por distancia recorrida (no depende del tamaño de la pantalla ni de la rapidez del equipo) */
          var tau=(conVapor?TAU_VAPOR:0)+TAU_CO2*Math.log(1+ppm/20)*(ppm?1:0);
          if(Math.random()<1-Math.exp(-tau*190*k/suelo)){var gas=!conVapor?M:M.length&&Math.random()>TAU_VAPOR/tau?M:V,cer=null,dm=1e9;
            gas.forEach(function(m){var d=Math.hypot(f.x-m.x*W,f.y-m.y*H);if(d<dm){dm=d;cer=m;}});if(cer)cer.ex=0.4;
            var a=rnd(0,PI2);f.vx=Math.cos(a)*190;f.vy=Math.sin(a)*190;}}}
      M.forEach(function(m){if(m.ex>0)m.ex-=dt;});V.forEach(function(m){if(m.ex>0)m.ex-=dt;});
      Tk=Math.max(200,Math.min(340,Tk));Tp+=(Tk-Tp)*Math.min(1,dt/6);} /* el termómetro muestra el promedio de los últimos segundos: así se ve el efecto del CO₂ y no el azar de cada fotón */
    ctx.clearRect(0,0,W,H);var gr=ctx.createLinearGradient(0,0,0,suelo);gr.addColorStop(0,'#0c4a6e');gr.addColorStop(1,'#7dd3fc');ctx.fillStyle=gr;ctx.fillRect(0,0,W,suelo);
    var tc=Tp-273.15,cs=tc<0?'#bae6fd':tc<20?'#86efac':tc<30?'#fde047':'#fb923c';ctx.fillStyle=cs;ctx.fillRect(0,suelo,W,H-suelo);
    R3D.img(ctx,'sol',W*0.08-20,H*0.07-20,40,40);
    M.forEach(function(m){var x=m.x*W,y=m.y*H,d=m.ex>0?Math.sin(performance.now()/30)*2.5:0;R3D.bola(ctx,x-6,y+d,4.2,'#ef4444');R3D.bola(ctx,x+6,y+d,4.2,'#ef4444');
      R3D.bola(ctx,x,y-d*.75,4.8,'#374151');if(m.ex>0){ctx.strokeStyle='rgba(254,202,202,.9)';ctx.beginPath();ctx.arc(x,y,11,0,PI2);ctx.stroke();}});
    if(conVapor)V.forEach(function(m){var x=m.x*W,y=m.y*H;R3D.bola(ctx,x-6,y+4.5,4,'#ffffff');R3D.bola(ctx,x+6,y+4.5,4,'#ffffff');R3D.bola(ctx,x,y,6,'#ef4444');if(m.ex>0){ctx.strokeStyle='rgba(254,202,202,.9)';ctx.beginPath();ctx.arc(x,y,11,0,PI2);ctx.stroke();}});
    F.forEach(function(f){if(f.t==='s'){ctx.fillStyle='#fde047';ctx.fillRect(f.x-1.5,f.y-5,3,10);}else{ctx.strokeStyle='#f87171';ctx.lineWidth=2;ctx.beginPath();var ang=Math.atan2(f.vy,f.vx);for(var u=0;u<12;u++){var px=f.x-Math.cos(ang)*u,py=f.y-Math.sin(ang)*u+Math.sin(u*1.3)*2;if(u)ctx.lineTo(px,py);else ctx.moveTo(px,py);}ctx.stroke();ctx.lineWidth=1;}});
    ctx.fillStyle='rgba(255,255,255,.92)';ctx.fillRect(W-158,8,150,46);ctx.fillStyle='#0d2d42';ctx.font='800 15px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText('Suelo: '+coma(tc,0)+' °C',W-150,28);
    ctx.font='12px Outfit,sans-serif';ctx.fillText('(según el modelo)',W-150,45);
    ctx.fillStyle='#fff';ctx.font='800 14px Outfit,sans-serif';ctx.fillText('luz solar',W*0.08+24,H*0.07+5);
    function rot(m,t){var x=m.x*W,y=m.y*H;ctx.font='800 14px Outfit,sans-serif';var w=ctx.measureText(t).width+12,xx=x+16+w>W?x-16-w:x+16;ctx.fillStyle='rgba(255,255,255,.94)';ctx.fillRect(xx,y-11,w,22);ctx.fillStyle='#0d2d42';ctx.textAlign='left';ctx.fillText(t,xx+6,y+5);}
    if(M.length)rot(M[0],'CO₂');if(conVapor)rot(V[9],'vapor de agua');
    var tot=esc+vuelve;msg.innerHTML='CO₂: <b>'+ppm+' ppm</b> · del infrarrojo que sale del suelo, '+(tot>20?'<b>'+Math.round(vuelve/tot*100)+' %</b> vuelve al suelo':'…')+'. '+(ppm<40&&!conVapor?'Sin ningún gas de efecto invernadero casi todo el infrarrojo escapa al espacio: el suelo se enfría hasta cerca de −18 °C, la temperatura que tendría la Tierra sin efecto invernadero.':!conVapor?'Solo con CO₂ (sin vapor de agua) el efecto es más débil. El vapor de agua es el gas de efecto invernadero más abundante; el CO₂ que agregamos refuerza el efecto.':'Cada molécula de CO₂ absorbe infrarrojo y lo reemite en cualquier dirección: con más CO₂, más calor vuelve al suelo y la temperatura de equilibrio <b>sube</b>. Espera unos segundos después de mover el control.');
  }
  var A=animar(L,paso);botonPausa(A,c1);
  box._prueba=function(seg){for(var t=0;t<seg;t+=0.05)paso(0.05);return {T:Tk-273.15,prom:Tp-273.15,ppm:ppm,vuelve:vuelve,esc:esc};};
};

/* ── 5. ADN: doble hélice y replicación ─────────────────────────────────
   Modo hélice: la doble hélice gira en 3D (proyección); cada peldaño es un
   par de bases (A−T con 2 puentes de hidrógeno, G−C con 3). Una vuelta
   completa tiene unos 10 pares (3,4 nm). Modo replicación: la hélice se
   «desenrolla» como escalera, la horquilla avanza y cada hebra vieja sirve
   de molde para una nueva (replicación semiconservativa). */
var COLB={A:'#ef4444',T:'#eab308',G:'#16a34a',C:'#2563eb'},COMP={A:'T',T:'A',G:'C',C:'G'};
SIM.adn=function(box){PASOS.modos(box,[['La doble hélice',adnHelice],['Cómo se copia: paso a paso',adnPasos]]);};
/* Replicación por pasos. Hebra vieja de arriba 5′→3′ (de izquierda a derecha) y la de abajo 3′→5′; la horquilla avanza hacia la
   derecha. Toda hebra nueva crece de 5′ a 3′: la de abajo va detrás de la helicasa sin parar y la de arriba, en fragmentos hacia atrás. */
function adnPasos(box){
  var VA='#ea580c',VB='#0e7490',NU='#64748b',cy=160,PO='#15803d',HE='#7c3aed',LI='#be185d';
  var S='ATGCGTACGT',n=S.length,x0=42,esp=(400-2*x0)/(n-1),X=function(i){return x0+i*esp;},F1=6;
  function base(g,x,ya,yb,b){g.caja(x-10,Math.min(ya,yb),20,Math.abs(yb-ya),4,COLB[b]);g.t(b,x,(ya+yb)/2+.5,{s:16,c:b==='T'?'#422006':'#fff',h:0});}
  /* f = cuántos pares están abiertos; ab[i] = bases nuevas de abajo; ar(i) = 0..1 base nueva de arriba */
  function ab(i,f){return Math.max(0,Math.min(1,f-Math.max(0,i)));}
  function yn(k,f){return yv(Math.min(k,Math.max(0,Math.ceil(f)-1)),f);}
  function yv(i,f){return 38+62*(function(t){return t*t*(3-2*t);})(ab(i,f));}
  function escena(g,o){var f=o.f,i,p=[],q=[];
    for(i=-.4;i<n-.55;i+=.1){p.push([X(i),cy-yv(i,f)-4]);q.push([X(i),cy+yv(i,f)+4]);}
    for(i=0;i<n;i++){var d=yv(i,f),b=S[i],c=COMP[b],L=36;base(g,X(i),cy-d,cy-d+L,b);base(g,X(i),cy+d-L,cy+d,c);
      var na=o.arriba?o.arriba(i):0,nb=o.abajo?o.abajo(i):0;
      (function(i,b,c,d){g.a(na,function(){var y=cy-d+L+2+(1-na)*14;base(g,X(i),y,y+L,c);});g.a(nb,function(){var y=cy+d-L-2+(1-nb)*-14;base(g,X(i),y-L,y,b);});})(i,b,c,d);}
    R3D.tubo(g.ctx,p,9,VA);R3D.tubo(g.ctx,q,9,VB);
    /* esqueleto de las hebras nuevas: un tramo por fragmento */
    (o.tramosAr||[]).forEach(function(t){if(t[1]-t[0]<.02)return;var r=[];for(var k=t[0];k<=t[1]+.001;k+=.1)r.push([X(k),cy-yn(k,f)+80]);R3D.tubo(g.ctx,r,8,NU);});
    (o.tramosAb||[]).forEach(function(t){if(t[1]-t[0]<.02)return;var r=[];for(var k=t[0];k<=t[1]+.001;k+=.1)r.push([X(k),cy+yn(k,f)-80]);R3D.tubo(g.ctx,r,8,NU);});
    var dI=yv(0,f),dD=yv(n-1,f);g.t('5′',13,cy-dI-4,{s:17,c:VA});g.t('3′',387,cy-dD-4,{s:17,c:VA});g.t('3′',13,cy+dI+4,{s:17,c:VB});g.t('5′',387,cy+dD+4,{s:17,c:VB});}
  function enz(g,x,y,w,h,c,a){g.a(a==null?.82:a,function(){if(!R3D.img(g.ctx,'grumo',x-w/2,y-h/2,w,h,{c:c}))g.circ(x,y,h/2,c);});}
  function lleno(i,h){return Math.max(0,Math.min(1,h-i));}
  PASOS(box,{alto:326,alt:'Replicación del ADN paso a paso: helicasa, ADN polimerasa y ADN ligasa',pasos:[
   {t:'Las dos hebras viejas',d:1.6,f:'El ADN, dibujado sin enrollar. A va con T y G va con C. Una hebra va de 5′ a 3′ y la otra al revés.',p:function(u,g){escena(g,{f:0});
     g.a(g.tr(u,.2,.6),function(){g.t('hebra vieja',200,96,{s:18,c:VA});g.t('hebra vieja',200,226,{s:18,c:VB});});
     g.a(g.tr(u,.6,1),function(){g.t('5′ y 3′ son los dos extremos de cada hebra',200,290,{s:15,c:'#475569',w:700});});}},
   {t:'La helicasa abre la hélice',d:2.6,f:'La enzima <b>helicasa</b> rompe los puentes de hidrógeno y separa las dos hebras.',p:function(u,g){var f=g.mz(0,F1,g.tr(u,.05,.95));escena(g,{f:f});var x=X(Math.max(-.2,f-.55));enz(g,x,cy,50,58,HE,.9);
     g.t('helicasa',Math.max(48,x-62),cy,{s:18,c:'#5b21b6'});}},
   {t:'Una hebra se copia sin parar',d:3.4,f:'La <b>ADN polimerasa</b> lee la hebra vieja de abajo y agrega los nucleótidos que le corresponden, siempre detrás de la helicasa.',p:function(u,g){var h=u*F1;
     g.ctx.save();escena(g,{f:F1,abajo:function(i){return i<F1?lleno(i,h):0;},tramosAb:[[-.4,Math.max(-.4,h-.6)]]});g.ctx.restore();enz(g,X(F1-.55),cy,50,58,HE,.45);
     var x=X(Math.min(F1-1,Math.max(0,h-.5)));enz(g,x,232,58,92,PO,.5);g.t('ADN polimerasa: agrega nucleótidos',Math.max(158,x),306,{s:17,c:'#166534'});g.t('5′',15,cy+22,{s:16,c:'#475569'});}},
   {t:'La otra hebra se copia en fragmentos',d:4,f:'La copia nueva solo puede crecer de 5′ a 3′. Por eso, arriba, otra ADN polimerasa avanza en sentido contrario y copia por pedazos.',p:function(u,g){
     var a=Math.min(1,u/.48)*3,b=Math.max(0,(u-.52)/.48)*3;
     escena(g,{f:F1,abajo:function(i){return i<F1?1:0;},tramosAb:[[-.4,F1-.6]],arriba:function(i){return i<3?lleno(2-i,a):i<6?lleno(5-i,b):0;},tramosAr:[[2.4-a*.93,2.4],[5.4-b*.93,5.4]]});
     enz(g,X(F1-.55),cy,50,58,HE,.45);var x=u<.5?X(2-Math.min(2,a)):X(5-Math.min(2,b));enz(g,x,96,58,92,PO,.5);g.t('ADN polimerasa',Math.max(90,x),20,{s:17,c:'#166534'});
     g.a(g.tr(u,.4,.5),function(){g.t('fragmento 1',X(1),163,{s:15,c:'#334155'});});g.a(g.tr(u,.92,1),function(){g.t('fragmento 2',X(3.8),163,{s:15,c:'#334155'});});}},
   {t:'La ADN ligasa une los fragmentos',d:4,f:'La helicasa termina de abrir y se copia lo que falta. La enzima <b>ADN ligasa</b> pega los fragmentos en una sola hebra.',p:function(u,g){
     var f=g.mz(F1,n+.6,g.tr(u,0,.3)),k=g.tr(u,.2,.42)*4,l1=g.tr(u,.5,.68),l2=g.tr(u,.76,.94);
     escena(g,{f:f,abajo:function(i){return i<F1?1:lleno(i-F1,k);},tramosAb:[[-.4,F1-.6+k]],arriba:function(i){return i<F1?1:lleno(n-1-i,k);},tramosAr:[[-.4,2.4],[2.6-l1*.2,5.4],[n-.6-k*.95,n-.6]].concat(l2>.9?[[5,6]]:[])});
     if(u<.3)enz(g,X(Math.min(n,f-.5)),cy,50,58,HE,.5*(1-u/.3));
     if(u>.44){var x=u<.72?X(2.5):g.mz(X(2.5),X(5.5),g.tr(u,.7,.8));enz(g,x,138,44,44,LI,.85);g.t('ADN ligasa',x,172,{s:17,c:'#9d174d'});}}},
   {t:'Dos moléculas iguales',d:2,f:'Cada ADN nuevo tiene <b>una hebra vieja y una nueva</b>: por eso la replicación es <b>semiconservativa</b>.',p:function(u,g){
     escena(g,{f:n+1,abajo:function(){return 1;},arriba:function(){return 1;},tramosAb:[[-.4,n-.6]],tramosAr:[[-.4,n-.6]]});g.t('3′',13,cy-22,{s:17,c:'#475569'});g.t('5′',387,cy-22,{s:17,c:'#475569'});g.t('5′',13,cy+22,{s:17,c:'#475569'});g.t('3′',387,cy+22,{s:17,c:'#475569'});g.a(g.tr(u,.1,.5),function(){
       g.t('hebra vieja',200,32,{s:17,c:VA});g.t('hebra nueva',120,cy-2,{s:17,c:'#334155'});g.t('hebra nueva',290,cy-2,{s:17,c:'#334155'});g.guia(120,cy-11,120,cy-24,'#334155');g.guia(290,cy+10,290,cy+22,'#334155');g.t('hebra vieja',200,288,{s:17,c:VB});});}}
  ]});
  box.appendChild(el('div',{class:'sim-msg'},'<b>Modelo simplificado:</b> una hebra se copia de forma continua y la otra en fragmentos que une la ADN ligasa. En la célula participan más proteínas, como la <b>primasa</b>, que pone un pequeño cebador de ARN donde empieza cada fragmento.'));
}
function adnHelice(box){
  var L=lienzo(box,0.5,'Doble hélice de ADN que gira'),ctx=L.ctx;
  var sec=L.W<480?'ATGCGTACCGAT':'ATGCGTACCGATTGCAGC',rot=0;/* en el celular, menos pares para que las letras quepan */
  var c1=fila(box);
  var inp=el('input',{type:'text',value:sec,maxlength:24,'aria-label':'Secuencia de la hebra 5′→3′',style:'text-transform:uppercase;width:220px;min-height:44px;border:1.5px solid #d0e6f5;border-radius:9px;padding:6px 10px;font-family:JetBrains Mono,monospace'});
  var lab=el('label',{class:'sim-rng'},'<span>Hebra 5′→3′:</span>');lab.appendChild(inp);c1.appendChild(lab);
  inp.addEventListener('input',function(){var v=inp.value.toUpperCase().replace(/[^ATGC]/g,'');if(v.length>=4){sec=v;A.dibujar();}});
  var c2=fila(box);
  var msg=nota(box,'');
  function paso(dt){
    var W=L.W,H=L.H,n=sec.length,mx=46,esp=(W-2*mx)/(n-1),cy=H*0.5;
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#f8fafc';ctx.fillRect(0,0,W,H);
    var nGC=sec.split('').filter(function(b){return b==='G'||b==='C';}).length,ph=sec.split('').reduce(function(s,b){return s+(b==='G'||b==='C'?3:2);},0);
    if(dt>0)rot+=dt*0.9;var R=H*0.3;
      var pts=[];for(var i=0;i<n;i++){var th=i*Math.PI*2/10+rot;pts.push({x:mx+i*esp,y1:cy+R*Math.cos(th),y2:cy-R*Math.cos(th),z:-Math.sin(th)});}
      // peldaños (pares de bases) detrás → delante
      var ord=pts.map(function(p,i){return i;}).sort(function(a,b){return pts[a].z-pts[b].z;});
      /* primero lo que queda atrás, luego los peldaños y al final lo que queda adelante */
      function hebra(k,col,delante){var tr=[];for(var t=0;t<=(n-1)*8;t++){var u=t/8,th=u*Math.PI*2/10+rot,z=(k?1:-1)*Math.sin(th);if((z>=0)===delante)tr.push([mx+u*esp,cy+(k?-1:1)*R*Math.cos(th)]);if((z>=0)!==delante||t===(n-1)*8){if(tr.length>1){if(!delante)ctx.globalAlpha=.6;R3D.tubo(ctx,tr,delante?10:7.5,col);ctx.globalAlpha=1;}tr=[];}}}
      hebra(0,'#ea580c',false);hebra(1,'#0e7490',false);
      ord.forEach(function(i){var p=pts[i],b=sec[i],c=COMP[b],ym=(p.y1+p.y2)/2,sg=p.y1<ym?1:-1;
        R3D.vara(ctx,p.x,p.y1,p.x,ym-sg*1.5,7,COLB[b]);R3D.vara(ctx,p.x,ym+sg*1.5,p.x,p.y2,7,COLB[c]);
        if(Math.abs(p.y1-p.y2)>60){ctx.fillStyle='#0d2d42';ctx.font='800 11px Outfit,sans-serif';ctx.textAlign='center';ctx.fillText(b,p.x+11,(p.y1+ym)/2+4);ctx.fillText(c,p.x+11,(p.y2+ym)/2+4);}});
      hebra(0,'#ea580c',true);hebra(1,'#0e7490',true);
      /* los extremos 5′ y 3′ nunca se montan uno sobre otro, aunque las hebras se crucen ahí */
      var sep=function(a){var d=R*Math.cos(a);return Math.abs(d)<9?(d<0?-9:9):d;},di=sep(rot),dd=sep((n-1)*Math.PI*2/10+rot);
      ctx.fillStyle='#ea580c';ctx.font='800 13px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText('5′',mx-28,cy+di+4);ctx.fillText('3′',W-mx+12,cy+dd+4);
      ctx.fillStyle='#0e7490';ctx.fillText('3′',mx-28,cy-di+4);ctx.fillText('5′',W-mx+12,cy-dd+4);
      msg.innerHTML='Dos hebras <b>antiparalelas</b> (una va de 5′ a 3′ y la otra de 3′ a 5′) enrolladas en una <b>doble hélice</b>; el esqueleto es azúcar (desoxirribosa) y fosfato, y las bases quedan adentro. A siempre con T (2 puentes de hidrógeno) y G con C (3). Esta secuencia: '+n+' pares, '+Math.round(nGC/n*100)+' % de G−C, <b>'+ph+' puentes de hidrógeno</b>. Una vuelta completa tiene unos 10 pares de bases.';
  }
  var A=animar(L,paso);botonPausa(A,c2);
  box._prueba=function(seg){for(var t=0;t<seg;t+=0.05)paso(0.05);return {n:sec.length};};
};

/* ── 6. Síntesis de proteínas: transcripción y traducción ───────────────
   Fase 1 (transcripción): la ARN polimerasa copia la hebra de ADN en ARNm
   (U en vez de T). Fase 2 (traducción): el ribosoma lee el ARNm de 3 en 3
   (codones). Cada ARNt trae su aminoácido y tiene el anticodón
   complementario; en el ribosoma se forma el ENLACE PEPTÍDICO entre la
   cadena que crece y el aminoácido nuevo; el ribosoma avanza un codón y el
   ARNt vacío sale. El codón de parada libera la proteína. Código genético
   estándar completo. */
var CODIGO=(function(){var b='UCAG',aa='FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG',m={},k=0;
  for(var i=0;i<4;i++)for(var j=0;j<4;j++)for(var l=0;l<4;l++)m[b[i]+b[j]+b[l]]=aa[k++];return m;})();
var AA3={A:'Ala',R:'Arg',N:'Asn',D:'Asp',C:'Cys',Q:'Gln',E:'Glu',G:'Gly',H:'His',I:'Ile',L:'Leu',K:'Lys',M:'Met',F:'Phe',P:'Pro',S:'Ser',T:'Thr',W:'Trp',Y:'Tyr',V:'Val'};
var AACOL={M:'#7c3aed',A:'#0891b2',K:'#2563eb',F:'#ea580c',G:'#16a34a',W:'#be185d',L:'#0d9488',S:'#ca8a04',Y:'#9333ea',C:'#65a30d',R:'#1d4ed8',H:'#0369a1',E:'#dc2626',D:'#b91c1c',N:'#a16207',Q:'#c2410c',P:'#475569',T:'#059669',I:'#15803d',V:'#0f766e'};
SIM.traduccion=function(box){PASOS.modos(box,[['Paso a paso',traduccionPasos],['Con otros genes',traduccionLibre]]);};
function traduccionPasos(box){
  var COD='ATGGCTAAATAA',MOL='TACCGATTTATT',ARN='AUGGCUAAAUAA',bw=27,x0=46,CU={A:'#ef4444',T:'#eab308',U:'#eab308',G:'#16a34a',C:'#2563eb'};
  function X(i){return x0+i*bw+bw/2;}
  function ficha(g,l,x,y,al){g.a(al==null?1:al,function(){g.caja(x-12,y-12,24,24,4,CU[l]);g.t(l,x,y+.5,{s:16,h:0,c:l==='T'||l==='U'?'#422006':'#fff'});});}
  /* ── ribosoma ── */
  var Y=256,AA=[['Met','UAC','#7c3aed'],['Ala','CGA','#0e7490'],['Lys','UUU','#2563eb']];
  function XC(k){return x0+(3*k+1.5)*bw;}
  function ribo(g,k){var a=XC(k),x=(a+XC(k+1))/2;g.a(.5,function(){R3D.img(g.ctx,'ribo_mayor',x-108,Y-172,216,170,{c:'#94a3b8'})||g.caja(x-105,Y-165,210,160,60,'#cbd5e1');R3D.img(g.ctx,'ribo_menor',x-98,Y+2,196,34,{c:'#94a3b8'})||g.caja(x-95,Y+4,190,30,14,'#cbd5e1');});}
  function sitios(g,k){g.t('sitio P',XC(k),Y+50,{s:17,c:'#0f4c75'});g.t('la cadena\nque crece',XC(k),Y+69,{s:15,c:'#334155',w:700});g.t('sitio A',XC(k+1),Y+50,{s:17,c:'#9a3412'});g.t('entra el\nARNt nuevo',XC(k+1),Y+69,{s:15,c:'#334155',w:700});}
  function arnm(g,iz){R3D.vara(g.ctx,18,Y+15,392,Y+15,6,'#b45309');for(var i=0;i<12;i++)ficha(g,ARN[i],X(i),Y);g.t('5′',30,Y,{s:16,c:'#92400e'});g.t('3′',385,Y,{s:16,c:'#92400e'});g.t('ARNm',iz?14:392,Y-26,{s:16,c:'#92400e',al:iz?'left':'right'});}
  function arnt(g,k,x,y,al){g.a(al==null?1:al,function(){R3D.vara(g.ctx,x,y-84,x,y-38,9,'#fb7185');R3D.vara(g.ctx,x-28,y-38,x+28,y-38,9,'#fb7185');for(var i=0;i<3;i++)ficha(g,AA[k][1][i],x+(i-1)*bw,y-25);});}
  function aa(g,k,x,y){g.circ(x,y,18,AA[k][2],'#fff',1.5);g.t(AA[k][0],x,y+1,{s:15,c:'#fff',h:0});}/* círculo liso: el brillo de la bola parecía una tilde */
  /* sb: cuánto sube la cola, para que no parezca pegada al ARNt vacío */
  function cadena(g,hasta,x,y,sb){sb=sb||0;function Yc(d){return y-(d+(hasta<2?1:0)>1?sb:0);}for(var i=hasta;i>=0;i--){var d=hasta-i;if(i>0)g.vara(x-d*46,Yc(d),x-(d+1)*46,Yc(d+1),8,'#f59e0b');}for(i=hasta;i>=0;i--)aa(g,i,x-(hasta-i)*46,Yc(hasta-i));}
  var YA=Y-102;
  PASOS(box,{alto:360,alt:'Síntesis de una proteína paso a paso: transcripción y traducción',pasos:[
   {t:'Transcripción: del ADN al ARNm',d:4.4,f:'La <b>ARN polimerasa</b> lee la <b>hebra molde</b> del ADN y arma el ARN mensajero (ARNm). Donde el molde tiene A, pone U.',p:function(u,g){var h=g.mz(-.5,16.5,Math.min(1,u/.97)),i;
     g.t('ADN',12,24,{s:17,al:'left',c:'#334155'});var xl=h<5||h>12?300:95;g.t('hebra codificante',xl,62,{s:16,c:'#475569'});g.t('hebra molde',xl,158,{s:18,c:'#0f4c75'});g.t('ARNm (nuevo)',200,300,{s:18,c:'#92400e'});
     function ab(i){return Math.max(0,1-Math.abs(i-h)/3.4);}
     for(i=0;i<12;i++){var d=g.tr(ab(i),0,.6);ficha(g,COD[i],X(i),96-d*28);ficha(g,MOL[i],X(i),122+d*62+0);}
     var p=[],q=[];for(i=-.6;i<=11.6;i+=.1){var e=g.tr(ab(i),0,.6);p.push([X(i),80-e*28]);q.push([X(i),138+e*62]);}R3D.tubo(g.ctx,p,7,'#94a3b8');R3D.tubo(g.ctx,q,7,'#0f4c75');
     var n=Math.max(0,Math.min(12,Math.floor(h+.6)));for(i=0;i<n;i++){var c=g.tr(ab(i),0,.6);if(i>h-1.2||c>.97)ficha(g,ARN[i],X(i),156,c);else ficha(g,ARN[i],X(i),276,1-c);}if(h>12.6){g.t('5′',30,276,{s:15,c:'#92400e'});g.t('3′',385,276,{s:15,c:'#92400e'});}
     if(h<12){g.a(.4,function(){R3D.img(g.ctx,'grumo',X(h)-52,52,104,160,{c:'#0d9488'});});g.t('ARN polimerasa',Math.max(74,Math.min(326,X(h))),14+0,{s:17,c:'#0f766e'});}
     g.t('5′',14,96,{s:15,c:'#64748b'});g.t('3′',387,96,{s:15,c:'#64748b'});g.t('3′',14,124,{s:15,c:'#0f4c75'});g.t('5′',387,124,{s:15,c:'#0f4c75'});}},
   {t:'El ribosoma empieza en AUG',d:3,f:'El <b>ribosoma</b> lee el ARNm de tres en tres bases: cada trío es un <b>codón</b>. Al codón AUG llega el ARNt que trae metionina (Met).',p:function(u,g){ribo(g,0);arnm(g);sitios(g,0);var k=g.tr(u,.1,.75),y=g.mz(Y-100,Y,k);arnt(g,0,XC(0),y);aa(g,0,XC(0),y-102);
     g.t('ribosoma',330,120,{s:18,c:'#475569'});g.a(g.tr(u,.75,1),function(){g.caja(x0,Y-14,81,28,5,null,'#0d2d42',3);g.t('codón AUG',XC(1)+44,Y-32,{s:16});g.guia(XC(1)-2,Y-32,x0+80,Y-13,'#0d2d42');});}},
   {t:'Entra el siguiente ARNt',d:3,f:'Cada ARNt lleva un <b>anticodón</b> que se une por complementariedad a un codón: CGA (leído de 3′ a 5′) va con GCU. Este ARNt trae alanina (Ala).',p:function(u,g){ribo(g,0);arnm(g);sitios(g,0);arnt(g,0,XC(0),Y);aa(g,0,XC(0),YA);var k=g.tr(u,.05,.75),x=g.mz(330,XC(1),k),y=g.mz(Y-90,Y,k);arnt(g,1,x,y);aa(g,1,x,y-102);
     g.a(g.tr(u,.78,1),function(){g.t('anticodón\n3′-CGA-5′',305,Y-64,{s:17,c:'#be123c'});g.guia(262,Y-50,XC(1)+42,Y-27,'#be123c');});}},
   {t:'Se forma el enlace peptídico',d:3,f:'El ribosoma une Met con Ala: −CO−NH−. La cadena queda colgada del ARNt nuevo y el primero queda vacío.',p:function(u,g){ribo(g,0);arnm(g);sitios(g,0);arnt(g,0,XC(0),Y);arnt(g,1,XC(1),Y);var k=g.tr(u,.15,.6),x=g.mz(XC(0),XC(1)-46,k);if(k>.9)g.vara(x,YA,XC(1),YA,8,'#f59e0b');aa(g,0,x,YA);aa(g,1,XC(1),YA);
     g.a(g.tr(u,.65,1),function(){g.t('enlace peptídico',XC(1)-23,YA-46,{s:18,c:'#b45309'});g.guia(XC(1)-23,YA-36,XC(1)-23,YA-6,'#b45309');});}},
   {t:'El ribosoma avanza un codón',d:3.4,f:'Se corre tres bases. Sale el ARNt vacío, la cadena pasa al sitio P y el sitio A queda libre.',p:function(u,g){var k=g.tr(u,.1,.7);ribo(g,k);arnm(g);arnt(g,0,XC(0)-k*30,Y-k*70,1-k);arnt(g,1,XC(1),Y);cadena(g,1,XC(1),YA);g.a(k>=1?1:0,function(){sitios(g,1);});g.a(1-k,function(){g.t('sale vacío',XC(0)-14,Y-140-k*30,{s:15,c:'#be123c'});});if(k>0&&k<1)g.fl(XC(0),Y+52,XC(1),Y+52,'#475569',5);}},
   {t:'Se repite y la cadena crece',d:3.4,f:'Entra el ARNt con lisina (Lys) y se forma otro enlace peptídico. Así se agrega un aminoácido por cada codón.',p:function(u,g){ribo(g,1);arnm(g);sitios(g,1);arnt(g,1,XC(1),Y);var k=g.tr(u,.05,.5),x=g.mz(380,XC(2),k),y=g.mz(Y-70,Y,k),m=g.tr(u,.6,.95);arnt(g,2,x,y);
     if(m<=0){cadena(g,1,XC(1),YA);aa(g,2,x,y-102);}else{cadena(g,1,g.mz(XC(1),XC(2)-46,m),YA,m*30);if(m>.9)g.vara(XC(2)-46,YA,XC(2),YA,8,'#f59e0b');aa(g,1,g.mz(XC(1),XC(2)-46,m),YA);aa(g,2,XC(2),YA);}}},
   {t:'El codón de parada suelta la proteína',d:3,f:'Ningún ARNt corresponde a UAA: es una <b>señal de parada</b>. Una proteína, el <b>factor de liberación</b>, suelta la cadena, que luego se pliega.',p:function(u,g){ribo(g,2);arnm(g,1);g.caja(x0+9*bw,Y-14,81,28,5,null,'#b91c1c',3);g.t('parada',XC(3),Y+32,{s:18,c:'#b91c1c'});var k=g.tr(u,.25,.9);arnt(g,2,XC(2),Y,1-k*.6);cadena(g,2,XC(2)-k*50,YA-k*70,(1-k)*30);g.a(g.tr(u,.8,1),function(){g.t('Met – Ala – Lys',XC(2)-90,YA-108,{s:19,c:'#0f4c75'});});}}
  ]});
}
function traduccionLibre(box){
  var L=PASOS.hoja(box,330,'Síntesis de proteínas: transcripción del ADN a ARNm y traducción en el ribosoma con ARNt',760),ctx=L.ctx,XI=70;L.W=400;L.H=330;
  var GENES={corto:'ATGGCTAAATTTGGCTGGTAA',insulina:'ATGTTTGTGAACCAACACCTGTGCGGCTCACACCTGGTGTAA',propio:''};
  var adn=GENES.corto,arn='',fase='trans',tt=0,i=0,sub='llega',cad=[],t=0,vel=1,fin=false,flash=0;
  var c1=fila(box);
  pildoras(c1,[['corto','Gen de ejemplo (6 aminoácidos)'],['insulina','Comienzo de la cadena B de la insulina']],'corto',function(k){adn=GENES[k];reiniciar();});
  var inp=el('input',{type:'text',placeholder:'o escribe ADN: ATG…',maxlength:60,'aria-label':'Secuencia de ADN codificante',style:'text-transform:uppercase;width:210px;min-height:44px;border:1.5px solid #d0e6f5;border-radius:9px;padding:6px 10px;font-family:JetBrains Mono,monospace'});
  c1.appendChild(inp);inp.addEventListener('change',function(){var v=inp.value.toUpperCase().replace(/[^ATGC]/g,'');if(v.length>=6){adn=v;reiniciar();}});
  var c2=fila(box);
  deslizador(c2,'Velocidad',0.3,3,0.1,1,function(x){vel=x;return '×'+x.toFixed(1).replace('.',',');});
  var bP=el('button',{type:'button',class:'btn-sm'},'⏭ Siguiente paso');c2.appendChild(bP);
  var bR=el('button',{type:'button',class:'btn-sm'},'↺ Empezar de nuevo');c2.appendChild(bR);bR.addEventListener('click',function(){reiniciar();});
  var msg=el('div',{class:'sim-msg','aria-live':'polite'});L.cv.insertAdjacentElement('afterend',msg);
  function reiniciar(){arn=adn.replace(/T/g,'U');fase='trans';tt=0;i=0;sub='llega';cad=[];t=0;fin=false;flash=0;
    var k=arn.indexOf('AUG');if(k<0){k=0;}inicio=k;A&&A.dibujar();}
  var inicio=0,A=null;
  bP.addEventListener('click',function(){avanzar(true);A.dibujar();});
  function codon(j){return arn.substr(inicio+3*j,3);}
  function avanzar(forzar){
    if(fase==='trans'){tt=arn.length;fase='trad';t=0;return;}
    if(fin)return;
    var cd=codon(i),aa=CODIGO[cd];
    if(sub==='llega'){if(cd.length<3||aa==='*'){sub='para';t=0;return;}sub='enlace';t=0;if(i===0){cad.push(aa);sub='transloca';}else{cad.push(aa);flash=1;}return;}
    if(sub==='enlace'){sub='transloca';t=0;return;}
    if(sub==='transloca'){i++;sub='llega';t=0;return;}
    if(sub==='para'){fin=true;return;}
  }
  function paso(dt){
    var W=L.W,H=L.H;
    if(dt>0){t+=dt*vel;flash=Math.max(0,flash-dt*1.2);
      if(fase==='trans'){tt+=dt*vel*8;if(tt>=arn.length+4)avanzar();}
      else if(!fin&&t>1.1)avanzar();}
    L.limpia('#f8fafc');
    var nb=Math.max(arn.length,21),bw=17,ym=H*0.74;ctx.save();
    // desplazamiento para que el ribosoma quede a la vista
    var off=fase==='trans'?XI-20+Math.max(0,(tt-19)*17):0;if(fase==='trad'){var xr=XI+(inicio+3*i)*bw;off=Math.max(0,xr-W/1.35*0.42);}
    // ADN arriba (solo en transcripción) y ARNm abajo
    ctx.font='700 11px JetBrains Mono,monospace';ctx.textAlign='center';
    if(fase==='trans'){ctx.fillStyle='#334155';ctx.font='800 15px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText('ADN: hebra codificante',20,H*0.24-9);ctx.fillText('hebra molde (la que se lee)',20,H*0.24+64);ctx.fillText('ARNm que se va formando',20,ym+42);
      for(var k=0;k<adn.length;k++){var x=XI+k*bw-off;ctx.fillStyle='#e2e8f0';ctx.fillRect(x,H*0.24,bw-2,22);ctx.fillStyle=COLB[adn[k]];ctx.font='800 12px JetBrains Mono,monospace';ctx.textAlign='center';ctx.fillText(adn[k],x+bw/2-1,H*0.24+15);ctx.fillStyle='#dbeafe';ctx.fillRect(x,H*0.24+24,bw-2,22);ctx.fillStyle=COLB[COMP[adn[k]]];ctx.fillText(COMP[adn[k]],x+bw/2-1,H*0.24+39);}
      var hecho=Math.min(arn.length,Math.floor(tt));for(k=0;k<hecho;k++){x=XI+k*bw-off;ctx.fillStyle='#fef3c7';ctx.fillRect(x,ym,bw-2,22);ctx.fillStyle=arn[k]==='U'?'#ca8a04':COLB[arn[k]];ctx.fillText(arn[k],x+bw/2-1,ym+15);}
      var xp=XI+hecho*bw-off;ctx.globalAlpha=.62;R3D.img(ctx,'grumo',xp-44,34,88,H*0.8,{c:'#0d9488'});ctx.globalAlpha=1;
      ctx.fillStyle='#0f766e';ctx.font='800 15px Outfit,sans-serif';ctx.textAlign='center';ctx.fillText('ARN polimerasa',Math.max(70,Math.min(330,xp)),22);
      msg.innerHTML='<b>1 · Transcripción</b> (en el núcleo): la <b>ARN polimerasa</b> lee la hebra molde y arma el <b>ARN mensajero</b>: queda igual a la hebra codificante, pero con <b>U (uracilo)</b> en lugar de T. Luego el ARNm sale al citoplasma, donde están los ribosomas.';
      ctx.restore();return;}
    // ARNm con codones (escena ampliada ×1,35 desde abajo)
    var K=1.3;ctx.save();ctx.translate(0,H*0.97);ctx.scale(K,K);ctx.translate(0,-H*0.97);
    for(var k=0;k<arn.length;k++){var x=XI+k*bw-off;if(x<-bw||x>W)continue;var j=Math.floor((k-inicio)/3),enC=k>=inicio;
      ctx.fillStyle=enC&&j%2===0?'#fef3c7':'#fde68a';if(!enC)ctx.fillStyle='#f1f5f9';ctx.fillRect(x,ym,bw-1,22);ctx.fillStyle=arn[k]==='U'?'#ca8a04':COLB[arn[k]];ctx.font='800 12px JetBrains Mono,monospace';ctx.textAlign='center';ctx.fillText(arn[k],x+bw/2,ym+15);}
    ctx.fillStyle='#334155';ctx.font='700 11px Outfit,sans-serif';ctx.textAlign='left';ctx.font='800 12px Outfit,sans-serif';if(i===0)ctx.fillText('ARNm',6,ym+15);
    // ribosoma sobre los sitios P (codón i−1) y A (codón i)
    var pP=XI+(inicio+3*(i-1))*bw-off,pA=XI+(inicio+3*i)*bw-off,mov=sub==='transloca'?Math.min(1,t)*3*bw:0;
    var rx=(sub==='transloca'?pP+mov:pP)+1.5*bw;
    ctx.globalAlpha=.55;R3D.img(ctx,'ribo_mayor',rx+1.5*bw-4.3*bw,ym-96,8.6*bw,94,{c:'#94a3b8'});R3D.img(ctx,'ribo_menor',rx+1.5*bw-3.9*bw,ym+16,7.8*bw,30,{c:'#94a3b8'});ctx.globalAlpha=1;
    ctx.fillStyle='#334155';ctx.font='800 12px Outfit,sans-serif';ctx.textAlign='center';ctx.fillText('ribosoma',rx+1.5*bw,ym+56);
    if(sub!=='transloca'){if(i>0)ctx.fillText('sitio P',pP+1.5*bw,ym+36);ctx.fillText(i>0?'sitio A':'sitio P',pA+1.5*bw,ym+36);}
    // ARNt
    function arnt(xc,cd,aa,y,lleno){var anti=cd.split('').map(function(b){return {A:'U',U:'A',G:'C',C:'G'}[b];}).join('');
      R3D.img(ctx,'arnt',xc-17,y-37,34,40,{c:'#fca5a5'});
      ctx.fillStyle='#7f1d1d';ctx.font='800 10px JetBrains Mono,monospace';ctx.fillText(anti,xc,y-4);ctx.font='9px Outfit,sans-serif';ctx.fillText('ARNt',xc,y-20);
      if(lleno){R3D.bola(ctx,xc,y-48,13,AACOL[aa]||'#64748b');ctx.font='800 9px Outfit,sans-serif';ctx.lineWidth=5;ctx.strokeStyle=AACOL[aa]||'#64748b';ctx.strokeText(AA3[aa]||aa,xc,y-43);ctx.lineWidth=1;ctx.fillStyle='#fff';ctx.fillText(AA3[aa]||aa,xc,y-43);}}
    var cdA=codon(i),aaA=CODIGO[cdA];
    if(i>0&&sub!=='transloca'){arnt(pP+1.5*bw,codon(i-1),CODIGO[codon(i-1)],ym-2,false);}
    if(sub==='llega'&&cdA.length===3&&aaA!=='*'){var yd=ym-2-Math.max(0,1-t)*90;arnt(pA+1.5*bw,cdA,aaA,yd,true);}
    if(sub==='enlace'||sub==='transloca'){var xA=sub==='transloca'?rx:pA+1.5*bw;arnt(xA,i===0&&sub==='transloca'?codon(0):cdA,aaA,ym-2,false);
      if(sub==='transloca'&&i>0){var xs=pP+1.5*bw,ys=ym-2-Math.min(1,t)*80;ctx.globalAlpha=1-Math.min(1,t);arnt(xs,codon(i-1),'',ys,false);ctx.globalAlpha=1;}}
    // cadena de aminoácidos (encima del ARNt del sitio que corresponde)
    var xa=(sub==='enlace'||sub==='transloca')?(sub==='transloca'?rx:pA+1.5*bw):(i>0?pP+1.5*bw:pA+1.5*bw),ya=ym-50;
    for(var q=cad.length-1,m=0;q>=0;q--,m++){var cx=xa-m*22,cyy=ya-m*11;if(q>0){var fl=q===cad.length-1&&flash>0;R3D.vara(ctx,cx-22,cyy-11,cx,cyy,fl?8:5,fl?'#f59e0b':'#94a3b8');}
      R3D.bola(ctx,cx,cyy,12,AACOL[cad[q]]||'#64748b');ctx.font='800 9px Outfit,sans-serif';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle=AACOL[cad[q]]||'#64748b';ctx.strokeText(AA3[cad[q]],cx,cyy+3);ctx.lineWidth=1;ctx.fillStyle='#fff';ctx.fillText(AA3[cad[q]],cx,cyy+3);}
    if(flash>0){ctx.globalAlpha=flash;ctx.fillStyle='#b45309';ctx.font='800 12px Outfit,sans-serif';ctx.textAlign='center';ctx.fillText('¡enlace peptídico! −CO−NH−',xa-9,ya-30);ctx.globalAlpha=1;}
    ctx.restore();
    // tabla de lo leído: codón → anticodón → aminoácido
    var leidos=Math.min(i+(sub==='llega'?0:1),Math.floor((arn.length-inicio)/3));ctx.fillStyle='rgba(255,255,255,.95)';ctx.strokeStyle='#cbd5e1';var tw=206,tx0=W-tw-10;ctx.fillRect(tx0,10,tw,22+Math.min(3,leidos)*16);ctx.strokeRect(tx0,10,tw,22+Math.min(3,leidos)*16);
    ctx.fillStyle='#0d2d42';ctx.font='800 10px Outfit,sans-serif';ctx.textAlign='left';ctx.font='800 11px Outfit,sans-serif';ctx.fillText('codón',tx0+10,25);ctx.fillText('anticodón',tx0+62,25);ctx.fillText('aminoácido',tx0+134,25);
    for(var r=Math.max(0,leidos-3);r<leidos;r++){var cr=codon(r),ar=cr.split('').map(function(b){return {A:'U',U:'A',G:'C',C:'G'}[b];}).join(''),yy=25+16*(r-Math.max(0,leidos-3)+1);ctx.font='700 13px JetBrains Mono,monospace';ctx.fillStyle='#92400e';ctx.fillText(cr,tx0+12,yy);ctx.fillStyle='#b91c1c';ctx.fillText(ar,tx0+72,yy);ctx.fillStyle=AACOL[CODIGO[cr]]||'#0d2d42';ctx.fillText(CODIGO[cr]==='*'?'parada':AA3[CODIGO[cr]],tx0+146,yy);}
    
    ctx.restore();
    var prot=cad.map(function(a){return AA3[a];}).join('–');
    var txt={llega:cdA.length<3?'El ribosoma llega al final del ARNm.':i===0?'<b>2 · Inicio de la traducción:</b> el ribosoma se une al ARNm en el codón <b>AUG</b> (inicio). Llega el primer ARNt, con el anticodón <b>UAC</b>, trayendo <b>metionina (Met)</b>.':'<b>Llega un ARNt</b> al sitio A: su anticodón <b>'+cdA.split('').map(function(b){return {A:'U',U:'A',G:'C',C:'G'}[b];}).join('')+'</b> es complementario del codón <b>'+cdA+'</b>, así que trae <b>'+(AA3[aaA]||'—')+'</b>.',
      enlace:'<b>Se forma el enlace peptídico:</b> el ribosoma une el −COOH del último aminoácido de la cadena con el −NH₂ del aminoácido nuevo: −CO−NH− (una amida). La cadena pasa al ARNt del sitio A.',
      transloca:i===0?'<b>Todo listo para empezar:</b> el ARNt con Met queda en el sitio <b>P</b>. El sitio <b>A</b> está libre para el siguiente ARNt.':'<b>El ribosoma avanza un codón</b> (3 bases). El ARNt que quedó vacío sale y el sitio A queda libre para el siguiente.',para:cdA.length<3?'<b>Se acabó el ARNm</b> y no apareció un codón de parada (UAA, UAG o UGA). Agrégalo a tu secuencia.':'<b>Codón de parada ('+cdA+'):</b> no hay ARNt para él. Un factor de liberación suelta la cadena.'}[sub];
    msg.innerHTML=(fin?'✅ <b>Proteína terminada:</b> '+prot+' ('+cad.length+' aminoácidos unidos por '+Math.max(0,cad.length-1)+(cad.length===2?' enlace peptídico':' enlaces peptídicos')+'). Luego la cadena se pliega y adquiere su forma 3D.':txt)+(prot&&!fin?'<br>Cadena: <b>'+prot+'</b>':'');
  }
  A=animar(L,paso);botonPausa(A,c2);reiniciar();
  box._prueba=function(seg){for(var s=0;s<seg;s+=0.05)paso(0.05);return {fase:fase,fin:fin,prot:cad.map(function(a){return AA3[a];}).join('-')};};
};

/* ── 7. ¿Cómo limpia un jabón? Micelas ───────────────────────────────────
   Moléculas de jabón: cabeza iónica (−COO⁻, se atrae con el agua) y cola de
   hidrocarburo (apolar, se mete en la grasa). Se pegan a la mancha de grasa
   con la cola hacia adentro; cuando la rodean y se agita, la grasa se
   desprende como una MICELA (gota de grasa envuelta en jabón) que el
   enjuague se lleva. Sin jabón, el agua sola no quita la grasa. */
SIM.jabon=function(box){PASOS.modos(box,[['Paso a paso',jabonPasos],['Lava tú la tela',jabonLibre]]);};
function jabonPasos(box){
  var AZ='#2563eb',GR='#facc15',N=12;
  function mol(g,x,y,a,k){/* cabeza en x,y; la cola sale hacia el ángulo a+π */
    var ta=a+Math.PI,p=[[x,y]];for(var u=1;u<=6;u++)p.push([x+Math.cos(ta)*u*6*k+Math.cos(ta+1.571)*(u%2?3:-3)*k,y+Math.sin(ta)*u*6*k+Math.sin(ta+1.571)*(u%2?3:-3)*k]);R3D.tubo(g.ctx,p,4.4*k,'#475569');g.bola(x,y,8*k,AZ);}
  function fondo(g,agua){var c=g.ctx,q=c.createLinearGradient(0,0,0,276);q.addColorStop(0,'#e6f5fe');q.addColorStop(1,'#c7e7f9');c.fillStyle=q;c.fillRect(0,0,400,276);
    c.fillStyle='#c4b5fd';c.fillRect(0,276,400,34);for(var x=0;x<400;x+=210)R3D.img(c,'tela',x,276,212,34);g.t('tela',34,293,{s:16,c:'#2e1065'});if(agua)g.t('agua',34,20,{s:16,c:'#0369a1'});}
  function grasa(g,x,y,r,s){if(!R3D.img(g.ctx,'grumo',x-r*1.05,y-r*1.07,r*2.1,r*2.15,{c:GR}))g.bola(x,y,r,GR);if(s!==0)g.t('grasa',x,y,{s:17,c:'#713f12',h:'rgba(254,240,138,.9)'});}
  /* ángulo de cada jabón alrededor de la grasa: primero arriba; al soltarse se reparten en todo el círculo */
  function ang(i,k){var arriba=-Math.PI*(.06+.88*i/(N-1)),todo=-Math.PI*.5+(i-(N-1)/2)*(2*Math.PI/N);return arriba+(todo-arriba)*k;}
  var R=46;
  /* llega: cuántos jabones ya entraron; sale: 0 pegada a la tela, 1 suelta */
  function escena(g,cx,cy,llega,sale){var dentro=[];
    for(var i=0;i<N;i++){var o=[5,8,2,10,0,6,3,9,1,11,4,7].indexOf(i),k=g.tr(llega,o,o+1.6),a=ang(N-1-i,sale),fx=cx+Math.cos(a)*(R+17),fy=cy+Math.sin(a)*(R+17),x0=30+i*31,y0=44+(i%3)*24;
      var x=g.mz(x0,fx,k),y=g.mz(y0,fy,k),b=g.mz(-1.571,a,k);mol(g,x,y,b,.86);if(k>.6)dentro.push([x,y,b,(k-.6)*1.1]);}
    grasa(g,cx,cy,R*.93,0);/* las colas se transparentan: están dentro de la grasa */dentro.forEach(function(m){g.a(m[3],function(){mol(g,m[0],m[1],m[2],.86);});});g.t('grasa',cx,cy+3,{s:16,c:'#713f12',h:'rgba(254,240,138,.9)'});}
  PASOS(box,{alto:310,alt:'Cómo limpia el jabón, paso a paso: las colas entran en la grasa, la rodean y se forma una micela que el agua arrastra',pasos:[
   {t:'Una molécula de jabón tiene dos partes',d:2.2,f:'La <b>cabeza</b> tiene carga y se atrae con el agua. La <b>cola</b> es una cadena de hidrocarburo, sin carga, y se atrae con la grasa.',p:function(u,g){
     var c=g.ctx;c.fillStyle='#dff1fd';c.fillRect(0,0,150,310);c.fillStyle='#fef9c3';c.fillRect(150,0,250,310);g.t('AGUA',75,26,{s:17,c:'#0369a1',h:0});g.t('GRASA',275,26,{s:17,c:'#854d0e',h:0});
     var p=[[92,150]];for(var i=1;i<=13;i++)p.push([92+i*20,150+(i%2?11:-11)]);R3D.tubo(c,p,13,'#475569');g.circ(82,150,29,AZ,'#1e3a8a',2);g.t('−COO⁻',82,150,{s:15,c:'#fff',h:AZ});
     g.a(g.tr(u,.15,.4),function(){g.t('cabeza',75,208,{s:20,c:'#1d4ed8'});g.t('se atrae\ncon el agua',75,232,{s:16,c:'#1e3a8a',w:700});});
     g.a(g.tr(u,.55,.8),function(){g.t('cola de hidrocarburo',272,208,{s:20,c:'#334155'});g.t('se atrae con la grasa',272,232,{s:16,c:'#334155',w:700});});
     g.a(g.tr(u,.8,1),function(){g.t('el Na⁺ queda\nsuelto en el agua',75,278,{s:15,c:'#334155',w:700});});}},
   {t:'Las colas entran en la grasa',d:3,f:'La cola apolar se mezcla con la grasa, que también es apolar. La cabeza se queda afuera, en el agua.',p:function(u,g){fondo(g,1);escena(g,200,232,u*5.6,0);
     g.a(g.tr(u,.8,1),function(){g.t('cola: dentro\nde la grasa',330,196,{s:16,c:'#334155'});g.guia(290,206,236,214,'#334155');g.t('cabeza: en el agua',85,150,{s:16,c:'#1d4ed8'});g.guia(120,161,160,184,'#1d4ed8');});}},
   {t:'El jabón rodea la grasa',d:2.8,f:'Llegan más moléculas de jabón y cubren toda la mancha: colas hacia adentro, cabezas hacia afuera.',p:function(u,g){fondo(g,1);escena(g,200,232,5.6+u*8,0);}},
   {t:'Al frotar, la grasa se suelta de la tela',d:2.8,f:'La grasa queda dentro de una bolita envuelta en jabón: una <b>micela</b>. Por fuera solo hay cabezas, así que puede quedar suspendida en el agua.',p:function(u,g){fondo(g,1);var k=g.tr(u,.1,.85),s=Math.sin(u*28)*6*(1-u);escena(g,200+s,232-k*92,20,k);
     g.a(g.tr(u,.8,1),function(){g.t('micela',322,96,{s:20,c:'#0f4c75'});g.guia(292,102,266,118,'#0f4c75');});}},
   {t:'El agua se lleva la micela',d:3,f:'Al enjuagar, el agua arrastra la micela con la grasa adentro. La tela queda limpia.',p:function(u,g){fondo(g,1);var k=g.tr(u,.15,1);[60,140,214].forEach(function(y){g.a(.55,function(){g.fl(20+u*30,y,90+u*30,y,'#0284c7',4);});});
     escena(g,200+k*118,140,20,1);g.a(g.tr(u,.7,1),function(){g.t('tela limpia',130,258,{s:18,c:'#166534'});});}}
  ]});
}
function jabonLibre(box){
  var L=lienzo(box,0.56,'Moléculas de jabón que rodean una mancha de grasa y forman micelas'),ctx=L.ctx;
  var J=[],G=[],nj=50,agita=0,enjuaga=0,quitada=0,total=0;
  var W0=0,H0=0;
  function iniciar(){var W=L.W,H=L.H;W0=W;H0=H;J=[];G=[];quitada=0;
    [[0.25,0.86,26],[0.55,0.87,22],[0.8,0.86,24]].forEach(function(g){G.push({x:g[0]*W,y:g[1]*H,r:g[2],pegadas:0,suelta:false,vx:0,vy:0,fuera:false});});total=G.length;
    for(var k=0;k<nj;k++)J.push({x:Math.random()*W,y:Math.random()*H*0.6+H*0.08,a:Math.random()*PI2,vx:0,vy:0,g:null,ang:0});}
  var c1=fila(box);
  deslizador(c1,'Jabón',0,80,5,nj,function(x){nj=x;return x+' moléculas';});
  var bA=el('button',{type:'button',class:'btn-sm prim'},'🌀 Agitar (lavar)');c1.appendChild(bA);bA.addEventListener('click',function(){agita=3;A.play();});
  var bE=el('button',{type:'button',class:'btn-sm'},'🚿 Enjuagar');c1.appendChild(bE);bE.addEventListener('click',function(){enjuaga=6;A.play();});
  var bR=el('button',{type:'button',class:'btn-sm'},'↺ Ropa sucia otra vez');c1.appendChild(bR);bR.addEventListener('click',function(){iniciar();});
  c1.querySelector('input').addEventListener('change',function(){iniciar();});
  var msg=nota(box,'');
  function paso(dt){
    var W=L.W,H=L.H,tela=H*0.9;
    if(W!==W0||H!==H0){if(W0>0&&H0>0){var ex=W/W0,ey=H/H0;G.concat(J).forEach(function(o){o.x*=ex;o.y*=ey;});W0=W;H0=H;}else iniciar();}
    if(dt>0){agita=Math.max(0,agita-dt);enjuaga=Math.max(0,enjuaga-dt);
      J.forEach(function(j){if(j.g){var g=j.g;j.x=g.x+Math.cos(j.ang)*(g.r+14);j.y=g.y+Math.sin(j.ang)*(g.r+14);j.a=j.ang;return;}
        j.vx+=gauss()*90*dt+(agita>0?Math.sin(j.y/30)*120*dt:0);j.vy+=gauss()*90*dt;
        // las colas apolares «buscan» la grasa: atracción suave hacia la mancha más cercana que todavía tenga espacio
        var obj=null,dmin=400;G.forEach(function(g){if(g.fuera||g.pegadas>=Math.round(g.r/3)+1)return;var d=Math.hypot(j.x-g.x,j.y-g.y);if(d<dmin){dmin=d;obj=g;}});
        if(obj&&nj>0){j.vx+=(obj.x-j.x)/dmin*140*dt;j.vy+=(obj.y-obj.r*0.6-j.y)/dmin*140*dt;}j.vx*=0.95;j.vy*=0.95;j.x+=j.vx*dt;j.y+=j.vy*dt;j.a+=gauss()*2*dt;
        if(enjuaga>0)j.x+=160*dt;if(j.x<0)j.x+=W;if(j.x>W)j.x-=W;j.y=Math.max(10,Math.min(tela-6,j.y));
        G.forEach(function(g){if(j.g||g.fuera)return;var d=Math.hypot(j.x-g.x,j.y-g.y);if(d<g.r+26){var an=Math.atan2(j.y-g.y,j.x-g.x);if(!g.suelta&&an>0.2&&an<Math.PI-0.2)return;j.g=g;j.ang=an;g.pegadas++;}});});
      G.forEach(function(g){if(g.fuera)return;var lim=Math.round(g.r/3);
        if(!g.suelta&&g.pegadas>=lim&&agita>0){g.suelta=true;g.vy=-40;var mias=J.filter(function(j){return j.g===g;});mias.forEach(function(j,k){j.ang=k*PI2/mias.length;});}
        if(g.suelta){g.vx+=gauss()*40*dt+(agita>0?Math.sin(g.y/40)*60*dt:0);g.vy+=(-10+gauss()*40)*dt;g.vx*=0.97;g.vy*=0.97;g.x+=g.vx*dt+(enjuaga>0?170*dt:0);g.y=Math.max(g.r+16,Math.min(tela-g.r-20,g.y+g.vy*dt));
          if(g.x>W+g.r+20){g.fuera=true;quitada++;J=J.filter(function(j){return j.g!==g;});}}});}
    ctx.clearRect(0,0,W,H);var ga=ctx.createLinearGradient(0,0,0,tela);ga.addColorStop(0,'#e6f5fe');ga.addColorStop(1,'#bfe3f8');ctx.fillStyle=ga;ctx.fillRect(0,0,W,tela);
    if(R3D.lista('tela')){for(var tx=0,tw=(H-tela)*6.24;tx<W;tx+=tw-2)R3D.img(ctx,'tela',tx,tela,tw,H-tela);}else{ctx.fillStyle='#c4b5fd';ctx.fillRect(0,tela,W,H-tela);}ctx.fillStyle='#2e1065';ctx.font='700 11px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText('tela',8,H-6);
    G.forEach(function(g){if(g.fuera)return;if(!R3D.img(ctx,'grumo',g.x-g.r*1.05,g.y-g.r*1.07,g.r*2.1,g.r*2.15,{c:'#facc15'}))R3D.bola(ctx,g.x,g.y,g.r,'#facc15');ctx.fillStyle='#854d0e';ctx.font='700 10px Outfit,sans-serif';ctx.textAlign='center';if(g.suelta){ctx.fillText('micela',g.x,g.y-2);ctx.fillText('con grasa',g.x,g.y+9);}else ctx.fillText('grasa',g.x,g.y+3);});
    J.forEach(function(j){var hx=j.x,hy=j.y,ta=j.a+Math.PI,co=[[hx,hy]];for(var u=1;u<=5;u++)co.push([hx+Math.cos(ta)*u*3.6+Math.cos(ta+Math.PI/2)*(u%2?2:-2),hy+Math.sin(ta)*u*3.6+Math.sin(ta+Math.PI/2)*(u%2?2:-2)]);R3D.tubo(ctx,co,3.4,'#475569');
      R3D.bola(ctx,hx,hy,6,'#2563eb');});
    ctx.fillStyle='#0d2d42';ctx.font='800 15px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText('Grasa quitada: '+quitada+' de '+total,8,18);
    
    var suel=G.filter(function(g){return g.suelta&&!g.fuera;}).length;
    msg.innerHTML=nj===0?'Sin jabón, el agua no puede quitar la grasa: el agua es polar y la grasa apolar, así que no se mezclan aunque agites.':
      quitada===total?'✅ <b>¡Ropa limpia!</b> Cada gota de grasa salió envuelta en jabón (una <b>micela</b>): las colas apolares adentro, con la grasa, y las cabezas iónicas afuera, hacia el agua.':
      suel?'Se formaron <b>micelas</b>: la grasa quedó envuelta en jabón y ya flota en el agua. Pulsa <b>Enjuagar</b> para que el agua se las lleve.':
      'Las <b>colas</b> (líneas grises) se meten en la grasa y las <b>cabezas</b> (bolitas azules) quedan hacia el agua. Cuando la mancha está rodeada, <b>agita</b> para despegarla de la tela.';
  }
  var A=animar(L,paso);botonPausa(A,c1);iniciar();
  box._prueba=function(seg,acc){if(acc==='agita')agita=3;if(acc==='enjuaga')enjuaga=6;for(var s=0;s<seg;s+=0.05)paso(0.05);return {quitada:quitada,total:total,pegadas:G.map(function(g){return g.pegadas;})};};
};

function iniciar(){document.querySelectorAll('.sim[data-sim]').forEach(function(b){if(b.dataset.listo)return;b.dataset.listo='1';var f=SIM[b.dataset.sim];if(f)try{f(b);}catch(e){b.innerHTML='<p>No se pudo iniciar la simulación.</p>';if(window.console)console.error(e);}});}
function empezar(){conR3D(iniciar);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',empezar);else empezar();
window.SIM4=SIM;
})();
