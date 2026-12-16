import promptSync from "prompt-sync";
import { TareaService } from "./services/TareaService";
import { mostrarResumen, listarTareas } from "./crear";

const prompt = promptSync({ sigint: true });

/*
 * Menú de ELIMINACIÓN (requisito 2).
 *
 * La eliminación es LÓGICA (soft delete): la tarea no se borra del arreglo ni
 * de SQLite, se marca con su fecha de eliminación y sale de los listados
 * normales. Desde el submenú se pueden consultar las ya eliminadas.
 */

/** Opciones del submenú de eliminación. */
const OPCION_VOLVER = 0;
const OPCION_ELIMINAR = 1;
const OPCION_VER_ELIMINADAS = 2;

/** Submenú de eliminación. */
export async function eliminar(service: TareaService): Promise<void> {
  console.clear();
  console.log("\n--- ELIMINAR TAREA ---");

  let opcion: number;
  do {
    console.log(`\n${OPCION_VOLVER}. Volver\n${OPCION_ELIMINAR}. Eliminar una tarea\n${OPCION_VER_ELIMINADAS}. Ver tareas eliminadas`);
    opcion = Number(prompt("Seleccione una opción: "));

    if (opcion === OPCION_ELIMINAR) {
      await eliminarUnaTarea(service);
    } else if (opcion === OPCION_VER_ELIMINADAS) {
      mostrarEliminadas(service);
    } else if (opcion !== OPCION_VOLVER) {
      console.log("Opción inválida.");
    }
  } while (opcion !== OPCION_VOLVER);
}

/** Pide una tarea activa, confirma y la marca como eliminada. */
async function eliminarUnaTarea(service: TareaService): Promise<void> {
  console.clear();
  const tareas = service.getActivas();

  if (tareas.length === 0) {
    console.log("No hay tareas para eliminar.");
    prompt("Presione ENTER para continuar...");
    return;
  }

  console.log("\n--- TAREAS ACTIVAS ---");
  tareas.forEach((tarea, index) => {
    console.log(`${index + 1}. [${tarea.id}] ${tarea.titulo}`);
  });

  const seleccion = Number(prompt("\nSeleccione el número de tarea a eliminar (0 para cancelar): "));

  if (seleccion <= 0 || seleccion > tareas.length) {
    console.log("Selección inválida.");
    prompt("\nPresione ENTER para continuar...");
    return;
  }

  const tarea = tareas[seleccion - 1];
  console.clear();
  console.log("Vas a eliminar la siguiente tarea:");
  mostrarResumen(tarea);

  const confirmacion = prompt("¿Estás seguro? (SI/NO): ").toUpperCase();
  if (confirmacion === "SI") {
    await service.deleteTask(tarea.id);
    console.log("\n¡Tarea eliminada con éxito!");
  } else {
    console.log("\nOperación cancelada.");
  }

  prompt("\nPresione ENTER para continuar...");
}

/** Muestra el listado de tareas eliminadas lógicamente. */
function mostrarEliminadas(service: TareaService): void {
  console.clear();
  console.log("\n--- TAREAS ELIMINADAS ---");
  listarTareas(service.getEliminadas(), "No hay tareas eliminadas.");
  prompt("ENTER para continuar...");
}
