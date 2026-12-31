/* ═══ ChromaNom — animaciones de las reacciones, con el estilo de los videos narrados (rxn-anim.js)
   <div data-rxna="aq-0"></div> arma la animación con window.RXNANIM['aq-0'] (archivos rxna-1.js … rxna-4.js).
   Regla del docente: sin mecanismo. Se ve qué entra, qué sale, qué enlace se rompe y cuál se forma, con un ejemplo real.
   Principios de Mayer: una sola animación por reacción, por partes y al ritmo del estudiante, con el texto pegado al dibujo,
   señales (rojo = se rompe, azul = se forma), pregunta antes de ver y sin adornos. El nombre va en los colores del MDEC.

   Datos: { tit, tipo:'Adición|Sustitución|Eliminación|Oxidación|Reducción|Ácido-base|Condensación|Hidrólisis|Polimerización',
     pre:{q, o:[[opción,explicación],…]}            la PRIMERA opción es la correcta; el sitio las baraja
     at:{c1:'C', h1:'H', m:'CH₃', v1:''}            '' = vértice de un anillo (carbono con sus H)
     p:{c1:[x,y],…}  b:{'c1-c2':2,…}  q:{}  v:{id:0}   estado inicial (lienzo de 480 × 270)
     ar:[['v1',…,'v6']]                             anillo aromático: enlaces de orden 1.5 y círculo
     c:[ cuadros ] }
   Cada cuadro hereda el anterior: { n:'nombre corto', d:'texto que se lee y se oye',
     p, b (0 = se rompe), v (0 = no se ve), t (cambia la letra), q (carga: '+' '−' ''),
     re:{id:'entra'|'sale'}, act:['c1',…] (resalta), et:[[x,y,'texto','n|t|k|g']] (normal, color del tipo, recuadro, pequeño gris),
     nom:[[x,y,'2-bromo:r|prop:c|an:i|o:g']] (partes del MDEC; un texto sin marcas va en color normal),
     cond:['luz|calor|cat|agua|frio|nada','Con luz',x,y], tubo:[[x,y,'#f59e0b','naranja']] (tubo de ensayo con el color que se observa y su letrero), fl:[x1,x2,y,'texto'] (flecha de reacción), ec:'CH₂=CH₂ + H₂ → CH₃−CH₃' }
   Revisar siempre con herramientas/validar-rxnanim.js (valencias, balance de átomos y carga, choques, MDEC). ═══ */
(function(){
'use strict';
var W=480,H=270,F=20,AZ='#1d4ed8',RJ='#c81e1e',TX='#0d2d42',GR='#475569';
var TIPO={'Adición':'#4d6b0a','Sustitución':'#1d4ed8','Eliminación':'#9f1239','Oxidación':'#9a3412','Reducción':'#5b21b6','Ácido-base':'#9f1239','Condensación':'#0f5e73','Hidrólisis':'#1e40af','Polimerización':'#5b21b6'};
var MD={r:'#0e7490',c:'#14532d',i:'#92400e',g:'#9a4a78'};
var CO={H:'#475569',C:TX,O:'#c81e1e',N:'#1d4ed8',Cl:'#15803d',Br:'#9a3412',I:'#6d28d9',S:'#854d0e',Na:'#6d28d9',K:'#6d28d9',Mg:'#3f6212'};
var css='.ra{border:1.5px solid #cbd5e1;border-radius:14px;background:#fff;color:#0d2d42;margin:14px 0;padding:12px}'
+'.ra h4{font-size:1.02rem;line-height:1.35;margin:0 0 8px;color:#0d2d42}.ra-f{border-radius:12px;overflow:hidden;background:radial-gradient(ellipse at 50% 42%,#eaf3f9 0,#dfeaf2 55%,#c9d6df 100%)}'
+'.ra-f svg{display:block;width:100%;height:auto;font-family:Outfit,sans-serif}'
+'.ra-d{min-height:4.6em;padding:10px 4px 4px;font-size:1rem;line-height:1.5;color:#0d2d42}.ra-d b{display:block;font-size:.84rem;color:#475569;margin-bottom:2px}'
+'.ra-c,.ra-s{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;align-items:center}'
+'.ra button{font:inherit;font-size:.88rem;font-weight:700;line-height:1.3;border:1.5px solid #94a3b8;border-radius:10px;background:#fff;color:#0d2d42;min-height:42px;padding:8px 13px;cursor:pointer}'
+'.ra button:focus-visible{outline:3px solid #0072B2;outline-offset:2px}.ra button.go{background:#0d2d42;color:#fff;border-color:#0d2d42;min-width:8.6em}.ra button[aria-pressed=true],.ra button[aria-current=step]{border-color:#0d2d42;box-shadow:inset 0 0 0 1px #0d2d42}'
+'.ra button:disabled{opacity:.45;cursor:default}.ra-s button{font-weight:600;font-size:.82rem;min-height:36px;padding:6px 10px;background:#f8fafc}'
+'.ra-q{border:1.5px solid #cbd5e1;border-radius:12px;background:#f8fafc;padding:10px 12px;margin:0 0 10px}.ra-q p{margin:0 0 8px;font-weight:700;line-height:1.45}.ra-o{display:grid;gap:7px}.ra-o button{text-align:left;font-weight:500}'
+'.ra-r{margin-top:8px;line-height:1.5;font-size:.93rem}.ra-r:empty{display:none}'
+'.ra.en-pantalla .ra-f{flex:0 0 auto;align-self:center;width:min(100%,calc((100dvh - 250px)*1.777))}.ra.en-pantalla .ra-q{display:none}.ra.en-pantalla .ra-d{font-size:1.15rem;min-height:3.2em}'
+'@media (orientation:landscape) and (max-height:500px){.ra.en-pantalla .ra-f{width:min(100%,calc((100dvh - 170px)*1.777))}.ra.en-pantalla .ra-s{display:none}.ra.en-pantalla .ra-d{min-height:0;font-size:.95rem}}'
+'@media print{.ra-c,.ra-s{display:none}}';
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function lerp(a,b,t){return a+(b-a)*t;}
function sua(u){u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);}
function mez(a,b){var o={},k;for(k in a||{})o[k]=a[k];for(k in b||{})o[k]=b[k];return o;}
function mezclar(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x;}return a;}
function anchoLetra(ch){return /[₀-₉]/.test(ch)?.42:/[a-zé]/.test(ch)?.52:/[HNOGMK]/.test(ch)?.74:ch==='…'?.9:/[\[\].]/.test(ch)?.36:.66;}
function ancho(t){var w=0;for(var i=0;i<t.length;i++)w+=anchoLetra(t[i]);return w*F;}
/* caja de la letra: el enlace apunta siempre al átomo central (la C de CH₃ o de H₃C), no al centro del texto */
function caja(t){if(!t)return [0,0];var w=ancho(t);if(/^(H₃C|H₂C|HC|HO|H₂N|O₂N|HO₃S|NC|HOOC|HN|BrMg|R′O|RO)$/.test(t)){var u=anchoLetra(t[t.length-1])*F/2;return [-w+u,u];}
  var m=t.match(/^(CH|NH|OH|OC|CO|CN|CC|NO|SO|C[A-Z₀-₉])/);if(m){var a=anchoLetra(t[0])*F/2;return [-a,w-a];}return [-w/2,w/2];}
function corte(p,q,c){ /* punto donde la recta p→q sale de la caja de la letra de p */
  if(c[0]===0&&c[1]===0)return p;var dx=q[0]-p[0],dy=q[1]-p[1],m=3,k=1;
  if(dx>0)k=Math.min(k,(c[1]+m)/dx);else if(dx<0)k=Math.min(k,(c[0]-m)/dx);
  if(dy)k=Math.min(k,(F*.46+m-1)/Math.abs(dy));return [p[0]+dx*k,p[1]+dy*k];}
function cuadros(D){var e={p:D.p,b:D.b||{},v:D.v||{},t:D.at,q:D.q||{}};return D.c.map(function(c){
  e={p:mez(e.p,c.p),b:mez(e.b,c.b),v:mez(e.v,c.v),t:mez(e.t,c.t),q:mez(e.q,c.q)};return mez(c,e);});}
function linea(a,b,col,w,op,dash){return '<line x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" opacity="'+op.toFixed(2)+'"'+(dash?' stroke-dasharray="5 5"':'')+'/>';}
function enlace(a,b,n,col,w,op,dash,lado){ /* n líneas paralelas; lado = solo esa línea (la que se rompe o se forma) */
  var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L*3,ny=dx/L*3,s='';
  for(var i=0;i<n;i++){if(lado!=null&&i<lado)continue;var o=(i-(n-1)/2)*2;s+=linea([a[0]+nx*o,a[1]+ny*o],[b[0]+nx*o,b[1]+ny*o],col,w,op,dash);}return s;}
function partes(s){if(s.indexOf(':')<0)return '<tspan>'+esc(s)+'</tspan>';return s.split('|').map(function(x){var i=x.lastIndexOf(':'),k=i<0?'':x.slice(i+1);if(!MD[k])return '<tspan>'+esc(x)+'</tspan>';return '<tspan fill="'+MD[k]+'">'+esc(x.slice(0,i))+'</tspan>';}).join('');}
function texto(x,y,s,fs,col,w,op,an){return '<text x="'+x+'" y="'+y+'" font-size="'+fs+'" font-weight="'+w+'" fill="'+col+'" text-anchor="'+(an||'middle')+'" dominant-baseline="central" opacity="'+(op==null?1:op).toFixed(2)+'" stroke="#eef5fa" stroke-width="3.4" stroke-linejoin="round" paint-order="stroke" xml:space="preserve">'+s+'</text>';}
function icono(k,x,y,g){
  if(k==='luz')return '<circle cx="'+x+'" cy="'+y+'" r="24" fill="url(#'+g+')"/><circle cx="'+x+'" cy="'+y+'" r="10" fill="#fde047"/>';
  if(k==='calor')return '<path d="M'+x+' '+(y-17)+'c3 9 11 12 11 21a11 11 0 0 1-22 0c0-6 5-8 6-13 2 2 3 4 3 6 2-4 3-8 2-14z" fill="#ea580c"/><path d="M'+x+' '+(y+1)+'c2 4 5 5 5 9a5 5 0 0 1-10 0c0-4 4-5 5-9z" fill="#fde047"/>';
  if(k==='agua')return '<path d="M'+x+' '+(y-15)+'c5 8 10 12 10 19a10 10 0 0 1-20 0c0-7 5-11 10-19z" fill="#38bdf8" stroke="#0369a1" stroke-width="1.5"/>';
  if(k==='cat')return '<path d="M'+(x-6)+' '+(y-15)+'h12M'+(x-4)+' '+(y-15)+'v10l-10 18h28l-10-18v-10" fill="#fff" stroke="#475569" stroke-width="2" stroke-linejoin="round"/><path d="M'+(x-9.5)+' '+(y+5)+'h19l4.5 8h-28z" fill="#94a3b8"/>';
  if(k==='frio')return '<g stroke="#0369a1" stroke-width="2.4" stroke-linecap="round"><path d="M'+x+' '+(y-14)+'v28M'+(x-12)+' '+(y-7)+'l24 14M'+(x+12)+' '+(y-7)+'l-24 14"/></g>';
  return '';}
/* la carga va arriba a la derecha; si por ahí sale un enlace, en la esquina más despejada */
function carga(id,cj,P,b){
  var p=P[id],C=[[p[0]+cj[1]+6,p[1]-12],[p[0]+cj[0]-6,p[1]-12],[p[0]+cj[1]+6,p[1]+13],[p[0]+cj[0]-6,p[1]+13]],h=C[0],mj=-1;
  var ve=[];for(var e in b)if(b[e]){var x=e.split('-');if(x[0]===id)ve.push([P[x[1]],b[e]]);else if(x[1]===id)ve.push([P[x[0]],b[e]]);}
  C.forEach(function(c,i){var m=99;ve.forEach(function(v){if(!v[0])return;var dx=v[0][0]-p[0],dy=v[0][1]-p[1],t=Math.max(0,Math.min(1,((c[0]-p[0])*dx+(c[1]-p[1])*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(c[0]-p[0]-t*dx,c[1]-p[1]-t*dy)-(v[1]>1?3.5*(v[1]-1):0));});m=Math.min(m,11)-i*.01;if(m>mj+.5){mj=m;h=c;}});
  return h;}
function tubo(x,y,c){return '<path d="M'+(x-10)+' '+(y-24)+'v36a10 10 0 0 0 20 0v-36" fill="#fff" fill-opacity=".75"/><path d="M'+(x-10)+' '+(y-8)+'v20a10 10 0 0 0 20 0v-20z" fill="'+c+'"/><path d="M'+(x-10)+' '+(y-24)+'v36a10 10 0 0 0 20 0v-36" fill="none" stroke="#475569" stroke-width="1.8"/>';}
var n0=0;
function dibujo(D,Q,k,u,gid){ /* u: 0→1 dentro del cuadro: primero se rompe, luego se mueve y al final se forma */
  var B=Q[k],A=k?Q[k-1]:B,rom=k?sua(u/.3):1,mov=k?sua((u-.28)/.5):1,form=k?sua((u-.74)/.26):1,ent=k?sua((u-.5)/.5):1,col=TIPO[D.tipo]||TX,s='',P={},O={},id;
  for(id in B.p){var a=A.p[id]||B.p[id],b=B.p[id],va=A.v[id]===0?0:1,vb=B.v[id]===0?0:1;P[id]=[lerp(a[0],b[0],mov),lerp(a[1],b[1],mov)];O[id]=lerp(va,vb,mov);}
  (B.act||[]).forEach(function(i){s+='<circle cx="'+P[i][0]+'" cy="'+P[i][1]+'" r="17" fill="#fde68a" opacity="'+(.75*ent).toFixed(2)+'"/>';});
  for(id in B.re||{}){s+='<circle cx="'+P[id][0]+'" cy="'+P[id][1]+'" r="17" fill="'+(B.re[id]==='entra'?'#bfdbfe':'#fecaca')+'" opacity="'+(.9*Math.max(rom,k?0:1)).toFixed(2)+'"/>';}
  (D.ar||[]).forEach(function(r){var cx=0,cy=0;r.forEach(function(i){cx+=P[i][0]/r.length;cy+=P[i][1]/r.length;});var R=Math.hypot(P[r[0]][0]-cx,P[r[0]][1]-cy)*.58;s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+R.toFixed(1)+'" fill="none" stroke="'+GR+'" stroke-width="2"/>';});
  var L=mez(A.b,B.b),r1='',r2='';
  for(var e in L){var x=e.split('-'),oa=k?(A.b[e]||0):(B.b[e]||0),ob=B.b[e]||0,op=Math.min(O[x[0]],O[x[1]]);if(!P[x[0]]||!P[x[1]]||op<.02)continue;
    var c0=corte(P[x[0]],P[x[1]],caja(B.t[x[0]])),c1=corte(P[x[1]],P[x[0]],caja(B.t[x[1]])),na=Math.floor(oa),nb=Math.floor(ob),m=Math.min(na,nb);
    /* dorado del MDEC (③) solo en C=C y C≡C; los demás enlaces múltiples (C=O, O=O) van en gris */
    var ins=/^(C|CH|CH₂|HC|H₂C|)$/.test(B.t[x[0]])&&/^(C|CH|CH₂|HC|H₂C|)$/.test(B.t[x[1]])?'#b45309':GR,cc=(oa>=2&&ob>=2)?ins:GR;
    if(na===nb)r1+=enlace(c0,c1,nb,cc,2.3,op);
    else if(na>nb){if(m)r1+=enlace(c0,c1,m,m>1?ins:GR,2.3,op);r1+=enlace(c0,c1,na,mov>0||rom>.15?RJ:cc,2.8,op*(1-mov),rom>.15,m);}
    else{if(m)r1+=enlace(c0,c1,m,m>1?ins:GR,2.3,op*(1-form));r2+=enlace(c0,c1,nb,AZ,3.2,op*form);}}
  s+=r1+r2;
  for(id in B.p){if(O[id]<.02)continue;var tt=(mov>.6?B:A).t[id],cj=caja(tt),el0=(tt.match(/^\[?(Cl|Br|Na|Mg|[A-Z])/)||[])[1]||'C';
    if(/^(HO|H₂O|O₂N)$/.test(tt))el0='O';if(/^(H₂N|HN)$/.test(tt))el0='N';if(/^(H₃C|H₂C|HC)$/.test(tt))el0='C';if(tt==='R'||tt==='…')el0='C';
    if(tt)s+=texto((P[id][0]+cj[0]).toFixed(1),(P[id][1]+1).toFixed(1),esc(tt),F,CO[el0]||TX,700,O[id],'start');
    var qq=(mov>.6?B:A).q[id];if(qq){var pq=carga(id,cj,P,(mov>.6?B:A).b);s+=texto(pq[0].toFixed(1),pq[1].toFixed(1),qq,17,TX,800,O[id]);}}
  s+=texto(W/2,17,D.tipo,17,col,700);
  if(B.fl){var f=B.fl;s+=linea([f[0],f[2]],[f[1]-7,f[2]],col,3,ent)+'<path d="M'+f[1]+' '+f[2]+'l-11-6v12z" fill="'+col+'" opacity="'+ent+'"/>'+(f[3]?texto((f[0]+f[1])/2,f[2]-14,esc(f[3]),14,TX,600,ent):'');}
  if(B.cond){var z=B.cond,igual=k&&A.cond&&A.cond[1]===z[1],o2=igual?1:sua(u/.25);s+='<g opacity="'+o2.toFixed(2)+'">'+icono(z[0],z[2],z[3],gid);z[1].split('\n').forEach(function(l,i){s+=texto(z[2],z[3]+(z[0]==='nada'?0:29)+i*16,esc(l),14,TX,600);});s+='</g>';}
  (B.nom||[]).forEach(function(n){s+=texto(n[0],n[1],partes(n[2]),15.5,TX,700,ent);});
  (B.tubo||[]).forEach(function(n){s+='<g opacity="'+ent.toFixed(2)+'">'+tubo(n[0],n[1],n[2])+texto(n[0],n[1]+34,esc(n[3]),13.5,TX,600)+'</g>';});
  (B.et||[]).forEach(function(n){n[2].split('\n').forEach(function(l,i,ls){var y=n[1]+i*17;
    if(n[3]==='k'){var w=l.length*7.6+18;s+='<rect x="'+(n[0]-w/2)+'" y="'+(y-12)+'" width="'+w+'" height="24" rx="6" fill="#fff" stroke="'+col+'" stroke-width="1.5" opacity="'+ent.toFixed(2)+'"/>';s+='<text x="'+n[0]+'" y="'+y+'" font-size="14.5" font-weight="700" fill="'+col+'" text-anchor="middle" dominant-baseline="central" opacity="'+ent.toFixed(2)+'">'+esc(l)+'</text>';}
    else s+=texto(n[0],y,esc(l),n[3]==='g'?13:15,n[3]==='t'?col:n[3]==='g'?GR:TX,n[3]==='g'?600:700,ent);});});
  if(B.ec){var ll=B.ec.length,fs=Math.min(16,(W-36)/(ll*.6)),w2=Math.min(W-12,ll*fs*.6+24);s+='<g opacity="'+ent.toFixed(2)+'"><rect x="'+((W-w2)/2)+'" y="237" width="'+w2+'" height="27" rx="7" fill="#fff" stroke="'+col+'" stroke-width="1.5"/><text x="'+W/2+'" y="251" font-size="'+fs.toFixed(1)+'" font-weight="700" fill="'+TX+'" text-anchor="middle" dominant-baseline="central">'+esc(B.ec)+'</text></g>';}
  return s;}

function montar(box){
  var D=(window.RXNANIM||{})[box.getAttribute('data-rxna')];if(!D||box.dataset.listo)return;box.dataset.listo='1';box.classList.add('ra');
  if(!box.getAttribute('data-pantalla'))box.setAttribute('data-pantalla','la animación');
  var Q=cuadros(D),N=Q.length,k=0,u=1,play=false,hold=0,ult=0,raf=0,voz=false,hablando=false,gid='rag'+(n0++);
  var quieto=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  box.appendChild(el('h4','','🎬 '+D.tit));
  if(D.pre){var q=el('div','ra-q'),g=el('div','ra-o'),r=el('div','ra-r');r.setAttribute('role','status');q.appendChild(el('p','','🤔 Antes de ver: '+D.pre.q));
    mezclar(D.pre.o.map(function(o,i){return [o[0],o[1],!i];})).forEach(function(o){var b=el('button','',o[0]);b.type='button';b.setAttribute('aria-pressed','false');b.onclick=function(){g.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b);});r.innerHTML=(o[2]?'✅ ':'❌ ')+o[1]+' Compruébalo en la animación.';};g.appendChild(b);});
    q.appendChild(g);q.appendChild(r);box.appendChild(q);}
  var fig=el('div','ra-f'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('role','img');fig.appendChild(svg);box.appendChild(fig);
  var def='<defs><radialGradient id="'+gid+'"><stop offset="0" stop-color="#fde047"/><stop offset="1" stop-color="#fde047" stop-opacity="0"/></radialGradient></defs>';
  var d=el('div','ra-d');d.setAttribute('aria-live','polite');box.appendChild(d);
  var c=el('div','ra-c'),bA=el('button','','◀ Atrás'),bP=el('button','go'),bS=el('button','','Siguiente ▶'),bV=el('button','','🔊 Voz');[bA,bP,bS,bV].forEach(function(b){b.type='button';c.appendChild(b);});bV.setAttribute('aria-pressed','false');box.appendChild(c);
  if(!window.speechSynthesis)bV.style.display='none';
  var sal=el('div','ra-s'),bt=Q.map(function(x,i){var b=el('button','',(i+1)+'. '+x.n);b.type='button';b.onclick=function(){parar();ir(i);};sal.appendChild(b);return b;});box.appendChild(sal);
  function pinta(){svg.innerHTML=def+dibujo(D,Q,k,u,gid);}
  function panel(){d.innerHTML='<b>'+(k+1)+' de '+N+' · '+Q[k].n+'</b>'+Q[k].d;svg.setAttribute('aria-label',D.tit+'. '+Q[k].d);bA.disabled=!k;bS.disabled=k===N-1;
    bP.textContent=play?'⏸ Pausa':(k===N-1&&u>=1?'↻ Ver otra vez':'▶ Reproducir');bt.forEach(function(b,i){if(i===k)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});}
  function habla(){if(!window.speechSynthesis)return;speechSynthesis.cancel();hablando=false;if(!voz)return;var t=new SpeechSynthesisUtterance(leer(Q[k].d));t.lang='es-CO';t.rate=.95;var v=speechSynthesis.getVoices().filter(function(x){return /^es/i.test(x.lang);});t.voice=v.filter(function(x){return /CO|MX|US|419/i.test(x.lang);})[0]||v[0]||null;hablando=true;t.onend=t.onerror=function(){hablando=false;};speechSynthesis.speak(t);}
  function ir(i){k=Math.max(0,Math.min(N-1,i));u=quieto||!k?1:0;hold=0;panel();habla();pide();}
  function parar(){play=false;if(window.speechSynthesis)speechSynthesis.cancel();hablando=false;panel();}
  function pide(){if(!raf){ult=0;raf=requestAnimationFrame(marco);}}
  function marco(t){raf=0;if(!box.isConnected)return;var dt=ult?Math.min(.05,(t-ult)/1000):.016;ult=t;
    if(u<1){u=Math.min(1,u+dt/2.6);pinta();if(u>=1)panel();}
    else{pinta();if(play){hold+=dt;if(hold>Q[k].d.split(' ').length*.27+.8&&!hablando){if(k<N-1)ir(k+1);else parar();}}}
    if(u<1||play){if(!raf)raf=requestAnimationFrame(marco);}}
  bA.onclick=function(){parar();ir(k-1);u=1;pide();};bS.onclick=function(){parar();ir(k+1);};
  bP.onclick=function(){if(play){parar();return;}play=true;document.dispatchEvent(new CustomEvent('ra-play',{detail:box}));if(k===N-1&&u>=1)ir(0);else{hold=0;panel();habla();pide();}};
  bV.onclick=function(){voz=!voz;bV.setAttribute('aria-pressed',voz);if(voz)habla();else{speechSynthesis.cancel();hablando=false;}};
  document.addEventListener('ra-play',function(e){if(e.detail!==box&&play)parar();});
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){if(!e[0].isIntersecting&&play)parar();}).observe(fig);
  box.raIr=function(i,v){play=false;k=i;u=v==null?1:v;panel();pinta();};
  pinta();panel();}
/* Lo que la voz del navegador lee mal: fórmulas, flechas y signos */
function leer(t){return t.replace(/<[^>]+>/g,'').replace(/C=C/g,'carbono, carbono').replace(/[₀-₉]/g,function(c){return ' '+'₀₁₂₃₄₅₆₇₈₉'.indexOf(c)+' ';}).replace(/→/g,' produce ').replace(/(\d)-(\d)/g,'$1 $2').replace(/−/g,' ');}
function iniciar(){if(!document.getElementById('ra-css')){var s=el('style');s.id='ra-css';s.textContent=css;document.head.appendChild(s);}document.querySelectorAll('[data-rxna]').forEach(montar);if(window.PANTALLA_MONTAR)window.PANTALLA_MONTAR();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
window.RXNANIM_MOTOR={montar:montar,iniciar:iniciar};
})();
