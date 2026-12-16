import promptSync from "prompt-sync";
import { TareaService } from "./services/TareaService";
import { listarTareas } from "./crear";
import { ClaveCriterio, criterioPorClave, esClaveCriterio } from "./domain/ordenador";
import { Sentido } from "./domain/criterios";

const prompt = promptSync({ sigint: true });

/*
 * Menú de ORDENAMIENTO (requisito 4).
 *
 * Solo presentación: el criterio elegido se resuelve contra el catálogo de
 * domain/ordenador.ts y se ejecuta con el Strategy (domain/criterios.ts).
 * Nada de esto modifica las tareas ni la base SQLite.
 */

/** Opciones del menú, en orden: cada posición es el número que escribe el usuario. */
const CLAVES_POR_OPCION: readonly ClaveCriterio[] = ["titulo", "vencimiento", "creacion", "dificultad"];

/** Texto de cada opción del menú. */
const ETIQUETAS: Record<ClaveCriterio, string> = {
  titulo: "Por Título",
  vencimiento: "Por Fecha de vencimiento",
  creacion: "Por Fecha de creación",
  dificultad: "Por Dificultad",
};

const OPCION_VOLVER = 0;

/**
 * Menú interactivo para ordenar las tareas activas por criterio y sentido.
 * @param service Servicio de tareas.
 */
export function ordenarMenu(service: TareaService): void {
  console.clear();
  console.log("\n--- ORDENAR TAREAS ---");
  let opc: number;

  do {
    console.log(textoDelMenu());
    opc = Number(prompt("Seleccione el criterio de orden: "));

    const criterio = criterioDeOpcion(opc);
    if (criterio) {
      mostrarOrdenadas(service, criterio, solicitarSentido());
    }
  } while (opc !== OPCION_VOLVER);
}

/** Arma el menú a partir del catálogo de criterios (sin switch). */
function textoDelMenu(): string {
  const opciones = CLAVES_POR_OPCION.map((clave, indice) => `${indice + 1}. ${ETIQUETAS[clave]}`);

  return [`${OPCION_VOLVER}. Volver`, ...opciones].join("\n");
}

/**
 * Traduce el número del menú a la clave de criterio.
 * Devuelve null si la opción no corresponde a ningún criterio (incluido "volver").
 */
function criterioDeOpcion(opc: number): ClaveCriterio | null {
  if (opc === OPCION_VOLVER) return null;

  const clave = CLAVES_POR_OPCION[opc - 1];
  const esValida = clave !== undefined && esClaveCriterio(clave);

  if (!esValida) console.log("Opción inválida.");
  return esValida ? clave : null;
}

/* Pregunta si el orden es ascendente o descendente. Devuelve null si cancela. */
function solicitarSentido(): Sentido | null {
  const opc = Number(prompt("Sentido: 1 = Ascendente (A-Z, 1-5, viejo-nuevo) | 2 = Descendente: "));
  if (opc === 1) return "asc";
  if (opc === 2) return "desc";
  console.log("Sentido inválido.");
  return null;
}

/* Imprime la lista ordenada por el criterio y sentido elegidos. */
export function mostrarOrdenadas(
  service: TareaService,
  criterio: ClaveCriterio,
  sentido: Sentido | null = null,
): void {
  // Si quien llama todavía no eligió sentido, se pide acá (antes se salía en
  // silencio y la pantalla quedaba vacía: eso ocultaba el error al usuario).
  const sentidoElegido = sentido ?? solicitarSentido();
  if (!sentidoElegido) return;

  console.clear();
  const tareas = service.ordenarTareas(criterio, sentidoElegido);
  const flecha = sentidoElegido === "asc" ? "ASCENDENTE" : "DESCENDENTE";

  console.log(`\n--- TAREAS ORDENADAS POR ${criterioPorClave(criterio).nombre} (${flecha}) ---`);
  if (criterio === "vencimiento") {
    console.log("Nota: las tareas sin fecha de vencimiento se muestran al final.\n");
  }

  listarTareas(tareas, "No hay tareas registradas.");

  prompt("ENTER para continuar...");
}
