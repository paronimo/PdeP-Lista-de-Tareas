"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cerrarDB = exports.all = exports.run = exports.ESQUEMA_PATH = exports.DB_PATH = exports.DB_DIR = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const sqlite3_1 = __importDefault(require("sqlite3"));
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
