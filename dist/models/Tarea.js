"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Tarea = void 0;
class Tarea {
    constructor(props) {
        var _a, _b, _c, _d;
        this._id = (_a = props.id) !== null && _a !== void 0 ? _a : "";
        this._titulo = props.titulo;
        this._descripcion = props.descripcion;
        this._dificultad = props.dificultad;
        this._estado = (_b = props.estado) !== null && _b !== void 0 ? _b : "Pendiente";
        this._createdAt = (_c = props.createdAt) !== null && _c !== void 0 ? _c : new Date();
        this._dueDate = (_d = props.dueDate) !== null && _d !== void 0 ? _d : null;
    }
    static fromObject(obj) {
        var _a, _b, _c, _d, _e, _f;
        const createdAt = obj.createdAt ? new Date(obj.createdAt) : new Date();
        // Soporte de archivos viejos: { dia, mes, anio } (mes 1-12) en vez de dueDate ISO
        const dueDate = obj.dueDate
            ? new Date(obj.dueDate)
            : typeof obj.dia === "number" && typeof obj.mes === "number" && typeof obj.anio === "number"
                ? new Date(obj.anio, obj.mes - 1, obj.dia)
                : null;
        const estado = obj.estado === "Pendiente" || obj.estado === "En curso" || obj.estado === "Terminada"
            ? obj.estado
            : obj._estado === "Pendiente" || obj._estado === "En curso" || obj._estado === "Terminada"
                ? obj._estado
                : "Pendiente";
        //explicacion: Esta función estática fromObject toma un objeto genérico como argumento y crea una nueva instancia 
        // de la clase Tarea a partir de las propiedades del objeto. Primero, verifica si el objeto tiene una propiedad 
        // createdAt y, si es así, la convierte en un objeto Date; de lo contrario, establece la fecha de creación como la 
        // fecha actual. Luego, hace lo mismo para la propiedad dueDate. Para el estado de la tarea, verifica si el objeto 
        // tiene una propiedad estado válida ("Pendiente", "En curso" o "Terminada") y, si no, intenta usar una propiedad 
        // alternativa _estado. Si ninguna de estas propiedades es válida, establece el estado predeterminado como
        //  "Pendiente". Finalmente, devuelve una nueva instancia de Tarea con las propiedades extraídas del objeto.
        return new Tarea({
            id: (_b = (_a = obj.id) !== null && _a !== void 0 ? _a : obj.ID) !== null && _b !== void 0 ? _b : "",
            titulo: (_d = (_c = obj.titulo) !== null && _c !== void 0 ? _c : obj._titulo) !== null && _d !== void 0 ? _d : "",
            descripcion: (_f = (_e = obj.descripcion) !== null && _e !== void 0 ? _e : obj._descripcion) !== null && _f !== void 0 ? _f : "",
            dificultad: typeof obj.dificultad === "number"
                ? obj.dificultad
                : typeof obj._dificultad === "number"
                    ? obj._dificultad
                    : 1,
            estado,
            createdAt,
            dueDate,
        });
    }
    toJSON() {
        return {
            id: this.id,
            titulo: this.titulo,
            descripcion: this.descripcion,
            dificultad: this.dificultad,
            estado: this.estado,
            createdAt: this.createdAt.toISOString(),
            dueDate: this.dueDate ? this.dueDate.toISOString() : null,
        };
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
    get createdAt() {
        return this._createdAt;
    }
    set createdAt(value) {
        this._createdAt = value;
    }
    get dueDate() {
        return this._dueDate;
    }
    set dueDate(value) {
        this._dueDate = value;
    }
}
exports.Tarea = Tarea;
