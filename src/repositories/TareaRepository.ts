import path from "path";
import { Tarea } from "../models/Tarea";
import { cargarTareasJSON, guardarTareasJSON } from "../storage/persistencia";

export interface TareaRepository {
  load(): Tarea[];
  save(tasks: Tarea[]): void;
}

export class JsonTareaRepository implements TareaRepository {
  private readonly filePath: string;

  constructor(filePath?: string) {
    this.filePath = path.resolve(process.cwd(), filePath ?? "tarea.json");
  }

  load(): Tarea[] {
    try {
      // Lee el JSON (o null si el archivo no existe / está vacío) usando la capa de persistencia.
      const parsed = cargarTareasJSON(this.filePath);
      if (!Array.isArray(parsed)) {
        return [];
      }

      // Cada objeto plano se hidrata como instancia de la clase Tarea.
      return parsed.map((item: any) => Tarea.fromObject(item));
    } catch (error) {
      console.error("Error loading tasks from disk:", error);
      return [];
    }
  }

  save(tasks: Tarea[]): void {
    try {
      guardarTareasJSON(this.filePath, tasks.map((task) => task.toJSON()));
    } catch (error) {
      console.error("Error saving tasks to disk:", error);
    }
  }
}
