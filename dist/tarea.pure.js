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
