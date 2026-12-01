/* ChromaNom · Hibridación del carbono en 3D, con orbitales modelados en Blender (función angular real).
   Requiere vendor/three.min.js (r149) y hib3d-datos.js (generado por herramientas/blender/hibridacion.py).
   Uso:  HIB3D.montar(elemento)   →  {paso(n), molecula(k), t(x)}
   Cuatro pasos: 1) el átomo de carbono, 2) promoción del electrón, 3) hibridación (sp³, sp², sp), 4) formación de los enlaces σ y π.
   Colores iguales a los de la página: 2s azul, 2p verde, híbridos grises, σ dorado, π morado.
   Las formas están dibujadas como en los libros (lóbulos), no a escala real. */
(function(){
var T=window.THREE,D=window.HIB3D_DATOS;
if(!T||!D){window.HIB3D=null;return;}

var CACHE={};
function b64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;}
function geo(id,i){
  var k=id+'#'+i;if(CACHE[k])return CACHE[k];
  var p=D[id][i],pos=new Int16Array(b64(p.p)),idx=new Uint16Array(b64(p.i)),f=new Float32Array(pos.length);
  for(var j=0;j<pos.length;j++)f[j]=pos[j]/10000;
  var g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(f,3));g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();
  return (CACHE[k]=g);
}
var Z=new T.Vector3(0,0,1);
function mat(color,alfa,emi){
  var tr=alfa<1;
  return new T.MeshStandardMaterial({color:color,roughness:0.9,metalness:0.0,transparent:tr,opacity:alfa,side:T.DoubleSide,depthWrite:!tr,emissive:new T.Color(color),emissiveIntensity:emi||0.1});
}
/* Un orbital: grupo con sus dos fases. dir: dirección del lóbulo grande. */
function orbital(tipo,dir,col,col2,alfa,etq){
  var g=new T.Group(),n=D[tipo].length;
  for(var i=0;i<n;i++){
    var me=new T.Mesh(geo(tipo,i),mat(i===0?col:col2,alfa));if(tipo==='s')me.scale.setScalar(0.75);me.renderOrder=2;me.userData={etq:etq+(n>1?' · '+D[tipo][i].n:'')};g.add(me);
  }
  if(dir)g.quaternion.setFromUnitVectors(Z,dir.clone().normalize());
  g.userData={base:alfa};return g;
}
function fijar(g,a){g.traverse(function(x){if(x.isMesh){x.material.opacity=a*(x.userData.rel||1);x.material.transparent=true;x.material.depthWrite=false;}});g.visible=a>0.01;}

var V=function(x,y,z){return new T.Vector3(x,y,z);};
var TETRA=[V(1,1,1),V(1,-1,-1),V(-1,1,-1),V(-1,-1,1)].map(function(v){return v.normalize();});
function plano(grados){var a=grados*Math.PI/180;return V(Math.cos(a),Math.sin(a),0);}
var HC={sp3:'#0f766e',sp2:'#7c3aed',sp:'#c2410c'};
var C={s:'#2563eb',p:'#15803d',p2:'#15803d',h:'#6b7280',h2:'#9ca3af',sig:'#d99a1a',pi:'#8b3fd0',pi2:'#c9a4ee',e:'#ffd23f',H:'#60a5fa'};

var PASOS=['El átomo de carbono','Promoción del electrón','Hibridación','Formación de los enlaces'];
var MOLS={sp3:{n:'Metano CH₄',h:'sp³'},sp2:{n:'Eteno CH₂=CH₂',h:'sp²'},sp:{n:'Etino HC≡CH',h:'sp'}};

function montar(el){
  var cont=document.createElement('div');cont.className='h3d-w';el.appendChild(cont);
  var vista=document.createElement('div');vista.className='h3d-vista';cont.appendChild(vista);
  var cv=document.createElement('canvas');cv.className='h3d-cv';cv.tabIndex=0;cv.setAttribute('role','img');
  cv.setAttribute('aria-label','Modelo tridimensional de orbitales del carbono. Arrastra para girar.');vista.appendChild(cv);
  var ctl=document.createElement('div');ctl.className='h3d-ctl';cont.appendChild(ctl);
  var rend=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'low-power'});rend.setClearColor(0,0);
  var sc=new T.Scene(),cam=new T.PerspectiveCamera(34,1.3,0.1,100);
  sc.add(new T.HemisphereLight(0xffffff,0x8fa3b8,1.0));var dl=new T.DirectionalLight(0xffffff,0.85);dl.position.set(4,5,7);sc.add(dl);
  var est={paso:0,mol:'sp3',t:0,auto:true,jugando:false},vi={th:0.7,ph:1.15,R:11},sucio=true,visible=true,ult=0;
  var raiz=new T.Group();sc.add(raiz);var objs={};

  /* ── interfaz ── */
  function fila(cls){var d=document.createElement('div');d.className=cls;ctl.appendChild(d);return d;}
  var fPasos=fila('h3d-seg'),fMol=fila('h3d-seg'),fT=fila('h3d-t'),msg=fila('h3d-msg'),cuenta=fila('h3d-cuenta');
  msg.setAttribute('aria-live','polite');
  var bPasos=PASOS.map(function(n,i){var b=document.createElement('button');b.type='button';b.textContent=(i+1)+' · '+n;b.addEventListener('click',function(){ir(i);});fPasos.appendChild(b);return b;});
  var bMol=['sp3','sp2','sp'].map(function(k){var b=document.createElement('button');b.type='button';b.innerHTML=MOLS[k].h+' · '+MOLS[k].n.split(' ')[0];b.addEventListener('click',function(){est.mol=k;est.t=est.paso===3?0:est.t;armar();});fMol.appendChild(b);return b;});
  var lblT=document.createElement('label');lblT.innerHTML='<span id="h3d-lt"></span> ';var rng=document.createElement('input');rng.type='range';rng.min=0;rng.max=100;rng.value=0;rng.setAttribute('aria-label','Avance de la animación');
  rng.addEventListener('input',function(){est.t=rng.value/100;est.jugando=false;actualizar();});lblT.appendChild(rng);fT.appendChild(lblT);
  var bPlay=document.createElement('button');bPlay.type='button';bPlay.className='h3d-play';bPlay.textContent='▶ Ver la animación';bPlay.addEventListener('click',function(){est.t=est.t>=1?0:est.t;est.jugando=true;sucio=true;});fT.appendChild(bPlay);
  /* barra sobre el lienzo */
  var barra=document.createElement('div');barra.className='h3d-bar';vista.appendChild(barra);
  function bt(txt,tit,fn){var b=document.createElement('button');b.type='button';b.textContent=txt;b.title=tit;b.setAttribute('aria-label',tit);b.addEventListener('click',fn);barra.appendChild(b);return b;}
  var bGira=bt('⟳ Girar','Giro automático',function(){est.auto=!est.auto;bGira.classList.toggle('on',est.auto);});bGira.classList.add('on');
  bt('＋','Acercar',function(){vi.R=Math.max(5,vi.R/1.2);sucio=true;});bt('－','Alejar',function(){vi.R=Math.min(24,vi.R*1.2);sucio=true;});
  bt('⌂','Restablecer la vista',function(){vi.th=0.7;vi.ph=1.15;vi.R=base();sucio=true;});
  var tl=document.createElement('input');tl.type='range';tl.min=20;tl.max=290;tl.value=Math.round(vi.ph*100);tl.className='h3d-tilt';tl.setAttribute('aria-label','Inclinación vertical (en pantallas táctiles)');tl.addEventListener('input',function(){vi.ph=tl.value/100;sucio=true;});barra.appendChild(tl);
  var tip=document.createElement('div');tip.className='h3d-tip';tip.hidden=true;vista.appendChild(tip);
  var leyenda=document.createElement('div');leyenda.className='h3d-ley';vista.appendChild(leyenda);

  /* ── escena ── */
  function ejes(){var g=new T.Group();[[1,0,0,'#f97316'],[0,1,0,'#2563eb'],[0,0,1,'#16a34a']].forEach(function(a){var pts=[new T.Vector3(-a[0]*6,-a[1]*6,-a[2]*6),new T.Vector3(a[0]*6,a[1]*6,a[2]*6)];var l=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineDashedMaterial({color:a[3],dashSize:0.3,gapSize:0.25,transparent:true,opacity:0.55}));l.computeLineDistances();g.add(l);});return g;}
  function limpiar(){while(raiz.children.length){var o=raiz.children[0];raiz.remove(o);o.traverse(function(x){if(x.material)x.material.dispose();if(x.geometry&&!x.userData.compartida&&!x.geometry.attributes.position.userData)x.geometry.dispose&&0;});}objs={};}
  function esfera(r,col,alfa,etq,emi){var m=new T.Mesh(new T.SphereGeometry(r,24,16),mat(col,alfa,emi));m.userData={etq:etq,propia:true};return m;}
  function electron(pos){var e=esfera(0.09,C.e,1,'Electrón',0.9);e.position.copy(pos);e.renderOrder=5;e.material.depthWrite=true;return e;}
  function add(id,o){objs[id]=o;raiz.add(o);return o;}

  function armar(){
    limpiar();var p=est.paso,m=est.mol;raiz.add(ejes());
    bMol.forEach(function(b,i){var k=['sp3','sp2','sp'][i];b.classList.toggle('on',k===m);});
    fMol.hidden=p<2;
    if(p<=1){
      add('s',orbital('s',null,C.s,C.s,0.55,'Orbital 2s'));
      add('px',orbital('p',V(1,0,0),C.p,C.p2,0.6,'Orbital 2px'));add('py',orbital('p',V(0,1,0),C.p,C.p2,0.6,'Orbital 2py'));add('pz',orbital('p',V(0,0,1),C.p,C.p2,0.6,'Orbital 2pz'));
      var nu=esfera(0.2,'#334155',1,'Núcleo del carbono');nu.material.depthWrite=true;add('nu',nu);
      add('e1',electron(V(0.5,0.35,0.3)));add('e2',electron(V(-0.5,-0.35,-0.3)));         // 2s²
      add('ex',electron(V(1.0,0,0)));add('ey',electron(V(0,1.0,0)));                       // 2px¹ 2py¹
      add('ez',electron(V(0,0,1.0)));                                                       // aparecerá en la promoción
    }else{
      var dirs=m==='sp3'?TETRA:m==='sp2'?[plano(90),plano(210),plano(330)]:[V(1,0,0),V(-1,0,0)];
      var tipo=m;
      add('s',orbital('s',null,C.s,C.s,0.55,'Orbital 2s'));
      add('px',orbital('p',V(1,0,0),C.p,C.p2,0.6,'Orbital 2px'));add('py',orbital('p',V(0,1,0),C.p,C.p2,0.6,'Orbital 2py'));add('pz',orbital('p',V(0,0,1),C.p,C.p2,0.6,'Orbital 2pz'));
      var nu2=esfera(0.2,'#334155',1,'Núcleo del carbono');nu2.material.depthWrite=true;add('nu',nu2);
      add('hib',new T.Group());
      dirs.forEach(function(d,i){var cc=p===2?HC[m]:C.h;var o=orbital(tipo,d,cc,cc,p===2?0.8:0.5,'Orbital híbrido '+MOLS[m].h);objs.hib.add(o);var e=electron(d.clone().multiplyScalar(0.95));e.userData.hib=1;objs.hib.add(e);});
      objs.hib.userData.dirs=dirs;
      add('eh',new T.Group());
      if(p===3)montarEnlace();
    }
    leyendas();actualizar();vi.R=base();sucio=true;
  }
  function base(){var a=Math.max(0.5,cv.clientWidth/Math.max(1,cv.clientHeight));return (est.paso===3?(est.mol==='sp'?12:est.mol==='sp2'?13:12.5):10.5)*Math.max(1,1.3/a);}

  /* enlace: átomos de H o carbonos vecinos, huso σ y nubes π */
  var enl=null;
  function montarEnlace(){
    var m=est.mol,e={atomos:[],sig:[],pi:[],cs:[]};
    function hatom(dir,dist){var g=new T.Group(),s=esfera(0.6,C.H,0.28,'Orbital 1s del hidrógeno');s.userData.hidr=1;g.add(s);var n=esfera(0.12,'#e5e7eb',1,'Núcleo del H');n.material.depthWrite=true;g.add(n);g.add(electron(V(0,0,0.0)));g.userData={dir:dir,dist:dist,tipo:'H'};raiz.add(g);e.atomos.push(g);return g;}
    function huso(color,etq){var g=new T.Mesh(geo('sigma',0),mat(color,0.75,0.25));g.userData={etq:etq};g.renderOrder=4;raiz.add(g);return g;}
    function nube(color,etq){var g=new T.Mesh(geo('pi',0),mat(color,0.7,0.2));g.userData={etq:etq};g.renderOrder=4;raiz.add(g);return g;}
    if(m==='sp3'){
      TETRA.forEach(function(d){var h=hatom(d,2.55);var s=huso(C.sig,'Enlace σ C–H (solapamiento frontal)');e.sig.push({m:s,a:V(0,0,0),b:h,d:d});});
      e.n={sig:4,pi:0};
    }else if(m==='sp2'){
      e.cs=[{x:-1},{x:1}];
      [[120,-1],[240,-1],[60,1],[300,1]].forEach(function(a){var d=plano(a[0]);var h=hatom(d,2.55);h.userData.c=a[1];h.userData.local=d;});
      var s=huso(C.sig,'Enlace σ C–C (solapamiento frontal)');e.sig.push({cc:1,m:s});
      e.atomos.forEach(function(h){var s2=huso(C.sig,'Enlace σ C–H (solapamiento frontal)');e.sig.push({m:s2,h:h});});
      ['arriba','abajo'].forEach(function(l,i){e.pi.push({m:nube(i?C.pi2:C.pi,'Nube π ('+l+' del plano): solapamiento lateral de los p'),z:i?-1:1,y:0});});
      e.n={sig:5,pi:1};
    }else{
      e.cs=[{x:-1},{x:1}];
      [[180,-1],[0,1]].forEach(function(a){var d=plano(a[0]);var h=hatom(d,2.55);h.userData.c=a[1];h.userData.local=d;});
      var s=huso(C.sig,'Enlace σ C–C (solapamiento frontal)');e.sig.push({cc:1,m:s});
      e.atomos.forEach(function(h){var s2=huso(C.sig,'Enlace σ C–H (solapamiento frontal)');e.sig.push({m:s2,h:h});});
      [[0,1],[0,-1],[1,0],[-1,0]].forEach(function(a,i){e.pi.push({m:nube(i<2?C.pi:C.pi2,'Nube π (solapamiento lateral de los p)'),z:a[1],y:a[0]});});
      e.n={sig:3,pi:2};
    }
    enl=e;
  }
  function CO(){return est.mol==='sp3'?0:(est.mol==='sp2'?1.45:1.3);}   // distancia C–C a la mitad

  /* ── actualización por paso/t ── */
  function actualizar(){
    var p=est.paso,t=est.t,m=est.mol;
    rng.value=Math.round(t*100);fT.hidden=p===0;
    var lt=fT.querySelector('span');
    if(p===1)lt.textContent='Promoción: ';else if(p===2)lt.textContent='Mezcla: ';else lt.textContent='Acercar los átomos: ';
    bPasos.forEach(function(b,i){b.classList.toggle('on',i===p);b.setAttribute('aria-pressed',i===p);});
    if(p<=1){
      var tp=p===1?t:0;
      fijar(objs.s,0.55);fijar(objs.px,0.6);fijar(objs.py,0.6);fijar(objs.pz,0.6);
      // el electrón 2s sube al 2pz
      var e2=objs.e2;e2.position.lerpVectors(V(-0.5,-0.35,-0.3),V(0,0,1.0),smooth(tp));
      objs.ez.visible=false;e2.visible=true;
      objs.e1.visible=true;
    }else{
      var mix=p===2?t:1;
      var puros={sp3:['s','px','py','pz'],sp2:['s','px','py'],sp:['s','px']}[m];
      ['s','px','py','pz'].forEach(function(k){var fade=puros.indexOf(k)>=0?Math.max(0,1-mix*1.15):1;var o=objs[k];fijar(o,(k==='s'?0.55:0.6)*fade);o.scale.setScalar(puros.indexOf(k)>=0?(1-mix*0.35):1);});
      // los p que no se hibridan se quedan en verde con su electrón
      objs.hib.children.forEach(function(c){
        if(c.userData.hib){c.visible=mix>0.7;return;}
        var a=Math.max(0.0,Math.min(1,(mix-0.05)/0.95));c.scale.setScalar(0.25+0.75*smooth(a));fijar(c,(est.paso===2?0.8:0.5)*a);
      });
      objs.eh.clear&&objs.eh.clear();
      // electrones de los p sin hibridar
      var sob=m==='sp3'?[]:m==='sp2'?[V(0,0,1.0)]:[V(0,1.0,0),V(0,0,1.0)];
      if(!objs.esob){objs.esob=new T.Group();raiz.add(objs.esob);}
      while(objs.esob.children.length)objs.esob.remove(objs.esob.children[0]);
      sob.forEach(function(v){objs.esob.add(electron(v));});
      if(p===3){
        enl&&enl.atomos.forEach(function(){});
        if(enl)posEnlace2(t);
      }
    }
    if(p===3&&enl&&enl.cs&&enl.cs.length)objs.esob.visible=true;
    texto();sucio=true;
  }
  function smooth(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);}

  /* ── paso 4: posiciones ── */
  function posEnlace2(t){
    var m=est.mol,k=1+(1-t)*0.85,a=Math.max(0,(t-0.55)/0.45);
    if(m==='sp3'){
      enl.atomos.forEach(function(h){h.position.copy(h.userData.dir).multiplyScalar(h.userData.dist*k);});
      enl.sig.forEach(function(s){s.m.position.copy(s.b.position).multiplyScalar(0.54);s.m.quaternion.setFromUnitVectors(Z,s.d.clone().normalize());s.m.scale.set(1.15,1.15,2.1);s.m.material.opacity=0.8*a;s.m.visible=a>0.01;});
      return;
    }
    var half=CO()*k;
    if(!objs.hib2){var o2=objs.hib.clone(true);o2.traverse(function(x){if(x.material)x.material=x.material.clone();});objs.hib2=o2;raiz.add(o2);
      objs.nu2=esfera(0.2,'#334155',1,'Núcleo del carbono');objs.nu2.material.depthWrite=true;raiz.add(objs.nu2);
      objs.s2=objs.s.clone();objs.s2.traverse(function(x){if(x.material)x.material=x.material.clone();});raiz.add(objs.s2);
      objs.p2=new T.Group();raiz.add(objs.p2);}
    // orientamos los híbridos del grupo 1 (mirando al C 2: +x) y del grupo 2 (mirando al C 1: −x)
    [objs.hib,objs.hib2].forEach(function(g,gi){
      var dirs=m==='sp2'?[plano(0),plano(120),plano(240)]:[V(1,0,0),V(-1,0,0)];
      if(gi===1)dirs=dirs.map(function(d){return V(-d.x,d.y,d.z);});
      var h=0;g.children.forEach(function(c){if(c.userData.hib){var d=dirs[h-0]||dirs[0];return;}
        c.quaternion.setFromUnitVectors(Z,dirs[h].clone().normalize());h++;});
      // electrones en el centro de cada lóbulo
      var q=0;g.children.forEach(function(c){if(c.userData.hib){var d=dirs[q++]||dirs[0];c.position.copy(d.clone().multiplyScalar(1.15));}});
      g.position.set(gi?half:-half,0,0);
    });
    objs.nu.position.set(-half,0,0);objs.nu2.position.set(half,0,0);objs.s.position.set(-half,0,0);objs.s2.position.set(half,0,0);
    objs.s.visible=false;objs.s2.visible=false;['px','py','pz'].forEach(function(k){objs[k].visible=false;});
    // p sin hibridar de cada carbono (verdes): se dibujan en el grupo p2
    while(objs.p2.children.length)objs.p2.remove(objs.p2.children[0]);
    var ejes=m==='sp2'?[V(0,0,1)]:[V(0,1,0),V(0,0,1)];
    [-half,half].forEach(function(x){ejes.forEach(function(ax){var o=orbital('p',ax,C.p,C.p2,0.6,'Orbital p sin hibridar');o.position.set(x,0,0);objs.p2.add(o);objs.p2.add((function(){var e=electron(ax.clone().multiplyScalar(1.0));e.position.add(V(x,0,0));return e;})());});});
    objs.p2.children.forEach(function(c){if(c.isGroup){fijar(c,0.6*(1-0.7*ca));}else c.visible=ca<0.5;});
    if(objs.esob)objs.esob.visible=false;
    // átomos de H
    enl.atomos.forEach(function(h){var c=h.userData.c,d=h.userData.local||h.userData.dir;var base0=V(c*half,0,0);
      if(m==='sp2'||m==='sp'){var dd=d.clone();h.position.copy(base0).add(dd.multiplyScalar(2.55*k*(m==='sp'?1:1)));}});
    // husos σ
    var ca=Math.max(0,(t-0.55)/0.45);
    enl.sig.forEach(function(s){
      if(s.cc){s.m.position.set(0,0,0);s.m.quaternion.setFromUnitVectors(Z,V(1,0,0));s.m.scale.set(1.1,1.1,2.2*Math.max(0.4,1-(1-t)*0.4));s.m.material.opacity=0.8*ca;s.m.visible=ca>0.01;}
      else{var h=s.h,c=h.userData.c;var cpos=V(c*half,0,0),dir=h.position.clone().sub(cpos),mid=cpos.clone().add(dir.clone().multiplyScalar(0.53));s.m.position.copy(mid);s.m.quaternion.setFromUnitVectors(Z,dir.clone().normalize());s.m.scale.set(1.1,1.1,2.0);s.m.material.opacity=0.8*ca;s.m.visible=ca>0.01;}
    });
    // nubes π: encima y debajo del eje C–C
    enl.pi.forEach(function(n){n.m.position.set(0,n.y*0.72,n.z*0.72);n.m.quaternion.setFromUnitVectors(Z,V(1,0,0));n.m.scale.set(0.95,1.0,1).multiplyScalar(1);n.m.scale.z=2*half*0.9+0.8;n.m.material.opacity=0.72*ca;n.m.visible=ca>0.01;});
    // electrones de los híbridos y de los p: ocultos cuando ya hay enlace (se comparten)
  }

  /* ── textos ── */
  function texto(){
    var p=est.paso,m=est.mol,t=est.t,h=MOLS[m].h;
    var s='';
    if(p===0)s='El carbono tiene 6 electrones: <b>1s² 2s² 2p²</b>. En el último nivel hay el orbital <b style="color:#2563eb">2s</b> (esfera, con 2 electrones) y tres <b style="color:#15803d">2p</b> (lóbulos sobre los ejes x, y, z): solo dos p tienen un electrón. Con solo <b>2 electrones desapareados</b> el carbono formaría 2 enlaces… ¡pero forma 4! Toca un orbital para ver su nombre.';
    else if(p===1)s=t<0.05?'Para formar 4 enlaces necesita 4 electrones desapareados. Mueve el control o pulsa <b>▶</b>: un electrón del 2s «sube» al 2pz vacío (cuesta un poco de energía, pero se recupera al formar enlaces).':t<0.95?'El electrón del <b>2s</b> viaja hacia el <b>2pz</b>…':'Listo: ahora hay <b>4 electrones desapareados</b> (uno en el 2s y uno en cada 2p). Pero los orbitales son de forma distinta: el 2s es redondo y los 2p apuntan a ejes. Falta <b>hibridar</b>.';
    else if(p===2){var cuantos={sp3:'1 s + 3 p → 4 orbitales sp³',sp2:'1 s + 2 p → 3 orbitales sp² (y queda 1 p sin mezclar)',sp:'1 s + 1 p → 2 orbitales sp (y quedan 2 p sin mezclar)'}[m];
      s=t<0.05?'<b>Hibridar</b> es mezclar orbitales: '+cuantos+'. Usa el control o pulsa <b>▶</b> para ver la mezcla.':t<0.95?'Los orbitales puros se encogen y nacen los híbridos: cada uno tiene un <b>lóbulo grande</b> (el que se solapa para enlazar) y uno pequeño atrás. <b>No se crean ni se pierden orbitales.</b>':
        ({sp3:'<b>4 orbitales sp³</b> iguales, apuntando a los vértices de un tetraedro: ángulo <b>109,5°</b>.',sp2:'<b>3 orbitales sp²</b> iguales en un plano, a <b>120°</b>, y un <b>p puro</b> perpendicular (en verde) para el enlace π.',sp:'<b>2 orbitales sp</b> en línea recta (<b>180°</b>) y <b>2 p puros</b> (en verde) para los dos enlaces π.'})[m];}
    else{var n=enl?enl.n:{sig:0,pi:0};
      s=t<0.05?'Acerca los átomos con el control o con <b>▶</b>. Los lóbulos grandes se solapan <b>de frente</b> con el 1s del H (o con otro carbono): así nace el enlace <b style="color:#b45309">σ</b>.':
        t<0.55?'Los átomos se acercan…':
        m==='sp3'?'En el metano se forman <b>4 enlaces σ</b> (C–H). Todos son sencillos y apuntan a los vértices del tetraedro.':
        m==='sp2'?'En el eteno hay <b>5 enlaces σ</b> (4 C–H + 1 C–C) y <b>1 enlace π</b>: los dos <b>p</b> puros se solapan <b>de lado</b>, y su nube queda <b>encima y debajo</b> del plano de la molécula.':
        'En el etino hay <b>3 enlaces σ</b> (2 C–H + 1 C–C) y <b>2 enlaces π</b>: los dos pares de <b>p</b> se solapan de lado, y las nubes rodean el eje como un tubo.';
      cuenta.innerHTML=t>=0.95?'<span class="h3d-c sig">σ × '+n.sig+'</span><span class="h3d-c pi">π × '+n.pi+'</span>':'';
    }
    if(p<3)cuenta.innerHTML='';
    msg.innerHTML=s;
  }
  function leyendas(){
    var L={0:[['#2563eb','2s'],['#15803d','2p'],['#ffd23f','electrón']],1:[['#2563eb','2s'],['#15803d','2p'],['#ffd23f','electrón']],
      2:[['#6b7280','híbrido'],['#15803d','p sin hibridar'],['#ffd23f','electrón']],3:[['#6b7280','híbridos'],['#60a5fa','1s del H'],['#d99a1a','enlace σ'],['#8b3fd0','nube π']]}[est.paso];
    leyenda.innerHTML=L.map(function(x){return '<span><i style="background:'+x[0]+'"></i>'+x[1]+'</span>';}).join('');
  }
  function ir(i){est.paso=i;est.t=i===0?0:(i===3?0:0);est.jugando=false;armar();}

  /* ── cámara, entrada y dibujo ── */
  var ptrs=new Map(),arr=null,p0=0,R0=0,movio=false,tactil=false;
  function pos(){var s=Math.sin(vi.ph);cam.position.set(vi.R*s*Math.sin(vi.th),vi.R*Math.cos(vi.ph),vi.R*s*Math.cos(vi.th));cam.lookAt(0,0,0);}
  cv.addEventListener('pointerdown',function(e){cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});movio=false;tactil=e.pointerType==='touch';
    if(ptrs.size===1)arr={x:e.clientX,y:e.clientY,th:vi.th,ph:vi.ph};else if(ptrs.size===2){var q=Array.from(ptrs.values());p0=Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y);R0=vi.R;arr=null;}
    est.auto=false;bGira.classList.remove('on');});
  cv.addEventListener('pointermove',function(e){
    if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(ptrs.size===2){var q=Array.from(ptrs.values()),d=Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y);if(p0){vi.R=Math.max(5,Math.min(24,R0*p0/d));sucio=true;}movio=true;return;}
    if(!arr)return;var dx=e.clientX-arr.x,dy=e.clientY-arr.y;if(Math.abs(dx)+Math.abs(dy)>5)movio=true;
    vi.th=arr.th-dx*0.009;if(!tactil)vi.ph=Math.max(0.2,Math.min(2.9,arr.ph-dy*0.009));sucio=true;});
  function fin(e){var ya=ptrs.has(e.pointerId);ptrs.delete(e.pointerId);if(ptrs.size===1){var q=Array.from(ptrs.values())[0];arr={x:q.x,y:q.y,th:vi.th,ph:vi.ph};}else arr=null;
    if(ya&&e.type==='pointerup'&&!movio&&ptrs.size===0)tocar(e);}
  cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);
  cv.addEventListener('wheel',function(e){if(!e.ctrlKey&&!e.shiftKey)return;e.preventDefault();vi.R=Math.max(5,Math.min(24,vi.R*(e.deltaY>0?1.1:1/1.1)));sucio=true;},{passive:false});
  cv.addEventListener('keydown',function(e){var k=e.key,h=true;if(k==='ArrowLeft')vi.th-=.15;else if(k==='ArrowRight')vi.th+=.15;else if(k==='ArrowUp')vi.ph=Math.max(.2,vi.ph-.12);else if(k==='ArrowDown')vi.ph=Math.min(2.9,vi.ph+.12);else if(k==='+'||k==='=')vi.R=Math.max(5,vi.R/1.15);else if(k==='-')vi.R=Math.min(24,vi.R*1.15);else h=false;if(h){e.preventDefault();est.auto=false;bGira.classList.remove('on');sucio=true;}});
  var rc=new T.Raycaster(),ndc=new T.Vector2();
  function tocar(e){
    var b=cv.getBoundingClientRect();ndc.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height)*2+1);rc.setFromCamera(ndc,cam);
    var hs=rc.intersectObjects(raiz.children,true).filter(function(h){return h.object.visible&&h.object.userData.etq&&(h.object.material.opacity>0.05);});
    if(!hs.length){tip.hidden=true;return;}
    tip.hidden=false;tip.textContent=hs[0].object.userData.etq;tip.style.left=Math.min(b.width-160,Math.max(6,e.clientX-b.left+10))+'px';tip.style.top=Math.max(6,e.clientY-b.top-34)+'px';
    clearTimeout(tip._t);tip._t=setTimeout(function(){tip.hidden=true;},2800);
  }
  var redu=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;if(redu){est.auto=false;bGira.classList.remove('on');}
  var dim=false;
  function marco(ts){
    if(!cont.isConnected)return;requestAnimationFrame(marco);
    if(!visible||document.hidden)return;
    var W=vista.clientWidth,H=vista.clientHeight;if(!W||!H)return;
    var dpr=Math.min(2,window.devicePixelRatio||1);
    if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){rend.setPixelRatio(dpr);rend.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();sucio=true;if(!dim){dim=true;vi.R=base();}}
    var dt=Math.min(0.05,(ts-ult)/1000||0.016);ult=ts;
    if(est.jugando){est.t=Math.min(1,est.t+dt/(est.paso===3?4.2:3.2));if(est.t>=1)est.jugando=false;actualizar();}
    if(est.auto&&!redu){vi.th+=dt*0.22;sucio=true;}
    if(!sucio)return;sucio=false;pos();rend.render(sc,cam);
  }
  if(window.IntersectionObserver)new IntersectionObserver(function(es){visible=es[0].isIntersecting;sucio=true;}).observe(cont);
  armar();requestAnimationFrame(marco);
  return {paso:ir,molecula:function(k){est.mol=k;armar();},t:function(x){est.t=x;actualizar();}};
}

if(!document.getElementById('h3d-css')){
  var st=document.createElement('style');st.id='h3d-css';
  st.textContent='.h3d-w{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:14px;align-items:start}@media(max-width:820px){.h3d-w{grid-template-columns:1fr}}'+
  '.h3d-vista{position:relative;height:min(62vh,500px);min-height:330px;background:radial-gradient(circle at 50% 40%,#fff,#dde8f3 80%);border:1px solid #cbd5e1;border-radius:14px;overflow:hidden}'+
  '.h3d-cv{width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab}.h3d-cv:focus-visible{outline:3px solid #2563eb;outline-offset:-3px}'+
  '.h3d-bar{position:absolute;top:8px;left:8px;display:flex;gap:5px}.h3d-tilt{display:none}@media(pointer:coarse){.h3d-tilt{display:block;width:110px;min-height:44px;pointer-events:auto}}.h3d-bar button{font:600 12px Outfit,system-ui,sans-serif;padding:5px 10px;min-height:44px;min-width:44px;border-radius:8px;border:1px solid #94a3b8;background:rgba(255,255,255,.93);color:#0f172a;cursor:pointer}.h3d-bar button.on{background:#0f172a;color:#fff;border-color:#0f172a}'+
  '.h3d-ley{position:absolute;left:8px;bottom:8px;display:flex;flex-wrap:wrap;gap:4px 10px;font:600 11.5px Outfit,system-ui,sans-serif;color:#0f172a;background:rgba(255,255,255,.88);border-radius:8px;padding:5px 9px;pointer-events:none;max-width:92%}'+
  '.h3d-ley i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:4px;vertical-align:-1px;border:1px solid rgba(15,23,42,.4)}'+
  '.h3d-tip{position:absolute;pointer-events:none;background:#0f172a;color:#fff;font:600 12px Outfit,system-ui,sans-serif;padding:5px 9px;border-radius:7px;max-width:240px}'+
  '.h3d-ctl{display:flex;flex-direction:column;gap:10px}.h3d-seg{display:flex;flex-wrap:wrap;gap:6px}.h3d-seg[hidden],.h3d-t[hidden]{display:none}'+
  '.h3d-seg button,.h3d-play{font:600 .9rem Outfit,system-ui,sans-serif;padding:8px 12px;min-height:44px;border-radius:10px;border:1.5px solid #94a3b8;background:#fff;color:#0f172a;cursor:pointer;text-align:left}'+
  '.h3d-seg button.on{background:#0f172a;color:#fff;border-color:#0f172a}.h3d-play{background:#0e7490;color:#fff;border-color:#0e7490}'+
  '.h3d-t{display:flex;flex-direction:column;gap:8px}.h3d-t label{font-weight:600;display:flex;flex-direction:column;gap:4px}.h3d-t input{width:100%;min-height:32px}'+
  '.h3d-msg{font-size:.95rem;line-height:1.55;background:#f8fafc;border:1px solid #e2e8f0;border-left:5px solid #0e7490;border-radius:10px;padding:10px 12px;min-height:5.5em}'+
  '.h3d-cuenta{display:flex;gap:8px}.h3d-c{font:700 1rem "JetBrains Mono",monospace;padding:4px 12px;border-radius:999px}.h3d-c.sig{background:#fef3c7;color:#92400e}.h3d-c.pi{background:#f3e8ff;color:#6b21a8}';
  document.head.appendChild(st);
}
window.HIB3D={montar:montar};
})();
