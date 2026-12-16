// Verifica persistencia SQLite real (soft delete + migración del esquema viejo).
// Usa la base real src/db/tareas.db: la respalda al inicio y la restaura al
// final, así no se pierde nada del usuario.
const path = require("path");
const fs = require("fs");

const dbDir = path.resolve(__dirname, "src", "db");
const dbArchivo = path.join(dbDir, "tareas.db");
const respaldo = path.join(dbDir, "tareas.db.respaldo-verificacion");
const habiaBase = fs.existsSync(dbArchivo);

if (habiaBase) fs.copyFileSync(dbArchivo, respaldo);

const d = (p) => require(path.resolve(__dirname, "dist", p));

let fallos = 0;
const probar = async (nombre, fn) => {
  try {
    const r = await fn();
    console.log(
      "OK   " + nombre + (r === undefined ? "" : " -> " + JSON.stringify(r)),
    );
  } catch (e) {
    fallos++;
    console.log("FALLA " + nombre + " -> " + e.message);
  }
};
const exigir = (c, m) => {
  if (!c) throw new Error(m || "condición falsa");
};

const db = d("db/db");
const { filaATarea, tareaAFila } = d("domain/TareaMapper");
const { Tarea } = d("models/Tarea");
const { SqliteTareaRepository } = d("repositories/TareaRepository");
const { TareaService } = d("services/TareaService");

(async () => {
  await probar(
    "migración: esquema viejo (createdAt/dueDate, sin deleted_at) se adapta sin perder datos",
    async () => {
      await db.run("DROP TABLE IF EXISTS tareas");
      await db.run(`CREATE TABLE tareas (
      id TEXT PRIMARY KEY, titulo TEXT NOT NULL, descripcion TEXT NOT NULL,
      dificultad INTEGER NOT NULL, estado TEXT NOT NULL,
      createdAt TEXT NOT NULL, dueDate TEXT)`);
      await db.run(
        `INSERT INTO tareas VALUES ('viejo', 'de antes', '', 3, 'Pendiente', '2026-01-01T00:00:00.000Z', '2026-02-01T00:00:00.000Z')`,
      );

      const svc = new TareaService(new SqliteTareaRepository());
      await svc.load();

      exigir(
        svc.getActivas().length === 1,
        "activas=" + svc.getActivas().length,
      );
      exigir(svc.getActivas()[0].id === "viejo");
      exigir(
        svc.getActivas()[0].fechaCreacion.toISOString() ===
          "2026-01-01T00:00:00.000Z",
      );
      exigir(
        svc.getActivas()[0].fechaprevista.toISOString() ===
          "2026-02-01T00:00:00.000Z",
      );
      exigir(svc.getActivas()[0].estaEliminada() === false);

      const cols = (await db.all("PRAGMA table_info(tareas)"))
        .map((c) => c.name)
        .join(",");
      exigir(
        cols ===
          "id,titulo,descripcion,dificultad,estado,created_at,due_date,deleted_at",
        cols,
      );
      return { titulo: svc.getActivas()[0].titulo, cols };
    },
  );

  await probar(
    "guardar/cargar: soft delete persiste y sobrevive relectura",
    async () => {
      await db.run("DELETE FROM tareas");
      const repo = new SqliteTareaRepository();
      const svc = new TareaService(repo);
      await svc.load();

      const t1 = new Tarea({
        id: "u1",
        titulo: "uno",
        descripcion: "",
        dificultad: 2,
        estado: "Pendiente",
        fechaprevista: null,
      });
      const t2 = new Tarea({
        id: "u2",
        titulo: "dos",
        descripcion: "",
        dificultad: 4,
        estado: "En curso",
        fechaprevista: new Date("2026-12-01T00:00:00.000Z"),
      });
      await svc.addTask(t1);
      await svc.addTask(t2);
      const borrada = await svc.deleteTask("u1");
      exigir(borrada === true, "deleteTask devolvió " + borrada);

      const svc2 = new TareaService(new SqliteTareaRepository());
      await svc2.load();
      exigir(
        svc2.getEliminadas().length === 1,
        "eliminadas=" + svc2.getEliminadas().length,
      );
      exigir(svc2.getEliminadas()[0].id === "u1");
      exigir(
        svc2
          .getActivas()
          .map((t) => t.id)
          .join(",") === "u2",
        "activas=" + svc2.getActivas().map((t) => t.id),
      );
      const u2 = svc2.findById("u2");
      exigir(u2.fechaprevista.toISOString() === "2026-12-01T00:00:00.000Z");
      exigir(u2.fechaprevista instanceof Date);
      exigir(svc2.getAll().length === 2, "deben quedar las 2 en la base");
      return {
        activas: svc2.getActivas().map((t) => t.id),
        eliminadas: svc2.getEliminadas().map((t) => t.id),
      };
    },
  );

  await probar("mapper puro: tareaAFila/filaATarea no tocan la base", () => {
    const t = new Tarea({
      id: "m1",
      titulo: "m",
      descripcion: "",
      dificultad: 1,
    });
    const fila = tareaAFila(t);
    const vuelta = filaATarea(fila, new Date("2026-06-01T00:00:00Z"));
    exigir(
      vuelta.id === t.id &&
        vuelta.fechaEliminacion === null &&
        vuelta.fechaprevista === null,
    );
    exigir(fila.due_date === "" && fila.deleted_at === "");
    return fila;
  });

  console.log("\nFALLOS: " + fallos);

  await db.cerrarDB();
  if (habiaBase) {
    fs.copyFileSync(respaldo, dbArchivo);
    fs.unlinkSync(respaldo);
  } else if (fs.existsSync(dbArchivo)) {
    fs.unlinkSync(dbArchivo);
  }
  process.exit(fallos === 0 ? 0 : 1);
})();
