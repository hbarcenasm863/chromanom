/* Revisa los guiones de los videos de reacciones (rxnvideo*.js): node herramientas/validar-rxnvideo.js [archivos…]
   Sin argumentos revisa todos los rxnvideo-datos.js y rxnv-*.js. Sale con error si algo está mal. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const dir=path.join(__dirname,'..');
let files=process.argv.slice(2);
if(!files.length)files=fs.readdirSync(dir).filter(f=>/^(rxnvideo-datos|rxnv-.*)\.js$/.test(f)).map(f=>path.join(dir,f));
let errs=0,warns=0,total=0;
const E=(id,m)=>{errs++;console.log('ERROR  '+id+': '+m);},Wn=(id,m)=>{warns++;console.log('aviso  '+id+': '+m);};
const win={};
for(const f of files){try{vm.runInNewContext(fs.readFileSync(f,'utf8'),{window:win});}catch(e){E(path.basename(f),'no se puede leer: '+e.message);}}
const D=win.RXNVIDEO_DATOS||{};
const anch=t=>Math.max(6.4,1.8+t.length*3.1);
for(const rid of Object.keys(D)){
  const R=D[rid];total++;
  if(!R.titulo)E(rid,'falta titulo');
  for(const cual of ['general','ejemplo']){
    const sc=R[cual],id=rid+'/'+cual;
    if(!sc){E(id,'falta la escena');continue;}
    if(!sc.nom)E(id,'falta nom');
    if(!sc.f||sc.f.length<4||sc.f.length>12)E(id,'debe tener entre 4 y 12 etapas');
    const ids={};(sc.at||[]).forEach(a=>{if(ids[a.id])E(id,'átomo repetido '+a.id);ids[a.id]=1;if(/[()]/.test(a.t.replace(/^\([0-9n+]+\) /,'')))E(id,'paréntesis en la fórmula «'+a.t+'»');});
    let pos={},enl={},etq={};(sc.at||[]).forEach(a=>etq[a.id]=a.t);
    (sc.f||[]).forEach((c,i)=>{
      const w=id+' etapa '+(i+1);
      if(!c.tit||!c.rot)E(w,'falta tit o rot');
      if(c.rot&&c.rot.length>330)Wn(w,'rot muy largo ('+c.rot.length+')');
      if(c.rot&&/\b(opción|letra)\s+[A-D]\b/.test(c.rot))E(w,'cita opciones');
      const p={};for(const k in pos)p[k]=pos[k].slice();
      for(const k in (c.pos||{})){if(!ids[k])E(w,'pos de átomo inexistente '+k);const v=c.pos[k];p[k]=[v[0],v[1],v.length>2?v[2]:(pos[k]?pos[k][2]:1)];}
      pos=p;
      const e=Object.assign({},enl,c.enl||{});enl=e;
      etq=Object.assign({},etq,c.etq||{});
      for(const k in etq)if(/[()]/.test(etq[k].replace(/^\([0-9n+]+\) /,'')))E(w,'paréntesis en «'+etq[k]+'»');
      const vis=Object.keys(ids).filter(k=>{if(!pos[k]){E(w,'átomo sin posición '+k);return false;}return pos[k][2]>.5;});
      vis.forEach(k=>{const [x,y]=pos[k];if(x<5||x>95||y<10||y>52)E(w,k+' fuera del lienzo ('+x+','+y+')');});
      vis.forEach(k=>{const [x,y]=pos[k];if(c.roles&&c.roles[k]&&(x<6.8||x>93.2||y>49.4||y<10))E(w,k+' con aro de rol fuera del lienzo ('+x+','+y+')');
        const hw=anch(etq[k])/2;if(x-hw<1||x+hw>99)E(w,k+' «'+etq[k]+'» desborda el ancho del lienzo ('+x+')');});
      for(let a=0;a<vis.length;a++)for(let b=a+1;b<vis.length;b++){const A=pos[vis[a]],B=pos[vis[b]];
        const dx=Math.abs(A[0]-B[0]),dy=Math.abs(A[1]-B[1]);
        if(dx<(anch(etq[vis[a]])+anch(etq[vis[b]]))/2+.6&&dy<7.2)E(w,vis[a]+' y '+vis[b]+' se tapan');}
      for(const k in enl){const [a,b]=k.split('-');if(!ids[a]||!ids[b]){E(w,'enlace con átomo inexistente '+k);continue;}
        if(enl[k]>0&&pos[a][2]>.5&&pos[b][2]>.5){const d=Math.hypot(pos[a][0]-pos[b][0],pos[a][1]-pos[b][1]);
          if(d>32)E(w,'enlace '+k+' demasiado largo ('+d.toFixed(0)+')');if(d<8)Wn(w,'enlace '+k+' muy corto ('+d.toFixed(0)+')');}}
      for(const k in (c.q||{}))if(!ids[k])E(w,'carga de átomo inexistente '+k);
      for(const k in (c.roles||{})){if(!ids[k])E(w,'rol de átomo inexistente '+k);if(!/^(entra|sale)$/.test(c.roles[k]))E(w,'rol inválido '+c.roles[k]);}
      (c.fl||[]).forEach(f=>{if(!ids[f.a]||!ids[f.b])E(w,'flecha con átomo inexistente');});
      const cajas=[];
      (c.call||[]).forEach(k=>{if(!ids[k.en]){E(w,'rótulo de átomo inexistente '+k.en);return;}
        const ls=k.t.split('\n');if(ls.some(l=>l.length>30))E(w,'rótulo con línea muy larga: '+k.t);
        
        const bw=Math.max(...ls.map(l=>l.length))*1.85+4,bh=ls.length*4.1+2.4;
        let x=pos[k.en][0]+(k.dx||0),y=pos[k.en][1]+(k.dy||0);x=Math.max(bw/2+1,Math.min(99-bw/2,x));y=Math.max(bh/2+7,Math.min(55-bh/2,y));
        const an=pos[k.en];if(Math.abs(an[0]-x)<bw/2+5&&Math.abs(an[1]-y)<bh/2+5){y=an[1]+(y<=an[1]?-1:1)*(bh/2+6);if(y<bh/2+7)y=an[1]+bh/2+6;}
        vis.forEach(o=>{const P=pos[o];if(Math.abs(P[0]-x)<bw/2+(anch(etq[o]))/2&&Math.abs(P[1]-y)<bh/2+3.6)Wn(w,'rótulo «'+k.t+'» tapa a '+o);});
        cajas.forEach(b=>{if(Math.abs(b[0]-x)<(b[2]+bw)/2&&Math.abs(b[1]-y)<(b[3]+bh)/2)Wn(w,'rótulos «'+k.t+'» y «'+b[4]+'» se tapan');});
        cajas.push([x,y,bw,bh,k.t]);});
    });
  }
}
console.log(total+' reacciones, '+errs+' errores, '+warns+' avisos');
process.exit(errs?1:0);
