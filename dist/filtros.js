"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buscarfiltro = buscarfiltro;
const prompt_sync_1 = __importDefault(require("prompt-sync"));
const crear_1 = require("./crear");
const predicados_1 = require("./domain/predicados");
const tarea_pure_1 = require("./tarea.pure");
const composicion_1 = require("./domain/composicion");
const prompt = (0, prompt_sync_1.default)({ sigint: true });
function buscarfiltro(service) {
    console.clear();
    console.log("\n--- FILTRAR TAREA ---");
    let opc;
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
function FilEstado(service) {
    console.clear();
    const estado = prompt("Ingrese el estado a filtrar: ").trim();
    const estadoNormalizado = normalizarEstado(estado);
    if (!estadoNormalizado) {
        console.log("Estado inválido.");
        return;
    }
    const tareasFiltradas = service.filterByStatus(estadoNormalizado);
    console.log(`\n--- TAREAS CON ESTADO "${estadoNormalizado}" ---`);
    (0, crear_1.listarTareas)(tareasFiltradas, "No se encontraron tareas con ese estado.");
}
function FilDificultad(service) {
    console.clear();
    const dificultad = Number(prompt("Ingrese la dificultad a filtrar: "));
    if (!(0, predicados_1.esDificultadValida)(dificultad)) {
        console.log("Dificultad inválida.");
        return;
    }
    const tareasFiltradas = service.filterByDifficulty(dificultad);
    // El texto de la dificultad ya no se duplica: sale del mapeador puro.
    console.log(`\n--- TAREAS CON DIFICULTAD: ${(0, tarea_pure_1.obtenerTextoDificultad)(dificultad)} (${dificultad}) ---`);
    (0, crear_1.listarTareas)(tareasFiltradas, "No se encontraron tareas con esa dificultad.");
}
/*
 * Normaliza el estado escrito por el usuario contra la lista ESTADOS_VALIDOS.
 * Compara sin mayúsculas y acepta la variante sin espacio ("encurso").
 * Devuelve null si no coincide con ningún estado del dominio.
 */
function normalizarEstado(estado) {
    const buscado = (0, composicion_1.normalizarParaComparar)(estado);
    const encontrado = predicados_1.ESTADOS_VALIDOS.find((valido) => (0, composicion_1.normalizarParaComparar)(valido) === buscado);
    if (encontrado === undefined)
        return null;
    return (0, predicados_1.esEstadoValido)(encontrado) ? encontrado : null;
}
