"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.guardarTareasSQLite = exports.cargarTareasSQLite = exports.inicializarTablaTareas = void 0;
const fs_1 = __importDefault(require("fs"));
const db_1 = require("../db/db");
/* Crea la tabla de tareas (src/db/tareas.db) si todavía no existe, usando el esquema de src/db/esquema.sql. */
const inicializarTablaTareas = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const esquema = fs_1.default.readFileSync(db_1.ESQUEMA_PATH, "utf-8");
        yield (0, db_1.run)(esquema);
    }
    catch (error) {
        console.error("Error al crear la tabla de tareas:", error);
        throw error;
    }
});
exports.inicializarTablaTareas = inicializarTablaTareas;
/* Selecciona todas las tareas guardadas en la base. No conoce el dominio. */
const cargarTareasSQLite = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield (0, exports.inicializarTablaTareas)();
        return yield (0, db_1.all)("SELECT id, titulo, descripcion, dificultad, estado, createdAt, dueDate FROM tareas");
    }
    catch (error) {
        console.error("Error al cargar tareas:", error);
        return [];
    }
});
exports.cargarTareasSQLite = cargarTareasSQLite;
/* Reemplaza TODO el contenido de la tabla por la lista recibida (mismo comportamiento que sobreescribir el JSON). */
const guardarTareasSQLite = (datos) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        yield (0, exports.inicializarTablaTareas)();
        yield (0, db_1.run)("DELETE FROM tareas");
        for (const item of datos) {
            yield (0, db_1.run)(`INSERT INTO tareas (id, titulo, descripcion, dificultad, estado, createdAt, dueDate)
         VALUES (?, ?, ?, ?, ?, ?, ?)`, [item.id, item.titulo, item.descripcion, item.dificultad, item.estado, item.createdAt, (_a = item.dueDate) !== null && _a !== void 0 ? _a : null]);
        }
        return true;
    }
    catch (error) {
        console.error("Error al guardar tareas:", error);
        return false;
    }
});
exports.guardarTareasSQLite = guardarTareasSQLite;
