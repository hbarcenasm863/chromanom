# Auditoría MEN – lote 9 ChromaNom (cuadernillos 10.° y 11.°), 4 preguntas

Revisadas contra REFERENTES_CURRICULARES.md y banco-sel-cfg.js; formato `dba` (lista) y `curso` como en el banco de ChromaNom (revision-ref.js). Duplicados: grep de «gas natural», «longitud», «propano», carbón, «tipo de reacción» y similitud sobre docente-datos.js e icfes-datos.js: ninguna repetida (solo menciones del gas natural en teoría y otras preguntas distintas).

Problema común: las tres de cuadernillo 10.° traían `dba:['11.4']` con `curso:10`, y el curso no puede ser menor que el grado del DBA. Se conserva el curso del cuadernillo y se cambia el DBA a uno de grado menor o igual que lo que la tarea realmente evalúa (el 11.4 trata de reacciones orgánicas, nomenclatura y pruebas químicas; ninguna de las tres lo pide).

1. cn10-9 (alcanos, gráfica de la composición del gas natural): 11.4 -> **6.3** (mezcla de gases de hidrocarburos), curso 10. Es una tarea de representar datos (competencia de indagación); ningún DBA nombra graficar. Si el docente prefiere dejarla con la herencia del tema (alcanos = 11.4), debe subir el curso a 11. Media.
2. cn10-13 (carbono, longitud de enlaces C-C, C=C, C-O, C=O, C-N, C=N): 11.4 -> **8.2** (tipo de enlace y predicción de propiedades por el enlace), curso 10. Es coherente con la tabla del tema `carbono` (10.3 y 8.2). Media.
3. cn10-70 (reacciones, combustión del propano): 11.4 -> **10.3** (mecanismos de reacción: redox, descomposición; ecuaciones), curso 10. Baja: la clasificación síntesis, descomposición, sustitución y combustión es de 10.°. Además se quitó «Figura rehecha.» de `fuente` porque no trae figura.
4. cn11-48 (ambiente, formación del carbón): 'sin' se confirma, curso 11. El material de origen del carbón no está en las evidencias del 11.5 (visión sistémica del calentamiento global y la minería); queda como apoyo del tema `ambiente` (11.5). Baja.

Tema y vocabulario: temas correctos; vocabulario de 10.° y 11.° (hidrocarburos, enlace sencillo y doble, combustión, combustible fósil). Fórmulas sin paréntesis (CH₄, C₃H₈, C₄H₁₀). El método MDEC no interviene aquí. Las cuatro conservan `orig`, `fuente`, `k`, `c`, `af`.
