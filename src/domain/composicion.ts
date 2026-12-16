/*
 * ============================================================================
 * COMPOSICIÓN DE FUNCIONES (Programación Funcional)
 * ============================================================================
 * Dos utilidades mínimas para encadenar transformaciones de forma legible:
 *
 *   const f = pipe(limpiarTexto, aMayusculas, recortar(10));
 *   f("  hola mundo  ")  // => "HOLA MUNDO"
 *
 * `pipe` aplica de izquierda a derecha; `compose` de derecha a izquierda.
 * Ambas son PURAS y de alto orden (reciben funciones y devuelven una función).
 * ============================================================================
 */

/** Encadena funciones de izquierda a derecha: `pipe(f, g)(x) === g(f(x))`. */
export const pipe =
  <T>(...funciones: Array<(valor: T) => T>) =>
  (valor: T): T =>
    funciones.reduce((acumulado, funcion) => funcion(acumulado), valor);

/** Encadena funciones de derecha a izquierda: `compose(f, g)(x) === f(g(x))`. */
export const compose =
  <T>(...funciones: Array<(valor: T) => T>) =>
  (valor: T): T =>
    funciones.reduceRight((acumulado, funcion) => funcion(acumulado), valor);

/* -------------------------------------------------------------------------- */
/* Transformaciones reutilizables                                              */
/* -------------------------------------------------------------------------- */

/** Saca los espacios de los extremos. */
export const limpiarTexto = (texto: string): string => texto.trim();

/** Pasa todo a minúsculas. */
export const aMinusculas = (texto: string): string => texto.toLowerCase();

/** Reemplaza los grupos de espacios por uno solo (para comparar estados). */
export const sinEspacios = (texto: string): string => texto.replace(/\s+/g, "");

/** Corta el texto si supera el largo máximo. */
export const recortarA =
  (largoMaximo: number) =>
  (texto: string): string =>
    texto.length <= largoMaximo ? texto : `${texto.slice(0, largoMaximo)}…`;

/** Normaliza un texto para comparar sin distinguir mayúsculas ni espacios: "En  Curso" === "encurso". */
export const normalizarParaComparar = (texto: string): string =>
  pipe(limpiarTexto, aMinusculas, sinEspacios)(texto);
