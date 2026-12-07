// ============================================================
//  Chromanom — Apps Script Analytics
//  Desplegar como: Aplicación web → Cualquier usuario
//  Método de acceso: Cualquier persona
// ============================================================

const SPREADSHEET_NAME = 'Chromanom — Registro de estudiantes';
const SHEET_REGISTRO   = 'Registro';
const SHEET_STATS      = 'Estadísticas';
const SHEET_ESTUDIANTES = 'Estudiantes';
const SHEET_PREMIO     = 'Premio 1000 preguntas';
const SHEET_CIERRES    = 'Cierres inesperados';

// ── Cabeceras del Registro ──────────────────────────────────
// Errores Build/Rxnq van AL FINAL (no intercalados con Errores Write) para
// no correr el índice de las columnas siguientes — updateTopicStats() y
// otras funciones leen columnas de Registro por posición fija (r[15],
// r[16], etc.), y moverlas habría exigido re-numerar todas esas lecturas.
const HEADERS = [
  'Timestamp','Fecha','Hora','Nombre','Curso','Nivel','Sesión',
  'Correctas','Total','% Acierto',
  'Errores MC','Errores Drag','Errores ID','Errores Write',
  'Tiempo agotado',
  'Errores por tema','Aciertos por tema','Moléculas falladas',
  'Trigger',
  'Errores Build','Errores Rxnq',
  'Nivel (clave)'
];

// ── Nota de juego (0-5) por periodo ─────────────────────────
// Los cursos ingresan 2 veces por semana; se espera que cada estudiante
// juegue SESIONES_ESPERADAS veces entre FECHA_INICIO_PERIODO y
// FECHA_FIN_PERIODO. La nota pondera por PREGUNTAS respondidas, no por
// sesiones (ver calcularNotaJuego_ más abajo) — una práctica corta de 3
// preguntas al 100% no debe pesar igual que una sesión completa de 20
// preguntas al 100%. Para cambiar de periodo (siguiente corte), solo hay
// que editar estas tres constantes.
const FECHA_INICIO_PERIODO = '2026-08-10';
const FECHA_FIN_PERIODO    = '2026-10-30';
const SESIONES_ESPERADAS   = 22;
// Tamaño estándar de una sesión (ver "const n=Math.min(pool.length,20)" en
// juego.html) — se usa para penalizar las sesiones que le falten a un
// estudiante para llegar a SESIONES_ESPERADAS (ver calcularNotaJuego_).
const PREGUNTAS_POR_SESION = 20;

// ── Meta del "reto de la coordinación" (premio por 1.000 preguntas) ────
// El aviso del reto ya no vive en juego.html (se quitó del modal de
// bienvenida), pero el premio en sí lo sigue entregando la coordinación
// por fuera del juego — ver updatePremioSheet_() más abajo, que arma la
// hoja "Premio 1000 preguntas" con quién llegó primero a la meta.
const PREGUNTAS_META_PREMIO = 1000;

// ── Categorías de práctica "por grupo" (desglose adicional en Estadísticas) ──
// Las mismas claves de nivel que usa juego.html en NIVEL_TOPICS/openLevelModal,
// para clasificar de forma confiable las prácticas cortas por grupo funcional
// individual, por familia en el Constructor Molecular, o por grupo de
// reacciones — sin depender del nombre bonito que ve el estudiante (columna
// "Nivel"), que es más frágil si cambia la redacción de una etiqueta.
const GRUPO_FUNCIONAL_KEYS = ['alcanos','alquenos','alquinos','alcoholes','cetonas','aldehidos','acidos','esteres','eteres','amidas','nitrilos','aminas','benceno','haluros','polifuncionales'];
const CONSTRUCTOR_FAMILIA_KEYS = ['constructor_alcanos','constructor_alquenos','constructor_alquinos','constructor_alcoholes','constructor_aldehidos','constructor_cetonas','constructor_acidos','constructor_esteres','constructor_eteres','constructor_amidas','constructor_nitrilos','constructor_aminas','constructor_aromaticos'];
const REACCIONES_GRUPO_KEYS = ['rxn_hc','rxn_alcanos','rxn_alquenos','rxn_alquinos','rxn_aromaticos','rxn_halogenuros','rxn_alcoholes','rxn_aminas','rxn_carbonilo','rxn_acidos','rxn_derivados'];

// ── Paleta de colores ───────────────────────────────────────
const COLOR = {
  header  : '#1a1a2e',
  hText   : '#ffffff',
  green   : '#d9ead3',  // ≥ 90 %
  blue    : '#cfe2f3',  // 70–89 %
  yellow  : '#fff2cc',  // 50–69 %
  red     : '#fce8e6',  // < 50 %
  altRow  : '#f8f9fa',
  border  : '#cccccc',
};

// ── Punto de entrada HTTP POST ──────────────────────────────
// OJO: ya NO llama updateStats() en cada envío. Antes recalculaba TODAS
// las hojas de Estadísticas (por estudiante, por tema, y una por curso)
// en cada partida — con una clase completa jugando a la vez, eso saturaba
// la ejecución del script y provocaba errores de envío ("puede haber
// error en la URL de Apps Script") que en realidad eran timeouts/fallos
// por sobrecarga, no un problema de la URL. Guardar la fila (appendRow)
// es rápido y sigue pasando al instante; el recálculo pesado de
// Estadísticas lo hace ahora solo el disparador automático cada 30 min
// (ver actualizarEstadisticasAutomatico) o recalcularAhora() manualmente.
//
// appendRow() y updateStats() comparten el mismo LockService (ver más
// abajo) para no chocar entre sí, pero eso significa que un envío de
// partida puede quedar esperando detrás de un recálculo largo de
// Estadísticas que esté en curso, o detrás de otros estudiantes enviando
// al mismo tiempo. Si esa espera se agota (o Google devuelve su error
// transitorio de cuota "Too many simultaneous invocations: Spreadsheets"),
// reintentamos aquí varias veces con una pausa creciente y aleatoria
// (jitter) antes de rendirnos.
//
// El jitter es clave con un curso completo enviando a la vez: sin él,
// todos los intentos que fallan al mismo tiempo esperan exactamente el
// mismo tiempo fijo y vuelven a chocar juntos en el siguiente intento
// ("efecto manada"); con una pausa aleatoria se reparten en el tiempo y
// se destraban solos. En el peor caso (6 intentos, esperando hasta 15s
// por el lock en cada uno, más las pausas entre intentos) esto tarda
// como mucho ~2 minutos, muy por debajo del límite de ejecución de
// Apps Script (6 minutos) — así un tropiezo momentáneo de la hoja no le
// llega al estudiante como un error real.
function doPost(e) {
  try {
    const raw  = e.postData ? e.postData.contents : '{}';
    const data = JSON.parse(raw);
    // Administración de accesos del panel docente (no es un resultado de juego).
    if (data && data.accion === 'adminDocentes') return responderAdminDocentes_(data);

    const INTENTOS = 6;
    let ultimoError;
    for (let intento = 0; intento < INTENTOS; intento++) {
      try {
        // getOrCreateSpreadsheet() TAMBIÉN va dentro del bucle de reintentos,
        // no solo appendRow(): es una llamada al servicio de Spreadsheets
        // igual que las demás, y por eso puede toparse con el mismo error
        // transitorio de cuota. Dejarla afuera (como estaba antes) significa
        // que un solo tropiezo ahí se le devuelve al estudiante como error
        // real, sin ninguno de los reintentos que sí protegen a appendRow().
        const ss = getOrCreateSpreadsheet();
        appendRow(ss, data);
        ultimoError = null;
        break;
      } catch (err) {
        ultimoError = err;
        if (intento < INTENTOS - 1) {
          const base   = 1200 * Math.pow(1.7, intento);
          const jitter = Math.random() * 1000;
          Utilities.sleep(Math.min(base + jitter, 8000));
        }
      }
    }
    if (ultimoError) throw ultimoError;

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ═════════════════════════════════════════════════════════════════
// ACCESO AL PANEL DOCENTE — códigos personales repartidos por el administrador
// ═════════════════════════════════════════════════════════════════
const DOCENTES_HEADERS = ['Código', 'Nombre', 'Estado', 'Creado', 'Vence', 'Último ingreso', 'Ingresos'];
const DOC_COL = { CODIGO: 1, NOMBRE: 2, ESTADO: 3, CREADO: 4, VENCE: 5, ULTIMO: 6, INGRESOS: 7 };
// Sin 0/O, 1/I/L ni B/8 para que nadie confunda al copiar el código a mano.
const DOC_ALFABETO = 'ACDEFGHJKMNPQRTUVWXYZ2345679';
const ADMIN_MAX_FALLOS = 6;
const ADMIN_BLOQUEO_SEG = 900; // 15 minutos

function obtenerHojaDocentes_(ss) {
  let sh = ss.getSheetByName('Docentes');
  if (!sh) {
    sh = ss.insertSheet('Docentes');
    sh.getRange(1, 1, 1, DOCENTES_HEADERS.length).setValues([DOCENTES_HEADERS])
      .setBackground('#14532d').setFontColor('#ffffff').setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setColumnWidth(1, 120);
    sh.setColumnWidth(2, 260);
    sh.setColumnWidth(3, 90);
    sh.getRange(2, DOC_COL.CODIGO, 998, 1).setNumberFormat('@'); // el código siempre es texto
  }
  return sh;
}

// Deja el código en su forma canónica: mayúsculas y sin espacios ni guiones.
function normalizarCodigoDoc_(c) {
  return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}
function formatearCodigoDoc_(c) {
  const n = normalizarCodigoDoc_(c);
  return n.length === 8 ? n.slice(0, 4) + '-' + n.slice(4) : n;
}
function generarCodigoDoc_() {
  const bytes = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  let out = '';
  for (let i = 0; i < 8; i++) {
    out += DOC_ALFABETO.charAt(parseInt(bytes.substr(i * 2, 2), 16) % DOC_ALFABETO.length);
  }
  return out;
}
function fechaIso_(v) {
  if (!v) return '';
  const d = (v instanceof Date) ? v : new Date(v);
  return isNaN(d.getTime()) ? '' : Utilities.formatDate(d, ZONA_HORARIA, 'yyyy-MM-dd');
}
function docenteVigente_(fila) {
  if (String(fila[DOC_COL.ESTADO - 1]).trim().toLowerCase() !== 'activo') return false;
  const vence = fila[DOC_COL.VENCE - 1];
  if (!vence) return true;
  const d = (vence instanceof Date) ? vence : new Date(vence);
  if (isNaN(d.getTime())) return true;
  d.setHours(23, 59, 59, 999); // vale todo el día de vencimiento
  return d.getTime() >= Date.now();
}

// GET ?accion=docenteLogin&codigo=ABCD-2345 — lo llama acceso-docente.js
function responderDocenteLogin_(e) {
  const codigo = normalizarCodigoDoc_(e && e.parameter && e.parameter.codigo);
  if (codigo.length < 4) return jsonOut_({ ok: true, valido: false });
  try {
    const ss = getOrCreateSpreadsheet();
    const sh = obtenerHojaDocentes_(ss);
    if (sh.getLastRow() < 2) return jsonOut_({ ok: true, valido: false });
    const datos = sh.getRange(2, 1, sh.getLastRow() - 1, DOCENTES_HEADERS.length).getValues();
    for (let i = 0; i < datos.length; i++) {
      if (normalizarCodigoDoc_(datos[i][0]) !== codigo) continue;
      if (!docenteVigente_(datos[i])) return jsonOut_({ ok: true, valido: false, motivo: 'inactivo' });
      // Anota el ingreso (si el candado está ocupado se omite: no es crítico).
      const lock = LockService.getScriptLock();
      if (lock.tryLock(2000)) {
        try {
          const fila = i + 2;
          sh.getRange(fila, DOC_COL.ULTIMO).setValue(new Date());
          sh.getRange(fila, DOC_COL.INGRESOS).setValue((Number(datos[i][DOC_COL.INGRESOS - 1]) || 0) + 1);
        } finally { lock.releaseLock(); }
      }
      return jsonOut_({ ok: true, valido: true, nombre: String(datos[i][DOC_COL.NOMBRE - 1] || '') });
    }
    return jsonOut_({ ok: true, valido: false });
  } catch (err) {
    Logger.log('responderDocenteLogin_: ' + err);
    return jsonOut_({ ok: false, error: String((err && err.message) || err) });
  }
}

// POST {accion:'adminDocentes', clave, op, …} — administración de los códigos
function responderAdminDocentes_(d) {
  const cache = CacheService.getScriptCache();
  const fallos = Number(cache.get('admin_fallos') || 0);
  if (fallos >= ADMIN_MAX_FALLOS) return jsonOut_({ ok: false, error: 'bloqueado', espera: Math.round(ADMIN_BLOQUEO_SEG / 60) });

  const real = PropertiesService.getScriptProperties().getProperty('ADMIN_CLAVE');
  if (!real) return jsonOut_({ ok: false, error: 'sin_clave_admin' });
  const dada = String(d.clave || '');
  // comparación que no se corta en la primera diferencia
  let dif = real.length ^ dada.length;
  for (let i = 0; i < Math.max(real.length, dada.length); i++) dif |= (real.charCodeAt(i) || 0) ^ (dada.charCodeAt(i) || 0);
  if (dif !== 0) {
    cache.put('admin_fallos', String(fallos + 1), ADMIN_BLOQUEO_SEG);
    return jsonOut_({ ok: false, error: 'clave_incorrecta', restantes: Math.max(0, ADMIN_MAX_FALLOS - fallos - 1) });
  }
  cache.remove('admin_fallos');

  const lock = LockService.getScriptLock();
  try { lock.waitLock(8000); } catch (err) { return jsonOut_({ ok: false, error: 'ocupado' }); }
  try {
    const ss = getOrCreateSpreadsheet();
    const sh = obtenerHojaDocentes_(ss);
    const leer = () => (sh.getLastRow() < 2 ? [] : sh.getRange(2, 1, sh.getLastRow() - 1, DOCENTES_HEADERS.length).getValues());
    const buscar = (datos, codigo) => {
      const c = normalizarCodigoDoc_(codigo);
      for (let i = 0; i < datos.length; i++) if (normalizarCodigoDoc_(datos[i][0]) === c) return i;
      return -1;
    };
    const op = String(d.op || 'listar');

    if (op === 'crear') {
      const nombre = String(d.nombre || '').trim().slice(0, 80);
      if (!nombre) return jsonOut_({ ok: false, error: 'falta_nombre' });
      const datos = leer();
      let codigo = normalizarCodigoDoc_(d.codigo);
      if (codigo) {
        if (codigo.length < 6) return jsonOut_({ ok: false, error: 'codigo_corto' });
        if (buscar(datos, codigo) >= 0) return jsonOut_({ ok: false, error: 'codigo_repetido' });
      } else {
        do { codigo = generarCodigoDoc_(); } while (buscar(datos, codigo) >= 0);
      }
      const dias = Math.floor(Number(d.dias) || 0);
      const vence = dias > 0 ? new Date(Date.now() + dias * 86400000) : '';
      const fila = sh.getLastRow() + 1;
      sh.getRange(fila, DOC_COL.CODIGO).setNumberFormat('@');
      sh.getRange(fila, 1, 1, DOCENTES_HEADERS.length).setValues([[formatearCodigoDoc_(codigo), nombre, 'activo', new Date(), vence, '', 0]]);
      return jsonOut_({ ok: true, codigo: formatearCodigoDoc_(codigo), nombre: nombre, vence: fechaIso_(vence) });
    }

    if (op === 'estado' || op === 'eliminar') {
      const datos = leer();
      const i = buscar(datos, d.codigo);
      if (i < 0) return jsonOut_({ ok: false, error: 'no_existe' });
      if (op === 'eliminar') sh.deleteRow(i + 2);
      else sh.getRange(i + 2, DOC_COL.ESTADO).setValue(d.estado === 'activo' ? 'activo' : 'revocado');
    }

    // listar (y respuesta de las demás operaciones)
    const lista = leer().map(f => ({
      codigo: formatearCodigoDoc_(f[0]), nombre: String(f[1] || ''), estado: String(f[2] || '').toLowerCase(),
      vigente: docenteVigente_(f), creado: fechaIso_(f[3]), vence: fechaIso_(f[4]), ultimo: fechaIso_(f[5]), ingresos: Number(f[6]) || 0
    }));
    return jsonOut_({ ok: true, docentes: lista });
  } catch (err) {
    Logger.log('responderAdminDocentes_: ' + err);
    return jsonOut_({ ok: false, error: String((err && err.message) || err) });
  } finally {
    lock.releaseLock();
  }
}

// Atajo para el editor de Apps Script (▶ Ejecutar): crea un código de docente y
// lo muestra en el registro de ejecución, sin usar la página. Cambie el nombre.
function crearDocenteDesdeEditor() {
  const nombre = 'Nombre del docente'; // ← cámbielo antes de ejecutar
  const ss = getOrCreateSpreadsheet();
  const sh = obtenerHojaDocentes_(ss);
  const codigo = generarCodigoDoc_();
  const fila = sh.getLastRow() + 1;
  sh.getRange(fila, DOC_COL.CODIGO).setNumberFormat('@');
  sh.getRange(fila, 1, 1, DOCENTES_HEADERS.length).setValues([[formatearCodigoDoc_(codigo), nombre, 'activo', new Date(), '', '', 0]]);
  Logger.log('Código de «' + nombre + '»: ' + formatearCodigoDoc_(codigo));
}

// ── Marca de versión del código, para verificar que el despliegue web ──
// esté sirviendo esta versión y no una anterior. Súbela cada vez que
// cambies el código y vuelvas a implementar. Ver doGet() más abajo.
const BUILD_TAG = '2026-12-07-accesos-panel-docente';

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── Punto de entrada HTTP GET ────────────────────────────────
// Además del diagnóstico de siempre, atiende ?accion=progreso&nombre=...&curso=...
// para que juego.html muestre al estudiante, apenas entra con su código,
// cuántas sesiones lleva jugadas, cuántas preguntas ha respondido y su %
// de acierto — así puede hacer seguimiento de su propio avance.
//
// Lee de la hoja "Estadísticas" (ya calculada por el disparador automático
// cada 30 min), NO recalcula nada al vuelo: recalcular en cada consulta
// competiría por el mismo LockService que usan appendRow()/updateStats()
// y volvería a arriesgar el mismo tipo de sobrecarga que ya causó errores
// de envío con varios estudiantes jugando a la vez. El dato puede tener
// hasta ~30 min de rezago, aceptable para un resumen de "cómo voy".
function doGet(e) {
  if (e && e.parameter && e.parameter.accion === 'docenteLogin') {
    return responderDocenteLogin_(e);
  }
  if (e && e.parameter && e.parameter.accion === 'progreso') {
    return handleProgreso_(e);
  }
  if (e && e.parameter && e.parameter.accion === 'estudiante') {
    return handleEstudiante_(e);
  }
  if (e && e.parameter && e.parameter.accion === 'cierre') {
    return handleCierre_(e);
  }
  return ContentService
    .createTextOutput('Chromanom Analytics — activo ✓ (build ' + BUILD_TAG + ')')
    .setMimeType(ContentService.MimeType.TEXT);
}

// ── ?accion=cierre: el navegador cerró el juego en plena partida ──
// juego.html lo envía la siguiente vez que el estudiante abre el juego,
// cuando detecta que la partida anterior terminó de golpe (típico de
// Safari en iPhone: "Se produjo un problema con esta página web…"). Va a
// una hoja aparte, "Cierres inesperados", para no mezclarlo con
// "Registro" ni con las estadísticas. Sin lock: es una fila suelta en otra
// hoja y no debe competir con appendRow()/updateStats().
function handleCierre_(e) {
  try {
    const p = e.parameter;
    const ss = getOrCreateSpreadsheet();
    let sh = ss.getSheetByName(SHEET_CIERRES);
    if (!sh) {
      sh = ss.insertSheet(SHEET_CIERRES);
      sh.appendRow(['Recibido', 'Nombre', 'Curso', 'Código', 'Nivel', 'Pregunta',
        'Tipo de pregunta', 'Tema', 'Molécula / reacción', 'Cómo se cerró',
        'Minutos jugando', 'Minutos hasta reabrir', 'Celular / navegador', 'Sesión']);
      sh.getRange(1, 1, 1, 14).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
    const txt = v => String(v || '').slice(0, 300);
    sh.appendRow([new Date(), txt(p.nombre), txt(p.curso), txt(p.codigo), txt(p.nivel),
      txt(p.pregunta), txt(p.tipo), txt(p.tema), txt(p.molecula), txt(p.como),
      Number(p.minutos_jugando) || 0, Number(p.minutos_hasta_reabrir) || 0,
      txt(p.celular), txt(p.sesion)]);
    return jsonOut_({ ok: true });
  } catch (err) {
    return jsonOut_({ ok: false, error: err.message });
  }
}

// Zona horaria fija de Bogotá. No se usa Session.getScriptTimeZone() porque
// esa depende de la configuración del PROYECTO de Apps Script (Configuración
// del proyecto → Zona horaria), que es independiente de la zona horaria de
// la HOJA de cálculo (Archivo → Configuración) — si cualquiera de las dos
// queda mal configurada (o se resetea sola, como pasó), las horas quedan en
// UTC/Pacífico en vez de Bogotá sin que el código lo note. Fijarla aquí como
// constante saca esa dependencia de la ecuación.
const ZONA_HORARIA = 'America/Bogota';

// ── Obtiene o crea el spreadsheet ──────────────────────────
// OJO: esta función corre en CADA doPost/doGet (varias veces por segundo
// con una clase completa jugando), así que solo hace las llamadas mínimas
// indispensables al servicio de Spreadsheets. El chequeo/corrección de
// zona horaria (defensivo, por si se desconfigura sola) NO va aquí — se
// hizo antes y esas dos llamadas extra por request sumaban justo al tipo
// de saturación que causó errores de envío. Ese chequeo vive en
// updateStats_() (ver más abajo), que ya corre bajo el mismo lock cada 30
// min o al llamar recalcularAhora(), así se sigue autocorrigiendo sin
// agregar carga a la ruta caliente de guardar una partida.
function getOrCreateSpreadsheet() {
  const files = DriveApp.getFilesByName(SPREADSHEET_NAME);
  if (files.hasNext()) {
    return SpreadsheetApp.open(files.next());
  }
  const ss = SpreadsheetApp.create(SPREADSHEET_NAME);
  initRegistroSheet(ss.getSheets()[0]);
  ss.setSpreadsheetTimeZone(ZONA_HORARIA);
  return ss;
}

// ── Inicializa la hoja Registro con cabeceras ───────────────
function initRegistroSheet(sh) {
  sh.setName(SHEET_REGISTRO);
  sh.appendRow(HEADERS);
  // setFrozenRows() es un método de Sheet, no de Range — encadenado detrás
  // de setFontWeight() (que sí es de Range) revienta con
  // "setFrozenRows is not a function" en cuanto haya que crear la hoja
  // "Registro" desde cero (spreadsheet nuevo, o el actual borrado alguna
  // vez). Pasó desapercibido porque la hoja actual ya existe desde hace
  // meses y esta función nunca se había vuelto a ejecutar sobre una hoja
  // nueva — lo detectó una prueba funcional, no la lectura del código.
  const hRange = sh.getRange(1, 1, 1, HEADERS.length);
  hRange.setBackground(COLOR.header).setFontColor(COLOR.hText).setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.setColumnWidth(1,  160);  // Timestamp
  sh.setColumnWidth(2,  90);   // Fecha
  sh.setColumnWidth(3,  70);   // Hora
  sh.setColumnWidth(4,  180);  // Nombre
  sh.setColumnWidth(5,  100);  // Curso
  sh.setColumnWidth(6,  150);  // Nivel
  sh.setColumnWidth(16, 250);  // Errores por tema
  sh.setColumnWidth(17, 250);  // Aciertos por tema
  sh.setColumnWidth(18, 350);  // Moléculas falladas
}

// ── Mantiene la fila de cabeceras al día en una hoja "Registro" YA ─────
// existente. Cuando se agregan columnas nuevas a HEADERS (como pasó con
// "Errores Build"/"Errores Rxnq"), initRegistroSheet() no vuelve a
// ejecutarse porque la hoja ya existe — appendRow() igual empezaría a
// escribir esas columnas nuevas al final de cada fila, pero sin este
// chequeo la fila de títulos (fila 1) se quedaría corta y esas columnas
// aparecerían sin nombre. Es barato (una sola lectura de getLastColumn())
// y no hace nada si la hoja ya tiene todas las cabeceras.
function ensureHeaders_(sh) {
  if (sh.getLastColumn() >= HEADERS.length) return;
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setBackground(COLOR.header).setFontColor(COLOR.hText).setFontWeight('bold');
}

// ── Busca una fila existente por código de sesión (columna 'Sesión') ──
// Un mismo código de sesión llega en varias peticiones (evento "inicio" al
// entrar, "fin_partida" al terminar, "cierre" si cierra la pestaña, reintentos
// manuales de envío): sin esta búsqueda cada una añadía una fila nueva,
// duplicando el código de sesión en el Registro e inflando el conteo de
// "Sesiones" en Estadísticas.
function findRowBySession(sh, sesion) {
  const lastRow = sh.getLastRow();
  if (lastRow < 2) return -1;
  const col = sh.getRange(2, 7, lastRow - 1, 1).getValues(); // columna 7 = 'Sesión'
  // Comparación como texto: si un código de sesión generado al azar resulta
  // ser todo dígitos (ej. "048213"), Sheets lo guarda como Number al
  // escribirlo con setValues(), y "048213" === 48213 sería false con ===
  // estricto — la sesión nunca se encontraría y se duplicaría la fila.
  const buscado = String(sesion);
  for (let i = 0; i < col.length; i++) {
    if (String(col[i][0]) === buscado) return i + 2;
  }
  return -1;
}

// ── Añade o actualiza (upsert) la fila del Registro para una sesión ────
// Envuelta en LockService: sin esto, dos peticiones concurrentes (p. ej.
// dos estudiantes iniciando partida casi al mismo tiempo) podían leer
// getLastRow() antes de que ninguna hubiera escrito, calcular la misma
// fila destino, y la segunda escritura sobrescribía silenciosamente los
// datos de la primera en vez de añadir una fila nueva.
function appendRow(ss, d) {
  const lock = LockService.getScriptLock();
  // Espera corta (no 60s): junto con los 6 reintentos con jitter de
  // doPost() esto da varias oportunidades cortas de tomar el lock en vez
  // de una sola espera larga — si updateStats() sigue ocupado, es mejor
  // fallar rápido y que doPost() reintente, que quedarse esperando cerca
  // del límite de ejecución de Apps Script (6 min) en un solo intento.
  lock.waitLock(15000);
  try {
    let sh = ss.getSheetByName(SHEET_REGISTRO);
    if (!sh) {
      sh = ss.insertSheet(SHEET_REGISTRO);
      initRegistroSheet(sh);
    } else {
      ensureHeaders_(sh);
    }

    const pct = d.pct !== undefined ? d.pct : (d.total ? Math.round(d.correctas / d.total * 100) : 0);

    const existingRow = d.sesion ? findRowBySession(sh, d.sesion) : -1;
    // Conserva el timestamp original (momento del "inicio") en vez de pisarlo
    // con el de cada actualización posterior de la misma sesión.
    const timestamp = existingRow > 0 ? sh.getRange(existingRow, 1).getValue() : new Date();

    const row = [
      timestamp,                                      // Timestamp
      d.fecha       || '',                            // Fecha
      d.hora        || '',                            // Hora
      d.nombre      || '',                            // Nombre
      d.curso       || '',                            // Curso
      d.nivel       || '',                            // Nivel
      d.sesion      || '',                            // Sesión
      d.correctas   !== undefined ? d.correctas : '', // Correctas
      d.total       !== undefined ? d.total     : '', // Total
      pct,                                            // % Acierto
      d.errores_mc   !== undefined ? d.errores_mc   : '',
      d.errores_drag !== undefined ? d.errores_drag : '',
      d.errores_id   !== undefined ? d.errores_id   : '',
      d.errores_write!== undefined ? d.errores_write: '',
      d.timeouts     !== undefined ? d.timeouts     : '',
      typeof d.errores_por_tema  === 'object' ? JSON.stringify(d.errores_por_tema)  : (d.errores_por_tema  || ''),
      typeof d.aciertos_por_tema === 'object' ? JSON.stringify(d.aciertos_por_tema) : (d.aciertos_por_tema || ''),
      Array.isArray(d.moleculas_falladas) ? d.moleculas_falladas.join(', ') : (d.moleculas_falladas || ''),
      d.trigger || '',
      d.errores_build!== undefined ? d.errores_build: '',
      d.errores_rxnq !== undefined ? d.errores_rxnq : '',
      // Clave interna del nivel (p. ej. 'constructor_nitrilos', 'rxn_halogenuros'),
      // distinta de d.nivel (el nombre bonito que se muestra al estudiante).
      // Se usa en updateStatsCore_ para clasificar de forma confiable las
      // prácticas por grupo funcional/constructor por familia/reacciones por
      // grupo — clasificar por el texto del nombre bonito sería frágil si
      // algún día cambia una etiqueta en juego.html.
      d.nivelKey || '',
    ];

    const targetRow = existingRow > 0 ? existingRow : sh.getLastRow() + 1;
    sh.getRange(targetRow, 1, 1, HEADERS.length).setValues([row]);

    // Color de fila según % acierto
    sh.getRange(targetRow, 1, 1, HEADERS.length).setBackground(colorForPct(pct));

    // Formato de fecha y hora explícito en Timestamp (columna 1): sin esto,
    // Sheets decide el formato de cada celda "a ojo" según lo que haya al
    // lado, y una fila puede terminar mostrando solo la fecha sin hora
    // aunque el valor sí tenga la hora completa guardada — se ve como si no
    // se estuviera registrando la hora de la sesión, cuando el dato está
    // bien pero el formato visual quedó inconsistente entre filas.
    sh.getRange(targetRow, 1).setNumberFormat('M/d/yyyy H:mm:ss');

    // Formato % (columna 10)
    sh.getRange(targetRow, 10).setNumberFormat('0"%"');
  } finally {
    lock.releaseLock();
  }
}

// ── Helpers de escritura por lotes ──────────────────────────
// Evitan cientos de llamadas individuales a appendRow/getRange/setBackground
// (lentas y propensas a agotar el límite de ejecución de Apps Script a medida
// que el Registro crece); en su lugar arman los datos en memoria y hacen una
// sola llamada setValues()/setBackgrounds() por hoja.
function colorForPct(pct) {
  return pct >= 90 ? COLOR.green : pct >= 70 ? COLOR.blue : pct >= 50 ? COLOR.yellow : COLOR.red;
}

function writeSheetBatch(sh, headers, rows, pctColIndexes) {
  sh.getRange(1, 1, 1, headers.length).setValues([headers])
    .setBackground(COLOR.header).setFontColor(COLOR.hText).setFontWeight('bold');
  sh.setFrozenRows(1);

  if (!rows.length) return;

  sh.getRange(2, 1, rows.length, headers.length).setValues(rows);

  // Colores de fila según la primera columna % (o el índice indicado)
  const mainPctCol = pctColIndexes[0];
  const bgMatrix = rows.map(r => {
    const c = colorForPct(Number(r[mainPctCol]) || 0);
    return headers.map(() => c);
  });
  sh.getRange(2, 1, rows.length, headers.length).setBackgrounds(bgMatrix);

  // Formato "0%" en las columnas porcentuales indicadas
  pctColIndexes.forEach(ci => {
    sh.getRange(2, ci + 1, rows.length, 1).setNumberFormat('0"%"');
  });
}

// ── Normaliza un nombre para agrupar estudiantes de forma robusta ──────
// El mismo estudiante puede llegar con distinto formato: mayúsculas o
// minúsculas, con o sin tildes, o en orden "Nombres Apellidos" vs.
// "Apellidos Nombres" (así llegaban los registros del juego_v2.html
// antiguo, con nombre libre, frente al juego.html actual que usa el
// nombre oficial del curso). Sin esto, updateStats() agrupaba a la misma
// persona en 2-3 "estudiantes" distintos, multiplicando sus sesiones y
// repartiendo su % de acierto entre identidades separadas.
function normalizeName_(nombre) {
  const sinTildes = String(nombre || '')
    .toUpperCase()
    .replace(/[ÁÀÄÂ]/g, 'A').replace(/[ÉÈËÊ]/g, 'E').replace(/[ÍÌÏÎ]/g, 'I')
    .replace(/[ÓÒÖÔ]/g, 'O').replace(/[ÚÙÜÛ]/g, 'U').replace(/Ñ/g, 'N');
  return sinTildes.split(/\s+/).filter(Boolean).sort().join(' ');
}

// Elige qué variante de nombre mostrar cuando hay varias para la misma
// persona: prioriza la que viene en mayúsculas (formato oficial del curso).
function pickDisplayName_(actual, candidato) {
  if (!actual) return candidato;
  // Un candidato vacío ('' === ''.toUpperCase() es true) no debe poder
  // reemplazar un nombre ya guardado — un envío con d.nombre vacío no
  // debe borrar el nombre real del estudiante en Estadísticas.
  if (!candidato) return actual;
  const actualEsMayus = actual === actual.toUpperCase();
  if (!actualEsMayus && candidato === candidato.toUpperCase()) return candidato;
  return actual;
}

// ── Normaliza la columna "Fecha" a texto 'yyyy-MM-dd' ────────────────────
// Igual que con Curso (ver más abajo), Sheets puede guardar un texto tipo
// fecha ISO como un objeto Date real en vez de como String al escribirlo
// vía setValues(). Sin esto, comparar r[1] contra FECHA_INICIO_PERIODO /
// FECHA_FIN_PERIODO (strings) sería comparar un Date con un String y daría
// resultados incorrectos.
function toISODate_(v) {
  if (v instanceof Date) {
    return Utilities.formatDate(v, ZONA_HORARIA, 'yyyy-MM-dd');
  }
  return String(v || '');
}

// ── Calcula la nota de juego (0-5) dentro del periodo ───────────────────
// Se usa el % de acierto REAL del periodo (total de preguntas correctas /
// total de preguntas respondidas, sin importar en cuántas sesiones se
// repartieron) — una práctica corta de 3 preguntas al 100% no pesa igual
// que una sesión completa de 20 preguntas al 100%, porque ambas entran a
// la misma bolsa de correctas/preguntas en vez de promediarse por sesión.
//
// Hay un MÍNIMO de SESIONES_ESPERADAS sesiones, pero NO un máximo:
// - Si el estudiante NO ha llegado a esas sesiones, las que le faltan se
//   cuentan como si las hubiera jugado y fallado TODAS (0 aciertos de
//   PREGUNTAS_POR_SESION preguntas cada una) — así jugar menos de lo
//   esperado sigue penalizando la nota, aunque el % de lo que sí jugó
//   sea perfecto.
// - Una vez alcanzado ese mínimo, no hay techo de SESIONES: si el
//   estudiante sigue jugando y su % de acierto real mejora, la nota
//   sigue subiendo sin límite de sesiones — no se congela por haber
//   llegado a las sesiones esperadas mientras todavía quede periodo por
//   delante.
// Ojo: "sin techo de sesiones" no es lo mismo que "sin techo en la
// nota" — la nota SÍ tiene un límite fijo, que es el máximo de la
// escala (5.0). Matemáticamente correctasPeriodo nunca debería superar
// a preguntasAjustadas (son aciertos dentro de lo respondido), así que
// pctAcierto no debería pasar de 1 — pero se deja el Math.min(5, ...)
// como cinturón de seguridad explícito, no como algo que se espere que
// dispare en uso normal.
function calcularNotaJuego_(correctasPeriodo, preguntasPeriodo, sesionesJugadas) {
  const sesionesFaltantes = Math.max(0, SESIONES_ESPERADAS - sesionesJugadas);
  const preguntasAjustadas = preguntasPeriodo + sesionesFaltantes * PREGUNTAS_POR_SESION;
  if (!preguntasAjustadas) return 0;
  const pctAcierto = correctasPeriodo / preguntasAjustadas;
  return Math.min(5, Math.round(pctAcierto * 5 * 10) / 10);
}

// ── Colapsa filas duplicadas del mismo código de sesión ─────────────────
// Filas ya existentes en el Registro (guardadas ANTES del fix de upsert en
// appendRow) pueden tener el mismo código de sesión repetido varias veces
// ("inicio" + "fin_partida" + reintentos). Antes de calcular Estadísticas,
// nos quedamos con una sola fila por código de sesión — la de mayor
// 'Total' (la más completa) — para que esas sesiones ya guardadas no se
// cuenten dos o más veces. Filas sin código de sesión (registros muy
// antiguos) se conservan tal cual, ya que no hay forma de fusionarlas.
function dedupeBySesion_(data) {
  const bySesion = new Map();
  const sinSesion = [];
  data.forEach(r => {
    const sesion = r[6];
    if (!sesion) { sinSesion.push(r); return; }
    const prev = bySesion.get(sesion);
    if (!prev || (Number(r[8]) || 0) > (Number(prev[8]) || 0)) {
      bySesion.set(sesion, r);
    }
  });
  return [...bySesion.values(), ...sinSesion];
}

// ── Función de un clic: fuerza el recálculo de Estadísticas ahora mismo ──
// Ejecútala manualmente desde el editor de Apps Script (▶ Ejecutar, eligiendo
// "recalcularAhora") para aplicar la deduplicación a los datos que YA están
// en el Registro, sin esperar a que otro estudiante juegue.
// OJO: esto solo recalcula "Estadísticas" y las hojas "Curso X" — NO borra
// las filas duplicadas de "Registro" (esa hoja es la bitácora cruda). Para
// eso usar limpiarRegistroDuplicados().
function recalcularAhora() {
  const ss = getOrCreateSpreadsheet();
  updateStats(ss);
}

// ── Actualización automática (sin tener que ejecutar recalcularAhora) ──
// doPost() YA NO recalcula Estadísticas en cada partida (ver el comentario
// en doPost más arriba — se quitó por sobrecarga con clases completas
// jugando a la vez). Este disparador de tiempo es ahora la única forma en
// que Estadísticas se mantiene al día sola, cada 30 minutos, sin depender
// de que alguien juegue o de que el profesor entre a ejecutar nada
// manualmente (recalcularAhora() sigue disponible para forzarlo al
// instante cuando se necesite).
const NOMBRE_FUNCION_AUTO = 'actualizarEstadisticasAutomatico';

function actualizarEstadisticasAutomatico() {
  const ss = getOrCreateSpreadsheet();
  updateStats(ss);
}

// ── Ejecutar UNA SOLA VEZ desde el editor para instalar el disparador ───
// automático de arriba. Es idempotente: si ya existe un disparador para
// actualizarEstadisticasAutomatico lo reemplaza en vez de duplicarlo (el
// mismo tipo de duplicado que ya nos dio problemas con las sesiones, pero
// aquí con disparadores de Apps Script).
function instalarActualizacionAutomatica() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === NOMBRE_FUNCION_AUTO)
    .forEach(t => ScriptApp.deleteTrigger(t));

  ScriptApp.newTrigger(NOMBRE_FUNCION_AUTO)
    .timeBased()
    .everyMinutes(30)
    .create();

  return 'Disparador automático instalado: Estadísticas se recalculará sola cada 30 minutos.';
}

// ── Función de un clic: borra en "Registro" las filas duplicadas ────────
// por código de sesión, dejando solo la más completa (mayor 'Total') de
// cada sesión. A diferencia de recalcularAhora(), esta SÍ modifica
// permanentemente la hoja "Registro" (elimina filas). Úsala una sola vez
// para limpiar el historial acumulado antes del fix de appendRow; una vez
// que la Web App esté redesplegada con la versión nueva del código, no
// debería volver a generar duplicados nuevos.
// Ejecútala desde el editor: selecciona "limpiarRegistroDuplicados" y ▶.
function limpiarRegistroDuplicados() {
  const ss = getOrCreateSpreadsheet();
  const sh = ss.getSheetByName(SHEET_REGISTRO);
  if (!sh || sh.getLastRow() < 3) return 'Nada que limpiar.';

  const numRows = sh.getLastRow() - 1;
  const values = sh.getRange(2, 1, numRows, HEADERS.length).getValues();

  // Para cada código de sesión, se guarda el índice (dentro de `values`)
  // de la fila con mayor 'Total' — esa es la que se conserva.
  const bestIndexBySesion = new Map();
  values.forEach((r, i) => {
    const sesion = r[6];
    if (!sesion) return; // sin código de sesión: se conserva, no se toca
    const total = Number(r[8]) || 0;
    const bestIdx = bestIndexBySesion.get(sesion);
    if (bestIdx === undefined || total > (Number(values[bestIdx][8]) || 0)) {
      bestIndexBySesion.set(sesion, i);
    }
  });
  const keepIndexes = new Set(bestIndexBySesion.values());

  // El resto de filas que sí tienen sesión pero no son la "mejor" se borran.
  const rowsToDelete = [];
  values.forEach((r, i) => {
    if (r[6] && !keepIndexes.has(i)) rowsToDelete.push(i);
  });

  // De abajo hacia arriba para no desfasar los números de fila al borrar.
  rowsToDelete.sort((a, b) => b - a).forEach(i => sh.deleteRow(i + 2));

  updateStats(ss);
  return 'Filas eliminadas: ' + rowsToDelete.length;
}

// ── Progreso personal de un estudiante (sesiones, preguntas, % acierto) ──
// Busca en "Estadísticas" la fila de ese Nombre+Curso, con el mismo
// normalizeName_() que usa updateStats_() para agrupar estudiantes — así
// una búsqueda por "Ana Perez" encuentra la fila aunque el Registro tenga
// el nombre en otro orden/mayúsculas/tildes. Sin lock: es una lectura
// puntual y poco frecuente (una vez por estudiante que entra, no por cada
// pregunta), así que no vale la pena competir por el mismo LockService que
// usan appendRow()/updateStats() para escrituras.
//
// SÍ lleva un pequeño reintento con backoff, igual que doPost(): cuando
// toda una clase entra su código casi al mismo tiempo al arrancar la
// sesión, esta consulta puede toparse con el mismo error transitorio de
// "demasiadas invocaciones simultáneas" al Spreadsheet que ya se veía en
// el envío de resultados. Sin reintento, el primer tropiezo devolvía
// ok:false de inmediato y el estudiante se quedaba viendo "–" hasta que
// el frontend, tras su propio tope de espera, mostraba 0/— aunque sí
// tuviera sesiones jugadas — detectado tras un reporte real de clase, no
// en las pruebas (con una sola sesión a la vez nunca se topa con esto).
function handleProgreso_(e) {
  const nombre = e.parameter.nombre || '';
  const curso  = e.parameter.curso  || '';
  // Fechas del periodo vigente: se devuelven en TODAS las respuestas
  // ok:true (haya o no datos aún) para que juego.html pueda mostrarle al
  // estudiante a qué periodo corresponde lo que ve, sin duplicar estas
  // fechas como constante aparte en el frontend.
  const conPeriodo = obj => Object.assign({ periodoInicio: FECHA_INICIO_PERIODO, periodoFin: FECHA_FIN_PERIODO }, obj);
  if (!nombre || !curso) return jsonOut_(conPeriodo({ ok: true, encontrado: false }));

  const INTENTOS = 3;
  let ultimoError;
  for (let intento = 0; intento < INTENTOS; intento++) {
    try {
      const ss = getOrCreateSpreadsheet();
      const sh = ss.getSheetByName(SHEET_STATS);
      if (!sh || sh.getLastRow() < 2) return jsonOut_(conPeriodo({ ok: true, encontrado: false }));

      // Columnas de "Estadísticas": Nombre, Curso, Sesiones, Preguntas
      // respondidas, % Acierto global, Nota juego (0-5), ...(% por nivel)...,
      // Sesiones en el periodo (col. 11), Preguntas en el periodo (col. 12),
      // % Acierto en el periodo (col. 13). Se leen las 13 para devolver
      // también el desglose del periodo, no solo el total histórico — así
      // el estudiante ve ambos en su tarjeta de progreso, igual que la
      // docente en la hoja Estadísticas.
      const data = sh.getRange(2, 1, sh.getLastRow() - 1, 13).getValues();
      const buscado = normalizeName_(nombre) + '||' + String(curso);
      for (let i = 0; i < data.length; i++) {
        const r = data[i];
        if (normalizeName_(r[0]) + '||' + String(r[1]) === buscado) {
          return jsonOut_(conPeriodo({
            ok: true, encontrado: true,
            sesiones: r[2], preguntas: r[3], pct: r[4], nota: r[5],
            sesionesPeriodo: r[10], preguntasPeriodo: r[11], pctPeriodo: r[12]
          }));
        }
      }
      return jsonOut_(conPeriodo({ ok: true, encontrado: false }));
    } catch (err) {
      ultimoError = err;
      if (intento < INTENTOS - 1) {
        const base   = 400 * Math.pow(1.8, intento);
        const jitter = Math.random() * 300;
        Utilities.sleep(Math.min(base + jitter, 1500));
      }
    }
  }
  return jsonOut_({ ok: false, error: ultimoError.message });
}

// ── Hoja "Estudiantes" (Código | Nombre) ────────────────────────────────
// El listado de estudiantes ya NO vive en el código de juego.html (estaba
// ahí en texto plano — nombres reales de menores, visibles para cualquiera
// que abriera "ver código fuente" de una página pública, y además quedaban
// en el historial de git de un repositorio público). Vive SOLO en esta
// hoja de este spreadsheet de Google, que es privada: este script la
// consulta por código, pero nunca la contiene en su propio texto.
//
// Paso manual (una sola vez, o cada vez que cambie el curso): abrir esta
// hoja de cálculo, ir a la pestaña "Estudiantes" (se crea sola la primera
// vez que alguien consulta un código) y pegar ahí el listado oficial:
// columna A = código de 6 dígitos, columna B = nombre completo.
function ensureEstudiantesSheet_(ss) {
  let sh = ss.getSheetByName(SHEET_ESTUDIANTES);
  if (sh) return sh;
  try {
    sh = ss.insertSheet(SHEET_ESTUDIANTES);
    sh.appendRow(['Código', 'Nombre']);
    sh.getRange(1, 1, 1, 2).setBackground(COLOR.header).setFontColor(COLOR.hText).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setColumnWidth(1, 100);
    sh.setColumnWidth(2, 220);
    return sh;
  } catch (err) {
    // Carrera: otra petición concurrente ya la creó entre el
    // getSheetByName de arriba y este insertSheet.
    return ss.getSheetByName(SHEET_ESTUDIANTES);
  }
}

// ── Busca el nombre de un estudiante por su código (?accion=estudiante) ──
// juego.html llama esto al validar el código de 6 dígitos en la portada,
// en vez de mirar un listado embebido en su propio HTML. Mismo patrón de
// reintento con backoff que handleProgreso_: con toda una clase entrando
// su código casi al mismo tiempo, puede toparse con el mismo error
// transitorio de "demasiadas invocaciones simultáneas" al Spreadsheet.
function handleEstudiante_(e) {
  const codigo = String((e.parameter && e.parameter.codigo) || '').trim();
  if (!codigo) return jsonOut_({ ok: true, encontrado: false });

  const INTENTOS = 3;
  let ultimoError;
  for (let intento = 0; intento < INTENTOS; intento++) {
    try {
      const ss = getOrCreateSpreadsheet();
      const sh = ensureEstudiantesSheet_(ss);
      if (!sh || sh.getLastRow() < 2) return jsonOut_({ ok: true, encontrado: false });

      const data = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues();
      for (let i = 0; i < data.length; i++) {
        // Comparación como texto: un código como "100307" puede quedar
        // guardado como Number en la hoja (mismo caso que ya se maneja
        // para "Sesión" en findRowBySession) — comparar con === estricto
        // entre String y Number nunca encontraría el código.
        if (String(data[i][0]).trim() === codigo) {
          const nombre = String(data[i][1] || '').trim();
          if (!nombre) return jsonOut_({ ok: true, encontrado: false });
          return jsonOut_({ ok: true, encontrado: true, nombre: nombre });
        }
      }
      return jsonOut_({ ok: true, encontrado: false });
    } catch (err) {
      ultimoError = err;
      if (intento < INTENTOS - 1) {
        const base   = 400 * Math.pow(1.8, intento);
        const jitter = Math.random() * 300;
        Utilities.sleep(Math.min(base + jitter, 1500));
      }
    }
  }
  return jsonOut_({ ok: false, error: ultimoError.message });
}

// ── Función de diagnóstico: lista los valores reales de "Curso" ─────────
// que hay en Registro y cuántas filas tiene cada uno, tal cual están
// guardados (sin normalizar). Si un curso como "1006" aparece con muy
// pocas filas comparado con lo esperado, esto ayuda a ver si el problema
// es que casi no ha jugado nadie de ese curso, o si sus filas quedaron
// guardadas con un valor de Curso distinto (espacios de más, mayúsculas,
// número en vez de texto, etc.) que no coincide con "1006".
// Ejecutar desde el editor (▶, eligiendo "diagnosticoCursos") y revisar el
// resultado en Ver → Registros de ejecución (o el valor que devuelve).
function diagnosticoCursos() {
  const ss = getOrCreateSpreadsheet();
  const reg = ss.getSheetByName(SHEET_REGISTRO);
  if (!reg || reg.getLastRow() < 2) return 'Registro vacío.';

  const data = reg.getRange(2, 1, reg.getLastRow() - 1, HEADERS.length).getValues();
  const counts = {};
  data.forEach(r => {
    const raw = r[4];
    const key = JSON.stringify(raw) + '  (tipo: ' + typeof raw + ')';
    counts[key] = (counts[key] || 0) + 1;
  });

  const lines = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => v + ' fila(s) → Curso = ' + k);

  const resultado = lines.join('\n');
  Logger.log(resultado);
  return resultado;
}

// ── Actualiza la hoja Estadísticas ─────────────────────────
// Envuelta en el MISMO LockService que appendRow(): sin esto, el
// disparador automático (cada 30 min) podía disparar updateStats() justo
// mientras varios estudiantes seguían enviando partidas (appendRow), y
// ambas cosas tocando la hoja de cálculo al mismo tiempo producía el
// error real de Google "Too many simultaneous invocations: Spreadsheets"
// (visible en la hoja "Errores") — que el frontend del estudiante mostraba
// como el mensaje genérico "Error al enviar. Verifica la URL del Apps
// Script.", sin relación real con la URL. Con el mismo lock, appendRow()
// y updateStats() quedan serializados: nunca corren a la vez.
function updateStats(ss) {
  const lock = LockService.getScriptLock();
  lock.waitLock(60000);
  try {
    updateStats_(ss);
  } finally {
    lock.releaseLock();
  }
}

// Envoltorio delgado sobre updateStatsCore_(): si algo inesperado revienta
// a mitad de la agrupación de estudiantes (antes de llegar a los try/catch
// puntuales de updateTopicStats/updateCursoSheet, que ya se protegen solos),
// sin esto la hoja "Estadísticas" podía quedar en blanco (clearContents() ya
// corrió) hasta el siguiente disparador 30 min después, sin ningún rastro
// del motivo. Se registra en "Errores" y se re-lanza la excepción para que
// el aviso automático de fallo de disparador de Apps Script siga llegando
// igual — este log es un extra, no un reemplazo.
function updateStats_(ss) {
  try {
    updateStatsCore_(ss);
  } catch (err) {
    logStatsError_(ss, 'updateStats_', err);
    throw err;
  }
}

function updateStatsCore_(ss) {
  // Defensivo: si la zona horaria de la hoja se desconfiguró (o nunca se
  // fijó explícitamente en una hoja creada antes de este chequeo), la
  // vuelve a dejar en Bogotá. Va aquí y no en getOrCreateSpreadsheet()
  // porque esto corre bajo lock cada 30 min (o al llamar recalcularAhora()
  // manualmente) — no en cada partida guardada — así se autocorrige sin
  // sumar llamadas al servicio de Spreadsheets en la ruta caliente de
  // doPost(), que es justo lo que antes causó errores de envío.
  if (ss.getSpreadsheetTimeZone() !== ZONA_HORARIA) {
    ss.setSpreadsheetTimeZone(ZONA_HORARIA);
  }
  let sh = ss.getSheetByName(SHEET_STATS);
  const esNueva = !sh;
  if (esNueva) sh = ss.insertSheet(SHEET_STATS);
  sh.clearContents();
  sh.clearFormats();

  const reg = ss.getSheetByName(SHEET_REGISTRO);
  if (!reg || reg.getLastRow() < 2) return;

  const rawData = reg.getRange(2, 1, reg.getLastRow() - 1, HEADERS.length).getValues();
  const data = dedupeBySesion_(rawData);

  // Google Sheets puede guardar "Nombre"/"Curso" como número si alguna vez
  // se escribió un valor puramente numérico (p. ej. un código de curso como
  // 1101) — getValues() los devuelve como Number, no como String, y
  // .localeCompare() más abajo falla sobre un número. También normaliza
  // "Fecha" a texto 'yyyy-MM-dd' (ver toISODate_) para poder compararla con
  // el periodo de la nota de juego. Todo esto una sola vez, para todo lo
  // que use `data` de aquí en adelante.
  data.forEach(r => {
    r[1] = toISODate_(r[1]);
    r[3] = String(r[3] == null ? '' : r[3]);
    r[4] = String(r[4] == null ? '' : r[4]);
  });

  // Agrupación: por estudiante (nombre+curso), con nombre normalizado para
  // que variantes de mayúsculas/tildes/orden de la misma persona no se
  // cuenten como estudiantes distintos.
  const students = {};
  data.forEach(r => {
    const nombre  = r[3];
    const curso   = r[4];
    const nivel   = r[5];
    const nivelKey  = String(r[21] || ''); // '' en filas guardadas antes de agregar esta columna
    const fecha     = r[1];
    const correctas = Number(r[7]) || 0;
    const total     = Number(r[8]) || 0;
    const key       = normalizeName_(nombre) + '||' + curso;
    if (!students[key]) {
      students[key] = {
        nombre, curso, sesiones: 0, totalC: 0, totalT: 0, niveles: {},
        sesionesPeriodo: 0, preguntasPeriodo: 0, correctasPeriodo: 0,
        grupoFuncional: { totalC: 0, totalT: 0 },
        constructorFamilia: { totalC: 0, totalT: 0 },
        reaccionesGrupo: { totalC: 0, totalT: 0 },
      };
    }
    const s = students[key];
    s.nombre = pickDisplayName_(s.nombre, nombre);
    s.sesiones++;
    s.totalC += correctas;
    s.totalT += total;
    if (fecha >= FECHA_INICIO_PERIODO && fecha <= FECHA_FIN_PERIODO) {
      s.sesionesPeriodo++;
      s.preguntasPeriodo += total;
      s.correctasPeriodo += correctas;
    }
    if (!s.niveles[nivel]) s.niveles[nivel] = { sesiones: 0, totalC: 0, totalT: 0 };
    s.niveles[nivel].sesiones++;
    s.niveles[nivel].totalC += correctas;
    s.niveles[nivel].totalT += total;
    // Desglose adicional por categoría de práctica (grupo funcional
    // individual, constructor por familia, reacciones por grupo) — igual
    // espíritu que el desglose por nivel de arriba, pero clasificado por
    // la clave interna, no por el nombre bonito.
    if (GRUPO_FUNCIONAL_KEYS.indexOf(nivelKey) !== -1) {
      s.grupoFuncional.totalC += correctas; s.grupoFuncional.totalT += total;
    } else if (CONSTRUCTOR_FAMILIA_KEYS.indexOf(nivelKey) !== -1) {
      s.constructorFamilia.totalC += correctas; s.constructorFamilia.totalT += total;
    } else if (REACCIONES_GRUPO_KEYS.indexOf(nivelKey) !== -1) {
      s.reaccionesGrupo.totalC += correctas; s.reaccionesGrupo.totalT += total;
    }
  });

  // ── Tabla resumen por estudiante ───────────────────────────
  // "Sesiones en el periodo" en adelante van al FINAL, después de las
  // columnas por nivel — igual que "Errores Build"/"Errores Rxnq" en
  // HEADERS — para no correr el índice de columnas que ya lee
  // handleProgreso_() (Nombre, Curso, Sesiones, Preguntas, % Acierto, Nota
  // están fijos en las columnas 1-6).
  const statsHeaders = ['Nombre','Curso','Sesiones','Preguntas respondidas','% Acierto global',
                        'Nota juego (0-5)',
                        'Hidrocarburos %','Compuestos Oxigenados %','Compuestos Nitrogenados %','Juego Completo %',
                        'Sesiones en el periodo','Preguntas en el periodo','% Acierto en el periodo',
                        'Grupo funcional (práctica) %','Constructor por familia (práctica) %','Reacciones por grupo (práctica) %'];
  const nivelKeys = ['Hidrocarburos','Compuestos Oxigenados','Compuestos Nitrogenados','Juego Completo'];

  const rows = Object.values(students)
    .sort((a, b) => a.curso.localeCompare(b.curso) || a.nombre.localeCompare(b.nombre))
    .map(s => {
      const globalPct = s.totalT ? Math.round(s.totalC / s.totalT * 100) : 0;
      const notaJuego = calcularNotaJuego_(s.correctasPeriodo, s.preguntasPeriodo, s.sesionesPeriodo);
      const pctPeriodo = s.preguntasPeriodo ? Math.round(s.correctasPeriodo / s.preguntasPeriodo * 100) : 0;
      const nivelPcts = nivelKeys.map(nk => {
        const nd = s.niveles[nk];
        return nd && nd.totalT ? Math.round(nd.totalC / nd.totalT * 100) : '';
      });
      const pctGrupoFuncional     = s.grupoFuncional.totalT     ? Math.round(s.grupoFuncional.totalC     / s.grupoFuncional.totalT     * 100) : '';
      const pctConstructorFamilia = s.constructorFamilia.totalT ? Math.round(s.constructorFamilia.totalC / s.constructorFamilia.totalT * 100) : '';
      const pctReaccionesGrupo    = s.reaccionesGrupo.totalT    ? Math.round(s.reaccionesGrupo.totalC    / s.reaccionesGrupo.totalT    * 100) : '';
      return [s.nombre, s.curso, s.sesiones, s.totalT, globalPct, notaJuego, ...nivelPcts,
              s.sesionesPeriodo, s.preguntasPeriodo, pctPeriodo,
              pctGrupoFuncional, pctConstructorFamilia, pctReaccionesGrupo];
    });

  // Columnas porcentuales (para el color de fondo y formato "0%"): la
  // columna de Nota (índice 5, escala 0-5) y las dos primeras del periodo
  // (índices 10 y 11, son conteos, no porcentajes) quedan fuera de esta
  // lista; el resto (12 a 15) sí son porcentajes.
  writeSheetBatch(sh, statsHeaders, rows, [4,6,7,8,9,12,13,14,15]);
  if (rows.length) sh.getRange(2, 6, rows.length, 1).setNumberFormat('0.0');

  // Anchos: solo la primera vez que se crea la hoja — no cambian entre
  // ejecuciones y clearFormats() no los borra (es formato de celda, no
  // ancho de columna), así que fijarlos en cada recálculo es puro
  // desperdicio de llamadas a la API de Sheets. Menos llamadas = el
  // bloqueo compartido con appendRow() se libera más rápido.
  if (esNueva) {
    [200,120,80,180,120,110,160,200,200,120,150,170,150,190,220,200].forEach((w, i) => sh.setColumnWidth(i+1, w));
  }

  // ── Hoja resumen por tema (eficacia de la herramienta) ────
  // Envuelto en try/catch: un fallo aquí (o en una hoja de curso) no debe
  // impedir que las demás hojas de estadísticas terminen de actualizarse.
  try { updateTopicStats(ss, data); } catch (err) { logStatsError_(ss, 'updateTopicStats', err); }

  // ── Hojas individuales por curso ──────────────────────────
  const cursos = [...new Set(data.map(r => r[4]).filter(Boolean))];
  cursos.forEach(curso => {
    try { updateCursoSheet(ss, curso, data); }
    catch (err) { logStatsError_(ss, 'updateCursoSheet(' + curso + ')', err); }
  });

  // ── Hoja "Premio 1000 preguntas" (para la coordinación) ────
  try { updatePremioSheet_(ss, data); } catch (err) { logStatsError_(ss, 'updatePremioSheet_', err); }
}

// ── Registra errores de actualización de estadísticas en una hoja visible ──
// (antes fallaban en silencio: doPost() atrapa cualquier excepción y el
// frontend solo revisa el status HTTP, nunca el cuerpo JSON de la respuesta,
// así que una falla aquí nunca se veía en ningún lado).
function logStatsError_(ss, where, err) {
  let sh = ss.getSheetByName('Errores');
  if (!sh) {
    sh = ss.insertSheet('Errores');
    sh.appendRow(['Timestamp', 'Función', 'Error']);
    sh.getRange(1,1,1,3).setBackground(COLOR.header).setFontColor(COLOR.hText).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  sh.appendRow([new Date(), where, String(err && err.message || err)]);
}

// ── Estadísticas por tema ──────────────────────────────────
function updateTopicStats(ss, data) {
  const SHEET_TOPICS = 'Eficacia por tema';
  let sh = ss.getSheetByName(SHEET_TOPICS);
  const esNueva = !sh;
  if (esNueva) sh = ss.insertSheet(SHEET_TOPICS);
  sh.clearContents(); sh.clearFormats();

  // Acumular desde los campos JSON
  const topicData = {};
  data.forEach(r => {
    let errTema = {}, okTema = {};
    try { errTema = JSON.parse(r[15]) || {}; } catch(e) {}
    try { okTema  = JSON.parse(r[16]) || {}; } catch(e) {}
    Object.entries(errTema).forEach(([t, v]) => {
      if (!topicData[t]) topicData[t] = { err: 0, ok: 0 };
      topicData[t].err += Number(v) || 0;
    });
    Object.entries(okTema).forEach(([t, v]) => {
      if (!topicData[t]) topicData[t] = { err: 0, ok: 0 };
      topicData[t].ok += Number(v) || 0;
    });
  });

  const sorted = Object.entries(topicData).sort((a,b) => {
    const totA = a[1].ok + a[1].err, totB = b[1].ok + b[1].err;
    return totB - totA;
  });

  const rows = sorted.map(([tema, d]) => {
    const tot = d.ok + d.err;
    const pct = tot ? Math.round(d.ok / tot * 100) : 0;
    return [tema, d.ok, d.err, tot, pct];
  });

  writeSheetBatch(sh, ['Tema','Correctas','Errores','Total intentos','% Acierto'], rows, [4]);

  if (esNueva) [200,100,100,140,100].forEach((w,i) => sh.setColumnWidth(i+1, w));
}

// ── Hoja individual por curso ──────────────────────────────
function updateCursoSheet(ss, curso, allData) {
  const shName = 'Curso ' + curso;
  let sh = ss.getSheetByName(shName);
  const esNueva = !sh;
  if (esNueva) sh = ss.insertSheet(shName);
  sh.clearContents(); sh.clearFormats();

  const cursoData = allData.filter(r => r[4] === curso);

  // Agrupación por nombre normalizado (ver normalizeName_). La Nota usa la
  // MISMA fórmula (ponderada por preguntas) que la hoja "Estadísticas" —
  // ver calcularNotaJuego_ — para que un mismo estudiante no vea dos notas
  // distintas según en qué hoja se mire.
  const students = {};
  cursoData.forEach(r => {
    const nombre = r[3];
    const fecha  = r[1] || '';
    const correctas = Number(r[7]) || 0;
    const total     = Number(r[8]) || 0;
    const key = normalizeName_(nombre);
    if (!students[key]) students[key] = { nombre, sesiones:0, totalC:0, totalT:0, lastDate:'', sesionesPeriodo:0, preguntasPeriodo:0, correctasPeriodo:0 };
    const s = students[key];
    s.nombre = pickDisplayName_(s.nombre, nombre);
    s.sesiones++;
    s.totalC += correctas;
    s.totalT += total;
    if (fecha >= FECHA_INICIO_PERIODO && fecha <= FECHA_FIN_PERIODO) {
      s.sesionesPeriodo++;
      s.preguntasPeriodo += total;
      s.correctasPeriodo += correctas;
    }
    if (fecha > s.lastDate) s.lastDate = fecha;
  });

  const rows = Object.values(students)
    .sort((a,b) => a.nombre.localeCompare(b.nombre))
    .map(s => {
      const pct = s.totalT ? Math.round(s.totalC / s.totalT * 100) : 0;
      const notaJuego = calcularNotaJuego_(s.correctasPeriodo, s.preguntasPeriodo, s.sesionesPeriodo);
      const pctPeriodo = s.preguntasPeriodo ? Math.round(s.correctasPeriodo / s.preguntasPeriodo * 100) : 0;
      return [s.nombre, s.sesiones, s.totalT, pct, notaJuego,
              s.sesionesPeriodo, s.preguntasPeriodo, pctPeriodo, s.lastDate];
    });

  // "Sesiones en el periodo"/"Preguntas en el periodo"/"% Acierto en el
  // periodo" ya se calculaban arriba (se usan para la Nota de juego) pero
  // se quedaban sin escribir en esta hoja — solo la hoja consolidada
  // "Estadísticas" (con todos los cursos juntos) las mostraba. Se agregan
  // aquí también, en el mismo orden, para que el docente las vea igual en
  // la hoja de un curso individual.
  writeSheetBatch(sh, ['Nombre','Sesiones','Preguntas respondidas','% Acierto','Nota juego (0-5)',
                       'Sesiones en el periodo','Preguntas en el periodo','% Acierto en el periodo',
                       'Última sesión'], rows, [3,7]);
  if (rows.length) sh.getRange(2, 5, rows.length, 1).setNumberFormat('0.0');

  if (esNueva) [200,80,180,100,110,150,170,150,120].forEach((w,i) => sh.setColumnWidth(i+1, w));
}

// ── Hoja "Premio 1000 preguntas" (para la coordinación) ─────────────────
// El reto ya no se anuncia dentro del juego (se quitó el modal), pero el
// premio lo sigue entregando la coordinación por fuera — a quien conteste
// PREGUNTAS_META_PREMIO preguntas o más. Esta hoja lista, para cada
// estudiante que ya llegó a la meta, Curso, Nombre, cuántas preguntas ha
// contestado en total, la FECHA en que cruzó la meta (recorriendo sus
// sesiones en orden cronológico y acumulando preguntas hasta pasar de
// ella) y su % de acierto global (el de toda su historia, igual que "%
// Acierto global" en "Estadísticas") — ordenada del logro MÁS ANTIGUO al
// MÁS NUEVO, así la coordinación ve de un vistazo quién llegó primero.
function updatePremioSheet_(ss, data) {
  const porEstudiante = {};
  data.forEach(r => {
    const nombre = r[3], curso = r[4], fecha = r[1];
    const total = Number(r[8]) || 0, correctas = Number(r[7]) || 0;
    const key = normalizeName_(nombre) + '||' + curso;
    if (!porEstudiante[key]) porEstudiante[key] = { nombre, curso, sesiones: [] };
    porEstudiante[key].sesiones.push({ fecha, total, correctas });
  });

  const rows = [];
  Object.values(porEstudiante).forEach(est => {
    // Orden cronológico por fecha; los empates del mismo día quedan en el
    // orden en que ya venían del Registro (de por sí cronológico).
    est.sesiones.sort((a, b) => a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0);
    let acumPreguntas = 0, acumCorrectas = 0, fechaLogro = '';
    est.sesiones.forEach(s => {
      acumPreguntas += s.total;
      acumCorrectas += s.correctas;
      if (!fechaLogro && acumPreguntas >= PREGUNTAS_META_PREMIO) fechaLogro = s.fecha;
    });
    if (!fechaLogro) return; // todavía no llega a la meta — no sale en esta hoja
    const pctGlobal = acumPreguntas ? Math.round(acumCorrectas / acumPreguntas * 100) : 0;
    rows.push([est.curso, est.nombre, acumPreguntas, fechaLogro, pctGlobal]);
  });

  // Del logro más antiguo al más nuevo — quien llegó primero, arriba.
  rows.sort((a, b) => a[3] < b[3] ? -1 : a[3] > b[3] ? 1 : 0);

  let sh = ss.getSheetByName(SHEET_PREMIO);
  const esNueva = !sh;
  if (esNueva) sh = ss.insertSheet(SHEET_PREMIO);
  sh.clearContents(); sh.clearFormats();

  const headers = ['Curso', 'Nombre', 'Preguntas contestadas',
                   'Fecha del logro (' + PREGUNTAS_META_PREMIO + '+ preguntas)', '% Acierto global'];
  sh.getRange(1, 1, 1, headers.length).setValues([headers])
    .setBackground(COLOR.header).setFontColor(COLOR.hText).setFontWeight('bold');
  sh.setFrozenRows(1);
  if (rows.length) {
    sh.getRange(2, 1, rows.length, headers.length).setValues(rows);
    // "Preguntas contestadas" a veces salía con pinta de fecha (ej.
    // "1902-12-23" en vez de 1902): esa columna había tenido antes la
    // fecha del logro (antes de que se agregara esta columna), y Sheets
    // reconoce el formato de una columna por lo que tuvo, no solo por lo
    // que clearFormats() borra. Forzamos número plano para que siempre se
    // vea como lo que es: una cantidad de preguntas, no una fecha.
    sh.getRange(2, 3, rows.length, 1).setNumberFormat('0');
    sh.getRange(2, 5, rows.length, 1).setNumberFormat('0"%"');
  }

  if (esNueva) [120, 200, 160, 220, 130].forEach((w, i) => sh.setColumnWidth(i + 1, w));
}
