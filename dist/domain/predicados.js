"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.no = exports.alguna = exports.ambas = exports.comparteVencimiento = exports.comparteEstado = exports.comparteDificultad = exports.esVencida = exports.esDePrioridadAlta = exports.esMismoDia = exports.esFechaReal = exports.esFechaExistente = exports.estaActiva = exports.esTerminada = exports.esDeDificultad = exports.esDeEstado = exports.esDificultadValida = exports.esEstadoValido = exports.esTextoNoVacio = exports.DIFICULTAD_ALTA = exports.DIFICULTAD_MAXIMA = exports.DIFICULTAD_MINIMA = exports.ESTADOS_VALIDOS = void 0;
/*
 * ============================================================================
 * PREDICADOS DE DOMINIO (Programación Lógica + Funcional)
 * ============================================================================
 * Regla del TP: "un predicado, una idea". Cada función de este módulo:
 *
 *   1. Responde una sola pregunta de sí/no (por eso devuelve `boolean`).
 *   2. Es PURA: depende solo de sus parámetros. Nada de `new Date()`, `console`,
 *      `this` ni variables de módulo mutables. Por eso reciben "hoy" y otros
 *      datos ya resueltos en vez de leer el reloj o la base de datos.
 *   3. Usa el prefijo `es`/`tiene`/`comparte` para dejar claro que es un predicado.
 *
 * Orden de cláusulas: cuando un predicado combina dos condiciones se evalúa
 * PRIMERO la más restrictiva (la que descarta más rápido), para no calcular
 * cosas caras sobre elementos que igual no van a entrar.
 *
 * El mismo predicado se reutiliza en tres capas: filtros de la UI, consultas
 * inferidas de TareaService y reglas de negocio. Así no queda lógica duplicada.
 * ============================================================================
 */
/** Estados válidos del dominio. Sirve como única fuente de verdad. */
exports.ESTADOS_VALIDOS = ["Pendiente", "En curso", "Terminada"];
/** Dificultad mínima y máxima del dominio (escala 1..5). */
exports.DIFICULTAD_MINIMA = 1;
exports.DIFICULTAD_MAXIMA = 5;
exports.DIFICULTAD_ALTA = 5;
/* -------------------------------------------------------------------------- */
/* Texto                                                                       */
/* -------------------------------------------------------------------------- */
/** ¿El texto tiene algo además de espacios? Se usa para validar el título. */
const esTextoNoVacio = (texto) => texto.trim().length > 0;
exports.esTextoNoVacio = esTextoNoVacio;
/* -------------------------------------------------------------------------- */
/* Estado y dificultad                                                         */
/* -------------------------------------------------------------------------- */
/** ¿El texto es uno de los tres estados del dominio? */
const esEstadoValido = (valor) => exports.ESTADOS_VALIDOS.some((estado) => estado === valor);
exports.esEstadoValido = esEstadoValido;
/** ¿La dificultad es un entero dentro de la escala 1..5? */
const esDificultadValida = (valor) => Number.isInteger(valor) && valor >= exports.DIFICULTAD_MINIMA && valor <= exports.DIFICULTAD_MAXIMA;
exports.esDificultadValida = esDificultadValida;
/** ¿La tarea está en el estado indicado? Versión currificable: `esDeEstado("Pendiente")`. */
const esDeEstado = (estado) => (tarea) => tarea.estado === estado;
exports.esDeEstado = esDeEstado;
/** ¿La tarea tiene la dificultad indicada? */
const esDeDificultad = (dificultad) => (tarea) => tarea.dificultad === dificultad;
exports.esDeDificultad = esDeDificultad;
/** ¿La tarea ya está terminada? (sub-predicado reutilizado abajo) */
exports.esTerminada = (0, exports.esDeEstado)("Terminada");
/** ¿La tarea está activa (no fue eliminada lógicamente)? */
const estaActiva = (tarea) => !tarea.estaEliminada();
exports.estaActiva = estaActiva;
/* -------------------------------------------------------------------------- */
/* Fechas                                                                      */
/* -------------------------------------------------------------------------- */
/*
 * ¿La combinación día/mes/año existe de verdad en el calendario?
 *
 * `new Date(2026, 1, 31)` NO falla: JavaScript lo normaliza a 3 de marzo.
 * Para detectarlo se construye la fecha y se compara si volvió igual; si cambió
 * alguno de los tres componentes, el día no existía (31 de febrero, 30 de
 * febrero, etc.). Es pura: no usa el reloj.
 */
const esFechaExistente = (dia, mes, anio) => {
    const valido = [dia, mes, anio].every((parte) => Number.isInteger(parte)) && mes >= 1 && mes <= 12;
    if (!valido)
        return false;
    const fecha = new Date(anio, mes - 1, dia);
    return fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
};
exports.esFechaExistente = esFechaExistente;
/** ¿La fecha que llega desde SQLite (texto ISO) es una fecha real? */
const esFechaReal = (texto) => texto !== "" && !Number.isNaN(new Date(texto).getTime());
exports.esFechaReal = esFechaReal;
/** ¿Estas dos fechas caen en el mismo día calendario? */
const esMismoDia = (una, otra) => {
    if (una === null || otra === null)
        return false;
    return una.toDateString() === otra.toDateString();
};
exports.esMismoDia = esMismoDia;
/* -------------------------------------------------------------------------- */
/* Predicados sobre Tarea (consultas / inferencias)                            */
/* -------------------------------------------------------------------------- */
/**
 * ¿Es de prioridad alta? Dificultad máxima Y todavía no terminada.
 * Se evalúa primero `esTerminada` (la condición más restrictiva en una lista
 * típica, donde la mayoría no tiene dificultad 5) gracias al corto-circuito.
 */
const esDePrioridadAlta = (tarea) => (0, exports.estaActiva)(tarea) && !(0, exports.esTerminada)(tarea) && tarea.dificultad >= exports.DIFICULTAD_ALTA;
exports.esDePrioridadAlta = esDePrioridadAlta;
/**
 * ¿Está vencida respecto de "hoy"? Tiene fecha, la fecha ya pasó y no terminó.
 * `hoy` se recibe como parámetro para que el predicado sea puro y testeable.
 */
const esVencida = (hoy) => (tarea) => (0, exports.estaActiva)(tarea) &&
    !(0, exports.esTerminada)(tarea) &&
    tarea.fechaprevista !== null &&
    tarea.fechaprevista.getTime() < hoy.getTime();
exports.esVencida = esVencida;
/** ¿Comparten el mismo nivel de dificultad? (excluye comparar una tarea consigo misma) */
const comparteDificultad = (objetivo) => (otra) => (0, exports.estaActiva)(otra) && otra.id !== objetivo.id && otra.dificultad === objetivo.dificultad;
exports.comparteDificultad = comparteDificultad;
/** ¿Tienen el mismo estado? */
const comparteEstado = (objetivo) => (otra) => otra.estado === objetivo.estado;
exports.comparteEstado = comparteEstado;
/** ¿Vencen el mismo día? */
const comparteVencimiento = (objetivo) => (otra) => (0, exports.esMismoDia)(otra.fechaprevista, objetivo.fechaprevista);
exports.comparteVencimiento = comparteVencimiento;
/* -------------------------------------------------------------------------- */
/* Combinadores (alto orden)                                                   */
/* -------------------------------------------------------------------------- */
/**
 * Combina predicados con Y lógico (conjunción) devolviendo un predicado nuevo.
 * Permite componer reglas sin escribir lambdas nuevas, p. ej.:
 *   const esVencidaAlta = ambas(esDePrioridadAlta, esVencida(hoy));
 */
const ambas = (primera, segunda) => (valor) => primera(valor) && segunda(valor);
exports.ambas = ambas;
/** Combina predicados con O lógico (disyunción) devolviendo un predicado nuevo. */
const alguna = (primera, segunda) => (valor) => primera(valor) || segunda(valor);
exports.alguna = alguna;
/** Niega un predicado devolviendo otro predicado. */
const no = (predicado) => (valor) => !predicado(valor);
exports.no = no;
