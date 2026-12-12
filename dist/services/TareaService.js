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
exports.TareaService = void 0;
class TareaService {
    /*
     * ==========================================================================
     * NOTA HISTÓRICA - CÓMO SE CARGABAN LAS TAREAS ANTES (JSON)
     * ==========================================================================
     * Antes de migrar a SQLite, este constructor cargaba los datos del archivo
     * src/tarea.json de forma SÍNCRONA, dentro del propio constructor:
     *
     *   constructor(repository: JsonTareaRepository, maxTasks = 100) {
     *     this.repository = repository;
     *     this.maxTasks = maxTasks;
     *     this.tasks = repository.load();   // leía tarea.json al instanciar
     *   }
     *
     * Con SQLite eso ya no es posible: leer la base de datos es asíncrono, y un
     * constructor no puede esperar (
     * await) una promesa. Por eso el constructor solo inicializa el estado vacío
     * y la carga se hace explícitamente con load() desde src/index.ts.
     * ==========================================================================
     */
    //explicacion: El constructor de la clase TareaService recibe un objeto que implementa la interfaz TareaRepository y 
    // un número máximo de tareas (maxTasks) como parámetros. Inicializa la propiedad repository con el repositorio
    //  proporcionado, establece el límite máximo de tareas y deja la lista vacía; las tareas se traen después con
    //  load(). Esto permite que la clase TareaService gestione las tareas utilizando el almacenamiento definido por
    //  el repositorio (hoy SQLite, antes JSON).
    constructor(repository, maxTasks = 100) {
        this.repository = repository;
        this.maxTasks = maxTasks;
        this.tasks = [];
    }
    //explicacion: Carga las tareas persistidas en SQLite hacia la lista en memoria. Es asíncrono porque leer la base de
    // datos lo es. Antes (versión JSON) esta lectura era sincrónica y devolvía directamente el array de objetos planos.
    load() {
        return __awaiter(this, void 0, void 0, function* () {
            this.tasks = yield this.repository.load();
        });
    }
    getAll() {
        return this.tasks;
    }
    //validacion
    canAddTask() {
        return this.tasks.length < this.maxTasks;
    }
    addTask(task) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.canAddTask()) {
                throw new Error("No se pueden agregar más tareas.");
            }
            this.tasks.push(task);
            yield this.save();
        });
    }
    getTaskCount() {
        return this.tasks.length;
    }
    totaldetareas() {
        return this.tasks.length;
    }
    totslpendientes() {
        return this.tasks.filter((task) => task.estado === "Pendiente").length;
    }
    totalencurso() {
        return this.tasks.filter((task) => task.estado === "En curso").length;
    }
    totalterminadas() {
        return this.tasks.filter((task) => task.estado === "Terminada").length;
    }
    cantidadPorDificultad(dificultad) {
        return this.tasks.filter((task) => task.dificultad === dificultad).length;
    }
    updateTask(updatedTask) {
        return __awaiter(this, void 0, void 0, function* () {
            const index = this.tasks.findIndex((task) => task.id === updatedTask.id);
            if (index === -1) {
                return false;
            }
            this.tasks[index] = updatedTask;
            yield this.save();
            return true;
        });
    }
    deleteTask(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const index = this.tasks.findIndex((task) => task.id === id);
            if (index === -1) {
                return false;
            }
            /* explicacion de la funcion deleteTask: Esta función busca una tarea por su ID en la lista de tareas.
            Si encuentra la tarea, la elimina de la lista y llama a la función save() para persistir los cambios en el repositorio.
            Si no encuentra la tarea, devuelve false.*/
            this.tasks.splice(index, 1);
            yield this.save();
            return true;
        });
    }
    findById(id) {
        return this.tasks.find((task) => task.id === id);
    }
    filterByStatus(status) {
        return this.tasks.filter((task) => task.estado === status);
    }
    filterByDifficulty(dificultad) {
        return this.tasks.filter((task) => task.dificultad === dificultad);
    }
    //explicacion de la funcion save: Esta función se encarga de guardar el estado actual de la lista de tareas en el repositorio. Llama al método save del repositorio, pasando la lista de tareas como argumento. Esto asegura que cualquier cambio realizado en la lista de tareas (como agregar, actualizar o eliminar tareas) se persista en el almacenamiento subyacente definido por el repositorio.
    // Nota: con JSON esto reescribía todo el archivo src/tarea.json; ahora el repositorio SQLite
    // hace DELETE + INSERT sobre la tabla "tareas" de src/db/tareas.db.
    save() {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.repository.save(this.tasks);
        });
    }
}
exports.TareaService = TareaService;
