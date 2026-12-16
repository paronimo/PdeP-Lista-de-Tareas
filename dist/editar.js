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
exports.editarTarea = editarTarea;
const prompt_sync_1 = __importDefault(require("prompt-sync"));
const crear_1 = require("./crear");
const prompt = (0, prompt_sync_1.default)({ sigint: true });
/**
 * Pide una tarea activa y permite editar sus campos en sitio.
 * @param service Servicio de tareas (persiste el cambio al final).
 */
function editarTarea(service) {
    return __awaiter(this, void 0, void 0, function* () {
        console.clear();
        const tareas = service.getActivas();
        if (tareas.length === 0) {
            console.log("No hay tareas registradas.");
            return;
        }
        console.log("\n--- EDITAR TAREA ---");
        tareas.forEach((tarea, index) => {
            console.log(`${index + 1}. ${tarea.titulo}`);
        });
        const seleccion = Number(prompt("Seleccione el número (0 para volver): ")) - 1;
        if (seleccion >= 0 && seleccion < tareas.length) {
            const tarea = tareas[seleccion];
            console.log(`\nEditando: ${tarea.titulo}\n`);
            tarea.titulo = (0, crear_1.solicitarTitulo)();
            tarea.descripcion = (0, crear_1.solicitarDescripcion)();
            tarea.dificultad = (0, crear_1.solicitarDificultad)();
            tarea.estado = (0, crear_1.solicitarEstado)();
            tarea.fechaprevista = (0, crear_1.solicitarFechaVencimiento)();
            yield service.updateTask(tarea);
            console.log("¡Tarea editada con éxito!");
        }
        else if (seleccion !== -1) {
            console.log("Número inválido.");
        }
        prompt("ENTER para continuar...");
    });
}
