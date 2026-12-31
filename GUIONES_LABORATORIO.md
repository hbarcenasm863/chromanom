# Guiones del laboratorio virtual

Archivo generado con `herramientas/guiones-laboratorio.js` a partir de `lab3d-practicas.js`, `lab3d-practicas2.js`, `lab3d-particulas.js`. No editarlo a mano: se cambia la práctica y se vuelve a generar.

Las piezas 3D se modelan en Blender (`herramientas/blender/laboratorio_glb.py`) y se exportan a `lab3d.glb`. Hay 15 prácticas.

---

## 1. Prueba de Tollens: ¿aldehído o cetona?

**Tema:** Grupos funcionales · **Tiempo:** 20 min · **Dirección:** `laboratorio.html#tollens`

**Pregunta:** ¿Cómo se puede distinguir un aldehído de una cetona si los dos tienen el grupo carbonilo?

**Objetivo:** Identificar con el reactivo de Tollens cuál de dos muestras es un aldehído y cuál es una cetona, y descartar los residuos de plata de forma correcta.

**Materiales:** Dos tubos de ensayo muy limpios con las muestras A y B (soluciones acuosas diluidas), gradilla, reactivo de Tollens recién preparado, vaso con agua, plancha de calentamiento, termómetro, pinzas de madera, contenedor para residuos de plata.

**Seguridad:**
- El reactivo de Tollens se prepara justo antes de usarlo y no se guarda: al envejecer forma nitruro de plata («plata fulminante»), un sólido que explota.
- Mancha la piel y es corrosivo: usa guantes.
- Los residuos de plata van a su contenedor, nunca al lavabo: son tóxicos para los peces.

**Referentes:** DBA 11.4 · Estándar: grupos funcionales y propiedades · Priorizado: 11.°, grupos funcionales

| Estado | Acción del estudiante | Evento en la escena | Error y aviso |
|---|---|---|---|
| `STATE_01_SEGURIDAD` | Ponte la bata y las gafas: tócalas en el mesón. En el laboratorio real usa también guantes. | EPP_Bata y EPP_Gafas se equipan y se habilitan los reactivos. | Tocar cualquier frasco sin protección: «Equipa primero tu bata y gafas de seguridad». |
| `STATE_01_BAÑO_MARIA` | Prepara el baño maría: pon el vaso con agua en la plancha, mete el termómetro y enciende la plancha (tócala). Espera a que llegue a 60 °C. | El agua sube de 20 a 60 °C y sale vapor. | Poner los tubos directo en la plancha: choque térmico y ruptura del vidrio. |
| `STATE_02_REACTIVO` | Agrega 1 mL de reactivo de Tollens al tubo A y 1 mL al tubo B. | Los dos tubos siguen incoloros. | Agregarlo a un solo tubo: falta la muestra control. |
| `STATE_03_AGITACION` | Agita suavemente cada tubo: toma las pinzas de madera y llévalas al tubo A y al tubo B. | Cada tubo oscila 5° durante 2 segundos. | Agitar con la mano: contacto con un reactivo corrosivo. |
| `STATE_04_CALENTAMIENTO` | Con las pinzas, pasa los dos tubos al baño maría. El cronómetro cuenta 4 minutos en 10 segundos. | Los tubos quedan en el agua a 60 °C y corre el cronómetro. | Meter la mano al agua caliente: «Riesgo de quemadura: usa las pinzas de madera». |
| `STATE_05_REACCION` | Saca los tubos con las pinzas y registra cómo quedó cada uno. | Un tubo queda con un espejo plateado (#C0C0C0, metálico); el otro no cambia. | Sacarlos antes de tiempo: queda un gris turbio y la reacción está incompleta. |
| `STATE_06_DIAGNOSTICO_Y_DESECHO` | Toca la gradilla para decidir cuál muestra es el aldehído y vacía los dos tubos en residuos de plata. | Se registra el diagnóstico y los tubos quedan vacíos. | Botar la plata al lavabo: alerta crítica por contaminación. |

Los resultados de la tabla no salen solos: el estudiante los elige o los calcula en el paso `STATE_RESULTADOS`.

**Tabla de datos:** Muestra · Aspecto antes · Aspecto después de 4 min a 60 °C · Prueba de Tollens

**Partículas:**
- *Antes de calentar:* El propanal y el complejo de plata están disueltos. Na⁺ y NO₃⁻ son iones espectadores.
- *El espejo de plata:* El propanal perdió 2 electrones y se oxidó a propanoato. Cada ion plata ganó uno y quedó como átomo de plata sobre el vidrio.

**Preguntas de análisis:**
1. ¿Qué parte de la estructura del aldehído explica que reaccione y la cetona no?
2. En esta reacción, ¿qué sustancia se oxida y cuál se reduce? Usa la ecuación como evidencia.
3. La glucosa también da positiva la prueba de Tollens. ¿Qué grupo funcional debe tener su forma abierta?
4. ¿Por qué hacía falta tratar las dos muestras exactamente igual?

---

## 2. ¿Tiene carbono? Detectar C e H en una sustancia

**Tema:** El carbono · **Tiempo:** 20 min · **Dirección:** `laboratorio.html#carbono`

**Pregunta:** ¿Cómo se demuestra que una sustancia contiene carbono e hidrógeno?

**Objetivo:** Detectar carbono e hidrógeno en cuatro sustancias, una de ellas desconocida, con óxido de cobre (II), agua de cal y sulfato de cobre (II) anhidro, y clasificarlas como orgánicas o inorgánicas.

**Materiales:** Tubo de ensayo resistente al calor, tubo de desprendimiento con tapón, soporte con pinza, mechero, óxido de cobre (II), agua de cal, sulfato de cobre (II) anhidro (sobre un algodón, en la salida del tubo de reacción), azúcar, almidón, sal de cocina y muestra X.

**Seguridad:**
- Saca el tubo del agua de cal antes de apagar el mechero: si no, el líquido se devuelve al tubo caliente y lo rompe.
- No apuntes la boca del tubo a nadie.
- El agua de cal irrita los ojos.
- Recoge los residuos en el recipiente rotulado que indique el docente; no los botes al desagüe.

**Referentes:** DBA 11.4 · Estándar: estructura del carbono y moléculas orgánicas · Priorizado: 11.°, comportamiento del carbono

| Estado | Acción del estudiante | Evento en la escena | Error y aviso |
|---|---|---|---|
| `STATE_01_SEGURIDAD` | Ponte la bata y las gafas: tócalas en el mesón. En el laboratorio real usa también guantes. | EPP_Bata y EPP_Gafas se equipan y se habilitan los reactivos. | Tocar cualquier frasco sin protección: «Equipa primero tu bata y gafas de seguridad». |
| `STATE_02_MEZCLA` | Pon azúcar y luego CuO en el tubo de reacción. | Queda una mezcla negra en el fondo del tubo. | Calentar sin CuO: falta el oxidante. |
| `STATE_03_MONTAJE` | Conecta el tubo de desprendimiento al tubo de reacción: su punta queda dentro del agua de cal. | El gas ya tiene por dónde salir. | Calentar sin conectar: el gas se pierde y no se detecta. |
| `STATE_04_CALENTAR` | Enciende el mechero con los fósforos y observa el agua de cal y el CuSO₄. | Burbujas en el agua de cal, que se enturbia; el CuSO₄ se pone azul. | Apagar el mechero sin sacar el tubo: el agua de cal se devuelve. |
| `STATE_05_OTRAS` | Repite con el almidón, con la sal y con la muestra X: muestra al tubo, CuO, y fósforos al mechero. Los tubos se cambian solos por unos limpios. | El almidón da CO₂ y agua; la sal no. La muestra X se compara con ellas. | — |
| `STATE_CALCULO` | Haz los cálculos en la pestaña Informe. | Cada respuesta se compara con los datos que tomó el estudiante. | Resultado fuera de la tolerancia: se muestra una pista y se vuelve a la lectura. |

Los resultados de la tabla no salen solos: el estudiante los elige o los calcula en el paso `STATE_RESULTADOS`.

**Tabla de datos:** Muestra · Agua de cal · CuSO₄ anhidro · Conclusión

**Cálculos:** 1, con tolerancia de 2 %.

**Ensayos repetidos:** Porcentaje de carbono en el azúcar (%).

**Partículas:**
- *Agua de cal:* El agua de cal tiene iones Ca²⁺ y OH⁻ disueltos: es transparente.
- *Llega el CO₂:* El carbono de la muestra sale como CO₂. Con el Ca²⁺ y el OH⁻ forma CaCO₃, un sólido blanco que enturbia el líquido, y agua.

**Preguntas de análisis:**
1. ¿Qué dato demuestra que el azúcar tiene hidrógeno? ¿Y cuál demuestra que tiene carbono?
2. ¿Para qué sirvió probar la sal de cocina?
3. ¿Se puede concluir con esta prueba que el azúcar tiene oxígeno? Explica por qué.

---

## 3. ¿Enlaces simples o dobles? Prueba de insaturación

**Tema:** Cadenas e hibridación · **Tiempo:** 20 min · **Dirección:** `laboratorio.html#insaturaciones`

**Pregunta:** ¿Cómo se sabe si una cadena de carbonos tiene enlaces dobles?

**Objetivo:** Distinguir sustancias saturadas e insaturadas con agua de bromo y permanganato de potasio, y comparar cuánto bromo consume cada muestra.

**Materiales:** Gradilla con 6 tubos, hexano y soluciones muy diluidas en hexano de hex-1-eno y de aceite vegetal, agua de bromo 0,020 M, KMnO₄ diluido, contenedor para residuos halogenados.

**Seguridad:**
- El bromo es tóxico y corrosivo: trabaja en campana de extracción y con guantes.
- El hexano y el hex-1-eno son inflamables: lejos de llamas.
- Los residuos con bromo van al contenedor de halogenados.

**Referentes:** DBA 11.4 · Estándar: estructura del carbono y moléculas orgánicas · Priorizado: 11.°, sustitución y adición

| Estado | Acción del estudiante | Evento en la escena | Error y aviso |
|---|---|---|---|
| `STATE_01_SEGURIDAD` | Ponte la bata y las gafas: tócalas en el mesón. En el laboratorio real usa también guantes. | EPP_Bata y EPP_Gafas se equipan y se habilitan los reactivos. | Tocar cualquier frasco sin protección: «Equipa primero tu bata y gafas de seguridad». |
| `STATE_02_BROMO` | Lleva el gotero de agua de bromo a los tres tubos de la izquierda. Caen de a 3 gotas: repite en cada tubo hasta que el color naranja ya no desaparezca. | En el hexano el naranja se queda desde el comienzo; en el hex-1-eno y el aceite desaparece varias veces. | Seguir agregando cuando el color ya quedó: se gasta reactivo tóxico. |
| `STATE_03_PERMANGANATO` | Agrega KMnO₄ a los tres tubos de la derecha y compara. | El violeta se vuelve café en las muestras insaturadas. | Usar los tubos que ya tienen bromo: las dos pruebas se mezclan. |
| `STATE_04_DESECHO` | Lleva el agua de bromo que sobró a residuos halogenados. En el laboratorio real van allí también los tres tubos con bromo. | El reactivo queda en el contenedor correcto. | — |
| `STATE_CALCULO` | Haz los cálculos en la pestaña Informe. | Cada respuesta se compara con los datos que tomó el estudiante. | Resultado fuera de la tolerancia: se muestra una pista y se vuelve a la lectura. |

Los resultados de la tabla no salen solos: el estudiante los elige o los calcula en el paso `STATE_RESULTADOS`.

**Tabla de datos:** Muestra · Gotas de agua de bromo decoloradas · KMnO₄ · Conclusión

**Cálculos:** 1, con tolerancia de 2 %.

**Partículas:**
- *Hex-1-eno y bromo:* Moléculas de hex-1-eno y de bromo (de color naranja) en un solvente sin agua.
- *Después de la adición:* Cada molécula de bromo se agregó a un enlace doble. Ya no queda Br₂ y el color desaparece. En agua de bromo también se forma otro producto, con un −OH.
- *Hexano y bromo:* El hexano solo tiene enlaces simples. Sin luz no reacciona: el bromo, y su color, se quedan.

**Preguntas de análisis:**
1. Dibuja el producto de la adición de Br₂ (disuelto en un solvente sin agua) al hex-1-eno y escribe su nombre.
2. ¿Qué hibridación tienen los carbonos que reaccionan y cuál tienen después de la adición?
3. ¿Por qué el aceite vegetal decolora el bromo si no es un alqueno sencillo? ¿Qué esperarías con la manteca de cerdo?

---

## 4. Moléculas en el espejo: medir la actividad óptica

**Tema:** Isomería · **Tiempo:** 20 min · **Dirección:** `laboratorio.html#polarimetro`

**Pregunta:** Si dos enantiómeros tienen la misma fórmula y el mismo punto de ebullición, ¿cómo se distinguen?

**Objetivo:** Medir con un polarímetro la rotación de los enantiómeros del butan-2-ol, calcular la rotación específica e interpretar una muestra desconocida.

**Materiales:** Polarímetro con lámpara de sodio, celda de 1,00 dm, (S)-butan-2-ol, (R)-butan-2-ol, mezcla racémica, muestra desconocida, agua destilada para el cero.

**Seguridad:**
- El butan-2-ol es inflamable y sus vapores irritan: ventila y aleja las llamas.
- No mires la lámpara de sodio de frente.
- Recoge los residuos en el recipiente rotulado que indique el docente; no los botes al desagüe.

**Referentes:** Profundización. DBA va más allá de 11.4 · Estándar: estructura del carbono y moléculas orgánicas · Priorizado: 11.°, comportamiento del carbono

| Estado | Acción del estudiante | Evento en la escena | Error y aviso |
|---|---|---|---|
| `STATE_01_SEGURIDAD` | Ponte la bata y las gafas: tócalas en el mesón. En el laboratorio real usa también guantes. | EPP_Bata y EPP_Gafas se equipan y se habilitan los reactivos. | Tocar cualquier frasco sin protección: «Equipa primero tu bata y gafas de seguridad». |
| `STATE_02_CERO` | Pon la celda con agua en el polarímetro. Gira el analizador hasta que pase la menor luz y toca el polarímetro para leer. | El campo queda oscuro en 0,0°: el aparato está calibrado. | Leer sin buscar el mínimo de luz: el ángulo no corresponde a la muestra. |
| `STATE_03_ENANTIOMEROS` | Mide el (S)-butan-2-ol y luego el (R)-butan-2-ol. | Los dos giran la luz casi el mismo ángulo, en sentidos opuestos; la pequeña diferencia es el error de la medida. | Confundir el signo: a la derecha es (+) y a la izquierda (−). |
| `STATE_04_MEZCLAS` | Mide la mezcla racémica y la muestra desconocida. | La racémica no gira la luz; la desconocida gira un ángulo menor que el puro. | — |
| `STATE_CALCULO` | Haz los cálculos en la pestaña Informe. | Cada respuesta se compara con los datos que tomó el estudiante. | Resultado fuera de la tolerancia: se muestra una pista y se vuelve a la lectura. |

Los resultados de la tabla no salen solos: el estudiante los elige o los calcula en el paso `STATE_RESULTADOS`.

**Tabla de datos:** Muestra · Ángulo medido, α (°) · Gira la luz…

**Cálculos:** 2, con tolerancia de 2 % y 3 %.

**Ensayos repetidos:** Rotación específica del (S)-butan-2-ol (°).

**Partículas:**
- *(S) puro:* Todas las moléculas son del mismo enantiómero: cada una gira la luz un poco en el mismo sentido y los efectos se suman.
- *(R) puro:* La imagen en el espejo: el mismo ángulo, en sentido contrario.
- *Racémica:* Hay tantas moléculas (S) como (R). Lo que gira una lo anula la otra: el ángulo es cero.

**Preguntas de análisis:**
1. ¿Por qué la mezcla racémica no gira la luz si sus moléculas sí son quirales?
2. ¿El butan-1-ol tendría actividad óptica? Justifica con los grupos unidos a cada carbono.
3. Muchos medicamentos se venden como un solo enantiómero. ¿Por qué puede importar cuál de los dos es?

---

## 5. Prueba de Lucas: ¿alcohol primario, secundario o terciario?

**Tema:** Grupos funcionales · **Tiempo:** 15 min · **Dirección:** `laboratorio.html#lucas`

**Pregunta:** ¿Cómo influye el tipo de carbono que tiene el −OH en la rapidez con que reacciona un alcohol?

**Objetivo:** Clasificar alcoholes como primarios, secundarios o terciarios con el reactivo de Lucas e identificar una muestra desconocida.

**Materiales:** Gradilla con 4 tubos, butan-1-ol, butan-2-ol, 2-metilpropan-2-ol, muestra desconocida, reactivo de Lucas, cronómetro.

**Seguridad:**
- El reactivo de Lucas tiene HCl concentrado: corrosivo y con vapores que irritan. Usa campana, guantes y gafas.
- Los alcoholes son inflamables: nada de llamas.
- Recoge los residuos en el recipiente rotulado que indique el docente; no los botes al desagüe.

**Referentes:** DBA 11.4 · Estándar: grupos funcionales y propiedades · Priorizado: 11.°, polaridad y reactividad

| Estado | Acción del estudiante | Evento en la escena | Error y aviso |
|---|---|---|---|
| `STATE_01_SEGURIDAD` | Ponte la bata y las gafas: tócalas en el mesón. En el laboratorio real usa también guantes. | EPP_Bata y EPP_Gafas se equipan y se habilitan los reactivos. | Tocar cualquier frasco sin protección: «Equipa primero tu bata y gafas de seguridad». |
| `STATE_02_PATRONES` | Cada tubo tiene unas 10 gotas de alcohol. Agrega 2 mL de reactivo de Lucas a los tres alcoholes conocidos y registra cuánto tarda en enturbiarse cada uno. | El terciario se enturbia de inmediato, el secundario a los 5 minutos y el primario sigue transparente. | Agregar dos veces al mismo tubo: cambia la proporción y el tiempo no sirve. |
| `STATE_03_DESCONOCIDA` | Haz la prueba con la muestra desconocida y clasifícala. | Su tiempo se compara con los patrones. | Probar la desconocida sin patrones: no hay con qué comparar. |

Los resultados de la tabla no salen solos: el estudiante los elige o los calcula en el paso `STATE_RESULTADOS`.

**Tabla de datos:** Muestra · Tiempo en enturbiarse · Clase de alcohol

**Partículas:**
- *Antes de reaccionar:* Ejemplo con el alcohol terciario. El reactivo tiene mucho H⁺ y Cl⁻; el ZnCl₂, que es el catalizador, no se dibuja.
- *Después de reaccionar:* El −OH salió como agua y un Cl⁻ ocupó su lugar. El cloruro de alquilo no se disuelve en agua: forma gotas muy pequeñas aparte y por eso se ve turbio.

**Preguntas de análisis:**
1. Entre más carbonos tiene unidos el carbono del −OH, más fácil se rompe el enlace C−O. ¿Tus tiempos apoyan esta idea? Justifica con los tres alcoholes.
2. ¿Por qué el tubo se pone turbio? Usa la polaridad del alcohol y la del cloruro de alquilo.
3. ¿Serviría esta prueba para distinguir el butan-1-ol del propan-1-ol? Explica.

---

## 6. Aroma de banano: síntesis de un éster

**Tema:** Reacciones orgánicas · **Tiempo:** 25 min · **Dirección:** `laboratorio.html#esterificacion`

**Pregunta:** ¿Cuánto éster se obtiene en la práctica comparado con lo que predice la ecuación?

**Objetivo:** Obtener acetato de isopentilo por esterificación de Fischer, separarlo en un embudo de separación y calcular el rendimiento porcentual.

**Materiales:** Balón de fondo redondo, condensador, manta o plancha, embudo de separación, balanza, vaso, alcohol isopentílico, ácido acético glacial, H₂SO₄ concentrado, NaHCO₃ al 5 %, piedras de ebullición.

**Seguridad:**
- El H₂SO₄ concentrado y el ácido acético glacial queman la piel: guantes, gafas y campana.
- Abre el agua del condensador antes de calentar: los vapores son inflamables.
- Para oler, no acerques la nariz: abanica el olor con la mano.
- Al lavar con NaHCO₃ sale CO₂: invierte el embudo tapado, con la salida lejos de las personas, y abre la llave con frecuencia para soltar la presión.
- Recoge los residuos en el recipiente rotulado que indique el docente; no los botes al desagüe.

**Referentes:** DBA 11.4 · Estándar: equilibrio químico · Priorizado: 11.°, grupos funcionales

| Estado | Acción del estudiante | Evento en la escena | Error y aviso |
|---|---|---|---|
| `STATE_01_SEGURIDAD` | Ponte la bata y las gafas: tócalas en el mesón. En el laboratorio real usa también guantes. | EPP_Bata y EPP_Gafas se equipan y se habilitan los reactivos. | Tocar cualquier frasco sin protección: «Equipa primero tu bata y gafas de seguridad». |
| `STATE_02_REACTIVOS` | Agrega al balón: 10,9 mL de alcohol isopentílico (8,81 g), 17 mL de ácido acético y 1 mL de H₂SO₄. | Los líquidos se mezclan en el balón. | Agregar el H₂SO₄ primero: se calienta de golpe y puede salpicar. |
| `STATE_03_MONTAJE` | Pon las piedras de ebullición en el balón y encima el condensador, con el agua ya abierta. | Queda armado el reflujo: los vapores se enfrían y vuelven al balón. | Calentar sin piedras: el líquido hierve a saltos. |
| `STATE_04_REFLUJO` | Enciende la plancha: el reflujo dura 60 minutos (aquí, unos segundos). | La mezcla hierve; el vapor se condensa y gotea de vuelta al balón. | Calentar sin condensador: se escapan vapores inflamables. |
| `STATE_05_LAVADO` | Deja enfriar la mezcla y pásala del balón al embudo. Allí se lava primero con agua, que quita casi todo el ácido. Ahora lávala con NaHCO₃ y toca el embudo para soltar la presión y botar la capa de abajo. | Burbujas de CO₂; quedan dos capas: el éster arriba y el agua abajo. | No abrir la llave: el CO₂ aumenta la presión y puede botar el tapón. |
| `STATE_06_PESADA` | El éster se seca con Na₂SO₄ anhidro y se filtra; si no, pesarías también agua. Lleva el vaso al embudo y luego a la balanza. | El vaso con el éster queda en la balanza, ya descontada la masa del vaso. | — |
| `STATE_CALCULO` | Haz los cálculos en la pestaña Informe. | Cada respuesta se compara con los datos que tomó el estudiante. | Resultado fuera de la tolerancia: se muestra una pista y se vuelve a la lectura. |

**Tabla de datos:** Dato · Valor · Unidad

**Cálculos:** 2, con tolerancia de 2 % y 2 %.

**Ensayos repetidos:** Rendimiento de la síntesis (%).

**Partículas:**
- *Al inicio:* Hay más moléculas de ácido acético que de alcohol. El H⁺ del catalizador no se dibuja.
- *En el equilibrio:* Tres moléculas de alcohol reaccionaron con tres de ácido y dieron éster y agua. Todavía quedan reactivos: la reacción también ocurre al revés.

**Preguntas de análisis:**
1. ¿Por qué se usa ácido acético en exceso si la relación es 1 a 1?
2. ¿En qué pasos se pudo perder éster? Propón una mejora para subir el rendimiento.
3. Escribe el ácido y el alcohol que usarías para preparar butanoato de etilo (aroma de piña).

---

## 7. Separar alcohol y agua por destilación

**Tema:** Propiedades físicas · **Tiempo:** 20 min · **Dirección:** `laboratorio.html#destilacion`

**Pregunta:** ¿Por qué el etanol sale primero si el agua y el etanol se mezclan por completo?

**Objetivo:** Separar una mezcla de etanol y agua por destilación simple, construir la curva de destilación y estimar cuánto etanol tiene la primera fracción.

**Materiales:** Balón de destilación, termómetro, condensador, probeta de 100 mL, plancha, balanza, mezcla de etanol y agua (40 % en volumen), piedras de ebullición.

**Seguridad:**
- El vapor de etanol es inflamable: calienta con plancha, nunca con mechero.
- Abre el agua del condensador antes de calentar.
- No destiles hasta secar el balón.
- El destilado de laboratorio no se bebe.
- Recoge los residuos en el recipiente rotulado que indique el docente; no los botes al desagüe.

**Referentes:** Repaso de 6.° y 9.°. DBA 6.2 y 9.3 · Estándar: cambios químicos frente a mezclas (8.° y 9.°) · Priorizado: 9.°, separación de mezclas y soluciones

| Estado | Acción del estudiante | Evento en la escena | Error y aviso |
|---|---|---|---|
| `STATE_01_SEGURIDAD` | Ponte la bata y las gafas: tócalas en el mesón. En el laboratorio real usa también guantes. | EPP_Bata y EPP_Gafas se equipan y se habilitan los reactivos. | Tocar cualquier frasco sin protección: «Equipa primero tu bata y gafas de seguridad». |
| `STATE_02_MONTAJE` | El balón ya tiene piedras de ebullición. Arma el equipo: lleva el termómetro y el condensador al balón, y la probeta al final del condensador. El agua del condensador ya está abierta. | El vapor tiene un solo camino: balón, condensador y probeta. | Encender sin condensador: se escapan vapores inflamables. |
| `STATE_03_DESTILAR` | Enciende la plancha. Cada 5 mL la práctica se detiene para que leas la temperatura. A los 20 mL se cambia la probeta. | La temperatura empieza cerca de 77 °C y sube cada vez más rápido, hasta 86 °C. | Leer mal el termómetro. |
| `STATE_04_DENSIDAD` | Toca la balanza para pesar 10,0 mL de la primera fracción (los primeros 20 mL). | La balanza muestra la masa de 10,0 mL. | — |
| `STATE_CALCULO` | Haz los cálculos en la pestaña Informe. | Cada respuesta se compara con los datos que tomó el estudiante. | Resultado fuera de la tolerancia: se muestra una pista y se vuelve a la lectura. |

**Tabla de datos:** Volumen destilado (mL) · Temperatura del vapor (°C) · Nota

**Cálculos:** 1, con tolerancia de 0 %.

**Partículas:**
- *La mezcla:* Etanol y agua están mezclados, molécula a molécula.
- *Al hervir:* Al vapor pasan los dos, pero el etanol pasa con más facilidad: el vapor queda más rico en etanol que el líquido. Las moléculas no cambian.

**Preguntas de análisis:**
1. ¿La curva tiene una parte plana perfecta? ¿Qué indica eso sobre la pureza de lo que destila?
2. Explica con las fuerzas entre moléculas por qué el etanol hierve a menor temperatura que el agua.
3. ¿Cómo podrías obtener etanol más puro a partir de la primera fracción? ¿Hasta qué límite?

---

## 8. ¿Qué hay en los alimentos? Pruebas de biomoléculas

**Tema:** Biomoléculas · **Tiempo:** 20 min · **Dirección:** `laboratorio.html#biomoleculas`

**Pregunta:** ¿Qué biomoléculas tiene cada alimento y cómo se comprueba?

**Objetivo:** Identificar almidón, azúcares reductores, proteínas y lípidos en alimentos con pruebas de color, comparando con un control.

**Materiales:** Gradilla con 6 tubos, maicena en agua, miel diluida, clara de huevo, aceite, alimento X, agua de control, Lugol, Benedict, Biuret, Sudán III, baño maría.

**Seguridad:**
- El Biuret tiene NaOH, que quema la piel: guantes y gafas.
- El Lugol mancha la piel y la ropa.
- El Sudán III viene disuelto en alcohol, que es inflamable: aléjalo de la plancha.
- Los residuos con cobre van a su contenedor. No pruebes los alimentos del laboratorio.

**Referentes:** DBA 11.4 · Estándar: grupos funcionales y propiedades · Priorizado: 11.°, biomoléculas en el metabolismo

| Estado | Acción del estudiante | Evento en la escena | Error y aviso |
|---|---|---|---|
| `STATE_01_SEGURIDAD` | Ponte la bata y las gafas: tócalas en el mesón. En el laboratorio real usa también guantes. | EPP_Bata y EPP_Gafas se equipan y se habilitan los reactivos. | Tocar cualquier frasco sin protección: «Equipa primero tu bata y gafas de seguridad». |
| `STATE_02_LUGOL` | Lleva el Lugol a la gradilla: caen 3 gotas en cada tubo. Compara los colores y averigua qué tiene el alimento X. | La maicena se pone azul oscura; el alimento X también, si tiene almidón. | Usar otro reactivo sobre los mismos tubos: por eso se cambian las muestras en cada prueba. |
| `STATE_03_BENEDICT` | Lleva el Benedict a la gradilla y después pasa la gradilla al baño maría durante 3 minutos. | La miel cambia de azul a rojo ladrillo; el alimento X también, si tiene azúcares reductores. | No calentar: el Benedict sigue azul en todos los tubos. |
| `STATE_04_BIURET` | Lleva el Biuret a la gradilla. | La clara de huevo se pone violeta; el alimento X también, si tiene proteínas. | — |
| `STATE_05_SUDAN` | Lleva el Sudán III a la gradilla. | El aceite se tiñe de rojo; el alimento X también, si tiene lípidos. | — |

Los resultados de la tabla no salen solos: el estudiante los elige o los calcula en el paso `STATE_RESULTADOS`.

**Tabla de datos:** Muestra · Lugol · Benedict · Biuret · Sudán III · ¿Qué biomoléculas tiene?

**Partículas:**
- *Antes de calentar:* La glucosa de la miel con el reactivo de Benedict, que tiene Cu²⁺ (azul). El citrato, que mantiene disuelto el Cu²⁺, no se dibuja.
- *Después de calentar:* La glucosa perdió 2 electrones. Cada Cu²⁺ ganó uno y se formó Cu₂O, el sólido rojo ladrillo.

**Preguntas de análisis:**
1. ¿Qué función cumple el tubo con agua en cada prueba?
2. La sacarosa (azúcar de mesa) da negativa la prueba de Benedict. ¿Qué dice eso sobre su estructura?
3. Una arepa con queso, ¿qué pruebas daría positivas? Justifica con sus ingredientes.

---

## 9. De aceite a jabón: saponificación

**Tema:** Lípidos y reacciones · **Tiempo:** 25 min · **Dirección:** `laboratorio.html#jabon`

**Pregunta:** ¿Cómo se transforma un aceite en jabón y por qué el jabón limpia?

**Objetivo:** Preparar jabón por saponificación del aceite de coco, calcular la masa de NaOH necesaria y evaluar el pH y la espuma en agua blanda y dura.

**Materiales:** Balanza, dos vasos, varilla, aceite de coco derretido, NaOH en escamas, agua destilada, papel indicador, dos tubos, agua con CaCl₂ (dura).

**Seguridad:**
- El NaOH quema la piel y los ojos: guantes, gafas y vinagre a mano solo para limpiar el mesón, no la piel.
- Si la soda toca la piel, lava con mucha agua durante 15 minutos.
- Agrega siempre la soda al agua, nunca el agua a la soda: se calienta y salpica.
- El jabón recién hecho todavía tiene soda: se deja curar 4 semanas antes de usarlo.
- Recoge los residuos en el recipiente rotulado que indique el docente; no los botes al desagüe.

**Referentes:** DBA 11.4; repasa 9.2 · Estándar: cambios químicos en la cocina, la industria y el ambiente · Priorizado: 11.°, grupos funcionales

| Estado | Acción del estudiante | Evento en la escena | Error y aviso |
|---|---|---|---|
| `STATE_01_SEGURIDAD` | Ponte la bata y las gafas: tócalas en el mesón. En el laboratorio real usa también guantes. | EPP_Bata y EPP_Gafas se equipan y se habilitan los reactivos. | Tocar cualquier frasco sin protección: «Equipa primero tu bata y gafas de seguridad». |
| `STATE_02_ACEITE` | Pon el vaso del aceite en la balanza y agrega aceite. Lee la masa en la balanza. | La balanza, ya tarada, marca la masa de aceite. | — |
| `STATE_03_SODA` | Calcula cuánto NaOH necesitas (con 5 % menos) y agrégalo al vaso con agua. Mezcla con la varilla. | La mezcla se calienta sola, sin plancha: la disolución es exotérmica. | Echar la soda directo al aceite: no se disuelve y queda soda sin reaccionar. |
| `STATE_04_MEZCLA` | Vierte la solución de soda en el aceite y agita con la varilla hasta que espese y deje una marca al caer (traza). | La mezcla se pone espesa y de color crema. | Dejar de agitar: el aceite y la soda se separan. |
| `STATE_05_PH` | Pasaron 4 semanas de curado (simuladas). Mide el pH del jabón con el papel indicador. | El papel queda azul verdoso. | — |
| `STATE_06_ESPUMA` | Lleva un poco de jabón (el vaso del aceite) a cada tubo y agita. | Mucha espuma en agua destilada; grumos blancos en agua dura. | — |
| `STATE_CALCULO` | Haz los cálculos en la pestaña Informe. | Cada respuesta se compara con los datos que tomó el estudiante. | Resultado fuera de la tolerancia: se muestra una pista y se vuelve a la lectura. |

**Tabla de datos:** Prueba · Resultado · Unidad

**Cálculos:** 1, con tolerancia de 3 %.

**Partículas:**
- *Aceite y soda:* Ejemplo con el triglicérido más común del aceite de coco. Cada uno tiene 3 enlaces éster.
- *Jabón y glicerol:* Cada OH⁻ rompió un enlace éster. De cada triglicérido salieron 3 iones de jabón y 1 molécula de glicerol.

**Preguntas de análisis:**
1. Dibuja una molécula de jabón y señala la parte que se une al agua y la que se une a la grasa.
2. ¿Por qué el agua dura forma grumos y poca espuma? Usa los iones Ca²⁺ en tu explicación.
3. ¿Qué problema tendría un jabón hecho con más NaOH del necesario? ¿Y con menos?

---

## 10. Clasificar plásticos para reciclar

**Tema:** Química y ambiente · **Tiempo:** 15 min · **Dirección:** `laboratorio.html#plasticos`

**Pregunta:** ¿Cómo separan los plásticos en una planta de reciclaje cuando no se ve el código?

**Objetivo:** Identificar cuatro plásticos por su densidad con pruebas de flotación en tres líquidos y relacionar cada polímero con su uso y su código de reciclaje.

**Materiales:** Cuatro trozos de plástico sin etiqueta, tres vasos con alcohol y agua (0,93 g/mL), agua (1,00 g/mL) y salmuera (1,19 g/mL), pinzas, balanza, picnómetro.

**Seguridad:**
- El alcohol es inflamable: lejos de llamas.
- Nunca quemes plásticos para identificarlos: el humo es tóxico.
- Recoge los residuos en el recipiente rotulado que indique el docente; no los botes al desagüe.

**Referentes:** DBA 11.5 · Estándar: cambios químicos en la cocina, la industria y el ambiente · Priorizado: 11.°, impacto ambiental de compuestos orgánicos

| Estado | Acción del estudiante | Evento en la escena | Error y aviso |
|---|---|---|---|
| `STATE_01_SEGURIDAD` | Ponte la bata y las gafas: tócalas en el mesón. En el laboratorio real usa también guantes. | EPP_Bata y EPP_Gafas se equipan y se habilitan los reactivos. | Tocar cualquier frasco sin protección: «Equipa primero tu bata y gafas de seguridad». |
| `STATE_02_FLOTACION` | Lleva cada muestra a los líquidos, del menos denso al más denso: alcohol, agua y salmuera. Cuando una flote, pasa a la siguiente. En el laboratorio real seca cada trozo y quítale las burbujas antes de cambiarlo de líquido. | Cada trozo flota o se hunde según su densidad. | Saltarse un líquido: no se sabe entre qué densidades está la muestra. |
| `STATE_03_DENSIDAD` | Hay un plástico que se hundió en los tres líquidos. Llévalo a la balanza para medir su densidad. | La balanza muestra la masa y se conoce el volumen desplazado. | Pesar otro plástico: su densidad ya está entre dos líquidos conocidos. |
| `STATE_CALCULO` | Haz los cálculos en la pestaña Informe. | Cada respuesta se compara con los datos que tomó el estudiante. | Resultado fuera de la tolerancia: se muestra una pista y se vuelve a la lectura. |

Los resultados de la tabla no salen solos: el estudiante los elige o los calcula en el paso `STATE_RESULTADOS`.

**Tabla de datos:** Muestra · Alcohol y agua (0,93 g/mL) · Agua (1,00 g/mL) · Salmuera (1,19 g/mL) · Plástico

**Cálculos:** 1, con tolerancia de 1 %.

**Partículas:**
- *PET:* Cada partícula del dibujo es una unidad de la cadena de PET. En la muestra real, cada cadena tiene más de cien unidades unidas.
- *PET en agua (se hunde):* Las cadenas de PET no reaccionan con el agua ni se disuelven. Se hunden porque en cada mililitro de PET hay más masa (1,38 g) que en cada mililitro de agua (1,00 g).

**Preguntas de análisis:**
1. Según tus pruebas de flotación, ¿entre qué valores está la densidad de cada muestra, o por encima o por debajo de cuál?
2. El PVC tiene una densidad cercana a 1,4 g/mL. ¿Podrías separarlo del PET con este método? ¿Qué otra propiedad usarías?
3. Dibuja el monómero del polipropileno y explica qué enlace se rompe al polimerizar.
4. ¿Qué efectos ambientales, económicos y sociales tiene separar los plásticos en tu barrio? Usa un dato de una fuente confiable.

---

## 11. ¿Cuál muestra es un ácido carboxílico?

**Tema:** Grupos funcionales · **Tiempo:** 15 min · **Dirección:** `laboratorio.html#acidos`

**Pregunta:** ¿Cómo se reconoce un ácido carboxílico entre otros compuestos con oxígeno?

**Objetivo:** Distinguir un ácido carboxílico de un alcohol y de una cetona con el pH y la reacción con bicarbonato de sodio, e identificar una muestra desconocida.

**Materiales:** Gradilla con 4 tubos, vinagre blanco (ácido acético al 5 %), etanol al 5 %, propanona al 5 %, muestra desconocida, papel indicador, bicarbonato de sodio.

**Seguridad:**
- El etanol y la propanona puros son inflamables: aquí van diluidos, pero trabaja lejos de llamas.
- No tapes los tubos después de agregar el bicarbonato: el CO₂ aumenta la presión.
- No pruebes ni huelas de cerca las muestras.
- Recoge los residuos en el recipiente rotulado que indique el docente; no los botes al desagüe.

**Referentes:** DBA 11.4; repasa 9.2 · Estándar: grupos funcionales y propiedades · Priorizado: 11.°, grupos funcionales

| Estado | Acción del estudiante | Evento en la escena | Error y aviso |
|---|---|---|---|
| `STATE_01_SEGURIDAD` | Ponte la bata y las gafas: tócalas en el mesón. En el laboratorio real usa también guantes. | EPP_Bata y EPP_Gafas se equipan y se habilitan los reactivos. | Tocar cualquier frasco sin protección: «Equipa primero tu bata y gafas de seguridad». |
| `STATE_02_PH` | Mide el pH de los cuatro tubos con el papel indicador. En el laboratorio real usa una tira nueva para cada tubo. | El papel se pone rojo anaranjado en los ácidos y verde en las muestras neutras. | Agregar primero el bicarbonato: cambia el pH de la muestra. |
| `STATE_03_BICARBONATO` | Agrega una punta de espátula de NaHCO₃ a cada tubo y observa. | Burbujas de CO₂ solo en las muestras con grupo carboxilo. | — |
| `STATE_04_ALCANCE` | Toca la gradilla para pensar qué alcanzan a distinguir estas dos pruebas. | Se registra la respuesta. | — |
| `STATE_CALCULO` | Haz los cálculos en la pestaña Informe. | Cada respuesta se compara con los datos que tomó el estudiante. | Resultado fuera de la tolerancia: se muestra una pista y se vuelve a la lectura. |

Los resultados de la tabla no salen solos: el estudiante los elige o los calcula en el paso `STATE_RESULTADOS`.

**Tabla de datos:** Muestra · pH · Con NaHCO₃ · ¿Tiene grupo carboxilo?

**Cálculos:** 1, con tolerancia de 2 %.

**Partículas:**
- *Vinagre y bicarbonato:* El ácido acético tiene un grupo carboxilo, que cede H⁺.
- *Después de reaccionar:* Cada molécula de ácido le cedió un H⁺ a un HCO₃⁻: se formaron acetato, agua y CO₂, el gas de las burbujas.
- *Etanol y bicarbonato:* El −OH del etanol casi no cede su H⁺: el bicarbonato se disuelve, pero no reacciona.

**Preguntas de análisis:**
1. ¿Qué parte de la estructura del ácido acético explica las burbujas? ¿Por qué el −OH del etanol no las produce?
2. ¿Qué otra prueba harías para saber si una muestra neutra es un alcohol o una cetona?
3. El jugo de limón también hace burbujas con bicarbonato. ¿Qué grupo funcional puede tener? ¿Bastan las burbujas para asegurarlo?

---

## 12. Cromatografía: ¿cuántos pigmentos hay en una hoja?

**Tema:** Polaridad y separación · **Tiempo:** 15 min · **Dirección:** `laboratorio.html#cromatografia`

**Pregunta:** ¿Por qué los pigmentos de una hoja verde se separan al subir por una placa?

**Objetivo:** Separar los pigmentos de la espinaca por cromatografía en capa delgada, calcular el Rf de cada uno e identificar un pigmento desconocido.

**Materiales:** Placa de sílica gel, extracto de espinaca en acetona, muestra desconocida, dos capilares, cámara con hexano y acetona (7:3), regla, lápiz.

**Seguridad:**
- El hexano y la acetona son inflamables: sin llamas. El hexano es tóxico para los nervios: trabaja en campana.
- Tapa la cámara para no respirar los vapores.
- Toma la placa por los bordes.
- Lleva el solvente a residuos orgánicos no halogenados (sin cloro, bromo ni yodo).

**Referentes:** Repaso de 6.° y profundización. DBA 6.2 (técnicas de separación); apoya 11.4 · Estándar: grupos funcionales y propiedades · Priorizado: 11.°, polaridad y reactividad

| Estado | Acción del estudiante | Evento en la escena | Error y aviso |
|---|---|---|---|
| `STATE_01_SEGURIDAD` | Ponte la bata y las gafas: tócalas en el mesón. En el laboratorio real usa también guantes. | EPP_Bata y EPP_Gafas se equipan y se habilitan los reactivos. | Tocar cualquier frasco sin protección: «Equipa primero tu bata y gafas de seguridad». |
| `STATE_02_SIEMBRA` | Pon una gota pequeña de extracto y una de pigmento X sobre la línea de origen de la placa. | Quedan dos manchas pequeñas sobre la línea dibujada con lápiz. | Dibujar la línea con esfero: la tinta también sube y se confunde. |
| `STATE_03_CORRIDA` | Mete la placa en la cámara. El solvente debe quedar por debajo de la línea de origen. | El solvente sube y arrastra los pigmentos a distintas alturas. | Solvente por encima de la línea: las manchas se disuelven en el fondo y no suben. |
| `STATE_04_MEDIR` | Saca la placa (tócala), marca el frente del solvente y mide las cuatro manchas y la de X. | Cada mancha queda registrada con su distancia. | Medir desde el borde de la placa: se mide desde la línea de origen. |
| `STATE_CALCULO` | Haz los cálculos en la pestaña Informe. | Cada respuesta se compara con los datos que tomó el estudiante. | Resultado fuera de la tolerancia: se muestra una pista y se vuelve a la lectura. |

Los resultados de la tabla no salen solos: el estudiante los elige o los calcula en el paso `STATE_RESULTADOS`.

**Tabla de datos:** Mancha · Distancia de la mancha (cm) · Distancia del solvente (cm)

**Cálculos:** 2, con tolerancia de 2 % y 2 %.

**Ensayos repetidos:** Rf de la clorofila a.

**Partículas:**
- *En el solvente:* Ejemplo con dos pigmentos: el β-caroteno (C₄₀H₅₆) es un hidrocarburo; la luteína (C₄₀H₅₆O₂) tiene además dos grupos −OH.
- *Sobre la placa:* En un instante cualquiera, la mayor parte de la luteína (cerca de 7 de cada 10 moléculas) está pegada a la sílica (abajo, quieta), porque sus −OH forman puentes de hidrógeno con ella. El β-caroteno casi siempre va con el solvente: por eso sube más. Las moléculas no cambian.

**Preguntas de análisis:**
1. Ordena los pigmentos del menos polar al más polar y di qué dato usaste.
2. ¿Por qué la muestra desconocida se corre en la misma placa que el extracto?
3. Si usaras solo hexano como solvente, ¿los Rf de las clorofilas subirían o bajarían? Explica con la polaridad.

---

## 13. Extracción: separar un ácido orgánico de una mezcla

**Tema:** Ácidos carboxílicos · **Tiempo:** 20 min · **Dirección:** `laboratorio.html#extraccion`

**Pregunta:** ¿Cómo se separan dos sólidos orgánicos que se disuelven en el mismo solvente?

**Objetivo:** Separar ácido benzoico y naftaleno con una reacción ácido-base y un embudo de separación, y calcular el porcentaje de ácido en la mezcla.

**Materiales:** Mezcla de ácido benzoico y naftaleno, acetato de etilo, NaHCO₃ al 8 %, HCl 3 M, embudo de separación, dos vasos, balanza, papel de filtro.

**Seguridad:**
- El acetato de etilo es inflamable: sin llamas.
- El CO₂ aumenta la presión en el embudo: abre la llave con frecuencia.
- El naftaleno es tóxico y posible cancerígeno, y puede dañar los glóbulos rojos de personas con deficiencia de la enzima G6PD: solo en campana y con guantes.
- El ácido benzoico irrita los ojos.
- Lleva el acetato de etilo con el naftaleno a residuos orgánicos no halogenados (sin cloro, bromo ni yodo).
- El HCl 3 M es corrosivo e irrita piel, ojos y vías respiratorias: guantes y campana. Agrégalo poco a poco: con el bicarbonato que sobra hace mucha espuma.

**Referentes:** DBA 11.4; repasa 9.2 · Estándar: grupos funcionales y propiedades · Priorizado: 11.°, grupos funcionales

| Estado | Acción del estudiante | Evento en la escena | Error y aviso |
|---|---|---|---|
| `STATE_01_SEGURIDAD` | Ponte la bata y las gafas: tócalas en el mesón. En el laboratorio real usa también guantes. | EPP_Bata y EPP_Gafas se equipan y se habilitan los reactivos. | Tocar cualquier frasco sin protección: «Equipa primero tu bata y gafas de seguridad». |
| `STATE_02_MASA` | Pon el vaso 1 en la balanza, agrega la mezcla y anota la masa. | La balanza, ya tarada, muestra la masa de la mezcla. | — |
| `STATE_03_DISOLVER` | Disuelve la mezcla con acetato de etilo en el vaso 1 y pásala al embudo. | Los dos sólidos se disuelven. | Disolver en agua: ninguno de los dos se disuelve bien. |
| `STATE_04_EXTRAER` | Agrega NaHCO₃ al embudo. Toca el embudo para agitar y soltar la presión. | Sale CO₂ y se forman dos capas. Las dos son incoloras; aquí la de agua se pinta de azul claro para verla. | No abrir la llave: la presión puede botar el tapón. |
| `STATE_05_SEPARAR` | Recoge la capa de agua: lleva el vaso 2 debajo del embudo. | La capa de abajo sale por la llave; el acetato de etilo se queda en el embudo. | — |
| `STATE_06_ACIDIFICAR` | Agrega HCl al vaso 2 hasta que el líquido quede ácido (pH 2). Observa qué pasa. | Salen burbujas de CO₂, porque el HCl reacciona primero con el NaHCO₃ que sobró, y aparece un sólido blanco: el ácido benzoico. | Agregar poco HCl: parte del benzoato queda disuelto y se pierde. |
| `STATE_07_PESAR` | El vaso se enfría en hielo; el sólido se filtra, se lava con poca agua helada y se seca. Lleva el vaso 2 a la balanza. | La balanza muestra la masa del ácido benzoico seco. | Pesarlo húmedo: el agua aumenta la masa. |
| `STATE_CALCULO` | Haz los cálculos en la pestaña Informe. | Cada respuesta se compara con los datos que tomó el estudiante. | Resultado fuera de la tolerancia: se muestra una pista y se vuelve a la lectura. |

**Tabla de datos:** Medida u observación · Resultado · Unidad

**Cálculos:** 2, con tolerancia de 1 % y 2 %.

**Ensayos repetidos:** Porcentaje de ácido benzoico en la mezcla (sale un poco bajo, porque una parte se pierde) (%).

**Partículas:**
- *La mezcla disuelta:* Ácido benzoico y naftaleno, los dos en acetato de etilo. Aquí el fondo azul es el acetato de etilo, no agua.
- *Con bicarbonato:* A la izquierda, la capa de acetato de etilo; a la derecha, la de agua. Cada molécula de ácido benzoico le cedió un H⁺ a un HCO₃⁻. El benzoato tiene carga y pasa al agua; el naftaleno no reacciona.
- *Capa de agua con HCl:* Ya sin el naftaleno ni el CO₂, cada benzoato recibe un H⁺ y vuelve a ser ácido benzoico, que no se disuelve bien en agua: aparece el sólido.

**Preguntas de análisis:**
1. ¿Por qué el ácido benzoico pasa a la capa de agua y el naftaleno no? Usa los grupos funcionales.
2. ¿Qué pasaría si usaras NaCl en vez de NaHCO₃?
3. ¿Cómo recuperarías el naftaleno que quedó en el embudo?

---

## 14. Punto de fusión: identificar un sólido y saber si es puro

**Tema:** Propiedades físicas · **Tiempo:** 20 min · **Dirección:** `laboratorio.html#fusion`

**Pregunta:** ¿Cómo se sabe qué sustancia es un polvo blanco y si está pura?

**Objetivo:** Medir el intervalo de fusión de un sólido, reconocer el efecto de calentar rápido y confirmar su identidad con el punto de fusión de una mezcla.

**Materiales:** Aparato de punto de fusión, capilares, muestra desconocida, frascos de referencia de acetanilida, ácido benzoico, urea y ácido salicílico, vidrio de reloj.

**Seguridad:**
- El bloque del aparato quema: no lo toques.
- La acetanilida es nociva; el ácido salicílico y el ácido benzoico dañan los ojos.
- Los capilares se rompen con facilidad. Los usados van al recipiente de vidrio contaminado, no al de vidrio común.
- No huelas ni pruebes los polvos.
- Recoge los residuos en el recipiente rotulado que indique el docente; no los botes al desagüe.

**Referentes:** Repaso de 6.°. DBA 6.2; apoya 11.4 · Estándar: sustancias puras y mezclas (6.° y 7.°); error experimental (10.° y 11.°) · Priorizado: 11.°, construcción del conocimiento: margen de error

| Estado | Acción del estudiante | Evento en la escena | Error y aviso |
|---|---|---|---|
| `STATE_01_SEGURIDAD` | Ponte la bata y las gafas: tócalas en el mesón. En el laboratorio real usa también guantes. | EPP_Bata y EPP_Gafas se equipan y se habilitan los reactivos. | Tocar cualquier frasco sin protección: «Equipa primero tu bata y gafas de seguridad». |
| `STATE_02_RAPIDO` | Mete el capilar 1 en el aparato y tócalo para calentar rápido, a 10 °C por minuto. Así sabrás dónde buscar. | El sólido se funde; la lectura sale más alta porque el termómetro se adelanta. | Tomar este valor como el definitivo. |
| `STATE_03_LENTO` | Deja enfriar, mete el capilar 2, baja la rapidez a 2 °C por minuto o menos y toca el aparato. | El intervalo de fusión es corto: la muestra está pura. | Calentar rápido: el punto de fusión sale alto. |
| `STATE_04_MEZCLA` | ¿Quién es X? Lleva el frasco de referencia que sospechas al vidrio de reloj para mezclarlo con X. Luego mete el capilar 3 en el aparato y tócalo. | Si es la misma sustancia, el punto de fusión no baja. | Mezclar con otra sustancia: el punto de fusión baja y el intervalo se hace ancho. |

Los resultados de la tabla no salen solos: el estudiante los elige o los calcula en el paso `STATE_RESULTADOS`.

**Tabla de datos:** Ensayo · Empieza a fundirse (°C) · Termina de fundirse (°C) · Intervalo (°C)

**Partículas:**
- *Sólido puro:* Ejemplo con ácido benzoico. Todas las moléculas son iguales y encajan en un orden regular.
- *Líquido:* A 122 °C las moléculas tienen energía suficiente para salir de su lugar. Como todas están unidas con la misma fuerza, se funden casi al tiempo.
- *Sólido con impurezas:* En el sólido, cada sustancia forma sus propios cristales. Donde se tocan, las moléculas se mezclan en el líquido y eso facilita la fusión: empieza a menor temperatura.

**Preguntas de análisis:**
1. ¿Qué sustancia es X y es pura? Usa como evidencia el intervalo del capilar 2 y el ensayo de la mezcla.
2. ¿Por qué el capilar 1 dio una temperatura más alta que el capilar 2?
3. ¿Por qué no basta con comparar el punto de fusión con una tabla para estar seguro de quién es X?

---

## 15. Fermentación: del azúcar al alcohol

**Tema:** Alcoholes y biomoléculas · **Tiempo:** 20 min · **Dirección:** `laboratorio.html#fermentacion`

**Pregunta:** ¿Qué necesita la levadura para convertir el azúcar en etanol y CO₂?

**Objetivo:** Comparar el CO₂ que produce la levadura con y sin azúcar y a tres temperaturas, y calcular la masa de etanol formada.

**Materiales:** Cuatro matraces, levadura seca, glucosa, agua, cuatro globos, dos baños a 35 °C, un baño a 70 °C, un baño de agua con hielo a 5 °C, probeta grande para medir el gas.

**Seguridad:**
- No cierres herméticamente un recipiente con levadura y azúcar: el CO₂ aumenta la presión y puede estallar.
- No pruebes la mezcla: no es una bebida.
- Sin llamas cerca: se forma etanol, que es inflamable.
- Los globos de látex pueden causar alergia.
- El baño a 70 °C quema.
- La mezcla de levadura se bota por el desagüe con bastante agua.

**Referentes:** DBA 11.4 · Estándar: cambios químicos en la cocina, la industria y el ambiente; microorganismos en la industria alimenticia · Priorizado: 11.°, biomoléculas en el metabolismo

| Estado | Acción del estudiante | Evento en la escena | Error y aviso |
|---|---|---|---|
| `STATE_01_SEGURIDAD` | Ponte la bata y las gafas: tócalas en el mesón. En el laboratorio real usa también guantes. | EPP_Bata y EPP_Gafas se equipan y se habilitan los reactivos. | Tocar cualquier frasco sin protección: «Equipa primero tu bata y gafas de seguridad». |
| `STATE_02_LEVADURA` | Agrega la misma cantidad de levadura a los cuatro matraces. El matraz 2 no tiene azúcar: es el control. | Los cuatro matraces quedan con levadura. | Cantidades distintas de levadura: no se sabría qué causó la diferencia. |
| `STATE_03_GLOBOS` | Pon un globo en la boca de cada matraz para recoger el gas. | Los cuatro globos quedan desinflados. | — |
| `STATE_04_ESPERA` | Toca el reloj para dejar pasar 2 horas y luego enfriar los matraces a 25 °C. | Al volver a 25 °C, el globo 1 queda muy inflado y el 3 un poco; el 2 y el 4 quedan desinflados. Mientras está a 70 °C, el globo 4 se infla algo por el aire caliente y el vapor de agua, no por CO₂. | — |
| `STATE_05_MEDIR` | Toca cada matraz para medir el gas de su globo. | Se registra el volumen de CO₂ de cada uno. | — |
| `STATE_CALCULO` | Haz los cálculos en la pestaña Informe. | Cada respuesta se compara con los datos que tomó el estudiante. | Resultado fuera de la tolerancia: se muestra una pista y se vuelve a la lectura. |

**Tabla de datos:** Matraz · Azúcar · Temperatura (°C) · CO₂ en 2 horas (mL)

**Cálculos:** 2, con tolerancia de 2 % y 3 %.

**Partículas:**
- *Glucosa:* Moléculas de glucosa disueltas, antes de que actúe la levadura.
- *Después de fermentar:* De cada molécula de glucosa salieron 2 de etanol, que quedan en el agua, y 2 de CO₂, que inflan el globo.

**Preguntas de análisis:**
1. ¿Qué matraces comparas para saber el efecto del azúcar y cuáles para el de la temperatura? ¿Qué variables quedaron iguales? ¿Para qué sirve el matraz 2?
2. Explica la diferencia entre los matraces 1, 3 y 4 usando la palabra enzima.
3. En la masa del pan también se forma etanol. ¿Qué le pasa en el horno y qué función cumple el CO₂?
