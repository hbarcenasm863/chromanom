/* Revisión automática del sitio, sin instalar nada. Correr antes de publicar, desde la raíz:
     node herramientas/revisar-sitio.js
   Revisa que:
   1. cada página encuentre los archivos locales que pide (scripts, estilos, imágenes y enlaces a otras páginas);
   2. el JavaScript de cada archivo y de cada página no tenga errores de sintaxis;
   3. la lista de sw.js (uso sin internet) solo tenga archivos que existen;
   4. cada pregunta Saber tenga cuatro opciones distintas, competencia y afirmación que coincidan, y nivel 1 a 4;
   5. cada pregunta tenga explicación y la respuesta correcta no se delate por ser mucho más larga que las otras (solo aviso).
   Termina con error (código 1) si hay algo de los puntos 1 a 4. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const ION=fs.existsSync('banco.js'),fallas=[],avisos=[];
const lee=f=>fs.readFileSync(f,'utf8');
const falla=t=>fallas.push(t);
function sintaxis(src,nombre){try{new vm.Script(src,{filename:nombre});}catch(e){falla(nombre+': error de sintaxis: '+e.message);}}
const html=fs.readdirSync('.').filter(f=>f.endsWith('.html'));
const js=fs.readdirSync('.').concat(fs.existsSync('assets')?fs.readdirSync('assets').map(f=>'assets/'+f):[]).filter(f=>f.endsWith('.js'));
js.forEach(f=>sintaxis(lee(f),f));
html.forEach(f=>{
  const s=lee(f);let m;
  const re=/<script([^>]*)>([\s\S]*?)<\/script>/g;
  while((m=re.exec(s)))if(!/\bsrc=/.test(m[1])&&!/type="(?!text\/javascript|module)/.test(m[1])&&!/type="module"/.test(m[1])&&m[2].trim())sintaxis(m[2],f+' (script '+(s.slice(0,m.index).split('\n').length)+')');
  const cuerpo=s.replace(/<script[^>]*>[\s\S]*?<\/script>/g,x=>x.slice(0,x.indexOf('>')+1)).replace(/<!--[\s\S]*?-->/g,'');
  const ra=/\b(?:src|href)="([^"#?]+)[^"]*"/g,vistos={};
  while((m=ra.exec(cuerpo))){const r=m[1];if(/^(https?:|\/\/|mailto:|data:|javascript:|tel:)/.test(r)||/[${}<>]/.test(r)||vistos[r])continue;vistos[r]=1;
    if(!fs.existsSync(decodeURIComponent(r)))falla(f+': no existe «'+r+'»');}
});
const sw=lee('sw.js');
(sw.match(/['"]\.\/[^'"]+['"]/g)||[]).forEach(x=>{const r=x.slice(3,-1).split('?')[0];if(r&&!fs.existsSync(r))falla('sw.js: no existe «'+r+'»');});
const c={console};c.window=c;vm.createContext(c);
(ION?['banco.js','assets/saber-icfes.js','assets/docente-datos.js','assets/revision-ref.js']:['saber-icfes.js','temas-lab.js','docente-datos.js','revision-ref.js'])
  .forEach(f=>vm.runInContext(lee(f).replace(/^(const|let) /gm,'var '),c));
const S=c.DOCENTE_DATOS.SABER,L=Array.isArray(S)?S:Object.keys(S).reduce((a,t)=>a.concat(S[t].map(q=>Object.assign({tema:t},q))),[]);
const LET={I:'uso',E:'exp',N:'ind'},CAR=t=>String(t).replace(/<[^>]+>/g,'').trim();
let largas=0,sinNivel=0,sinExp=0;
L.forEach(q=>{const id='['+q.tema+'] '+CAR(q.q).slice(0,70);
  if(!q.o||q.o.length!==4)falla(id+': no tiene cuatro opciones');
  else if(new Set(q.o.map(CAR)).size<4)falla(id+': tiene opciones repetidas');
  if(!q.exp&&!q.icfes)sinExp++;
  if(q.af&&LET[q.af.charAt(0)]!==q.c&&['uso','exp','ind'].includes(q.c))falla(id+': la afirmación '+q.af+' no es de la competencia «'+q.c+'»');
  if(q.nd&&!(q.nd>=1&&q.nd<=4))falla(id+': nivel fuera de 1 a 4');
  if(!q.nd&&!q.icfes&&!q.fuente)sinNivel++;
  if(q.o&&!q.icfes&&!q.fijo){const n=q.o.map(x=>CAR(x).length);if(n[0]>Math.max(n[1],n[2],n[3])+15)largas++;}
});
if(sinNivel)falla(sinNivel+' preguntas sin nivel de desempeño');
if(sinExp)avisos.push(sinExp+' preguntas sin explicación');
if(largas)avisos.push(largas+' preguntas con la correcta más de 15 caracteres más larga que las otras');
console.log(html.length+' páginas, '+js.length+' archivos .js y '+L.length+' preguntas Saber revisados.');
avisos.forEach(x=>console.log('AVISO  '+x));
fallas.forEach(x=>console.log('FALLA  '+x));
console.log(fallas.length?fallas.length+' fallas':'Todo en orden.');
process.exit(fallas.length?1:0);
