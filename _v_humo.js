// Prueba de humo: arranca la app real (dist/index.js) con un stub de prompt,
// usa la base real (respalda/restaura) y verifica que el menú, estadísticas y
// salida funcionan de punta a punta.
const path = require("path");
const fs = require("fs");
const Module = require("module");

const dbArchivo = path.resolve(__dirname, "src", "db", "tareas.db");
const respaldo = dbArchivo + ".respaldo-humo";
const habia = fs.existsSync(dbArchivo);
if (habia) fs.copyFileSync(dbArchivo, respaldo);

let respuestas = ["6", "0"]; // 6 = estadísticas, 0 = salir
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
  if (!salida.includes("=== ESTADÍSTICAS ==="))
    fallos.push("no mostrar estadísticas");
  if (!salida.includes("Difícilísimo (5)"))
    fallos.push("faltan niveles de dificultad");
  if (!salida.includes("¡Hasta luego!")) fallos.push("no saludó al salir");
  if (!salida.includes("Base de datos cerrada correctamente"))
    fallos.push("no cerró la base");

  if (habia) {
    fs.copyFileSync(respaldo, dbArchivo);
    fs.unlinkSync(respaldo);
  }
  process.exit(fallos.length === 0 ? 0 : 1);
}, 1500);
