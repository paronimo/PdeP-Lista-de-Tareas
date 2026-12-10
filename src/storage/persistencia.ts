import fs from "fs";

/* Escribe cualquier valor serializable en un archivo JSON. No conoce el dominio. */
export const guardarTareasJSON = (ruta: string, datos: unknown): boolean => {
  try {
    fs.writeFileSync(ruta, JSON.stringify(datos, null, 2), "utf-8");
    return true;
  } catch (error) {
    console.error("Error al guardar tareas:", error);
    return false;
  }
};
/*export function guardarEnArchivo(): void {
    try {
        const data = JSON.stringify(listaTareas, null, 2); // Convierte el array a texto bonito
        fs.writeFileSync(ARCHIVO_JSON, data, 'utf-8');
    } catch (error) {
        console.error("Error al guardar el archivo:", error);
    }
}*/

/* Devuelve el JSON parseado, o null si no existe / está vacío / es inválido. */
export const cargarTareasJSON = (ruta: string): unknown => {
  try {
    if (!fs.existsSync(ruta)) return null;
    const raw = fs.readFileSync(ruta, "utf-8").trim();
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error("Error al cargar tareas:", error);
    return null;
  }
};