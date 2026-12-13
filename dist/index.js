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
const prompt = (0, prompt_sync_1.default)({ sigint: true });
/*
 * Punto de entrada de la aplicación.
 *
 * El almacenamiento es SQLite: SqliteTareaRepository lee y escribe la tabla
 * "tareas" del archivo src/db/tareas.db (ver src/db/db.ts y
 * src/storage/persistencia.ts).
 *
 * Antes acá se instanciaba JsonTareaRepository, que guardaba todo en
 * src/tarea.json. Esa clase ya no existe; su código quedó documentado como
 * comentario en src/repositories/TareaRepository.ts. Como ambos implementaban
 * la misma interfaz TareaRepository, el resto del programa no cambió.
 */
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        const repository = new TareaRepository_1.SqliteTareaRepository();
        const service = new TareaService_1.TareaService(repository);
        // Carga las tareas guardadas en SQLite antes de mostrar el menú.
        yield service.load();
        let opc;
        do {
            console.log("\n--- MENÚ PRINCIPAL ---");
            console.log("0. Salir\n1. Crear tarea\n2. Filtrar tareas\n3. Buscar tarea\n4. Editar tarea\n5. Eliminar la tarea\n6. Estadisticas\n7. Consultas/inferencias");
            opc = Number(prompt("Seleccione una opción: "));
            switch (opc) {
                case 0:
                    console.log("¡Hasta luego!");
                    break;
                case 1:
                    yield (0, crear_1.crearTarea)(service);
                    break;
                case 2:
                    (0, filtros_1.buscarfiltro)(service);
                    break;
                case 3:
                    (0, buscar_1.buscarTarea)(service);
                    break;
                case 4:
                    yield (0, editar_1.editarTarea)(service);
                    break;
                case 5:
                    yield (0, eliminarS_1.eliminar)(service);
                    break;
                case 6:
                    (0, estadisticas_1.mostrarEstadisticas)(service);
                    break;
                case 7:
                    (0, consultas_1.consultas)(service);
                    break;
                default:
                    console.log("Opción inválida.");
            }
        } while (opc !== 0);
        // Cierra el archivo de base de datos al salir.
        yield (0, db_1.cerrarDB)();
    });
}
main();
