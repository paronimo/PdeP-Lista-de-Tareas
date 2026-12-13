"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mostrarEstadisticas = mostrarEstadisticas;
function mostrarEstadisticas(service) {
    console.log("=== ESTADÍSTICAS ===");
    console.log(`Total de tareas: ${service.totalTareas()}`);
    console.log(`Tareas pendientes: ${service.totalPendientes()}`);
    console.log(`Tareas en curso: ${service.totalEnCurso()}`);
    console.log(`Tareas terminadas: ${service.totalTerminadas()}`);
    console.log(`Tareas de dificultad baja: ${service.cantidadPorDificultad(1)}`);
    console.log(`Tareas de dificultad media: ${service.cantidadPorDificultad(2)}`);
    console.log(`Tareas de dificultad alta: ${service.cantidadPorDificultad(3)}`);
    const porcentajesEstado = service.porcentajosporEstado();
    console.log(`Porcentaje de tareas pendientes: ${porcentajesEstado["Pendiente"].toFixed(2)}%`);
    console.log(`Porcentaje de tareas en curso: ${porcentajesEstado["En curso"].toFixed(2)}%`);
    console.log(`Porcentaje de tareas terminadas: ${porcentajesEstado["Terminada"].toFixed(2)}%`);
    const porcentajesDificultad = service.porcentajeporDificultad();
    console.log(`Porcentaje de tareas de dificultad baja: ${porcentajesDificultad[1].toFixed(2)}%`);
    console.log(`Porcentaje de tareas de dificultad media: ${porcentajesDificultad[2].toFixed(2)}%`);
    console.log(`Porcentaje de tareas de dificultad alta: ${porcentajesDificultad[3].toFixed(2)}%`);
}
