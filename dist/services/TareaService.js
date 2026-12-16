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
const predicados_1 = require("../domain/predicados");
const ordenador_1 = require("../domain/ordenador");
/**
 * Servicio de la lista de tareas.
 *
 * Es la capa de negocio: guarda TODAS las tareas en memoria, incluidas las
 * eliminadas. Las operaciones normales (listar, filtrar, buscar, editar,
 * ordenar, estadísticas, inferencias) trabajan solo sobre las ACTIVAS; las
 * eliminadas se consultan aparte con `getEliminadas()`.
 */
class TareaService {
    /**
     * @param repository Almacenamiento a usar (SQLite en producción).
     * @param maxTasks Cantidad máxima de tareas activas permitidas.
     */
    constructor(repository, maxTasks = 100) {
        this.repository = repository;
        this.maxTasks = maxTasks;
        this.tasks = [];
    }
    /** Carga las tareas persistidas en el repositorio. Devuelve true si cargó. */
    load() {
        return __awaiter(this, void 0, void 0, function* () {
            this.tasks = yield this.repository.load();
        });
    }
    /** Todas las tareas (activas y eliminadas). */
    getAll() {
        return this.tasks;
    }
    /** Solo las tareas activas (no eliminadas). Es la vista normal de la app. */
    getActivas() {
        return this.tasks.filter((tarea) => !tarea.estaEliminada());
    }
    /** Solo las tareas eliminadas lógicamente (para consultar o auditar). */
    getEliminadas() {
        return this.tasks.filter((tarea) => tarea.estaEliminada());
    }
    /** ¿Se puede agregar una tarea activa más? */
    canAddTask() {
        return this.getActivas().length < this.maxTasks;
    }
    /** Agrega una tarea nueva y persiste. Lanza error si se llegó al máximo. */
    addTask(task) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.canAddTask()) {
                throw new Error("No se pueden agregar más tareas.");
            }
            this.tasks.push(task);
            yield this.save();
        });
    }
    /** Total de tareas activas. */
    totalTareas() {
        return this.getActivas().length;
    }
    /** Cantidad de tareas activas en estado Pendiente. */
    totalPendientes() {
        return this.getActivas().filter((0, predicados_1.esDeEstado)("Pendiente")).length;
    }
    /** Cantidad de tareas activas en estado En curso. */
    totalEnCurso() {
        return this.getActivas().filter((0, predicados_1.esDeEstado)("En curso")).length;
    }
    /** Cantidad de tareas activas en estado Terminada. */
    totalTerminadas() {
        return this.getActivas().filter((0, predicados_1.esDeEstado)("Terminada")).length;
    }
    /** Cantidad de tareas activas con la dificultad indicada (1..5). */
    cantidadPorDificultad(dificultad) {
        return this.getActivas().filter((0, predicados_1.esDeDificultad)(dificultad)).length;
    }
    /** Porcentaje de tareas activas en cada estado. Si no hay tareas, todo es 0. */
    porcentajosporEstado() {
        const activas = this.getActivas();
        const total = activas.length;
        return {
            Pendiente: porcentaje(activas.filter((0, predicados_1.esDeEstado)("Pendiente")).length, total),
            "En curso": porcentaje(activas.filter((0, predicados_1.esDeEstado)("En curso")).length, total),
            Terminada: porcentaje(activas.filter((0, predicados_1.esDeEstado)("Terminada")).length, total),
        };
    }
    /** Porcentaje de tareas activas por cada nivel de dificultad (1..5). */
    porcentajeporDificultad() {
        const activas = this.getActivas();
        const total = activas.length;
        const resultado = {};
        for (let nivel = predicados_1.DIFICULTAD_MINIMA; nivel <= predicados_1.DIFICULTAD_MAXIMA; nivel++) {
            resultado[nivel] = porcentaje(activas.filter((0, predicados_1.esDeDificultad)(nivel)).length, total);
        }
        return resultado;
    }
    /**
     * Actualiza una tarea (por id) y persiste.
     * Devuelve false si no existe o si está eliminada.
     */
    updateTask(updatedTask) {
        return __awaiter(this, void 0, void 0, function* () {
            const index = this.tasks.findIndex((task) => task.id === updatedTask.id && !task.estaEliminada());
            if (index === -1) {
                return false;
            }
            this.tasks[index] = updatedTask;
            yield this.save();
            return true;
        });
    }
    /**
     * Elimina una tarea LÓGICAMENTE (soft delete): la marca con `fechaEliminacion`
     * y la deja en el arreglo. Devuelve false si no existe o si ya estaba eliminada.
     */
    deleteTask(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const tarea = this.tasks.find((task) => task.id === id && !task.estaEliminada());
            if (!tarea) {
                return false;
            }
            tarea.marcarEliminada(new Date());
            yield this.save();
            return true;
        });
    }
    /** Busca una tarea activa por id. */
    findById(id) {
        return this.tasks.find((task) => task.id === id && !task.estaEliminada());
    }
    /** Filtra las tareas activas por estado. */
    filterByStatus(status) {
        return this.getActivas().filter((0, predicados_1.esDeEstado)(status));
    }
    /** Filtra las tareas activas por dificultad. */
    filterByDifficulty(dificultad) {
        return this.getActivas().filter((0, predicados_1.esDeDificultad)(dificultad));
    }
    /*
     * ==========================================================================
     * ORDENAMIENTO (requisito 4)
     * ==========================================================================
     * El "cómo comparar" vive en domain/criterios.ts (Strategy) y domain/ordenador.ts.
     * Este servicio solo coordina y devuelve una COPIA de las tareas activas.
     * ==========================================================================
     */
    /** Ordena las tareas activas según la clave elegida y el sentido (asc/desc). */
    ordenarTareas(criterio, sentido = "asc") {
        return (0, ordenador_1.ordenarCon)(this.getActivas(), (0, ordenador_1.criterioPorClave)(criterio), sentido);
    }
    /** Igual que `ordenarTareas`, pero recibiendo el criterio concreto. */
    ordenarConCriterio(criterio, sentido = "asc") {
        return (0, ordenador_1.ordenarCon)(this.getActivas(), criterio, sentido);
    }
    /*
     * ==========================================================================
     * CONSULTAS / INFERENCIAS (requisito 6)
     * ==========================================================================
     */
    /** Tareas activas de prioridad alta: dificultad 5 y estado distinto de Terminada. */
    tareasDePrioridadAlta() {
        return this.getActivas().filter(predicados_1.esDePrioridadAlta);
    }
    /** Tareas activas vencidas: con fecha de vencimiento anterior a `hoy` y no terminadas. */
    tareasVencidas(hoy = new Date()) {
        return this.getActivas().filter((0, predicados_1.esVencida)(hoy));
    }
    /**
     * Tareas activas relacionadas con la indicada: misma dificultad y, además,
     * mismo estado o mismo día de vencimiento. Se ordenan por cantidad de
     * coincidencias (de mayor a menor).
     */
    tareasRelacionadas(id) {
        const objetivo = this.findById(id);
        if (!objetivo) {
            return [];
        }
        const puntajeDeSimilitud = (tarea) => {
            const parecidos = [predicados_1.comparteEstado, predicados_1.comparteVencimiento].reduce((puntaje, coincide) => puntaje + (coincide(objetivo)(tarea) ? 1 : 0), 1);
            return parecidos;
        };
        return this.getActivas()
            .filter((0, predicados_1.comparteDificultad)(objetivo))
            .map((tarea) => ({ tarea, puntaje: puntajeDeSimilitud(tarea) }))
            .sort((a, b) => b.puntaje - a.puntaje)
            .map(({ tarea }) => tarea);
    }
    /** Persiste el estado actual de la lista en el repositorio. */
    save() {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.repository.save(this.tasks);
        });
    }
}
exports.TareaService = TareaService;
/** Calcula un porcentaje redondeado a 2 decimales; con total 0 devuelve 0. */
function porcentaje(parte, total) {
    return total === 0 ? 0 : (parte / total) * 100;
}
