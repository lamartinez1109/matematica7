# Aventureros de la Matemática — 7° grado (actividades interactivas)

App web estática (HTML + CSS + JS, sin frameworks ni build) con ejercicios
interactivos basados en el cuadernillo "Aventureros de la Matemática. Un
recorrido lleno de descubrimientos" (7° grado, DGE Mendoza). Los resultados
de cada alumno se registran automáticamente en una planilla de Google Sheets
mediante Google Apps Script.

## Estructura del proyecto

```
├── index.html                     # Landing page / índice de actividades
├── css/
│   └── styles.css                 # Estilos compartidos por toda la app
├── js/
│   ├── config.js                  # URL de Apps Script y opciones generales
│   ├── activities-data.js         # Registro de actividades (para la landing)
│   └── common.js                  # Nombre de alumno, corrección y envío a Sheets
├── actividades/
│   ├── club-porcentajes.html/.js
│   ├── cantina-decimales.html/.js
│   ├── proporcionalidad-vasos.html/.js
│   └── angulos-futbol.html/.js
└── apps-script/
    └── Code.gs                    # Código para pegar en Google Apps Script
```

## 1. Publicar la app en GitHub Pages

1. Crear un repositorio nuevo en GitHub (por ejemplo `matematica-7-mendoza`).
2. Subir todo el contenido de esta carpeta a la raíz del repositorio
   (podés arrastrar los archivos desde la web de GitHub, o con git):
   ```bash
   git init
   git add .
   git commit -m "Primera versión: actividades interactivas 7° grado"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/TU-REPO.git
   git push -u origin main
   ```
3. En GitHub: **Settings → Pages → Source → Deploy from a branch**, elegir
   la rama `main` y la carpeta `/ (root)`. Guardar.
4. En unos minutos la app va a quedar disponible en
   `https://TU-USUARIO.github.io/TU-REPO/`.

## 2. Conectar con Google Sheets

1. Crear una planilla nueva en Google Sheets (por ejemplo
   "Resultados Matemática 7°").
2. Ir a **Extensiones → Apps Script**.
3. Borrar el código de ejemplo y pegar el contenido de
   `apps-script/Code.gs` de este repositorio.
4. Guardar el proyecto (nombre sugerido: "Registro Matemática 7°").
5. En el editor, seleccionar la función `inicializarHoja` en el
   desplegable de funciones y presionar **Ejecutar**. La primera vez
   Google va a pedir que autorices los permisos: aceptalos con la
   cuenta dueña de la planilla. Esto crea la hoja "Resultados" con
   sus encabezados.
6. Ir a **Implementar → Nueva implementación**.
   - Tipo de implementación: **Aplicación web**.
   - Descripción: la que quieras.
   - Ejecutar como: **Yo (tu cuenta)**.
   - Quién tiene acceso: **Cualquier usuario**.
   - Presionar **Implementar** y **Autorizar acceso** si lo vuelve a pedir.
7. Copiar la URL que termina en `/exec`.
8. En el repositorio, abrir `js/config.js` y reemplazar:
   ```js
   URL_APPS_SCRIPT: "PEGAR_AQUI_LA_URL_DE_TU_APPS_SCRIPT",
   ```
   por la URL copiada. Subir el cambio a GitHub (commit + push).

> **Nota:** cada vez que modifiques el código de `Code.gs` desde el editor
> de Apps Script tenés que crear una **nueva implementación** (o editar la
> existente con "Nueva versión") para que los cambios se reflejen en la
> URL publicada.

### ¿Qué se guarda en la planilla?

Cada vez que un alumno presiona "Corregir" se agrega una fila con:
fecha y hora, establecimiento, nombre del alumno, id y nombre de la
actividad, puntaje, total de preguntas, porcentaje, y un detalle en
formato JSON con la respuesta dada y la respuesta correcta de cada
ejercicio (útil para ver en qué se equivocó cada alumno).

## 3. Cómo agregar una actividad nueva (para escalar la app)

No hace falta tocar el índice ni el motor de corrección. Pasos:

1. Copiar un archivo `actividades/*.html` existente como plantilla
   (por ejemplo `club-porcentajes.html`) y renombrarlo, por ejemplo
   `actividades/viaje-litros.html`.
2. Dentro de `<section class="tarjeta-consigna" id="lista-preguntas">`
   armar las preguntas nuevas. Cada pregunta es un bloque:
   ```html
   <div class="pregunta" data-enunciado-corto="Resumen corto de la pregunta">
     <label>Enunciado completo…</label>
     <div class="fila-respuesta">
       <input type="text" data-respuesta="42" data-tipo="numero" data-tolerancia="0.01" />
     </div>
     <span class="retro"></span>
   </div>
   ```
   - `data-respuesta`: valor correcto.
   - `data-tipo`: `"numero"` (por defecto) o `"texto"` (compara texto,
     sin importar mayúsculas).
   - `data-tolerancia`: margen de error aceptado para respuestas
     numéricas (por ejemplo `0.01` para admitir redondeos).
   - Para preguntas de opción múltiple, usar radios con el mismo
     `name` dentro de `.opciones-mc`, y poner `data-respuesta="valor"`
     únicamente en el `input` cuyo `value` sea la opción correcta.
3. Crear `actividades/viaje-litros.js` con:
   ```js
   configurarActividad({
     actividadId: "viaje-litros",
     actividadTitulo: "El viaje de egresados: capacidad y equipaje"
   });
   ```
4. En `js/activities-data.js`, agregar un objeto nuevo al array
   `ACTIVIDADES` con `id`, `titulo`, `descripcion`, `bloque`, `eje`,
   `archivo`, `preguntas` y `duracion`. La landing page se actualiza
   sola.
5. Subir los archivos nuevos al repositorio (commit + push). GitHub
   Pages se actualiza automáticamente en unos minutos.

No es necesario editar `apps-script/Code.gs` ni crear una planilla
nueva: cualquier actividad que uses `configurarActividad(...)` ya
envía sus resultados a la misma hoja "Resultados", identificados por
`actividadId` y `actividadTitulo`.

## 4. Probar en local

Como es un sitio estático, alcanza con abrir `index.html` en el
navegador. Si tu navegador bloquea `fetch` por política de archivos
locales (`file://`), podés levantar un servidor simple:

```bash
# Python 3
python -m http.server 8000
# luego abrir http://localhost:8000
```

## 5. Créditos

Actividades basadas en el material "Aventureros de la Matemática, un
recorrido lleno de descubrimientos" — 7° grado — Dirección General de
Escuelas, Provincia de Mendoza (PEAMM / Mendoza Mejora Aprendiendo
Matemática).
