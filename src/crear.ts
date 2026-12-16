import promptSync from "prompt-sync";
import { v4 as uuidv4 } from "uuid";
import { Tarea, TaskStatus } from "./models/Tarea";
import { TareaService } from "./services/TareaService";
import { mapearEstado, obtenerTextoDificultad, tituloParaListar } from "./tarea.pure";
import {
  esDificultadValida,
  esEstadoValido,
  esFechaExistente,
  esTextoNoVacio,
} from "./domain/predicados";

const prompt = promptSync({ sigint: true });

/**
 * Crea una tarea interactivamente y, si el usuario confirma, la guarda.
 * Genera un UUID completo (v4) como identificador.
 */
export async function crearTarea(service: TareaService): Promise<void> {
  if (!service.canAddTask()) {
    console.log("No se pueden agregar más tareas.");
    return;
  }

  console.clear();
  console.log("Creando una nueva tarea...\n");

  const titulo = solicitarTitulo();
  const descripcion = solicitarDescripcion();
  const dificultad = solicitarDificultad();
  const estado = solicitarEstado();
  const fechaprevista = solicitarFechaVencimiento();

  const tarea = new Tarea({
    id: uuidv4(),
    titulo,
    descripcion,
    dificultad,
    estado,
    fechaCreacion: new Date(),
    fechaprevista,
  });

  console.clear();
  mostrarResumen(tarea);

  const confirm = Number(prompt("¿Confirmar tarea? SI(1) / NO(2): "));
  if (confirm === 1) {
    await service.addTask(tarea);
    console.log("\n¡Tarea guardada exitosamente!\n");
  } else {
    console.log("\nTarea cancelada.");
  }
}

/**
 * Imprime el resumen de una tarea tal como se muestra en consola.
 * Es solo presentación.
 */
export function mostrarResumen(t: Tarea): void {
  const nivel = Math.min(Math.max(Math.trunc(t.dificultad), 1), 5);
  const fecha = t.fechaCreacion;

  console.log("----------------------------------------");
  console.log("ID: " + t.id);
  console.log(`Título: ${t.titulo}`);
  console.log(`Descripción: ${t.descripcion}`);
  console.log(`Dificultad: ${"§".repeat(nivel)} (${obtenerTextoDificultad(nivel)})`);
  console.log(`Creada el: ${fecha.getDate()}/${fecha.getMonth() + 1}/${fecha.getFullYear()}`);
  console.log(`Estado: ${t.estado}`);

  if (t.fechaprevista) {
    const d = t.fechaprevista;
    console.log(`Vencimiento: ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`);
  } else {
    console.log("Vencimiento: Sin fecha definida");
  }

  if (t.fechaEliminacion) {
    const e = t.fechaEliminacion;
    console.log(`Eliminada el: ${e.getDate()}/${e.getMonth() + 1}/${e.getFullYear()}`);
  }
  console.log("----------------------------------------\n");
}

/** Imprime un listado numerado de tareas: "1. Título" + su resumen. */
export function listarTareas(tareas: Tarea[], vacio: string): void {
  if (tareas.length === 0) {
    console.log(vacio);
    return;
  }

  tareas.forEach((tarea, index) => {
    console.log(`${index + 1}. ${tituloParaListar(tarea.titulo)}`);
    mostrarResumen(tarea);
  });
}

/** Pide el título y repite hasta que no esté vacío. */
export function solicitarTitulo(): string {
  let input = "";
  do {
    input = prompt("Título de la tarea: ").trim();
    if (!esTextoNoVacio(input)) console.log("El título no puede estar vacío.");
  } while (!esTextoNoVacio(input));
  return input;
}

/** Pide la descripción (puede ser vacía). */
export function solicitarDescripcion(): string {
  return prompt("Descripción: ").trim();
}

/** Pide la dificultad (entero 1..5) y repite hasta que sea válida. */
export function solicitarDificultad(): number {
  let val: number;
  do {
    console.log(
      "\n1 = § = Facilisimo\n2 = §§ = Fácil\n3 = §§§ = Medio\n4 = §§§§ = Complicado\n5 = §§§§§ = Difícilísimo",
    );
    val = Number(prompt("Seleccione su dificultad (1-5): "));
    if (!esDificultadValida(val)) console.log("Dificultad inválida. Intente de nuevo.");
  } while (!esDificultadValida(val));
  return val;
}

/** Pide el estado (1, 2 o 3) y lo traduce con el mapeador puro. */
export function solicitarEstado(): TaskStatus {
  let opcion: number;
  do {
    console.log("\n1 = Pendiente\n2 = En curso\n3 = Terminada");
    opcion = Number(prompt("Seleccione el estado: "));
    if (![1, 2, 3].includes(opcion)) console.log("Estado inválido. Intente de nuevo.");
  } while (![1, 2, 3].includes(opcion));

  const estado = mapearEstado(opcion);
  if (!esEstadoValido(estado)) throw new Error(`Estado fuera de dominio: ${estado}`);
  return estado;
}

/**
 * Pide la fecha de vencimiento y devuelve `Date | null` (null = sin vencimiento).
 * Valida que la fecha exista de verdad en el calendario (rechaza 31/02, etc.).
 */
export function solicitarFechaVencimiento(): Date | null {
  if (!confirmarFechaDeVencimiento()) {
    return null;
  }

  return ingresarFechaValida();
}

/** ¿Quiere cargar fecha de vencimiento? Repite la pregunta hasta obtener 1 o 2. */
function confirmarFechaDeVencimiento(): boolean {
  let deseo: number;
  do {
    deseo = Number(prompt("¿Quiere fecha de vencimiento? SI(1) / NO(2): "));
    if (deseo !== 1 && deseo !== 2) console.log("Opción inválida. Intente de nuevo.");
  } while (deseo !== 1 && deseo !== 2);

  return deseo === 1;
}

/** Pide día, mes y año hasta que formen una fecha real del calendario. */
function ingresarFechaValida(): Date {
  let dia: number;
  let mes: number;
  let anio: number;
  do {
    dia = Number(prompt("Ingrese día: "));
    mes = Number(prompt("Ingrese mes: "));
    anio = Number(prompt("Ingrese año: "));
    if (!esFechaExistente(dia, mes, anio)) console.log("Fecha inválida. Intente nuevamente.\n");
  } while (!esFechaExistente(dia, mes, anio));

  // mes - 1 porque en JS Date los meses van de 0 a 11.
  return new Date(anio, mes - 1, dia);
}

/** Alias anterior de `solicitarFechaVencimiento`. */
export const solicitarDueDate = solicitarFechaVencimiento;
