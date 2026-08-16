/**
 * ============================================================
 * Aventureros de la Matemática - 7° grado
 * Google Apps Script: registra en una planilla de Google Sheets
 * los resultados que envía la app web.
 * ------------------------------------------------------------
 * INSTALACIÓN (ver también el README.md del proyecto):
 *   1. Crear una planilla nueva en Google Sheets.
 *   2. Extensiones > Apps Script.
 *   3. Borrar el contenido de Code.gs y pegar este archivo.
 *   4. Guardar y ejecutar una vez la función inicializarHoja
 *      (Google va a pedir permisos, hay que aceptarlos).
 *   5. Implementar > Nueva implementación > Tipo: Aplicación web.
 *        - Ejecutar como: Yo (tu cuenta)
 *        - Quién tiene acceso: Cualquier usuario
 *   6. Copiar la URL que termina en /exec y pegarla en
 *      js/config.js -> CONFIG.URL_APPS_SCRIPT
 * ============================================================
 */

const NOMBRE_HOJA = "Resultados";

const ENCABEZADOS = [
  "Fecha y hora",
  "Establecimiento",
  "Alumno",
  "ID actividad",
  "Actividad",
  "Puntaje",
  "Total preguntas",
  "Porcentaje",
  "Detalle (por pregunta)"
];

/**
 * Recibe el POST enviado por la app web (fetch en modo no-cors,
 * por eso el contenido llega como texto plano en e.postData.contents).
 */
function doPost(e) {
  try {
    const datos = JSON.parse(e.postData.contents);
    const hoja = obtenerOCrearHoja();

    hoja.appendRow([
      formatearFecha(datos.fecha),
      datos.establecimiento || "",
      datos.alumno || "",
      datos.actividadId || "",
      datos.actividadTitulo || "",
      datos.puntaje,
      datos.total,
      (datos.porcentaje !== undefined ? datos.porcentaje + "%" : ""),
      datos.detalle || ""
    ]);

    return respuestaJSON({ ok: true });
  } catch (error) {
    return respuestaJSON({ ok: false, error: String(error) });
  }
}

/**
 * Permite probar que el script está publicado abriendo la URL
 * /exec directamente en el navegador.
 */
function doGet(e) {
  return respuestaJSON({
    ok: true,
    mensaje: "El servicio de Aventureros de la Matemática está funcionando. Usá POST para registrar resultados."
  });
}

/**
 * Ejecutar manualmente una vez desde el editor de Apps Script
 * para crear la hoja "Resultados" con sus encabezados y pedir
 * los permisos necesarios.
 */
function inicializarHoja() {
  obtenerOCrearHoja();
}

function obtenerOCrearHoja() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = libro.getSheetByName(NOMBRE_HOJA);
  if (!hoja) {
    hoja = libro.insertSheet(NOMBRE_HOJA);
  }
  if (hoja.getLastRow() === 0) {
    hoja.appendRow(ENCABEZADOS);
    hoja.setFrozenRows(1);
    hoja.getRange(1, 1, 1, ENCABEZADOS.length).setFontWeight("bold");
  }
  return hoja;
}

function formatearFecha(isoString) {
  try {
    const zona = Session.getScriptTimeZone();
    return Utilities.formatDate(new Date(isoString), zona, "dd/MM/yyyy HH:mm:ss");
  } catch (err) {
    return isoString;
  }
}

function respuestaJSON(objeto) {
  return ContentService
    .createTextOutput(JSON.stringify(objeto))
    .setMimeType(ContentService.MimeType.JSON);
}
