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
  o.size=function(){var dpr=Math.min(window.devicePixelRatio||1,2),full=box.classList.contains('en-pantalla'),w=full?Math.max(280,Math.min(box.clientWidth-40,1500,Math.round((window.innerHeight-150)/ratio))):Math.max(280,Math.min(box.clientWidth||640,900));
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

/* ── 1. Dos átomos de hidrógeno que se acercan ───────────────────────────
   Arriba: la nube electrónica, con la densidad (φA ± φB)² de dos orbitales
   1s (radio de Bohr 53 pm), dibujada con puntos al azar. Abajo: la curva
   de energía potencial. Enlazante: curva de Morse del H₂ (De = 436 kJ/mol,
   Re = 74 pm). Antienlazante: curva repulsiva aproximada. Al «soltar», los
   núcleos se mueven con la fuerza −dE/dR: el H₂ queda vibrando cerca de
   74 pm; con el orbital antienlazante los átomos se separan. */
SIM.enlaceH2=function(box){
  var L=lienzo(box,0.78,'Dos átomos de hidrógeno: nube electrónica arriba y curva de energía abajo'),ctx=L.ctx;
  var modo='enl',R=220,v=0,libre=false,arr=false,a0=53,De=436,Re=74,am=0.0194;
  function E(r){return modo==='enl'?De*(Math.pow(1-Math.exp(-am*(r-Re)),2)-1):De*0.95*Math.exp(-0.0125*(r-Re));}
  var c1=fila(box);
  pildoras(c1,[['enl','σ enlazante (φA + φB)'],['anti','σ* antienlazante (φA − φB)']],'enl',function(k){modo=k;v=0;A.dibujar();});
  var c2=fila(box);
  var rg=deslizador(c2,'Distancia entre núcleos',40,320,1,R,function(x){if(!libre)R=x;return Math.round(R)+' pm';});
  rg.addEventListener('input',function(){libre=false;v=0;R=+rg.value;A.dibujar();});
  var bS=el('button',{type:'button',class:'btn-sm prim'},'🫳 Soltar los átomos');c2.appendChild(bS);
  bS.addEventListener('click',function(){libre=true;v=0;A.play();});
  var msg=nota(box,'');
  L.cv.addEventListener('pointerdown',function(e){var p=L.pos(e),s=escala();if(Math.abs(p.x-(L.W/2+R/2*s))<26&&p.y<L.H*0.5){arr=true;libre=false;v=0;L.cv.setPointerCapture(e.pointerId);}});
  L.cv.addEventListener('pointermove',function(e){if(!arr)return;var p=L.pos(e),s=escala();R=Math.max(40,Math.min(320,(p.x-L.W/2)*2/s));rg.value=Math.round(R);rg.nextSibling.textContent=Math.round(R)+' pm';A.dibujar();});
  L.cv.addEventListener('pointerup',function(){arr=false;});
  function escala(){return L.W*0.8/420;}
  function dens(x,y,xa,xb){var ra=Math.hypot(x-xa,y),rb=Math.hypot(x-xb,y),fa=Math.exp(-ra/a0),fb=Math.exp(-rb/a0);var p=modo==='enl'?fa+fb:fa-fb;return p;}
  function paso(dt){
    if(libre&&dt>0){var h=0.5,sub=6;for(var i=0;i<sub;i++){var F=-(E(R+h)-E(R-h))/(2*h);v+=F/0.012*dt/sub;v*=Math.exp(-0.35*dt/sub);R+=v*dt/sub;
      if(R<38){R=38;v=Math.abs(v);}if(R>320){R=320;v=0;libre=false;}}rg.value=Math.round(R);rg.nextSibling.textContent=Math.round(R)+' pm';}
    var W=L.W,H=L.H,s=escala(),cx=W/2,cy=H*0.25,xa=-R/2,xb=R/2;
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle='#f8fbff';ctx.fillRect(0,0,W,H*0.5);
    // nube: puntos al azar con probabilidad ∝ ψ²
    var max=modo==='enl'?Math.pow(1+Math.exp(-R/a0),2):1,n=0,t=0;
    while(n<950&&t<24000){t++;var x=rnd(-R/2-170,R/2+170),y=rnd(-140,140),p=dens(x,y,xa,xb);if(Math.random()*max<p*p){n++;
      ctx.fillStyle=modo==='enl'?'rgba(26,110,168,.6)':(p>0?'rgba(220,38,38,.5)':'rgba(180,83,9,.55)');ctx.fillRect(cx+x*s-1.3,cy+y*s*0.6-1.3,2.6,2.6);}}
    if(modo==='anti'){ctx.strokeStyle='#0d2d42';ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(cx,cy-70);ctx.lineTo(cx,cy+70);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle='#991b1b';ctx.font='700 11px Outfit,sans-serif';ctx.textAlign='center';ctx.fillText('nodo: sin electrones',cx,cy+84);}
    [xa,xb].forEach(function(xn,i){R3D.bola(ctx,cx+xn*s,cy,11,'#1f4a68');ctx.fillStyle='#fff';ctx.font='800 10px Outfit,sans-serif';ctx.textAlign='center';ctx.fillText('H',cx+xn*s,cy+3.5);
      if(i===1&&!libre){ctx.strokeStyle='rgba(13,45,66,.35)';ctx.beginPath();ctx.arc(cx+xn*s,cy,15,0,PI2);ctx.stroke();}});
    ctx.fillStyle='#0d2d42';ctx.font='600 11px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText('Arrastra el núcleo de la derecha o usa el control',10,16);
    // curva de energía
    var gx=50,gy=H*0.56,gw=W-70,gh=H*0.4-18,Rmin=30,Rmax=330,Emin=-480,Emax=520,X=function(r){return gx+(r-Rmin)/(Rmax-Rmin)*gw;},Y=function(e){return gy+(Emax-e)/(Emax-Emin)*gh;};
    ctx.strokeStyle='#cbd5e1';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(gx,Y(0));ctx.lineTo(gx+gw,Y(0));ctx.stroke();
    ctx.strokeStyle='#64748b';ctx.beginPath();ctx.moveTo(gx,gy);ctx.lineTo(gx,gy+gh);ctx.lineTo(gx+gw,gy+gh);ctx.stroke();
    ctx.fillStyle='#475569';ctx.font='10px Outfit,sans-serif';ctx.textAlign='right';[-400,0,400].forEach(function(e){ctx.fillText(String(e),gx-4,Y(e)+3);});
    ctx.textAlign='center';[50,100,150,200,250,300].forEach(function(r){ctx.fillText(r,X(r),gy+gh+12);});
    ctx.fillText('distancia entre núcleos (pm)',gx+gw/2,gy+gh+24);
    ctx.save();ctx.translate(12,gy+gh/2);ctx.rotate(-Math.PI/2);ctx.fillText('energía (kJ/mol)',0,0);ctx.restore();
    ctx.strokeStyle=modo==='enl'?'#1a6ea8':'#dc2626';ctx.lineWidth=2.5;ctx.beginPath();
    for(var r=Rmin;r<=Rmax;r+=2){var e=Math.max(Emin,Math.min(Emax,E(r)));if(r===Rmin)ctx.moveTo(X(r),Y(e));else ctx.lineTo(X(r),Y(e));}ctx.stroke();
    var eR=E(R);R3D.bola(ctx,X(R),Y(Math.max(Emin,Math.min(Emax,eR))),8,'#f59e0b');
    if(modo==='enl'){ctx.setLineDash([3,4]);ctx.strokeStyle='#94a3b8';ctx.beginPath();ctx.moveTo(X(Re),Y(-De));ctx.lineTo(X(Re),gy+gh);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#1a6ea8';ctx.textAlign='left';ctx.fillText('mínimo: 74 pm, −436 kJ/mol',X(Re)+6,Y(-De)+4);}
    msg.innerHTML='R = <b>'+Math.round(R)+' pm</b> · energía ≈ <b>'+Math.round(eR)+' kJ/mol</b>. '+(modo==='enl'
      ?(eR<-300?'Los electrones se concentran <b>entre</b> los núcleos y los atraen a los dos: la energía es mínima cerca de 74 pm. Si sueltas los átomos ahí, quedan <b>vibrando</b>: es el enlace H−H.':R<60?'Demasiado cerca: los núcleos se repelen y la energía sube.':'Acércalos o suéltalos: la energía baja al formarse el enlace.')
      :'Con el orbital antienlazante la energía es siempre mayor que la de los átomos separados (0): los electrones se alejan del centro (nodo) y los núcleos se repelen. Suéltalos: <b>se separan</b>.');
  }
  var A=animar(L,paso);botonPausa(A,c2);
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
  var L=lienzo(box,0.62,'Moléculas de un líquido que se atraen; al calentar, algunas escapan al vapor'),ctx=L.ctx;
  var SUST={propano:{e:0.45,c:'#64748b',n:'Propano (London)',hb:false},etanal:{e:0.8,c:'#b45309',n:'Etanal (dipolo-dipolo)',hb:false},etanol:{e:1.25,c:'#1a6ea8',n:'Etanol (puentes de H)',hb:true},agua:{e:1.6,c:'#0891b2',n:'Agua (puentes de H)',hb:true}};
  var sk='etanal',T0=0.55,Lx=22,Ly=14,N=64,P=[],g=0.12,rc=2.4;
  function iniciar(){P=[];var k=0;for(var j=0;k<N;j++)for(var i=0;i<10&&k<N;i++,k++)P.push({x:2+i*1.12+(j%2)*0.5,y:Ly-1-j*1.0,vx:gauss()*0.4,vy:gauss()*0.4});}
  iniciar();
  var c1=fila(box);pildoras(c1,Object.keys(SUST).map(function(k){return [k,SUST[k].n];}),sk,function(k){sk=k;iniciar();hist=[];A.dibujar();});
  var c2=fila(box);
  deslizador(c2,'Temperatura',0.2,1.4,0.05,T0,function(x){T0=x;return x<0.4?'fría':x<0.8?'tibia':x<1.1?'caliente':'muy caliente';});
  var bR=el('button',{type:'button',class:'btn-sm'},'↺ Reiniciar');c2.appendChild(bR);bR.addEventListener('click',function(){iniciar();A.dibujar();});
  var msg=nota(box,'');var hist=[];
  function fuerzas(){var e=SUST[sk].e,n=P.length,i,j;for(i=0;i<n;i++){P[i].ax=0;P[i].ay=g;}
    for(i=0;i<n;i++)for(j=i+1;j<n;j++){var dx=P[j].x-P[i].x,dy=P[j].y-P[i].y,r2=dx*dx+dy*dy;if(r2>rc*rc)continue;if(r2<0.64)r2=0.64;
      var s6=1/(r2*r2*r2),f=24*e*(2*s6*s6-s6)/r2;dx*=f;dy*=f;P[i].ax-=dx;P[i].ay-=dy;P[j].ax+=dx;P[j].ay+=dy;}}
  function paso(dt){
    if(dt>0){var sub=Math.round(dt/0.004);sub=Math.max(2,Math.min(14,sub));var h=0.004*1.6;fuerzas();
      for(var k=0;k<sub;k++){P.forEach(function(p){p.vx+=p.ax*h/2;p.vy+=p.ay*h/2;p.x+=p.vx*h;p.y+=p.vy*h;
          if(p.x<0.5){p.x=0.5;p.vx=Math.abs(p.vx);}if(p.x>Lx-0.5){p.x=Lx-0.5;p.vx=-Math.abs(p.vx);}if(p.y<0.5){p.y=0.5;p.vy=Math.abs(p.vy);}if(p.y>Ly-0.5){p.y=Ly-0.5;p.vy=-Math.abs(p.vy);}});
        fuerzas();var ke=0;P.forEach(function(p){p.vx+=p.ax*h/2;p.vy+=p.ay*h/2;var v=p.vx*p.vx+p.vy*p.vy;if(v>40){var c=Math.sqrt(40/v);p.vx*=c;p.vy*=c;}ke+=p.vx*p.vx+p.vy*p.vy;});
        var T=ke/(2*P.length),lam=Math.sqrt(1+0.02*(T0/Math.max(T,1e-3)-1));P.forEach(function(p){p.vx*=lam;p.vy*=lam;});}}
    var W=L.W,H=L.H,s=Math.min(W/Lx,H/Ly),ox=(W-Lx*s)/2,oy=(H-Ly*s)/2,su=SUST[sk];
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#f8fbff';ctx.fillRect(ox,oy,Lx*s,Ly*s);    var vapor=0,vec=P.map(function(){return 0;});
    for(var i=0;i<P.length;i++)for(var j=i+1;j<P.length;j++){var dx=P[j].x-P[i].x,dy=P[j].y-P[i].y,r=Math.hypot(dx,dy);if(r<1.6){vec[i]++;vec[j]++;
      if(su.hb&&r<1.25){ctx.strokeStyle='rgba(26,110,168,.6)';ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(ox+P[i].x*s,oy+P[i].y*s);ctx.lineTo(ox+P[j].x*s,oy+P[j].y*s);ctx.stroke();ctx.setLineDash([]);}}}
    P.forEach(function(p,i){var vap=vec[i]<2;if(vap)vapor++;R3D.bola(ctx,ox+p.x*s,oy+p.y*s,s*0.5,vap?'#fbbf24':su.c);});R3D.marco(ctx,ox+4,oy+4,Lx*s-8,Ly*s-8,4);
    var pct=Math.round(vapor/P.length*100);hist.push(pct);if(hist.length>120)hist.shift();var prom=Math.round(hist.reduce(function(a,b){return a+b;},0)/hist.length);
    ctx.fillStyle='#0d2d42';ctx.font='700 12px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText('En el vapor: '+prom+' %',ox+14,oy+22);
    ctx.fillStyle='#b45309';ctx.font='11px Outfit,sans-serif';ctx.fillText('● amarillo = molécula que escapó al vapor',ox+14,oy+38);
    msg.innerHTML='<b>'+su.n+'</b>: '+(su.hb?'las líneas punteadas son puentes de hidrógeno entre moléculas vecinas; ':'')+'a la misma temperatura, cuanto más fuerte es la atracción, <b>menos</b> moléculas escapan al vapor: hay que calentar más para hervir. Compara las cuatro sustancias a la misma temperatura y espera unos 20 segundos en cada una.';
  }
  var A=animar(L,paso);botonPausa(A,c2);
};

/* ── 3. Enzimas en acción ────────────────────────────────────────────────
   Enzimas (con un sitio activo en forma de muesca) y moléculas de sacarosa
   que se mueven al azar. Si una sacarosa entra al sitio activo de una enzima
   activa, se hidroliza en glucosa + fructosa. La temperatura acelera el
   movimiento (más choques), pero por encima de unos 42 °C las enzimas se
   desnaturalizan poco a poco y pierden el sitio activo. Modelo cualitativo. */
SIM.enzima=function(box){
  var L=lienzo(box,0.6,'Enzimas que rompen sacarosa en glucosa y fructosa; la temperatura cambia la rapidez'),ctx=L.ctx;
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
    var W=L.W,H=L.H,ar=W/H,vel=0.012+0.007*T;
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
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#f0fdf4';ctx.fillRect(0,0,W,H);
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
    var gw=Math.min(170,W*0.34),gh=60,gx=W-gw-10,gy=10;ctx.fillStyle='rgba(255,255,255,.92)';ctx.fillRect(gx,gy,gw,gh+18);ctx.strokeStyle='#cbd5e1';ctx.strokeRect(gx,gy,gw,gh+18);
    ctx.fillStyle='#0d2d42';ctx.font='700 10px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText('Sacarosas hidrolizadas: '+cuenta,gx+6,gy+12);
    if(serie.length>1){var t0=serie[0][0],t1=serie[serie.length-1][0],c0=serie[0][1],c1v=Math.max(c0+1,serie[serie.length-1][1]);ctx.strokeStyle='#7c3aed';ctx.lineWidth=2;ctx.beginPath();
      serie.forEach(function(p,i){var x=gx+6+(p[0]-t0)/Math.max(1e-3,t1-t0)*(gw-12),y=gy+gh+12-(p[1]-c0)/(c1v-c0)*(gh-6);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});ctx.stroke();ctx.lineWidth=1;}
    var act=E.filter(function(e){return e.ok;}).length,rap=0;if(serie.length>4){var a=serie[Math.max(0,serie.length-17)],b=serie[serie.length-1];rap=(b[1]-a[1])/(b[0]-a[0]);}
    msg.innerHTML='Sacarasas activas: <b>'+act+' de '+E.length+'</b> · rapidez ≈ <b>'+coma(rap,1)+'</b> sacarosas por segundo. '+(T<15?'En frío las moléculas se mueven despacio y chocan poco con el sitio activo.':T<30?'A esta temperatura las enzimas funcionan, pero más despacio que a 37 °C.':T<=42?'Cerca de 37 °C (la temperatura del cuerpo) las enzimas trabajan bien.':act<E.length?'Por encima de unos 42 °C las enzimas se <b>desnaturalizan</b> (en gris): pierden la forma de su sitio activo y ya no funcionan, aunque las moléculas se muevan más rápido. Pulsa «Enzimas nuevas» para empezar de nuevo.':'A esta temperatura las enzimas empiezan a desnaturalizarse: espera unos segundos y observa.');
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
SIM.invernadero=function(box){
  var L=lienzo(box,0.62,'Modelo del efecto invernadero: luz solar, infrarrojo y moléculas de CO₂'),ctx=L.ctx;
  var ppm=420,Tk=285,Tp=285,F=[],M=[],V=[],acc=0,acs=0,esc=0,vuelve=0,rate0=16,sol=16;
  for(var iv=0;iv<VAPOR;iv++)V.push({x:(iv+0.5)/VAPOR+rnd(-0.03,0.03),y:rnd(0.55,0.8),ex:0});
  function moleculas(){var n=Math.round(ppm/DIV_CO2);while(M.length<n)M.push({x:rnd(0.04,0.96),y:rnd(0.12,0.7),ex:0,a:rnd(0,PI2)});M.length=n;}
  moleculas();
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
    M.forEach(function(m){var x=m.x*W,y=m.y*H,d=m.ex>0?Math.sin(performance.now()/30)*2.5:0;R3D.bola(ctx,x-6-d*.6,y,4.2,'#ef4444');R3D.bola(ctx,x+6+d*.6,y,4.2,'#ef4444');
      R3D.bola(ctx,x,y,4.8,'#374151');if(m.ex>0){ctx.strokeStyle='rgba(254,202,202,.9)';ctx.beginPath();ctx.arc(x,y,11,0,PI2);ctx.stroke();}});
    if(conVapor)V.forEach(function(m){var x=m.x*W,y=m.y*H;R3D.bola(ctx,x-6,y+4.5,4,'#ffffff');R3D.bola(ctx,x+6,y+4.5,4,'#ffffff');R3D.bola(ctx,x,y,6,'#ef4444');if(m.ex>0){ctx.strokeStyle='rgba(254,202,202,.9)';ctx.beginPath();ctx.arc(x,y,11,0,PI2);ctx.stroke();}});
    F.forEach(function(f){if(f.t==='s'){ctx.fillStyle='#fde047';ctx.fillRect(f.x-1.5,f.y-5,3,10);}else{ctx.strokeStyle='#f87171';ctx.lineWidth=2;ctx.beginPath();var ang=Math.atan2(f.vy,f.vx);for(var u=0;u<12;u++){var px=f.x-Math.cos(ang)*u,py=f.y-Math.sin(ang)*u+Math.sin(u*1.3)*2;if(u)ctx.lineTo(px,py);else ctx.moveTo(px,py);}ctx.stroke();ctx.lineWidth=1;}});
    ctx.fillStyle='rgba(255,255,255,.92)';ctx.fillRect(W-158,8,150,46);ctx.fillStyle='#0d2d42';ctx.font='800 15px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText('Suelo: '+coma(tc,0)+' °C',W-150,28);
    ctx.font='10px Outfit,sans-serif';ctx.fillText('(temperatura del modelo)',W-150,44);
    ctx.fillStyle='#fff';ctx.font='700 11px Outfit,sans-serif';ctx.fillText('☀ luz solar',W*0.08+22,H*0.07+4);
    ctx.fillStyle='#fff';ctx.font='10px Outfit,sans-serif';ctx.fillText('CO₂: carbono gris y 2 oxígenos rojos · vapor de agua: oxígeno rojo y 2 hidrógenos blancos',8,suelo-6);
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
SIM.adn=function(box){
  var L=lienzo(box,0.5,'Doble hélice de ADN que gira; se puede ver como escalera y replicar'),ctx=L.ctx;
  var sec='ATGCGTACCGATTGCAGC',rot=0,modo='helice',hor=0,nuevas=0,girar=true;
  var c1=fila(box);pildoras(c1,[['helice','🧬 Doble hélice 3D'],['replica','🪜 Replicación']],modo,function(k){modo=k;hor=0;nuevas=0;A.play();});
  var inp=el('input',{type:'text',value:sec,maxlength:24,'aria-label':'Secuencia de la hebra 5′→3′',style:'text-transform:uppercase;width:220px;min-height:44px;border:1.5px solid #d0e6f5;border-radius:9px;padding:6px 10px;font-family:JetBrains Mono,monospace'});
  var lab=el('label',{class:'sim-rng'},'<span>Hebra 5′→3′:</span>');lab.appendChild(inp);c1.appendChild(lab);
  inp.addEventListener('input',function(){var v=inp.value.toUpperCase().replace(/[^ATGC]/g,'');if(v.length>=4){sec=v;hor=0;nuevas=0;A.dibujar();}});
  var c2=fila(box);
  var bR=el('button',{type:'button',class:'btn-sm prim'},'▶ Replicar');c2.appendChild(bR);bR.addEventListener('click',function(){modo='replica';hor=0;nuevas=0;c1.querySelectorAll('.seg button').forEach(function(x){x.classList.toggle('on',x.dataset.k==='replica');});A.play();});
  var msg=nota(box,'');
  function paso(dt){
    var W=L.W,H=L.H,n=sec.length,mx=46,esp=(W-2*mx)/(n-1),cy=H*0.5;
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#f8fafc';ctx.fillRect(0,0,W,H);
    var nGC=sec.split('').filter(function(b){return b==='G'||b==='C';}).length,ph=sec.split('').reduce(function(s,b){return s+(b==='G'||b==='C'?3:2);},0);
    if(modo==='helice'){if(dt>0)rot+=dt*0.9;var R=H*0.3;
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
    }else{
      if(dt>0){hor=Math.min(n,hor+dt*1.6);nuevas=Math.floor(hor);}
      var yA=cy-H*0.32,yB=cy+H*0.32,gap=H*0.1,f=hor;
      for(var i=0;i<n;i++){var x=mx+i*esp,b=sec[i],c=COMP[b];
        if(i>=f){ // aún cerrada: escalera
          var y1=cy-gap*1.4,y2=cy+gap*1.4;vb(x,y1,cy-1,b);vb(x,cy+1,y2,c);riel(x,y1-4,'#ea580c');riel(x,y2+4,'#0e7490');
          etq(b,x+7,y1+12);etq(c,x+7,y2-4);}
        else{ // abierta: dos hélices hijas
          var hn=i<nuevas;
          vb(x,yA,yA+gap-1,b);riel(x,yA-4,'#ea580c');etq(b,x+7,yA+12);
          if(hn){vb(x,yA+gap+1,yA+2*gap,c);riel(x,yA+2*gap+4,'#94a3b8');etq(c,x+7,yA+2*gap-3);}
          vb(x,yB-gap+1,yB,c);riel(x,yB+4,'#0e7490');etq(c,x+7,yB-4);
          if(hn){vb(x,yB-2*gap,yB-gap-1,b);riel(x,yB-2*gap-4,'#94a3b8');etq(b,x+7,yB-2*gap+12);}
          ctx.lineWidth=1;}}
      if(f<n){var xf=mx+f*esp;R3D.img(ctx,'enzima',xf-26,cy-27,49,54,{c:'#7c3aed'});ctx.fillStyle='#5b21b6';ctx.font='700 10px Outfit,sans-serif';ctx.textAlign='center';ctx.fillText('helicasa',xf-4,cy+42);}
      ctx.fillStyle='#334155';ctx.font='10px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText('naranja/azul oscuro = hebras viejas · gris = hebras nuevas',8,H-8);
      msg.innerHTML=f<n?'La <b>helicasa</b> rompe los puentes de hidrógeno y abre la doble hélice. La <b>ADN polimerasa</b> lee cada hebra vieja y agrega nucleótidos complementarios (A frente a T, G frente a C).':'<b>Replicación terminada:</b> hay dos moléculas de ADN idénticas y cada una tiene una hebra vieja y una nueva. Por eso se dice que la replicación es <b>semiconservativa</b>. Así, cada célula hija recibe una copia exacta de la información.';
    }
    function vb(x,a,b,k){R3D.vara(ctx,x,a,x,b,7,COLB[k]);}
    function riel(x,y,c){R3D.vara(ctx,x-esp/2-.3,y,x+esp/2+.3,y,8,c);}
    function etq(t,x,y){ctx.fillStyle='#0d2d42';ctx.font='800 10px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText(t,x,y);}
  }
  var A=animar(L,paso);botonPausa(A,c2);
  box._prueba=function(seg){for(var t=0;t<seg;t+=0.05)paso(0.05);return {hor:hor,modo:modo};};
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
SIM.traduccion=function(box){
  var L=lienzo(box,0.62,'Síntesis de proteínas: transcripción del ADN a ARNm y traducción en el ribosoma con ARNt'),ctx=L.ctx;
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
  var msg=nota(box,'');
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
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#f8fafc';ctx.fillRect(0,0,W,H);
    var nb=Math.max(arn.length,21),bw=Math.min(30,(W-40)/Math.min(nb,22)),ym=H*0.74;ctx.save();
    // desplazamiento para que el ribosoma quede a la vista
    var off=0;if(fase==='trad'){var xr=20+(inicio+3*i)*bw;off=Math.max(0,xr-W/1.35*0.42);}
    // ADN arriba (solo en transcripción) y ARNm abajo
    ctx.font='700 11px JetBrains Mono,monospace';ctx.textAlign='center';
    if(fase==='trans'){ctx.fillStyle='#334155';ctx.font='700 11px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText('ADN (hebra codificante)',20,H*0.2);ctx.fillText('ARNm que se va formando',20,ym+38);
      for(var k=0;k<adn.length;k++){var x=20+k*bw-off;ctx.fillStyle='#e2e8f0';ctx.fillRect(x,H*0.24,bw-2,22);ctx.fillStyle=COLB[adn[k]];ctx.font='800 12px JetBrains Mono,monospace';ctx.textAlign='center';ctx.fillText(adn[k],x+bw/2-1,H*0.24+15);}
      var hecho=Math.min(arn.length,Math.floor(tt));for(k=0;k<hecho;k++){x=20+k*bw-off;ctx.fillStyle='#fef3c7';ctx.fillRect(x,ym,bw-2,22);ctx.fillStyle=arn[k]==='U'?'#ca8a04':COLB[arn[k]];ctx.fillText(arn[k],x+bw/2-1,ym+15);}
      var xp=20+hecho*bw-off;ctx.globalAlpha=.62;R3D.img(ctx,'grumo',xp-44,(H*0.24+ym)/2+10-H*0.31,88,H*0.62,{c:'#0d9488'});ctx.globalAlpha=1;
      ctx.fillStyle='#0f766e';ctx.font='700 10px Outfit,sans-serif';ctx.fillText('ARN polimerasa',xp,H*0.2-8);
      msg.innerHTML='<b>1 · Transcripción</b> (en el núcleo): la <b>ARN polimerasa</b> copia el gen en una molécula de <b>ARN mensajero</b>. Es la misma secuencia de la hebra codificante, pero con <b>U (uracilo)</b> en lugar de T. Luego el ARNm sale al citoplasma, donde están los ribosomas.';
      return;}
    // ARNm con codones (escena ampliada ×1,35 desde abajo)
    var K=1.35;ctx.save();ctx.translate(0,H*0.97);ctx.scale(K,K);ctx.translate(0,-H*0.97);
    for(var k=0;k<arn.length;k++){var x=20+k*bw-off;if(x<-bw||x>W)continue;var j=Math.floor((k-inicio)/3),enC=k>=inicio;
      ctx.fillStyle=enC&&j%2===0?'#fef3c7':'#fde68a';if(!enC)ctx.fillStyle='#f1f5f9';ctx.fillRect(x,ym,bw-1,22);ctx.fillStyle=arn[k]==='U'?'#ca8a04':COLB[arn[k]];ctx.font='800 12px JetBrains Mono,monospace';ctx.textAlign='center';ctx.fillText(arn[k],x+bw/2,ym+15);}
    ctx.fillStyle='#334155';ctx.font='700 11px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText('ARNm  5′ →',4,ym+40);
    // ribosoma sobre los sitios P (codón i−1) y A (codón i)
    var pP=20+(inicio+3*(i-1))*bw-off,pA=20+(inicio+3*i)*bw-off,mov=sub==='transloca'?Math.min(1,t)*3*bw:0;
    var rx=(sub==='transloca'?pP+mov:pP)+1.5*bw;
    ctx.globalAlpha=.55;R3D.img(ctx,'ribo_mayor',rx+1.5*bw-4.3*bw,ym-96,8.6*bw,94,{c:'#94a3b8'});R3D.img(ctx,'ribo_menor',rx+1.5*bw-3.9*bw,ym+16,7.8*bw,30,{c:'#94a3b8'});ctx.globalAlpha=1;
    ctx.fillStyle='#475569';ctx.font='700 10px Outfit,sans-serif';ctx.textAlign='center';ctx.fillText('ribosoma',rx+1.5*bw,ym-100);
    if(i>0){ctx.fillText('P',pP+1.5*bw,ym-4);}ctx.fillText(i>0?'A':'P',pA+1.5*bw,ym-4);
    // ARNt
    function arnt(xc,cd,aa,y,lleno){var anti=cd.split('').map(function(b){return {A:'U',U:'A',G:'C',C:'G'}[b];}).join('');
      R3D.img(ctx,'arnt',xc-17,y-37,34,40,{c:'#fca5a5'});
      ctx.fillStyle='#7f1d1d';ctx.font='800 10px JetBrains Mono,monospace';ctx.fillText(anti,xc,y-4);ctx.font='9px Outfit,sans-serif';ctx.fillText('ARNt',xc,y-20);
      if(lleno){R3D.bola(ctx,xc,y-48,13,AACOL[aa]||'#64748b');ctx.fillStyle='#fff';ctx.font='800 9px Outfit,sans-serif';ctx.fillText(AA3[aa]||aa,xc,y-43);}}
    var cdA=codon(i),aaA=CODIGO[cdA];
    if(i>0&&sub!=='transloca'){arnt(pP+1.5*bw,codon(i-1),CODIGO[codon(i-1)],ym-2,false);}
    if(sub==='llega'&&cdA.length===3&&aaA!=='*'){var yd=ym-2-Math.max(0,1-t)*90;arnt(pA+1.5*bw,cdA,aaA,yd,true);}
    if(sub==='enlace'||sub==='transloca'){var xA=sub==='transloca'?rx:pA+1.5*bw;arnt(xA,i===0&&sub==='transloca'?codon(0):cdA,aaA,ym-2,false);
      if(sub==='transloca'&&i>0){var xs=pP+1.5*bw,ys=ym-2-Math.min(1,t)*80;ctx.globalAlpha=1-Math.min(1,t);arnt(xs,codon(i-1),'',ys,false);ctx.globalAlpha=1;}}
    // cadena de aminoácidos (encima del ARNt del sitio que corresponde)
    var xa=(sub==='enlace'||sub==='transloca')?(sub==='transloca'?rx:pA+1.5*bw):(i>0?pP+1.5*bw:pA+1.5*bw),ya=ym-50;
    for(var q=cad.length-1,m=0;q>=0;q--,m++){var cx=xa-m*22,cyy=ya-m*11;if(q>0){var fl=q===cad.length-1&&flash>0;R3D.vara(ctx,cx-22,cyy-11,cx,cyy,fl?8:5,fl?'#f59e0b':'#94a3b8');}
      R3D.bola(ctx,cx,cyy,12,AACOL[cad[q]]||'#64748b');ctx.fillStyle='#fff';ctx.font='800 9px Outfit,sans-serif';ctx.textAlign='center';ctx.fillText(AA3[cad[q]],cx,cyy+3);}
    if(flash>0){ctx.globalAlpha=flash;ctx.fillStyle='#b45309';ctx.font='800 12px Outfit,sans-serif';ctx.textAlign='center';ctx.fillText('¡enlace peptídico! −CO−NH−',xa-9,ya-30);ctx.globalAlpha=1;}
    ctx.restore();
    // tabla de lo leído: codón → anticodón → aminoácido
    var leidos=Math.min(i+(sub==='llega'?0:1),Math.floor((arn.length-inicio)/3));ctx.fillStyle='rgba(255,255,255,.95)';ctx.strokeStyle='#cbd5e1';var tw=Math.min(260,W*0.42),tx0=W-tw-10;ctx.fillRect(tx0,10,tw,22+Math.min(8,leidos)*16);ctx.strokeRect(tx0,10,tw,22+Math.min(8,leidos)*16);
    ctx.fillStyle='#0d2d42';ctx.font='800 10px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText('Codón (ARNm)   Anticodón (ARNt)   Aminoácido',tx0+8,25);
    for(var r=Math.max(0,leidos-8);r<leidos;r++){var cr=codon(r),ar=cr.split('').map(function(b){return {A:'U',U:'A',G:'C',C:'G'}[b];}).join(''),yy=25+16*(r-Math.max(0,leidos-8)+1);ctx.font='700 11px JetBrains Mono,monospace';ctx.fillStyle='#92400e';ctx.fillText(cr,tx0+14,yy);ctx.fillStyle='#b91c1c';ctx.fillText(ar,tx0+100,yy);ctx.fillStyle=AACOL[CODIGO[cr]]||'#0d2d42';ctx.fillText(CODIGO[cr]==='*'?'parada':AA3[CODIGO[cr]],tx0+190,yy);}
    ctx.fillStyle='#94a3b8';ctx.font='700 11px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText('CITOPLASMA',12,20);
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
SIM.jabon=function(box){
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
    ctx.fillStyle='#0d2d42';ctx.font='700 11px Outfit,sans-serif';ctx.textAlign='left';ctx.fillText('Grasa quitada: '+quitada+' de '+total,8,16);
    ctx.font='10px Outfit,sans-serif';ctx.fillText('● azul = cabeza −COO⁻ Na⁺ (le gusta el agua) · línea = cola de hidrocarburo (le gusta la grasa)',8,30);
    var suel=G.filter(function(g){return g.suelta&&!g.fuera;}).length;
    msg.innerHTML=nj===0?'Sin jabón, el agua no puede quitar la grasa: el agua es polar y la grasa apolar, así que no se mezclan aunque agites.':
      quitada===total?'✅ <b>¡Ropa limpia!</b> Cada gota de grasa salió envuelta en jabón (una <b>micela</b>): las colas apolares adentro, con la grasa, y las cabezas iónicas afuera, hacia el agua.':
      suel?'Se formaron <b>micelas</b>: la grasa quedó envuelta en jabón y ya flota en el agua. Pulsa <b>Enjuagar</b> para que el agua se las lleve.':
      'Las <b>colas</b> apolares del jabón se meten en la grasa y las <b>cabezas</b> iónicas quedan hacia el agua. Cuando la mancha está rodeada, <b>agita</b> para despegarla de la tela.';
  }
  var A=animar(L,paso);botonPausa(A,c1);iniciar();
  box._prueba=function(seg,acc){if(acc==='agita')agita=3;if(acc==='enjuaga')enjuaga=6;for(var s=0;s<seg;s+=0.05)paso(0.05);return {quitada:quitada,total:total,pegadas:G.map(function(g){return g.pegadas;})};};
};

function iniciar(){document.querySelectorAll('.sim[data-sim]').forEach(function(b){if(b.dataset.listo)return;b.dataset.listo='1';var f=SIM[b.dataset.sim];if(f)try{f(b);}catch(e){b.innerHTML='<p>No se pudo iniciar la simulación.</p>';if(window.console)console.error(e);}});}
function empezar(){conR3D(iniciar);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',empezar);else empezar();
window.SIM4=SIM;
})();
