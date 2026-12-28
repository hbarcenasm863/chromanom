/* Datos de los videos de ChromaNom (ver videos.js). En chk la primera opción es la correcta. */
window.VIDEOS_DATOS={
'indice-deficiencia-hidrogeno':{tit:'¿Qué moléculas pueden ser C₆H₈?',src:'video/indice-deficiencia-hidrogeno.mp4',sub:'video/indice-deficiencia-hidrogeno.vtt',img:'video/indice-deficiencia-hidrogeno.webp',seg:119.6,
 saltos:[['Las correcciones',27.2],['La fórmula',40.8],['Ejercicio C₆H₈',63.4],['Qué puede ser',81.4],['Ahora tú',105.1]],
 antes:{q:'solo conoces la fórmula C₆H₈. ¿Qué puedes saber de la molécula antes de dibujarla?',o:['Exactamente qué molécula es.','Cuántos anillos y enlaces dobles o triples puede sumar.','Nada, hasta verla en un laboratorio.','No lo sé todavía.']},
 chk:[
  {q:'¿Cuánto vale el IDH de C₄H₅N?',o:[
   ['3','Correcto: el alcano C₄H₁₀ más 1 H por el nitrógeno da 11 H; 11 − 5 = 6; 6 ÷ 2 = 3. Una posibilidad es el pirrol: 2 dobles y 1 anillo.'],
   ['2,5','No: faltó sumar un H por el nitrógeno. Si no da entero, revisa la corrección.'],
   ['2','No: por el nitrógeno se suma un H, no se resta.'],
   ['6','No: faltó dividir entre 2, porque cada par de H cuenta uno.']]},
  {q:'Una fórmula tiene IDH = 1. ¿Qué conclusión cubre todas las posibilidades?',o:[
   ['Tiene un doble enlace o un anillo.','Correcto: a cada uno le corresponde un par de H menos.'],
   ['Tiene siempre un doble enlace.','No: falta el anillo. El ciclohexano también tiene IDH 1.'],
   ['Tiene un triple enlace.','No: el triple cuenta 2, porque faltan 4 H.'],
   ['Tiene un doble enlace y un anillo.','No: eso suma 2.']]},
  {q:'Un compuesto tiene IDH = 4. ¿Qué se puede concluir?',o:[
   ['Podría tener un anillo bencénico.','Correcto: el benceno suma 4 (3 dobles y 1 anillo), pero otras estructuras también. Hay que comprobarlo.'],
   ['Tiene que tener un anillo bencénico.','No: dos triples también suman 4, sin ningún anillo.'],
   ['Tiene cuatro dobles enlaces.','No necesariamente: también cuentan los anillos y los triples.'],
   ['Tiene cuatro enlaces triples.','No: cada triple cuenta 2, así que cuatro sumarían 8.']]}],
 trans:[
  ['La pregunta','La fórmula C₆H₈ y, debajo, tres siluetas grises de moléculas distintas.','Solo conoces la fórmula: C₆H₈. ¿Qué moléculas pueden ser? Los hidrógenos dan la pista.'],
  ['El alcano de comparación','Hexano, C₆H₁₄, con sus 14 hidrógenos numerados. A su lado, un alcano con ramas, también C₆H₁₄. Fórmula general de los alcanos: CₙH₂ₙ₊₂.','Compara con un alcano. Con seis carbonos, el máximo es catorce hidrógenos. Con ramas, el máximo es el mismo.'],
  ['Lo que falta','Hexano arriba, con 14 H. Debajo, una molécula con un doble enlace: 12 H, faltan 2; una con un anillo: 12 H, faltan 2; una con un triple enlace: 10 H, faltan 4. Es una comparación, no una reacción.','Con un doble enlace hay dos hidrógenos menos que en el alcano. Con un anillo, también dos menos. Con un triple, cuatro menos.'],
  ['Las correcciones','Se comparan con el metano, CH₄, de 4 H: CH₃−NH₂ tiene 5 H, CH₃−Cl tiene 3 H y CH₃−OH tiene 4 H.','¿Y si hay otros átomos? Corrige el alcano antes de restar. Por cada nitrógeno o fósforo, suma un hidrógeno. Por cada halógeno, resta uno. El oxígeno y el azufre no cambian nada.'],
  ['La fórmula completa','IDH = (2C + 2 + N − X − H) ÷ 2. 2C + 2: hidrógenos del alcano. + N − X: la corrección. − H: los hidrógenos que tiene. ÷ 2: se cuentan de a pares. N incluye nitrógeno y fósforo; X son F, Cl, Br e I; O y S no se cuentan.','Todo cabe en una fórmula. Dos por los carbonos, más dos: los hidrógenos del alcano. Más los nitrógenos, menos los halógenos: esa es la corrección. Menos los hidrógenos que tiene la molécula. Se divide entre dos, porque se cuentan pares. Ese es el índice de deficiencia de hidrógeno, o IDH.'],
  ['Primer ejercicio','1. Alcano: 14 H. 2. Corrige: no cambia. 3. Resta: 14 − 8 = 6 H. 4. Divide: 6 ÷ 2 = 3. Los 6 H que faltan se agrupan en 3 pares. IDH = (2 × 6 + 2 + 0 − 0 − 8) ÷ 2 = 3.','Primer ejercicio: C₆H₈. Uno: el alcano, catorce hidrógenos. Dos: corrige; aquí solo hay carbono e hidrógeno, no cambia. Tres: resta ocho; faltan seis. Cuatro: divide entre dos. El IDH es tres.'],
  ['Qué puede ser','Hexa-1,3,5-trieno, con 3 dobles; ciclohexa-1,3-dieno, con 2 dobles y 1 anillo; hex-1-en-3-ino, con 1 triple y 1 doble. También puede tener 2 anillos y 1 doble, entre otras. Todas son C₆H₈.','¿Qué suma tres? Tres dobles enlaces. O dos dobles y un anillo. O un triple y un doble, porque el triple cuenta dos. Hay más opciones. Todas son isómeros: misma fórmula, distinta estructura. El índice no dice cuál es.'],
  ['Ahora tú','C₄H₅N. 1. Alcano: C₄H₁₀, 10 H. 2. Corrige: 10 + 1 = 11 H. 3. Resta y 4. Divide quedan por resolver.','Ahora tú: C₄H₅N. El alcano de cuatro carbonos tiene diez hidrógenos. Con el nitrógeno, once. Resta y divide. ¿Cuánto da?']]},
'hibridacion-carbono':{tit:'¿Cómo forma cuatro enlaces el carbono?',src:'video/hibridacion-carbono.mp4',sub:'video/hibridacion-carbono.vtt',img:'video/hibridacion-carbono.webp',seg:80.7,
 saltos:[['sp³ · metano',18.3],['sp² · eteno',34.2],['sp · etino',52.2]],
 antes:{q:'un carbono aislado tiene solo dos electrones desapareados. ¿Cómo logra formar cuatro enlaces?',o:['Recibe dos electrones de otro átomo.','Un electrón del 2s pasa al 2p vacío.','Usa también los electrones del 1s.','No lo sé todavía.']},
 chk:[
  {q:'En el CO₂ (O=C=O), ¿qué hibridación, ángulo y enlaces tiene el carbono?',o:[
   ['sp; 180°; 2 σ y 2 π.','Correcto: está unido a 2 átomos, y cada doble enlace tiene un σ y un π.'],
   ['sp; 180°; 4 σ.','No: cada doble enlace es 1 σ + 1 π.'],
   ['sp²; 120°; 2 σ y 2 π.','No: hay dobles enlaces, pero son 2 átomos unidos, no 3.'],
   ['sp³; 109,5°; 4 σ.','No: son 4 enlaces, pero con solo 2 átomos.']]},
  {q:'En el doble enlace del eteno, ¿cómo son los dos enlaces?',o:[
   ['Un σ, de frente, y un π, de lado.','Correcto: el σ une los sp² de frente y el π une los p que sobran, de lado.'],
   ['Dos σ iguales.','No: entre dos átomos solo hay un σ.'],
   ['Dos π iguales.','No: el primer enlace siempre es σ.'],
   ['Dos σ, uno más largo que el otro.','No: los dos unen los mismos átomos, a la misma distancia, y solo uno es σ.']]}],
 trans:[
  ['La pregunta','Diagrama de cajas del carbono: el 2s con dos electrones y el 2p con dos electrones en tres cajas. Al lado, un metano con sus cuatro enlaces.','Un carbono aislado tiene solo dos electrones desapareados. Entonces, ¿cómo forma cuatro enlaces?'],
  ['El modelo','Una flecha pasa del 2s al 2p vacío y quedan cuatro flechas paralelas. Debajo, los orbitales 2s, una esfera azul, y tres 2p verdes con forma de ocho.','El modelo de hibridación lo explica así: un electrón del 2s pasa al 2p vacío. Ya hay cuatro desapareados.'],
  ['sp³','El 2s y los tres 2p se mezclan en cuatro orbitales grises iguales, a 109,5°. Se acercan cuatro hidrógenos y se forma el metano, CH₄.','Si se mezclan el 2s y los tres 2p, salen cuatro orbitales sp³ iguales, lo más separados posible. Así explica el modelo la forma del metano.'],
  ['sp²','Quedan tres orbitales sp² en un plano, a unos 120°, y un 2p perpendicular. Dos carbonos se unen: un enlace σ dorado de frente y un enlace π morado, por encima y por debajo. Es el eteno, CH₂=CH₂.','Si se mezclan el 2s y dos 2p, salen tres sp², en un plano. De frente forman enlaces sigma. Los p que sobran, uno por carbono, forman de lado el enlace pi del eteno.'],
  ['sp','Quedan dos orbitales sp opuestos, a 180°, y dos 2p perpendiculares. Dos carbonos se unen con un σ y dos π. Es el etino, HC≡CH.','Si solo se mezclan el 2s y un 2p, salen dos sp, opuestos. Sobran dos p en cada carbono. Por eso el triple enlace del etino tiene un enlace sigma y dos enlaces pi.'],
  ['La pista y el reto','Metano, eteno y etino juntos: 4 átomos unidos, sp³; 3 átomos, sp²; 2 átomos, sp. Luego aparece el CO₂. Los orbitales no se ven: son un modelo.','La pista: cuenta los átomos unidos al carbono. Cuatro, tres o dos. ¿Qué hibridación tendrá el carbono del dióxido de carbono?']]},
'moleculas-en-espejo':{tit:"¿Cuándo una molécula no es igual a su imagen en el espejo?",src:'video/moleculas-en-espejo.mp4',sub:'video/moleculas-en-espejo.vtt',img:'video/moleculas-en-espejo.webp',seg:78.2,
 saltos:[["El espejo", 6.1], ["Carbono quiral", 15.2], ["Enantiómeros", 24.6], ["Por qué importa", 44.6], ["R o S", 54.5]],
 antes:{q:"sin voltearlo al revés, ¿puedes girar un guante derecho hasta que quede igual al izquierdo?",o:["Sí, con el giro correcto.", "No, de ninguna manera.", "Solo si los dedos son iguales.", "No lo sé todavía."]},
 chk:[
  {q:"¿Cuál de estos alcoholes tiene un carbono quiral?",o:[
   ["Butan-2-ol.", "Correcto: su C2 tiene cuatro grupos distintos: H, OH, metilo y etilo."],
   ["Propan-2-ol.", "No: su C2 tiene dos metilos iguales."],
   ["Butan-1-ol.", "No: ninguno de sus carbonos tiene cuatro grupos distintos."],
   ["2-metilpropan-2-ol.", "No: su C2 tiene tres metilos iguales."]]},
  {q:"¿Qué tienen igual dos enantiómeros?",o:[
   ["El punto de ebullición.", "Correcto: también la densidad y la solubilidad en agua."],
   ["El olor.", "No: los receptores del olfato son quirales y pueden distinguirlos."],
   ["El sentido en que desvían la luz polarizada.", "No: la desvían en sentidos opuestos."],
   ["El efecto en el cuerpo.", "No: las enzimas y los receptores son quirales; el efecto puede cambiar."]]},
  {q:"Tres muestras de butan-2-ol, sin otras sustancias, se miden en iguales condiciones en un polarímetro, el aparato que mide cuánto gira una sustancia la luz polarizada (datos de ejemplo): la muestra 1 desvía la luz +12°, la 2 la desvía −12° y la 3 no la desvía (0°). ¿Qué puede ser la muestra 3?",o:[
   ["Una mezcla de los dos enantiómeros en partes iguales.", "Correcto: las desviaciones se cancelan: es una mezcla racémica."],
   ["El enantiómero R puro.", "No: un enantiómero puro desvía la luz: aquí, +12° o −12°."],
   ["El enantiómero S puro.", "No: también desviaría la luz en un sentido."],
   ["Una mezcla con más de un enantiómero que del otro.", "No: desviaría la luz hacia el lado del que abunda."]]}],
 trans:[
  ["La pregunta", "Una mano izquierda y un guante derecho en 3D; al voltear el guante, la palma queda al revés. En pantalla: ¿Le sirve el guante derecho a tu mano izquierda?", "Intenta ponerte el guante derecho en la mano izquierda. ¿Por qué no encaja?"],
  ["El espejo", "Mano y su imagen en un espejo; se intenta superponerlas. En pantalla: Imagen en el espejo · No se superponen: quiral.", "Cada mano es la imagen en el espejo de la otra. Por más que las gires, no puedes superponerlas. A eso se le llama ser quiral."],
  ["El carbono quiral", "CHBrClF: un carbono con cuatro esferas distintas. En pantalla: Carbono quiral (C*) · 4 grupos diferentes: H, F, Cl, Br.", "Hay moléculas así. Este carbono está unido a cuatro grupos diferentes. Es un carbono quiral, y se marca con un asterisco."],
  ["Enantiómeros", "La molécula y su imagen; una gira y se intenta encajar: coinciden dos grupos y los otros dos quedan cruzados. En pantalla: Enantiómeros · Coinciden 2, no los 4 · Mismo punto de ebullición.", "Esta es su imagen en el espejo. Gírala como quieras: si haces coincidir dos grupos, los otros dos quedan cruzados. Son dos moléculas distintas: enantiómeros."],
  ["Cuando no hay quiralidad", "CH₂BrCl y su imagen: sí se superponen. En pantalla: CH₂BrCl: dos H iguales · Sí se superponen: no es quiral.", "¿Y si dos grupos son iguales? Entonces la imagen, al girarla, sí coincide. Ese carbono no es quiral."],
  ["Por qué importa", "Los dos enantiómeros de la carvona. En pantalla: (R)-carvona: hierbabuena · (S)-carvona: alcaravea.", "Los receptores de tu nariz también son quirales. Un enantiómero de la carvona huele a hierbabuena, y el otro, a alcaravea, una especia."],
  ["R o S", "CHBrClF con números 1 a 4, el H hacia atrás y una flecha curva. En pantalla: Profundización · 1 Br · 2 Cl · 3 F · 4 H · Como el reloj: R · Al contrario: S.", "Para nombrarlos, ordena los grupos de mayor a menor número atómico. Pon el cuarto hacia atrás y recorre uno, dos, tres. Como el reloj, es R; al contrario, S."],
  ["Ahora tú", "Dos fórmulas con todos sus enlaces. En pantalla: Propan-2-ol · Butan-2-ol · ¿Cuál tiene un carbono quiral?", "Ahora tú: ¿cuál de estos dos alcoholes tiene un carbono quiral? Revisa los cuatro grupos del carbono dos."]]},
'armar-un-nombre-mdec':{tit:"¿Cómo se arma el nombre de una molécula?",src:'video/armar-un-nombre-mdec.mp4',sub:'video/armar-un-nombre-mdec.vtt',img:'video/armar-un-nombre-mdec.webp',seg:81.3,
 saltos:[["Las cuatro partes", 7.9], ["Grupo funcional", 20.1], ["Cadena principal", 30.6], ["Numeración", 41.2], ["Nombre completo", 61.3]],
 antes:{q:"¿por qué parte empiezas a leer la molécula?",o:["Por el carbono de la izquierda.", "Por el grupo funcional.", "Por la rama.", "No lo sé todavía."]},
 chk:[
  {q:"¿Cómo se llama la molécula del final del video?",o:[
   ["Pent-3-en-2-ol.", "Correcto: el OH queda en el C2 y el doble enlace empieza en el C3."],
   ["Pent-2-en-4-ol.", "No: se numeró desde el lado lejano: el OH debe llevar el menor número."],
   ["But-3-en-2-ol.", "No: la cadena tiene cinco carbonos: es pent."],
   ["Pentan-2-ol.", "No: falta el doble enlace: es -en-, no -an-."]]},
  {q:"Una estudiante llamó but-2-en-4-ol a CH₃−CH=CH−CH₂−OH. ¿Cómo se evalúa ese nombre?",o:[
   ["Incorrecto: numeró desde el extremo lejano al OH.", "Correcto: es but-2-en-1-ol."],
   ["Incorrecto: el doble enlace debe ir en el carbono 3.", "No: desde el lado del OH, empieza en el carbono 2."],
   ["Correcto: se numera de izquierda a derecha.", "No: la molécula puede dibujarse al revés y el nombre no cambia."],
   ["Correcto: el doble enlace tiene prioridad sobre el OH.", "No: primero va el grupo funcional principal."]]},
  {q:"En 3-metilbut-2-en-1-ol, ¿qué indica «2-en»?",o:[
   ["Que un doble enlace empieza en el carbono 2.", "Correcto: es la insaturación, en dorado."],
   ["Que hay dos dobles enlaces.", "No: eso se escribiría «dien»."],
   ["Que hay dos carbonos en la rama.", "No: la rama es metil, de un carbono."],
   ["Que el alcohol está en el carbono 2.", "No: el alcohol está en el carbono 1: «1-ol»."]]}],
 trans:[
  ["La pregunta", "La estructura 3D/2D de 3-metilbut-2-en-1-ol, sin colores. En pantalla: ¿Cómo se llama?", "Esta molécula da parte del aroma de algunas frutas. ¿Cómo se llama? Vamos a leerla por colores."],
  ["Las cuatro partes", "Cuatro fichas vacías de color. En pantalla: ① Sustituyentes · ② Cadena principal · ③ Insaturaciones · ④ Grupo funcional.", "El nombre tiene cuatro partes: sustituyentes, cadena principal, insaturaciones, que son enlaces dobles o triples, y grupo funcional. Cada una lleva su color."],
  ["El grupo funcional", "El OH se pinta de rosa. En pantalla: ④ −OH: alcohol → ol.", "Los números dan el orden del nombre, pero empiezas por el grupo funcional, en rosa. Hay un OH: es un alcohol. El nombre termina en -ol."],
  ["La cadena principal", "Cadena de 4 C en verde. En pantalla: ② Cadena más larga con el OH: 4 C → but.", "Busca la cadena principal, en verde: la más larga que contiene el grupo funcional. Tiene cuatro carbonos, y aquí incluye el doble enlace: but."],
  ["La numeración", "Numeración desde los dos lados; gana la que da 1 al OH. En pantalla: Desde el extremo más cercano al OH: C1 · C2 · C3 · C4.", "Ahora numera. Empieza por el extremo más cercano al grupo funcional, no siempre por la izquierda. El OH queda en el carbono 1."],
  ["Insaturación y sustituyente", "El doble enlace en dorado; el metilo en turquesa. En pantalla: ③ Doble enlace en C2 → 2-en · ① Metilo en C3 → 3-metil · Cualquiera de los dos CH₃ puede ser la rama.", "El doble enlace, en dorado, empieza en el carbono 2: 2-en. Y en el carbono 3 hay un sustituyente, en turquesa: 3-metil."],
  ["El nombre completo", "Las fichas se ordenan y forman el nombre. En pantalla: 3-metil · but · -2-en · -1-ol.", "Une las fichas en orden: sustituyente, cadena, insaturación y grupo funcional. 3-metilbut-2-en-1-ol."],
  ["Ahora tú", "Estructura de pent-3-en-2-ol, sin color. En pantalla: ¿Cómo se llama?", "Ahora tú: busca el grupo funcional, la cadena y el doble enlace. ¿Cómo se llama esta molécula?"]]},
'electrones-del-benceno':{tit:"¿Tiene el benceno tres dobles enlaces?",src:'video/electrones-del-benceno.mp4',sub:'video/electrones-del-benceno.vtt',img:'video/electrones-del-benceno.webp',seg:126.2,
 saltos:[["Historia del anillo", 11.1], ["Seis enlaces iguales", 32.0], ["Orbitales p", 51.6], ["Deslocalización", 61.7], ["Resonancia", 71.5], ["Estabilidad", 89.5], ["Reacciones", 103.1]],
 antes:{q:"¿cómo son los seis enlaces C−C del benceno?",o:["Tres cortos y tres largos.", "Todos iguales.", "Cambian todo el tiempo.", "No lo sé todavía."]},
 chk:[
  {q:"¿Cuántos electrones π deslocalizados tiene el naftaleno, C₁₀H₈?",o:[
   ["10.", "Correcto: cada uno de los diez carbonos sp² aporta uno."],
   ["6.", "No: esos son los del benceno; el naftaleno tiene diez carbonos."],
   ["5.", "No: son cinco pares, es decir, diez electrones."],
   ["20.", "No: cada carbono aporta un electrón π, no dos."]]},
  {q:"Un enlace C−C sencillo mide 154 pm y uno doble, 134 pm. ¿Qué dato muestra que el benceno no tiene tres dobles enlaces fijos?",o:[
   ["Que sus seis enlaces C−C miden 139 pm.", "Correcto: con dobles fijos habría tres de 134 pm y tres más largos."],
   ["Que su fórmula es C₆H₆.", "No: la fórmula no dice cómo son los enlaces: hay otros isómeros."],
   ["Que sus ángulos C−C−C son de 120°.", "No: con dobles enlaces fijos también serían cercanos a 120°."],
   ["Que cada carbono se une a un hidrógeno.", "No: con dobles enlaces fijos también ocurriría."]]},
  {q:"¿Qué significa que el benceno tenga dos estructuras de resonancia?",o:[
   ["Que su estructura real es intermedia y no cambia.", "Correcto: los dibujos solo la representan."],
   ["Que salta rápido de una a otra.", "No: no salta: sus enlaces son siempre iguales."],
   ["Que la mitad de sus moléculas es de cada tipo.", "No: todas sus moléculas son iguales."],
   ["Que son dos isómeros.", "No: los isómeros difieren en cómo están unidos o dispuestos sus átomos; aquí solo cambia el dibujo de los electrones."]]}],
 trans:[
  ["Historia de una estructura", "Una botella con un líquido; los átomos sueltos; el anillo de Kekulé; tres estructuras rivales, y el hexágono con tres dobles enlaces. En pantalla: 1825 · Michael Faraday · Un líquido nuevo, obtenido de residuos del gas de alumbrado · C₆H₆ · ¿Cómo se unían? · 1865 · August Kekulé · Un anillo · Otras estructuras que se plantearon: Adolf Claus, James Dewar, Albert Ladenburg (prisma) · En cada vértice hay un C con su H · Estructura de Kekulé · Benceno, C₆H₆ · ¿Tres dobles enlaces fijos?", "En 1825, Michael Faraday descubrió el benceno. Después se supo su fórmula: seis carbonos y seis hidrógenos. ¿Cómo se unían? En 1865, August Kekulé propuso un anillo de seis carbonos. Otros químicos plantearon estructuras distintas, hasta un prisma. Se impuso el anillo de Kekulé. Así se dibuja muchas veces el benceno: tres enlaces dobles y tres sencillos. ¿Pero es así de verdad?"],
  ["Seis enlaces iguales", "Se miden los seis enlaces; compara con sencillo y doble. En pantalla: Sencillo: 154 pm · Doble: 134 pm · Benceno: los seis, 139 pm · Rayos X, 1929 · Kathleen Lonsdale: plano y regular (en un derivado).", "Si fuera así, tendría tres enlaces cortos y tres largos. Pero al medirlos, los seis son iguales: ciento treinta y nueve picómetros. En 1929, Kathleen Lonsdale mostró con rayos X que el anillo, en un derivado del benceno, es plano y regular."],
  ["El orbital p de cada carbono", "Un orbital p por carbono, perpendicular al anillo. En pantalla: Cada C es sp² · Le queda un orbital p con 1 electrón.", "Miremos sus electrones. Cada carbono forma tres enlaces sigma y le queda un orbital p, con un electrón, perpendicular al anillo."],
  ["Electrones deslocalizados", "Los seis p se traslapan; nube arriba y abajo. En pantalla: 6 electrones π compartidos entre 6 carbonos: deslocalizados.", "Cada orbital se traslapa con sus dos vecinos. Los seis electrones pi quedan repartidos en todo el anillo: están deslocalizados."],
  ["La resonancia", "Dos estructuras de Kekulé y el círculo. En pantalla: Estructuras de resonancia · No salta de una a otra · Desde 1925 · El círculo: 6 electrones π compartidos · Una sola molécula, intermedia entre las dos.", "Estos dos dibujos son estructuras de resonancia. El benceno no salta de una a otra: es una sola molécula, intermedia entre las dos. Desde 1925 también se dibuja con un círculo, que representa los seis electrones compartidos."],
  ["Más estable de lo esperado", "Diagrama de energía 360 y 208. En pantalla: Esperado: 3 × 120 = 360 kJ/mol · Medido: 208 kJ/mol · Diferencia ≈ 150 kJ/mol.", "Eso lo hace más estable. Con tres dobles enlaces fijos, un mol liberaría trescientos sesenta kilojulios al sumarle hidrógeno. Libera solo doscientos ocho: tenía menos energía."],
  ["Cómo reacciona", "Br₂ con ciclohexeno (adición) y con benceno (sustitución). En pantalla: Alqueno: adición · Benceno: sustitución, conserva la nube π.", "Por eso no reacciona como un alqueno. En vez de sumar bromo al anillo, con un catalizador cambia un hidrógeno por un bromo y conserva su nube."],
  ["Ahora tú", "Naftaleno. En pantalla: Naftaleno, C₁₀H₈ · ¿Cuántos electrones π?", "Ahora tú: en el naftaleno, cada carbono también tiene un orbital p. ¿Cuántos electrones pi están deslocalizados?"]]},
'tipos-de-isomeros':{tit:"¿Cuáles son los tipos de isómeros?",src:'video/tipos-de-isomeros.mp4',sub:'video/tipos-de-isomeros.vtt',img:'video/tipos-de-isomeros.webp',seg:94.3,
 saltos:[["Qué es un isómero", 13.1], ["De cadena", 24.0], ["De posición", 33.2], ["De función", 41.1], ["Geométrica", 51.4], ["Óptica", 65.5]],
 antes:{q:"si dos sustancias tienen la misma fórmula molecular, ¿son la misma sustancia?",o:["Sí: tienen los mismos átomos.", "No siempre: los átomos pueden unirse de otra manera.", "Sí, pero una está más concentrada.", "No lo sé todavía."]},
 chk:[
  {q:"El butanal y la butanona son C₄H₈O. En el butanal, el C=O está en el extremo de la cadena (aldehído); en la butanona, entre dos carbonos (cetona). ¿Qué tipo de isómeros son?",o:[
   ["De función: cambia el grupo funcional.", "Correcto: uno es un aldehído y la otra, una cetona."],
   ["De posición: el mismo grupo cambia de carbono.", "No: en el extremo, unido a un H, es un aldehído; entre dos carbonos, una cetona. Son grupos distintos."],
   ["De cadena: una es lineal y la otra, ramificada.", "No: las dos cadenas son lineales."],
   ["Geométricos: uno es cis y la otra, trans.", "No: no tienen un doble enlace entre carbonos."]]},
  {q:"El but-2-eno tiene isómeros cis y trans, pero el butano no. ¿Por qué?",o:[
   ["Porque el enlace doble no gira y el sencillo sí.", "Correcto: en el butano los grupos cambian de lado al girar el enlace. En el but-2-eno, además, cada carbono del doble enlace tiene dos grupos distintos: H y CH₃."],
   ["Porque el butano tiene menos carbonos que el but-2-eno.", "No: los dos tienen cuatro carbonos."],
   ["Porque el butano tiene más hidrógenos que el but-2-eno.", "Es cierto que tiene dos más, pero esa no es la causa: su enlace sencillo gira."],
   ["Porque el but-2-eno tiene ramas y el butano no.", "No: los dos son lineales."]]},
  {q:"Un frasco con un líquido puro dice solo «C₃H₈O». Un grupo quiere saber si es propan-1-ol o propan-2-ol. ¿Qué debe hacer?",o:[
   ["Medir su punto de ebullición y compararlo.", "Correcto: cada isómero tiene el suyo. A nivel del mar, el propan-1-ol hierve a 97 °C y el propan-2-ol, a 82 °C."],
   ["Contar los átomos de carbono de su fórmula.", "No: los dos tienen la misma fórmula."],
   ["Calcular la masa molar con la fórmula.", "No: los dos tienen la misma masa molar."],
   ["Medir la masa del líquido y compararla.", "No: la masa depende de cuánto líquido hay, no de cuál es."]]}],
 trans:[
  ["La pregunta", "Un frasco de gel antibacterial y otro con un gas. En pantalla: Etanol, hierve a 78 °C · Un gas, hierve a −24 °C (a nivel del mar) · Los dos: C₂H₆O · La misma fórmula.", "El etanol del gel antibacterial y un gas que hierve a veinticuatro grados bajo cero tienen la misma fórmula: dos carbonos, seis hidrógenos y un oxígeno. ¿Cómo puede ser?"],
  ["Qué es un isómero", "Los mismos nueve átomos se unen de dos maneras: el oxígeno en un extremo o en medio de los dos carbonos. En pantalla: Los mismos átomos: C₂H₆O · Isómeros: misma fórmula molecular, distinta organización · Son sustancias distintas.", "Son isómeros: tienen la misma fórmula molecular, pero sus átomos están organizados de otra manera. Por eso son sustancias distintas."],
  ["De cadena", "Cuatro carbonos en fila; el último pasa a colgar del segundo. Luego, butano, con cuatro carbonos en fila; 2-metilpropano, con tres en fila y uno colgado del segundo. En pantalla: Estructurales: los átomos se unen en otro orden · C unidos en un orden · Los mismos C, en otro orden · 1 De cadena · Los dos: C₄H₁₀.", "En los estructurales, los átomos se unen en otro orden. De cadena: el butano es lineal y el 2-metilpropano es ramificado."],
  ["De posición", "Propan-1-ol, con el OH en el carbono 1; propan-2-ol, con el OH en el carbono 2. En pantalla: 2 De posición · El mismo grupo, en otro carbono.", "De posición: el mismo grupo está en otro carbono, como el OH del propan-1-ol y del propan-2-ol."],
  ["De función", "Etanol, CH₃−CH₂−OH, y metoximetano, CH₃−O−CH₃, junto al gel y al gas del comienzo. En pantalla: 3 De función · Alcohol · Éter · Los dos: C₂H₆O.", "De función: cambia el grupo funcional. El etanol es un alcohol y el metoximetano es un éter: son las dos sustancias del comienzo."],
  ["Geométrica", "Dos moléculas con los grupos A y B unidos en el mismo orden, pero con B en otro lugar. Después, un doble enlace, que no gira, y un butano, que sí gira por su enlace sencillo central. Luego, el but-2-eno cis y trans. En pantalla: Estereoisómeros: cambia la ubicación en el espacio · Se unen en el mismo orden: A−C=C−B, pero B queda en otro lugar · 4 Geométrica · El doble no gira · El sencillo sí gira · cis: CH₃ del mismo lado · trans: CH₃ en lados opuestos.", "En los estereoisómeros cambia solo la ubicación en el espacio. Geométrica: el doble enlace no gira, como sí gira el sencillo. Los grupos quedan del mismo lado, cis, o en lados opuestos, trans."],
  ["Óptica y mapa", "Butan-2-ol frente a un espejo, con cuatro grupos distintos en un carbono: H, OH, CH₃ y C₂H₅. Luego, el mapa de los cinco tipos. En pantalla: 5 Óptica · Su imagen en el espejo · No se superponen · Estructurales: de cadena, de posición, de función · Estereoisómeros: geométrica, óptica.", "Óptica: dos moléculas son imágenes en el espejo y no se pueden superponer, como tus manos. Ya tienes los cinco tipos básicos."],
  ["Ahora tú", "Butanal, con el C=O en el extremo, y butanona, con el C=O en el segundo carbono. En pantalla: Los dos: C₄H₈O · ¿Qué tipo de isómeros son? · ¿la cadena? · ¿la posición? · ¿el grupo?", "Ahora tú: el butanal y la butanona tienen la misma fórmula. ¿Qué tipo de isómeros son? Mira qué cambia: la cadena, la posición o el grupo."]]},
'tipos-de-cadena-carbonada':{tit:"¿Cómo se clasifica una cadena de carbono?",src:'video/tipos-de-cadena-carbonada.mp4',sub:'video/tipos-de-cadena-carbonada.vtt',img:'video/tipos-de-cadena-carbonada.webp',seg:91.6,
 saltos:[["Aromática o alifática", 11.2], ["Abierta o cerrada", 22.1], ["Lineal o ramificada", 31.3], ["El anillo", 44.3], ["Saturada o insaturada", 56.2], ["Las aromáticas", 66.0]],
 antes:{q:"si doblas en zigzag una cadena lineal de carbonos, ¿qué cadena obtienes?",o:["Una ramificada: ya no es recta.", "La misma: los carbonos siguen en un solo camino.", "Una cerrada: sus extremos se acercan.", "No lo sé todavía."]},
 chk:[
  {q:"En el isopreno, cuatro carbonos forman un camino que no se cierra; del segundo sale un −CH₃, y hay dos enlaces C=C. ¿Cómo se clasifica su cadena?",o:[
   ["Alifática, abierta, ramificada e insaturada.", "Correcto: no tiene anillo, tiene una rama y tiene dobles enlaces."],
   ["Alifática, abierta, lineal e insaturada.", "No: el −CH₃ que sale del segundo carbono es una rama."],
   ["Alifática, abierta, ramificada y saturada.", "No: tiene dos enlaces C=C."],
   ["Aromática, mononuclear, ramificada e insaturada.", "No: no tiene un anillo aromático."]]},
  {q:"El ciclohexanol es un anillo de seis carbonos con un −OH unido a uno de ellos. El oxano es un anillo de cinco carbonos y un oxígeno. ¿Por qué solo el anillo del oxano es heterogéneo?",o:[
   ["Porque solo en el oxano el oxígeno forma parte del anillo.", "Correcto: en el ciclohexanol el oxígeno está por fuera."],
   ["Porque solo en el oxano hay un átomo de oxígeno.", "No: el ciclohexanol también tiene uno, en el −OH."],
   ["Porque solo en el oxano el anillo tiene seis átomos.", "No: los dos anillos tienen seis átomos."],
   ["Porque solo en el oxano todos los enlaces son sencillos.", "No: en los dos son sencillos; eso los hace saturados."]]},
  {q:"Con un modelo de bolas y varillas, un estudiante dobla una cadena de cinco carbonos y afirma que ahora es ramificada. ¿Cómo se comprueba?",o:[
   ["Viendo si algún carbono se une a tres o más carbonos.", "Correcto: si ninguno lo hace, sigue siendo lineal."],
   ["Midiendo si la cadena doblada quedó más corta.", "No: la longitud del modelo no dice si hay ramas."],
   ["Contando si el modelo todavía tiene cinco carbonos.", "No: el 2-metilbutano también tiene cinco y es ramificado."],
   ["Mirando si los dos extremos quedaron más cerca.", "No: acercarlos no agrega ramas."]]}],
 trans:[
  ["La pregunta", "Una pipeta de gas, una naranja y unas bolas de naftalina, cada una con su molécula. En pantalla: Propano · Limoneno · Naftaleno · En estos dibujos, cada vértice y cada punta es un C · ¿Cómo se clasifican?", "El gas de la pipeta, el aroma de la naranja y la naftalina tienen cadenas de carbono muy distintas. ¿Cómo se clasifican? Con unas pocas preguntas."],
  ["Aromática o alifática", "A un lado, el benceno; al otro, el propano y el ciclohexeno, un anillo con un solo doble enlace. En pantalla: ¿Hay un anillo aromático, como el benceno? · Sí: aromática · No: alifática · No todo anillo es aromático.", "Primera: ¿tiene un anillo aromático, como el benceno? Si lo tiene, es aromática. Si no, es alifática. Ojo: no todo anillo es aromático."],
  ["Abierta o cerrada", "El hexano con sus dos extremos marcados; al lado, los extremos se unen y forma ciclohexano. En pantalla: ¿Se unen los extremos? · No: abierta (acíclica) · Sí: cerrada (cíclica).", "En las alifáticas: ¿se unen los extremos? Si no se unen, es abierta o acíclica. Si se unen, es cerrada o cíclica."],
  ["Lineal o ramificada", "Pentano, con cinco carbonos en un solo camino, que luego se dobla; 2-metilbutano, con un carbono unido a otros tres. En pantalla: ¿Sale una rama? · No: lineal · Sí: ramificada (este C se une a 3 C) · Doblar no es ramificar.", "En las abiertas: ¿sale una rama? Si los carbonos van en un solo camino, es lineal. Si un carbono se une a otros tres o más, es ramificada. Doblar el dibujo no la ramifica."],
  ["Los átomos del anillo", "Ciclohexano, solo con carbonos; oxano, con un oxígeno dentro del anillo; ciclohexanol, con el OH por fuera y también homogéneo. En pantalla: ¿Qué átomos forman el anillo? · Solo C: homogénea · Con O, N o S dentro: heterogénea · El −OH por fuera no cuenta.", "En las cíclicas, mira el anillo. Solo con carbonos, es homogénea. Con oxígeno, nitrógeno o azufre dentro, es heterogénea. Un OH por fuera no cuenta."],
  ["Saturada o insaturada", "Butano, con enlaces sencillos; but-1-eno, con un doble enlace; but-1-ino, con uno triple. En pantalla: ¿Hay C=C o C≡C? · No: saturada · Sí: insaturada.", "¿Hay enlaces dobles o triples entre carbonos? Si todos son sencillos, es saturada. Si hay alguno doble o triple, es insaturada."],
  ["Las aromáticas", "Benceno, con un anillo; naftaleno, con dos que comparten un lado; bifenilo, con dos unidos por un enlace. En pantalla: ¿Cuántos anillos aromáticos? · Uno: mononuclear · Varios: polinuclear.", "Y en las aromáticas se cuentan los anillos aromáticos: con uno es mononuclear; con varios, polinuclear, como el naftaleno de la naftalina."],
  ["Ahora tú", "Isopreno: CH₂=C−CH=CH₂, con un CH₃ que cuelga del segundo carbono. En pantalla: monómero del caucho natural · ¿Aromática o alifática? · ¿Abierta o cerrada? · ¿Lineal o ramificada? · ¿Saturada o insaturada? · ¿Cómo se clasifica su cadena?", "Ahora tú: este es el isopreno, la unidad que se repite en el caucho natural. Hazle las preguntas en orden. ¿Cómo se clasifica su cadena?"]]}
};
