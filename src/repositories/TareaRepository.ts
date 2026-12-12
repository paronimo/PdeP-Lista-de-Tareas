import { Tarea } from "../models/Tarea";
import { cargarTareasSQLite, guardarTareasSQLite } from "../storage/persistencia";

export interface TareaRepository {
  load(): Promise<Tarea[]>;
  save(tasks: Tarea[]): Promise<void>;
}

/*
 * ============================================================================
 * REPOSITORIO ANTERIOR (JSON) - SE CONSERVA SOLO COMO REFERENCIA
 * ============================================================================
 * Antes de la migración existía esta implementación de la MISMA interfaz
 * TareaRepository, pero guardando en src/tarea.json:
 *
 *   import { cargarTareas, guardarTareas } from "../storage/persistencia";
 *
 *   export class JsonTareaRepository implements TareaRepository {
 *     load(): Tarea[] {
 *       // Leía el JSON y "revivía" cada objeto plano como instancia de Tarea.
 *       return cargarTareas().map((obj) => Tarea.fromObject(obj));
 *     }
 *
 *     save(tasks: Tarea[]): void {
 *       // Serializaba la lista completa y sobreescribía tarea.json.
 *       guardarTareas(tasks.map((task) => task.toJSON()));
 *     }
 *   }
 *
 * Observación importante del diseño: como el repositorio es intercambiable
 * (ambos implementan TareaRepository), la clase Tarea y TareaService NO se
 * tocaron al pasar de JSON a SQLite. Solo cambió qué clase se instancia en
 * src/index.ts. La única diferencia es que SQLite es asíncrono, por eso aquí
 * load() y save() devuelven Promise.
 * ============================================================================
 */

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
