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
const prompt_sync_1 = __importDefault(require("prompt-sync"));
const TareaRepository_1 = require("./repositories/TareaRepository");
const TareaService_1 = require("./services/TareaService");
const db_1 = require("./db/db");
const crear_1 = require("./crear");
const filtros_1 = require("./filtros");
const buscar_1 = require("./buscar");
const editar_1 = require("./editar");
const eliminarS_1 = require("./eliminarS");
const estadisticas_1 = require("./estadisticas");
const consultas_1 = require("./consultas");
const ordenar_1 = require("./ordenar");
const prompt = (0, prompt_sync_1.default)({ sigint: true });
/*
 * Catálogo de opciones del menú principal.
 * Mapa con las opciones en orden; el número es la clave que escribe el usuario.
 */
const OPCIONES_MENU = new Map([
    [1, { descripcion: "Crear tarea", accion: crear_1.crearTarea }],
    [2, { descripcion: "Filtrar tareas", accion: filtros_1.buscarfiltro }],
    [3, { descripcion: "Buscar tarea", accion: buscar_1.buscarTarea }],
    [4, { descripcion: "Editar tarea", accion: editar_1.editarTarea }],
    [5, { descripcion: "Eliminar la tarea", accion: eliminarS_1.eliminar }],
    [6, { descripcion: "Estadisticas", accion: estadisticas_1.mostrarEstadisticas }],
    [7, { descripcion: "Consultas/inferencias", accion: consultas_1.consultas }],
    [8, { descripcion: "Ordenar tareas", accion: ordenar_1.ordenarMenu }],
]);
/** Opción que cierra el programa. */
const OPCION_SALIR = 0;
/**
 * Arma el texto completo del menú principal a partir del catálogo
 * OPCIONES_MENU (la opción 0 se agrega siempre al principio).
 * @returns El texto completo del menú, una opción por línea.
 */
function textoDelMenu() {
    const opciones = [...OPCIONES_MENU.entries()].map(([numero, opcion]) => `${numero}. ${opcion.descripcion}`);
    return [`${OPCION_SALIR}. Salir`, ...opciones].join("\n");
}
/**
 * Ejecuta la opción elegida del menú.
 * @param servicio Servicio de tareas que recibe la acción.
 * @param opcion Número elegido por el usuario.
 * @returns `true` si el usuario quiere salir, `false` si se sigue en el menú.
 */
function ejecutarOpcion(servicio, opcion) {
    return __awaiter(this, void 0, void 0, function* () {
        if (opcion === OPCION_SALIR) {
            console.log("¡Hasta luego!");
            return true;
        }
        const seleccionada = OPCIONES_MENU.get(opcion);
        if (!seleccionada) {
            console.log("Opción inválida.");
            return false;
        }
        yield seleccionada.accion(servicio);
        return false;
    });
}
/**
 * Lee la opción del menú.
 * @returns El número elegido o `null` si la entrada se agotó (EOF / Ctrl+D):
 *          en ese caso hay que salir en lugar de quedar en bucle infinito
 *          porque `Number(undefined)` es `NaN` y `NaN` nunca es igual a 0.
 */
function leerOpcion() {
    const entrada = prompt("Seleccione una opción: ").trim();
    if (entrada === "")
        return null;
    return Number(entrada);
}
/** Bucle principal: pide una opción, la ejecuta y repite hasta salir. */
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        const repository = new TareaRepository_1.SqliteTareaRepository();
        const service = new TareaService_1.TareaService(repository);
        // Carga las tareas guardadas en SQLite antes de mostrar el menú.
        yield service.load();
        let salir = false;
        while (!salir) {
            console.log("\n--- MENÚ PRINCIPAL ---");
            console.log(textoDelMenu());
            const opcion = leerOpcion();
            if (opcion === null) {
                console.log("¡Hasta luego!");
                break;
            }
            salir = yield ejecutarOpcion(service, opcion);
        }
        // Cierra el archivo de base de datos al salir.
        yield (0, db_1.cerrarDB)();
    });
}
main();
