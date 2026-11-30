/* Visor 3D de moléculas (mismo archivo en ChromaNom e IonNom). Sin librerías: dibuja en un <canvas>.
   Uso:  var v = Mol3D.visor(elemento);  v.cargar({A:[[símbolo,x,y,z],…], B:[[a,b,orden],…]});
   - Arrastrar: gira · rueda o pellizco: acerca y aleja · doble toque: restablece la vista.
   - Estilos: bolas y varillas, varillas, espacio lleno (radios de van der Waals).
   - Toca 2 átomos: distancia del enlace (Å). Toca 3: ángulo (°). Una 4.ª toca reinicia la selección.
   - Símbolo 'LP' = par de electrones libres (lóbulo translúcido); enlaces de orden 1,5 = aromático.
   Colores: convención CPK (H blanco, C gris, O rojo, N azul, S amarillo, P naranja, F y Cl verdes, Br guinda). */
(function(){
var COL={H:'#f1f5f9',C:'#4b5563',O:'#e11d48',N:'#2563eb',S:'#eab308',P:'#f59e0b',F:'#65d46e',Cl:'#16a34a',Br:'#9f1239',I:'#7c3aed',
  B:'#d9a066',Be:'#84cc16',Li:'#a855f7',Na:'#8b5cf6',K:'#7c3aed',Mg:'#22c55e',Ca:'#16a34a',Al:'#94a3b8',Si:'#a3865f',Xe:'#06b6d4',Kr:'#0891b2',
  Fe:'#c2410c',Cu:'#c2763a',Zn:'#64748b',Ag:'#cbd5e1',Au:'#facc15',LP:'#a78bfa'};
var VDW={H:1.20,C:1.70,O:1.52,N:1.55,S:1.80,P:1.80,F:1.47,Cl:1.75,Br:1.85,I:1.98,B:1.92,Be:1.53,Li:1.82,Na:2.27,K:2.75,Mg:1.73,Ca:2.31,Al:1.84,Si:2.10,Xe:2.16,Kr:2.02,LP:1.0,Fe:2.0,Cu:1.4,Zn:1.39,Ag:1.72,Au:1.66};
var NOMBRE={H:'hidrógeno',C:'carbono',O:'oxígeno',N:'nitrógeno',S:'azufre',P:'fósforo',F:'flúor',Cl:'cloro',Br:'bromo',I:'yodo',B:'boro',Be:'berilio',Li:'litio',Na:'sodio',K:'potasio',Mg:'magnesio',Ca:'calcio',Al:'aluminio',Si:'silicio',Xe:'xenón',Kr:'criptón',LP:'par libre'};
var ESTILOS=[['bolas','Bolas y varillas'],['varillas','Varillas'],['espacio','Espacio lleno']];
function col(e){return COL[e]||'#94a3b8';}
function vdw(e){return VDW[e]||1.7;}
function rgb(c){var n=parseInt(c.slice(1),16);return [n>>16,(n>>8)&255,n&255];}
function mezcla(c,k){ // k>0 aclara hacia blanco, k<0 oscurece
  var v=rgb(c).map(function(x){return Math.max(0,Math.min(255,Math.round(k>0?x+(255-x)*k:x*(1+k))));});
  return 'rgb('+v[0]+','+v[1]+','+v[2]+')';
}
function sub(n){return String(n).replace(/\d/g,function(d){return '₀₁₂₃₄₅₆₇₈₉'[d];});}
function formulaBonita(f){return f.replace(/(\d+)/g,function(m){return sub(m);});}

function visor(el,opts){
  opts=opts||{};
  el.classList.add('m3dv');
  var cv=document.createElement('canvas'),cx=cv.getContext('2d');
  cv.setAttribute('role','img');cv.setAttribute('aria-label','Modelo tridimensional de la molécula; se puede girar y acercar');
  cv.style.cssText='width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab;border-radius:inherit';
  el.appendChild(cv);
  var bar=document.createElement('div');bar.className='m3dv-bar';el.appendChild(bar);
  var info=document.createElement('div');info.className='m3dv-info';info.setAttribute('aria-live','polite');el.appendChild(info);
  var leyenda=document.createElement('div');leyenda.className='m3dv-ley';el.appendChild(leyenda);

  var M=null,estilo=opts.estilo||'bolas',etiquetas=false,gira=!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),
      ay=0.6,ax=-0.35,zoom=1,R0=1,sel=[],P=[],arr=null,pts=new Map(),pinch0=0,zoom0=1,visible=true,movio=false;

  function boton(txt,titulo,fn,cls){var b=document.createElement('button');b.type='button';b.textContent=txt;b.title=titulo;b.setAttribute('aria-label',titulo);if(cls)b.className=cls;b.addEventListener('click',fn);bar.appendChild(b);return b;}
  var bEst=ESTILOS.map(function(s){return boton(s[1],'Estilo: '+s[1],function(){estilo=s[0];sync();});});
  var bGira=boton('⟳ Girar','Giro automático',function(){gira=!gira;sync();});
  var bEt=boton('Aa Átomos','Mostrar símbolos de los átomos',function(){etiquetas=!etiquetas;sync();});
  boton('⌂','Restablecer la vista',reset);
  function sync(){
    bEst.forEach(function(b,i){var on=ESTILOS[i][0]===estilo;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
    bGira.classList.toggle('on',gira);bGira.setAttribute('aria-pressed',gira);
    bEt.classList.toggle('on',etiquetas);bEt.setAttribute('aria-pressed',etiquetas);
  }
  function reset(){ay=0.6;ax=-0.35;zoom=1;sel=[];mensaje();}
  function mensaje(){
    if(!M){info.textContent='';return;}
    if(sel.length===0)info.innerHTML='Toca 2 átomos para medir la <b>distancia</b>, 3 para el <b>ángulo</b>. Ctrl + rueda: acercar.';
    else if(sel.length===1){var a=M.A[sel[0]];info.innerHTML='Átomo: <b>'+a[0]+'</b> ('+(NOMBRE[a[0]]||'')+'). Toca otro para medir.';}
    else if(sel.length===2){var d=dist(sel[0],sel[1]);info.innerHTML='Distancia '+M.A[sel[0]][0]+'–'+M.A[sel[1]][0]+': <b>'+d.toFixed(2)+' Å</b> ('+(d*100).toFixed(0)+' pm). Toca un tercero para el ángulo.';}
    else{info.innerHTML='Ángulo '+M.A[sel[0]][0]+'–'+M.A[sel[1]][0]+'–'+M.A[sel[2]][0]+': <b>'+angulo(sel[0],sel[1],sel[2]).toFixed(1)+'°</b> (el vértice es el 2.º átomo tocado).';}
  }
  function dist(i,j){var a=M.A[i],b=M.A[j];return Math.hypot(a[1]-b[1],a[2]-b[2],a[3]-b[3]);}
  function angulo(i,j,k){var a=M.A[i],b=M.A[j],c=M.A[k],u=[a[1]-b[1],a[2]-b[2],a[3]-b[3]],v=[c[1]-b[1],c[2]-b[2],c[3]-b[3]],
    d=u[0]*v[0]+u[1]*v[1]+u[2]*v[2],n=Math.hypot(u[0],u[1],u[2])*Math.hypot(v[0],v[1],v[2]);return Math.acos(Math.max(-1,Math.min(1,d/n)))*180/Math.PI;}

  function vaciar(){M=null;sel=[];leyenda.innerHTML='';info.innerHTML='';cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);}
  function cargar(mol,o){
    var cxm=0,cym=0,czm=0,n=0;
    M={A:mol.A.map(function(a){return a.slice();}),B:(mol.B||[]).map(function(b){return b.slice();})};
    M.A.forEach(function(a){if(a[0]!=='LP'){cxm+=a[1];cym+=a[2];czm+=a[3];n++;}});
    if(n){cxm/=n;cym/=n;czm/=n;M.A.forEach(function(a){a[1]-=cxm;a[2]-=cym;a[3]-=czm;});}
    R0=0;M.A.forEach(function(a){R0=Math.max(R0,Math.hypot(a[1],a[2],a[3])+(estilo==='espacio'?vdw(a[0]):.9));});
    var vistos={},ley=[];M.A.forEach(function(a){if(!vistos[a[0]]){vistos[a[0]]=1;ley.push('<span><i style="background:'+col(a[0])+'"></i>'+(a[0]==='LP'?'par libre':a[0])+'</span>');}});
    leyenda.innerHTML=ley.join('');
    if(o&&o.mantener){sel=[];mensaje();}else reset();
    sync();
    cv.setAttribute('aria-label','Modelo tridimensional'+(mol.n?' de '+mol.n:'')+(mol.f?' ('+mol.f+')':'')+'; se puede girar y acercar');
  }

  // ── interacción ──
  function pos(e){var r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
  cv.addEventListener('pointerdown',function(e){
    cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});movio=false;
    if(pts.size===1)arr={x:e.clientX,y:e.clientY,ay:ay,ax:ax};
    if(pts.size===2){var q=Array.from(pts.values());pinch0=Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y);zoom0=zoom;arr=null;}
    cv.style.cursor='grabbing';
  });
  cv.addEventListener('pointermove',function(e){
    if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===2){var q=Array.from(pts.values()),d=Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y);if(pinch0)zoom=Math.max(.5,Math.min(4,zoom0*d/pinch0));movio=true;return;}
    if(!arr)return;var dx=e.clientX-arr.x,dy=e.clientY-arr.y;if(Math.abs(dx)+Math.abs(dy)>4)movio=true;
    ay=arr.ay+dx*0.012;ax=Math.max(-1.5,Math.min(1.5,arr.ax+dy*0.012*(e.pointerType==='touch'?0.4:1)));
  });
  function fin(e){
    var estaba=pts.has(e.pointerId);pts.delete(e.pointerId);
    if(pts.size===1){var q=Array.from(pts.values())[0];arr={x:q.x,y:q.y,ay:ay,ax:ax};}else arr=null;
    cv.style.cursor='grab';
    if(estaba&&e.type==='pointerup'&&!movio&&pts.size===0)tocar(pos(e));
  }
  cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);
  cv.addEventListener('wheel',function(e){if(!e.ctrlKey&&!e.shiftKey)return;e.preventDefault();zoom=Math.max(.5,Math.min(4,zoom*(e.deltaY<0?1.1:1/1.1)));},{passive:false});
  cv.addEventListener('dblclick',function(){zoom=1;ay=0.6;ax=-0.35;});
  cv.tabIndex=0;
  cv.addEventListener('keydown',function(e){
    var k=e.key,h=true;
    if(k==='ArrowLeft')ay-=.15;else if(k==='ArrowRight')ay+=.15;else if(k==='ArrowUp')ax=Math.max(-1.5,ax-.15);else if(k==='ArrowDown')ax=Math.min(1.5,ax+.15);
    else if(k==='+'||k==='=')zoom=Math.min(4,zoom*1.15);else if(k==='-')zoom=Math.max(.5,zoom/1.15);else h=false;
    if(h)e.preventDefault();
  });
  function tocar(p){
    if(!M)return;var mejor=-1,md=1e9;
    for(var i=0;i<P.length;i++){if(!P[i]||M.A[i][0]==='LP')continue;var d=Math.hypot(P[i].x-p.x,P[i].y-p.y);if(d<Math.max(10,P[i].r)&&(P[i].z<md||mejor<0)){md=P[i].z;mejor=i;}}
    if(mejor<0){sel=[];}else{if(sel.length>=3)sel=[];if(sel.indexOf(mejor)<0)sel.push(mejor);}
    mensaje();
  }
  if(window.IntersectionObserver)new IntersectionObserver(function(es){visible=es[0].isIntersecting;}).observe(cv);

  // ── dibujo ──
  function radio(a){var e=a[0];if(e==='LP')return .55;if(estilo==='espacio')return vdw(e);if(estilo==='varillas')return .13;return Math.max(.26,vdw(e)*0.27);}
  function cuadro(){
    if(!cv.isConnected)return;
    requestAnimationFrame(cuadro);
    if(!visible||!M)return;
    var dpr=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;
    if(!W||!H)return;
    if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
    if(gira&&!arr&&pts.size===0)ay+=0.007;
    cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
    var esc=Math.min(W,H)*0.46/R0*zoom,D=R0*4.5,cy=Math.cos(ay),sy=Math.sin(ay),cxr=Math.cos(ax),sxr=Math.sin(ax);
    P=M.A.map(function(a){
      var x=a[1]*cy+a[3]*sy,z=-a[1]*sy+a[3]*cy,y=a[2]*cxr-z*sxr;z=a[2]*sxr+z*cxr;var f=D/(D+z);
      return {x:W/2+x*esc*f,y:H/2+y*esc*f,z:z,f:f,r:radio(a)*esc*f};
    });
    var items=[],B=estilo==='espacio'?[]:M.B;
    B.forEach(function(b,k){items.push({z:(P[b[0]].z+P[b[1]].z)/2+0.02,b:b});});
    M.A.forEach(function(a,i){items.push({z:P[i].z,i:i});});
    items.sort(function(p,q){return q.z-p.z;});
    items.forEach(function(it){
      if(it.b)barra(it.b,esc);else bola(it.i);
    });
    // selección: anillo y líneas de medida
    if(sel.length){
      cx.save();cx.lineWidth=2;cx.strokeStyle='#f97316';cx.setLineDash([5,4]);
      cx.beginPath();sel.forEach(function(i,k){var p=P[i];if(k)cx.lineTo(p.x,p.y);else cx.moveTo(p.x,p.y);});cx.stroke();cx.setLineDash([]);
      sel.forEach(function(i,k){var p=P[i];cx.beginPath();cx.arc(p.x,p.y,Math.max(8,p.r+4),0,Math.PI*2);cx.lineWidth=3;cx.strokeStyle='#f97316';cx.stroke();
        cx.fillStyle='#f97316';cx.font='700 11px Outfit,system-ui,sans-serif';cx.textAlign='center';cx.fillText(String(k+1),p.x,p.y-Math.max(8,p.r+4)-4);});
      cx.restore();
    }
  }
  function barra(b,esc){
    var p=P[b[0]],q=P[b[1]],c1=col(M.A[b[0]][0]),c2=col(M.A[b[1]][0]),o=b[2]||1,
        w=(estilo==="varillas"?.19:.15)*esc*(p.f+q.f)/2,dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,
        n=o===2?2:o===3?3:1,sep=w*(o===3?1.15:0.95),ancho=n>1?w*0.62:w;
    if(M.A[b[0]][0]==='LP'||M.A[b[1]][0]==='LP'){ // línea tenue hacia el par libre
      cx.save();cx.strokeStyle='rgba(124,58,237,.35)';cx.lineWidth=Math.max(1,w*.5);cx.setLineDash([3,3]);cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(q.x,q.y);cx.stroke();cx.restore();return;}
    cx.lineCap='round';
    for(var i=0;i<n;i++){
      var off=(i-(n-1)/2)*sep,ox=nx*off,oy=ny*off,x1=p.x+ox,y1=p.y+oy,x2=q.x+ox,y2=q.y+oy;
      tramo(x1,y1,x2,y2,c1,c2,Math.max(1.2,ancho));
    }
    if(o===1.5){ // aromático: segunda línea discontinua
      cx.save();cx.setLineDash([Math.max(3,w*.9),Math.max(3,w*.9)]);cx.strokeStyle='rgba(255,255,255,.75)';cx.lineWidth=Math.max(1,w*.35);cx.beginPath();cx.moveTo(p.x+nx*sep,p.y+ny*sep);cx.lineTo(q.x+nx*sep,q.y+ny*sep);cx.stroke();cx.restore();
    }
  }
  function tramo(x1,y1,x2,y2,c1,c2,w){ // cilindro: borde oscuro, cuerpo de color y brillo central, mitad por cada átomo
    var mx=(x1+x2)/2,my=(y1+y2)/2;
    [[x1,y1,mx,my,c1],[mx,my,x2,y2,c2]].forEach(function(s){
      cx.strokeStyle=mezcla(s[4],-.5);cx.lineWidth=w+1.2;cx.beginPath();cx.moveTo(s[0],s[1]);cx.lineTo(s[2],s[3]);cx.stroke();
      cx.strokeStyle=s[4];cx.lineWidth=w;cx.beginPath();cx.moveTo(s[0],s[1]);cx.lineTo(s[2],s[3]);cx.stroke();
      cx.strokeStyle=mezcla(s[4],.55);cx.globalAlpha=.55;cx.lineWidth=Math.max(.8,w*.28);cx.beginPath();cx.moveTo(s[0],s[1]);cx.lineTo(s[2],s[3]);cx.stroke();cx.globalAlpha=1;
    });
  }
  function bola(i){
    var a=M.A[i],p=P[i],r=Math.max(1.5,p.r),c=col(a[0]);
    if(a[0]==='LP'){
      var g0=cx.createRadialGradient(p.x-r*.3,p.y-r*.3,r*.1,p.x,p.y,r);g0.addColorStop(0,'rgba(237,233,254,.85)');g0.addColorStop(1,'rgba(124,58,237,.38)');
      cx.fillStyle=g0;cx.beginPath();cx.ellipse(p.x,p.y,r*.8,r*1.15,0,0,Math.PI*2);cx.fill();return;}
    var g=cx.createRadialGradient(p.x-r*.38,p.y-r*.42,r*.06,p.x,p.y,r*1.02);
    g.addColorStop(0,mezcla(c,.85));g.addColorStop(.22,mezcla(c,.25));g.addColorStop(.6,c);g.addColorStop(1,mezcla(c,-.62));
    cx.fillStyle=g;cx.beginPath();cx.arc(p.x,p.y,r,0,Math.PI*2);cx.fill();
    if(estilo==='espacio'){cx.strokeStyle='rgba(15,23,42,.25)';cx.lineWidth=1;cx.stroke();}
    if(etiquetas&&r>5){cx.fillStyle=(a[0]==='H'||a[0]==='F'||a[0]==='S')?'#0f172a':'#fff';cx.font='700 '+Math.max(10,Math.min(18,r*.9))+'px Outfit,system-ui,sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(a[0],p.x,p.y+.5);cx.textBaseline='alphabetic';}
  }
  requestAnimationFrame(cuadro);
  sync();
  return {cargar:cargar,vaciar:vaciar,reset:reset,el:el};
}

// estilos propios del visor (una sola vez)
if(!document.getElementById('m3dv-css')){
  var st=document.createElement('style');st.id='m3dv-css';
  st.textContent='.m3dv{position:relative;width:100%;height:100%;min-height:260px;background:radial-gradient(circle at 50% 40%,#fff,#e8eef6 75%);border:1px solid #cbd5e1;border-radius:14px;overflow:hidden}'+
  '.m3dv canvas:focus-visible{outline:3px solid #2563eb;outline-offset:-3px}'+
  '.m3dv-bar{position:absolute;top:8px;left:8px;right:8px;display:flex;flex-wrap:wrap;gap:5px;pointer-events:none}'+
  '.m3dv-bar button{pointer-events:auto;font:600 12px Outfit,system-ui,sans-serif;padding:5px 9px;min-height:44px;min-width:44px;border-radius:8px;border:1px solid #94a3b8;background:rgba(255,255,255,.92);color:#0f172a;cursor:pointer}'+
  '.m3dv-bar button.on{background:#0f172a;color:#fff;border-color:#0f172a}'+
  '.m3dv-info{position:absolute;left:8px;right:8px;bottom:8px;font:500 12.5px Outfit,system-ui,sans-serif;color:#0f172a;background:rgba(255,255,255,.9);border-radius:8px;padding:5px 9px;pointer-events:none}'+
  '.m3dv-ley{position:absolute;right:10px;top:48px;display:flex;flex-direction:column;gap:3px;font:600 11.5px Outfit,system-ui,sans-serif;color:#0f172a;background:rgba(255,255,255,.8);border-radius:8px;padding:5px 8px;pointer-events:none}'+
  '.m3dv-ley i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:5px;vertical-align:-1px;border:1px solid rgba(15,23,42,.4)}';
  document.head.appendChild(st);
}
window.Mol3D={visor:visor,color:col,sub:formulaBonita};
})();
