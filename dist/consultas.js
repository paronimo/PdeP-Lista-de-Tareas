"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.consultas = consultas;
exports.mostrarPrioridadAlta = mostrarPrioridadAlta;
exports.mostrarVencidas = mostrarVencidas;
exports.mostrarRelacionadas = mostrarRelacionadas;
const prompt_sync_1 = __importDefault(require("prompt-sync"));
const crear_1 = require("./crear");
const prompt = (0, prompt_sync_1.default)({ sigint: true });
/*
 * Menú de CONSULTAS / INFERENCIAS (requisito 6).
 *
 * Son solo lecturas sobre las tareas ACTIVAS: no modifican tareas ni tocan
 * SQLite directamente. Toda la inferencia vive en TareaService
 * (tareasDePrioridadAlta, tareasVencidas, tareasRelacionadas) y acá únicamente
 * se muestra el resultado por consola.
 */
/** Opción para volver al menú principal. */
const OPCION_VOLVER = 0;
/**
 * Catálogo de consultas: número -> texto de la opción + función que la ejecuta.
 */
const CONSULTAS = new Map([
    [1, { descripcion: "Tareas de prioridad alta", accion: mostrarPrioridadAlta }],
    [2, { descripcion: "Tareas vencidas", accion: mostrarVencidas }],
    [3, { descripcion: "Tareas relacionadas a una tarea", accion: mostrarRelacionadas }],
]);
/** Arma el texto del menú a partir del catálogo de consultas. */
function textoDelMenu() {
    const opciones = [...CONSULTAS.entries()].map(([numero, opcion]) => `${numero}. ${opcion.descripcion}`);
    return [`${OPCION_VOLVER}. Volver`, ...opciones].join("\n");
}
/**
 * Menú interactivo de consultas/inferencias.
 * @param service Servicio de tareas.
 */
function consultas(service) {
    console.clear();
    console.log("\n--- CONSULTAS / INFERENCIAS ---");
    let opc;
    do {
        console.log(textoDelMenu());
        opc = Number(prompt("Seleccione una opción: "));
        if (opc === OPCION_VOLVER)
            break;
        const consulta = CONSULTAS.get(opc);
        if (consulta) {
            consulta.accion(service);
        }
        else {
            console.log("Opción inválida.");
        }
    } while (opc !== OPCION_VOLVER);
}
/** Lista las tareas de prioridad alta (dificultad 5 y sin terminar). */
function mostrarPrioridadAlta(service) {
    console.clear();
    const tareas = service.tareasDePrioridadAlta();
    console.log("\n--- TAREAS DE PRIORIDAD ALTA ---");
    console.log("Criterio: dificultad 5 (Difícilísimo) y estado distinto de Terminada.\n");
    (0, crear_1.listarTareas)(tareas, "No hay tareas de prioridad alta.");
    prompt("ENTER para continuar...");
}
/** Lista las tareas vencidas (vencimiento anterior a hoy y sin terminar). */
function mostrarVencidas(service) {
    console.clear();
    const tareas = service.tareasVencidas();
    console.log("\n--- TAREAS VENCIDAS ---");
    console.log("Criterio: fecha de vencimiento anterior a hoy y estado distinto de Terminada.\n");
    (0, crear_1.listarTareas)(tareas, "No hay tareas vencidas.");
    prompt("ENTER para continuar...");
}
/** Pide una tarea y lista las que se infieren como relacionadas con ella. */
function mostrarRelacionadas(service) {
    console.clear();
    const tareas = service.getActivas();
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
    const elegida = tareas[seleccion - 1];
    const relacionadas = service.tareasRelacionadas(elegida.id);
    console.clear();
    console.log(`\n--- RELACIONADAS CON: ${elegida.titulo} ---`);
    console.log("Criterio: misma dificultad y, además, mismo estado o mismo día de vencimiento.\n");
    (0, crear_1.listarTareas)(relacionadas, "No se encontraron tareas relacionadas.");
    prompt("ENTER para continuar...");
}
