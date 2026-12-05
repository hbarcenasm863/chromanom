# Informe de la auditoría Icfes y de datos, lote 9 grupo A (49 preguntas)

Revisadas las 49 preguntas. No se descartó ninguna. El validador queda sin errores y sin avisos.

## Cambios
- #2 (baja): `ev` era 7.2 (decidir si bastan los datos) pero la tarea es concluir de los datos (7.3). Corregido. El distractor D se contradecía solo («no gira porque requiere poca energía»); se reescribió coherente y se ajustó `exp`.
- #8 (baja): la clave empataba con B como la más larga. Se acortó.
- #10 (media): la clave era la única opción sin «porque»; se le agregó la razón y se mantuvo más corta que D.
- #11 (baja): la clave empataba con D como la más larga. Se acortó.
- #13 (media): la clave empataba con B como la más larga (se acortó) y las barras no mostraban valores, necesarios para dividir entre los hidrógenos; se activó `valores:true`.
- #15 (baja): `exp` describía mal el carbocatión («dos grupos alquilo y otro carbono más»); ahora dice carbono central unido a tres grupos alquilo.
- #17 (media): gráfica de barras con eje desde 350, que distorsiona; ahora desde 0 con valores sobre las barras para poder calcular las diferencias (16, 10 y 9).
- #22 (baja): opciones C y D con absolutos que delatan («Cualquier», «y no de otros factores»); reescritas.
- #23 (media): la gráfica de líneas no deja leer los aumentos (33, 29, 28) que separan la clave de B; se agregaron los cuatro valores al `ctx`.
- #28 (media): `ev` 5.7 (cambios en el entorno) no correspondía a ubicar una fracción por intervalo de ebullición. Cambiado a 5.6 y componente `k` a Q.
- #29 (media): era E3/1.2 (efectos de una tecnología) pero la tarea explica el cambio químico y la propiedad. Cambiado a exp, E2, 3.2.
- #31 (media): el enunciado evalúa una afirmación del grupo contra una tabla: es indagación. Cambiado a ind, N2, 7.3.
- #38 (baja): barras sin valores; se activó `valores:true` (son números enteros que hay que sumar).
- #40 (baja): error de redondeo en `exp` (890/16,0 = 55,6, no 55,5); frase confusa del distractor C aclarada; «en cualquier unidad» eliminado de B; clave acortada (era la más larga).
- #43 (media): `ev` 5.7 no correspondía. La tarea interpreta una tabla y decide si una muestra cumple un requisito: ind, N4, 8.1.
- #46 (alta): datos mezclados. 3 509 kJ/mol es del pentano líquido y 3 492 no coincide con ningún valor; con ambos en fase gaseosa son 3 536 y 3 514 kJ/mol (diferencia 22, no 17). Se corrigió la tabla, se rotuló la fase en el `ctx` y se ajustó `exp`. La conclusión (el ramificado es más estable) no cambia.

## Hallazgos de baja exigencia (nivel real 3; no se pudo subir sin cambiar los datos)
#1, #6, #34, #39 (aplicar una regla o contar a partir de una tabla), #19 y #28 (leer y comparar valores). Se dejan con `nd` 4.

## Dudas abiertas
- #25: el patrón de octano compara compuestos de 7 y 8 carbonos (la ramificación va mezclada con la longitud); el de cetano sí controla el número de carbonos. La clave se sostiene con los dos patrones juntos, pero es la menos limpia del grupo.
- #36: el diseño A varía el volumen; se justifica en `exp` (propiedad intensiva), pero un evaluador estricto podría querer volúmenes iguales.
- #9, #16: la fuente CRC para ángulos medidos y solubilidades no se pudo verificar al detalle; los valores son coherentes con la literatura.
- Los `ev` de #12, #20 (I2 4.8) y #32 (E2 3.2 aplicado a una regla de nomenclatura) son aceptables pero no ideales; no se tocaron.
