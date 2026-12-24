/* ── Barra de navegación inferior para celular ─────────────────────────────
   En pantallas angostas (≤640px) el menú superior de 7 íconos sin texto era
   difícil de entender y ocupaba ~100px fijos arriba. Este archivo, compartido
   por todas las páginas, lo reemplaza en celular por:
     - arriba: solo la marca "ChromaNom" y el botón Instalar (una fila delgada);
     - abajo: una barra fija con ícono + texto (Inicio, Principios, Grupos,
       Reacciones, Juego, Más). "Más" abre Referencia, Isomería, Docente (que
       fusiona el antiguo Generador) y el control de tamaño de texto (que en
       celular deja de flotar encima del contenido).
   En PC no cambia nada. En el juego la barra se oculta durante la partida
   para no tapar las respuestas. */
(function(){
  var ITEMS=[
    {href:'index.html',ico:'🏠',txt:'Inicio'},
    {href:'teoria.html',ico:'⚗️',txt:'Principios'},
    {href:'grupos.html',ico:'🔬',txt:'Grupos'},
    {href:'reacciones.html',ico:'🧪',txt:'Reacciones'},
    {href:'juego.html',ico:'🎮',txt:'Juego'}
  ];
  var MAS=[
    {href:'carbono.html',ico:'⚛️',txt:'Fase 1: El carbono (hibridación, tipos de C, cadenas)'},
    {href:'laboratorio.html',ico:'🥽',txt:'Laboratorio virtual (prácticas e informe)'},
    {href:'seguridad.html',ico:'🦺',txt:'Seguridad y medición en el laboratorio'},
    {href:'identificar.html',ico:'🔎',txt:'Identificar compuestos: pruebas y espectros'},
    {href:'guias.html',ico:'📋',txt:'Guías de referencia (PDF)'},
    {href:'isomeria.html',ico:'🔀',txt:'Isomería'},
    {href:'moleculas3d.html',ico:'📐',txt:'Moléculas en 3D (gira, acerca y mide)'},
    {href:'orbitales.html',ico:'🌿',txt:'Fase 4: Química de la vida y del ambiente (orbitales, propiedades, biomoléculas, ambiente)'},
    {href:'docente.html',ico:'📘',txt:'Docente: guías y evaluaciones'}
  ];
  var page=(location.pathname.split('/').pop()||'index.html').toLowerCase();
  // Registro de páginas visitadas en este dispositivo: la molécula-menú de la
  // portada marca con ✓ cada módulo ya abierto y calcula la siguiente parada.
  try{
    if(page&&page!=='index.html'){
      var vis=JSON.parse(localStorage.getItem('chromanom_visitas')||'{}')||{};
      if(!vis[page]){vis[page]=Date.now();localStorage.setItem('chromanom_visitas',JSON.stringify(vis));}
    }
  }catch(e){}

  function css(){
    var s=document.createElement('style');
    s.textContent=
      '#bnav,#bnav-sheet,#bnav-backdrop{display:none}'+
      '@media(max-width:640px){'+
        '.site-nav .nav-links>a{display:none!important}'+
        '.site-nav{flex-wrap:nowrap!important;min-height:52px!important;height:52px!important;padding:0 14px!important}'+
        '.site-nav .nav-brand img{height:26px!important}'+
        '.site-nav .nav-links{flex-wrap:nowrap!important}'+
        'body.has-bnav{padding-bottom:calc(64px + env(safe-area-inset-bottom))}'+
        '#bnav{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:1000;'+
          'background:rgba(255,255,255,.96);border-top:1px solid #dfe7ef;box-shadow:0 -4px 16px rgba(13,34,51,.06);'+
          'padding:4px 2px calc(4px + env(safe-area-inset-bottom));justify-content:space-around}'+
        '#bnav a,#bnav button{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;'+
          'min-height:52px;padding:4px 1px;border:none;background:none;border-radius:10px;cursor:pointer;'+
          'color:#3d5166;text-decoration:none;font-family:Outfit,system-ui,sans-serif;'+
          'font-size:10.5px;font-weight:600;line-height:1.1}'+
        '#bnav .bi{font-size:19px;line-height:1}'+
        '#bnav .bt{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
        '#bnav .on{background:#e8f4fb;color:#0d4a73;font-weight:800}'+
        '#bnav a:focus-visible,#bnav button:focus-visible{outline:3px solid #1a6ea8;outline-offset:-3px}'+
        'body.bnav-hide #bnav{display:none}'+
        'body.bnav-hide.has-bnav{padding-bottom:0}'+
        '#bnav-backdrop.open{display:block;position:fixed;inset:0;background:rgba(10,30,50,.45);z-index:1001}'+
        '#bnav-sheet.open{display:block;position:fixed;left:0;right:0;bottom:0;z-index:1002;background:#fff;'+
          'border-radius:18px 18px 0 0;padding:14px 16px calc(18px + env(safe-area-inset-bottom));'+
          'box-shadow:0 -10px 30px rgba(0,0,0,.25);font-family:Outfit,system-ui,sans-serif;color:#0d2d42}'+
        '#bnav-sheet.open{max-height:86vh;overflow-y:auto}'+
        '#bnav-sheet .bf{border-left:5px solid var(--fc);padding-left:10px;margin-bottom:10px}'+
        '#bnav-sheet .bf-h{font-size:.82rem;color:var(--fc);margin:2px 0 6px}'+
        '#bnav-sheet .bf a{padding:9px 12px;min-height:44px;font-size:.92rem;margin-bottom:6px}'+
        '#bnav-sheet .bf a.on{background:#dbeafe}'+
        '#bnav-sheet h3{font-size:.8rem;text-transform:uppercase;letter-spacing:.1em;color:#2a3f52;margin:4px 0 10px}'+
        '#bnav-sheet a{display:flex;align-items:center;gap:12px;padding:12px;border-radius:12px;'+
          'text-decoration:none;color:#0d2d42;font-weight:700;font-size:1rem;background:#f0f7ff;margin-bottom:8px;min-height:48px}'+
        '#bnav-sheet .tz{display:flex;align-items:center;gap:10px;margin-top:6px}'+
        '#bnav-sheet .tz button{min-width:48px;min-height:44px;border-radius:10px;border:1.5px solid #d0e6f5;background:#fff;'+
          'font-weight:800;font-size:1rem;color:#0d2d42;cursor:pointer;font-family:inherit}'+
        '#bnav-sheet .tz span{min-width:3.5em;text-align:center;font-family:"JetBrains Mono",monospace;font-weight:700}'+
        '#bnav-sheet .cerrar{width:100%;margin-top:12px;min-height:44px;border:none;border-radius:12px;'+
          'background:#0d4a73;color:#fff;font-weight:700;font-size:.95rem;font-family:inherit;cursor:pointer}'+
        /* El control flotante de tamaño de texto pasa al menú "Más" */
        'body.has-bnav #text-zoom-widget{display:none!important}'+
      '}'+
      '@media print{#bnav,#bnav-sheet,#bnav-backdrop,.scroll-hint{display:none!important}}';
    document.head.appendChild(s);
  }

  function zoomLabel(){
    var l=document.getElementById('tz-label');
    return l?l.textContent:'';
  }

  function build(){
    if(!document.querySelector('.site-nav')) return;
    css();
    // Marca: el logo real en el menú de todas las páginas.
    var brand=document.querySelector('.site-nav .nav-brand');
    if(brand&&!brand.querySelector('img[data-cn-logo]')){
      brand.innerHTML='<img data-cn-logo src="logo-chromanom.png" alt="ChromaNom — inicio" width="106" height="30">';
    }
    var nav=document.createElement('nav');
    nav.id='bnav';
    nav.setAttribute('aria-label','Menú principal');
    var enMas=page!=='index.html'&&!ITEMS.some(function(it){return it.href===page;});
    nav.innerHTML=ITEMS.map(function(it){
      var on=(it.href===page)||(page===''&&it.href==='index.html');
      return '<a href="'+it.href+'"'+(on?' class="on" aria-current="page"':'')+'><span class="bi" aria-hidden="true">'+it.ico+'</span><span class="bt">'+it.txt+'</span></a>';
    }).join('')+
      '<button type="button" id="bnav-mas" aria-haspopup="dialog" aria-expanded="false"'+(enMas?' class="on"':'')+'><span class="bi" aria-hidden="true">☰</span><span class="bt">Más</span></button>';
    document.body.appendChild(nav);

    var back=document.createElement('div'); back.id='bnav-backdrop';
    var sheet=document.createElement('div'); sheet.id='bnav-sheet';
    sheet.setAttribute('role','dialog'); sheet.setAttribute('aria-label','Más opciones');
    var F=window.CN_FASES||[];
    sheet.innerHTML='<h3>La ruta por fases</h3>'+F.map(function(f){return '<div class="bf" style="--fc:'+f.c+'"><div class="bf-h"><b>Fase '+f.n+'</b> · '+f.t+'</div>'+
        f.st.map(function(x){return '<a href="'+x.id+'"'+(x.id===page?' class="on"':'')+'><span aria-hidden="true">'+x.e+'</span>'+x.t+'</a>';}).join('')+'</div>';}).join('')+
      '<h3 style="margin-top:12px">Recursos</h3>'+
      MAS.filter(function(m){return /laboratorio|seguridad|identificar|guias|referencia|docente/.test(m.href);}).map(function(m){return '<a href="'+m.href+'"><span aria-hidden="true">'+m.ico+'</span>'+m.txt+'</a>';}).join('')+
      '<h3 style="margin-top:14px">Tamaño del texto</h3>'+
      '<div class="tz"><button type="button" data-tz="tz-minus" aria-label="Reducir texto">A−</button>'+
      '<span id="bnav-tz-label"></span>'+
      '<button type="button" data-tz="tz-plus" aria-label="Aumentar texto">A+</button>'+
      '<button type="button" data-tz="tz-reset" aria-label="Restablecer tamaño">↺</button></div>'+
      '<button type="button" class="cerrar">Cerrar</button>';
    document.body.appendChild(back); document.body.appendChild(sheet);
    document.body.classList.add('has-bnav');

    var masBtn=document.getElementById('bnav-mas');
    function abrir(){ sheet.classList.add('open'); back.classList.add('open'); masBtn.setAttribute('aria-expanded','true');
      document.getElementById('bnav-tz-label').textContent=zoomLabel(); }
    function cerrar(){ sheet.classList.remove('open'); back.classList.remove('open'); masBtn.setAttribute('aria-expanded','false'); }
    masBtn.addEventListener('click',abrir);
    back.addEventListener('click',cerrar);
    sheet.querySelector('.cerrar').addEventListener('click',cerrar);
    document.addEventListener('keydown',function(e){ if(e.key==='Escape') cerrar(); });
    // Los botones de tamaño reutilizan el control de text-zoom.js (oculto en celular).
    sheet.querySelectorAll('[data-tz]').forEach(function(b){
      b.addEventListener('click',function(){
        var t=document.getElementById(b.getAttribute('data-tz'));
        if(t) t.click();
        document.getElementById('bnav-tz-label').textContent=zoomLabel();
      });
    });

    // Juego: ocultar la barra mientras hay una partida en pantalla.
    if(page==='juego.html'){
      var revisar=function(){
        var activa=document.querySelector('.screen.active');
        var enPortada=!activa||activa.id==='s-portada';
        document.body.classList.toggle('bnav-hide',!enPortada);
      };
      revisar();
      new MutationObserver(revisar).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});
    }
  }

  // Tablas más anchas que la pantalla: aviso de que se pueden deslizar.
  function avisosTablas(){
    document.querySelectorAll('table').forEach(function(t){
      var c=t.parentElement;
      if(!c) return;
      var ox=getComputedStyle(c).overflowX;
      var desborda=(ox==='auto'||ox==='scroll')&&c.scrollWidth>c.clientWidth+4&&c.offsetParent!==null;
      var prev=c.previousElementSibling;
      var tiene=prev&&prev.classList&&prev.classList.contains('scroll-hint');
      if(desborda&&!tiene){
        var h=document.createElement('div');
        h.className='scroll-hint';
        h.textContent='↔ Desliza para ver toda la tabla';
        h.style.cssText='font-size:.7rem;font-weight:600;color:#2a3f52;padding:4px 10px;text-align:right;font-family:Outfit,system-ui,sans-serif';
        c.parentElement.insertBefore(h,c);
      }else if(!desborda&&tiene){ prev.remove(); }
    });
  }
  var tAvisos=null;
  function programarAvisos(){ clearTimeout(tAvisos); tAvisos=setTimeout(avisosTablas,250); }

  // Marca de agua de moléculas al fondo (estilos en chromanom.css).
  function fondo(){
    if(document.getElementById('cn-mol-bg')) return;
    var d=document.createElement('div'); d.id='cn-mol-bg'; d.setAttribute('aria-hidden','true');
    document.body.insertBefore(d,document.body.firstChild);
  }

  function start(){
    fondo();
    build();
    programarAvisos();
    window.addEventListener('resize',programarAvisos);
    window.addEventListener('load',programarAvisos);
    // Las tablas en secciones plegables pueden aparecer después (al abrir un acordeón/pestaña).
    document.addEventListener('click',programarAvisos);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start);
  else start();
})();

/* ── Ruta por fases (como los niveles de IonNom) ───────────────────────────
   La misma ruta que dibuja la molécula de la portada. Cada página de la ruta
   puede poner <nav class="fase-nav" id="fase-nav"></nav> (arriba) y
   <div class="fase-sig" id="fase-sig"></div> (al final): aquí se rellenan con
   las paradas de su fase y el enlace a la siguiente parada. */
window.CN_FASES=[
  {n:1,t:'El carbono',sub:'Antes de nombrar',c:'#1a6ea8',st:[
    {id:'carbono.html',e:'⚛️',t:'Átomo de carbono e hibridación',l:'Hibridación'},
    {id:'tipos-carbono.html',e:'🔢',t:'Tipos de carbono',l:'Tipos de C'},
    {id:'cadenas.html',e:'⛓️',t:'Clasificación de cadenas',l:'Cadenas'}]},
  {n:2,t:'Nomenclatura',sub:'Nombrar con IUPAC',c:'#166534',st:[
    {id:'teoria.html',e:'⚗️',t:'Principios de nomenclatura',l:'Principios'},
    {id:'grupos.html',e:'🔬',t:'Grupos funcionales',l:'Grupos'},
    {id:'juego.html',e:'🎮',t:'Juego: nomenclatura',l:'Juego'}]},
  {n:3,t:'Más allá del nombre',sub:'Isomería y reacciones',c:'#7c3aed',st:[
    {id:'isomeria.html',e:'🔀',t:'Isomería',l:'Isomería'},
    {id:'reacciones.html',e:'🧪',t:'Reacciones orgánicas',l:'Reacciones'}]},
  {n:4,t:'Química de la vida y del ambiente',sub:'Estructura, propiedades y contexto',c:'#0f766e',st:[
    {id:'orbitales.html',e:'🌈',t:'Orbitales moleculares y aromaticidad',l:'Orbitales'},
    {id:'propiedades.html',e:'💧',t:'Fuerzas intermoleculares y propiedades',l:'Propiedades'},
    {id:'biomoleculas.html',e:'🧬',t:'Biomoléculas',l:'Biomoléculas'},
    {id:'ambiente.html',e:'🌎',t:'Química orgánica y ambiente',l:'Ambiente'}]}
];
// Antes la Fase 4 iba aparte; ahora está en CN_FASES (portada y barra de fases).
window.CN_FASES_EXTRA=[];
(function(){
  var page=(location.pathname.split('/').pop()||'index.html').toLowerCase();
  var F=window.CN_FASES.concat(window.CN_FASES_EXTRA||[]),ruta=[];F.forEach(function(f){f.st.forEach(function(s){s.f=f;ruta.push(s);});});
  var i=ruta.findIndex?ruta.findIndex(function(s){return s.id===page;}):-1;
  if(i<0)return;
  var s=ruta[i],f=s.f,vis={};
  try{vis=JSON.parse(localStorage.getItem('chromanom_visitas')||'{}')||{};}catch(e){}
  function pinta(){
    var nav=document.getElementById('fase-nav');
    if(nav){
      nav.style.setProperty('--fc',f.c);
      nav.innerHTML='<div class="fn-h"><span class="fn-n">Fase '+f.n+'</span><b>'+f.t+'</b><span class="fn-sub">· '+f.sub+'</span></div>'+
        '<ol class="fn-st">'+f.st.map(function(x,j){var on=x.id===page;
          return '<li><a href="'+x.id+'"'+(on?' aria-current="page" class="on"':(vis[x.id]?' class="vis"':''))+'><span class="fn-k">'+(vis[x.id]&&!on?'✓':(j+1))+'</span><span>'+x.e+' '+x.l+'</span></a></li>';}).join('')+'</ol>';
    }
    var sig=document.getElementById('fase-sig');
    if(sig){
      var nx=ruta[i+1],pv=ruta[i-1];
      sig.innerHTML=(pv?'<a class="fs-prev" href="'+pv.id+'">← '+pv.e+' '+pv.t+'</a>':'<a class="fs-prev" href="index.html">← Inicio</a>')+
        (nx?'<a class="fs-next" href="'+nx.id+'" style="--fc:'+nx.f.c+'"><small>'+(nx.f!==f?'Comienza la fase '+nx.f.n+' · '+nx.f.t:'Siguiente parada')+'</small>'+nx.e+' '+nx.t+' →</a>':'<a class="fs-next" href="index.html#molecula"><small>¡Terminaste la ruta!</small>🏁 Ver mi molécula →</a>');
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pinta);else pinta();
})();


/* ── Menú superior ordenado y marcado por fases ─────────────────────────────
   Cada enlace del menú lleva una barra con el color de su fase (y el título
   «Fase N»), en el orden de la ruta: Inicio · Fase 1 · Fase 2 · Fase 3 ·
   Fase 4 · recursos. Las páginas de una fase que no tienen enlace propio
   (Tipos de C, Cadenas, Propiedades, Biomoléculas, Ambiente) marcan como
   activo el enlace de su fase. */
(function(){
  var page=(location.pathname.split('/').pop()||'index.html').toLowerCase();
  function pinta(){
    var cont=document.querySelector('.site-nav .nav-links');if(!cont||!window.CN_FASES)return;
    var F=window.CN_FASES,fase={},orden={};
    F.forEach(function(f,i){f.st.forEach(function(x,j){fase[x.id]=f;orden[x.id]=(f.n*10)+j;});});
    var links=[].slice.call(cont.querySelectorAll('a.nav-link'));if(!links.length)return;
    var faseDe=function(h){return fase[h]||null;};
    var paginaFase=fase[page];
    links.forEach(function(a){var h=(a.getAttribute('href')||'').toLowerCase(),f=faseDe(h);
      a.dataset.ord=h==='index.html'?0:f?orden[h]:100+(h==='laboratorio.html'?0:h==='guias.html'||h==='referencia.html'?1:2);
      if(!f&&h!=='index.html')a.title='Recursos · '+a.textContent.replace(/^\W+/,'').trim();
      if(f){a.style.boxShadow='inset 0 -3px 0 '+f.c;a.title='Fase '+f.n+' · '+f.t;
        if(paginaFase&&paginaFase===f&&!links.some(function(x){return (x.getAttribute('href')||'').toLowerCase()===page;})&&h===f.st[0].id)a.classList.add('active');}});
    // En computador el menú muestra solo íconos: el laboratorio lleva además su nombre
    var st=document.createElement('style');st.textContent='@media(min-width:900px){.site-nav .nav-links a[href$="laboratorio.html"] span.full{display:inline!important}}';document.head.appendChild(st);
    links.sort(function(a,b){return a.dataset.ord-b.dataset.ord;}).forEach(function(a){cont.appendChild(a);});
    // Las páginas sueltas de una fase cuya primera parada no tiene enlace
    if(paginaFase&&!cont.querySelector('a.active')){var l=links.filter(function(a){var f=faseDe((a.getAttribute('href')||'').toLowerCase());return f===paginaFase;})[0];if(l)l.classList.add('active');}
    var btn=cont.querySelector('#pwa-install-btn');if(btn)cont.appendChild(btn);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pinta);else pinta();
})();

/* Aviso de uso de IA (Directiva 002 de 2026, Secretaría General de Bogotá, numeral 3.4):
   se agrega al pie de todas las páginas. */
(function(){
  function aviso(){
    var pie=document.querySelector('footer');
    if(!pie||pie.querySelector('.aviso-ia'))return;
    var d=document.createElement('div');
    d.className='aviso-ia';
    d.style.cssText='margin-top:6px;font-size:.72rem;opacity:.92;line-height:1.5';
    d.textContent='Parte de este contenido fue generado con apoyo de inteligencia artificial y revisado y aprobado por el docente Harvey Bárcenas Morales.';
    pie.appendChild(d);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',aviso);else aviso();
})();

/* Al final de cada tema: las prácticas del laboratorio virtual que le corresponden. */
(function(){
  var LAB={"grupos.html":[["tollens","Prueba de Tollens: ¿aldehído o cetona?"],["lucas","Prueba de Lucas: ¿alcohol primario, secundario o terciario?"],["esterificacion","Aroma de banano: síntesis de un éster"],["biomoleculas","¿Qué hay en los alimentos? Pruebas de biomoléculas"],["acidos","¿Cuál muestra es un ácido carboxílico?"],["extraccion","Extracción: separar un ácido orgánico de una mezcla"]],"reacciones.html":[["tollens","Prueba de Tollens: ¿aldehído o cetona?"],["lucas","Prueba de Lucas: ¿alcohol primario, secundario o terciario?"],["esterificacion","Aroma de banano: síntesis de un éster"],["jabon","De aceite a jabón: saponificación"],["acidos","¿Cuál muestra es un ácido carboxílico?"],["extraccion","Extracción: separar un ácido orgánico de una mezcla"],["fermentacion","Fermentación: del azúcar al alcohol"]],"carbono.html":[["carbono","¿Tiene carbono? Detectar C e H en una sustancia"]],"cadenas.html":[["carbono","¿Tiene carbono? Detectar C e H en una sustancia"],["insaturaciones","¿Enlaces simples o dobles? Prueba de insaturación"]],"tipos-carbono.html":[["insaturaciones","¿Enlaces simples o dobles? Prueba de insaturación"]],"orbitales.html":[["insaturaciones","¿Enlaces simples o dobles? Prueba de insaturación"]],"isomeria.html":[["polarimetro","Moléculas en el espejo: medir la actividad óptica"]],"propiedades.html":[["destilacion","Separar alcohol y agua por destilación"],["cromatografia","Cromatografía: ¿cuántos pigmentos hay en una hoja?"],["fusion","Punto de fusión: identificar un sólido y saber si es puro"]],"ambiente.html":[["destilacion","Separar alcohol y agua por destilación"],["plasticos","Clasificar plásticos para reciclar"]],"biomoleculas.html":[["biomoleculas","¿Qué hay en los alimentos? Pruebas de biomoléculas"],["jabon","De aceite a jabón: saponificación"],["cromatografia","Cromatografía: ¿cuántos pigmentos hay en una hoja?"],["fermentacion","Fermentación: del azúcar al alcohol"]]};
  var p=(location.pathname.split('/').pop()||'').toLowerCase(),L=LAB[p];if(!L)return;
  function pon(){var f=document.querySelector('footer');if(!f||document.getElementById('lab-tema'))return;
    var d=document.createElement('div');d.id='lab-tema';d.style.cssText='margin:22px auto 10px;max-width:980px;padding:14px 16px;border:1.5px solid #cbd8e3;border-radius:14px;background:#f5f9fc;color:#0d2d42;font-size:.95rem;line-height:1.6;box-sizing:border-box';
    d.innerHTML='<b>🥽 Practica en el laboratorio virtual</b><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">'+L.map(function(x){return '<a href="laboratorio.html#'+x[0]+'" style="display:inline-flex;align-items:center;min-height:44px;padding:6px 14px;border-radius:12px;background:#fff;border:1.5px solid #9db4c7;color:#0d4a73;font-weight:700;text-decoration:none">'+x[1]+'</a>';}).join('')+'</div>';
    f.parentNode.insertBefore(d,f);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pon);else pon();
})();
