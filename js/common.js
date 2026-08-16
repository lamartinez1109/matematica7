/* ============================================================
   COMMON.JS
   Funciones compartidas por la landing page y por todas las
   actividades: identificación del alumno y envío de resultados.
   ============================================================ */

const CLAVE_ALUMNO = "amm7_nombre_alumno";
const CLAVE_HISTORIAL = "amm7_historial_resultados";

/* ---------- Nombre del alumno (se pide una sola vez por dispositivo) ---------- */

function obtenerNombreAlumno() {
  return localStorage.getItem(CLAVE_ALUMNO) || "";
}

function guardarNombreAlumno(nombre) {
  localStorage.setItem(CLAVE_ALUMNO, nombre.trim());
}

/**
 * Muestra el chip con el nombre del alumno en la barra superior
 * (si existe el elemento #chip-alumno en la página) y permite
 * tocarlo para cambiarlo.
 */
function inicializarChipAlumno() {
  const chip = document.getElementById("chip-alumno");
  if (!chip) return;

  function actualizarTexto() {
    const nombre = obtenerNombreAlumno();
    chip.textContent = nombre ? `👤 ${nombre}` : "👤 Ingresar nombre";
  }

  chip.addEventListener("click", () => {
    pedirNombreAlumno(true).then(actualizarTexto);
  });

  actualizarTexto();
}

/**
 * Pide el nombre del alumno mediante un modal simple.
 * @param {boolean} forzar - si es true, muestra el modal aunque ya haya nombre guardado.
 * @returns {Promise<string>} nombre ingresado
 */
function pedirNombreAlumno(forzar) {
  return new Promise((resolve) => {
    const existente = obtenerNombreAlumno();
    if (existente && !forzar) {
      resolve(existente);
      return;
    }

    const overlay = document.createElement("div");
    overlay.className = "overlay-modal";
    overlay.innerHTML = `
      <div class="caja-modal">
        <h3>¿Cómo te llamás?</h3>
        <p>Escribí tu nombre y apellido. Así vamos a poder guardar tus resultados.</p>
        <input type="text" id="input-nombre-modal" placeholder="Ej: Juana Pérez" value="${existente.replace(/"/g, '')}" />
        <button class="boton" id="btn-confirmar-nombre">Continuar</button>
      </div>
    `;
    document.body.appendChild(overlay);

    const input = overlay.querySelector("#input-nombre-modal");
    input.focus();

    function confirmar() {
      const valor = input.value.trim();
      if (!valor) {
        input.style.borderColor = "var(--rojo-error)";
        return;
      }
      guardarNombreAlumno(valor);
      document.body.removeChild(overlay);
      resolve(valor);
    }

    overlay.querySelector("#btn-confirmar-nombre").addEventListener("click", confirmar);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") confirmar();
    });
  });
}

/* ---------- Envío de resultados ---------- */

/**
 * Envía el resultado de una actividad a Google Sheets (vía Apps Script)
 * y opcionalmente guarda copia en el historial local.
 *
 * @param {Object} datos
 * @param {string} datos.actividadId
 * @param {string} datos.actividadTitulo
 * @param {number} datos.puntaje       - respuestas correctas
 * @param {number} datos.total         - total de preguntas
 * @param {Array}  datos.detalle       - lista de { pregunta, respuestaAlumno, respuestaCorrecta, correcto }
 * @returns {Promise<{ok: boolean, mensaje: string}>}
 */
async function enviarResultado(datos) {
  const nombre = await pedirNombreAlumno(false);
  const porcentaje = datos.total > 0 ? Math.round((datos.puntaje / datos.total) * 100) : 0;

  const payload = {
    fecha: new Date().toISOString(),
    establecimiento: (typeof CONFIG !== "undefined" && CONFIG.ESTABLECIMIENTO) || "",
    alumno: nombre,
    actividadId: datos.actividadId,
    actividadTitulo: datos.actividadTitulo,
    puntaje: datos.puntaje,
    total: datos.total,
    porcentaje: porcentaje,
    detalle: JSON.stringify(datos.detalle || [])
  };

  if (typeof CONFIG !== "undefined" && CONFIG.GUARDAR_HISTORIAL_LOCAL) {
    guardarEnHistorialLocal(payload);
  }

  if (
    typeof CONFIG === "undefined" ||
    !CONFIG.URL_APPS_SCRIPT ||
    CONFIG.URL_APPS_SCRIPT.indexOf("PEGAR_AQUI") !== -1
  ) {
    console.warn("CONFIG.URL_APPS_SCRIPT no está configurada todavía. El resultado no se envió a Sheets.");
    return { ok: false, mensaje: "Falta configurar la conexión con Google Sheets (js/config.js)." };
  }

  try {
    // Se usa "no-cors" + text/plain porque Apps Script Web Apps
    // no siempre responden con encabezados CORS habilitados.
    // Con esta configuración no podemos leer la respuesta, pero
    // el POST sí llega y se registra en la planilla.
    await fetch(CONFIG.URL_APPS_SCRIPT, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    return { ok: true, mensaje: "Resultado enviado a la planilla ✅" };
  } catch (error) {
    console.error("Error al enviar resultado:", error);
    return { ok: false, mensaje: "No se pudo enviar el resultado. Se guardó una copia local." };
  }
}

function guardarEnHistorialLocal(payload) {
  const historial = JSON.parse(localStorage.getItem(CLAVE_HISTORIAL) || "[]");
  historial.push(payload);
  localStorage.setItem(CLAVE_HISTORIAL, JSON.stringify(historial));
}

function obtenerHistorialLocal() {
  return JSON.parse(localStorage.getItem(CLAVE_HISTORIAL) || "[]");
}

/* ---------- Comparación numérica con tolerancia ---------- */

/**
 * Compara la respuesta de un input de texto/número con un valor
 * esperado, permitiendo coma o punto decimal y una tolerancia.
 */
function respuestaNumericaCorrecta(valorIngresado, valorEsperado, tolerancia = 0.01) {
  if (valorIngresado === null || valorIngresado === undefined) return false;
  const limpio = String(valorIngresado).trim().replace(",", ".");
  if (limpio === "") return false;
  const numero = parseFloat(limpio);
  if (isNaN(numero)) return false;
  return Math.abs(numero - valorEsperado) <= tolerancia;
}

/* ---------- Motor genérico de corrección para tarjetas de pregunta ---------- */

/**
 * Recorre todas las preguntas con la clase .pregunta dentro de un
 * contenedor, revisa cada input marcado con [data-respuesta] o
 * [data-respuestas] (para varias respuestas válidas) y pinta el
 * resultado. Devuelve { puntaje, total, detalle }.
 */
function corregirPreguntas(contenedorSelector) {
  const contenedor = document.querySelector(contenedorSelector);
  const preguntas = contenedor.querySelectorAll(".pregunta");
  let puntaje = 0;
  const detalle = [];

  preguntas.forEach((pregunta) => {
    const inputs = pregunta.querySelectorAll("input[data-respuesta], select[data-respuesta]");
    let preguntaCorrecta = true;
    let textoRespuestaAlumno = [];
    let textoRespuestaCorrecta = [];

    inputs.forEach((input) => {
      const esperado = input.dataset.respuesta;
      const tolerancia = parseFloat(input.dataset.tolerancia || "0.01");
      const tipo = input.dataset.tipo || "numero";
      let valorInput = input.value;

      let ok;
      if (tipo === "texto") {
        ok = String(valorInput).trim().toLowerCase() === String(esperado).trim().toLowerCase();
      } else {
        ok = respuestaNumericaCorrecta(valorInput, parseFloat(esperado), tolerancia);
      }

      input.classList.remove("correcta", "incorrecta");
      input.classList.add(ok ? "correcta" : "incorrecta");
      if (!ok) preguntaCorrecta = false;

      textoRespuestaAlumno.push(valorInput || "(vacío)");
      textoRespuestaCorrecta.push(esperado);
    });

    // Opción múltiple (radio buttons)
    const radiosNombre = pregunta.querySelector("input[type='radio'][data-respuesta]");
    if (radiosNombre) {
      const nombreGrupo = radiosNombre.name;
      const seleccionado = pregunta.querySelector(`input[name="${nombreGrupo}"]:checked`);
      const esperado = radiosNombre.dataset.respuesta;
      const ok = seleccionado ? seleccionado.value === esperado : false;
      preguntaCorrecta = ok;
      textoRespuestaAlumno = [seleccionado ? seleccionado.value : "(sin responder)"];
      textoRespuestaCorrecta = [esperado];

      pregunta.querySelectorAll(".opciones-mc label").forEach((lbl) => {
        lbl.classList.remove("correcta", "incorrecta");
      });
      if (seleccionado) {
        seleccionado.closest("label").classList.add(ok ? "correcta" : "incorrecta");
      }
    }

    const retro = pregunta.querySelector(".retro");
    if (retro) {
      retro.classList.add("mostrar");
      retro.classList.remove("ok", "mal");
      if (preguntaCorrecta) {
        retro.classList.add("ok");
        retro.textContent = "✔ ¡Correcto!";
      } else {
        retro.classList.add("mal");
        retro.textContent = `✘ Revisá tu respuesta. (Correcta: ${textoRespuestaCorrecta.join(" / ")})`;
      }
    }

    if (preguntaCorrecta) puntaje++;
    detalle.push({
      pregunta: pregunta.dataset.enunciadoCorto || pregunta.querySelector("h3, label")?.textContent?.trim() || "",
      respuestaAlumno: textoRespuestaAlumno.join(" | "),
      respuestaCorrecta: textoRespuestaCorrecta.join(" | "),
      correcto: preguntaCorrecta
    });
  });

  return { puntaje, total: preguntas.length, detalle };
}

/* ---------- Arranque estándar de una actividad ---------- */

/**
 * Conecta el botón "Corregir" de una actividad con el motor de
 * corrección genérico y con el envío a Google Sheets. Pensada para
 * que cada actividad nueva solo necesite llamar a esta función.
 *
 * @param {Object} opciones
 * @param {string} opciones.actividadId
 * @param {string} opciones.actividadTitulo
 * @param {string} [opciones.contenedorSelector="#lista-preguntas"]
 * @param {string} [opciones.botonSelector="#btn-corregir"]
 */
function configurarActividad(opciones) {
  const contenedorSelector = opciones.contenedorSelector || "#lista-preguntas";
  const botonSelector = opciones.botonSelector || "#btn-corregir";

  inicializarChipAlumno();

  const boton = document.querySelector(botonSelector);
  if (!boton) return;

  boton.addEventListener("click", async () => {
    const { puntaje, total, detalle } = corregirPreguntas(contenedorSelector);

    const cajaResultado = document.getElementById("resultado-final");
    const textoPuntaje = document.getElementById("texto-puntaje");
    const textoMensaje = document.getElementById("texto-mensaje");
    const estadoEnvio = document.getElementById("estado-envio");

    if (textoPuntaje) textoPuntaje.textContent = `${puntaje} / ${total}`;
    if (textoMensaje) {
      const porcentaje = total > 0 ? Math.round((puntaje / total) * 100) : 0;
      let mensaje;
      if (porcentaje === 100) mensaje = "¡Excelente! Resolviste todo correctamente. 🎉";
      else if (porcentaje >= 70) mensaje = "¡Muy bien! Repasá los ejercicios marcados en rojo.";
      else mensaje = "Segui practicando: revisá con calma los ejercicios marcados en rojo.";
      textoMensaje.textContent = `${mensaje} (${porcentaje}%)`;
    }
    if (cajaResultado) {
      cajaResultado.style.display = "block";
      cajaResultado.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    boton.disabled = true;
    boton.textContent = "Corregido ✓";

    if (estadoEnvio) estadoEnvio.textContent = "Enviando resultado…";
    const envio = await enviarResultado({
      actividadId: opciones.actividadId,
      actividadTitulo: opciones.actividadTitulo,
      puntaje,
      total,
      detalle
    });
    if (estadoEnvio) estadoEnvio.textContent = envio.mensaje;
  });
}
