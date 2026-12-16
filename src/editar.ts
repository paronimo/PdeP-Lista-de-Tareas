import promptSync from "prompt-sync";
import { TareaService } from "./services/TareaService";
import {
  solicitarTitulo,
  solicitarDescripcion,
  solicitarDificultad,
  solicitarEstado,
  solicitarFechaVencimiento,
} from "./crear";

const prompt = promptSync({ sigint: true });

/**
 * Pide una tarea activa y permite editar sus campos en sitio.
 * @param service Servicio de tareas (persiste el cambio al final).
 */
export async function editarTarea(service: TareaService): Promise<void> {
  console.clear();

  const tareas = service.getActivas();
  if (tareas.length === 0) {
    console.log("No hay tareas registradas.");
    return;
  }

  console.log("\n--- EDITAR TAREA ---");
  tareas.forEach((tarea, index) => {
    console.log(`${index + 1}. ${tarea.titulo}`);
  });

  const seleccion = Number(prompt("Seleccione el número (0 para volver): ")) - 1;

  if (seleccion >= 0 && seleccion < tareas.length) {
    const tarea = tareas[seleccion];
    console.log(`\nEditando: ${tarea.titulo}\n`);

    tarea.titulo = solicitarTitulo();
    tarea.descripcion = solicitarDescripcion();
    tarea.dificultad = solicitarDificultad();
    tarea.estado = solicitarEstado();
    tarea.fechaprevista = solicitarFechaVencimiento();

    await service.updateTask(tarea);
    console.log("¡Tarea editada con éxito!");
  } else if (seleccion !== -1) {
    console.log("Número inválido.");
  }

  prompt("ENTER para continuar...");
}
