/* ============================================================
   CONFIGURACIÓN
   ------------------------------------------------------------
   Después de publicar el Google Apps Script (ver apps-script/Code.gs
   y el README) vas a obtener una URL que termina en /exec.
   Pegala acá abajo, entre las comillas. Es el único dato que
   hay que cambiar para conectar la app con tu planilla.
   ============================================================ */

const CONFIG = {
  // Pegar acá la URL de implementación (deployment) del Apps Script:
  URL_APPS_SCRIPT: "https://script.google.com/macros/s/AKfycbyqTnUvxzaz1YuzJTV8UO4xjWiATV9yK5HwwPSeLImEQ-2zTiN-ggQg4KzPSX6_nRA/exec",

  // Nombre de la escuela / curso que se guarda junto a cada resultado
  ESTABLECIMIENTO: "Escuela",

  // Si es true, además de enviar a Sheets guarda un historial
  // local en el navegador (localStorage) para que el alumno vea
  // sus intentos anteriores en ese dispositivo.
  GUARDAR_HISTORIAL_LOCAL: true
};
