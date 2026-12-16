import promptSync from "prompt-sync";
import { TareaService } from "./services/TareaService";
import { TaskStatus } from "./models/Tarea";
import { listarTareas } from "./crear";
import { esDificultadValida, esEstadoValido, ESTADOS_VALIDOS } from "./domain/predicados";
import { obtenerTextoDificultad } from "./tarea.pure";
import { normalizarParaComparar } from "./domain/composicion";

const prompt = promptSync({ sigint: true });

export function buscarfiltro(service: TareaService): void {
  console.clear();
  console.log("\n--- FILTRAR TAREA ---");
  let opc: number;

  do {
    console.log("0. volver\n1. Por Estado\n2. Por Dificultad");
    opc = Number(prompt("Seleccione una opción: "));

    switch (opc) {
      case 0:
        break;
      case 1:
        FilEstado(service);
        break;
      case 2:
        FilDificultad(service);
        break;
      default:
        console.log("Opción inválida.");
    }
  } while (opc !== 0);
}

function FilEstado(service: TareaService): void {
  console.clear();
  const estado = prompt("Ingrese el estado a filtrar: ").trim();
  const estadoNormalizado = normalizarEstado(estado);

  if (!estadoNormalizado) {
    console.log("Estado inválido.");
    return;
  }

  const tareasFiltradas = service.filterByStatus(estadoNormalizado);

  console.log(`\n--- TAREAS CON ESTADO "${estadoNormalizado}" ---`);
  listarTareas(tareasFiltradas, "No se encontraron tareas con ese estado.");
}

function FilDificultad(service: TareaService): void {
  console.clear();
  const dificultad = Number(prompt("Ingrese la dificultad a filtrar: "));
  if (!esDificultadValida(dificultad)) {
    console.log("Dificultad inválida.");
    return;
  }

  const tareasFiltradas = service.filterByDifficulty(dificultad);

  // El texto de la dificultad ya no se duplica: sale del mapeador puro.
  console.log(`\n--- TAREAS CON DIFICULTAD: ${obtenerTextoDificultad(dificultad)} (${dificultad}) ---`);
  listarTareas(tareasFiltradas, "No se encontraron tareas con esa dificultad.");
}

/*
 * Normaliza el estado escrito por el usuario contra la lista ESTADOS_VALIDOS.
 * Compara sin mayúsculas y acepta la variante sin espacio ("encurso").
 * Devuelve null si no coincide con ningún estado del dominio.
 */
function normalizarEstado(estado: string): TaskStatus | null {
  const buscado = normalizarParaComparar(estado);
  const encontrado = ESTADOS_VALIDOS.find((valido) => normalizarParaComparar(valido) === buscado);

  if (encontrado === undefined) return null;
  return esEstadoValido(encontrado) ? encontrado : null;
}
