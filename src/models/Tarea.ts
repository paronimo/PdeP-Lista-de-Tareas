export type TaskStatus = "Pendiente" | "En curso" | "Terminada";

export interface TareaProps {
  id?: string;
  titulo: string;
  descripcion: string;
  dificultad: number;
  estado?: TaskStatus;
  createdAt?: Date;
  dueDate?: Date | null;
}

export class Tarea {
  private _id: string;
  private _titulo: string;
  private _descripcion: string;
  private _dificultad: number;
  private _estado: TaskStatus;
  private _createdAt: Date;
  private _dueDate: Date | null;

  constructor(props: TareaProps) {
    this._id = props.id ?? "";
    this._titulo = props.titulo;
    this._descripcion = props.descripcion;
    this._dificultad = props.dificultad;
    this._estado = props.estado ?? "Pendiente";
    this._createdAt = props.createdAt ?? new Date();
    this._dueDate = props.dueDate ?? null;
  }

  /*
   * fromObject: pasa de DATOS PLANOS a un objeto de dominio.
   *
   * Hoy se usa desde SqliteTareaRepository.load() para "hidratar" cada fila
   * que devuelve `SELECT ... FROM tareas` (todo llega como texto/entero) y
   * convertirla en una instancia real de Tarea con Date de verdad.
   *
   * ------------------------------------------------------------------------
   * NOTA HISTÓRICA - soporte del formato JSON viejo (SE CONSERVA COMO REFERENCIA)
   * ------------------------------------------------------------------------
   * Esta función se escribió originalmente para leer src/tarea.json, donde los
   * objetos venían con los nombres de los campos privados y las fechas como
   * texto suelto:
   *
   *   [
   *     {
   *       "_id": "aaa111",
   *       "_titulo": "Comprar pan",
   *       "_descripcion": "Ir a la panaderia",
   *       "_dificultad": 2,
   *       "_estado": "Pendiente",
   *       "_createdAt": "2024-05-01T10:00:00.000Z",
   *       "dia": 1, "mes": 6, "anio": 2024   // fecha de vencimiento desarmada
   *     }
   *   ]
   *
   * Por eso abajo quedaban los fallbacks `obj._titulo`, `obj._estado`,
   * `obj._dificultad`, `obj.ID` y la rama `{ dia, mes, anio }`.
   *
   * Esa compatibilidad YA NO ES NECESARIA: la tabla `tareas` del archivo
   * src/db/tareas.db tiene columnas fijas (id, titulo, descripcion,
   * dificultad, estado, createdAt, dueDate) y SQLite siempre devuelve esos
   * nombres, con createdAt/dueDate en texto ISO o NULL. Se quitó para que el
   * camino de datos sea uno solo y no haya ramas muertas.
   * Si algún día necesitás volver a importar un tarea.json antiguo, la lógica
   * a recuperar era: campo ?? _campo, y Date(anio, mes - 1, dia) para el
   * vencimiento (los meses de Date en JS van de 0 a 11).
   * ------------------------------------------------------------------------
   */
  static fromObject(obj: any): Tarea {
    // createdAt puede venir como texto ISO desde SQLite o ya como Date en memoria.
    const createdAt = obj.createdAt ? new Date(obj.createdAt) : new Date();

    // dueDate viene en ISO (texto) o NULL; se normaliza a Date | null.
    const dueDate = obj.dueDate ? new Date(obj.dueDate) : null;

    // El estado se valida contra la unión TaskStatus para que nunca entre un valor inválido.
    const estado: TaskStatus =
      obj.estado === "Pendiente" || obj.estado === "En curso" || obj.estado === "Terminada"
        ? obj.estado
        : "Pendiente";

//explicacion: Esta función estática fromObject toma un objeto genérico como argumento y crea una nueva instancia
    // de la clase Tarea a partir del mismo. Primero, verifica si el objeto tiene una propiedad createdAt y, si es
    // así, la convierte en un objeto Date; de lo contrario, establece la fecha de creación como la fecha actual.
    // Luego hace lo mismo con dueDate (ISO o null). Para el estado, verifica que sea uno de los valores válidos
    // de TaskStatus y, si no, usa "Pendiente" como valor por defecto. Finalmente, devuelve una nueva instancia de
    // Tarea con las propiedades extraídas del objeto.
    return new Tarea({
      id: obj.id ?? "",
      titulo: obj.titulo ?? "",
      descripcion: obj.descripcion ?? "",
      dificultad: typeof obj.dificultad === "number" ? obj.dificultad : 1,
      estado,
      createdAt,
      dueDate,
    });
  }

  /*
   * toJSON: pasa del objeto de dominio a DATOS PLANOS con las fechas en texto ISO.
   *
   * Hoy se usa desde SqliteTareaRepository.save() para obtener valores primitivos
   * que entren en un INSERT de SQLite (SQLite no tiene tipo Date).
   *
   * ------------------------------------------------------------------------
   * NOTA HISTÓRICA - era la serialización hacia JSON (SE CONSERVA COMO REFERENCIA)
   * ------------------------------------------------------------------------
   * Originalmente este SÍ era el método que se usaba para escribir src/tarea.json:
   *
   *   const contenido = JSON.stringify(tareas.map((t) => t.toJSON()), null, 2);
   *   fs.writeFileSync(TAREAS_PATH, contenido, "utf-8");
   *
   * Era necesario porque los atributos de Tarea son privados (_titulo, _estado...):
   * un JSON.stringify(tarea) directo habría exportado esos nombres con guion bajo.
   * toJSON() fija el contrato público (id, titulo, descripcion, dificultad, estado,
   * createdAt, dueDate) y convierte las fechas con toISOString(), formato que
   * SQLite guarda como TEXT y que fromObject vuelve a leer con new Date(...).
   * ------------------------------------------------------------------------
   */
  toJSON(): object {
    return {
      id: this.id,
      titulo: this.titulo,
      descripcion: this.descripcion,
      dificultad: this.dificultad,
      estado: this.estado,
      createdAt: this.createdAt.toISOString(),
      dueDate: this.dueDate ? this.dueDate.toISOString() : null,
    };
  }

  get id(): string {
    return this._id;
  }

  set id(value: string) {
    this._id = value;
  }

  get titulo(): string {
    return this._titulo;
  }

  set titulo(value: string) {
    this._titulo = value;
  }

  get descripcion(): string {
    return this._descripcion;
  }

  set descripcion(value: string) {
    this._descripcion = value;
  }

  get dificultad(): number {
    return this._dificultad;
  }

  set dificultad(value: number) {
    this._dificultad = value;
  }

  get estado(): TaskStatus {
    return this._estado;
  }

  set estado(value: TaskStatus) {
    this._estado = value;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  set createdAt(value: Date) {
    this._createdAt = value;
  }

  get dueDate(): Date | null {
    return this._dueDate;
  }

  set dueDate(value: Date | null) {
    this._dueDate = value;
  }
}
