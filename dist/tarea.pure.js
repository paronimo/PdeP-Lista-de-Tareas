"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.obtenerTextoDificultad = exports.mapearEstado = exports.setTitulo = exports.crearTareaVacia = void 0;
const Tarea_1 = require("./models/Tarea");
const TareaMapper_1 = require("./domain/TareaMapper");
/*
 * Funciones PURAS sobre tareas (mismo input -> mismo output, sin efectos).
 * No leen la base, no imprimen y no modifican la tarea que reciben.
 */
/** Crea una Tarea con valores por defecto y los datos ya recibidos. */
const crearTareaVacia = (id) => new Tarea_1.Tarea({
    id,
    titulo: "",
    descripcion: "",
    dificultad: 1,
    estado: "Pendiente",
    fechaCreacion: new Date(0),
});
exports.crearTareaVacia = crearTareaVacia;
/**
 * Devuelve una tarea NUEVA con el título cambiado, sin mutar la original.
 * Pasa por el mapper plano (fila) para no compartir estado con la original.
 */
const setTitulo = (t, titulo) => (0, TareaMapper_1.filaATarea)(Object.assign(Object.assign({}, (0, TareaMapper_1.tareaAFila)(t)), { titulo }), new Date(0));
exports.setTitulo = setTitulo;
/** Mapea el número del menú (1, 2, 3) al estado correspondiente. */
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
/** Devuelve el texto de la dificultad (1..5) recortado a lo permitido. */
const obtenerTextoDificultad = (d) => {
    const nombres = ["", "Facilísimo", "Fácil", "Medio", "Complicado", "Difícilísimo"];
    const nivel = Math.min(Math.max(Math.trunc(d), 1), 5);
    return nombres[nivel];
};
exports.obtenerTextoDificultad = obtenerTextoDificultad;
