#!/usr/bin/env node
/* Revisa las animaciones de reacciones (rxna-*.js): valencia de cada átomo y balance de átomos y carga en TODOS los cuadros,
   choques, límites, longitud de los textos, colores MDEC del nombre y lenguaje de mecanismo (no se usa en bachillerato).
   Uso: node herramientas/validar-rxnanim.js [clave…] */
const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'..');
global.window={};fs.readdirSync(dir).filter(f=>/^rxna-\d+\.js$/.test(f)).sort().forEach(f=>(0,eval)(fs.readFileSync(path.join(dir,f),'utf8')));
const D=window.RXNANIM||{},pide=process.argv.slice(2);let er=0,av=0;const E=(w,m)=>{er++;console.log('ERROR ',w+':',m);},A=(w,m)=>{av++;console.log('aviso ',w+':',m);};
const SUB='₀₁₂₃₄₅₆₇₈₉',VAL={C:4,N:3,O:2,S:2,H:1,Cl:1,Br:1,I:1,Na:1,K:1,Mg:2,B:3};
const GRUPO={'R':1,'R′':1,'Ar':1,'…':1,'NO₂':1,'O₂N':1,'SO₃H':1,'HO₃S':1,'COOH':1,'HOOC':1,'CN':1,'NC':1,'MgBr':1,'BrMg':1,'C₂H₅':1,'CHO':1,'COCl':1};
function cuenta(t,m,k){const re=/([A-Z][a-z]?)([₀-₉]*)/g;let x;while((x=re.exec(t.replace(/^(R′?|Ar)$/,''))))m[x[1]]=(m[x[1]]||0)+(k||1)*(x[2]?+[...x[2]].map(c=>SUB.indexOf(c)).join(''):1);}
const car=q=>!q?0:(parseInt(q)||1)*(q.includes('−')?-1:1);
function libre(t,q){if(t in GRUPO)return GRUPO[t];const m={};cuenta(t,m);const ks=Object.keys(m).filter(k=>k!=='H');if(!ks.length)return m.H===1?(car(q)>0?0:1):null;if(ks.length>1||m[ks[0]]>1)return null;
  let v=VAL[ks[0]];if(v==null)return null;const c=car(q);if(/^(Na|K|Mg)$/.test(ks[0]))v-=c;else if(ks[0]==='N'||ks[0]==='O'||ks[0]==='S'||/^(Cl|Br|I)$/.test(ks[0]))v+=c;else if(ks[0]==='C')v-=Math.abs(c);else if(ks[0]==='B')v-=c;return v-(m.H||0);}
const an=ch=>/[₀-₉]/.test(ch)?.42:/[a-zé]/.test(ch)?.52:/[HNOGMK]/.test(ch)?.74:ch==='…'?.9:/[\[\].]/.test(ch)?.36:.66,ancho=t=>[...t].reduce((s,c)=>s+an(c),0)*20;
function caja(t){if(!t)return [0,0];const w=ancho(t);if(/^(H₃C|H₂C|HC|HO|H₂N|O₂N|HO₃S|NC|HOOC|HN|BrMg|R′O|RO)$/.test(t)){const u=an(t[t.length-1])*10;return [-w+u,u];}if(/^(CH|NH|OH|OC|CO|CN|CC|NO|SO|C[A-Z₀-₉])/.test(t)){const a=an(t[0])*10;return [-a,w-a];}return [-w/2,w/2];}
const choca=(a,b,m)=>a[0]<b[2]-m&&b[0]<a[2]-m&&a[1]<b[3]-m&&b[1]<a[3]-m;
const MEC=/mecanismo|carbocati|nucle[oó]f|electr[oó]f|radical|homol[ií]t|heterol[ií]t|intermediari|\bS[NE]?[12]\b|\bE[12]\b|electr[oó]n|enlaces? [πσ]|tetra[eé]dric|enolato|arenio|grupo saliente/i;
let n=0;for(const k in D){if(pide.length&&!pide.includes(k))continue;n++;const d=D[k];
  if(!d.tit||!d.tipo||!d.pre)E(k,'falta tit, tipo o pre');else{if(d.pre.o.length<3||d.pre.o.some(o=>!o[1]))E(k,'pre necesita 3 opciones con explicación');const L=d.pre.o.map(o=>o[0].length);if(L[0]>1.6*Math.max(...L.slice(1)))A(k,'la opción correcta es mucho más larga');}
  if(d.c.length<3||d.c.length>7)E(k,'debe tener de 3 a 7 cuadros');if(!d.c[d.c.length-1].ec)E(k,'el último cuadro necesita ec');
  const todo=JSON.stringify([d.tit,d.pre,d.c.map(c=>[c.n,c.d,c.et,c.cond,c.nom])]),mm=todo.match(MEC);if(mm)E(k,'lenguaje de mecanismo: '+mm[0]);
  if(/[A-Z₀-₉]\([A-Z]|\([A-Z][^)]*\)[₀-₉]/.test(todo+d.c.map(c=>c.ec).join())&&!d.par)E(k,'fórmula con paréntesis (si es norma, pon par:1)');
  let e={p:d.p,b:d.b||{},v:d.v||{},t:d.at,q:d.q||{}},ref=null;for(const i in d.at)if(!d.p[i])E(k,'sin posición '+i);
  d.c.forEach((c,j)=>{const w=k+' cuadro '+(j+1),pr=e;e={p:{...e.p,...c.p},b:{...e.b,...c.b},v:{...e.v,...c.v},t:{...e.t,...c.t},q:{...e.q,...c.q}};
    if(!c.n||!c.d)E(w,'falta n o d');if(c.n.length>24)A(w,'n largo');if(c.d.length>230)E(w,'d muy largo ('+c.d.length+')');
    for(const o of ['p','v','t','q'])for(const i in c[o]||{})if(!(i in d.at))E(w,o+' de átomo inexistente '+i);
    for(const i of [...(c.act||[]),...Object.keys(c.re||{})])if(!(i in d.at))E(w,'resalta átomo inexistente '+i);
    const vis=Object.keys(d.at).filter(i=>e.v[i]!==0),sum={};vis.forEach(i=>sum[i]=0);
    for(const x in e.b){const [a,b]=x.split('-');if(!(a in d.at)||!(b in d.at)){E(w,'enlace inexistente '+x);continue;}if(e.b[b+'-'+a])E(w,'enlace repetido '+x);if(!e.b[x])continue;if(sum[a]!=null)sum[a]+=e.b[x];if(sum[b]!=null)sum[b]+=e.b[x];
      if(sum[a]!=null&&sum[b]!=null){const L=Math.hypot(e.p[a][0]-e.p[b][0],e.p[a][1]-e.p[b][1]);if(L<28||L>105)A(w,'enlace '+x+' mide '+L.toFixed(0));
        vis.forEach(i=>{if(i===a||i===b||!e.t[i])return;const A0=e.p[a],B0=e.p[b],P=e.p[i],T=((P[0]-A0[0])*(B0[0]-A0[0])+(P[1]-A0[1])*(B0[1]-A0[1]))/(L*L);if(T>0.05&&T<.95&&Math.hypot(P[0]-A0[0]-T*(B0[0]-A0[0]),P[1]-A0[1]-T*(B0[1]-A0[1]))<11)E(w,'el enlace '+x+' pasa por encima de '+i);});}}
    const m={};let Q=0;vis.forEach(i=>{const t=e.t[i];Q+=car(e.q[i]);if(t===''){m.C=(m.C||0)+1;const h=4-sum[i];if(h<0||h%1)E(w,'vértice '+i+' con '+sum[i]+' enlaces');m.H=(m.H||0)+h;return;}
      cuenta(t.replace(/[\[\]…]/g,''),m);if(/^\[/.test(t)){if(sum[i])E(w,t+' no puede llevar enlaces; cambia la letra a O o H');return;}const l=libre(t,e.q[i]);if(l==null){if(!(d.sin||[]).includes(i)&&!/^(H₂O|HCl|HBr|NaOH|NaCl|NaBr|KBr|H₂|N₂|CO₂|NH₃|H₂SO₄)$/.test(t))A(w,'no sé la valencia de '+t);}else if(l!==sum[i])E(w,i+' «'+t+(e.q[i]||'')+'» tiene '+sum[i]+' enlaces y debe tener '+l);});
    /* choques a mitad de camino: dos letras que se mueven no deben pasar una sobre otra */
    if(j){const ya={};for(const z of [.2,.35,.5,.65,.8]){const M=vis.filter(i=>e.t[i]&&pr.v[i]!==0).map(i=>{const b=caja(e.t[i]),X=pr.p[i][0]+z*(e.p[i][0]-pr.p[i][0]),Y=pr.p[i][1]+z*(e.p[i][1]-pr.p[i][1]);return [X+b[0],Y-8,X+b[1],Y+8,i];});
      M.forEach((a,x)=>M.slice(x+1).forEach(b=>{if(choca(a,b,3)&&!ya[a[4]+b[4]]){ya[a[4]+b[4]]=1;A(w,a[4]+' pasa sobre '+b[4]+' al moverse');}}));}}
    const f=Object.keys(m).filter(x=>m[x]).sort().map(x=>x+m[x]).join(' ')+' q'+Q;if(ref===null)ref=f;else if(f!==ref)E(w,'no se conserva la materia: '+ref+' → '+f);
    const cj=vis.filter(i=>e.t[i]).map(i=>{const b=caja(e.t[i]),p=e.p[i];return [p[0]+b[0],p[1]-9,p[0]+b[1]+(e.q[i]?10:0),p[1]+9,i+' «'+e.t[i]+'»'];});
    const tx=[[200,8,280,26,'tipo']];(c.nom||[]).forEach(x=>{const t=x[2].replace(/:[rcig](?=\||$)/g,'').replace(/\|/g,'');const l=t.length*7.9;tx.push([x[0]-l/2,x[1]-8,x[0]+l/2,x[1]+8,t]);if(/:/.test(x[2])&&x[2].split('|').some(y=>!/:[rcig]$/.test(y)&&!/^[\s−-]*(ácido )?$/.test(y)))A(w,'parte del nombre sin color MDEC: '+x[2]);});
    (c.et||[]).forEach(x=>x[2].split('\n').forEach((l,i)=>{const L=l.length*(x[3]==='g'?6.6:7.6)+(x[3]==='k'?18:0);tx.push([x[0]-L/2,x[1]+i*17-8,x[0]+L/2,x[1]+i*17+8,l]);}));
    if(c.cond){const z=c.cond;if(z[0]!=='nada')tx.push([z[2]-15,z[3]-17,z[2]+15,z[3]+17,'icono']);z[1].split('\n').forEach((l,i)=>{const L=l.length*7,y=z[3]+(z[0]==='nada'?0:29)+i*16;tx.push([z[2]-L/2,y-8,z[2]+L/2,y+8,l]);});}
    (c.tubo||[]).forEach(x=>{const L=x[3].length*6.9;tx.push([x[0]-12,x[1]-25,x[0]+12,x[1]+23,'tubo'],[x[0]-L/2,x[1]+26,x[0]+L/2,x[1]+42,x[3]]);});
    if(c.fl)tx.push([c.fl[0],c.fl[2]-6,c.fl[1],c.fl[2]+6,'flecha']);if(c.ec)tx.push([6,237,474,264,'ecuación']);
    const T=[...cj,...tx];T.forEach((a,i)=>{if(a[0]<4||a[2]>476||a[1]<3||a[3]>268)E(w,a[4]+' se sale del lienzo');for(let z=i+1;z<T.length;z++)if(choca(a,T[z],1.5))E(w,a[4]+' choca con '+T[z][4]);});
    for(const x in e.b){if(!e.b[x])continue;const [a,b]=x.split('-');if(sum[a]==null||sum[b]==null)continue;tx.forEach(r=>{for(let z=.1;z<.95;z+=.1){const X=e.p[a][0]+z*(e.p[b][0]-e.p[a][0]),Y=e.p[a][1]+z*(e.p[b][1]-e.p[a][1]);if(X>r[0]&&X<r[2]&&Y>r[1]&&Y<r[3]){E(w,'el enlace '+x+' cruza el texto «'+r[4]+'»');break;}}});}
  });
  /* balance de la ecuación final */
  const ec=(d.c[d.c.length-1].ec||'').split(/→|⇌/);if(ec.length===2&&!d.ecn){const lado=s=>{const m={};let q=0;s.split(/ \+ /).forEach(x=>{x=x.trim().replace(/[−=≡]/g,(c,i,s0)=>/[⁺⁻]/.test(c)?c:'-');const co=x.match(/^(\d+) ?/),f=co?+co[1]:1;x=x.replace(/^\d+ ?/,'');if(/[⁺]/.test(x))q+=f;if(/[⁻]/.test(x))q-=f;
      let y=x;const r=/\(([^()]*)\)([₀-₉]*)/;while(r.test(y))y=y.replace(r,(_,g,z)=>g.repeat(z?+[...z].map(c=>SUB.indexOf(c)).join(''):1));cuenta(y.replace(/[\[\]⁺⁻]/g,''),m,f);});return Object.keys(m).sort().map(x=>x+m[x]).join(' ')+' q'+q;};
    const a=lado(ec[0]),b=lado(ec[1]);if(a!==b)E(k,'la ecuación no está balanceada: '+a+' → '+b);}
  else if(ec.length!==2&&ec[0])E(k,'la ecuación necesita una flecha →');}
console.log(n+' animaciones, '+er+' errores, '+av+' avisos');process.exit(er?1:0);
