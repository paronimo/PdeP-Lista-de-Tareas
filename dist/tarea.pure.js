"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.obtenerTextoDificultad = exports.mapearEstado = exports.setTitulo = exports.crearTareaVacia = void 0;
const Tarea_1 = require("./models/Tarea");
/* Crea una Tarea con valores por defecto (Pura) */
const crearTareaVacia = (id) => new Tarea_1.Tarea({
    id,
    titulo: "",
    descripcion: "",
    dificultad: 1,
    estado: "Pendiente",
});
exports.crearTareaVacia = crearTareaVacia;
/*
 * ============================================================================
 * NOTA HISTÓRICA - DE NOMBRE JSON, PERO YA NO TOCA NINGÚN ARCHIVO .json
 * ============================================================================
 * A pesar del nombre, esta función NUNCA leyó ni escribió src/tarea.json:
 * solo copia los datos de la tarea en memoria a un objeto plano (toJSON) y los
 * vuelve a pasar por fromObject para construir una instancia NUEVA de Tarea.
 *
 * El motivo era mantener la inmutabilidad (estilo funcional, "pura"): en lugar
 * de hacer t.descripcion = x, se devuelve una Tarea distinta con el título
 * cambiado, sin mutar la original.
 *
 * La serialización a JSON de verdad estaba en el repositorio, y hoy eso lo
 * reemplaza SQLite: toJSON()/fromObject() ahora sirven para traducir entre la
 * clase Tarea y las columnas de la tabla "tareas" (src/db/tareas.db).
 * ============================================================================
 */
/* Retorna una nueva tarea con el título asignado (Pura) */
const setTitulo = (t, titulo) => Tarea_1.Tarea.fromObject(Object.assign(Object.assign({}, t.toJSON()), { titulo }));
exports.setTitulo = setTitulo;
/* Mapea el número ingresado a un estado válido (Pura) */
const mapearEstado = (opt) => {
    switch (opt) {
        case 1:
            return "Pendiente";
        case 2:
            return "En curso";
        default:
            return "Terminada";
    }
};
exports.mapearEstado = mapearEstado;
/* Retorna la representación visual formateada de la dificultad (Pura) */
const obtenerTextoDificultad = (d) => {
    const nombres = [
        "",
        "Facilísimo",
        "Fácil",
        "Medio",
        "Complicado",
        "Difícilísimo",
    ];
    return nombres[Math.min(Math.max(d, 1), 5)];
};
exports.obtenerTextoDificultad = obtenerTextoDificultad;
