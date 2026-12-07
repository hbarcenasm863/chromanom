# chromanom

### Accesos del panel docente y modo tarjetas (versión 2.112)

- **Modo tarjetas** (`tarjetas.js`): en las páginas de contenido, cada sección es una tarjeta dentro del tema general; se ve el mazo y se va y viene con «‹ Anterior», «Siguiente ›» o «Todas las tarjetas». «Ver todo seguido» devuelve la página larga (se recuerda en el equipo; también `?vista=todo`). Un enlace con `#sección` abre esa tarjeta y al imprimir sale todo.
- **Accesos del panel docente** (`acceso-docente.js`): `docente.html` puede exigir un código personal que reparte el administrador. Está **apagado** (`ACTIVO=false`) y ya trae la URL del Apps Script del Modo Estudiante. Para encenderlo:
  1. Copiar `chromanom-analytics.gs` al editor de Apps Script y **crear una nueva versión** de la implementación. Después de esto, probar que el Modo Estudiante sigue funcionando.
  2. Configuración del proyecto → Propiedades de la secuencia de comandos → agregar `ADMIN_CLAVE` con la clave de administrador (no va en el repositorio).
  3. En `acceso-docente.js` cambiar `ACTIVO` a `true` y subir a `main`. **No encender antes del paso 1**: sin el script nuevo, nadie podría entrar al panel.
  4. Abrir `docente.html`, tocar **🔑 Soy el administrador**, escribir la clave y crear un código por colega (con vigencia opcional). Se puede revocar o borrar desde la misma pantalla, o editando la hoja «Docentes» del Google Sheets.
  Tras 6 claves de administrador equivocadas, el administrador queda bloqueado 15 minutos. Límite: es un sitio estático; el acceso frena a quien entra por el menú, pero no es una caja fuerte (los archivos de preguntas son públicos).
