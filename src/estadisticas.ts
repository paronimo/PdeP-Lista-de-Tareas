import {TareaService } from "./services/TareaService";
    
export function mostrarEstadisticas(service: TareaService): void {
  console.log("=== ESTADÍSTICAS ===");
  console.log(`Total de tareas: ${service.totaldetareas()}`);
  console.log(`Tareas pendientes: ${service.totslpendientes()}`);
  console.log(`Tareas en curso: ${service.totalencurso()}`);
  console.log(`Tareas terminadas: ${service.totalterminadas()}`);
  console.log(`Tareas de dificultad baja: ${service.cantidadPorDificultad(1)}`);
  console.log(`Tareas de dificultad media: ${service.cantidadPorDificultad(2)}`);
  console.log(`Tareas de dificultad alta: ${service.cantidadPorDificultad(3)}`);
  
}