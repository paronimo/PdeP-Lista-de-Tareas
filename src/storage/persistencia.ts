import fs from "fs";
import { all, ESQUEMA_PATH, run } from "../db/db";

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

/* Reemplaza TODO el contenido de la tabla por la lista recibida (mismo comportamiento que sobreescribir el JSON). */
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
