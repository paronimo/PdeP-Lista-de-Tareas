"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cerrarDB = exports.all = exports.run = exports.ESQUEMA_PATH = exports.DB_PATH = exports.DB_DIR = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const sqlite3_1 = __importDefault(require("sqlite3"));
/*
 * ============================================================================
 * PERSISTENCIA ANTERIOR (JSON) - SE CONSERVA SOLO COMO REFERENCIA
 * ============================================================================
 * Antes de migrar, los datos NO se guardaban en SQLite sino en un archivo JSON
 * (src/tarea.json) usando la API de sistema de archivos de Node (fs).
 *
 * La versión anterior de este módulo era, en esencia:
 *
 *   import fs from "fs";
 *   import path from "path";
 *
 *   // Ruta del archivo JSON donde vivían todas las tareas.
 *   export const TAREAS_PATH = path.resolve(__dirname, "..", "tarea.json");
 *
 *   // Leía el archivo entero y lo parseaba a un array de objetos planos.
 *   export const leerArchivo = (): any[] => {
 *     if (!fs.existsSync(TAREAS_PATH)) return [];
 *     const contenido = fs.readFileSync(TAREAS_PATH, "utf-8");
 *     return JSON.parse(contenido);
 *   };
 *
 *   // Serializaba TODA la lista y sobreescribía el archivo.
 *   export const escribirArchivo = (tareas: any[]): void => {
 *     fs.writeFileSync(TAREAS_PATH, JSON.stringify(tareas, null, 2), "utf-8");
 *   };
 *
 * Problemas de ese esquema (motivo de la migración a SQLite):
 *   - Se reserializaba el archivo COMPLETO en cada alta, edición o baja
 *     (persistía el estado completo de la lista, no una operación puntual).
 *   - No había tipos ni validación: cualquier JSON malformado rompía el parseo.
 *   - No había consultas: todo se filtraba en memoria con .filter().
 *   - Las fechas viajaban como texto y se reinterpretaban al deserializar.
 *   - Sin concurrencia segura ni integridad (podían quedar ids duplicados).
 *
 * Hoy este módulo SOLO habla SQLite: el archivo real en disco es
 * <proyecto>/src/db/tareas.db y los datos viven en la tabla "tareas".
 * El archivo src/tarea.json ya no se lee ni se escribe (quedó como documento
 * histórico del formato viejo); no borres este bloque si necesitás explicar
 * qué se reemplazó en el TP.
 * ============================================================================
 */
/* La carpeta que contiene este módulo: src/db (ts-node) o dist/db (compilado). */
const carpetaActual = __dirname;
const esCompilado = path_1.default.basename(path_1.default.dirname(carpetaActual)) === "dist";
/* Carpeta de la base de datos: siempre <proyecto>/src/db, sin importar desde dónde se ejecute node. */
exports.DB_DIR = esCompilado ? path_1.default.resolve(carpetaActual, "..", "..", "src", "db") : carpetaActual;
/* Ruta del archivo SQLite: <proyecto>/src/db/tareas.db */
exports.DB_PATH = path_1.default.resolve(exports.DB_DIR, "tareas.db");
/* Ruta del archivo con el esquema (tabla tareas). */
exports.ESQUEMA_PATH = path_1.default.resolve(exports.DB_DIR, "esquema.sql");
/* Asegura que exista la carpeta donde vivirá el archivo .db */
fs_1.default.mkdirSync(path_1.default.dirname(exports.DB_PATH), { recursive: true });
// Abre (o crea si no existe) el archivo de base de datos
const db = new sqlite3_1.default.Database(exports.DB_PATH, (error) => {
    if (error) {
        console.error("Error al abrir la base de datos:", error);
    }
});
/* Operaciones asíncronas (promesas) sobre la base, para poder usarlas sin callbacks anidados. */
const run = (sql, params = []) => new Promise((resolve, reject) => {
    db.run(sql, params, (error) => (error ? reject(error) : resolve()));
});
exports.run = run;
const all = (sql, params = []) => new Promise((resolve, reject) => {
    db.all(sql, params, (error, rows) => (error ? reject(error) : resolve(rows)));
});
exports.all = all;
/* Cierra la conexión con el archivo .db (se usa al salir del programa). */
const cerrarDB = () => new Promise((resolve, reject) => {
    db.close((error) => (error ? reject(error) : resolve()));
});
exports.cerrarDB = cerrarDB;
exports.default = db;
