import { Tarea, TaskStatus } from "../models/Tarea";
import { esEstadoValido } from "./predicados";

/*
 * ============================================================================
 * MAPPER DE TAREAS (Programación Funcional + separación de responsabilidades)
 * ============================================================================
 * La clase Tarea NO debe saber cómo se guarda en SQLite. Este módulo traduce
 * entre:
 *   - FILA de la tabla `tareas` (todo texto o números, fechas en ISO)  ->  Tarea
 *   - Tarea                                                             ->  FILA
 *
 * Ambas funciones son PURAS: solo transforman sus parámetros, no tocan la base
 * ni el reloj. Por eso `filaATarea` recibe `ahora` como parámetro (lo usa solo
 * cuando la fila no trae fecha de creación válida).
 * ============================================================================
 */

/** Una fila tal como la devuelve `SELECT ... FROM tareas` (fechas en texto ISO). */
export interface FilaTarea {
  id: string;
  titulo: string;
  descripcion: string;
  dificultad: number;
  estado: string;
  created_at: string;
  due_date: string;
  deleted_at: string;
}

/** Tarea lista para escribir en SQLite (fechas a texto ISO). */
export interface FilaTareaPlana {
  id: string;
  titulo: string;
  descripcion: string;
  dificultad: number;
  estado: TaskStatus;
  created_at: string;
  due_date: string;
  deleted_at: string;
}

/**
 * Convierte un texto ISO (o vacío) en Date.
 * Texto vacío o con formato inválido -> null ("sin fecha").
 */
function textoAFecha(texto: string): Date | null {
  if (!texto) return null;
  const fecha = new Date(texto);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

/** Convierte una fila de SQLite en una instancia de Tarea. */
export function filaATarea(fila: FilaTarea, ahora: Date): Tarea {
  const fechaCreacion = textoAFecha(fila.created_at) ?? ahora; // si no hay fecha válida, se usa "ahora"
  const fechaprevista = textoAFecha(fila.due_date);
  const estado: TaskStatus = esEstadoValido(fila.estado) ? fila.estado : "Pendiente";

  return new Tarea({
    id: fila.id,
    titulo: fila.titulo,
    descripcion: fila.descripcion,
    dificultad: fila.dificultad,
    estado,
    fechaCreacion,
    fechaprevista,
    eliminada: textoAFecha(fila.deleted_at),
  });
}

/** Convierte una Tarea en la fila de datos planos que espera SQLite. */
export function tareaAFila(tarea: Tarea): FilaTareaPlana {
  return {
    id: tarea.id,
    titulo: tarea.titulo,
    descripcion: tarea.descripcion,
    dificultad: tarea.dificultad,
    estado: tarea.estado,
    created_at: tarea.fechaCreacion.toISOString(),
    due_date: tarea.fechaprevista ? tarea.fechaprevista.toISOString() : "",
    deleted_at: tarea.fechaEliminacion ? tarea.fechaEliminacion.toISOString() : "",
  };
}
