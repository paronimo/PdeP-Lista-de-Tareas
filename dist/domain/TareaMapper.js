"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.filaATarea = filaATarea;
exports.tareaAFila = tareaAFila;
const Tarea_1 = require("../models/Tarea");
const predicados_1 = require("./predicados");
/**
 * Convierte un texto ISO (o vacío) en Date.
 * Texto vacío o con formato inválido -> null ("sin fecha").
 */
function textoAFecha(texto) {
    if (!texto)
        return null;
    const fecha = new Date(texto);
    return Number.isNaN(fecha.getTime()) ? null : fecha;
}
/** Convierte una fila de SQLite en una instancia de Tarea. */
function filaATarea(fila, ahora) {
    var _a;
    const fechaCreacion = (_a = textoAFecha(fila.created_at)) !== null && _a !== void 0 ? _a : ahora; // si no hay fecha válida, se usa "ahora"
    const fechaprevista = textoAFecha(fila.due_date);
    const estado = (0, predicados_1.esEstadoValido)(fila.estado) ? fila.estado : "Pendiente";
    return new Tarea_1.Tarea({
        id: fila.id,
        titulo: fila.titulo,
        descripcion: fila.descripcion,
        dificultad: fila.dificultad,
        estado,
        fechaCreacion,
        fechaprevista,
        eliminada: textoAFecha(fila.deleted_at),
    });
}
/** Convierte una Tarea en la fila de datos planos que espera SQLite. */
function tareaAFila(tarea) {
    return {
        id: tarea.id,
        titulo: tarea.titulo,
        descripcion: tarea.descripcion,
        dificultad: tarea.dificultad,
        estado: tarea.estado,
        created_at: tarea.fechaCreacion.toISOString(),
        due_date: tarea.fechaprevista ? tarea.fechaprevista.toISOString() : "",
        deleted_at: tarea.fechaEliminacion ? tarea.fechaEliminacion.toISOString() : "",
    };
}
