/* Uso: node validar.js archivo.json  — revisa un lote de preguntas Saber de nivel 4 de ChromaNom */
const fs=require('fs'),vm=require('vm');
const R='/home/user/chromanom/';
const c={console};c.window=c;vm.createContext(c);
vm.runInContext(fs.readFileSync(R+'referentes-men.js','utf8'),c);
const DBA=new Set(Object.values(c.REFERENTES_MEN.dba).map(d=>d.grado+'.'+d.num));
const TEMAS=['cadena','alcanos','alquenos','aromaticos','haluros','alcoholes','carbonilos','acidos','nitrogenados','polifuncionales','isomeria','reacciones','carbono','tipos_carbono','cadenas','orbitales','propiedades','biomoleculas','ambiente'];
const AF={I1:'uso',I2:'uso',I3:'uso',E1:'exp',E2:'exp',E3:'exp',N1:'ind',N2:'ind',N3:'ind',N4:'ind'};
const arr=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
let errs=0,avisos=0;const E=(i,m)=>{errs++;console.log('ERROR  #'+i+' ('+(arr[i]&&arr[i].tema)+'): '+m)},A=(i,m)=>{avisos++;console.log('aviso  #'+i+' ('+(arr[i]&&arr[i].tema)+'): '+m)};
const porTema={};
arr.forEach((q,i)=>{
 porTema[q.tema]=(porTema[q.tema]||0)+1;
 if(!TEMAS.includes(q.tema))E(i,'tema inválido');
 if(!AF[q.af])E(i,'af inválida '+q.af);else if(AF[q.af]!==q.c)E(i,'c ('+q.c+') no corresponde a af '+q.af);
 if(!['Q','B','F','CTS'].includes(q.k))E(i,'k inválido');
 if(!['nom','prop','rx'].includes(q.a))E(i,'a inválido (nom, prop o rx)');
 if(q.nd!==4)E(i,'nd debe ser 4');
 if(![10,11].includes(q.curso))E(i,'curso debe ser 10 u 11');
 if(!Array.isArray(q.dba)||q.dba.some(d=>d!=='sin'&&!DBA.has(String(d))))E(i,'dba inválido (usar [] si no hay DBA propio): '+JSON.stringify(q.dba));
 if(!q.ev||!/^\d\.\d/.test(q.ev))E(i,'ev debe empezar con el código de la evidencia, p. ej. «7.3 Elabora…»');
 if(!q.ctx||q.ctx.length<60)E(i,'ctx muy corto');
 if(!q.q||!/[?:]$|\.$/.test(q.q.trim()))A(i,'q: revisa el cierre del enunciado');
 if(!Array.isArray(q.o)||q.o.length!==4)E(i,'o debe tener 4 opciones (la primera es la correcta)');
 else{
  if(new Set(q.o.map(x=>x.trim().toLowerCase())).size!==4)E(i,'opciones repetidas');
  const L=q.o.map(x=>x.length);if(L[0]===Math.max(...L)&&L[0]>Math.min(...L)*1.0&&L.filter(x=>x===L[0]).length===1)A(i,'la clave es la opción MÁS LARGA: iguala el largo');
  if(q.o.some(x=>/^\s*(A|B|C|D)[).:]\s/.test(x)))E(i,'no pongas letras en las opciones');
  if(q.o.some(x=>/\b(siempre|nunca|todos|solo|únicamente)\b/i.test(x)&&true))A(i,'palabra absoluta en una opción (¿delata?)');
 }
 if(!q.exp||q.exp.length<120)E(i,'exp muy corta: debe justificar la clave y explicar por qué falla cada distractor');
 if(q.exp&&!/(B|C|D|segunda|tercera|cuarta|las otras|los otros)/.test(q.exp))A(i,'la explicación no menciona los distractores');
 const T=!!q.tabla,G=!!q.graf;
 if(!T&&!G)E(i,'falta tabla o graf (todas las de nivel 4 llevan datos)');
 if(T){if(!Array.isArray(q.tabla)||q.tabla.length<3||q.tabla.some(r=>!Array.isArray(r)||r.length!==q.tabla[0].length))E(i,'tabla mal formada (filas del mismo largo, al menos encabezado + 2 filas)');}
 if(G){const g=q.graf;if(!['lin','bar'].includes(g.tipo)||!g.x||!(g.y||g.series)||!g.ex||!g.ey)E(i,'graf mal formada');else{const n=g.x.length;if(g.y&&g.y.length!==n)E(i,'graf: y y x de distinto largo');(g.series||[]).forEach(s=>{if(s.y.length!==n)E(i,'graf: serie de distinto largo');});}}
 if(!/Datos de ejemplo|fuente:|Fuente:|\(fuente|CRC|McMurry|Brown|Wade|Carey|Morrison|Bruice|Clayden|Solomons|NOAA|IPCC/i.test(q.ctx+(JSON.stringify(q.tabla||'')))&&!/ejemplo/i.test(q.ctx))A(i,'ctx sin «Datos de ejemplo» ni fuente');
 const todo=[q.ctx,q.q,...(q.o||[]),q.exp,JSON.stringify(q.tabla||'')].join(' ');
 if(/[A-Za-z₀-₉]\([A-Z][A-Za-z₀-₉]*\)[₀-₉]|\(CH|CH\(|C\(CH/.test(todo))E(i,'fórmula con ramas entre paréntesis: usa fórmula molecular o nombre');
 if(/[\u{1F300}-\u{1FAFF}]/u.test(todo))E(i,'sin emojis');
 if(/\d\.\d/.test(q.ctx.replace(/\d\.\d\./g,''))&&!/\d,\d/.test(q.ctx))A(i,'usa coma decimal (2,5) no punto');
});
const enun=new Set();arr.forEach((q,i)=>{const k=(q.q||'').trim();if(enun.has(k))A(i,'enunciado repetido en el lote');enun.add(k);});
console.log('\nPreguntas por tema:',JSON.stringify(porTema));console.log('Total',arr.length,'| errores',errs,'| avisos',avisos);
process.exit(errs?1:0);
