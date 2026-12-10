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
   Colores: azul = entra / enlace que se forma; rojo = sale / enlace que se rompe; gris = lo demás.
   NO se usan los cuatro colores del método MDEC (turquesa, verde, dorado, rosa). ═══ */
window.RXNVIDEO_DATOS=window.RXNVIDEO_DATOS||{};
Object.assign(window.RXNVIDEO_DATOS,{

/* ───────── Alquenos · Hidrohalogenación (aq-0) ───────── */
'aq-0':{
 titulo:'Hidrohalogenación de un alqueno',
 general:{nom:'Modelo general',
  at:[{id:'a',t:'C'},{id:'b',t:'C'},{id:'R',t:'R'},{id:'h1',t:'H'},{id:'h2',t:'H'},{id:'h3',t:'H'},{id:'H',t:'H'},{id:'X',t:'X'}],
  f:[
   {tit:'Reactivos',rot:'Un alqueno (con su doble enlace C=C) y un haluro de hidrógeno H–X. El H–X se acerca al doble enlace, que es rico en electrones.',
    pos:{a:[38,32],b:[58,32],R:[24,40],h1:[24,24],h2:[72,40],h3:[72,24],H:[70,12],X:[84,12]},
    enl:{'a-b':2,'a-R':1,'a-h1':1,'b-h2':1,'b-h3':1,'H-X':1},
    call:[{en:'a',t:'doble enlace C=C',dx:-10,dy:-16},{en:'H',t:'H–X',dx:-6,dy:-6}]},
   {tit:'Entra el H',rot:'Los electrones del enlace π atacan al H. El enlace π se rompe, se forma un enlace C–H nuevo y el H–X se rompe: X sale con el par de electrones.',
    pos:{H:[58,20],X:[84,12]},enl:{'a-b':1,'H-X':0,'H-b':1},
    q:{a:'+',X:'−'},roles:{H:'entra'},
    fl:[{a:'b',b:'H',k:-1},{a:'H',b:'X',k:-1}],
    call:[{en:'H',t:'entra el H',dx:-14,dy:-6},{en:'X',t:'queda X⁻',dx:2,dy:10}]},
   {tit:'Carbocatión',rot:'El carbono que no recibió el H quedó con carga positiva: es un carbocatión. Es muy inestable y busca el par de electrones de X⁻.',
    pos:{X:[38,12]},q:{a:'+',X:'−'},
    call:[{en:'a',t:'carbocatión (C⁺)',dx:-20,dy:-16}]},
   {tit:'Entra la X',rot:'El X⁻ entrega un par de electrones al carbono positivo y forma el segundo enlace nuevo.',
    pos:{X:[38,18]},enl:{'a-X':1},roles:{X:'entra'},
    fl:[{a:'X',b:'a',k:1}],
    call:[{en:'X',t:'entra la X',dx:22,dy:-6}]},
   {tit:'Producto',rot:'Producto: un haloalcano. En total entraron H y X, no salió ningún átomo: en una adición solo se rompe el enlace π y los dos grupos se suman al doble enlace.',
    call:[{en:'a',t:'solo un enlace sencillo C–C',dx:-14,dy:16},{en:'X',t:'sale: ningún átomo',dx:24,dy:-6}]}
  ]},
 ejemplo:{nom:'Ejemplo: propeno + HBr',
  at:[{id:'c1',t:'CH₂'},{id:'c2',t:'CH'},{id:'c3',t:'CH₃'},{id:'H',t:'H'},{id:'X',t:'Br'}],
  f:[
   {tit:'Reactivos',rot:'Propeno (CH₃–CH=CH₂) y bromuro de hidrógeno (HBr). El carbono del extremo, CH₂, tiene más hidrógenos que el CH del centro.',
    pos:{c1:[26,38],c2:[46,26],c3:[66,38],H:[70,12],X:[84,12]},
    enl:{'c1-c2':2,'c2-c3':1,'H-X':1},
    call:[{en:'c1',t:'CH₂: más H',dx:-4,dy:9},{en:'c2',t:'doble enlace C=C',dx:-18,dy:-4}]},
   {tit:'Entra el H (regla de Markovnikov)',rot:'El H se une al carbono que ya tiene MÁS hidrógenos (el CH₂). Así la carga positiva queda en el carbono central, que es más estable.',
    pos:{H:[26,20],X:[84,12]},enl:{'c1-c2':1,'H-X':0,'H-c1':1},
    q:{c2:'+',X:'−'},roles:{H:'entra'},
    fl:[{a:'c1',b:'H',k:1},{a:'H',b:'X',k:-1}],
    call:[{en:'H',t:'el H va al CH₂',dx:-3,dy:-6}]},
   {tit:'Carbocatión secundario',rot:'El carbono del centro está unido a otros dos carbonos: es un carbocatión SECUNDARIO. Es más estable que uno primario (en el extremo), por eso la reacción sigue este camino.',
    pos:{X:[60,12]},q:{c2:'+',X:'−'},
    call:[{en:'c2',t:'carbocatión secundario',dx:-18,dy:-14}]},
   {tit:'Entra el Br',rot:'El Br⁻ ataca el carbono positivo del centro y forma el enlace C–Br.',
    pos:{X:[46,12]},enl:{'c2-X':1},roles:{X:'entra'},
    fl:[{a:'X',b:'c2',k:1}],
    call:[{en:'X',t:'entra el Br',dx:22,dy:2}]},
   {tit:'Producto',rot:'Producto: 2-bromopropano, CH₃–CHBr–CH₃. El H que entró ahora forma parte del grupo CH₃ del extremo. No salió ningún átomo.',
    pos:{H:[26,20,0]},etq:{c1:'CH₃',c2:'CHBr'},enl:{'H-c1':0},
    call:[{en:'c2',t:'2-bromopropano',dx:-20,dy:-12}]}
  ]}
},

/* ───────── Alcanos · Halogenación radicalaria (al-0) ───────── */
'al-0':{
 titulo:'Halogenación de un alcano (por radicales)',
 general:{nom:'Modelo general',
  at:[{id:'R',t:'R'},{id:'H',t:'H'},{id:'X1',t:'X'},{id:'X2',t:'X'},{id:'X3',t:'X'},{id:'X4',t:'X'}],
  f:[
   {tit:'Reactivos',rot:'Un alcano R–H y un halógeno X₂ (Cl₂ o Br₂). Sin luz ni calor, no reaccionan.',
    pos:{R:[28,32],H:[44,32],X1:[66,14],X2:[82,14],X3:[10,52,0],X4:[24,52,0]},
    enl:{'R-H':1,'X1-X2':1,'X3-X4':1},
    call:[{en:'X1',t:'X₂',dx:8,dy:-7},{en:'R',t:'R–H',dx:0,dy:-8}]},
   {tit:'Iniciación',rot:'La luz (hν) o el calor (Δ) rompen el enlace X–X: cada átomo se queda con UN electrón. Son dos radicales X•, muy reactivos.',
    pos:{X1:[58,14],X2:[90,14]},enl:{'X1-X2':0},q:{X1:'•',X2:'•'},
    call:[{en:'X1',t:'hν o Δ rompe X–X',dx:6,dy:-8},{en:'X2',t:'radical X•',dx:-2,dy:16}]},
   {tit:'Sale el H',rot:'Un radical X• (radical: átomo con un electrón sin pareja) le quita un H al alcano. Se forma el enlace H–X (sale como HX) y el alcano queda como radical R•.',
    pos:{X1:[56,26],H:[44,32]},enl:{'R-H':0,'H-X1':1},q:{R:'•',X2:'•'},roles:{H:'sale'},
    call:[{en:'H',t:'sale el H',dx:-2,dy:-8},{en:'R',t:'radical R•',dx:-8,dy:-10}]},
   {tit:'Propagación',rot:'El radical R• ataca una molécula nueva de X₂: se forma el enlace R–X y sale otro X•, que repite el ciclo. Por eso es una reacción en cadena. El otro X• de la iniciación sigue libre.',
    pos:{X3:[28,42,1],X4:[46,46,1]},enl:{'R-X3':1,'X3-X4':0},q:{X4:'•',X2:'•'},roles:{X3:'entra'},
    call:[{en:'X3',t:'entra la X',dx:-12,dy:8},{en:'X4',t:'nuevo X•',dx:12,dy:-2}]},
   {tit:'Terminación',rot:'Los dos radicales X• que quedaban se encuentran y se unen: se forma de nuevo X₂ y la cadena se detiene. (Antes, cada X• puede repetir el ciclo muchas veces.)',
    pos:{X4:[84,36]},enl:{'X2-X4':1},roles:{X4:'entra'},
    call:[{en:'X2',t:'se unen: X–X',dx:-14,dy:-8}]},
   {tit:'Producto',rot:'Producto: un haloalcano R–X y HX. Se sustituyó un H por un X: por eso es una SUSTITUCIÓN. (El X₂ que sobra es el que no reaccionó.)',
    call:[{en:'R',t:'R–X',dx:-2,dy:-8},{en:'H',t:'HX',dx:4,dy:-8}]}
  ]},
 ejemplo:{nom:'Ejemplo: metano + cloro',
  at:[{id:'R',t:'CH₃'},{id:'H',t:'H'},{id:'X1',t:'Cl'},{id:'X2',t:'Cl'},{id:'X3',t:'Cl'},{id:'X4',t:'Cl'}],
  f:[
   {tit:'Reactivos',rot:'Metano (CH₄, escrito CH₃–H) y cloro (Cl₂). Al metano se le quitará un hidrógeno y entrará un cloro.',
    pos:{R:[28,32],H:[44,32],X1:[66,14],X2:[82,14],X3:[10,52,0],X4:[24,52,0]},
    enl:{'R-H':1,'X1-X2':1,'X3-X4':1},
    call:[{en:'X1',t:'Cl₂',dx:8,dy:-7},{en:'R',t:'CH₄',dx:0,dy:-8}]},
   {tit:'Iniciación',rot:'La luz ultravioleta rompe el enlace Cl–Cl y produce dos radicales cloro (Cl•).',
    pos:{X1:[58,14],X2:[90,14]},enl:{'X1-X2':0},q:{X1:'•',X2:'•'},
    call:[{en:'X1',t:'luz UV rompe Cl–Cl',dx:6,dy:-8},{en:'X2',t:'radical Cl•',dx:-2,dy:16}]},
   {tit:'Sale el H',rot:'Un Cl• arranca un H del metano y forma HCl. Queda el radical metilo, CH₃•.',
    pos:{X1:[56,26],H:[44,32]},enl:{'R-H':0,'H-X1':1},q:{R:'•',X2:'•'},roles:{H:'sale'},
    call:[{en:'H',t:'sale el H como HCl',dx:2,dy:-14},{en:'R',t:'radical metilo CH₃•',dx:-8,dy:2}]},
   {tit:'Propagación',rot:'El radical CH₃• ataca otra molécula de Cl₂: se forma CH₃–Cl y sale un Cl• nuevo que continúa la cadena.',
    pos:{X3:[28,42,1],X4:[46,46,1]},enl:{'R-X3':1,'X3-X4':0},q:{X4:'•',X2:'•'},roles:{X3:'entra'},
    call:[{en:'X3',t:'entra el Cl',dx:-12,dy:8},{en:'X4',t:'nuevo Cl•',dx:12,dy:-2}]},
   {tit:'Terminación',rot:'Los dos radicales Cl• que quedaban se encuentran y se unen: se forma de nuevo Cl₂ y la cadena se detiene. (Antes, cada Cl• puede repetir el ciclo muchas veces.)',
    pos:{X4:[84,36]},enl:{'X2-X4':1},roles:{X4:'entra'},
    call:[{en:'X2',t:'se unen: Cl–Cl',dx:-14,dy:-8}]},
   {tit:'Producto',rot:'Producto: clorometano (CH₃Cl) y cloruro de hidrógeno (HCl). Un H del metano fue reemplazado por un Cl. (El Cl₂ que sobra no reaccionó.)',
    call:[{en:'R',t:'clorometano',dx:-2,dy:-8},{en:'H',t:'HCl',dx:10,dy:-14}]}
  ]}
},

/* ───────── Alcoholes · Esterificación de Fischer (ao-3) ───────── */
'ao-3':{
 titulo:'Esterificación de Fischer',
 general:{nom:'Modelo general',
  at:[{id:'R',t:'R'},{id:'C',t:'C'},{id:'O1',t:'O'},{id:'O2',t:'O'},{id:'Ha',t:'H'},{id:'Hp',t:'H',},{id:'O3',t:'O'},{id:'Hb',t:'H'},{id:'R2',t:'R′'}],
  f:[
   {tit:'Reactivos',rot:'Un ácido carboxílico (R–COOH) y un alcohol (R′–OH), con un ácido fuerte como catalizador (H⁺).',
    pos:{R:[16,40],C:[34,32],O1:[34,16],O2:[50,40],Ha:[62,44],Hp:[20,6,0],O3:[80,24],Hb:[80,12],R2:[94,32]},
    enl:{'R-C':1,'C-O1':2,'C-O2':1,'O2-Ha':1,'O3-Hb':1,'O3-R2':1},
    call:[{en:'C',t:'ácido carboxílico',dx:-14,dy:16},{en:'O3',t:'alcohol',dx:0,dy:12}]},
   {tit:'El catalizador activa el C=O',rot:'El H⁺ se une al oxígeno del C=O. Así el carbono del grupo carbonilo queda con más carga positiva y es atacado con más facilidad.',
    pos:{Hp:[46,12,1]},enl:{'Hp-O1':1},q:{C:'δ+',O1:'+'},
    call:[{en:'Hp',t:'catalizador H⁺',dx:8,dy:-6}]},
   {tit:'Entra el alcohol',rot:'El oxígeno del alcohol, con sus pares de electrones libres, ataca al carbono. Se forma un enlace C–O nuevo y el C=O pasa a enlace sencillo.',
    pos:{O3:[58,22],Hb:[66,12],R2:[74,32]},enl:{'C-O3':1,'C-O1':1},roles:{O3:'entra'},
    fl:[{a:'O3',b:'C',k:1}],
    call:[{en:'O3',t:'entra el alcohol (R′–O)',dx:2,dy:30}]},
   {tit:'Un H pasa a otro OH',rot:'Un H⁺ se transfiere de un oxígeno a otro: el OH original del ácido se convierte en H₂O⁺, un grupo que sale con mucha facilidad.',
    pos:{Hb:[66,36],Hp:[46,12,0]},enl:{'O3-Hb':0,'O2-Hb':1,'Hp-O1':0},q:{O2:'+'},
    call:[{en:'O2',t:'ahora es H₂O⁺',dx:6,dy:12}]},
   {tit:'Sale el agua',rot:'El agua se va llevando el enlace C–O. El carbono vuelve a formar su doble enlace con el oxígeno y el catalizador H⁺ se regenera.',
    pos:{O2:[82,46],Ha:[92,50],Hb:[72,50]},enl:{'C-O2':0,'C-O1':2},roles:{O2:'sale'},
    call:[{en:'O2',t:'sale el H₂O',dx:0,dy:-22}]},
   {tit:'Producto',rot:'Producto: un éster (R–COO–R′) y agua. El OH del ácido salió; el grupo O–R′ del alcohol entró. Es un equilibrio reversible: se desplaza hacia el éster con exceso de alcohol o quitando el agua.',
    pos:{O3:[56,30],R2:[74,32]},
    call:[{en:'C',t:'éster',dx:-10,dy:-18},{en:'O2',t:'agua',dx:2,dy:-8}]}
  ]},
 ejemplo:{nom:'Ejemplo: ácido acético + etanol',
  at:[{id:'R',t:'CH₃'},{id:'C',t:'C'},{id:'O1',t:'O'},{id:'O2',t:'O'},{id:'Ha',t:'H'},{id:'Hp',t:'H'},{id:'O3',t:'O'},{id:'Hb',t:'H'},{id:'R2',t:'CH₂CH₃'}],
  f:[
   {tit:'Reactivos',rot:'Ácido acético (CH₃–COOH) y etanol (CH₃CH₂–OH), con H₂SO₄ como catalizador.',
    pos:{R:[14,40],C:[34,32],O1:[34,16],O2:[50,40],Ha:[62,44],Hp:[20,6,0],O3:[78,24],Hb:[78,12],R2:[86,34]},
    enl:{'R-C':1,'C-O1':2,'C-O2':1,'O2-Ha':1,'O3-Hb':1,'O3-R2':1},
    call:[{en:'C',t:'ácido acético',dx:-18,dy:-16},{en:'O3',t:'etanol',dx:0,dy:18}]},
   {tit:'El catalizador activa el C=O',rot:'El H⁺ del ácido sulfúrico se une al oxígeno del C=O y deja al carbono más positivo.',
    pos:{Hp:[46,12,1]},enl:{'Hp-O1':1},q:{C:'δ+',O1:'+'},
    call:[{en:'Hp',t:'catalizador H⁺',dx:8,dy:-6}]},
   {tit:'Entra el etanol',rot:'El oxígeno del etanol ataca al carbono del grupo carbonilo y forma un enlace C–O nuevo.',
    pos:{O3:[58,22],Hb:[66,12],R2:[80,34]},enl:{'C-O3':1,'C-O1':1},roles:{O3:'entra'},
    fl:[{a:'O3',b:'C',k:1}],
    call:[{en:'O3',t:'entra el etanol',dx:22,dy:-2}]},
   {tit:'Un H pasa a otro OH',rot:'Un H⁺ pasa del oxígeno del etanol al OH que venía del ácido: este queda como H₂O⁺, un grupo que sale fácilmente.',
    pos:{Hb:[62,36],Hp:[46,12,0]},enl:{'O3-Hb':0,'O2-Hb':1,'Hp-O1':0},q:{O2:'+'},
    call:[{en:'O2',t:'ahora es H₂O⁺',dx:6,dy:12}]},
   {tit:'Sale el agua',rot:'Sale una molécula de agua (el OH que venía del ácido) y el carbono recupera su doble enlace con el oxígeno.',
    pos:{O2:[82,46],Ha:[92,50],Hb:[72,50]},enl:{'C-O2':0,'C-O1':2},roles:{O2:'sale'},
    call:[{en:'O2',t:'sale el H₂O',dx:2,dy:-20}]},
   {tit:'Producto',rot:'Producto: acetato de etilo (CH₃–COO–CH₂CH₃), un éster de olor afrutado, más agua. Es un equilibrio reversible: se desplaza hacia el éster con exceso de etanol o quitando el agua.',
    pos:{O3:[56,30],R2:[80,34]},
    call:[{en:'C',t:'acetato de etilo',dx:8,dy:2},{en:'O2',t:'agua',dx:0,dy:-20}]}
  ]}
}

});
