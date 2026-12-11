/* ═══ ChromaNom — datos de los «videos» de reacciones (rxnvideo-datos.js)
   Cada reacción lleva dos escenas: «general» (con R, X, Y: qué grupo entra y cuál sale)
   y «ejemplo» (una reacción concreta). El motor es rxnvideo.js.

   Formato de una escena:
   { nom:'texto del botón',
     at:[{id,t}]                       átomos o grupos (t = lo que se escribe; sin paréntesis)
     f:[ cuadro, cuadro, … ] }
   Cada cuadro (es una etapa con pausa automática):
     tit   título corto de la etapa
     rot   rótulo (qué está pasando)
     pos   {id:[x,y,opacidad]}  en un lienzo de 100 × 56; lo que no se nombra se queda donde estaba
     enl   {'A-B':orden}        enlaces (0 = no hay); lo que no se nombra se queda igual
     etq   {id:'texto'}         cambia lo que dice un átomo
     q     {id:'+'|'−'|'•'|'δ+'} carga o radical (solo en ese cuadro)
     roles {id:'entra'|'sale'}  aro azul (entra) o rojo (sale) (solo en ese cuadro)
     call  [{en:id,t:'texto\notra línea',dx,dy}]  rótulos dentro del dibujo
     fl    [{a:id,b:id,k:curvatura}] flechas curvas de movimiento de electrones
   Flechas de electrones: salen de un par libre (átomo) o de un enlace y llegan al átomo o al enlace nuevo. Para que nazcan o
   terminen en la MITAD de un enlace se usan átomos-guía invisibles (id 'e1', 'e2'…, texto vacío, opacidad 0).
   Colores: azul = entra / enlace que se forma; rojo = sale / enlace que se rompe; gris = lo demás.
   NO se usan los cuatro colores del método MDEC (turquesa, verde, dorado, rosa). ═══ */
window.RXNVIDEO_DATOS=window.RXNVIDEO_DATOS||{};
Object.assign(window.RXNVIDEO_DATOS,{

/* ───────── Alquenos · Hidrohalogenación (aq-0) ───────── */
'aq-0':{
 titulo:'Hidrohalogenación de un alqueno',
 general:{nom:'Modelo general',
  at:[{id:'a',t:'C'},{id:'b',t:'C'},{id:'R',t:'R'},{id:'h1',t:'H'},{id:'h2',t:'H'},{id:'h3',t:'H'},{id:'H',t:'H'},{id:'X',t:'X'},
      {id:'e1',t:''},{id:'e2',t:''},{id:'e3',t:''},{id:'e4',t:''},{id:'e5',t:''}],
  f:[
   {tit:'Reactivos',rot:'Un alqueno con un grupo R (R–CH=CH₂, con su doble enlace C=C) y un haluro de hidrógeno H–X (HCl, HBr o HI). El H–X se acerca al doble enlace, que es rico en electrones.',
    pos:{a:[38,32],b:[58,32],R:[24,40],h1:[24,24],h2:[72,40],h3:[72,24],H:[70,12],X:[84,12],
         e1:[48,32,0],e2:[55.1,23.5,0],e3:[71,16,0],e4:[79.6,13.4,0],e5:[38,27.6,0]},
    enl:{'a-b':2,'a-R':1,'a-h1':1,'b-h2':1,'b-h3':1,'H-X':1},
    call:[{en:'a',t:'doble enlace C=C',dx:-8,dy:-20},{en:'H',t:'H–X',dx:-14,dy:6}]},
   {tit:'Entra el H',rot:'Un par de electrones del enlace π (la «segunda raya» del doble enlace) forma un enlace nuevo con el H, en el carbono que tiene más hidrógenos, el CH₂. A la vez el enlace H–X se rompe y X se lleva sus dos electrones: queda X⁻. Las flechas moradas muestran hacia dónde van los pares de electrones.',
    pos:{H:[58,20],X:[84,12]},enl:{'a-b':1,'H-X':0,'H-b':1},
    q:{a:'+',X:'−'},roles:{H:'entra'},
    fl:[{a:'e1',b:'e2',k:-1},{a:'e3',b:'e4',k:-1}],
    call:[{en:'H',t:'entra el H',dx:-14,dy:-6},{en:'X',t:'queda X⁻',dx:2,dy:10}]},
   {tit:'Carbocatión',rot:'El carbono que tiene R se quedó con solo tres enlaces y sin los electrones del enlace π: tiene carga +. Es un carbocatión (secundario, si R es un grupo alquilo) y es muy reactivo: atrae al X⁻.',
    pos:{X:[38,12]},q:{a:'+',X:'−'},
    call:[{en:'a',t:'carbocatión (C⁺)',dx:8,dy:14}]},
   {tit:'Entra la X',rot:'El X⁻ ofrece uno de sus pares de electrones al carbono positivo y forma el segundo enlace nuevo, C–X. Puede llegar por cualquiera de las dos caras del carbocatión, que es plano.',
    pos:{X:[38,18]},enl:{'a-X':1},roles:{X:'entra'},
    fl:[{a:'X',b:'e5',k:1}],
    call:[{en:'X',t:'entra la X',dx:22,dy:-6}]},
   {tit:'Producto',rot:'Producto: un haloalcano, R–CHX–CH₃. Entraron un H y un X y no salió ningún átomo: en una adición solo se rompe el enlace π y los dos grupos se suman al doble enlace. El X quedó en el carbono con R, el más sustituido (regla de Markovnikov).',
    call:[{en:'X',t:'haloalcano',dx:22,dy:-6},{en:'H',t:'entró el H',dx:26,dy:-6}]}
  ]},
 ejemplo:{nom:'Ejemplo: propeno + HBr',
  at:[{id:'c1',t:'CH₂'},{id:'c2',t:'CH'},{id:'c3',t:'CH₃'},{id:'H',t:'H'},{id:'X',t:'Br'},
      {id:'e1',t:''},{id:'e2',t:''},{id:'e3',t:''},{id:'e4',t:''},{id:'e5',t:''}],
  f:[
   {tit:'Reactivos',rot:'Propeno, CH₃–CH=CH₂, y bromuro de hidrógeno, HBr. El carbono del extremo, CH₂, tiene más hidrógenos que el CH del centro.',
    pos:{c1:[26,38],c2:[46,26],c3:[66,38],H:[70,12],X:[84,12],
         e1:[36,32,0],e2:[28.9,23.5,0],e3:[46,16,0],e4:[61.5,12.9,0],e5:[46,21.8,0]},
    enl:{'c1-c2':2,'c2-c3':1,'H-X':1},
    call:[{en:'c1',t:'CH₂: más H',dx:-4,dy:9},{en:'c2',t:'doble enlace C=C',dx:-22,dy:-8}]},
   {tit:'Entra el H (regla de Markovnikov)',rot:'Un par de electrones del enlace π se une al H, y el H va al carbono que ya tiene MÁS hidrógenos, el CH₂ (regla de Markovnikov). A la vez el enlace H–Br se rompe y el Br se lleva sus dos electrones: queda Br⁻.',
    pos:{H:[26,20],X:[66,12]},enl:{'c1-c2':1,'H-X':0,'H-c1':1},
    q:{c2:'+',X:'−'},roles:{H:'entra'},
    fl:[{a:'e1',b:'e2',k:-1},{a:'e3',b:'e4',k:-1}],
    call:[{en:'H',t:'el H va al CH₂',dx:-3,dy:-6}]},
   {tit:'Carbocatión secundario',rot:'Con el H en el CH₂, la carga + queda en el carbono del centro, unido a otros dos carbonos: es un carbocatión SECUNDARIO. Es más estable que el primario que se formaría si el H fuera al carbono del centro, por eso la reacción sigue este camino.',
    pos:{X:[46,12]},q:{c2:'+',X:'−'},
    call:[{en:'c2',t:'carbocatión secundario',dx:0,dy:20}]},
   {tit:'Entra el Br',rot:'El Br⁻ usa un par de electrones para formar el enlace C–Br con el carbono positivo del centro. Como el producto no tiene carbono quiral, da igual por qué cara del carbocatión llegue.',
    pos:{X:[46,12]},enl:{'c2-X':1},roles:{X:'entra'},
    fl:[{a:'X',b:'e5',k:1}],
    call:[{en:'X',t:'entra el Br',dx:22,dy:2}]},
   {tit:'Producto',rot:'Producto: 2-bromopropano, CH₃–CHBr–CH₃. El H que entró ahora forma parte del grupo CH₃ del extremo y no salió ningún átomo: se sumaron H y Br al doble enlace.',
    pos:{H:[26,20,0]},etq:{c1:'CH₃'},enl:{'H-c1':0},
    call:[{en:'c2',t:'2-bromopropano',dx:0,dy:20}]}
  ]}
},

/* ───────── Alcanos · Halogenación radicalaria (al-0) ───────── */
'al-0':{
 titulo:'Halogenación de un alcano (por radicales)',
 general:{nom:'Modelo general',
  at:[{id:'R',t:'R'},{id:'H',t:'H'},{id:'X1',t:'X'},{id:'X2',t:'X'},{id:'X3',t:'X'},{id:'X4',t:'X'}],
  f:[
   {tit:'Reactivos',rot:'Un alcano R–H y dos moléculas de halógeno X₂ (Cl₂ o Br₂): una sirve para empezar la reacción y la otra para formar el producto. Sin luz ni calor no reaccionan.',
    pos:{R:[24,32],H:[40,32],X1:[62,20],X2:[78,20],X3:[10,48],X4:[26,48]},
    enl:{'R-H':1,'X1-X2':1,'X3-X4':1},
    call:[{en:'R',t:'R–H',dx:4,dy:-10},{en:'X1',t:'X₂: inicia la reacción',dx:8,dy:-8},{en:'X4',t:'X₂: forma R–X',dx:26,dy:0}]},
   {tit:'Iniciación',rot:'La luz (hν) o el calor (Δ) rompen el enlace X–X de una molécula: cada átomo se queda con UN electrón del enlace. Quedan dos radicales X• (radical: átomo con un electrón sin pareja).',
    pos:{X1:[56,20],X2:[90,20]},enl:{'X1-X2':0},q:{X1:'●',X2:'●'},
    call:[{en:'X1',t:'hν o Δ rompe X–X',dx:17,dy:-10},{en:'X2',t:'radical X•',dx:-2,dy:10}]},
   {tit:'Sale el H',rot:'Propagación (parte 1): un radical X• le quita un H al alcano y forma el enlace H–X. El alcano queda como radical R• (con un electrón sin pareja); el otro X• sigue libre.',
    pos:{X1:[54,28]},enl:{'R-H':0,'H-X1':1},q:{R:'●',X2:'●'},roles:{H:'sale'},
    call:[{en:'H',t:'sale el H como HX',dx:12,dy:-14},{en:'R',t:'radical R•',dx:-4,dy:-10}]},
   {tit:'Entra el X',rot:'Propagación (parte 2): el radical R• le quita un X a la otra molécula X₂. Se forma el enlace R–X y queda libre un nuevo radical X•, que puede repetir la etapa anterior: por eso es una cadena.',
    pos:{X3:[24,44],X4:[58,44]},enl:{'X3-X4':0,'R-X3':1},q:{X2:'●',X4:'●'},roles:{X3:'entra'},
    call:[{en:'X3',t:'entra el X',dx:16,dy:6}]},
   {tit:'Terminación',rot:'La cadena se corta cuando dos radicales X• se encuentran: cada uno aporta su electrón sin pareja y forman de nuevo el enlace X–X (se libera energía, la misma que hizo falta para romperlo). Es el X₂ sobrante: viene de la molécula que inició la reacción y se regenera.',
    pos:{X4:[86,42]},enl:{'X2-X4':1},roles:{X4:'entra'},
    call:[{en:'X2',t:'se unen: X–X',dx:-18,dy:-2}]},
   {tit:'Producto',rot:'Entró R–H + 2 X₂ y salió R–X + HX + X₂: el X₂ que sobra es el de la iniciación: se rompió al empezar y se regeneró al terminar. Los átomos se conservan: R, H y cuatro X antes y después. Se cambió un H por un X (SUSTITUCIÓN).',
    call:[{en:'X3',t:'R–X',dx:-14,dy:0},{en:'X1',t:'HX',dx:10,dy:-9},{en:'X2',t:'X₂ sobrante',dx:-16,dy:-2}]}
  ]},
 ejemplo:{nom:'Ejemplo: metano + cloro hasta CCl₄',
  at:[{id:'C',t:'C'},{id:'H1',t:'H'},{id:'H2',t:'H'},{id:'H3',t:'H'},{id:'H4',t:'H'},{id:'Z1',t:'Cl'},{id:'Z2',t:'Cl'},{id:'P1a',t:'Cl'},{id:'P1b',t:'Cl'},{id:'P2a',t:'Cl'},{id:'P2b',t:'Cl'},{id:'P3a',t:'Cl'},{id:'P3b',t:'Cl'},{id:'P4a',t:'Cl'},{id:'P4b',t:'Cl'}],
  f:[
   {tit:'Reactivos',rot:'Metano, CH₄ (un C con sus 4 H), y cinco moléculas de cloro, Cl₂. Cuatro Cl₂ aportan los cloros que sustituyen a los 4 H; la quinta solo sirve para empezar la reacción.',
    pos:{C:[44,30],H1:[44,16],H2:[30,30],H3:[44,44],H4:[58,30],Z1:[74,11],Z2:[90,11],P1a:[74,19],P1b:[90,19],P2a:[74,27],P2b:[90,27],P3a:[74,35],P3b:[90,35],P4a:[74,43],P4b:[90,43]},
    enl:{'C-H1':1,'C-H2':1,'C-H3':1,'C-H4':1,'Z1-Z2':1,'P1a-P1b':1,'P2a-P2b':1,'P3a-P3b':1,'P4a-P4b':1},
    call:[{en:'C',t:'CH₄',dx:-26,dy:12},{en:'Z1',t:'Cl₂ que inicia',dx:-52,dy:3}]},
   {tit:'Iniciación',rot:'La luz ultravioleta rompe el enlace Cl–Cl de la molécula que inicia: cada átomo se queda con UN electrón. Quedan dos radicales Cl• (con un electrón sin pareja). Estos dos son el origen del Cl₂ sobrante del final.',
    pos:{Z1:[68,11],Z2:[92,11]},enl:{'Z1-Z2':0},q:{Z1:'●',Z2:'●'},
    call:[{en:'Z1',t:'hν rompe Cl–Cl',dx:-46,dy:3}]},
   {tit:'1.er H: sale',rot:'Propagación, ronda 1 (parte 1): un Cl• le quita un H al metano y forma HCl. El metano queda como radical CH₃•.',
    pos:{Z1:[56,13]},enl:{'C-H1':0,'H1-Z1':1},q:{C:'●',Z2:'●'},roles:{H1:'sale'}},
   {tit:'1.er Cl: entra',rot:'Ronda 1 (parte 2): el radical CH₃• le quita un Cl a una molécula de Cl₂. Se forma CH₃–Cl y queda libre un nuevo Cl•. El HCl se aparta.',
    pos:{H1:[7,14],Z1:[19,14],P1a:[44,16],P1b:[66,19]},enl:{'P1a-P1b':0,'C-P1a':1},q:{P1b:'●',Z2:'●'},roles:{P1a:'entra'},
    call:[{en:'Z1',t:'HCl',dx:4,dy:9}]},
   {tit:'2.º H: sale',rot:'Ronda 2 (parte 1): el nuevo Cl• le quita otro H al CH₃Cl. Se forma otro HCl y queda el radical CH₂Cl•.',
    pos:{P1b:[28,42]},enl:{'C-H2':0,'H2-P1b':1},q:{C:'●',Z2:'●'},roles:{H2:'sale'}},
   {tit:'2.º Cl: entra',rot:'Ronda 2 (parte 2): el radical CH₂Cl• toma un Cl de otra molécula de Cl₂ y forma CH₂Cl₂ (diclorometano). Otro Cl• queda libre.',
    pos:{H2:[7,23],P1b:[19,23],P2a:[30,30],P2b:[66,27]},enl:{'P2a-P2b':0,'C-P2a':1},q:{P2b:'●',Z2:'●'},roles:{P2a:'entra'}},
   {tit:'3.er H: sale',rot:'Ronda 3 (parte 1): el Cl• le quita un tercer H al CH₂Cl₂ y forma HCl. Queda el radical CHCl₂•.',
    pos:{P2b:[56,42]},enl:{'C-H3':0,'H3-P2b':1},q:{C:'●',Z2:'●'},roles:{H3:'sale'}},
   {tit:'3.er Cl: entra',rot:'Ronda 3 (parte 2): el radical CHCl₂• toma un Cl de otra molécula de Cl₂ y forma CHCl₃ (triclorometano, cloroformo).',
    pos:{H3:[7,32],P2b:[19,32],P3a:[44,44],P3b:[66,35]},enl:{'P3a-P3b':0,'C-P3a':1},q:{P3b:'●',Z2:'●'},roles:{P3a:'entra'}},
   {tit:'4.º H: sale',rot:'Ronda 4 (parte 1): el Cl• le quita el último H al CHCl₃ y forma HCl. Queda el radical CCl₃•.',
    pos:{P3b:[70,30]},enl:{'C-H4':0,'H4-P3b':1},q:{C:'●',Z2:'●'},roles:{H4:'sale'}},
   {tit:'4.º Cl: entra',rot:'Ronda 4 (parte 2): el radical CCl₃• toma un Cl de la última Cl₂ y forma CCl₄ (tetraclorometano). Ya no quedan H para sustituir.',
    pos:{H4:[7,41],P3b:[19,41],P4a:[58,30],P4b:[86,43]},enl:{'P4a-P4b':0,'C-P4a':1},q:{P4b:'●',Z2:'●'},roles:{P4a:'entra'}},
   {tit:'Terminación',rot:'Quedan dos radicales Cl•: el de la iniciación y el último de la propagación. Se encuentran, se unen y regeneran un Cl₂. Se libera la energía que costó romper el enlace al inicio.',
    pos:{P4b:[92,30]},enl:{'Z2-P4b':1},roles:{P4b:'entra'},
    call:[{en:'P4b',t:'se unen: Cl–Cl',dx:-18,dy:-1}]},
   {tit:'Producto',rot:'Entró CH₄ + 5 Cl₂ y salió CCl₄ + 4 HCl + 1 Cl₂. El Cl₂ sobrante es el de la iniciación: se rompió al empezar y se regeneró al terminar. Neto: CH₄ + 4 Cl₂ → CCl₄ + 4 HCl.',
    call:[{en:'P4a',t:'CCl₄',dx:-2,dy:-10},{en:'Z2',t:'Cl₂ sobrante',dx:-4,dy:10}]}
  ]}
},

/* ───────── Alcoholes · Esterificación de Fischer (ao-3) ───────── */
'ao-3':{
 titulo:'Esterificación de Fischer',
 general:{nom:'Modelo general',
  at:[{id:'R',t:'R'},{id:'C',t:'C'},{id:'O1',t:'O'},{id:'O2',t:'O'},{id:'Ha',t:'H'},{id:'Hp',t:'H'},{id:'O3',t:'O'},{id:'Hb',t:'H'},{id:'R2',t:'R′'},
      {id:'e1',t:''},{id:'e2',t:''},{id:'e3',t:''},{id:'e4',t:''},{id:'e5',t:''},{id:'e6',t:''},{id:'e7',t:''},{id:'e8',t:''},{id:'e9',t:''},{id:'e10',t:''},{id:'e11',t:''},{id:'e12',t:''}],
  f:[
   {tit:'Reactivos',rot:'Un ácido carboxílico (R–COOH), un alcohol (R′–OH) y un catalizador ácido: el H⁺ (lo aporta, por ejemplo, el H₂SO₄; su otro ion no se dibuja). La reacción es reversible.',
    pos:{R:[16,44],C:[34,36],O1:[34,14],O2:[52,44],Ha:[62,50],Hp:[66,12],O3:[80,24],Hb:[80,12],R2:[92,32],
         e1:[47.4,12.5,0],e2:[38.3,34.4,0],e3:[34,27,0],e4:[34,18.6,0],e5:[63.8,38.8,0],e6:[64.4,34.3,0],e7:[59.7,30.8,0],
         e8:[34,24.5,0],e9:[50,40,0],e10:[69.5,44.9,0],e11:[50,13,0],e12:[38.4,14.2,0]},
    enl:{'R-C':1,'C-O1':2,'C-O2':1,'O2-Ha':1,'O3-Hb':1,'O3-R2':1},q:{Hp:'+'},
    call:[{en:'C',t:'ácido carboxílico',dx:-6,dy:16},{en:'O3',t:'alcohol',dx:-6,dy:13},{en:'Hp',t:'H⁺ catalizador',dx:-6,dy:12}]},
   {tit:'El catalizador activa el C=O',rot:'Un par de electrones libres del oxígeno del C=O toma el H⁺ y el oxígeno queda con carga +. La carga + se reparte entre ese O y el C, así que el carbono queda muy atractivo para el par de electrones del alcohol.',
    pos:{Hp:[52,12]},enl:{'Hp-O1':1},q:{O1:'+'},roles:{Hp:'entra'},
    fl:[{a:'O1',b:'e1',k:-1}],
    call:[{en:'Hp',t:'se une al O',dx:10,dy:10},{en:'O1',t:'O protonado',dx:-14,dy:0}]},
   {tit:'Entra el alcohol',rot:'Un par libre del oxígeno del alcohol forma un enlace con el carbono, y los electrones del enlace π C=O pasan al oxígeno, que deja de tener carga. El carbono queda con cuatro grupos (intermediario tetraédrico) y el oxígeno del alcohol queda con carga +.',
    pos:{O3:[56,28],Hb:[66,18],R2:[84,28]},enl:{'C-O3':1,'C-O1':1},q:{O3:'+'},roles:{O3:'entra'},
    fl:[{a:'O3',b:'e2',k:1},{a:'e3',b:'e4',k:1}],
    call:[{en:'O3',t:'entra el alcohol',dx:26,dy:16}]},
   {tit:'Un H pasa a otro OH',rot:'Transferencia de H⁺: el H del oxígeno con carga + pasa a uno de los OH, que toma ese H con un par libre. Así el OH que venía del ácido se convierte en OH₂⁺, un grupo que puede salir como agua.',
    pos:{Hb:[68,37]},enl:{'O3-Hb':0,'O2-Hb':1},q:{O2:'+'},
    fl:[{a:'O2',b:'e5',k:1},{a:'e6',b:'e7',k:-1}],
    call:[{en:'Hb',t:'pasa el H⁺',dx:18,dy:8},{en:'O2',t:'ahora es OH₂⁺',dx:-22,dy:8}]},
   {tit:'Sale el agua',rot:'Los electrones del enlace C–O quedan en el oxígeno y se va una molécula de agua, neutra. Un par libre del otro oxígeno vuelve a formar el C=O; ese oxígeno queda con carga + porque todavía tiene su H.',
    pos:{O2:[74,46],Ha:[84,50],Hb:[64,50]},enl:{'C-O2':0,'C-O1':2},q:{O1:'+'},roles:{O2:'sale'},
    fl:[{a:'O1',b:'e8',k:1},{a:'e9',b:'e10',k:-1}],
    call:[{en:'O2',t:'sale el H₂O',dx:16,dy:-8}]},
   {tit:'Se suelta el H⁺',rot:'El H de ese oxígeno sale como H⁺: los electrones del enlace O–H quedan en el oxígeno y el C=O del éster queda sin carga. El H⁺ vuelve al medio: el catalizador se regenera, no se gasta.',
    pos:{Hp:[66,12]},enl:{'Hp-O1':0},q:{Hp:'+'},roles:{Hp:'sale'},
    fl:[{a:'e11',b:'e12',k:1}],
    call:[{en:'Hp',t:'sale el H⁺',dx:18,dy:0}]},
   {tit:'Producto',rot:'Producto: un éster (R–COO–R′) y agua; el H⁺ del catalizador queda libre. El agua se forma con el OH del ácido y el H del alcohol; el grupo O–R′ del alcohol queda en el éster. Es un equilibrio reversible: se desplaza hacia el éster con exceso de alcohol o quitando el agua.',
    q:{Hp:'+'},
    call:[{en:'C',t:'éster',dx:-20,dy:-8},{en:'O2',t:'agua',dx:14,dy:-8},{en:'Hp',t:'H⁺ libre',dx:16,dy:-1}]}
  ]},
 ejemplo:{nom:'Ejemplo: ácido etanoico + etanol',
  at:[{id:'R',t:'CH₃'},{id:'C',t:'C'},{id:'O1',t:'O'},{id:'O2',t:'O'},{id:'Ha',t:'H'},{id:'Hp',t:'H'},{id:'O3',t:'O'},{id:'Hb',t:'H'},{id:'R2',t:'CH₂CH₃'},
      {id:'e1',t:''},{id:'e2',t:''},{id:'e3',t:''},{id:'e4',t:''},{id:'e5',t:''},{id:'e6',t:''},{id:'e7',t:''},{id:'e8',t:''},{id:'e9',t:''},{id:'e10',t:''},{id:'e11',t:''},{id:'e12',t:''}],
  f:[
   {tit:'Reactivos',rot:'Ácido etanoico (ácido acético), CH₃–COOH, y etanol, CH₃CH₂–OH, con H⁺ como catalizador (lo aporta el H₂SO₄; su otro ion no se dibuja). La reacción es reversible.',
    pos:{R:[16,44],C:[34,36],O1:[34,14],O2:[52,44],Ha:[62,50],Hp:[66,12],O3:[80,24],Hb:[80,12],R2:[88,34],
         e1:[47.4,12.5,0],e2:[38.3,34.4,0],e3:[34,27,0],e4:[34,18.6,0],e5:[63.8,38.8,0],e6:[64.4,34.3,0],e7:[59.7,30.8,0],
         e8:[34,24.5,0],e9:[50,40,0],e10:[69.5,44.9,0],e11:[50,13,0],e12:[38.4,14.2,0]},
    enl:{'R-C':1,'C-O1':2,'C-O2':1,'O2-Ha':1,'O3-Hb':1,'O3-R2':1},q:{Hp:'+'},
    call:[{en:'C',t:'ácido etanoico',dx:-6,dy:16},{en:'O3',t:'etanol',dx:-18,dy:10},{en:'Hp',t:'H⁺ catalizador',dx:-6,dy:12}]},
   {tit:'El catalizador activa el C=O',rot:'Un par de electrones libres del oxígeno del C=O toma el H⁺ del ácido sulfúrico y el oxígeno queda con carga +. Esa carga se reparte entre el O y el C, que queda muy atractivo para el par de electrones del etanol.',
    pos:{Hp:[52,12]},enl:{'Hp-O1':1},q:{O1:'+'},roles:{Hp:'entra'},
    fl:[{a:'O1',b:'e1',k:-1}],
    call:[{en:'Hp',t:'se une al O',dx:10,dy:10},{en:'O1',t:'O protonado',dx:-14,dy:0}]},
   {tit:'Entra el etanol',rot:'Un par libre del oxígeno del etanol forma un enlace con el carbono, y los electrones del enlace π C=O pasan al oxígeno, que deja de tener carga. El carbono queda con cuatro grupos (intermediario tetraédrico) y el oxígeno del etanol queda con carga +.',
    pos:{O3:[56,28],Hb:[66,18],R2:[84,28]},enl:{'C-O3':1,'C-O1':1},q:{O3:'+'},roles:{O3:'entra'},
    fl:[{a:'O3',b:'e2',k:1},{a:'e3',b:'e4',k:1}],
    call:[{en:'O3',t:'entra el etanol',dx:26,dy:16}]},
   {tit:'Un H pasa a otro OH',rot:'Transferencia de H⁺: el H del oxígeno con carga + pasa a uno de los OH, que toma ese H con un par libre. Así el OH que venía del ácido se convierte en OH₂⁺, un grupo que puede salir como agua.',
    pos:{Hb:[68,37]},enl:{'O3-Hb':0,'O2-Hb':1},q:{O2:'+'},
    fl:[{a:'O2',b:'e5',k:1},{a:'e6',b:'e7',k:-1}],
    call:[{en:'Hb',t:'pasa el H⁺',dx:18,dy:8},{en:'O2',t:'ahora es OH₂⁺',dx:-22,dy:8}]},
   {tit:'Sale el agua',rot:'Los electrones del enlace C–O quedan en el oxígeno y se va una molécula de agua, neutra. Un par libre del otro oxígeno vuelve a formar el C=O; ese oxígeno queda con carga + porque todavía tiene su H.',
    pos:{O2:[74,46],Ha:[84,50],Hb:[64,50]},enl:{'C-O2':0,'C-O1':2},q:{O1:'+'},roles:{O2:'sale'},
    fl:[{a:'O1',b:'e8',k:1},{a:'e9',b:'e10',k:-1}],
    call:[{en:'O2',t:'sale el H₂O',dx:16,dy:-8}]},
   {tit:'Se suelta el H⁺',rot:'El H de ese oxígeno sale como H⁺: los electrones del enlace O–H quedan en el oxígeno y el C=O del éster queda sin carga. El H⁺ vuelve al medio: el catalizador se regenera, no se gasta.',
    pos:{Hp:[66,12]},enl:{'Hp-O1':0},q:{Hp:'+'},roles:{Hp:'sale'},
    fl:[{a:'e11',b:'e12',k:1}],
    call:[{en:'Hp',t:'sale el H⁺',dx:18,dy:0}]},
   {tit:'Producto',rot:'Producto: etanoato de etilo (acetato de etilo), CH₃–COO–CH₂CH₃, un éster de olor afrutado, y agua; el H⁺ queda libre. El agua se forma con el OH del ácido y el H del etanol. Es un equilibrio reversible: se desplaza hacia el éster con exceso de etanol o quitando el agua.',
    q:{Hp:'+'},
    call:[{en:'C',t:'etanoato de etilo',dx:-4,dy:16},{en:'O2',t:'agua',dx:14,dy:-8},{en:'Hp',t:'H⁺ libre',dx:16,dy:-1}]}
  ]}
}

});
