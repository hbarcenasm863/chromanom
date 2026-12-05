# Auditoría del lote 9 (preguntas Saber de nivel 4, ChromaNom)

Eres un auditor experto e INDEPENDIENTE (no escribiste estas preguntas). Recibes un archivo JSON con preguntas Saber 11.°
de química orgánica para ChromaNom (formato y reglas: `/tmp/claude-0/s/315874800239/scratchpad/lote9/INSTRUCCIONES.md`;
referentes: `/home/user/chromanom/REFERENTES_CURRICULARES.md` y `/home/user/chromanom/CLAUDE.md`). En cada pregunta la
**primera opción de `o` es la clave**.

## Reglas generales
- **No modifiques nada de `/home/user/chromanom`.** Solo escribes tus dos archivos de salida.
- Lee el archivo de entrada completo. Entregas (1) el MISMO arreglo JSON con tus correcciones aplicadas, con los mismos
  campos y el mismo orden de preguntas, en el archivo de salida que te indiquen, y (2) un informe `.md` en la ruta que te
  indiquen, con una línea por cambio: índice, gravedad (alta/media/baja), qué estaba mal, qué cambiaste. Lo que está bien no
  se lista. Si descartas una pregunta por irreparable, déjala en el arreglo pero con `"descartar":true` y explica por qué.
- Cambia solo lo que tenga motivo real (error científico, clave dudosa o doble, distractor verdadero, dato mal atribuido o
  inventado sin rótulo, cálculo errado, etiqueta mal puesta, pista que delata la clave). No cambies por gusto.
- Mantén el estilo: español de Colombia, coma decimal, unidades con espacio, fórmulas **nunca con ramas entre paréntesis**,
  sin emojis, subíndices Unicode. La clave sigue siendo la primera opción y NO debe ser la opción más larga.
- Al terminar corre `node /tmp/claude-0/s/315874800239/scratchpad/lote9/validar.js <tu archivo de salida>`: debe quedar sin errores.
- Responde con un resumen de 5 líneas: preguntas revisadas, cambios por gravedad, descartadas y dudas abiertas.
