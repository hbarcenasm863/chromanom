/* ═══ r3d.js — piezas 3D de Blender para las simulaciones (igual en IonNom y ChromaNom; solo cambia la carpeta BASE).
   Las piezas salen de herramientas/blender/piezas_lab.py y están en la carpeta img/r3d/.
   La simulación sigue calculando y moviendo todo; esto solo cambia CÓMO se dibuja cada objeto.
   · Piezas teñibles (dos capas: sombra y brillo): toman el color exacto que pide la simulación (los del MDEC incluidos).
   · Si una pieza aún no cargó, cada función dibuja una versión sencilla (o devuelve false) y la página se repinta al llegar.
   Uso: R3D.bola(ctx,x,y,r,color) · R3D.vara(ctx,x1,y1,x2,y2,grosor,color) · R3D.img(ctx,'matraz',x,y,w,h,{c:color,a:alfa,rot:rad})
        R3D.vaso(ctx,x,y,w,h) · R3D.liquido(ctx,x,y,w,h,color,alfa) · R3D.marco(ctx,x,y,w,h) · R3D.capsula(ctx,x,y,w,h,color)
        R3D.tubo(ctx,puntos,grosor,color) · R3D.llama(ctx,x,yBase,alto,t,azul) · R3D.bombillo(ctx,x,y,alto,brillo) ═══ */
(function(){
'use strict';
var src=(document.currentScript&&document.currentScript.src)||'',ver=(src.match(/\?.*$/)||[''])[0],BASE=src.replace(/[^\/]*$/,'')+'img/r3d/';
var TEN={};'esfera vara capsula enzima desnaturalizada grumo ribo_mayor ribo_menor arnt gota barra placa crisol'.split(' ').forEach(function(k){TEN[k]=1;});
var IM={},PI2=Math.PI*2,aviso=0,oyentes=[],cache={},nc=0,cols={},ncol=0;
function pide(f){if(IM[f])return IM[f];var i=new Image();IM[f]=i;i.decoding='async';i.onload=function(){i.ok=true;clearTimeout(aviso);aviso=setTimeout(function(){oyentes.forEach(function(g){g();});},40);};i.src=BASE+f+'.webp'+ver;return i;}
function lista(n){if(TEN[n]){var a=pide(n+'-s'),b=pide(n+'-b');return !!(a.ok&&b.ok);}return !!pide(n).ok;}
/* color css → [r,g,b,a] */
var cx0=document.createElement('canvas').getContext('2d');
function color(c){var v=cols[c];if(v)return v;cx0.fillStyle='#000';cx0.fillStyle=c;var s=cx0.fillStyle;
  if(s.charAt(0)==='#'){var n=parseInt(s.slice(1),16);v=[n>>16,n>>8&255,n&255,1];}else v=s.match(/[\d.]+/g).map(Number);
  if(ncol++>600){cols={};ncol=0;}return (cols[c]=v);}
function lienzo(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}
/* reduce por mitades para que las piezas pequeñas no se vean con dientes */
function reducir(im,w,h){var a=im,aw=im.naturalWidth||im.width,ah=im.naturalHeight||im.height;
  while(aw>w*2&&ah>h*2){var nw=Math.ceil(aw/2),nh=Math.ceil(ah/2),c=lienzo(nw,nh);c.getContext('2d').drawImage(a,0,0,nw,nh);a=c;aw=nw;ah=nh;}return a;}
function pieza(n,c,w){ /* devuelve un canvas ya teñido y de un tamaño cercano a w píxeles reales */
  if(!lista(n))return null;var s=IM[TEN[n]?n+'-s':n],W=s.naturalWidth,H=s.naturalHeight,k=1;while(k<16&&W/(k*2)>=w)k*=2;
  var rgb='';if(TEN[n]){var q=color(c||'#94a3b8');rgb='rgb('+q[0]+','+q[1]+','+q[2]+')';}
  var key=n+'|'+k+'|'+rgb;if(cache[key])return cache[key];
  var tw=Math.max(1,Math.round(W/k)),th=Math.max(1,Math.round(H/k)),o=lienzo(tw,th),x=o.getContext('2d');
  x.drawImage(reducir(s,tw,th),0,0,tw,th);
  if(TEN[n]){x.globalCompositeOperation='multiply';x.fillStyle=rgb;x.fillRect(0,0,tw,th);x.globalCompositeOperation='destination-in';x.drawImage(reducir(s,tw,th),0,0,tw,th);
    x.globalCompositeOperation='source-over';x.drawImage(reducir(IM[n+'-b'],tw,th),0,0,tw,th);}
  if(nc++>500){cache={};nc=1;}return (cache[key]=o);}
function escala(ctx){var m=ctx.getTransform?ctx.getTransform():{a:1,b:0};return Math.hypot(m.a,m.b)||1;}
function img(ctx,n,x,y,w,h,o){o=o||{};var p=pieza(n,o.c,Math.abs(w)*escala(ctx));if(!p)return false;var g=ctx.globalAlpha,al=o.a==null?1:o.a;if(o.c)al*=color(o.c)[3];ctx.globalAlpha=g*al;
  if(o.rot){ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate(o.rot);ctx.drawImage(p,-w/2,-h/2,w,h);ctx.restore();}else ctx.drawImage(p,x,y,w,h);ctx.globalAlpha=g;return true;}
function bola(ctx,x,y,r,c){if(!(r>0)||img(ctx,'esfera',x-r,y-r,r*2,r*2,{c:c}))return;ctx.beginPath();ctx.arc(x,y,r,0,PI2);ctx.fillStyle=c;ctx.fill();}
function vara(ctx,x1,y1,x2,y2,g,c){var L=Math.hypot(x2-x1,y2-y1);if(L<.5)return;var p=pieza('vara',c,40);
  if(!p){ctx.strokeStyle=c;ctx.lineWidth=g;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();return;}
  var a=ctx.globalAlpha;ctx.save();ctx.globalAlpha=a*color(c)[3];ctx.translate(x1,y1);var an=Math.atan2(y2-y1,x2-x1);if(an>1.6||an<-1.6){ctx.translate(x2-x1,y2-y1);an+=Math.PI;}
  ctx.rotate(an);ctx.drawImage(p,p.width*.3,0,p.width*.4,p.height,0,-g/2,L,g);ctx.restore();}
function osc(c,f){var q=color(c);return 'rgba('+[0,1,2].map(function(i){return Math.round(f<0?q[i]*(1+f):q[i]+(255-q[i])*f);}).join(',')+','+q[3]+')';}
/* tubo curvo (hebras, cadenas): mismo sombreado de la vara, siguiendo una lista de puntos */
function tubo(ctx,pts,g,c){if(pts.length<2)return;var lj=ctx.lineJoin,lc=ctx.lineCap;ctx.lineJoin='round';ctx.lineCap='round';
  [[0,1,osc(c,-.42)],[-.06,.76,c],[-.17,.26,osc(c,.55)]].forEach(function(k){ctx.strokeStyle=k[2];ctx.lineWidth=g*k[1];ctx.beginPath();pts.forEach(function(p,i){i?ctx.lineTo(p[0],p[1]+k[0]*g):ctx.moveTo(p[0],p[1]+k[0]*g);});ctx.stroke();});
  ctx.lineJoin=lj;ctx.lineCap=lc;ctx.lineWidth=1;}
/* líquido dentro de un recipiente redondo: cuerpo sombreado y superficie en elipse */
function liquido(ctx,x,y,w,h,c,a){if(h<=0)return;var ry=Math.min(w*.055,h*.5),g=ctx.globalAlpha,q=color(c);ctx.save();ctx.globalAlpha=g*(a==null?1:a)*q[3];
  var col='rgb('+q[0]+','+q[1]+','+q[2]+')';var b=y+h,k=Math.min(2.2*ry,h);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,b-k);ctx.quadraticCurveTo(x,b-ry*.85,x+w*.1,b-ry*.4);ctx.ellipse(x+w/2,b-ry,w/2,ry,0,Math.PI-.6435,.6435,true);ctx.quadraticCurveTo(x+w,b-ry*.85,x+w,b-k);ctx.lineTo(x+w,y);ctx.ellipse(x+w/2,y,w/2,ry,0,0,Math.PI,false);ctx.closePath();ctx.fillStyle=col;ctx.fill();
  ctx.globalAlpha=g;var s=ctx.createLinearGradient(x,0,x+w,0);s.addColorStop(0,'rgba(13,45,66,.20)');s.addColorStop(.16,'rgba(255,255,255,.10)');s.addColorStop(.3,'rgba(255,255,255,.20)');s.addColorStop(.6,'rgba(255,255,255,0)');s.addColorStop(1,'rgba(13,45,66,.22)');ctx.fillStyle=s;ctx.fill();
  ctx.beginPath();ctx.ellipse(x+w/2,y,w/2,ry,0,0,PI2);ctx.globalAlpha=g*(a==null?1:a)*q[3];ctx.fillStyle=col;ctx.fill();ctx.globalAlpha=g;ctx.fillStyle='rgba(255,255,255,.34)';ctx.fill();ctx.strokeStyle='rgba(13,45,66,.25)';ctx.lineWidth=1;ctx.stroke();ctx.restore();}
/* vaso de precipitados con interior x,y,w,h: elige el más parecido a esa proporción */
function vaso(ctx,x,y,w,h){var k=w/h,n=k<.86?'vaso_alto':k<1.3?'vaso':'vaso_ancho',ry=w*.06;
  if(img(ctx,n,x-w*.027,y-ry,w*1.054,h+ry*1.15))return;
  ctx.strokeStyle='#334155';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+h);ctx.lineTo(x+w,y+h);ctx.lineTo(x+w,y);ctx.stroke();ctx.lineWidth=1;}
/* marco de acero de una cámara: interior x,y,w,h y barras de grosor t (nueve porciones) */
function marco(ctx,x,y,w,h,t){t=t||10;var p=pieza('marco',null,420);if(!p){ctx.strokeStyle='#64748b';ctx.lineWidth=3;ctx.strokeRect(x,y,w,h);ctx.lineWidth=1;return;}
  var S=p.width,Q=p.height,e=S*.06,f=Q*.06,X=[x-t,x,x+w],Y=[y-t,y,y+h],A=[t,w,t],B=[t,h,t],sx=[0,e,S-e],sy=[0,f,Q-f],sw=[e,S-2*e,e],sh=[f,Q-2*f,f];
  for(var i=0;i<3;i++)for(var j=0;j<3;j++)if(i!==1||j!==1)ctx.drawImage(p,sx[i],sy[j],sw[i],sh[j],X[i],Y[j],A[i],B[j]);}
/* cápsula o ficha redondeada de cualquier largo */
function capsula(ctx,x,y,w,h,c){if(w<=h*1.04)return img(ctx,'esfera',x+(w-h)/2,y,h,h,{c:c});var p=pieza('capsula',c,h*3*escala(ctx));if(!p)return false;
  var r=p.height/2,e=h/2;ctx.drawImage(p,0,0,r,p.height,x,y,e,h);ctx.drawImage(p,r*1.4,0,p.width-r*2.8,p.height,x+e-.05,y,w-h+.1,h);ctx.drawImage(p,p.width-r,0,r,p.height,x+w-e,y,e,h);return true;}
function llama(ctx,x,yb,h,t,azul){var k=1+.09*Math.sin(t*13+x)+.05*Math.sin(t*29+x*2),hh=h*k,w=h*.47*(2-k);ctx.save();ctx.translate(x,yb);ctx.transform(1,0,.05*Math.sin(t*9+x),1,0,0);var ok=img(ctx,azul?'llama_azul':'llama',-w/2,-hh,w,hh);ctx.restore();return ok;}
/* bombillo centrado en x,y (centro del vidrio); brillo de 0 a 1 */
function bombillo(ctx,x,y,h,b){var w=h*.6,g=ctx.globalAlpha;if(!lista('bombillo_off')||!lista('bombillo_on')){ctx.fillStyle=b>.1?'#fde047':'#94a3b8';ctx.beginPath();ctx.arc(x,y,h*.3,0,PI2);ctx.fill();return;}
  if(b>0){var r=h*1.25,q=ctx.createRadialGradient(x,y,2,x,y,r);q.addColorStop(0,'rgba(253,224,71,'+.75*b+')');q.addColorStop(1,'rgba(253,224,71,0)');ctx.fillStyle=q;ctx.beginPath();ctx.arc(x,y,r,0,PI2);ctx.fill();}
  img(ctx,'bombillo_off',x-w/2,y-h*.36,w,h);if(b>0){ctx.globalAlpha=g*Math.min(1,b);img(ctx,'bombillo_on',x-w/2,y-h*.36,w,h);ctx.globalAlpha=g;}}
window.R3D={img:img,bola:bola,vara:vara,tubo:tubo,liquido:liquido,vaso:vaso,marco:marco,capsula:capsula,llama:llama,bombillo:bombillo,lista:lista,url:function(n){return BASE+n+'.webp'+ver;},alCargar:function(f){oyentes.push(f);}};
})();
