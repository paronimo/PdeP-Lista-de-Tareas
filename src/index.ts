import promptSync from "prompt-sync";
import { SqliteTareaRepository } from "./repositories/TareaRepository";
import { TareaService } from "./services/TareaService";
import { cerrarDB } from "./db/db";
import { crearTarea } from "./crear";
import { buscarfiltro } from "./filtros";
import { buscarTarea } from "./buscar";
import { editarTarea } from "./editar";
import { eliminar } from "./eliminarS";
import { mostrarEstadisticas } from "./estadisticas";
import { consultas } from "./consultas";
import { ordenarMenu } from "./ordenar";

const prompt = promptSync({ sigint: true });

/*
 * Punto de entrada de la aplicación (SQLite como almacenamiento).
 *
 * El menú ya NO se resuelve con un switch de 9 casos: cada opción es una
 * entrada del mapa OPCIONES_MENU (número -> acción). Se busca la acción por
 * la opción elegida y se la ejecuta. Agregar una opción nueva es agregar una
 * línea al mapa, sin tocar la estructura del bucle ni el `main`.
 */

/** Acción del menú: recibe el servicio y puede ser sincrónica o asincrónica. */
type AccionDeMenu = (servicio: TareaService) => void | Promise<void>;

/*
 * Catálogo de opciones del menú principal.
 * Mapa con las opciones en orden; el número es la clave que escribe el usuario.
 */
const OPCIONES_MENU = new Map<number, { descripcion: string; accion: AccionDeMenu }>([
  [1, { descripcion: "Crear tarea", accion: crearTarea }],
  [2, { descripcion: "Filtrar tareas", accion: buscarfiltro }],
  [3, { descripcion: "Buscar tarea", accion: buscarTarea }],
  [4, { descripcion: "Editar tarea", accion: editarTarea }],
  [5, { descripcion: "Eliminar la tarea", accion: eliminar }],
  [6, { descripcion: "Estadisticas", accion: mostrarEstadisticas }],
  [7, { descripcion: "Consultas/inferencias", accion: consultas }],
  [8, { descripcion: "Ordenar tareas", accion: ordenarMenu }],
]);

/** Opción que cierra el programa. */
const OPCION_SALIR = 0;

/**
 * Arma el texto completo del menú principal a partir del catálogo
 * OPCIONES_MENU (la opción 0 se agrega siempre al principio).
 * @returns El texto completo del menú, una opción por línea.
 */
function textoDelMenu(): string {
  const opciones = [...OPCIONES_MENU.entries()].map(
    ([numero, opcion]) => `${numero}. ${opcion.descripcion}`,
  );

  return [`${OPCION_SALIR}. Salir`, ...opciones].join("\n");
}

/**
 * Ejecuta la opción elegida del menú.
 * @param servicio Servicio de tareas que recibe la acción.
 * @param opcion Número elegido por el usuario.
 * @returns `true` si el usuario quiere salir, `false` si se sigue en el menú.
 */
async function ejecutarOpcion(servicio: TareaService, opcion: number): Promise<boolean> {
  if (opcion === OPCION_SALIR) {
    console.log("¡Hasta luego!");
    return true;
  }

  const seleccionada = OPCIONES_MENU.get(opcion);
  if (!seleccionada) {
    console.log("Opción inválida.");
    return false;
  }

  await seleccionada.accion(servicio);
  return false;
}

/**
 * Lee la opción del menú.
 * @returns El número elegido o `null` si la entrada se agotó (EOF / Ctrl+D):
 *          en ese caso hay que salir en lugar de quedar en bucle infinito
 *          porque `Number(undefined)` es `NaN` y `NaN` nunca es igual a 0.
 */
function leerOpcion(): number | null {
  const entrada = prompt("Seleccione una opción: ").trim();
  if (entrada === "") return null;

  return Number(entrada);
}

/** Bucle principal: pide una opción, la ejecuta y repite hasta salir. */
async function main(): Promise<void> {
  const repository = new SqliteTareaRepository();
  const service = new TareaService(repository);
  // Carga las tareas guardadas en SQLite antes de mostrar el menú.
  await service.load();

  let salir = false;
  while (!salir) {
    console.log("\n--- MENÚ PRINCIPAL ---");
    console.log(textoDelMenu());

    const opcion = leerOpcion();
    if (opcion === null) {
      console.log("¡Hasta luego!");
      break;
    }

    salir = await ejecutarOpcion(service, opcion);
  }

  // Cierra el archivo de base de datos al salir.
  await cerrarDB();
}

main();
