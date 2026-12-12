const {
  SqliteTareaRepository,
} = require("./dist/repositories/TareaRepository");
const { TareaService } = require("./dist/services/TareaService");
const { Tarea } = require("./dist/models/Tarea");
const { cerrarDB } = require("./dist/db/db");

(async () => {
  const repo = new SqliteTareaRepository();

  // Limpio la base para la prueba
  const primerServicio = new TareaService(repo);
  await primerServicio.load();
  for (const t of [...primerServicio.getAll()])
    await primerServicio.deleteTask(t.id);

  // 1) Crear tareas
  const servicio = new TareaService(repo);
  await servicio.load();
  await servicio.addTask(
    new Tarea({
      id: "aaa111",
      titulo: "Comprar pan",
      descripcion: "Ir a la panaderia",
      dificultad: 2,
      estado: "Pendiente",
      createdAt: new Date("2024-05-01T10:00:00Z"),
      dueDate: new Date("2024-06-01T00:00:00Z"),
    }),
  );
  await servicio.addTask(
    new Tarea({
      id: "bbb222",
      titulo: "Estudiar",
      descripcion: "TP final",
      dificultad: 4,
      estado: "En curso",
      createdAt: new Date("2024-05-02T10:00:00Z"),
      dueDate: null,
    }),
  );
  console.log(
    "Despues de crear:",
    servicio.getTaskCount(),
    servicio.totaldetareas(),
  );

  // 2) Nueva instancia = recarga desde la base (persistencia real)
  const servicio2 = new TareaService(repo);
  await servicio2.load();
  console.log(
    "Recargado desde SQLite:",
    servicio2
      .getAll()
      .map(
        (t) =>
          `${t.id}:${t.titulo}:${t.estado}:${t.dificultad}:${t.dueDate ? t.dueDate.toISOString() : "null"}`,
      ),
  );
  console.log("Totales:", {
    pend: servicio2.totslpendientes(),
    curso: servicio2.totalencurso(),
    term: servicio2.totalterminadas(),
    dif4: servicio2.cantidadPorDificultad(4),
  });

  // 3) Editar
  const t = servicio2.findById("aaa111");
  t.titulo = "Comprar pan integral";
  t.estado = "Terminada";
  console.log("updateTask:", await servicio2.updateTask(t));

  // 4) Eliminar
  console.log("deleteTask:", await servicio2.deleteTask("bbb222"));

  // 5) Verificar de nuevo recargando
  const servicio3 = new TareaService(repo);
  await servicio3.load();
  console.log(
    "Final:",
    servicio3.getAll().map((x) => `${x.id}:${x.titulo}:${x.estado}`),
  );

  await cerrarDB();
})();
