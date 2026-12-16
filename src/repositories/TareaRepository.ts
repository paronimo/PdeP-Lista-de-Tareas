import { Tarea } from "../models/Tarea";
import { cargarTareasSQLite, guardarTareasSQLite } from "../storage/persistencia";
import { filaATarea, tareaAFila } from "../domain/TareaMapper";

/** Contrato de almacenamiento: el servicio no sabe si es SQLite, JSON, etc. */
export interface TareaRepository {
  /** Lee todas las tareas (activas y eliminadas). */
  load(): Promise<Tarea[]>;
  /** Reemplaza el contenido guardado por la lista recibida. */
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
 *       return cargarTareas().map((obj) => Tarea.fromObject(obj));
 *     }
 *
 *     save(tasks: Tarea[]): void {
 *       guardarTareas(tasks.map((task) => task.toJSON()));
 *     }
 *   }
 *
 * La idea de fondo se mantiene: como el repositorio es intercambiable, ni
 * Tarea ni TareaService supieron del cambio de JSON a SQLite. Lo único que
 * cambió es que SQLite es asíncrono (load/save devuelven Promise) y que la
 * traducción fila <-> Tarea ahora vive en el mapper.
 * ============================================================================
 */

/**
 * Implementación sobre SQLite (src/db/tareas.db).
 * El mapper (`filaATarea`/`tareaAFila`) se encarga de la traducción; acá solo
 * se coordina.
 */
export class SqliteTareaRepository implements TareaRepository {
  /**
   * Lee la tabla y devuelve las tareas como instancias del dominio.
   * Las filas que lleguen corruptas se descartan para no romper el arranque.
   */
  async load(): Promise<Tarea[]> {
    try {
      const filas = await cargarTareasSQLite();
      const ahora = new Date();
      return filas
        .map((fila) => {
          try {
            return filaATarea(fila, ahora);
          } catch {
            return null;
          }
        })
        .filter((tarea): tarea is Tarea => tarea !== null);
    } catch (error) {
      console.error("Error al cargar tareas de la base:", error);
      return [];
    }
  }

  /** Guarda la lista completa (incluidas las eliminadas lógicamente). */
  async save(tasks: Tarea[]): Promise<void> {
    try {
      await guardarTareasSQLite(tasks.map(tareaAFila));
    } catch (error) {
      console.error("Error al guardar tareas en la base:", error);
    }
  }
}
