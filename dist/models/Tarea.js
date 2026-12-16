"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Tarea = void 0;
/**
 * Tarea del gestor.
 *
 * Regla de eliminación: es LÓGICA (soft delete). Una tarea eliminada NO se
 * borra del arreglo ni de SQLite: se marca con `fechaEliminacion` y deja de
 * listarse en las operaciones normales.
 *
 * La conversión a/desde filas de SQLite vive en `domain/TareaMapper.ts` para
 * que esta clase solo represente el concepto Tarea.
 */
class Tarea {
    constructor(props) {
        var _a, _b, _c, _d, _e;
        this._id = (_a = props.id) !== null && _a !== void 0 ? _a : "";
        this._titulo = props.titulo;
        this._descripcion = props.descripcion;
        this._dificultad = props.dificultad;
        this._estado = (_b = props.estado) !== null && _b !== void 0 ? _b : "Pendiente";
        this._createdAt = (_c = props.fechaCreacion) !== null && _c !== void 0 ? _c : new Date();
        this._fechaprevista = (_d = props.fechaprevista) !== null && _d !== void 0 ? _d : null;
        this._fechaEliminacion = (_e = props.eliminada) !== null && _e !== void 0 ? _e : null;
    }
    /** Marca la tarea como eliminada (soft delete) en la fecha indicada. */
    marcarEliminada(fecha) {
        this._fechaEliminacion = fecha;
    }
    /** ¿La tarea fue eliminada lógicamente? */
    estaEliminada() {
        return this._fechaEliminacion !== null;
    }
    get id() {
        return this._id;
    }
    set id(value) {
        this._id = value;
    }
    get titulo() {
        return this._titulo;
    }
    set titulo(value) {
        this._titulo = value;
    }
    get descripcion() {
        return this._descripcion;
    }
    set descripcion(value) {
        this._descripcion = value;
    }
    get dificultad() {
        return this._dificultad;
    }
    set dificultad(value) {
        this._dificultad = value;
    }
    get estado() {
        return this._estado;
    }
    set estado(value) {
        this._estado = value;
    }
    get fechaCreacion() {
        return this._createdAt;
    }
    set fechaCreacion(value) {
        this._createdAt = value;
    }
    get fechaprevista() {
        return this._fechaprevista;
    }
    set fechaprevista(value) {
        this._fechaprevista = value;
    }
    get fechaEliminacion() {
        return this._fechaEliminacion;
    }
    set fechaEliminacion(value) {
        this._fechaEliminacion = value;
    }
}
exports.Tarea = Tarea;
