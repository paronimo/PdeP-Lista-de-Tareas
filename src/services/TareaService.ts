import { Tarea, TaskStatus } from "../models/Tarea";
import { TareaRepository } from "../repositories/TareaRepository";

export class TareaService {
  private tasks: Tarea[];
  private readonly maxTasks: number;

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
  constructor(repository: TareaRepository, maxTasks = 100) {
    this.repository = repository;
    this.maxTasks = maxTasks;
    this.tasks = [];
  }

  private readonly repository: TareaRepository;

  //explicacion: Carga las tareas persistidas en SQLite hacia la lista en memoria. Es asíncrono porque leer la base de
  // datos lo es. Antes (versión JSON) esta lectura era sincrónica y devolvía directamente el array de objetos planos.
  async load(): Promise<void> {
    this.tasks = await this.repository.load();
  }

  getAll(): Tarea[] {
    return this.tasks;
  }
 //validacion
  canAddTask(): boolean {
    return this.tasks.length < this.maxTasks;
  }

  async addTask(task: Tarea): Promise<void> {
    if (!this.canAddTask()) {
      throw new Error("No se pueden agregar más tareas.");
    }

    this.tasks.push(task);
    await this.save();
  }
  getTaskCount(): number {
    return this.tasks.length;
  }
  totaldetareas(): number {
    return this.tasks.length;
  }
  totslpendientes(): number {
    return this.tasks.filter((task) => task.estado === "Pendiente").length;
  }
  totalencurso(): number {
    return this.tasks.filter((task) => task.estado === "En curso").length;
  }
  totalterminadas(): number {
    return this.tasks.filter((task) => task.estado === "Terminada").length;
  }
  cantidadPorDificultad(dificultad: number): number {
    return this.tasks.filter((task) => task.dificultad === dificultad).length;
  }
  async updateTask(updatedTask: Tarea): Promise<boolean> {
    const index = this.tasks.findIndex((task) => task.id === updatedTask.id);
    if (index === -1) {
      return false;
    }

    this.tasks[index] = updatedTask;
    await this.save();
    return true;
  }

  async deleteTask(id: string): Promise<boolean> {
    const index = this.tasks.findIndex((task) => task.id === id);
    if (index === -1) {
      return false;
    }
/* explicacion de la funcion deleteTask: Esta función busca una tarea por su ID en la lista de tareas.
Si encuentra la tarea, la elimina de la lista y llama a la función save() para persistir los cambios en el repositorio.
Si no encuentra la tarea, devuelve false.*/
    this.tasks.splice(index, 1);
    await this.save();
    return true;
  }

  findById(id: string): Tarea | undefined {
    return this.tasks.find((task) => task.id === id);
  }
  filterByStatus(status: TaskStatus): Tarea[] {
    return this.tasks.filter((task) => task.estado === status);
  }

  filterByDifficulty(dificultad: number): Tarea[] {
    return this.tasks.filter((task) => task.dificultad === dificultad);
  }
//explicacion de la funcion save: Esta función se encarga de guardar el estado actual de la lista de tareas en el repositorio. Llama al método save del repositorio, pasando la lista de tareas como argumento. Esto asegura que cualquier cambio realizado en la lista de tareas (como agregar, actualizar o eliminar tareas) se persista en el almacenamiento subyacente definido por el repositorio.
  // Nota: con JSON esto reescribía todo el archivo src/tarea.json; ahora el repositorio SQLite
  // hace DELETE + INSERT sobre la tabla "tareas" de src/db/tareas.db.
  async save(): Promise<void> {
    await this.repository.save(this.tasks);
  }
}
