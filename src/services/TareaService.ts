import { Tarea, TaskStatus } from "../models/Tarea";
import { TareaRepository } from "../repositories/TareaRepository";
import {
  DIFICULTAD_MAXIMA,
  DIFICULTAD_MINIMA,
  comparteDificultad,
  comparteEstado,
  comparteVencimiento,
  esDeDificultad,
  esDeEstado,
  esDePrioridadAlta,
  esVencida,
} from "../domain/predicados";
import { ClaveCriterio, criterioPorClave, ordenarCon } from "../domain/ordenador";
import { CriterioComparacion, Sentido } from "../domain/criterios";

/** Criterios admitidos por la UI (alias de ClaveCriterio, que define el catálogo). */
export type CriterioOrden = ClaveCriterio;

/** Sentido del ordenamiento: ascendente o descendente. */
export type SentidoOrden = Sentido;

/**
 * Servicio de la lista de tareas.
 *
 * Es la capa de negocio: guarda TODAS las tareas en memoria, incluidas las
 * eliminadas. Las operaciones normales (listar, filtrar, buscar, editar,
 * ordenar, estadísticas, inferencias) trabajan solo sobre las ACTIVAS; las
 * eliminadas se consultan aparte con `getEliminadas()`.
 */
export class TareaService {
  private tasks: Tarea[];
  private readonly repository: TareaRepository;
  private readonly maxTasks: number;

  /**
   * @param repository Almacenamiento a usar (SQLite en producción).
   * @param maxTasks Cantidad máxima de tareas activas permitidas.
   */
  constructor(repository: TareaRepository, maxTasks = 100) {
    this.repository = repository;
    this.maxTasks = maxTasks;
    this.tasks = [];
  }

  /** Carga las tareas persistidas en el repositorio. Devuelve true si cargó. */
  async load(): Promise<void> {
    this.tasks = await this.repository.load();
  }

  /** Todas las tareas (activas y eliminadas). */
  getAll(): Tarea[] {
    return this.tasks;
  }

  /** Solo las tareas activas (no eliminadas). Es la vista normal de la app. */
  getActivas(): Tarea[] {
    return this.tasks.filter((tarea) => !tarea.estaEliminada());
  }

  /** Solo las tareas eliminadas lógicamente (para consultar o auditar). */
  getEliminadas(): Tarea[] {
    return this.tasks.filter((tarea) => tarea.estaEliminada());
  }

  /** ¿Se puede agregar una tarea activa más? */
  canAddTask(): boolean {
    return this.getActivas().length < this.maxTasks;
  }

  /** Agrega una tarea nueva y persiste. Lanza error si se llegó al máximo. */
  async addTask(task: Tarea): Promise<void> {
    if (!this.canAddTask()) {
      throw new Error("No se pueden agregar más tareas.");
    }

    this.tasks.push(task);
    await this.save();
  }

  /** Total de tareas activas. */
  totalTareas(): number {
    return this.getActivas().length;
  }

  /** Cantidad de tareas activas en estado Pendiente. */
  totalPendientes(): number {
    return this.getActivas().filter(esDeEstado("Pendiente")).length;
  }

  /** Cantidad de tareas activas en estado En curso. */
  totalEnCurso(): number {
    return this.getActivas().filter(esDeEstado("En curso")).length;
  }

  /** Cantidad de tareas activas en estado Terminada. */
  totalTerminadas(): number {
    return this.getActivas().filter(esDeEstado("Terminada")).length;
  }

  /** Cantidad de tareas activas con la dificultad indicada (1..5). */
  cantidadPorDificultad(dificultad: number): number {
    return this.getActivas().filter(esDeDificultad(dificultad)).length;
  }

  /** Porcentaje de tareas activas en cada estado. Si no hay tareas, todo es 0. */
  porcentajosporEstado(): Record<TaskStatus, number> {
    const activas = this.getActivas();
    const total = activas.length;

    return {
      Pendiente: porcentaje(activas.filter(esDeEstado("Pendiente")).length, total),
      "En curso": porcentaje(activas.filter(esDeEstado("En curso")).length, total),
      Terminada: porcentaje(activas.filter(esDeEstado("Terminada")).length, total),
    };
  }

  /** Porcentaje de tareas activas por cada nivel de dificultad (1..5). */
  porcentajeporDificultad(): Record<number, number> {
    const activas = this.getActivas();
    const total = activas.length;
    const resultado: Record<number, number> = {};

    for (let nivel = DIFICULTAD_MINIMA; nivel <= DIFICULTAD_MAXIMA; nivel++) {
      resultado[nivel] = porcentaje(activas.filter(esDeDificultad(nivel)).length, total);
    }

    return resultado;
  }

  /**
   * Actualiza una tarea (por id) y persiste.
   * Devuelve false si no existe o si está eliminada.
   */
  async updateTask(updatedTask: Tarea): Promise<boolean> {
    const index = this.tasks.findIndex((task) => task.id === updatedTask.id && !task.estaEliminada());
    if (index === -1) {
      return false;
    }

    this.tasks[index] = updatedTask;
    await this.save();
    return true;
  }

  /**
   * Elimina una tarea LÓGICAMENTE (soft delete): la marca con `fechaEliminacion`
   * y la deja en el arreglo. Devuelve false si no existe o si ya estaba eliminada.
   */
  async deleteTask(id: string): Promise<boolean> {
    const tarea = this.tasks.find((task) => task.id === id && !task.estaEliminada());
    if (!tarea) {
      return false;
    }

    tarea.marcarEliminada(new Date());
    await this.save();
    return true;
  }

  /** Busca una tarea activa por id. */
  findById(id: string): Tarea | undefined {
    return this.tasks.find((task) => task.id === id && !task.estaEliminada());
  }

  /** Filtra las tareas activas por estado. */
  filterByStatus(status: TaskStatus): Tarea[] {
    return this.getActivas().filter(esDeEstado(status));
  }

  /** Filtra las tareas activas por dificultad. */
  filterByDifficulty(dificultad: number): Tarea[] {
    return this.getActivas().filter(esDeDificultad(dificultad));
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
  ordenarTareas(criterio: ClaveCriterio, sentido: Sentido = "asc"): Tarea[] {
    return ordenarCon(this.getActivas(), criterioPorClave(criterio), sentido);
  }

  /** Igual que `ordenarTareas`, pero recibiendo el criterio concreto. */
  ordenarConCriterio(criterio: CriterioComparacion, sentido: Sentido = "asc"): Tarea[] {
    return ordenarCon(this.getActivas(), criterio, sentido);
  }

  /*
   * ==========================================================================
   * CONSULTAS / INFERENCIAS (requisito 6)
   * ==========================================================================
   */

  /** Tareas activas de prioridad alta: dificultad 5 y estado distinto de Terminada. */
  tareasDePrioridadAlta(): Tarea[] {
    return this.getActivas().filter(esDePrioridadAlta);
  }

  /** Tareas activas vencidas: con fecha de vencimiento anterior a `hoy` y no terminadas. */
  tareasVencidas(hoy: Date = new Date()): Tarea[] {
    return this.getActivas().filter(esVencida(hoy));
  }

  /**
   * Tareas activas relacionadas con la indicada: misma dificultad y, además,
   * mismo estado o mismo día de vencimiento. Se ordenan por cantidad de
   * coincidencias (de mayor a menor).
   */
  tareasRelacionadas(id: string): Tarea[] {
    const objetivo = this.findById(id);
    if (!objetivo) {
      return [];
    }

    const puntajeDeSimilitud = (tarea: Tarea): number => {
      const parecidos = [comparteEstado, comparteVencimiento].reduce(
        (puntaje, coincide) => puntaje + (coincide(objetivo)(tarea) ? 1 : 0),
        1,
      );
      return parecidos;
    };

    return this.getActivas()
      .filter(comparteDificultad(objetivo))
      .map((tarea) => ({ tarea, puntaje: puntajeDeSimilitud(tarea) }))
      .sort((a, b) => b.puntaje - a.puntaje)
      .map(({ tarea }) => tarea);
  }

  /** Persiste el estado actual de la lista en el repositorio. */
  async save(): Promise<void> {
    await this.repository.save(this.tasks);
  }
}

/** Calcula un porcentaje redondeado a 2 decimales; con total 0 devuelve 0. */
function porcentaje(parte: number, total: number): number {
  return total === 0 ? 0 : (parte / total) * 100;
}
