"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.solicitarDueDate = void 0;
exports.crearTarea = crearTarea;
exports.mostrarResumen = mostrarResumen;
exports.listarTareas = listarTareas;
exports.solicitarTitulo = solicitarTitulo;
exports.solicitarDescripcion = solicitarDescripcion;
exports.solicitarDificultad = solicitarDificultad;
exports.solicitarEstado = solicitarEstado;
exports.solicitarFechaVencimiento = solicitarFechaVencimiento;
const prompt_sync_1 = __importDefault(require("prompt-sync"));
const uuid_1 = require("uuid");
const Tarea_1 = require("./models/Tarea");
const tarea_pure_1 = require("./tarea.pure");
const predicados_1 = require("./domain/predicados");
const prompt = (0, prompt_sync_1.default)({ sigint: true });
/**
 * Crea una tarea interactivamente y, si el usuario confirma, la guarda.
 * Genera un UUID completo (v4) como identificador.
 */
function crearTarea(service) {
    return __awaiter(this, void 0, void 0, function* () {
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
        const tarea = new Tarea_1.Tarea({
            id: (0, uuid_1.v4)(),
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
            yield service.addTask(tarea);
            console.log("\n¡Tarea guardada exitosamente!\n");
        }
        else {
            console.log("\nTarea cancelada.");
        }
    });
}
/**
 * Imprime el resumen de una tarea tal como se muestra en consola.
 * Es solo presentación.
 */
function mostrarResumen(t) {
    const nivel = Math.min(Math.max(Math.trunc(t.dificultad), 1), 5);
    const fecha = t.fechaCreacion;
    console.log("----------------------------------------");
    console.log("ID: " + t.id);
    console.log(`Título: ${t.titulo}`);
    console.log(`Descripción: ${t.descripcion}`);
    console.log(`Dificultad: ${"§".repeat(nivel)} (${(0, tarea_pure_1.obtenerTextoDificultad)(nivel)})`);
    console.log(`Creada el: ${fecha.getDate()}/${fecha.getMonth() + 1}/${fecha.getFullYear()}`);
    console.log(`Estado: ${t.estado}`);
    if (t.fechaprevista) {
        const d = t.fechaprevista;
        console.log(`Vencimiento: ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`);
    }
    else {
        console.log("Vencimiento: Sin fecha definida");
    }
    if (t.fechaEliminacion) {
        const e = t.fechaEliminacion;
        console.log(`Eliminada el: ${e.getDate()}/${e.getMonth() + 1}/${e.getFullYear()}`);
    }
    console.log("----------------------------------------\n");
}
/** Imprime un listado numerado de tareas: "1. Título" + su resumen. */
function listarTareas(tareas, vacio) {
    if (tareas.length === 0) {
        console.log(vacio);
        return;
    }
    tareas.forEach((tarea, index) => {
        console.log(`${index + 1}. ${(0, tarea_pure_1.tituloParaListar)(tarea.titulo)}`);
        mostrarResumen(tarea);
    });
}
/** Pide el título y repite hasta que no esté vacío. */
function solicitarTitulo() {
    let input = "";
    do {
        input = prompt("Título de la tarea: ").trim();
        if (!(0, predicados_1.esTextoNoVacio)(input))
            console.log("El título no puede estar vacío.");
    } while (!(0, predicados_1.esTextoNoVacio)(input));
    return input;
}
/** Pide la descripción (puede ser vacía). */
function solicitarDescripcion() {
    return prompt("Descripción: ").trim();
}
/** Pide la dificultad (entero 1..5) y repite hasta que sea válida. */
function solicitarDificultad() {
    let val;
    do {
        console.log("\n1 = § = Facilisimo\n2 = §§ = Fácil\n3 = §§§ = Medio\n4 = §§§§ = Complicado\n5 = §§§§§ = Difícilísimo");
        val = Number(prompt("Seleccione su dificultad (1-5): "));
        if (!(0, predicados_1.esDificultadValida)(val))
            console.log("Dificultad inválida. Intente de nuevo.");
    } while (!(0, predicados_1.esDificultadValida)(val));
    return val;
}
/** Pide el estado (1, 2 o 3) y lo traduce con el mapeador puro. */
function solicitarEstado() {
    let opcion;
    do {
        console.log("\n1 = Pendiente\n2 = En curso\n3 = Terminada");
        opcion = Number(prompt("Seleccione el estado: "));
        if (![1, 2, 3].includes(opcion))
            console.log("Estado inválido. Intente de nuevo.");
    } while (![1, 2, 3].includes(opcion));
    const estado = (0, tarea_pure_1.mapearEstado)(opcion);
    if (!(0, predicados_1.esEstadoValido)(estado))
        throw new Error(`Estado fuera de dominio: ${estado}`);
    return estado;
}
/**
 * Pide la fecha de vencimiento y devuelve `Date | null` (null = sin vencimiento).
 * Valida que la fecha exista de verdad en el calendario (rechaza 31/02, etc.).
 */
function solicitarFechaVencimiento() {
    if (!confirmarFechaDeVencimiento()) {
        return null;
    }
    return ingresarFechaValida();
}
/** ¿Quiere cargar fecha de vencimiento? Repite la pregunta hasta obtener 1 o 2. */
function confirmarFechaDeVencimiento() {
    let deseo;
    do {
        deseo = Number(prompt("¿Quiere fecha de vencimiento? SI(1) / NO(2): "));
        if (deseo !== 1 && deseo !== 2)
            console.log("Opción inválida. Intente de nuevo.");
    } while (deseo !== 1 && deseo !== 2);
    return deseo === 1;
}
/** Pide día, mes y año hasta que formen una fecha real del calendario. */
function ingresarFechaValida() {
    let dia;
    let mes;
    let anio;
    do {
        dia = Number(prompt("Ingrese día: "));
        mes = Number(prompt("Ingrese mes: "));
        anio = Number(prompt("Ingrese año: "));
        if (!(0, predicados_1.esFechaExistente)(dia, mes, anio))
            console.log("Fecha inválida. Intente nuevamente.\n");
    } while (!(0, predicados_1.esFechaExistente)(dia, mes, anio));
    // mes - 1 porque en JS Date los meses van de 0 a 11.
    return new Date(anio, mes - 1, dia);
}
/** Alias anterior de `solicitarFechaVencimiento`. */
exports.solicitarDueDate = solicitarFechaVencimiento;
