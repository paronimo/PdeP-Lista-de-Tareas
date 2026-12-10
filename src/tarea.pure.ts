import { Tarea, TaskStatus } from "./models/Tarea";

/* Crea una Tarea con valores por defecto (Pura) */
export const crearTareaVacia = (id: string): Tarea =>
  new Tarea({
    id,
    titulo: "",
    descripcion: "",
    dificultad: 1,
    estado: "Pendiente",
  });

/* Retorna una nueva tarea con el título asignado (Pura) */
export const setTitulo = (t: Tarea, titulo: string): Tarea =>
  Tarea.fromObject({ ...t.toJSON(), titulo });

/* Mapea el número ingresado a un estado válido (Pura) */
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

/* Retorna la representación visual formateada de la dificultad (Pura) */
export const obtenerTextoDificultad = (d: number): string => {
  const nombres = [
    "",
    "Facilísimo",
    "Fácil",
    "Medio",
    "Complicado",
    "Difícilísimo",
  ];
  return nombres[Math.min(Math.max(d, 1), 5)];
};
