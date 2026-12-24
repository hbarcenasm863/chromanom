# chromanom

### Accesos del panel docente y modo tarjetas (versión 2.112)

- **Modo tarjetas** (`tarjetas.js`): en las páginas de contenido, cada sección es una tarjeta dentro del tema general; se ve el mazo y se va y viene con «‹ Anterior», «Siguiente ›» o «Todas las tarjetas». «Ver todo seguido» devuelve la página larga (se recuerda en el equipo; también `?vista=todo`). Un enlace con `#sección` abre esa tarjeta y al imprimir sale todo.
- **Accesos del panel docente** (`acceso-docente.js`): `docente.html` puede exigir un código personal que reparte el administrador. Los valida un **script de Apps Script aparte** (`accesos-docentes.gs`, que vive en el repositorio de BioNom y es el mismo para los tres sitios), así que **no hay que tocar ni redesplegar `chromanom-analytics.gs`**. Está **apagado** (`ACTIVO=false`). Para encenderlo, una sola vez: crear el proyecto nuevo con `accesos-docentes.gs`, agregar la propiedad `ADMIN_CLAVE`, implementarlo como aplicación web, pegar su URL `/exec` en `URL_ACCESO` y cambiar `ACTIVO` a `true` (los pasos completos están en el README de BioNom, sección «Accesos del panel docente»; la misma URL sirve en los tres sitios). Después, con **🔑 Soy el administrador** en `docente.html`, crear los códigos de los colegas. Límite: es un sitio estático; el acceso frena a quien entra por el menú, pero no es una caja fuerte.

## Revisar antes de publicar

`node herramientas/revisar-sitio.js` revisa, sin instalar nada, que ninguna página pida un archivo que no existe, que el código no tenga errores de sintaxis y que cada pregunta Saber esté completa.
