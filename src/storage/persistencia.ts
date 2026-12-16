import fs from "fs";
import { all, ESQUEMA_PATH, run } from "../db/db";
import { FilaTarea, FilaTareaPlana } from "../domain/TareaMapper";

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
const insertarUna = (fila: FilaTareaPlana): Promise<void> =>
  run(
    `INSERT INTO tareas (id, titulo, descripcion, dificultad, estado, created_at, due_date, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [fila.id, fila.titulo, fila.descripcion, fila.dificultad, fila.estado, fila.created_at, fila.due_date, fila.deleted_at],
  );

/** Devuelve true si una columna existe en la tabla tareas. */
const existeColumna = async (columna: string): Promise<boolean> => {
  const columnas = await all<{ name: string }>("PRAGMA table_info(tareas)");
  return columnas.some((c) => c.name === columna);
};

/**
 * Crea la tabla si no existe.
 *
 * Si la tabla ya existía con el esquema viejo (otro nombre de columna o sin
 * deleted_at), la adapta para que la app siga funcionando sin perder datos:
 *   - created_at  <- createdAt
 *   - due_date    <- dueDate
 *   - deleted_at  nueva, vacía (todas las tareas viejas quedan activas)
 */
export async function inicializarTablaTareas(): Promise<void> {
  const esquema = fs.readFileSync(ESQUEMA_PATH, "utf-8");
  await run(esquema);

  if (!(await existeColumna("created_at")) && (await existeColumna("createdAt"))) {
    await run("ALTER TABLE tareas RENAME COLUMN createdAt TO created_at");
  }
  if (!(await existeColumna("due_date")) && (await existeColumna("dueDate"))) {
    await run("ALTER TABLE tareas RENAME COLUMN dueDate TO due_date");
  }
  if (!(await existeColumna("deleted_at"))) {
    await run("ALTER TABLE tareas ADD COLUMN deleted_at TEXT NOT NULL DEFAULT ''");
  }
}

/** Devuelve todas las filas de la tabla (activas y eliminadas). */
export async function cargarTareasSQLite(): Promise<FilaTarea[]> {
  await inicializarTablaTareas();
  return all<FilaTarea>(
    `SELECT id, titulo, descripcion, dificultad, estado,
            COALESCE(created_at, '') AS created_at,
            COALESCE(due_date, '')   AS due_date,
            COALESCE(deleted_at, '') AS deleted_at
     FROM tareas`,
  );
}

/**
 * Reemplaza TODO el contenido de la tabla por las filas recibidas.
 * Escribe las eliminadas también: el soft delete vive como dato, no como
 * ausencia. Devuelve true si se guardó o false si hubo error.
 */
export async function guardarTareasSQLite(filas: FilaTareaPlana[]): Promise<boolean> {
  try {
    await inicializarTablaTareas();
    await run("DELETE FROM tareas");
    await filas.reduce<Promise<void>>(
      (anterior, fila) => anterior.then(() => insertarUna(fila)),
      Promise.resolve(),
    );
    return true;
  } catch (error) {
    console.error("Error al guardar tareas:", error);
    return false;
  }
}
