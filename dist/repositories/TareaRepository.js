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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SqliteTareaRepository = void 0;
const persistencia_1 = require("../storage/persistencia");
const TareaMapper_1 = require("../domain/TareaMapper");
/*
 * ============================================================================
 * REPOSITORIO ANTERIOR (JSON) - SE CONSERVA SOLO COMO REFERENCIA
 * ============================================================================
 * Antes de la migración existía esta implementación de la MISMA interfaz
 * TareaRepository, pero guardando en src/tarea.json:
 *
 *   import { cargarTareas, guardarTareas } from "../storage/persistencia";
 *
 *   export class JsonTareaRepository implements TareaRepository {
 *     load(): Tarea[] {
 *       return cargarTareas().map((obj) => Tarea.fromObject(obj));
 *     }
 *
 *     save(tasks: Tarea[]): void {
 *       guardarTareas(tasks.map((task) => task.toJSON()));
 *     }
 *   }
 *
 * La idea de fondo se mantiene: como el repositorio es intercambiable, ni
 * Tarea ni TareaService supieron del cambio de JSON a SQLite. Lo único que
 * cambió es que SQLite es asíncrono (load/save devuelven Promise) y que la
 * traducción fila <-> Tarea ahora vive en el mapper.
 * ============================================================================
 */
/**
 * Implementación sobre SQLite (src/db/tareas.db).
 * El mapper (`filaATarea`/`tareaAFila`) se encarga de la traducción; acá solo
 * se coordina.
 */
class SqliteTareaRepository {
    /**
     * Lee la tabla y devuelve las tareas como instancias del dominio.
     * Las filas que lleguen corruptas se descartan para no romper el arranque.
     */
    load() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const filas = yield (0, persistencia_1.cargarTareasSQLite)();
                const ahora = new Date();
                return filas
                    .map((fila) => {
                    try {
                        return (0, TareaMapper_1.filaATarea)(fila, ahora);
                    }
                    catch (_a) {
                        return null;
                    }
                })
                    .filter((tarea) => tarea !== null);
            }
            catch (error) {
                console.error("Error al cargar tareas de la base:", error);
                return [];
            }
        });
    }
    /** Guarda la lista completa (incluidas las eliminadas lógicamente). */
    save(tasks) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield (0, persistencia_1.guardarTareasSQLite)(tasks.map(TareaMapper_1.tareaAFila));
            }
            catch (error) {
                console.error("Error al guardar tareas en la base:", error);
            }
        });
    }
}
exports.SqliteTareaRepository = SqliteTareaRepository;
