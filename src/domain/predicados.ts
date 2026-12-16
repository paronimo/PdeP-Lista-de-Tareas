import { Tarea, TaskStatus } from "../models/Tarea";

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
export const ESTADOS_VALIDOS: readonly TaskStatus[] = ["Pendiente", "En curso", "Terminada"];

/** Dificultad mínima y máxima del dominio (escala 1..5). */
export const DIFICULTAD_MINIMA = 1;
export const DIFICULTAD_MAXIMA = 5;
export const DIFICULTAD_ALTA = 5;

/* -------------------------------------------------------------------------- */
/* Texto                                                                       */
/* -------------------------------------------------------------------------- */

/** ¿El texto tiene algo además de espacios? Se usa para validar el título. */
export const esTextoNoVacio = (texto: string): boolean => texto.trim().length > 0;

/* -------------------------------------------------------------------------- */
/* Estado y dificultad                                                         */
/* -------------------------------------------------------------------------- */

/** ¿El texto es uno de los tres estados del dominio? */
export const esEstadoValido = (valor: string): valor is TaskStatus =>
  ESTADOS_VALIDOS.some((estado) => estado === valor);

/** ¿La dificultad es un entero dentro de la escala 1..5? */
export const esDificultadValida = (valor: number): boolean =>
  Number.isInteger(valor) && valor >= DIFICULTAD_MINIMA && valor <= DIFICULTAD_MAXIMA;

/** ¿La tarea está en el estado indicado? Versión currificable: `esDeEstado("Pendiente")`. */
export const esDeEstado =
  (estado: TaskStatus) =>
  (tarea: Tarea): boolean =>
    tarea.estado === estado;

/** ¿La tarea tiene la dificultad indicada? */
export const esDeDificultad =
  (dificultad: number) =>
  (tarea: Tarea): boolean =>
    tarea.dificultad === dificultad;

/** ¿La tarea ya está terminada? (sub-predicado reutilizado abajo) */
export const esTerminada = esDeEstado("Terminada");

/** ¿La tarea está activa (no fue eliminada lógicamente)? */
export const estaActiva = (tarea: Tarea): boolean => !tarea.estaEliminada();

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
export const esFechaExistente = (dia: number, mes: number, anio: number): boolean => {
  const valido = [dia, mes, anio].every((parte) => Number.isInteger(parte)) && mes >= 1 && mes <= 12;
  if (!valido) return false;

  const fecha = new Date(anio, mes - 1, dia);
  return fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
};

/** ¿La fecha que llega desde SQLite (texto ISO) es una fecha real? */
export const esFechaReal = (texto: string): boolean => texto !== "" && !Number.isNaN(new Date(texto).getTime());

/** ¿Estas dos fechas caen en el mismo día calendario? */
export const esMismoDia = (una: Date | null, otra: Date | null): boolean => {
  if (una === null || otra === null) return false;
  return una.toDateString() === otra.toDateString();
};

/* -------------------------------------------------------------------------- */
/* Predicados sobre Tarea (consultas / inferencias)                            */
/* -------------------------------------------------------------------------- */

/**
 * ¿Es de prioridad alta? Dificultad máxima Y todavía no terminada.
 * Se evalúa primero `esTerminada` (la condición más restrictiva en una lista
 * típica, donde la mayoría no tiene dificultad 5) gracias al corto-circuito.
 */
export const esDePrioridadAlta = (tarea: Tarea): boolean =>
  estaActiva(tarea) && !esTerminada(tarea) && tarea.dificultad >= DIFICULTAD_ALTA;

/**
 * ¿Está vencida respecto de "hoy"? Tiene fecha, la fecha ya pasó y no terminó.
 * `hoy` se recibe como parámetro para que el predicado sea puro y testeable.
 */
export const esVencida =
  (hoy: Date) =>
  (tarea: Tarea): boolean =>
    estaActiva(tarea) &&
    !esTerminada(tarea) &&
    tarea.fechaprevista !== null &&
    tarea.fechaprevista.getTime() < hoy.getTime();

/** ¿Comparten el mismo nivel de dificultad? (excluye comparar una tarea consigo misma) */
export const comparteDificultad =
  (objetivo: Tarea) =>
  (otra: Tarea): boolean =>
    estaActiva(otra) && otra.id !== objetivo.id && otra.dificultad === objetivo.dificultad;

/** ¿Tienen el mismo estado? */
export const comparteEstado =
  (objetivo: Tarea) =>
  (otra: Tarea): boolean =>
    otra.estado === objetivo.estado;

/** ¿Vencen el mismo día? */
export const comparteVencimiento =
  (objetivo: Tarea) =>
  (otra: Tarea): boolean =>
    esMismoDia(otra.fechaprevista, objetivo.fechaprevista);

/* -------------------------------------------------------------------------- */
/* Combinadores (alto orden)                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Combina predicados con Y lógico (conjunción) devolviendo un predicado nuevo.
 * Permite componer reglas sin escribir lambdas nuevas, p. ej.:
 *   const esVencidaAlta = ambas(esDePrioridadAlta, esVencida(hoy));
 */
export const ambas =
  <T>(primera: (valor: T) => boolean, segunda: (valor: T) => boolean) =>
  (valor: T): boolean =>
    primera(valor) && segunda(valor);

/** Combina predicados con O lógico (disyunción) devolviendo un predicado nuevo. */
export const alguna =
  <T>(primera: (valor: T) => boolean, segunda: (valor: T) => boolean) =>
  (valor: T): boolean =>
    primera(valor) || segunda(valor);

/** Niega un predicado devolviendo otro predicado. */
export const no =
  <T>(predicado: (valor: T) => boolean) =>
  (valor: T): boolean =>
    !predicado(valor);
