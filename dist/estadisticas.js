"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mostrarEstadisticas = mostrarEstadisticas;
function mostrarEstadisticas(service) {
    console.log("=== ESTADÍSTICAS ===");
    console.log(`Total de tareas: ${service.totaldetareas()}`);
    console.log(`Tareas pendientes: ${service.totslpendientes()}`);
    console.log(`Tareas en curso: ${service.totalencurso()}`);
    console.log(`Tareas terminadas: ${service.totalterminadas()}`);
    console.log(`Tareas de dificultad baja: ${service.cantidadPorDificultad(1)}`);
    console.log(`Tareas de dificultad media: ${service.cantidadPorDificultad(2)}`);
    console.log(`Tareas de dificultad alta: ${service.cantidadPorDificultad(3)}`);
}
