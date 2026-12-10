#!/usr/bin/env node
/* Balance de átomos de los videos de reacciones (regla del docente: todo debe cumplir las leyes ponderales).
   Para cada escena cuenta los elementos visibles en el primer y el último cuadro y exige que sean IGUALES,
   salvo que la escena declare en `ext` (texto) lo que entra o sale de la escena (catalizador, H₂O, H⁺, coeficientes n…).
   Uso: node herramientas/balance-rxnvideo.js [archivos…]   (por defecto, todos los rxnv*.js) */
const fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'..');
const files=process.argv.slice(2).length?process.argv.slice(2):['rxnvideo-datos.js',...'abcdefg'.split('').map(c=>'rxnv-'+c+'.js')];
global.window={};
files.forEach(f=>{try{(0,eval)(fs.readFileSync(path.resolve(dir,f),'utf8'));}catch(e){console.error('No se pudo leer',f,e.message);process.exit(2);}});
const D=global.window.RXNVIDEO_DATOS||{};
const sub={'₀':0,'₁':1,'₂':2,'₃':3,'₄':4,'₅':5,'₆':6,'₇':7,'₈':8,'₉':9};
function cuenta(t,m){t=t.replace(/[⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹•′″+\-−δ]/g,'');const re=/([A-Z][a-z]?)([₀-₉]*)/g;let x;while((x=re.exec(t))){const n=x[2]?parseInt([...x[2]].map(c=>sub[c]).join('')):1;m[x[1]]=(m[x[1]]||0)+n;}}
function estado(esc,k){const op={},lab={};esc.at.forEach(a=>{lab[a.id]=a.t;op[a.id]=1;});
 for(let i=0;i<=k;i++){const fr=esc.f[i];if(fr.pos)for(const id in fr.pos){const p=fr.pos[id];if(p.length>2)op[id]=p[2];}if(fr.etq)for(const id in fr.etq)lab[id]=fr.etq[id];}
 const m={};for(const id in lab)if(op[id]>0)cuenta(lab[id],m);return m;}
let err=0,n=0;
for(const id in D)for(const e of ['general','ejemplo']){const esc=D[id][e];if(!esc)continue;n++;
 const a=estado(esc,0),b=estado(esc,esc.f.length-1);const dif=[];
 new Set([...Object.keys(a),...Object.keys(b)]).forEach(k=>{if((a[k]||0)!==(b[k]||0))dif.push(k+' '+(a[k]||0)+'→'+(b[k]||0));});
 if(dif.length&&!esc.ext){err++;console.log('ERROR  '+id+'/'+e+': los átomos no se conservan ('+dif.join(', ')+'). Corrige el dibujo o declara en la escena ext:\'qué entra o sale\'.');}
 if(!dif.length&&esc.ext){console.log('aviso  '+id+'/'+e+': tiene ext pero los átomos ya cuadran; quita ext.');}}
console.log(n+' escenas, '+err+' errores de balance');process.exit(err?1:0);
