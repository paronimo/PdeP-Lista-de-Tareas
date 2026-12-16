// Verificación descartable de las Fases 0, 1 y 3 sobre dist/ compilado.
const path = require("path");
const d = (p) => require(path.resolve(__dirname, "dist", p));
const { Tarea } = d("models/Tarea");
const pred = d("domain/predicados");
const ord = d("domain/ordenador");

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

probar(
  "esFechaExistente: 29/02/2024 valida, 29/02/2026 falsa, 31/02/2026 falsa",
  () => [
    pred.esFechaExistente(29, 2, 2024),
    pred.esFechaExistente(29, 2, 2026),
    pred.esFechaExistente(31, 2, 2026),
  ],
);

probar("esFechaExistente rechaza NaN y mes 13", () => [
  pred.esFechaExistente(NaN, 1, 2026),
  pred.esFechaExistente(1, 13, 2026),
]);

probar("esTextoNoVacio / esDificultadValida / esEstadoValido", () => [
  pred.esTextoNoVacio("   "),
  pred.esTextoNoVacio(" hola "),
  pred.esDificultadValida(2.5),
  pred.esDificultadValida(5),
  pred.esEstadoValido("En curso"),
  pred.esEstadoValido("terminada"),
]);

const crear = (id, props) =>
  new Tarea({
    id,
    titulo: props.titulo ?? id,
    descripcion: "",
    dificultad: 1,
    ...props,
  });

probar("esDePrioridadAlta: 5 y no terminada SI; 5 terminada NO; 3 NO", () => {
  const hoy = new Date("2026-06-01T00:00:00Z");
  return [
    pred.esDePrioridadAlta(crear("a", { dificultad: 5, estado: "Pendiente" })),
    pred.esDePrioridadAlta(crear("b", { dificultad: 5, estado: "Terminada" })),
    pred.esDePrioridadAlta(crear("c", { dificultad: 3 })),
  ];
});

probar(
  "esVencida: ayer y pendiente SI; ayer y terminada NO; sin fecha NO",
  () => {
    const hoy = new Date("2026-06-01T00:00:00Z");
    const ayer = new Date("2026-05-31T00:00:00Z");
    return [
      pred.esVencida(hoy)(crear("a", { fechaprevista: ayer })),
      pred.esVencida(hoy)(
        crear("b", { fechaprevista: ayer, estado: "Terminada" }),
      ),
      pred.esVencida(hoy)(crear("c", { fechaprevista: null })),
    ];
  },
);

probar("compuestos ambas/alguna/no", () => {
  const hoy = new Date("2026-06-01T00:00:00Z");
  const ayer = new Date("2026-05-31T00:00:00Z");
  const alta = crear("a", { dificultad: 5, fechaprevista: ayer });
  const baja = crear("b", { dificultad: 1, fechaprevista: ayer });
  return [
    pred.ambas(pred.esDePrioridadAlta, pred.esVencida(hoy))(alta),
    pred.ambas(pred.esDePrioridadAlta, pred.esVencida(hoy))(baja),
    pred.alguna(pred.esDePrioridadAlta, pred.esVencida(hoy))(baja),
    pred.no(pred.esTerminada)(alta),
  ];
});

probar("ordenarCon: titulo asc/desc y sin mutar la lista", () => {
  const lista = [
    crear("c", { titulo: "Casa" }),
    crear("a", { titulo: "árbol" }),
    crear("b", { titulo: "barco" }),
  ];
  const asc = ord
    .ordenarCon(lista, ord.criterioPorClave("titulo"), "asc")
    .map((t) => t.titulo);
  const desc = ord
    .ordenarCon(lista, ord.criterioPorClave("titulo"), "desc")
    .map((t) => t.titulo);
  return { asc, desc, original: lista.map((t) => t.titulo) };
});

probar(
  "ordenarCon: vencimiento deja las sin fecha al final en ambos sentidos",
  () => {
    const lista = [
      crear("sin", { fechaprevista: null }),
      crear("tarde", { fechaprevista: new Date("2026-12-01") }),
      crear("pronto", { fechaprevista: new Date("2026-01-01") }),
    ];
    const asc = ord
      .ordenarCon(lista, ord.criterioPorClave("vencimiento"), "asc")
      .map((t) => t.id);
    const desc = ord
      .ordenarCon(lista, ord.criterioPorClave("vencimiento"), "desc")
      .map((t) => t.id);
    return { asc, desc };
  },
);

probar("catalogo CRITERIOS tiene los 4 y respeta el contrato", () => {
  return Object.keys(ord.CRITERIOS).map((clave) => [
    clave,
    ord.CRITERIOS[clave].nombre,
  ]);
});

probar("clave invalida no rompe esClaveCriterio", () => [
  ord.esClaveCriterio("titulo"),
  ord.esClaveCriterio("otro"),
]);

probar(
  "TareaService: filtros, prioridad, vencidas y relacionadas usan predicados",
  () => {
    const { TareaService } = d("services/TareaService");
    const fakeRepo = { load: async () => [], save: async () => {} };
    const s = new TareaService(fakeRepo);
    const hoy = new Date("2026-06-01T00:00:00Z");
    const ayer = new Date("2026-05-31T00:00:00Z");
    s.getAll().push(
      crear("1", { dificultad: 5, estado: "Pendiente", fechaprevista: ayer }),
    );
    s.getAll().push(
      crear("2", { dificultad: 5, estado: "Pendiente", fechaprevista: ayer }),
    );
    s.getAll().push(crear("3", { dificultad: 1, estado: "Terminada" }));
    return {
      pendientes: s.filterByStatus("Pendiente").length,
      dificultad5: s.filterByDifficulty(5).length,
      prioridadAlta: s.tareasDePrioridadAlta().map((t) => t.id),
      vencidas: s.tareasVencidas(hoy).map((t) => t.id),
      relacionadasCon1: s.tareasRelacionadas("1").map((t) => t.id),
      ordenadasPorDificultadDesc: s
        .ordenarTareas("dificultad", "desc")
        .map((t) => t.id),
    };
  },
);

console.log("\nFALLOS: " + fallos);
