// ChromaNom Service Worker — v32.2
// Páginas HTML: red primero (siempre la versión más reciente si hay conexión).
// JS y CSS: red primero. Íconos y fuentes: stale-while-revalidate (rápido y se
// autoactualiza en segundo plano). Todo funciona offline como respaldo.

const CACHE = 'chromanom-v175';
const FONT_CACHE = 'chromanom-fonts-v1';

const ASSETS = [
  './',
  './index.html',
  './teoria.html',
  './grupos.html',
  './reacciones.html',
  './juego.html',
  './generador.html',
  './referencia.html',
  './guias.html',
  './isomeria.html',
  './carbono.html',
  './tipos-carbono.html',
  './cadenas.html',
  './fundamentos.js',
  './mdec-moleculas.js',
  './mdec-saber.js',
  './cadmapa.js',
  './temas-extra.js',
  './temas-11.js',
  './fase4.css',
  './fase4.js',
  './sim4.js',
  './pantalla.js',
  './fotos.js',
  './fotos-datos.js',
  './simx.js',
  './laboratorio.html',
  './seguridad.html',
  './identificar.html',
  './temas-lab.js',
  './three.min.js',
  './videos.js',
  './videos-datos.js',
  './video/tipos-de-carbono.webp',
  './video/refinar-petroleo.webp',
  './video/identificar-grupos-funcionales.webp',
  './video/como-limpia-el-jabon.webp',
  './video/hibridacion-carbono.webp',
  './video/indice-deficiencia-hidrogeno.webp',
  './video/moleculas-en-espejo.webp',
  './video/armar-un-nombre-mdec.webp',
  './video/nombrar-con-mdec.webp',
  './video/electrones-del-benceno.webp',
  './video/tipos-de-isomeros.webp',
  './video/tipos-de-cadena-carbonada.webp',
  './video/por-que-hierven-antes.webp',
  './video/como-reconocer-un-grupo-funcional.webp',
  './video/adicion-sustitucion-eliminacion.webp',
  './video/condensacion-e-hidrolisis.webp',
  './lab3d.js',
  './lab3d-mas.js',
  './lab3d-sonido.js',
  './lab3d-practicas.js',
  './lab3d-practicas2.js',
  './lab3d-particulas.js',
  './lab3d.glb',
  './lab/cromatografia.webp',
  './lab/extraccion.webp',
  './lab/fusion.webp',
  './lab/fermentacion.webp',
  './lab/acidos.webp',
  './lab/biomoleculas.webp',
  './lab/carbono.webp',
  './lab/destilacion.webp',
  './lab/esterificacion.webp',
  './lab/insaturaciones.webp',
  './lab/jabon.webp',
  './lab/lucas.webp',
  './lab/plasticos.webp',
  './lab/polarimetro.webp',
  './lab/tollens.webp',
  './r3d.js',
  './img/r3d/arnt-b.webp',
  './img/r3d/arnt-s.webp',
  './img/r3d/bombillo_off.webp',
  './img/r3d/bombillo_on.webp',
  './img/r3d/capsula-b.webp',
  './img/r3d/capsula-s.webp',
  './img/r3d/desnaturalizada-b.webp',
  './img/r3d/desnaturalizada-s.webp',
  './img/r3d/enzima-b.webp',
  './img/r3d/enzima-s.webp',
  './img/r3d/esfera-b.webp',
  './img/r3d/esfera-s.webp',
  './img/r3d/grumo-b.webp',
  './img/r3d/grumo-s.webp',
  './img/r3d/horno.webp',
  './img/r3d/llama.webp',
  './img/r3d/llama_azul.webp',
  './img/r3d/marco.webp',
  './img/r3d/matraz.webp',
  './img/r3d/placa-b.webp',
  './img/r3d/placa-s.webp',
  './img/r3d/ribo_mayor-b.webp',
  './img/r3d/ribo_mayor-s.webp',
  './img/r3d/ribo_menor-b.webp',
  './img/r3d/ribo_menor-s.webp',
  './img/r3d/sol.webp',
  './img/r3d/tanque.webp',
  './img/r3d/tela.webp',
  './img/r3d/torre.webp',
  './img/r3d/tubo_ensayo.webp',
  './img/r3d/vara-b.webp',
  './img/r3d/vara-s.webp',
  './img/r3d/vaso.webp',
  './img/r3d/vaso_alto.webp',
  './img/r3d/vaso_ancho.webp',
  './claves.js',
  './rxn-anim.js',
  './rxna-1.js',
  './rxna-2.js',
  './rxna-3.js',
  './rxna-4.js',
  './rxnvideo.js',
  './rxnvideo-datos.js',
  './rxnv-a.js',
  './rxnv-b.js',
  './rxnv-c.js',
  './rxnv-d.js',
  './rxnv-e.js',
  './rxnv-f.js',
  './rxnv-g.js',
  './orbitales.html',
  './moleculas3d.html',
  './mol3d.js',
  './mol3d-embed.js',
  './mol3d-datos.js',
  './propiedades.html',
  './biomoleculas.html',
  './ambiente.html',
  './fundamentos.css',
  './narracion.js',
  './laberinto.js',
  './crucigrama.js',
  './ahorcado.js',
  './ahorcado-datos.js',
  './retos.js',
  './sopa.js',
  './extras.js',
  './actividades.css',
  './docente.html',
  './docente-datos.js',
  './revision-ref.js',
  './banco-sel.js',
  './contador.js',
  './banco-sel-cfg.js',
  './referentes-men.js',
  './docente-app.js',
  './saber-icfes.js',
  './icfes-datos.js',
  './saber-juego.js',
  './fx-libro.js',
  './icons/marca-agua.png',
  './manifest.json',
  './logo-chromanom.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-180.png',
  './pwa-install.js',
  './text-zoom.js',
  './site-ui.js',
  './tarjetas.js','./acceso-docente.js',
  './calidad.js',
  './citar.html',
  './favicon.ico',
  './icons/favicon-32.png',
  './chromanom.css',
  './fondo-moleculas.svg'
];

// Instalar: guardar todos los archivos en caché.
// OJO: NO se llama self.skipWaiting() aquí. pwa-install.js muestra un banner
// "Nueva versión disponible" y solo llama skipWaiting() (vía postMessage,
// ver el listener 'message' más abajo) cuando el usuario pulsa "Actualizar".
// Antes se llamaba aquí de forma incondicional, así que el SW nuevo tomaba
// control solo, disparaba 'controllerchange' y forzaba location.reload() en
// pwa-install.js sin que nadie lo pidiera — si un estudiante estaba a mitad
// de una partida cuando se publicaba una versión nueva, la página se
// recargaba sola y perdía el progreso del ejercicio.
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS))
  );
});

// Permite que pwa-install.js difiera la activación hasta que el usuario
// pulse "Actualizar" en el banner (worker.postMessage('SKIP_WAITING')).
self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

// Activar: borrar cachés antiguas (mantener fuentes)
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE && k !== FONT_CACHE)
          .map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// Fetch
self.addEventListener('fetch', e => {
  const url = e.request.url;

  // No interceptar requests a Google Apps Script (analytics)
  if (url.includes('script.google.com')) return;

  // Los videos van directo a internet: pesan mucho para guardarlos y el
  // celular los pide por partes (respuestas 206), que la caché no maneja.
  if (/\.mp4(\?|$)/.test(url)) return;

  // Google Fonts: stale-while-revalidate
  if (url.includes('fonts.googleapis.com') || url.includes('fonts.gstatic.com')) {
    e.respondWith(
      caches.open(FONT_CACHE).then(cache =>
        cache.match(e.request).then(cached => {
          const networkFetch = fetch(e.request).then(response => {
            if (response && response.status === 200) {
              cache.put(e.request, response.clone());
            }
            return response;
          }).catch(() => cached); // sin red → devuelve caché aunque no esté
          return cached || networkFetch;
        })
      )
    );
    return;
  }

  if (!url.startsWith(self.location.origin)) return;

  // Navegación a páginas HTML: red primero, para que los cambios recientes
  // lleguen de inmediato con conexión; si falla (sin red) usa el caché.
  const isNavigation = e.request.mode === 'navigate' ||
    (e.request.method === 'GET' && e.request.headers.get('accept')?.includes('text/html'));
  if (isNavigation) {
    e.respondWith(
      fetch(e.request).then(response => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return response;
      }).catch(() => caches.match(e.request).then(cached => cached || caches.match('./index.html')))
    );
    return;
  }

  // JS y CSS: red primero (como las páginas), para que el código y los
  // estilos nuevos lleguen de inmediato junto con el HTML nuevo. Antes eran
  // stale-while-revalidate y un celular podía combinar un extras.js nuevo
  // con un actividades.css viejo: el mapa conceptual se imprimía como texto
  // suelto. Sin red, se usa la copia guardada (con o sin «?v=» en la URL).
  const ruta = new URL(url).pathname;
  if (/\.(js|css)$/.test(ruta)) {
    e.respondWith(
      fetch(e.request).then(response => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return response;
      }).catch(() => caches.match(e.request).then(cached => cached || caches.match(e.request, {ignoreSearch: true})))
    );
    return;
  }

  // Lo demás (íconos, imágenes): stale-while-revalidate — responde rápido
  // desde caché y actualiza en segundo plano para la próxima visita.
  e.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(e.request).then(cached => {
        const networkFetch = fetch(e.request).then(response => {
          if (response && response.status === 200 && response.type === 'basic') {
            cache.put(e.request, response.clone());
          }
          return response;
        }).catch(() => cached);
        return cached || networkFetch;
      })
    )
  );
});
