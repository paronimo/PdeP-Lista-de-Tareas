import { Tarea } from "../models/Tarea";
import {
  CriterioComparacion,
  PorDificultad,
  PorFechaCreacion,
  PorFechaVencimiento,
  PorTitulo,
  Sentido,
} from "./criterios";

/*
 * ============================================================================
 * ORDENADOR (aplicación del Strategy)
 * ============================================================================
 * Recibe un `CriterioComparacion` y un sentido, y devuelve una COPIA ordenada.
 * No sabe cómo se compara: eso lo decide el criterio (polimorfismo).
 * No muta la lista original: trabajo funcional, `sort` sobre un clon.
 * ============================================================================
 */

/** Clave con la que la UI elige un criterio (los valores que usaba el switch anterior). */
export type ClaveCriterio = "titulo" | "creacion" | "vencimiento" | "dificultad";

/**
 * Catálogo de criterios disponibles.
 *
 * Reemplaza el `switch (criterio)` de TareaService.ordenarTareas: en lugar de
 * ramificar con `case`, se busca el criterio en el mapa y se lo usa. Agregar un
 * criterio nuevo es agregar una entrada acá (y su clase), sin tocar el servicio.
 */
export const CRITERIOS: Record<ClaveCriterio, CriterioComparacion> = {
  titulo: new PorTitulo(),
  creacion: new PorFechaCreacion(),
  vencimiento: new PorFechaVencimiento(),
  dificultad: new PorDificultad(),
};

/** Indica si la clave recibida corresponde a un criterio conocido. */
export const esClaveCriterio = (valor: string): valor is ClaveCriterio => valor in CRITERIOS;

/** Devuelve el criterio pedido por su clave. */
export const criterioPorClave = (clave: ClaveCriterio): CriterioComparacion => CRITERIOS[clave];

/**
 * Ordena una copia de la lista con el criterio y el sentido indicados.
 * Función de alto orden: recibe el comportamiento (el criterio) como dato.
 */
export const ordenarCon = (tareas: readonly Tarea[], criterio: CriterioComparacion, sentido: Sentido = "asc"): Tarea[] =>
  [...tareas].sort((a, b) => criterio.comparar(a, b, sentido));
