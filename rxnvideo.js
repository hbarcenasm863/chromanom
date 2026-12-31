/* ═══ ChromaNom — «videos» de reacciones (rxnvideo.js)
   Pon <div data-rxnvideo="aq-0"></div> en la tarjeta de una reacción y este archivo arma el video
   con los datos de rxnvideo-datos.js:
   • Primero el modelo general (R, X, Y: qué grupo ENTRA y cuál SALE) y luego un ejemplo concreto.
   • Cada etapa se mueve sola y se DETIENE sola para mostrar su rótulo; el botón «Continuar» sigue,
     o se activa «Seguir solo» para que avance con una pausa de lectura.
   • Azul = entra / enlace que se forma; rojo = sale / enlace que se rompe. No usa los cuatro
     colores del método MDEC.
   • Botón «⛶ Pantalla completa» de pantalla.js (data-pantalla). Se pausa solo cuando no se ve y
     respeta «reducir movimiento». Es un MODELO: simplifica para mostrar la idea central. ═══ */
(function(){
'use strict';
var AZ='#2563eb',RJ='#dc2626',GR='#475569',TX='#0d2d42',VI='#7c3aed';
var css='.rv{margin:14px 0;border:1.5px solid #cbd5e1;border-radius:14px;background:#fff;color:#0d2d42;padding:10px;overflow:hidden}'+
'.rv .rv-tit{font:800 .95rem/1.3 inherit;font-family:inherit;margin:0 2px 8px}'+
'.rv .rv-cv{display:block;margin:0 auto;border-radius:10px;max-width:100%;touch-action:manipulation}'+
'.rv .rv-ctl{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin:8px 2px 0}'+
'.rv .rv-seg{display:inline-flex;flex-wrap:wrap;gap:4px}'+
'.rv button{font:700 .84rem/1.1 inherit;font-family:inherit;border:1.5px solid #94a3b8;background:#fff;color:#0d2d42;border-radius:999px;padding:7px 12px;min-height:36px;cursor:pointer}'+
'.rv button.on,.rv button.go{background:#0d2d42;color:#fff;border-color:#0d2d42}'+
'.rv button:disabled{opacity:.4;cursor:default}'+
'.rv .rv-chk{display:inline-flex;align-items:center;gap:6px;font-size:.84rem;font-weight:700;color:#334155}'+
'.rv .rv-chk select{font:inherit;border:1.5px solid #94a3b8;border-radius:8px;padding:4px 6px;background:#fff;color:#0d2d42}'+
'.rv .rv-dots{display:flex;gap:6px;flex-wrap:wrap;margin:8px 2px 0}'+
'.rv .rv-dots i{width:14px;height:14px;border-radius:50%;border:2px solid #94a3b8;background:#fff;cursor:pointer;display:inline-block}'+
'.rv .rv-dots i.on{background:#0d2d42;border-color:#0d2d42}.rv .rv-dots i.hecho{background:#94a3b8}'+
'.rv .rv-etapa{min-height:7em;margin-top:8px;background:#f1f5f9;border-radius:10px;padding:9px 12px;line-height:1.55;font-size:.92rem;color:#1e293b}'+
'.rv .rv-etapa b{display:block;margin-bottom:2px;color:#0d2d42}'+
'.rv.en-pantalla .rv-etapa{font-size:1.05rem}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function el(t,a,h){var x=document.createElement(t);for(var k in a||{})x.setAttribute(k,a[k]);if(h!=null)x.innerHTML=h;return x;}
function ease(u){return u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;}
function lerp(a,b,t){return a+(b-a)*t;}

/* Cada cuadro recibe lo que no cambia del anterior (posiciones, enlaces, rótulos de átomos). */
function armar(esc){
  var pos={},enl={},etq={},fr=[];
  esc.at.forEach(function(a){etq[a.id]=a.t;});
  esc.f.forEach(function(c,i){
    var p=i?{}:{};for(var k in pos)p[k]=pos[k].slice();
    for(var k2 in (c.pos||{})){var v=c.pos[k2];p[k2]=[v[0],v[1],v.length>2?v[2]:(pos[k2]?pos[k2][2]:1)];}
    pos=p;
    var e={};for(var q in enl)e[q]=enl[q];for(var q2 in (c.enl||{}))e[q2]=c.enl[q2];enl=e;
    var t={};for(var q3 in etq)t[q3]=etq[q3];for(var q4 in (c.etq||{}))t[q4]=c.etq[q4];etq=t;
    fr.push({tit:c.tit,rot:c.rot,pos:pos,enl:enl,etq:etq,q:c.q||{},roles:c.roles||{},call:c.call||[],fl:c.fl||[]});
  });
  return {nom:esc.nom,fr:fr};
}

function montar(box){
  var id=box.getAttribute('data-rxnvideo'),D=(window.RXNVIDEO_DATOS||{})[id];
  if(!D||box.dataset.listo)return;box.dataset.listo='1';
  box.classList.add('rv');
  if(!box.getAttribute('data-pantalla'))box.setAttribute('data-pantalla',D.titulo||'el video de la reacción');
  var ESC={general:armar(D.general),ejemplo:armar(D.ejemplo)};
  var cual='general',idx=0,prev=0,u=1,solo=false,vel=1,espera=0,corre=true;
  var reducido=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  box.appendChild(el('div',{class:'rv-tit'},'🎬 Video: '+(D.titulo||'')));
  var cv=el('canvas',{class:'rv-cv',role:'img','aria-label':'Animación de la reacción: '+(D.titulo||'')});box.appendChild(cv);
  var etapa=el('div',{class:'rv-etapa','aria-live':'polite'});box.appendChild(etapa);
  var ctx=cv.getContext('2d'),W=0,H=0,RATIO=.56;
  function tam(){var dpr=Math.min(window.devicePixelRatio||1,2),full=box.classList.contains('en-pantalla'),
    w=full?Math.max(280,Math.min(box.clientWidth-40,1500,Math.round((window.innerHeight-250)/RATIO))):Math.max(280,Math.min(box.clientWidth-22||640,900));
    W=w;H=Math.round(w*RATIO);cv.style.width=w+'px';cv.style.height=H+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
  tam();
  var seg=el('div',{class:'rv-seg'});var c1=el('div',{class:'rv-ctl'});c1.appendChild(seg);box.appendChild(c1);
  var bG=el('button',{type:'button'},'1 · '+ESC.general.nom),bE=el('button',{type:'button'},'2 · '+ESC.ejemplo.nom);seg.appendChild(bG);seg.appendChild(bE);
  var c2=el('div',{class:'rv-ctl'});box.appendChild(c2);
  var bA=el('button',{type:'button'},'◀ Anterior'),bS=el('button',{type:'button',class:'go'},'▶ Continuar'),bR=el('button',{type:'button'},'↻ Reiniciar');
  c2.appendChild(bA);c2.appendChild(bS);c2.appendChild(bR);
  var l1=el('label',{class:'rv-chk'},'<input type="checkbox"> Seguir solo (pausa de lectura en cada etapa)');c2.appendChild(l1);
  var l2=el('label',{class:'rv-chk'},'Velocidad <select><option value="1.6">Lenta</option><option value="1" selected>Normal</option><option value=".6">Rápida</option></select>');c2.appendChild(l2);
  var dots=el('div',{class:'rv-dots'});box.appendChild(dots);
  l1.querySelector('input').addEventListener('change',function(){solo=this.checked;espera=0;pedir();});
  l2.querySelector('select').addEventListener('change',function(){vel=+this.value;});

  function E(){return ESC[cual];}
  function ir(k,instante){var n=E().fr.length;k=Math.max(0,Math.min(n-1,k));prev=Math.max(0,k-1);idx=k;u=(instante||reducido||k===0)?1:0;espera=0;panel();pedir();}
  function cambiar(c){cual=c;ir(0,true);}
  bG.addEventListener('click',function(){cambiar('general');});
  bE.addEventListener('click',function(){cambiar('ejemplo');});
  bA.addEventListener('click',function(){ir(idx-1,true);});
  bR.addEventListener('click',function(){ir(0,true);});
  bS.addEventListener('click',function(){seguir();});
  function seguir(){var n=E().fr.length;
    if(u<1){u=1;panel();pedir();return;}
    if(idx<n-1)ir(idx+1);
    else if(cual==='general')cambiar('ejemplo');
    else ir(0,true);}
  function panel(){var e=E(),n=e.fr.length,f=e.fr[idx];
    bG.className=cual==='general'?'on':'';bE.className=cual==='ejemplo'?'on':'';
    bA.disabled=idx===0;
    bS.textContent=idx<n-1?'▶ Continuar':cual==='general'?'▶ Ver el ejemplo':'↻ Repetir';
    dots.innerHTML='';e.fr.forEach(function(g,i){var d=el('i',{title:g.tit,role:'button','aria-label':'Etapa '+(i+1)+': '+g.tit,tabindex:0});if(i===idx)d.className='on';else if(i<idx)d.className='hecho';
      d.addEventListener('click',function(){ir(i,true);});d.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();ir(i,true);}});dots.appendChild(d);});
    etapa.innerHTML='<b>Etapa '+(idx+1)+' de '+n+' · '+f.tit+'</b>'+f.rot;}

  /* ── dibujo ── */
  var DUR=2.1;
  function radio(t){return Math.max(3.2,1.2+t.length*1.15);}
  function bola(x,y,t,al,s){
    var w=Math.max(6.4,1.8+t.length*3.1)*s,h=6.4*s;ctx.globalAlpha=al;
    /* ficha 3D de Blender en gris perla (neutra: el azul es lo que entra y el rojo lo que sale) */
    if(!(window.R3D&&R3D.capsula(ctx,x-w/2-.5*s,y-h/2-.3*s,w+s,h+.6*s,'#e8eef5'))){ctx.fillStyle='#f1f5f9';ctx.strokeStyle=GR;ctx.lineWidth=1.6;
    ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x-w/2,y-h/2,w,h,h/2);else ctx.rect(x-w/2,y-h/2,w,h);ctx.fill();ctx.stroke();}
    ctx.fillStyle=TX;ctx.font='800 '+Math.round(3.6*s)+'px "Outfit",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y+.3*s);ctx.globalAlpha=1;
    return w/2;}
  function bnd(a,b,o,col,al,dash,s){
    if(o<=0||al<=0.01)return;var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,n=Math.max(1,Math.round(o)),g=1.1*s;
    ctx.globalAlpha=al;ctx.strokeStyle=col;ctx.lineWidth=(col===GR?1.5:2)*s;ctx.setLineDash(dash?[3*s,2.4*s]:[]);ctx.lineCap='round';
    for(var i=0;i<n;i++){var off=(i-(n-1)/2)*g*2;ctx.beginPath();ctx.moveTo(a[0]+nx*off,a[1]+ny*off);ctx.lineTo(b[0]+nx*off,b[1]+ny*off);ctx.stroke();}
    ctx.setLineDash([]);ctx.globalAlpha=1;}
  function rotulo(txt,x,y,col,s,al,an){
    var ls=txt.split('\n'),fs=3.3*s;ctx.font='700 '+fs+'px "Outfit",sans-serif';var w=0;ls.forEach(function(l){w=Math.max(w,ctx.measureText(l).width);});
    var bw=w+4*s,bh=ls.length*fs*1.25+2.4*s;x=Math.max(bw/2+1,Math.min(100*s-bw/2-1,x));y=Math.max(bh/2+7*s,Math.min(56*s-bh/2-1,y));
    if(an&&Math.abs(an[0]-x)<bw/2+5&&Math.abs(an[1]-y)<bh/2+5){y=an[1]+(y<=an[1]?-1:1)*(bh/2+6);if(y<bh/2+7*s)y=an[1]+bh/2+6;if(y>56*s-bh/2-1)y=an[1]-bh/2-6;}
    ctx.globalAlpha=al;ctx.fillStyle='#fff';ctx.strokeStyle=col;ctx.lineWidth=1.1*s;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x-bw/2,y-bh/2,bw,bh,2*s);else ctx.rect(x-bw/2,y-bh/2,bw,bh);ctx.fill();ctx.stroke();
    ctx.fillStyle=col===GR?TX:col;ctx.textAlign='center';ctx.textBaseline='middle';ls.forEach(function(l,i){ctx.fillText(l,x,y-bh/2+1.2*s+fs*1.25*(i+.5));});ctx.globalAlpha=1;return [x,y,bw,bh];}
  function flecha(p,q,k,s,al){
    var mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy)||1,cx=mx-dy/L*L*.38*k,cy=my+dx/L*L*.38*k;
    ctx.globalAlpha=al;ctx.strokeStyle=VI;ctx.fillStyle=VI;ctx.lineWidth=1.3*s;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.quadraticCurveTo(cx,cy,q[0],q[1]);ctx.stroke();
    var an=Math.atan2(q[1]-cy,q[0]-cx),h=2.6*s;ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.lineTo(q[0]-h*Math.cos(an-.45),q[1]-h*Math.sin(an-.45));ctx.lineTo(q[0]-h*Math.cos(an+.45),q[1]-h*Math.sin(an+.45));ctx.closePath();ctx.fill();ctx.globalAlpha=1;}
  function dibujar(){
    var s=W/100,e=E(),B=e.fr[idx],A=e.fr[prev],t=ease(u);
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#f8fbff';ctx.fillRect(0,0,W,H);ctx.save();ctx.scale(s,s);
    var P={},AL={};
    for(var k in B.pos){var b=B.pos[k],a=(idx===0?b:A.pos[k])||b;P[k]=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];AL[k]=lerp(a[2],b[2],t);}
    /* enlaces: lo que cambia se pinta de color */
    var claves={};for(var q in A.enl)claves[q]=1;for(var q2 in B.enl)claves[q2]=1;
    for(var key in claves){var ab=key.split('-'),oa=idx===0?(B.enl[key]||0):(A.enl[key]||0),ob=B.enl[key]||0;
      if(!P[ab[0]]||!P[ab[1]])continue;var al=Math.min(AL[ab[0]],AL[ab[1]]);
      if(idx===0||oa===ob)bnd(P[ab[0]],P[ab[1]],ob,GR,al,false,1);
      else if(ob>oa){bnd(P[ab[0]],P[ab[1]],ob,AZ,al*(.25+.75*t),false,1);}
      else{bnd(P[ab[0]],P[ab[1]],oa,RJ,al*(.95-.3*t),true,1.2);if(ob>0)bnd(P[ab[0]],P[ab[1]],ob,GR,al,false,1);}}
    /* flechas de electrones */
    var ka=t>.55?(t-.55)/.45:0;
    B.fl.forEach(function(f){if(P[f.a]&&P[f.b])flecha(P[f.a],P[f.b],f.k||1,1,ka);});
    /* átomos con aro de rol */
    var salidas={};
    e.fr[0] && Object.keys(B.pos).forEach(function(k2){var r=B.roles[k2];if(r&&AL[k2]>.05){var c=r==='entra'?AZ:RJ;ctx.globalAlpha=.25+.2*Math.sin(performance.now()/260)*(u>=1?1:0)+.1;ctx.fillStyle=c;ctx.beginPath();ctx.arc(P[k2][0],P[k2][1],6.6,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle=c;ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(P[k2][0],P[k2][1],6.6,0,Math.PI*2);ctx.stroke();}});
    Object.keys(B.pos).forEach(function(k2){var tx=B.etq[k2];bola(P[k2][0],P[k2][1],tx,AL[k2],1);
      var qq=B.q[k2];if(qq&&AL[k2]>.05){ctx.globalAlpha=AL[k2];ctx.fillStyle=(qq==='•')?TX:(qq.indexOf('−')>=0?RJ:'#b45309');ctx.fillStyle=TX;ctx.font='800 5.2px "Outfit",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(qq,P[k2][0]+Math.max(3.8,(1.8+tx.length*3.1)/2)+2.4,P[k2][1]-5.2);ctx.globalAlpha=1;}});
    /* rótulos dentro del dibujo (aparecen al empezar el movimiento y lo acompañan) */
    var ra=Math.min(1,t/.2);
    B.call.forEach(function(c){var p=Array.isArray(c.en)?c.en:P[c.en];if(!p)return;var col=GR;
      if(B.roles[c.en])col=B.roles[c.en]==='entra'?AZ:RJ;
      var x=p[0]+(c.dx||0),y=p[1]+(c.dy||0),r=rotulo(c.t,x,y,col,1,ra,p);
      ctx.globalAlpha=ra*.7;ctx.strokeStyle=col;ctx.lineWidth=.7;ctx.beginPath();var sx=Math.max(r[0]-r[2]/2,Math.min(r[0]+r[2]/2,p[0])),sy=(Math.abs(p[1]-r[1])>r[3]/2)?r[1]+(p[1]>r[1]?1:-1)*r[3]/2:r[1];
        if(Math.abs(p[1]-r[1])<=r[3]/2)sx=r[0]+(p[0]>r[0]?1:-1)*r[2]/2;
        var ddx=p[0]-sx,ddy=p[1]-sy,dl=Math.hypot(ddx,ddy)||1,fin=Math.max(0,dl-4);
        if(dl>4.5){ctx.moveTo(sx,sy);ctx.lineTo(sx+ddx/dl*fin,sy+ddy/dl*fin);ctx.stroke();}ctx.globalAlpha=1;});
    /* leyenda */
    ctx.font='700 3px "Outfit",sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';
    ctx.fillStyle=AZ;ctx.fillRect(2,2.3,6,1.4);ctx.fillText('entra · se forma',9.5,3);
    ctx.fillStyle=RJ;ctx.fillRect(36,2.3,6,1.4);ctx.fillText('sale · se rompe',43.5,3);
    ctx.fillStyle=VI;ctx.fillRect(66,2.3,6,1.4);ctx.fillText('electrones',73.5,3);
    ctx.restore();}

  /* ── bucle ── */
  var vis=true,id2=0,ult=0;
  function paso(dt){
    if(u<1){u=Math.min(1,u+dt/(DUR*vel));if(u>=1){panel();}}
    else if(solo){espera+=dt;var pal=(E().fr[idx].rot.split(' ').length)*.22*vel+1.2;if(espera>pal){espera=0;seguir();}}
  }
  function cuadro(ts){id2=0;var dt=ult?Math.min(.05,(ts-ult)/1000):.016;ult=ts;if(vis&&corre)paso(dt);dibujar();
    /* sigue mientras se mueve, o hay aro pulsando o se lee solo; si no, se queda quieto */
    if(vis&&corre&&(u<1||solo||hayRoles()))pedir();else ult=0;}
  function hayRoles(){return Object.keys(E().fr[idx].roles).length>0;}
  function pedir(){if(!id2)id2=requestAnimationFrame(cuadro);}
  if(window.R3D)R3D.alCargar(pedir);
  if('IntersectionObserver' in window)new IntersectionObserver(function(en){vis=en[0].isIntersecting;if(vis)pedir();}).observe(cv);
  if('ResizeObserver' in window){var anc=0;new ResizeObserver(function(){var w=box.clientWidth;if(Math.abs(w-anc)>2){anc=w;tam();pedir();}}).observe(box);}
  window.addEventListener('resize',function(){tam();pedir();});
  panel();pedir();
}
function iniciar(){document.querySelectorAll('[data-rxnvideo]').forEach(montar);if(window.PANTALLA_MONTAR)window.PANTALLA_MONTAR();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
window.RXNVIDEO={montar:montar,iniciar:iniciar};
})();
