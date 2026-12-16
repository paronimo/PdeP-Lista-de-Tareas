"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizarParaComparar = exports.recortarA = exports.sinEspacios = exports.aMinusculas = exports.limpiarTexto = exports.compose = exports.pipe = void 0;
/** Encadena funciones de izquierda a derecha: `pipe(f, g)(x) === g(f(x))`. */
const pipe = (...funciones) => (valor) => funciones.reduce((acumulado, funcion) => funcion(acumulado), valor);
exports.pipe = pipe;
/** Encadena funciones de derecha a izquierda: `compose(f, g)(x) === f(g(x))`. */
const compose = (...funciones) => (valor) => funciones.reduceRight((acumulado, funcion) => funcion(acumulado), valor);
exports.compose = compose;
/* -------------------------------------------------------------------------- */
/* Transformaciones reutilizables                                              */
/* -------------------------------------------------------------------------- */
/** Saca los espacios de los extremos. */
const limpiarTexto = (texto) => texto.trim();
exports.limpiarTexto = limpiarTexto;
/** Pasa todo a minúsculas. */
const aMinusculas = (texto) => texto.toLowerCase();
exports.aMinusculas = aMinusculas;
/** Reemplaza los grupos de espacios por uno solo (para comparar estados). */
const sinEspacios = (texto) => texto.replace(/\s+/g, "");
exports.sinEspacios = sinEspacios;
/** Corta el texto si supera el largo máximo. */
const recortarA = (largoMaximo) => (texto) => texto.length <= largoMaximo ? texto : `${texto.slice(0, largoMaximo)}…`;
exports.recortarA = recortarA;
/** Normaliza un texto para comparar sin distinguir mayúsculas ni espacios: "En  Curso" === "encurso". */
const normalizarParaComparar = (texto) => (0, exports.pipe)(exports.limpiarTexto, exports.aMinusculas, exports.sinEspacios)(texto);
exports.normalizarParaComparar = normalizarParaComparar;
