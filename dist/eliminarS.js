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
function eliminar(service) {
    return __awaiter(this, void 0, void 0, function* () {
        console.clear();
        const tareas = service.getAll();
        if (tareas.length === 0) {
            console.log("No hay tareas para eliminar.");
            prompt("Presione ENTER para volver...");
            return;
        }
        /// INTERFAZ
        console.log("\n--- ELIMINAR TAREA ---");
        tareas.forEach((tarea, index) => {
            console.log(`${index + 1}. [${tarea.id}] ${tarea.titulo}`);
        });
        const seleccion = Number(prompt("\nSeleccione el número de tarea a eliminar (0 para cancelar): "));
        if (seleccion > 0 && seleccion <= tareas.length) {
            const indice = seleccion - 1;
            const tarea = tareas[indice];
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
        }
        else if (seleccion !== 0) {
            console.log("Selección inválida.");
        }
        prompt("\nPresione ENTER para continuar...");
    });
}
