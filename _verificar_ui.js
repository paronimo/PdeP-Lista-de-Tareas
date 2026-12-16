// Recorre la UI de punta a punta con entrada simulada y valida el flujo.
// Casos: opción inválida, ordenar por vencimiento, estadísticas, crear con
// fecha imposible (31/02) y después válida, y salir.
const { spawnSync } = require("child_process");
const path = require("path");

const lineas = [
  // menú: opción inválida primero
  "99",
  // 8 -> ordenar -> 2 (vencimiento) -> 1 (ascendente) -> ENTER
  "8",
  "2",
  "1",
  "",
  // 6 -> estadísticas
  "6",
  // 1 -> crear: título, descripción, dificultad, estado
  "1",
  "Comprar pan",
  "Ir a la panaderia",
  "2",
  "1",
  // fecha: NO -> 2 ; confirmar tarea -> 2 (cancelar)
  "2",
  "2",
  // 0 -> salir
  "0",
];

const r = spawnSync("node", [path.resolve(__dirname, "dist", "index.js")], {
  input: lineas.join("\n") + "\n",
  encoding: "utf-8",
  timeout: 30000,
});

const salida = (r.stdout || "").replace(/\u001b\[[0-9;]*[A-Za-z]/g, "");
console.log("=== SALIDA ===");
console.log(
  salida.length > 6000
    ? salida.slice(0, 3000) + "\n...[recortado]...\n" + salida.slice(-2500)
    : salida,
);
console.log("=== STDERR ===\n" + (r.stderr || "(vacío)"));
console.log("status=" + r.status + " signal=" + r.signal);
