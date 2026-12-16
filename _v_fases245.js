// Verificación descartable de las Fases 2, 4 y 5 sobre dist/ compilado.
const path = require("path");
const d = (p) => require(path.resolve(__dirname, "dist", p));

let fallos = 0;
const probar = (nombre, fn) => {
  try {
    const r = fn();
    console.log("OK   " + nombre + " -> " + JSON.stringify(r));
  } catch (e) {
    fallos++;
    console.log("FALLA " + nombre + " -> " + e.message);
  }
};
const esIgual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const exigir = (cond, msg) => {
  if (!cond) throw new Error(msg || "condición falsa");
};

/* ---------- FASE 2: composición, mapper, predicados ---------- */
const composicion = d("domain/composicion");

probar("pipe encadena izquierda a derecha; compose al revés", () => {
  const f = composicion.pipe(composicion.limpiarTexto, composicion.aMinusculas);
  const g = composicion.compose(
    composicion.limpiarTexto,
    composicion.aMinusculas,
  );
  exigir(f("  HOLA  ") === "hola" && g("  HOLA  ") === "hola");
  return [f("  HOLA  "), g("  HOLA  ")];
});

probar("normalizarParaComparar: 'En  Curso' === 'encurso'", () => {
  const n = composicion.normalizarParaComparar;
  exigir(n("En  Curso") === n("encurso"));
  return [n("En  Curso"), n("encurso")];
});

probar("recortarA corta y agrega …", () => {
  return composicion.recortarA(5)("abcdefgh");
});

const mapper = d("domain/TareaMapper");
const { Tarea } = d("models/Tarea");

probar(
  "tareaAFila <-> filaATarea ida y vuelta (activa, con vencimiento)",
  () => {
    const t = new Tarea({
      id: "uuid-1",
      titulo: "Comprar pan",
      descripcion: "Ir",
      dificultad: 3,
      estado: "En curso",
      fechaCreacion: new Date("2026-01-02T03:04:05.000Z"),
      fechaprevista: new Date("2026-02-03T00:00:00.000Z"),
    });
    const fila = mapper.tareaAFila(t);
    const vuelta = mapper.filaATarea(fila, new Date("2026-06-01T00:00:00Z"));
    exigir(
      vuelta.id === t.id &&
        vuelta.titulo === t.titulo &&
        vuelta.estado === t.estado,
    );
    exigir(vuelta.fechaCreacion.getTime() === t.fechaCreacion.getTime());
    exigir(vuelta.fechaprevista.getTime() === t.fechaprevista.getTime());
    exigir(!vuelta.estaEliminada());
    return {
      fila,
      vuelta: {
        id: vuelta.id,
        estado: vuelta.estado,
        eliminada: vuelta.estaEliminada(),
      },
    };
  },
);

probar(
  "filaATarea: due_date vacío -> fechaprevista null; deleted_at con fecha -> eliminada",
  () => {
    const fila = {
      id: "uuid-2",
      titulo: "x",
      descripcion: "",
      dificultad: 1,
      estado: "Pendiente",
      created_at: "2026-01-01T00:00:00.000Z",
      due_date: "",
      deleted_at: "2026-03-01T00:00:00.000Z",
    };
    const t = mapper.filaATarea(fila, new Date("2026-06-01T00:00:00Z"));
    exigir(t.fechaprevista === null);
    exigir(t.estaEliminada());
    exigir(
      t.fechaEliminacion.getTime() ===
        new Date("2026-03-01T00:00:00.000Z").getTime(),
    );
    return { fechaprevista: t.fechaprevista, eliminada: t.estaEliminada() };
  },
);

probar("filaATarea: estado inválido cae a Pendiente", () => {
  const t = mapper.filaATarea(
    {
      id: "u3",
      titulo: "x",
      descripcion: "",
      dificultad: 1,
      estado: "basura",
      created_at: "bad",
      due_date: "",
      deleted_at: "",
    },
    new Date("2026-06-01T00:00:00Z"),
  );
  exigir(t.estado === "Pendiente");
  exigir(
    t.fechaCreacion.getTime() === new Date("2026-06-01T00:00:00Z").getTime(),
  );
  return { estado: t.estado };
});

const pred = d("domain/predicados");
probar("estaActiva / esDePrioridadAlta / esVencida excluyen eliminadas", () => {
  const hoy = new Date("2026-06-01T00:00:00Z");
  const ayer = new Date("2026-05-31T00:00:00Z");
  const base = {
    id: "a",
    titulo: "a",
    descripcion: "",
    dificultad: 5,
    estado: "Pendiente",
    fechaprevista: ayer,
  };
  const activa = new Tarea(base);
  const eliminada = new Tarea({ ...base, eliminada: ayer });
  exigir(pred.estaActiva(activa) && !pred.estaActiva(eliminada));
  exigir(pred.esDePrioridadAlta(activa) && !pred.esDePrioridadAlta(eliminada));
  exigir(pred.esVencida(hoy)(activa) && !pred.esVencida(hoy)(eliminada));
  return {
    activa: [pred.esDePrioridadAlta(activa), pred.esVencida(hoy)(activa)],
    eliminada: [
      pred.esDePrioridadAlta(eliminada),
      pred.esVencida(hoy)(eliminada),
    ],
  };
});

probar("esFechaReal (ya no usa unknown)", () => {
  exigir(pred.esFechaReal("2026-01-01T00:00:00.000Z") === true);
  exigir(pred.esFechaReal("") === false);
  exigir(pred.esFechaReal("asdf") === false);
  return [pred.esFechaReal("2026-01-01T00:00:00.000Z"), pred.esFechaReal("")];
});

/* ---------- FASE 4: soft delete y tareas activas ---------- */
const { TareaService } = d("services/TareaService");
const nueva = (id, props) =>
  new Tarea({ id, titulo: id, descripcion: "", dificultad: 1, ...props });

probar(
  "soft delete: delete marca fechaEliminacion y sale de activas, sigue en getAll",
  () => {
    const svc = new TareaService({
      load: async () => [],
      save: async () => {},
    });
    svc.getAll().push(nueva("a"), nueva("b"), nueva("c"));
    const r = svc.deleteTask("b");
    exigir(
      svc
        .getActivas()
        .map((t) => t.id)
        .join(",") === "a,c",
      "activas=" + svc.getActivas().map((t) => t.id),
    );
    exigir(svc.getAll().length === 3, "getAll debe conservar las 3");
    exigir(
      svc
        .getEliminadas()
        .map((t) => t.id)
        .join(",") === "b",
    );
    exigir(svc.getEliminadas()[0].fechaEliminacion instanceof Date);
    return {
      activas: svc.getActivas().map((t) => t.id),
      eliminadas: svc.getEliminadas().map((t) => t.id),
      todas: svc.getAll().length,
    };
  },
);

probar("deleteTask de una ya eliminada o inexistente devuelve false", () => {
  const svc = new TareaService({ load: async () => [], save: async () => {} });
  svc.getAll().push(nueva("a"));
  svc.deleteTask("a");
  return [svc.deleteTask("a"), svc.deleteTask("zzz")];
});

probar("updateTask de una eliminada devuelve false", () => {
  const svc = new TareaService({ load: async () => [], save: async () => {} });
  svc.getAll().push(nueva("a"));
  svc.deleteTask("a");
  return svc.updateTask(nueva("a", { titulo: "nuevo" }));
});

probar(
  "findById, filtros, orden, estadísticas e inferencias ignoran eliminadas",
  () => {
    const svc = new TareaService({
      load: async () => [],
      save: async () => {},
    });
    const ayer = new Date("2026-05-31T00:00:00Z");
    svc
      .getAll()
      .push(
        nueva("a", { estado: "Pendiente", dificultad: 5, fechaprevista: ayer }),
        nueva("b", { estado: "Pendiente", dificultad: 5, fechaprevista: ayer }),
        nueva("c", { estado: "Terminada", dificultad: 1 }),
      );
    svc.deleteTask("b");
    const hoy = new Date("2026-06-01T00:00:00Z");
    exigir(svc.findById("b") === undefined);
    exigir(
      svc
        .filterByStatus("Pendiente")
        .map((t) => t.id)
        .join(",") === "a",
    );
    exigir(
      svc
        .filterByDifficulty(5)
        .map((t) => t.id)
        .join(",") === "a",
    );
    exigir(
      svc
        .ordenarTareas("titulo", "asc")
        .map((t) => t.id)
        .join(",") === "a,c",
    );
    exigir(
      svc
        .tareasDePrioridadAlta()
        .map((t) => t.id)
        .join(",") === "a",
    );
    exigir(
      svc
        .tareasVencidas(hoy)
        .map((t) => t.id)
        .join(",") === "a",
    );
    exigir(
      svc.tareasRelacionadas("a").length === 0,
      "b está eliminada, no debe aparecer",
    );
    exigir(
      svc.totalTareas() === 2 &&
        svc.totalPendientes() === 1 &&
        svc.totalTerminadas() === 1,
    );
    exigir(Math.abs(svc.porcentajosporEstado().Pendiente - 50) < 0.001);
    exigir(
      Object.keys(svc.porcentajeporDificultad()).join(",") === "1,2,3,4,5",
    );
    exigir(Math.abs(svc.porcentajeporDificultad()[5] - 50) < 0.001);
    return {
      total: svc.totalTareas(),
      estado: svc.porcentajosporEstado(),
      dif5: svc.porcentajeporDificultad()[5],
    };
  },
);

probar("porcentajes con lista vacía dan 0 (no cantidades)", () => {
  const svc = new TareaService({ load: async () => [], save: async () => {} });
  const e = svc.porcentajosporEstado();
  const dif = svc.porcentajeporDificultad();
  exigir(e.Pendiente === 0 && e["En curso"] === 0 && e.Terminada === 0);
  exigir(Object.values(dif).every((v) => v === 0));
  return { estado: e, dificultad: dif };
});

probar("canAddTask cuenta solo activas (máximo 2)", () => {
  const svc = new TareaService(
    { load: async () => [], save: async () => {} },
    2,
  );
  svc.getAll().push(nueva("a"), nueva("b"));
  const antes = svc.canAddTask();
  svc.deleteTask("a");
  const despues = svc.canAddTask();
  exigir(antes === false && despues === true);
  return [antes, despues];
});

probar("crearTareaVacia / setTitulo (puras) y tituloParaListar", () => {
  const pure = d("tarea.pure");
  const t = pure.crearTareaVacia("1");
  const t2 = pure.setTitulo(t, "  nuevo  ");
  exigir(t.titulo === "" && t2.titulo === "  nuevo  " && t !== t2);
  exigir(pure.tituloParaListar("  " + "x".repeat(50) + "  ").endsWith("…"));
  exigir(
    pure.mapearEstado(1) === "Pendiente" &&
      pure.mapearEstado(2) === "En curso" &&
      pure.mapearEstado(3) === "Terminada",
  );
  exigir(pure.obtenerTextoDificultad(5) === "Difícilísimo");
  return {
    original: t.titulo,
    copia: t2.titulo,
    listado: pure.tituloParaListar("  " + "x".repeat(50) + "  ").length,
  };
});

/* ---------- FASE 4: persistencia SQLite real (ida y vuelta) ---------- */
console.log("\nFALLOS: " + fallos);
process.exit(fallos === 0 ? 0 : 1);
