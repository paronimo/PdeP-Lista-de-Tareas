import fs from "fs";
import path from "path";
import sqlite3 from "sqlite3";

/* La carpeta que contiene este módulo: src/db (ts-node) o dist/db (compilado). */
const carpetaActual = __dirname;
const esCompilado = path.basename(path.dirname(carpetaActual)) === "dist";

/* Carpeta de la base de datos: siempre <proyecto>/src/db, sin importar desde dónde se ejecute node. */
export const DB_DIR = esCompilado ? path.resolve(carpetaActual, "..", "..", "src", "db") : carpetaActual;

/* Ruta del archivo SQLite: <proyecto>/src/db/tareas.db */
export const DB_PATH = path.resolve(DB_DIR, "tareas.db");

/* Ruta del archivo con el esquema (tabla tareas). */
export const ESQUEMA_PATH = path.resolve(DB_DIR, "esquema.sql");

/* Asegura que exista la carpeta donde vivirá el archivo .db */
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

// Abre (o crea si no existe) el archivo de base de datos
const db = new sqlite3.Database(DB_PATH, (error) => {
  if (error) {
    console.error("Error al abrir la base de datos:", error);
  }
});

/* Operaciones asíncronas (promesas) sobre la base, para poder usarlas sin callbacks anidados. */
export const run = (sql: string, params: unknown[] = []): Promise<void> =>
  new Promise((resolve, reject) => {
    db.run(sql, params, (error) => (error ? reject(error) : resolve()));
  });

export const all = <T = any>(sql: string, params: unknown[] = []): Promise<T[]> =>
  new Promise((resolve, reject) => {
    db.all(sql, params, (error, rows: T[]) => (error ? reject(error) : resolve(rows)));
  });

/* Cierra la conexión con el archivo .db (se usa al salir del programa). */
export const cerrarDB = (): Promise<void> =>
  new Promise((resolve, reject) => {
    db.close((error) => (error ? reject(error) : resolve()));
  });

export default db;
