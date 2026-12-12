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
const Tarea_1 = require("../models/Tarea");
const persistencia_1 = require("../storage/persistencia");
/* Misma interfaz que el repositorio JSON, pero persistiendo en el archivo SQLite (src/db/tareas.db). */
class SqliteTareaRepository {
    load() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Lee las filas de la tabla (o [] si la tabla no existe todavía) usando la capa de persistencia.
                const rows = yield (0, persistencia_1.cargarTareasSQLite)();
                if (!Array.isArray(rows)) {
                    return [];
                }
                // Cada fila se hidrata como instancia de la clase Tarea.
                return rows.map((row) => Tarea_1.Tarea.fromObject(row));
            }
            catch (error) {
                console.error("Error loading tasks from database:", error);
                return [];
            }
        });
    }
    save(tasks) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield (0, persistencia_1.guardarTareasSQLite)(tasks.map((task) => task.toJSON()));
            }
            catch (error) {
                console.error("Error saving tasks to database:", error);
            }
        });
    }
}
exports.SqliteTareaRepository = SqliteTareaRepository;
