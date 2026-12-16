import { Tarea, TaskStatus } from "./models/Tarea";
import { filaATarea, tareaAFila } from "./domain/TareaMapper";
import { limpiarTexto, pipe, recortarA } from "./domain/composicion";

/*
 * Funciones PURAS sobre tareas (mismo input -> mismo output, sin efectos).
 * No leen la base, no imprimen y no modifican la tarea que reciben.
 */

/** Crea una Tarea con valores por defecto y los datos ya recibidos. */
export const crearTareaVacia = (id: string): Tarea =>
  new Tarea({
    id,
    titulo: "",
    descripcion: "",
    dificultad: 1,
    estado: "Pendiente",
    fechaCreacion: new Date(0),
  });

/**
 * Devuelve una tarea NUEVA con el título cambiado, sin mutar la original.
 * Pasa por el mapper plano (fila) para no compartir estado con la original.
 */
export const setTitulo = (t: Tarea, titulo: string): Tarea =>
  filaATarea({ ...tareaAFila(t), titulo }, new Date(0));

/** Mapea el número del menú (1, 2, 3) al estado correspondiente. */
export const mapearEstado = (opt: number): TaskStatus => {
  switch (opt) {
    case 1:
      return "Pendiente";
    case 2:
      return "En curso";
    default:
      return "Terminada";
  }
};

/** Devuelve el texto de la dificultad (1..5) recortado a lo permitido. */
export const obtenerTextoDificultad = (d: number): string => {
  const nombres = ["", "Facilísimo", "Fácil", "Medio", "Complicado", "Difícilísimo"];
  const nivel = Math.min(Math.max(Math.trunc(d), 1), 5);
  return nombres[nivel];
};

/** Largo máximo con el que se muestra un título en los listados. */
export const LARGO_TITULO_LISTADO = 40;

/** Título listo para mostrar: sin espacios sobrantes y recortado si es muy largo. */
export const tituloParaListar = (titulo: string): string =>
  pipe(limpiarTexto, recortarA(LARGO_TITULO_LISTADO))(titulo);
