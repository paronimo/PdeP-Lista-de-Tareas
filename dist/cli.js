"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.imprimirResumenTarea = exports.capturarTareaPorConsola = void 0;
const prompt_sync_1 = __importDefault(require("prompt-sync"));
const uuid_1 = require("uuid");
const tarea_pure_1 = require("./tarea.pure");
/*
 * ============================================================================
 * NOTA HISTÓRICA - MÓDULO LEGADO
 * ============================================================================
 * Este archivo es la versión ANTERIOR de la captura de tareas por consola y
 * hoy NO se importa desde ningún lado: el menú funciona con src/index.ts, que
 * crea las tareas en src/crear.ts y las persiste con SqliteTareaRepository en
 * src/db/tareas.db.
 *
 * Se conserva como referencia del flujo viejo, en el que la tarea se armaba
 * en memoria y el repositorio JSON la volcaba luego a src/tarea.json. El
 * pedido de día/mes/año es de entrada de datos (COMO se pregunta la fecha al
 * usuario), no de persistencia: el valor se guarda como Date y recién al
 * insertar en SQLite se convierte a texto ISO con toJSON().
 *
 * Si querés que la app use este módulo, tendrías que importar
 * capturarTareaPorConsola/imprimirResumenTarea desde src/index.ts y llamar a
 * service.addTask(...). Mientras nadie lo importe, no afecta el funcionamiento.
 * ============================================================================
 */
const prompt = (0, prompt_sync_1.default)({ sigint: true });
const capturarTareaPorConsola = () => {
    console.clear();
    console.log("--- CREAR NUEVA TAREA ---\n");
    let tarea = (0, tarea_pure_1.crearTareaVacia)((0, uuid_1.v4)().slice(0, 6));
    const titulo = prompt("Título de la tarea: ");
    tarea = (0, tarea_pure_1.setTitulo)(tarea, titulo);
    const descripcion = prompt("Descripción: ");
    tarea.descripcion = descripcion;
    let dif = 1;
    do {
        console.log("\n1=§ (Facilisimo) | 2=§§ (Facil) | 3=§§§ (Medio) | 4=§§§§ (Complicado) | 5=§§§§§ (Dificilisimo)");
        dif = Number(prompt("Seleccione dificultad (1-5): "));
    } while (!Number.isInteger(dif) || dif < 1 || dif > 5);
    tarea.dificultad = dif;
    let estOpt = 1;
    do {
        console.log("\n1 = Pendiente | 2 = En curso | 3 = Terminada");
        estOpt = Number(prompt("Seleccione el estado: "));
    } while (!Number.isInteger(estOpt) || estOpt < 1 || estOpt > 3);
    tarea.estado = (0, tarea_pure_1.mapearEstado)(estOpt);
    const quiereVencimiento = prompt("¿Tiene fecha de vencimiento? SI(1) / NO(2): ") === "1";
    if (quiereVencimiento) {
        const dia = Number(prompt("Día: "));
        const mes = Number(prompt("Mes: "));
        const anio = Number(prompt("Año: "));
        if (dia > 0 && dia <= 31 && mes > 0 && mes <= 12 && anio >= 2026) {
            tarea.dueDate = new Date(anio, mes - 1, dia);
        }
    }
    return tarea;
};
exports.capturarTareaPorConsola = capturarTareaPorConsola;
const imprimirResumenTarea = (tarea) => {
    console.log("\n----------------------------------------");
    console.log(`ID: ${tarea.id}`);
    console.log(`Título: ${tarea.titulo}`);
    console.log(`Descripción: ${tarea.descripcion}`);
    console.log(`Dificultad: ${(0, tarea_pure_1.obtenerTextoDificultad)(tarea.dificultad)}`);
    console.log(`Estado: ${tarea.estado}`);
    if (tarea.dueDate) {
        const d = tarea.dueDate;
        console.log(`Vencimiento: ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`);
    }
    else {
        console.log("Vencimiento: Sin fecha definida");
    }
    console.log("----------------------------------------\n");
};
exports.imprimirResumenTarea = imprimirResumenTarea;
