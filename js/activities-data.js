/* ============================================================
   REGISTRO DE ACTIVIDADES
   ------------------------------------------------------------
   Para agregar una actividad nueva a la app:
     1. Crear el par de archivos actividades/mi-actividad.html
        y actividades/mi-actividad.js (podés copiar una existente
        como plantilla).
     2. Agregar un objeto nuevo a la lista ACTIVIDADES de abajo.
     3. Listo: la landing page (index.html) se arma sola a partir
        de este archivo, no hace falta tocar el HTML del índice.

   Campos de cada actividad:
     id          -> identificador único (se usa al enviar a Sheets)
     titulo      -> nombre visible en la tarjeta
     descripcion -> bajada corta
     bloque      -> nombre del bloque temático del cuadernillo
                    (se usa para agrupar tarjetas en la landing)
     eje         -> "numero" | "geometria" | "estadistica" | "algebra"
     archivo     -> ruta al html de la actividad
     preguntas   -> cantidad de ejercicios (solo informativo)
     duracion    -> estimación en minutos (solo informativo)
   ============================================================ */

const ACTIVIDADES = [
  {
    id: "club-porcentajes",
    titulo: "El Club del Barrio: porcentajes y proporciones",
    descripcion: "Deportes preferidos, gráfico circular, la rifa del club y la tabla de la gaseosa.",
    bloque: "El Club del Barrio",
    eje: "numero",
    archivo: "actividades/club-porcentajes.html",
    preguntas: 10,
    duracion: 15
  },
  {
    id: "cantina-decimales",
    titulo: "La Cantina: cálculo con decimales",
    descripcion: "Pago contado vs. billetera virtual. Practicá multiplicaciones y sumas con decimales.",
    bloque: "El Club del Barrio",
    eje: "numero",
    archivo: "actividades/cantina-decimales.html",
    preguntas: 8,
    duracion: 12
  },
  {
    id: "proporcionalidad-vasos",
    titulo: "Proporcionalidad directa: vasos y litros",
    descripcion: "Completá la tabla, encontrá la constante y escribí la fórmula de la relación.",
    bloque: "El Club del Barrio",
    eje: "algebra",
    archivo: "actividades/proporcionalidad-vasos.html",
    preguntas: 9,
    duracion: 15
  },
  {
    id: "angulos-futbol",
    titulo: "Entrenamiento táctico: ángulos de tiro",
    descripcion: "Grados, minutos y segundos. Suma de ángulos interiores de triángulos y cuadriláteros.",
    bloque: "El Club del Barrio",
    eje: "geometria",
    archivo: "actividades/angulos-futbol.html",
    preguntas: 9,
    duracion: 15
  }

  /* Ejemplo de cómo se vería la próxima actividad a agregar:
  {
    id: "viaje-egresados-litros",
    titulo: "El viaje de egresados: capacidad y equipaje",
    descripcion: "Toneladas, litros y volumen de valijas.",
    bloque: "El Viaje de Egresados",
    eje: "numero",
    archivo: "actividades/viaje-litros.html",
    preguntas: 10,
    duracion: 15
  },
  */
];

// Nombres visibles y color de cada eje (para las etiquetas de las tarjetas)
const EJES_INFO = {
  numero:      { nombre: "Número y Operaciones",     clase: "eje-numero" },
  geometria:   { nombre: "Geometría y Medida",        clase: "eje-geometria" },
  estadistica: { nombre: "Estadística y Probabilidad", clase: "eje-estadistica" },
  algebra:     { nombre: "Álgebra y Funciones",        clase: "eje-algebra" }
};
