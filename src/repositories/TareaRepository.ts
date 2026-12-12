import { Tarea } from "../models/Tarea";
import { cargarTareasSQLite, guardarTareasSQLite } from "../storage/persistencia";

export interface TareaRepository {
  load(): Promise<Tarea[]>;
  save(tasks: Tarea[]): Promise<void>;
}

/* Misma interfaz que el repositorio JSON, pero persistiendo en el archivo SQLite (src/db/tareas.db). */
export class SqliteTareaRepository implements TareaRepository {
  async load(): Promise<Tarea[]> {
    try {
      // Lee las filas de la tabla (o [] si la tabla no existe todavía) usando la capa de persistencia.
      const rows = await cargarTareasSQLite();
      if (!Array.isArray(rows)) {
        return [];
      }

      // Cada fila se hidrata como instancia de la clase Tarea.
      return rows.map((row) => Tarea.fromObject(row));
    } catch (error) {
      console.error("Error loading tasks from database:", error);
      return [];
    }
  }

  async save(tasks: Tarea[]): Promise<void> {
    try {
      await guardarTareasSQLite(tasks.map((task) => task.toJSON()));
    } catch (error) {
      console.error("Error saving tasks to database:", error);
    }
  }
}
