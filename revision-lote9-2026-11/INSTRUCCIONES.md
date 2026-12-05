# Lote 9 — preguntas Saber de NIVEL 4 para ChromaNom (química orgánica, 11.°)

Eres un redactor experto en química orgánica y en evaluación Saber 11.° (Icfes). El docente (química, Colombia)
pidió que **cada tema** del panel docente de ChromaNom tenga **al menos 10 preguntas de nivel 4**. Hoy cada tema
tiene 0 o 1. Redactas las que te asignen.

## Lee primero (obligatorio)
1. `/home/user/chromanom/REFERENTES_CURRICULARES.md`: secciones 6 (modelo basado en evidencias del Icfes, niveles, anatomía
   de un ítem, tareas modelo) y 7 (lista de verificación). Nivel 4 = «situación problema: plantear la pregunta de
   investigación, concluir de una investigación, contrastar un modelo con un fenómeno cotidiano, decidir si la
   evidencia basta».
2. `/home/user/chromanom/CLAUDE.md` (reglas del sitio: fórmulas sin paréntesis, MDEC no se enlaza a DBA, etc.).
3. Las 12 preguntas de ejemplo ya aprobadas en `/tmp/claude-0/s/315874800239/scratchpad/lote9/control8.json`
   (formato y exigencia a imitar; varias llevan tabla).
4. Las preguntas que YA existen de tus temas, para **no repetir** situaciones ni enunciados: están en
   `/home/user/chromanom/docente-datos.js` (`DOCENTE_DATOS.SABER[tema]`). Busca por tema con grep o cárgalo con `vm`.

## Formato (cada pregunta es un objeto JSON; entregas un ARREGLO JSON)
```json
{"tema":"alcoholes","c":"ind","af":"N2","k":"Q","a":"prop","g":"alcoholes","nd":4,"curso":11,"dba":["9.3"],
 "ev":"7.3 Elabora conclusiones respaldadas por los datos y descarta las que no lo están",
 "ctx":"Situación (1 a 4 oraciones) con contexto cotidiano, de laboratorio escolar o colombiano. (Fuente: … / Datos de ejemplo.)",
 "tabla":[["Encabezado 1","Encabezado 2"],["fila","valor"]],
 "q":"Enunciado de la tarea.",
 "o":["CLAVE (siempre la primera)","distractor","distractor","distractor"],
 "exp":"Por qué la clave es correcta, con cálculo o evidencia; y por qué falla CADA distractor (nombra B, C y D o «la segunda opción»…)."}
```
- `c` ∈ uso | exp | ind y `af` coherente: uso→I1,I2,I3; exp→E1,E2,E3; ind→N1,N2,N3,N4 (tabla de 6.3 del referente).
  Reparte las competencias de forma variada (aprox. 40 % indagación, 35 % explicación, 25 % uso comprensivo).
- `k` componente: «Q» (químico) casi siempre; «B» para biomoléculas si es lo biológico; «CTS» para ambiente, combustibles,
  plásticos, salud y tecnología. `a` ∈ nom | prop | rx (nomenclatura, propiedades, reacciones) según el contenido.
- `g` (opcional): grupo funcional si aplica (alcoholes, aldehidos, cetonas, acidos, esteres, aminas, amidas, nitrilos, eteres,
  alquenos, alquinos, ambos). Omítelo si no aplica.
- `nd`: siempre 4. `curso`: 10 u 11 (el del contenido; la química orgánica del sitio es 11.°, lo básico del carbono 10.°).
- `dba`: arreglo con DBA reales de Ciencias Naturales del MEN (V.1, 2016) que cubren la pregunta, p. ej. `["9.3"]`, `["11.4"]`,
  `["10.3","8.2"]`; usa `["sin"]` si ningún DBA la cubre (isomería geométrica, hibridación, estereoquímica, biomoléculas
  avanzadas…). **Verifica el texto del DBA** en el referente (sec. 2) antes de asignarlo; no asignes un DBA por parecido.
- `ev`: código y texto de la evidencia del Marco (sec. 6.3), p. ej. «8.1 Interpreta datos en texto, gráficas, dibujos, diagramas o
  tablas», «7.2 Decide si los resultados son suficientes y pertinentes», «9.2 Diseña experimentos», «2.1 Reacciones y relaciones
  cuantitativas», «3.2 Modelos químicos…», «1.3 …» según corresponda.
- **Datos**: TODAS llevan `tabla` (matriz de filas, la primera es el encabezado, al menos 3 filas) o `graf`
  (`{tipo:'lin'|'bar',x:[…],y:[…] ó series:[{n,y}],ex:'eje x',ey:'eje y',ymin:0}`). Datos reales con su fuente en el `ctx`
  («fuente: CRC Handbook of Chemistry and Physics», McMurry, Brown, Morrison y Boyd, Carey, Wade, Bruice…) **solo si estás
  seguro del valor**; si lo inventas o lo aproximas, rotúlalo «Datos de ejemplo.» en el `ctx`. Nunca atribuyas a una
  fuente un dato que no recuerdes con certeza. Coma decimal (2,5), unidades con espacio (25 °C), signo menos «−».
- **Nivel 4 real**: no basta leer un valor. Exige una de: concluir de una investigación y descartar conclusiones no
  respaldadas; decidir si la evidencia basta o qué dato falta; diseñar o corregir un experimento (variable que se controla);
  contrastar un modelo con un fenómeno cotidiano; combinar 2 o más variables de la tabla/gráfica con un cálculo o una
  inferencia; evaluar una predicción con los datos. Incluye distractores que nacen de **errores concretos** (confundir
  correlación con causa, usar una sola variable, invertir un cociente, extrapolar, etc.).
- **Distractores**: plausibles, de largo parecido a la clave. **La clave NO debe ser la opción más larga** ni la más detallada.
  Sin «siempre/nunca/solo/todos» que delaten. Una sola respuesta correcta.
- **Fórmulas**: NUNCA con ramas entre paréntesis (nada de CH₃CH(OH)CH₃ ni (CH₃)₃C−OH). Usa fórmula molecular (C₃H₈O) o el
  nombre IUPAC. Subíndices Unicode (₀₁₂₃₄₅₆₇₈₉). Sin emojis. Español de Colombia. Nada del método MDEC (colores de partes).
- Rigor: cada valor numérico y cada clave deben ser químicamente correctos; **resuelve tu propia pregunta a ciegas** antes
  de entregar, y haz los cálculos de la explicación con las cifras de la tabla.
- Nivel acorde con el grado: 10.°–11.° (sin cálculo diferencial ni mecánica cuántica avanzada; pH, equilibrio y
  estequiometría de nivel escolar sí).
- Cada pregunta distinta en situación, representación y tarea: varía tablas, gráficas de barras y de líneas, experimentos,
  contextos colombianos (café, caña, panela, bioetanol, aguardiente, vinagre, lácteos, jabones, plásticos, combustibles).

## Entrega
1. Escribe tu arreglo JSON (UTF-8, válido) en el archivo que te indique la tarea.
2. Corre `node /tmp/claude-0/s/315874800239/scratchpad/lote9/validar.js <tu archivo>` hasta que salga **sin errores** y revisa
   los avisos (corrige los que sean reales).
3. **No modifiques ningún archivo de `/home/user/chromanom`.** Solo escribes tu archivo de salida.
4. Responde con 5 líneas: cuántas preguntas por tema, resumen de competencias y de fuentes reales usadas, y cualquier dato
   del que no estés totalmente seguro (indícalo por número de pregunta, empezando en 0).
