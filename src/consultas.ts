import promptSync from "prompt-sync";
import { TareaService } from "./services/TareaService";
import { Tarea } from "./models/Tarea";
import { mostrarResumen } from "./crear";

const prompt = promptSync({ sigint: true });

/*
 * Menú de CONSULTAS / INFERENCIAS (requisito 7).
 *
 * Son solo lecturas: no modifican tareas ni tocan SQLite directamente. Toda la
 * inferencia vive en TareaService (tareasDePrioridadAlta, tareasVencidas,
 * tareasRelacionadas) y acá únicamente se muestra el resultado por consola.
 * Se puede invocar solo (opción 7 del menú principal) o desde main() del
 * programa principal después de cargar las tareas.
 */
export function consultas(service: TareaService): void {
  console.clear();
  console.log("\n--- CONSULTAS / INFERENCIAS ---");
  let opc: number;

  do {
    console.log(
      "0. Volver\n1. Tareas de prioridad alta\n2. Tareas vencidas\n3. Tareas relacionadas a una tarea",
    );
    opc = Number(prompt("Seleccione una opción: "));

    switch (opc) {
      case 0:
        break;
      case 1:
        mostrarPrioridadAlta(service);
        break;
      case 2:
        mostrarVencidas(service);
        break;
      case 3:
        mostrarRelacionadas(service);
        break;
      default:
        console.log("Opción inválida.");
    }
  } while (opc !== 0);
}

/* Lista las tareas de prioridad alta (dificultad máxima y todavía sin terminar). */
export function mostrarPrioridadAlta(service: TareaService): void {
  console.clear();
  const tareas = service.tareasDePrioridadAlta();

  console.log("\n--- TAREAS DE PRIORIDAD ALTA ---");
  console.log("Criterio: dificultad 5 (Difícilísimo) y estado distinto de Terminada.\n");

  if (tareas.length === 0) {
    console.log("No hay tareas de prioridad alta.");
    return;
  }

  tareas.forEach((tarea, index) => {
    console.log(`${index + 1}. ${tarea.titulo}`);
    mostrarResumen(tarea);
  });

  prompt("ENTER para continuar...");
}

/* Lista las tareas vencidas (con vencimiento pasado y no terminadas). */
export function mostrarVencidas(service: TareaService): void {
  console.clear();
  const tareas = service.tareasVencidas();

  console.log("\n--- TAREAS VENCIDAS ---");
  console.log("Criterio: fecha de vencimiento anterior a hoy y estado distinto de Terminada.\n");

  if (tareas.length === 0) {
    console.log("No hay tareas vencidas.");
    return;
  }

  tareas.forEach((tarea, index) => {
    console.log(`${index + 1}. ${tarea.titulo}`);
    mostrarResumen(tarea);
  });

  prompt("ENTER para continuar...");
}

/* Pide una tarea y lista las que se infieren como relacionadas con ella. */
export function mostrarRelacionadas(service: TareaService): void {
  console.clear();
  const tareas = service.getAll();
  if (tareas.length === 0) {
    console.log("No hay tareas registradas.");
    return;
  }

  console.log("\n--- TAREAS RELACIONADAS ---");
  tareas.forEach((tarea, index) => {
    console.log(`${index + 1}. [${tarea.id}] ${tarea.titulo}`);
  });

  const seleccion = Number(prompt("Seleccione el número de tarea (0 para volver): "));
  if (seleccion <= 0 || seleccion > tareas.length) {
    return;
  }

  const elegida: Tarea = tareas[seleccion - 1];
  const relacionadas = service.tareasRelacionadas(elegida.id);

  console.clear();
  console.log(`\n--- RELACIONADAS CON: ${elegida.titulo} ---`);
  console.log(
    "Criterio: misma dificultad y, además, mismo estado o mismo día de vencimiento.\n",
  );

  if (relacionadas.length === 0) {
    console.log("No se encontraron tareas relacionadas.");
    return;
  }

  relacionadas.forEach((tarea, index) => {
    console.log(`${index + 1}. ${tarea.titulo}`);
    mostrarResumen(tarea);
  });

  prompt("ENTER para continuar...");
}
