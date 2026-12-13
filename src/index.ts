import promptSync from "prompt-sync";
import { SqliteTareaRepository } from "./repositories/TareaRepository";
import { TareaService } from "./services/TareaService";
import { cerrarDB } from "./db/db";
import { crearTarea } from "./crear";
import { buscarfiltro } from "./filtros";
import { buscarTarea } from "./buscar";
import { editarTarea } from "./editar";
import { eliminar } from "./eliminarS";
import { mostrarEstadisticas } from "./estadisticas";
import { consultas } from "./consultas";
const prompt = promptSync({ sigint: true });

/*
 * Punto de entrada de la aplicación.
 *
 * El almacenamiento es SQLite: SqliteTareaRepository lee y escribe la tabla
 * "tareas" del archivo src/db/tareas.db (ver src/db/db.ts y
 * src/storage/persistencia.ts).
 *
 * Antes acá se instanciaba JsonTareaRepository, que guardaba todo en
 * src/tarea.json. Esa clase ya no existe; su código quedó documentado como
 * comentario en src/repositories/TareaRepository.ts. Como ambos implementaban
 * la misma interfaz TareaRepository, el resto del programa no cambió.
 */
async function main(): Promise<void> {
  const repository = new SqliteTareaRepository();
  const service = new TareaService(repository);
  // Carga las tareas guardadas en SQLite antes de mostrar el menú.
  await service.load();
  let opc: number;

  do {
    console.log("\n--- MENÚ PRINCIPAL ---");
    console.log("0. Salir\n1. Crear tarea\n2. Filtrar tareas\n3. Buscar tarea\n4. Editar tarea\n5. Eliminar la tarea\n6. Estadisticas\n7. Consultas/inferencias");
    opc = Number(prompt("Seleccione una opción: "));

    switch (opc) {
      case 0:
        console.log("¡Hasta luego!");
        break;
      case 1:
        await crearTarea(service);
        break;
      case 2:
        buscarfiltro(service);
        break;
      case 3:
        buscarTarea(service);
        break;
      case 4:
        await editarTarea(service);
        break;
      case 5:
        await eliminar(service);
        break;
      case 6:
        mostrarEstadisticas(service);
        break;
      case 7:
        consultas(service);
        break;
      default:
        console.log("Opción inválida.");
    }
  } while (opc !== 0);

  // Cierra el archivo de base de datos al salir.
  await cerrarDB();
}

main();