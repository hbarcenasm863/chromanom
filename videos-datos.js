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
  ['La pista y el reto','Metano, eteno y etino juntos: 4 átomos unidos, sp³; 3 átomos, sp²; 2 átomos, sp. Luego aparece el CO₂. Los orbitales no se ven: son un modelo.','La pista: cuenta los átomos unidos al carbono. Cuatro, tres o dos. ¿Qué hibridación tendrá el carbono del dióxido de carbono?']]}
};
