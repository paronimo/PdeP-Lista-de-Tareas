import fs from "fs";
import { all, ESQUEMA_PATH, run } from "../db/db";

/*
 * ============================================================================
 * PERSISTENCIA ANTERIOR (JSON) - SE CONSERVA SOLO COMO REFERENCIA
 * ============================================================================
 * Las dos funciones principales de este módulo se llamaban antes
 * cargarTareas() y guardarTareas() y trabajaban con JSON, no con SQLite:
 *
 *   import fs from "fs";
 *   import path from "path";
 *
 *   // src/tarea.json (el archivo histórico que todavía está en la carpeta).
 *   export const TAREAS_PATH = path.resolve(__dirname, "..", "tarea.json");
 *
 *   // Lee el archivo JSON y devuelve TODA la lista.
 *   export const cargarTareas = (): any[] => {
 *     try {
 *       if (!fs.existsSync(TAREAS_PATH)) return [];
 *       return JSON.parse(fs.readFileSync(TAREAS_PATH, "utf-8"));
 *     } catch (error) {
 *       console.error("Error al cargar tareas:", error);
 *       return [];
 *     }
 *   };
 *
 *   // Sobreescribe el archivo JSON con la lista completa recibida.
 *   export const guardarTareas = (tareas: any[]): boolean => {
 *     try {
 *       fs.writeFileSync(TAREAS_PATH, JSON.stringify(tareas, null, 2), "utf-8");
 *       return true;
 *     } catch (error) {
 *       console.error("Error al guardar tareas:", error);
 *       return false;
 *     }
 *   };
 *
 * Estas funciones se reemplazaron por cargarTareasSQLite() y
 * guardarTareasSQLite(), que hacen lo mismo pero contra la tabla "tareas"
 * del archivo src/db/tareas.db. Ya no se lee ni se escribe ningún .json.
 * ============================================================================
 */

/* Crea la tabla de tareas (src/db/tareas.db) si todavía no existe, usando el esquema de src/db/esquema.sql. */
export const inicializarTablaTareas = async (): Promise<void> => {
  try {
    const esquema = fs.readFileSync(ESQUEMA_PATH, "utf-8");
    await run(esquema);
  } catch (error) {
    console.error("Error al crear la tabla de tareas:", error);
    throw error;
  }
};

/* Selecciona todas las tareas guardadas en la base. No conoce el dominio. */
export const cargarTareasSQLite = async (): Promise<any[]> => {
  try {
    await inicializarTablaTareas();
    return await all("SELECT id, titulo, descripcion, dificultad, estado, createdAt, dueDate FROM tareas");
  } catch (error) {
    console.error("Error al cargar tareas:", error);
    return [];
  }
};

/* Reemplaza TODO el contenido de la tabla por la lista recibida (mismo comportamiento que sobreescribir el JSON).
 * Nota: el "mismo comportamiento que sobreescribir el JSON" es solo una aclaración
 * histórica: antes se reescribía `tarea.json` completo (guardarTareas). Ahora se hace
 * un DELETE + INSERT en la tabla "tareas", igual en resultado pero dentro de SQLite. */
export const guardarTareasSQLite = async (datos: any[]): Promise<boolean> => {
  try {
    await inicializarTablaTareas();
    await run("DELETE FROM tareas");

    for (const item of datos) {
      await run(
        `INSERT INTO tareas (id, titulo, descripcion, dificultad, estado, createdAt, dueDate)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [item.id, item.titulo, item.descripcion, item.dificultad, item.estado, item.createdAt, item.dueDate ?? null]
      );
    }
    return true;
  } catch (error) {
    console.error("Error al guardar tareas:", error);
    return false;
  }
};
