// Prueba de humo: arranca la app real (dist/index.js) con un stub de prompt y
// usa la base real (respalda/restaura). Verifica que el menú, consultas (solo
// las 2 que quedan), estadísticas y la salida funcionan de punta a punta.
const path = require("path");
const fs = require("fs");
const Module = require("module");

const dbArchivo = path.resolve(__dirname, "src", "db", "tareas.db");
const respaldo = dbArchivo + ".respaldo-humo";
const habia = fs.existsSync(dbArchivo);
if (habia) fs.copyFileSync(dbArchivo, respaldo);

// 7 = consultas -> 1 (prioridad alta) -> ENTER -> 0 volver -> 7 consultas -> 2 (vencidas) -> ENTER -> 0 -> 6 estadísticas -> 0 salir
let respuestas = ["7", "1", "", "0", "7", "2", "", "0", "6", "0"];
let i = 0;
const stub = () => (texto) => {
  const v = i < respuestas.length ? respuestas[i] : "";
  i++;
  return v;
};
const orig = Module._resolveFilename;
Module._resolveFilename = function (req, ...rest) {
  if (req === "prompt-sync") return "prompt-sync-stub";
  return orig.call(this, req, ...rest);
};
require.cache["prompt-sync-stub"] = {
  id: "prompt-sync-stub",
  filename: "prompt-sync-stub",
  loaded: true,
  exports: stub,
};

const lineas = [];
const logOriginal = console.log;
console.log = (...a) => lineas.push(a.join(" "));

require(path.resolve(__dirname, "dist", "index.js"));

setTimeout(async () => {
  console.log = logOriginal;
  const salida = lineas.join("\n");

  const fallos = [];
  if (!salida.includes("MENÚ PRINCIPAL")) fallos.push("no mostró el menú");
  if (!salida.includes("--- CONSULTAS / INFERENCIAS ---"))
    fallos.push("no abrió consultas");
  if (!salida.includes("TAREAS DE PRIORIDAD ALTA"))
    fallos.push("no mostró prioridad alta");
  if (!salida.includes("TAREAS VENCIDAS")) fallos.push("no mostró vencidas");
  if (salida.includes("relacionad"))
    fallos.push("aparece rastro de 'relacionadas' en la UI");
  if (!salida.includes("=== ESTADÍSTICAS ==="))
    fallos.push("no mostró estadísticas");
  if (!salida.includes("¡Hasta luego!")) fallos.push("no saludó al salir");

  console.log(
    fallos.length === 0 ? "HUMO OK" : "HUMO FALLA: " + fallos.join(", "),
  );

  if (habia) {
    fs.copyFileSync(respaldo, dbArchivo);
    fs.unlinkSync(respaldo);
  }
  process.exit(fallos.length === 0 ? 0 : 1);
}, 1500);
