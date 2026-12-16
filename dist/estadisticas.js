"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mostrarEstadisticas = mostrarEstadisticas;
const predicados_1 = require("./domain/predicados");
const tarea_pure_1 = require("./tarea.pure");
/*
 * Presentación de ESTADÍSTICAS (requisito 5).
 *
 * Solo imprime: los números los calcula TareaService. Se recorre la escala
 * completa de dificultad (1..5) en lugar de escribir una línea por nivel, así
 * no queda desactualizado si mañana cambia la escala y no se duplica el código.
 */
/**
 * Imprime las estadísticas de las tareas ACTIVAS: totales por estado,
 * porcentajes por estado y cantidad/porcentaje por cada dificultad (1..5).
 * @param service Servicio de tareas.
 */
function mostrarEstadisticas(service) {
    console.log("=== ESTADÍSTICAS ===");
    console.log(`Total de tareas: ${service.totalTareas()}`);
    console.log(`Tareas pendientes: ${service.totalPendientes()}`);
    console.log(`Tareas en curso: ${service.totalEnCurso()}`);
    console.log(`Tareas terminadas: ${service.totalTerminadas()}`);
    const porcentajesEstado = service.porcentajosporEstado();
    console.log(`Porcentaje de tareas pendientes: ${formatearPorcentaje(porcentajesEstado["Pendiente"])}`);
    console.log(`Porcentaje de tareas en curso: ${formatearPorcentaje(porcentajesEstado["En curso"])}`);
    console.log(`Porcentaje de tareas terminadas: ${formatearPorcentaje(porcentajesEstado["Terminada"])}`);
    const porcentajesDificultad = service.porcentajeporDificultad();
    const niveles = Array.from({ length: predicados_1.DIFICULTAD_MAXIMA - predicados_1.DIFICULTAD_MINIMA + 1 }, (_, indice) => predicados_1.DIFICULTAD_MINIMA + indice);
    niveles.forEach((nivel) => {
        const cantidad = service.cantidadPorDificultad(nivel);
        const porcentaje = formatearPorcentaje(porcentajesDificultad[nivel]);
        console.log(`${(0, tarea_pure_1.obtenerTextoDificultad)(nivel)} (${nivel}): ${cantidad} tareas, ${porcentaje}`);
    });
}
/* Formatea un porcentaje con dos decimales. Si no es un número, avisa en vez de imprimir "NaN%". */
function formatearPorcentaje(valor) {
    return Number.isFinite(valor) ? `${valor.toFixed(2)}%` : "sin datos";
}
