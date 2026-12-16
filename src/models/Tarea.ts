/**
 * Estado posible de una tarea.
 */
export type TaskStatus = "Pendiente" | "En curso" | "Terminada";

/**
 * Datos necesarios para crear una tarea.
 */
export interface TareaProps {
  id?: string;
  titulo: string;
  descripcion: string;
  dificultad: number;
  estado?: TaskStatus;
  fechaCreacion?: Date;
  /** Fecha de vencimiento. `null` = sin vencimiento. */
  fechaprevista?: Date | null;
  /** Fecha de eliminación lógica. `null` = la tarea está activa. */
  eliminada?: Date | null;
}

/**
 * Tarea del gestor.
 *
 * Regla de eliminación: es LÓGICA (soft delete). Una tarea eliminada NO se
 * borra del arreglo ni de SQLite: se marca con `fechaEliminacion` y deja de
 * listarse en las operaciones normales.
 *
 * La conversión a/desde filas de SQLite vive en `domain/TareaMapper.ts` para
 * que esta clase solo represente el concepto Tarea.
 */
export class Tarea {
  private _id: string;
  private _titulo: string;
  private _descripcion: string;
  private _dificultad: number;
  private _estado: TaskStatus;
  private _createdAt: Date;
  private _fechaprevista: Date | null;
  private _fechaEliminacion: Date | null;

  constructor(props: TareaProps) {
    this._id = props.id ?? "";
    this._titulo = props.titulo;
    this._descripcion = props.descripcion;
    this._dificultad = props.dificultad;
    this._estado = props.estado ?? "Pendiente";
    this._createdAt = props.fechaCreacion ?? new Date();
    this._fechaprevista = props.fechaprevista ?? null;
    this._fechaEliminacion = props.eliminada ?? null;
  }

  /** Marca la tarea como eliminada (soft delete) en la fecha indicada. */
  marcarEliminada(fecha: Date): void {
    this._fechaEliminacion = fecha;
  }

  /** ¿La tarea fue eliminada lógicamente? */
  estaEliminada(): boolean {
    return this._fechaEliminacion !== null;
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

  get fechaCreacion(): Date {
    return this._createdAt;
  }

  set fechaCreacion(value: Date) {
    this._createdAt = value;
  }

  get fechaprevista(): Date | null {
    return this._fechaprevista;
  }

  set fechaprevista(value: Date | null) {
    this._fechaprevista = value;
  }

  get fechaEliminacion(): Date | null {
    return this._fechaEliminacion;
  }

  set fechaEliminacion(value: Date | null) {
    this._fechaEliminacion = value;
  }
}
