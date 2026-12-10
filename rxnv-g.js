/* ChromaNom — videos de reacciones (grupo G): ésteres, cloruros de ácido y amidas. Ver formato en rxnvideo-datos.js */
window.RXNVIDEO_DATOS=window.RXNVIDEO_DATOS||{};
Object.assign(window.RXNVIDEO_DATOS,{

/* ───────── Saponificación de un éster (hidrólisis con base) (dv-0) ───────── */
'dv-0':{
 titulo:"Saponificación de un éster (hidrólisis con base)",
 general:{nom:"Modelo general",
  at:[{"id":"R","t":"R"},{"id":"C","t":"C"},{"id":"O1","t":"O"},{"id":"O2","t":"O"},{"id":"R2","t":"R′"},{"id":"Ox","t":"O"},{"id":"Hx","t":"H"}],
  f:[
   {"tit":"Reactivos","rot":"Un éster (R–COO–R′) y un ion hidróxido, OH⁻ (de NaOH en agua). La saponificación rompe el enlace entre el carbono del C=O y el oxígeno del grupo OR′.","pos":{"R":[18,38],"C":[34,30],"O1":[34,14],"O2":[52,38],"R2":[68,38],"Ox":[74,16],"Hx":[88,16]},"enl":{"R-C":1,"C-O1":2,"C-O2":1,"O2-R2":1,"Ox-Hx":1},"q":{"Ox":"−"},"call":[{"en":"C","t":"éster","dx":0,"dy":20},{"en":"Ox","t":"ion hidróxido OH⁻","dx":0,"dy":11}]},
   {"tit":"Entra el OH⁻","rot":"El oxígeno del OH⁻ ataca al carbono del C=O, que es δ+. El enlace π del C=O se rompe y sus electrones pasan al oxígeno de arriba. Entra el grupo OH.","pos":{"Ox":[52,20],"Hx":[66,20]},"enl":{"C-Ox":1,"C-O1":1},"q":{"O1":"−"},"roles":{"Ox":"entra","Hx":"entra"},"fl":[{"a":"Ox","b":"C","k":1},{"a":"C","b":"O1","k":-1}],"call":[{"en":"Ox","t":"entra el OH⁻","dx":10,"dy":-8}]},
   {"tit":"Intermedio tetraédrico","rot":"El carbono ahora tiene cuatro grupos: R, O⁻, OH y OR′. Es el intermedio tetraédrico. Dura muy poco: el O⁻ va a devolver sus electrones para rehacer el C=O.","q":{"O1":"−"},"call":[{"en":"C","t":"intermedio\ntetraédrico (4 grupos)","dx":0,"dy":20}]},
   {"tit":"Sale el R′O⁻","rot":"El O⁻ rehace el C=O y expulsa al alcóxido R′O⁻, que sale con el par de electrones del enlace C–O. Salió el grupo OR′; ya hay un ácido carboxílico.","pos":{"O2":[74,40],"R2":[88,40]},"enl":{"C-O2":0,"C-O1":2},"q":{"O2":"−"},"roles":{"O2":"sale","R2":"sale"},"fl":[{"a":"O1","b":"C","k":1},{"a":"C","b":"O2","k":-1}],"call":[{"en":"O2","t":"sale el R′O⁻","dx":0,"dy":-11}]},
   {"tit":"Transferencia de H⁺","rot":"El alcóxido es una base fuerte: le quita el H al ácido recién formado. Quedan el carboxilato (RCOO⁻) y el alcohol R′OH. Este paso es el que hace la reacción irreversible.","pos":{"Hx":[62,31]},"enl":{"Ox-Hx":0,"O2-Hx":1},"q":{"Ox":"−"},"fl":[{"a":"O2","b":"Hx","k":1},{"a":"Hx","b":"Ox","k":1}],"call":[{"en":"Hx","t":"pasa el H⁺","dx":-6,"dy":16}]},
   {"tit":"Producto","rot":"Productos: carboxilato (RCOO⁻ con Na⁺ si la base fue NaOH; es el jabón si el ácido es graso) y alcohol R′OH. Entró OH y salió OR′. Irreversible: el RCOO⁻ ya no reacciona con el alcohol.","q":{"Ox":"−"},"call":[{"en":"C","t":"carboxilato","dx":0,"dy":20},{"en":"O2","t":"alcohol R′OH","dx":4,"dy":-11}]}
  ]},
 ejemplo:{nom:"Ejemplo: acetato de etilo + NaOH",
  at:[{"id":"R","t":"CH₃"},{"id":"C","t":"C"},{"id":"O1","t":"O"},{"id":"O2","t":"O"},{"id":"R2","t":"CH₂CH₃"},{"id":"Ox","t":"O"},{"id":"Hx","t":"H"}],
  f:[
   {"tit":"Reactivos","rot":"Acetato de etilo (CH₃–COO–CH₂CH₃) e hidróxido de sodio (NaOH) en agua. Lo que reacciona es el ion OH⁻; el Na⁺ solo acompaña.","pos":{"R":[18,38],"C":[34,30],"O1":[34,14],"O2":[52,38],"R2":[68,38],"Ox":[74,16],"Hx":[88,16]},"enl":{"R-C":1,"C-O1":2,"C-O2":1,"O2-R2":1,"Ox-Hx":1},"q":{"Ox":"−"},"call":[{"en":"C","t":"acetato de etilo","dx":0,"dy":20},{"en":"Ox","t":"ion hidróxido OH⁻","dx":0,"dy":11}]},
   {"tit":"Entra el OH⁻","rot":"El oxígeno del OH⁻ ataca al carbono del C=O, que es δ+. El enlace π del C=O se rompe y sus electrones pasan al oxígeno de arriba. Entra el grupo OH.","pos":{"Ox":[52,20],"Hx":[66,20]},"enl":{"C-Ox":1,"C-O1":1},"q":{"O1":"−"},"roles":{"Ox":"entra","Hx":"entra"},"fl":[{"a":"Ox","b":"C","k":1},{"a":"C","b":"O1","k":-1}],"call":[{"en":"Ox","t":"entra el OH⁻","dx":10,"dy":-8}]},
   {"tit":"Intermedio tetraédrico","rot":"El carbono ahora tiene cuatro grupos: R, O⁻, OH y OR′. Es el intermedio tetraédrico. Dura muy poco: el O⁻ va a devolver sus electrones para rehacer el C=O.","q":{"O1":"−"},"call":[{"en":"C","t":"intermedio\ntetraédrico (4 grupos)","dx":0,"dy":20}]},
   {"tit":"Sale el R′O⁻","rot":"El O⁻ rehace el C=O y expulsa al alcóxido R′O⁻, que sale con el par de electrones del enlace C–O. Salió el grupo OR′; ya hay un ácido carboxílico.","pos":{"O2":[72,40],"R2":[87,40]},"enl":{"C-O2":0,"C-O1":2},"q":{"O2":"−"},"roles":{"O2":"sale","R2":"sale"},"fl":[{"a":"O1","b":"C","k":1},{"a":"C","b":"O2","k":-1}],"call":[{"en":"O2","t":"sale el R′O⁻","dx":0,"dy":-11}]},
   {"tit":"Transferencia de H⁺","rot":"El alcóxido es una base fuerte: le quita el H al ácido recién formado. Quedan el carboxilato (RCOO⁻) y el alcohol R′OH. Este paso es el que hace la reacción irreversible.","pos":{"Hx":[62,31]},"enl":{"Ox-Hx":0,"O2-Hx":1},"q":{"Ox":"−"},"fl":[{"a":"O2","b":"Hx","k":1},{"a":"Hx","b":"Ox","k":1}],"call":[{"en":"Hx","t":"pasa el H⁺","dx":-6,"dy":16}]},
   {"tit":"Producto","rot":"Productos: acetato de sodio (CH₃COO⁻ Na⁺, la sal) y etanol. Se gastó un OH⁻ completo (no es catalizador). Entró OH, salió OCH₂CH₃. No hay vuelta atrás.","q":{"Ox":"−"},"call":[{"en":"C","t":"acetato (carboxilato)","dx":0,"dy":20},{"en":"O2","t":"etanol","dx":4,"dy":-11}]}
  ]}
},

/* ───────── Cloruro de ácido + nucleófilo (adición–eliminación) (dv-1) ───────── */
'dv-1':{
 titulo:"Cloruro de ácido + nucleófilo (adición–eliminación)",
 general:{nom:"Modelo general",
  at:[{"id":"R","t":"R"},{"id":"C","t":"C"},{"id":"O1","t":"O"},{"id":"Cl","t":"Cl"},{"id":"Nu","t":"Nu"},{"id":"H","t":"H"}],
  f:[
   {"tit":"Reactivos","rot":"Un cloruro de ácido (R–COCl) y un nucleófilo con hidrógeno, Nu–H (H₂O, un alcohol, NH₃ o una amina). No necesita catalizador: reacciona solo.","pos":{"R":[20,40],"C":[36,30],"O1":[36,14],"Cl":[52,40],"Nu":[72,22],"H":[86,22]},"enl":{"R-C":1,"C-O1":2,"C-Cl":1,"Nu-H":1},"call":[{"en":"C","t":"cloruro de ácido","dx":-2,"dy":20},{"en":"Nu","t":"Nu–H","dx":2,"dy":11}]},
   {"tit":"Entra el Nu","rot":"El par libre del Nu ataca al carbono del C=O, muy δ+ porque lo rodean O y Cl. El enlace π pasa al oxígeno. El Nu queda con carga + porque aún tiene su H.","pos":{"Nu":[54,22],"H":[68,22]},"enl":{"C-Nu":1,"C-O1":1},"q":{"O1":"−","Nu":"+"},"roles":{"Nu":"entra","H":"entra"},"fl":[{"a":"Nu","b":"C","k":1},{"a":"C","b":"O1","k":-1}],"call":[{"en":"Nu","t":"entra el Nu","dx":12,"dy":-12}]},
   {"tit":"Intermedio tetraédrico","rot":"El carbono tiene cuatro grupos: R, O⁻, Cl y Nu. Este intermedio dura casi nada: el O⁻ va a rehacer el C=O.","q":{"O1":"−","Nu":"+"},"call":[{"en":"C","t":"intermedio\ntetraédrico","dx":0,"dy":21}]},
   {"tit":"Sale el Cl⁻","rot":"El O⁻ rehace el C=O y expulsa al Cl⁻, el mejor grupo saliente de los derivados de ácido; por eso los cloruros son los más reactivos. Sale con el par del enlace C–Cl.","pos":{"Cl":[78,44]},"enl":{"C-Cl":0,"C-O1":2},"q":{"Nu":"+","Cl":"−"},"roles":{"Cl":"sale"},"fl":[{"a":"O1","b":"C","k":1},{"a":"C","b":"Cl","k":-1}],"call":[{"en":"Cl","t":"sale el Cl⁻","dx":0,"dy":-11}]},
   {"tit":"Sale el H⁺ como HCl","rot":"El Nu aún tiene un H y carga +. Ese H se transfiere al Cl⁻ y forma HCl. En total entró el Nu y salió el Cl: es una sustitución nucleofílica de acilo, no una adición.","pos":{"H":[66,36]},"enl":{"Nu-H":0,"Cl-H":1},"roles":{"H":"sale"},"fl":[{"a":"Cl","b":"H","k":1},{"a":"H","b":"Nu","k":1}],"call":[{"en":"H","t":"sale como HCl","dx":-12,"dy":10}]},
   {"tit":"Producto","rot":"Productos: R–CO–Nu (ácido si Nu es OH, éster si es OR′, amida si es NH₂) y HCl. Entró Nu y salió Cl. Con NH₃ hacen falta 2: el segundo neutraliza el HCl y forma NH₄Cl.","call":[{"en":"C","t":"R–CO–Nu","dx":0,"dy":20},{"en":"Cl","t":"HCl","dx":0,"dy":-11}]}
  ]},
 ejemplo:{nom:"Ejemplo: cloruro de acetilo + etanol",
  at:[{"id":"R","t":"CH₃"},{"id":"C","t":"C"},{"id":"O1","t":"O"},{"id":"Cl","t":"Cl"},{"id":"Nu","t":"O"},{"id":"H","t":"H"},{"id":"Et","t":"CH₂CH₃"}],
  f:[
   {"tit":"Reactivos","rot":"Cloruro de acetilo (CH₃–COCl) y etanol (CH₃CH₂–OH). No necesita catalizador: el cloruro de ácido es tan reactivo que reacciona solo.","pos":{"R":[20,40],"C":[36,30],"O1":[36,14],"Cl":[52,40],"Nu":[70,24],"H":[70,12],"Et":[86,24]},"enl":{"R-C":1,"C-O1":2,"C-Cl":1,"Nu-H":1,"Nu-Et":1},"call":[{"en":"C","t":"cloruro de acetilo","dx":-2,"dy":20},{"en":"Nu","t":"etanol","dx":2,"dy":11}]},
   {"tit":"Entra el Nu","rot":"Un par libre del oxígeno del etanol ataca al carbono del C=O, muy δ+ porque lo rodean O y Cl. El enlace π pasa al oxígeno de arriba. El O del etanol queda con carga +.","pos":{"Nu":[54,24],"H":[54,12],"Et":[71,24]},"enl":{"C-Nu":1,"C-O1":1},"q":{"O1":"−","Nu":"+"},"roles":{"Nu":"entra","Et":"entra","H":"entra"},"fl":[{"a":"Nu","b":"C","k":1},{"a":"C","b":"O1","k":-1}],"call":[{"en":"Nu","t":"entra el etanol","dx":20,"dy":12}]},
   {"tit":"Intermedio tetraédrico","rot":"El carbono tiene cuatro grupos: CH₃, O⁻, Cl y el O del etanol. Este intermedio dura casi nada: el O⁻ va a rehacer el C=O.","q":{"O1":"−","Nu":"+"},"call":[{"en":"C","t":"intermedio\ntetraédrico","dx":0,"dy":21}]},
   {"tit":"Sale el Cl⁻","rot":"El O⁻ rehace el C=O y expulsa al Cl⁻, el mejor grupo saliente de los derivados de ácido; por eso los cloruros son los más reactivos. Sale con el par del enlace C–Cl.","pos":{"Cl":[78,44]},"enl":{"C-Cl":0,"C-O1":2},"q":{"Nu":"+","Cl":"−"},"roles":{"Cl":"sale"},"fl":[{"a":"O1","b":"C","k":1},{"a":"C","b":"Cl","k":-1}],"call":[{"en":"Cl","t":"sale el Cl⁻","dx":0,"dy":-11}]},
   {"tit":"Sale el H⁺ como HCl","rot":"El Nu aún tiene un H y carga +. Ese H se transfiere al Cl⁻ y forma HCl. En total entró el Nu y salió el Cl: es una sustitución nucleofílica de acilo, no una adición.","pos":{"H":[68,36]},"enl":{"Nu-H":0,"Cl-H":1},"roles":{"H":"sale"},"fl":[{"a":"Cl","b":"H","k":1},{"a":"H","b":"Nu","k":1}],"call":[{"en":"H","t":"sale como HCl","dx":-12,"dy":10}]},
   {"tit":"Producto","rot":"Productos: acetato de etilo (CH₃–COO–CH₂CH₃) y HCl. Entró OCH₂CH₃ y salió Cl. Con 2 NH₃ en vez de etanol se obtiene acetamida y NH₄Cl: el segundo NH₃ neutraliza el HCl.","call":[{"en":"C","t":"acetato de etilo (éster)","dx":0,"dy":20},{"en":"Cl","t":"HCl","dx":0,"dy":-11}]}
  ]}
},

/* ───────── Hidrólisis ácida de una amida (dv-2) ───────── */
'dv-2':{
 titulo:"Hidrólisis ácida de una amida",
 general:{nom:"Modelo general",
  at:[{"id":"R","t":"R"},{"id":"C","t":"C"},{"id":"O1","t":"O"},{"id":"N","t":"NH₂"},{"id":"Hp","t":"H"},{"id":"Ow","t":"O"},{"id":"Hw1","t":"H"},{"id":"Hw2","t":"H"}],
  f:[
   {"tit":"Reactivos","rot":"Una amida (R–CONH₂), agua y un ácido fuerte (H⁺) con calor (Δ). El N comparte su par con el C=O: por eso la amida es el derivado menos reactivo y hay que forzarla.","pos":{"R":[18,40],"C":[34,32],"O1":[34,16],"N":[52,44],"Hp":[10,18],"Ow":[78,26],"Hw1":[88,38],"Hw2":[90,16]},"enl":{"R-C":1,"C-O1":2,"C-N":1,"Ow-Hw1":1,"Ow-Hw2":1},"q":{"Hp":"+"},"call":[{"en":"C","t":"amida","dx":-2,"dy":20},{"en":"Hp","t":"H⁺ y Δ","dx":0,"dy":10},{"en":"Ow","t":"agua","dx":-4,"dy":10}]},
   {"tit":"El H⁺ activa el C=O","rot":"El H⁺ se une al oxígeno del C=O. El carbono queda más positivo y ya puede ser atacado por un nucleófilo débil como el agua.","pos":{"Hp":[18,16]},"enl":{"Hp-O1":1},"q":{"C":"δ+","O1":"+"},"roles":{"Hp":"entra"},"fl":[{"a":"O1","b":"Hp","k":1}],"call":[{"en":"Hp","t":"ácido H⁺","dx":0,"dy":10}]},
   {"tit":"Entra el agua","rot":"El oxígeno del agua ataca al carbono. El enlace π pasa al oxígeno de arriba, que ya tiene su H. El carbono queda con cuatro grupos: intermedio tetraédrico.","pos":{"Ow":[56,22],"Hw1":[70,32],"Hw2":[70,12]},"enl":{"C-Ow":1,"C-O1":1},"q":{"Ow":"+"},"roles":{"Ow":"entra","Hw1":"entra","Hw2":"entra"},"fl":[{"a":"Ow","b":"C","k":1},{"a":"C","b":"O1","k":-1}],"call":[{"en":"Ow","t":"entra el agua","dx":30,"dy":0}]},
   {"tit":"El H pasa al N","rot":"Un H del agua se transfiere al nitrógeno: pasa de NH₂ a NH₃⁺. Ahora el N sí puede salir como NH₃ neutro; sin este paso saldría NH₂⁻, que es una base muy fuerte y no se va.","pos":{"Hw1":[68,44]},"enl":{"Ow-Hw1":0,"N-Hw1":1},"q":{"N":"+"},"fl":[{"a":"N","b":"Hw1","k":1},{"a":"Hw1","b":"Ow","k":-1}],"call":[{"en":"N","t":"ahora es NH₃⁺","dx":-4,"dy":11}]},
   {"tit":"Sale el NH₃","rot":"El OH de arriba rehace el C=O y expulsa al NH₃, que sale con el par del enlace C–N. Salió el grupo del nitrógeno; el ácido carboxílico queda protonado.","pos":{"N":[78,42],"Hw1":[92,42]},"enl":{"C-N":0,"C-O1":2},"q":{"O1":"+"},"roles":{"N":"sale","Hw1":"sale"},"fl":[{"a":"O1","b":"C","k":1},{"a":"C","b":"N","k":-1}],"call":[{"en":"N","t":"sale el NH₃","dx":-8,"dy":11}]},
   {"tit":"Se libera el H⁺","rot":"El NH₃ toma el H⁺ del oxígeno y queda como ion amonio, NH₄⁺. El ácido queda neutro. En medio ácido el NH₃ no vuelve a atacar al ácido: la reacción no se devuelve.","pos":{"Hp":[78,30]},"enl":{"Hp-O1":0,"Hp-N":1},"q":{"N":"+"},"fl":[{"a":"N","b":"Hp","k":1},{"a":"Hp","b":"O1","k":-1}],"call":[{"en":"N","t":"el H⁺ pasa al NH₃","dx":-28,"dy":10}]},
   {"tit":"Producto","rot":"Productos: ácido carboxílico (R–COOH) e ion amonio (NH₄⁺). Entró OH (del agua) y salió NH₂ (como NH₄⁺). Con LiAlH₄ la amida da una amina, R–CH₂NH₂, no un ácido.","q":{"N":"+"},"call":[{"en":"C","t":"ácido carboxílico","dx":0,"dy":20},{"en":"N","t":"ion amonio NH₄⁺","dx":-4,"dy":10}]}
  ]},
 ejemplo:{nom:"Ejemplo: acetamida + H₂O/H⁺",
  at:[{"id":"R","t":"CH₃"},{"id":"C","t":"C"},{"id":"O1","t":"O"},{"id":"N","t":"NH₂"},{"id":"Hp","t":"H"},{"id":"Ow","t":"O"},{"id":"Hw1","t":"H"},{"id":"Hw2","t":"H"}],
  f:[
   {"tit":"Reactivos","rot":"Acetamida (CH₃–CONH₂), agua y un ácido fuerte (H⁺) con calor (Δ). El N comparte su par con el C=O: por eso la amida es el derivado menos reactivo y hay que forzarla.","pos":{"R":[18,40],"C":[34,32],"O1":[34,16],"N":[52,44],"Hp":[10,18],"Ow":[78,26],"Hw1":[88,38],"Hw2":[90,16]},"enl":{"R-C":1,"C-O1":2,"C-N":1,"Ow-Hw1":1,"Ow-Hw2":1},"q":{"Hp":"+"},"call":[{"en":"C","t":"acetamida","dx":-2,"dy":20},{"en":"Hp","t":"H⁺ y Δ","dx":0,"dy":10},{"en":"Ow","t":"agua","dx":-4,"dy":10}]},
   {"tit":"El H⁺ activa el C=O","rot":"El H⁺ se une al oxígeno del C=O. El carbono queda más positivo y ya puede ser atacado por un nucleófilo débil como el agua.","pos":{"Hp":[18,16]},"enl":{"Hp-O1":1},"q":{"C":"δ+","O1":"+"},"roles":{"Hp":"entra"},"fl":[{"a":"O1","b":"Hp","k":1}],"call":[{"en":"Hp","t":"ácido H⁺","dx":0,"dy":10}]},
   {"tit":"Entra el agua","rot":"El oxígeno del agua ataca al carbono. El enlace π pasa al oxígeno de arriba, que ya tiene su H. El carbono queda con cuatro grupos: intermedio tetraédrico.","pos":{"Ow":[56,22],"Hw1":[70,32],"Hw2":[70,12]},"enl":{"C-Ow":1,"C-O1":1},"q":{"Ow":"+"},"roles":{"Ow":"entra","Hw1":"entra","Hw2":"entra"},"fl":[{"a":"Ow","b":"C","k":1},{"a":"C","b":"O1","k":-1}],"call":[{"en":"Ow","t":"entra el agua","dx":30,"dy":0}]},
   {"tit":"El H pasa al N","rot":"Un H del agua se transfiere al nitrógeno: pasa de NH₂ a NH₃⁺. Ahora el N sí puede salir como NH₃ neutro; sin este paso saldría NH₂⁻, que es una base muy fuerte y no se va.","pos":{"Hw1":[68,44]},"enl":{"Ow-Hw1":0,"N-Hw1":1},"q":{"N":"+"},"fl":[{"a":"N","b":"Hw1","k":1},{"a":"Hw1","b":"Ow","k":-1}],"call":[{"en":"N","t":"ahora es NH₃⁺","dx":-4,"dy":11}]},
   {"tit":"Sale el NH₃","rot":"El OH de arriba rehace el C=O y expulsa al NH₃, que sale con el par del enlace C–N. Salió el grupo del nitrógeno; el ácido carboxílico queda protonado.","pos":{"N":[78,42],"Hw1":[92,42]},"enl":{"C-N":0,"C-O1":2},"q":{"O1":"+"},"roles":{"N":"sale","Hw1":"sale"},"fl":[{"a":"O1","b":"C","k":1},{"a":"C","b":"N","k":-1}],"call":[{"en":"N","t":"sale el NH₃","dx":-8,"dy":11}]},
   {"tit":"Se libera el H⁺","rot":"El NH₃ toma el H⁺ del oxígeno y queda como ion amonio, NH₄⁺. El ácido queda neutro. En medio ácido el NH₃ no vuelve a atacar al ácido: la reacción no se devuelve.","pos":{"Hp":[78,30]},"enl":{"Hp-O1":0,"Hp-N":1},"q":{"N":"+"},"fl":[{"a":"N","b":"Hp","k":1},{"a":"Hp","b":"O1","k":-1}],"call":[{"en":"N","t":"el H⁺ pasa al NH₃","dx":-28,"dy":10}]},
   {"tit":"Producto","rot":"Productos: ácido acético (CH₃–COOH) e ion amonio (NH₄⁺). Entró OH (del agua) y salió NH₂ (como NH₄⁺). Con LiAlH₄ la acetamida daría etilamina, no un ácido.","q":{"N":"+"},"call":[{"en":"C","t":"ácido acético","dx":0,"dy":20},{"en":"N","t":"ion amonio NH₄⁺","dx":-4,"dy":10}]}
  ]}
}

});
