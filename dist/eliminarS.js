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
exports.eliminar = eliminar;
const prompt_sync_1 = __importDefault(require("prompt-sync"));
const crear_1 = require("./crear");
const prompt = (0, prompt_sync_1.default)({ sigint: true });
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
function eliminar(service) {
    return __awaiter(this, void 0, void 0, function* () {
        console.clear();
        console.log("\n--- ELIMINAR TAREA ---");
        let opcion;
        do {
            console.log(`\n${OPCION_VOLVER}. Volver\n${OPCION_ELIMINAR}. Eliminar una tarea\n${OPCION_VER_ELIMINADAS}. Ver tareas eliminadas`);
            opcion = Number(prompt("Seleccione una opción: "));
            if (opcion === OPCION_ELIMINAR) {
                yield eliminarUnaTarea(service);
            }
            else if (opcion === OPCION_VER_ELIMINADAS) {
                mostrarEliminadas(service);
            }
            else if (opcion !== OPCION_VOLVER) {
                console.log("Opción inválida.");
            }
        } while (opcion !== OPCION_VOLVER);
    });
}
/** Pide una tarea activa, confirma y la marca como eliminada. */
function eliminarUnaTarea(service) {
    return __awaiter(this, void 0, void 0, function* () {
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
        (0, crear_1.mostrarResumen)(tarea);
        const confirmacion = prompt("¿Estás seguro? (SI/NO): ").toUpperCase();
        if (confirmacion === "SI") {
            yield service.deleteTask(tarea.id);
            console.log("\n¡Tarea eliminada con éxito!");
        }
        else {
            console.log("\nOperación cancelada.");
        }
        prompt("\nPresione ENTER para continuar...");
    });
}
/** Muestra el listado de tareas eliminadas lógicamente. */
function mostrarEliminadas(service) {
    console.clear();
    console.log("\n--- TAREAS ELIMINADAS ---");
    (0, crear_1.listarTareas)(service.getEliminadas(), "No hay tareas eliminadas.");
    prompt("ENTER para continuar...");
}
