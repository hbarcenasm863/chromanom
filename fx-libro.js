/* ════════════════════════════════════════════════════════════════════════
   ChromaNom — motor de fórmulas «tipo libro» (FX)
   Lo usan reacciones.html (ecuaciones de las tarjetas) y docente.html
   (ejercicios de reacción de guías, talleres y evaluaciones).
   Notación: ⟦arriba|base|abajo⟧ apila sustituyentes sobre un átomo;
   @ring / @chex / @cprop dibujan anillos; -[encima|debajo]-> y <=> son
   flechas con condiciones; «…» y ‹…› resaltan grupos.
   ════════════════════════════════════════════════════════════════════════ */
const FX=(function(){
  const pts=(cx,cy,r,n,a0)=>Array.from({length:n},(_,i)=>{const a=(a0+360/n*i)*Math.PI/180;return [cx+r*Math.cos(a),cy+r*Math.sin(a)]});
  const path=v=>v.map((p,i)=>{const q=v[(i+1)%v.length];return `M${p[0].toFixed(2)} ${p[1].toFixed(2)}L${q[0].toFixed(2)} ${q[1].toFixed(2)}`}).join('');
  function hexSVG(kek){
    const c=[20,22],v=pts(20,22,16,6,-90);let d=path(v);
    if(kek)for(const i of [0,2,4]){const f=x=>[c[0]+(x[0]-c[0])*.74,c[1]+(x[1]-c[1])*.74],a=f(v[i]),b=f(v[(i+1)%6]);d+=`M${a[0].toFixed(2)} ${a[1].toFixed(2)}L${b[0].toFixed(2)} ${b[1].toFixed(2)}`}
    return `<svg class="fx-ring" viewBox="0 0 40 44" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;
  }
  const SV={ring:hexSVG(true),chex:hexSVG(false),
    cprop:`<svg class="fx-cprop" viewBox="0 0 40 36" aria-hidden="true"><path d="${path(pts(20,20,15,3,-90))}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`};
  const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const txt=s=>esc(s)
    .replace(/_(\d+|n)/g,'<sub>$1</sub>')
    .replace(/\^(\d?[+\-−])/g,(m,a)=>'<sup>'+a.replace('-','−')+'</sup>')
    // «…» = grupo nuevo (rosado, .hn); ‹…› = enlace/átomo que se rompe
    // (naranja, .bp). Se abren y cierran por separado para que el resaltado
    // pueda envolver también un grupo apilado ⟦…⟧.
    .replace(/«/g,'<span class="hn">').replace(/»/g,'</span>')
    .replace(/‹/g,'<span class="bp">').replace(/›/g,'</span>');
  function part(p,kind){
    if(!p)return '';
    let dbl=false,lab=p;
    if(p[0]==='='){dbl=true;lab=p.slice(1)}
    else if(p.startsWith('«=')){dbl=true;lab='«'+p.slice(2)}
    const b=`<span class="fx-bd${dbl?' dbl':''}"></span>`,l=`<span class="fx-lab">${txt(lab)}</span>`;
    return kind==='u'?`<span class="fx-bu">${l}${b}</span>`:`<span class="fx-bl">${b}${l}</span>`;
  }
  function stack(s){
    const a=s.split('|'),base=mol(a[1]||'');
    return `<span class="fx-st${base.includes('<svg')?' rg':''}">${base}${part(a[0],'u')}${part(a[2],'d')}</span>`;
  }
  // Anillo dentro de una cadena (X—@ring—Y, X—@ring o @ring—Y): el hexágono
  // se gira para que tenga un vértice a cada lado y el enlace sale de ese
  // vértice, como en los libros. Antes se escribía la raya «—» como texto
  // junto al hexágono de punta hacia arriba y quedaba un espacio: el enlace
  // no tocaba el anillo. Con enlaces a los dos lados, las cadenas quedan en
  // vértices opuestos (posición para, 1,4).
  function hexEnCadena(kek,izq,der){
    const S=14,r=16,H=30,x0=izq?S:0,cx=x0+r+1,cy=H/2,W=x0+2*r+2+(der?S:0);
    const v=pts(cx,cy,r,6,0);let d=path(v);
    if(kek)for(const i of [1,3,5]){const f=x=>[cx+(x[0]-cx)*.74,cy+(x[1]-cy)*.74],a=f(v[i]),b=f(v[(i+1)%6]);d+=`M${a[0].toFixed(2)} ${a[1].toFixed(2)}L${b[0].toFixed(2)} ${b[1].toFixed(2)}`}
    if(izq)d+=`M0 ${cy}L${v[3][0].toFixed(2)} ${cy}`;
    if(der)d+=`M${v[0][0].toFixed(2)} ${cy}L${W} ${cy}`;
    const h=2.05,w=(W/H*h).toFixed(2);
    return `<svg class="fx-ring fx-ringc" viewBox="0 0 ${W} ${H}" style="height:${h}em;width:${w}em;display:inline-block;vertical-align:middle" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg>`;
  }
  function mol(s){
    const P=s.split(/(⟦[^⟧]*⟧|@\w+)/),out=P.slice();
    P.forEach((p,i)=>{
      if(p!=='@ring'&&p!=='@chex')return;
      const izq=i>0&&/—\s*$/.test(out[i-1]),der=i<P.length-1&&/^\s*—/.test(P[i+1]);
      if(!izq&&!der)return;
      if(izq)out[i-1]=out[i-1].replace(/\s*—\s*$/,'');
      if(der)P[i+1]=out[i+1]=P[i+1].replace(/^\s*—\s*/,'');
      out[i]={svg:hexEnCadena(p==='@ring',izq,der)};
    });
    return out.map(p=>{
      if(!p)return '';
      if(p.svg)return p.svg;
      if(p[0]==='⟦')return stack(p.slice(1,-1));
      if(p[0]==='@')return SV[p.slice(1)]||'';
      return txt(p);
    }).join('');
  }
  function arrow(p){
    let a='',b='';const eqm=p.endsWith('<=>');
    if(p!=='->'&&p!=='<=>'){const m=p.slice(2,eqm?-4:-3).split('|');a=m[0]||'';b=m[1]||''}
    return arrowHTML(a,b,eqm);
  }
  const arrowHTML=(a,b,eqm)=>`<span class="fx-arr${eqm?' eqm':''}"><span class="ab">${mol(a||'')}</span>${eqm?'<i></i><i class="back"></i>':'<i></i>'}<span class="be">${mol(b||'')}</span></span>`;
  const terms=p=>p.split(/ \+ /).map(t=>`<span class="fx-t${(t.length>26&&!/[⟦@]/.test(t))?' w':''}">${mol(t)}</span>`).join('<span class="fx-pl">+</span>');
  function eq(s){
    const parts=s.split(/(-\[[^\]]*\](?:->|<=>)|->|<=>)/);let out='';
    parts.forEach((p,i)=>{
      if(i%2===1)out+=arrow(p);
      else if(p.trim()){
        const t=terms(p.trim());
        out+=(i===parts.length-1&&parts.length>1)?`<span class="fx-rhs" aria-label="Producto">${t}</span>`:t;
      }
    });
    return out;
  }
  return {eq,mol,terms,arrowHTML};
})();
// Texto con subíndices Unicode → notación FX: bonos "−" como raya larga,
// sustituyentes entre paréntesis sobre un C apilados encima, y los grupos
// carbonilo condensados (CHO, COOH, COO, COCl, CONH₂, −CO−) con el C=O dibujado.
function fxNorm(s){
  s=String(s||'').replace(/\s+/g,' ').trim().replace(/−/g,'—');
  s=s.replace(/(^|[^A-Za-z])(C(?:H[₂₃]?)?)([«‹]?)\(([^()]+)\)([»›]?)/g,(m,pre,at,o,inner,c)=>`${pre}⟦${o}${inner}${c}|${at}⟧`);
  s=s.replace(/CHO(?![A-Za-z₀-₉])/g,'⟦=O|C⟧—H');
  // −CHBr− / −CH(«Cl»)− condensado → halógeno (u OH) colgando del CH
  s=s.replace(/—CH([«‹]?)(Br|Cl|I|X|OH)([»›]?)(?=—)/g,'—⟦$1$2$3|CH⟧');
  s=s.replace(/CO(?=[»›]?(?:O|Cl|NH|N|—|C|R|Nu))/g,'⟦=O|C⟧').replace(/(⟦=O\|C⟧[»›]?)(?=[«‹]?(?:O|Cl|N|C|R))/g,'$1—');
  // Un resaltado no puede cruzar un " + " (cada término es su propia caja):
  // se cierra antes y se reabre después.
  let out='',open='';
  for(let i=0;i<s.length;i++){
    const ch=s[i];
    if(ch==='«'||ch==='‹')open=ch; else if(ch==='»'||ch==='›')open='';
    if(open&&s.startsWith(' + ',i)){const cl=open==='«'?'»':'›';out+=cl+' + '+open;i+=2;continue}
    out+=ch;
  }
  return out;
}
// Condición larga ("éter → H₃O⁺", "H₃PO₄/SiO₂, 300°C") → una parte encima
// y otra debajo de la flecha, para que la flecha no quede kilométrica.
function fxCondSplit(c){
  c=(c||'').trim();if(!c)return ['',''];
  let m=c.match(/^(.+?)\s+→\s+(.+)$/);if(m)return [m[1],m[2]];
  if(c.length>14){m=c.match(/^(.+?),\s+(.+)$/)||c.match(/^(.+?)\s+(\(.+\))$/);if(m)return [m[1],m[2]];}
  return [c,''];
}

/* ── Fórmulas con paréntesis dentro de un texto ──────────────────────────
   Regla del sitio: ninguna fórmula se muestra con paréntesis. Una fórmula
   condensada como CH₃−CH(CH₃)−CH₃, (CH₃)₃C−OH o C(CH₃)₄ se dibuja en
   semidesarrollada: cada rama cuelga de su carbono con su enlace visible
   (arriba y, si hay dos, también abajo). fxTexto() lo hace sobre un texto y
   devuelve HTML; fxAuto() lo aplica a una página entera, también a lo que
   se pinte después (preguntas del juego, hojas del generador…). */
function fxCondensada(t){
  if(!/\(/.test(t))return null;
  let s=t.replace(/−/g,'—');
  // ramas escritas sin sus enlaces → con todos los enlaces
  s=s.replace(/\((?:C₂H₅|CH₂CH₃)\)/g,'(CH₂—CH₃)').replace(/\((?:C₃H₇|CH₂CH₂CH₃)\)/g,'(CH₂—CH₂—CH₃)');
  const R='\\(([^()]+)\\)',re=x=>new RegExp(x);
  // cadenas repetidas: H₂N−(CH₂)₄−NH₂ → H₂N—CH₂—CH₂—CH₂—CH₂—NH₂
  s=s.replace(/\(CH₂\)([₂-₉])/g,(m,k)=>Array('₀₁₂₃₄₅₆₇₈₉'.indexOf(k)+1).join('CH₂—').slice(0,-1));
  // anhídridos: (CH₃CO)₂O → CH₃—CO—O—CO—CH₃
  s=s.replace(/^\(([^()]*?)CO\)₂O/,(m,r)=>r?`${r}—CO—O—CO—${r}`:'CO—O—CO');
  // aminas: (CH₃)₂NH → CH₃—NH—CH₃ ; (CH₃)₂NH₂⁺Cl⁻ → CH₃—NH₂⁺—CH₃ Cl⁻ ; (CH₃)₃N
  s=s.replace(re('^'+R+'₂(NH₂?)(⁺?)(.*)$'),(m,x,a,c,r)=>`${x}—${a}${c}—${x}${r?' '+r:''}`);
  s=s.replace(re('^'+R+'₃N(?![a-zH₀-₉])'),(m,x)=>`${x}—⟦${x}|N⟧—${x}`);
  // enlaces que faltan entre grupos pegados: RCH( → R—CH( ; CH₃CH( → CH₃—CH( ; )CH₃ → )—CH₃
  s=s.replace(/(^|[^A-Za-z])(R[′″]?)(?=C)/g,'$1$2—').replace(/(H[₂₃]?)(?=C[^l])/g,'$1—').replace(/\)(?=C)/g,')—');
  // al comienzo: (X)₄C, (X)₃C—, (X)₂CH—, (X)₂C= / (X)₂N—
  s=s.replace(re('^'+R+'₄C$'),(m,x)=>`${x}—⟦${x}|C|${x}⟧—${x}`);
  s=s.replace(re('^'+R+'₃C(?![a-zH₀-₉])'),(m,x)=>`${x}—⟦${x}|C|${x}⟧`);
  s=s.replace(re('^'+R+'₂CH(?![₀-₉])'),(m,x)=>`${x}—⟦${x}|CH⟧`);
  s=s.replace(re('^'+R+'₂(C|N)(?![a-zH₀-₉])'),(m,x,a)=>`${x}—⟦${x}|${a}⟧`);
  // en medio o al final: C(X)₄, C(X)₃, C(X)₂, C(X)(Y), CH(X)₂, N(X)₂, N(X)
  s=s.replace(re('(^|[^A-Za-z])C'+R+'₄'),(m,p,x)=>`${p}${x}—⟦${x}|C|${x}⟧—${x}`);
  s=s.replace(re('C'+R+'₃$'),(m,x)=>`⟦${x}|C|${x}⟧—${x}`);
  s=s.replace(re('(^|[^A-Za-z])C'+R+'₂'),(m,p,x)=>`${p}⟦${x}|C|${x}⟧`);
  s=s.replace(re('(^|[^A-Za-z])C'+R+R+R),(m,p,x,y,z)=>`${p}⟦${x}|C|${y}⟧—${z}`);
  s=s.replace(re('(^|[^A-Za-z])(CH|C)'+R+R),(m,p,a,x,y)=>`${p}⟦${x}|${a}|${y}⟧`);
  s=s.replace(re('CH'+R+'₂$'),(m,x)=>`⟦${x}|CH⟧—${x}`);
  s=s.replace(re('(^|[^A-Za-z])N'+R+'₂$'),(m,p,x)=>`${p}⟦${x}|N⟧—${x}`);
  s=s.replace(re('(^|[^A-Za-z])(NH|N)'+R),(m,p,a,x)=>`${p}⟦${x}|${a}⟧`);
  s=fxNorm(s);
  return /[()]/.test(s)?null:s;
}
/* ── Fórmulas condensadas con todos sus enlaces ──────────────────────────
   CH₃CH₂CHO, CH₃−COOH, −CONH₂… se leen átomo por átomo y se dibujan con el
   carbonilo desplegado (C=O con doble raya) y con el enlace de cada grupo.
   Solo se cambia lo que cumple la valencia (C 4, N 3, O 2, H y halógenos 1):
   así una fórmula molecular (C₃H₇NO₂) o una palabra nunca se dañan.
   fxCadena() devuelve la cadena para mkDevSVG; fxLinea(), la notación FX. */
const FX_CARBONILO=/CHO(?!H)|CO(?=O|N|Cl|C|R|[−—])|[−—]CO/;
const FX_PIEZAS=[['C₆H₅',1],['C₆H₄',2],['NO₂',1],['NH₃⁺Cl⁻',1],['NH₃⁺',1],['⁺H₃N',1],['ONH₄',1,'O⁻NH₄⁺'],['O⁻Na⁺',1],['ONa₂',1],['NHNa',1],['ONa',1,'O⁻Na⁺'],['O⁻',1],['HO',1],['H₂N',1],['OH',1],['NH₂',1],['NH',2],['Cl',1],['Br',1],['Ar',1],['R′',1],['R″',1],['R',1],['X',1],['I',1],['F',1],['N',3],['O',2],['H',1]];
function fxCadena(t){
  let s=String(t||'').replace(/[—–─]/g,'−').replace(/^HC(?=≡)/,'CH').replace(/^HOOC(?=−|C)/,'HO−CO'),i=0,sig=0,carb=false,imp=false,nC=0;
  const cad=[],sub=/^[₀-₉a-z⁺⁻]/;
  if(/^(H|Cl|Br)CN$/.test(s))return null;
  const suelta=/^CO(OH|O⁻|OR|Cl|NH₂)$/.test(s);
  let antes=0,desp=0;
  if('−=≡'.includes(s[0])){antes='−=≡'.indexOf(s[0])+1;i=1;}
  const pieza=j=>{                                   // un grupo a partir de j
    const r=s.slice(j);let m;
    if((m=r.match(/^C([₂-₉]|₁[₀-₉])H([₀-₉]+)(?=−?(?:CO|CHO))/))&&!r.startsWith('C₆H')){const n=x=>+x.replace(/[₀-₉]/g,c=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(c));if(n(m[2])===2*n(m[1])+1)return {nd:{tx:m[0]},v:1,l:m[0].length};}
    if(/^CHO(?![H₀-₉])/.test(r))return {nd:{h:1,co:1},v:1,l:3};
    if(/^CO(?![₀-₉a-z])/.test(r))return {nd:{h:0,co:1},v:2,l:2};
    if(/^CN(?![₀-₉a-zH])/.test(r))return {nd:{h:0,cn:1},v:1,l:2};
    if((m=r.match(/^C(H([₂₃])?)?(?![a-z₀-₉⁺⁻])/))&&!(m[0]==='C'&&/^C[HO]?[₀-₉]/.test(r))){const h=m[1]?(m[2]?'₀₁₂₃'.indexOf(m[2]):1):0;return {nd:{h},v:4-h,l:m[0].length};}
    for(const [g,v,ver] of FX_PIEZAS)if(r.startsWith(g)&&!sub.test(r.slice(g.length)))return {nd:{tx:ver||g},v,l:g.length};
    return null;
  };
  while(i<s.length){
    if('−=≡'.includes(s[i])){if(sig)return null;sig='−=≡'.indexOf(s[i])+1;i++;if(i===s.length)desp=sig;continue;}
    const u=cad[cad.length-1];
    if(s[i]==='('){                                  // rama de un solo grupo
      const f=s.indexOf(')',i);if(f<0||!u||sig||u.nd.tx)return null;
      const d=s.slice(i+1,f);let k=i,q;[k,q]=[i+1,pieza(i+1)];
      if(!q||q.l!==d.length||q.v!==1||q.nd.co||q.nd.cn||/^[₀-₉]/.test(s.slice(f+1)))return null;
      u.r.push(q.nd);u.g++;i=f+1;continue;
    }
    const dos=u&&!sig&&u.nd.tx===undefined&&!u.nd.co&&s.slice(i).match(/^(Cl|Br|F|I)₂(?![₀-₉])/);
    if(dos){                                          // CHBr₂, CBr₂: dos halógenos en el mismo carbono
      if(cad.length<2&&i+dos[0].length>=s.length)return null;
      u.r.push({tx:dos[1]});u.g++;imp=true;i+=dos[0].length;
      if(i>=s.length){u.nd.bn=1;u.g++;cad.push({nd:{tx:dos[1]},v:1,g:1,r:[]});}else{u.r.push({tx:dos[1]});u.g++;}
      continue;
    }
    const q=pieza(i);if(!q)return null;
    if(q.nd.tx===undefined)nC++;
    const fin=i+q.l>=s.length;
    // grupo de una sola mano pegado a un carbono que sigue: es una rama
    if(u&&!sig&&u.nd.tx===undefined&&!u.nd.co&&q.v===1&&q.nd.tx&&q.nd.tx!=='H'&&!fin){u.r.push(q.nd);u.g++;i+=q.l;imp=true;continue;}
    if(q.nd.co)carb=true;
    const n={nd:q.nd,v:q.v,g:0,r:[]};
    if(u){const b=sig||1;if(!sig)imp=true;u.g+=b;n.g+=b;u.nd.bn=b;}
    else if(sig)return null;
    sig=0;cad.push(n);i+=q.l;
  }
  if(!cad.length||!nC)return null;
  cad[0].g+=antes;if(desp)cad[cad.length-1].g+=desp;
  if(suelta)cad[0].g++;
  if(cad.some(n=>n.g!==n.v||n.r.length>2))return null;
  return {cad,carb,imp,ramas:cad.some(n=>n.r.length),antes,desp};
}
function fxLinea(c){
  const B=['','—','=','≡'],g=n=>n.tx||'C'+['','H','H₂','H₃'][n.h];
  return B[c.antes]+c.cad.map((n,i)=>{
    const d=n.nd;let x;
    if(d.co)x='⟦=O|C⟧'+(d.h?'—H':'');else if(d.cn)x='C≡N';else x=n.r.length?`⟦${g(n.r[0])}|${g(d)}${n.r[1]?'|'+g(n.r[1]):''}⟧`:g(d);
    if(!i&&!c.antes&&c.cad.length>1&&d.co&&d.h)x='H—⟦=O|C⟧';
    return x+(i<c.cad.length-1?B[d.bn]:'');
  }).join('')+B[c.desp];
}
// La misma cadena para mkDevSVG (juego y generador): C=O arriba y, en los
// ácidos y las amidas, el −OH o el −NH₂ abajo.
function fxAtomos(t){
  const c=fxCadena(t);if(!c||c.antes||c.desp)return null;
  const at=x=>x==='OH'||x==='HO'?{s:'O',h:1}:x==='NH₂'||x==='H₂N'?{s:'N',h:2}:x==='NH'?{s:'N',h:1}:{s:x,h:0};
  const out=c.cad.map(n=>{
    const d=n.nd,o=d.tx?at(d.tx):{h:d.h};if(d.bn)o.bn=d.bn;
    if(d.co){o.bu=[{s:'O',h:0}];o.buBn=2;}
    if(n.r[0])o.bd=[n.r[0].tx?at(n.r[0].tx):{h:n.r[0].h}];
    if(n.r[1])o.bu=[n.r[1].tx?at(n.r[1].tx):{h:n.r[1].h}];
    return o;
  });
  const u=c.cad[c.cad.length-1].nd;if(u.cn){out[out.length-1].bn=3;out.push({s:'N',h:0});}
  const k=out.length;
  if(k>1&&c.cad.length>1&&c.cad[c.cad.length-2].nd.co&&/^(OH|NH₂)$/.test(u.tx||'')&&k>2){out[k-2].bd=[out[k-1]];delete out[k-2].bn;out.pop();}
  return out;
}
/* Grupo que cuelga de un anillo (COOH, CHO, CONH₂, OCOCH₃, OCH₃…), con todos
   sus enlaces: cada átomo con su posición respecto al primero. Lo usan los
   dibujos de anillos del Juego, el Generador, fundamentos.js y el panel docente.
   (ux,uy): hacia dónde sale del anillo; ancho(t): ancho del rótulo. */
function fxGrupo(t,ux,uy,ancho,sep,alto){
  const c=fxCadena('−'+String(t).replace(/—/g,'−').replace(/C₂H₅/g,'CH₂CH₃').replace(/C₃H₇/g,'CH₂CH₂CH₃'));
  if(!c||c.ramas||(c.cad.length<2&&!c.carb))return null;
  const izq=ux<-.3,sg=izq?-1:1,v=uy>.2?1:-1,at=[],en=[];
  const INV={'CH₃':'H₃C','CH₂':'H₂C','CH':'HC','OH':'HO','NH₂':'H₂N','NH':'HN','NO₂':'O₂N','C≡N':'N≡C'};
  let x=0,w0=0;
  c.cad.forEach((n,i)=>{
    const d=n.nd,r=d.tx||(d.cn?'C≡N':'C'+['','H','H₂','H₃'][d.h]),l=izq?INV[r]||r:r,w=ancho(l);
    if(i){const x0=x;x+=sg*(w0/2+sep+w/2);en.push({x1:x0+sg*w0/2,y1:0,x2:x-sg*w/2,y2:0,o:c.cad[i-1].nd.bn||1});}
    at.push({t:l,x,y:0,w});
    if(d.co){at.push({t:'O',x,y:v*alto,w:ancho('O')});en.push({x1:x,y1:0,x2:x,y2:v*alto,o:2,vert:1});}
    w0=w;
  });
  return {at,en,v};
}
const FX_TOKEN=/[A-Za-z0-9₀-₉−–—=≡()′″⁺⁻]+/g;
function fxFormulaHTML(tok){
  // Paréntesis que no son de la fórmula, como en «(CH₃−CH(CH₃)−CH₃)».
  let pre='',pos='';
  const n=(x,c)=>x.split(c).length-1;
  const envuelve=x=>{if(x[0]!=='('||x.slice(-1)!==')')return false;let d=0;for(let i=0;i<x.length;i++){if(x[i]==='(')d++;else if(x[i]===')'){d--;if(d===0&&i<x.length-1)return false;}}return true;};
  while(envuelve(tok)){pre+='(';pos=')'+pos;tok=tok.slice(1,-1);}
  while(tok[0]==='('&&n(tok,'(')>n(tok,')')){pre+='(';tok=tok.slice(1);}
  while(tok.slice(-1)===')'&&n(tok,')')>n(tok,'(')){pos=')'+pos;tok=tok.slice(0,-1);}
  // solo fórmulas: un átomo con una rama entre paréntesis que empieza en
  // mayúscula o en «=» (no «C(sp³)» ni palabras con «(s)»)
  const cond=fxCadena(tok);
  if(cond&&(cond.carb||(window.FX_ENLACES&&(cond.imp||cond.ramas)))){
    const f=fxLinea(cond),e=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const alto=/⟦/.test(f),abajo=cond.cad.some(n=>n.r.length>1);
    const h=`<span class="fx-in${alto?'':' fx-pl0'}${abajo?' fx-dn':''}"><span class="fx-sr">${e(tok)}</span><span aria-hidden="true">${FX.mol(f)}</span></span>`;
    return pre||pos?`<span style="white-space:nowrap">${e(pre)}${h}${e(pos)}</span>`:h;
  }
  if(!/(?:[CN](?:H[₂₃]?)?\((?:[A-Z=]|R)|^\([A-Z][^()]*\)[₂₃₄][CNO]|\(CH₂\)[₂-₉])/.test(tok))return null;
  const f=fxCondensada(tok);if(f==null)return null;
  const e=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const abajo=/⟦[^⟧|]*\|[^⟧|]*\|[^⟧]+⟧/.test(f);
  return e(pre)+`<span class="fx-in${abajo?' fx-dn':''}"><span class="fx-sr">${e(tok)}</span><span aria-hidden="true">${FX.mol(f)}</span></span>`+e(pos);
}
const fxHay=s=>s.indexOf('(')>=0||FX_CARBONILO.test(s)||(window.FX_ENLACES&&/[CH₂₃₅]|R/.test(s));
// Texto plano → HTML con las fórmulas dibujadas (null si no había ninguna).
function fxTexto(s){
  s=String(s==null?'':s);if(!fxHay(s))return null;
  const e=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  let out='',last=0,m,hay=false;FX_TOKEN.lastIndex=0;
  while((m=FX_TOKEN.exec(s))){const h=fxFormulaHTML(m[0]);if(h==null)continue;hay=true;out+=e(s.slice(last,m.index))+h;last=m.index+m[0].length;}
  return hay?out+e(s.slice(last)):null;
}
const FX_NO_TOCAR='script,style,textarea,input,select,option,svg,code,pre,.fx-in,.fx-mol,.fx-cad,.no-fx,[contenteditable]';
function fxAuto(raiz){
  raiz=raiz||document.body;if(!raiz)return;
  const nodos=[];
  if(raiz.nodeType===3)nodos.push(raiz);
  else if(raiz.nodeType===1){
    if(raiz.closest&&raiz.closest(FX_NO_TOCAR))return;
    const w=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT);let k;
    while((k=w.nextNode()))if(fxHay(k.nodeValue))nodos.push(k);
  }
  nodos.forEach(k=>{
    const p=k.parentElement;if(!p||p.closest(FX_NO_TOCAR))return;
    const h=fxTexto(k.nodeValue);if(h==null)return;
    const t=document.createElement('template');
    // en una caja flexible, la frase con su fórmula va junta en un solo <span>
    t.innerHTML=/flex|grid/.test(getComputedStyle(p).display)?`<span>${h}</span>`:h;k.replaceWith(t.content);
  });
}
(function(){
  if(typeof document==='undefined')return;
  const css=document.createElement('style');
  css.textContent='.fx-in{display:inline-block;white-space:nowrap;padding-top:1.25em;line-height:1.2;vertical-align:baseline;text-indent:0}'+
    '.fx-in.fx-dn{padding-bottom:1.4em}'+
    '.fx-in.fx-pl0{padding-top:0}'+
    '.fx-in sub,.fx-in sup{font-size:.7em;line-height:0;position:relative;vertical-align:baseline}.fx-in sub{top:.28em}.fx-in sup{top:-.45em}'+
    '.fx-in .fx-st{position:relative;display:inline-block}'+
    '.fx-in .fx-bu,.fx-in .fx-bl{position:absolute;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center}'+
    '.fx-in .fx-bu{bottom:100%}.fx-in .fx-bl{top:100%}'+
    '.fx-in .fx-lab{line-height:1.05;white-space:nowrap}'+
    '.fx-in .fx-bd{display:block;width:1.3px;height:.45em;background:currentColor}'+
    '.fx-in .fx-bd.dbl{width:5px;background:none;border-left:1.3px solid currentColor;border-right:1.3px solid currentColor}'+
    '.fx-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}';
  document.head.appendChild(css);
  let pend=[],prog=false;
  function correr(){prog=false;const l=pend;pend=[];l.forEach(n=>{if(n.isConnected)fxAuto(n);});}
  function iniciar(){
    fxAuto(document.body);
    new MutationObserver(ms=>{
      ms.forEach(m=>{if(m.type==='characterData')pend.push(m.target);else m.addedNodes.forEach(n=>pend.push(n));});
      if(pend.length&&!prog){prog=true;(window.requestAnimationFrame||setTimeout)(correr);}
    }).observe(document.body,{childList:true,subtree:true,characterData:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
// ¿Le quedan a este texto fórmulas con paréntesis que fxTexto no sabe dibujar?
// (para dejar fuera de un ejercicio las que no se puedan mostrar bien)
function fxQuedanParentesis(s){
  const RE=/[CN](?:H[₂₃]?)?\([A-Z=R][^()]*\)|\([A-Z][^()]*\)[₂₃₄]/;
  const h=fxTexto(s);
  return RE.test(h==null?String(s||''):h.replace(/<span class="fx-sr">[^<]*<\/span>/g,'').replace(/<[^>]+>/g,''));
}
