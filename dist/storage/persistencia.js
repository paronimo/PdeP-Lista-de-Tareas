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
exports.inicializarTablaTareas = inicializarTablaTareas;
exports.cargarTareasSQLite = cargarTareasSQLite;
exports.guardarTareasSQLite = guardarTareasSQLite;
const fs_1 = __importDefault(require("fs"));
const db_1 = require("../db/db");
/*
 * ============================================================================
 * PERSISTENCIA EN SQLITE
 * ============================================================================
 * La tabla `tareas` vive en src/db/tareas.db. Este módulo NO conoce el dominio:
 * solo mueve filas de texto/números entre la base y el arreglo que recibe.
 *
 * Las fechas se guardan como texto ISO y la "ausencia" se representa con '' en
 * vez de NULL para que las columnas sean siempre TEXT NOT NULL y no haya que
 * manejar null/undefined en cada lectura.
 * ============================================================================
 */
/** Reemplaza los INSERT uno atrás del otro sin bloquear. */
const insertarUna = (fila) => (0, db_1.run)(`INSERT INTO tareas (id, titulo, descripcion, dificultad, estado, created_at, due_date, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [fila.id, fila.titulo, fila.descripcion, fila.dificultad, fila.estado, fila.created_at, fila.due_date, fila.deleted_at]);
/** Devuelve true si una columna existe en la tabla tareas. */
const existeColumna = (columna) => __awaiter(void 0, void 0, void 0, function* () {
    const columnas = yield (0, db_1.all)("PRAGMA table_info(tareas)");
    return columnas.some((c) => c.name === columna);
});
/**
 * Crea la tabla si no existe.
 *
 * Si la tabla ya existía con el esquema viejo (otro nombre de columna o sin
 * deleted_at), la adapta para que la app siga funcionando sin perder datos:
 *   - created_at  <- createdAt
 *   - due_date    <- dueDate
 *   - deleted_at  nueva, vacía (todas las tareas viejas quedan activas)
 */
function inicializarTablaTareas() {
    return __awaiter(this, void 0, void 0, function* () {
        const esquema = fs_1.default.readFileSync(db_1.ESQUEMA_PATH, "utf-8");
        yield (0, db_1.run)(esquema);
        if (!(yield existeColumna("created_at")) && (yield existeColumna("createdAt"))) {
            yield (0, db_1.run)("ALTER TABLE tareas RENAME COLUMN createdAt TO created_at");
        }
        if (!(yield existeColumna("due_date")) && (yield existeColumna("dueDate"))) {
            yield (0, db_1.run)("ALTER TABLE tareas RENAME COLUMN dueDate TO due_date");
        }
        if (!(yield existeColumna("deleted_at"))) {
            yield (0, db_1.run)("ALTER TABLE tareas ADD COLUMN deleted_at TEXT NOT NULL DEFAULT ''");
        }
    });
}
/** Devuelve todas las filas de la tabla (activas y eliminadas). */
function cargarTareasSQLite() {
    return __awaiter(this, void 0, void 0, function* () {
        yield inicializarTablaTareas();
        return (0, db_1.all)(`SELECT id, titulo, descripcion, dificultad, estado,
            COALESCE(created_at, '') AS created_at,
            COALESCE(due_date, '')   AS due_date,
            COALESCE(deleted_at, '') AS deleted_at
     FROM tareas`);
    });
}
/**
 * Reemplaza TODO el contenido de la tabla por las filas recibidas.
 * Escribe las eliminadas también: el soft delete vive como dato, no como
 * ausencia. Devuelve true si se guardó o false si hubo error.
 */
function guardarTareasSQLite(filas) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            yield inicializarTablaTareas();
            yield (0, db_1.run)("DELETE FROM tareas");
            yield filas.reduce((anterior, fila) => anterior.then(() => insertarUna(fila)), Promise.resolve());
            return true;
        }
        catch (error) {
            console.error("Error al guardar tareas:", error);
            return false;
        }
    });
}
