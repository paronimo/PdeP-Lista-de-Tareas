// Corre la app real alimentando stdin como caño (equivale a escribir a mano).
// Verifica la UI de punta a punta sin una terminal interactiva.
const { spawn } = require("child_process");
const path = require("path");

const ESCENARIO = process.argv[2] || "salir";

const ESCENARIOS = {
  salir: ["0"],
  opcionInvalida: ["99", "0"],
  estadisticas: ["6", "0"],
  ordenVencimientoDesc: ["8", "2", "2", "", "0", "0"],
  crearConFechaInvalida: [
    "1",
    "Prueba",
    "desc",
    "3",
    "1",
    "1",
    "31",
    "2",
    "2026",
    "15",
    "6",
    "2026",
    "2",
    "0",
  ],
  crearSinFecha: ["1", "Sin fecha", "desc", "4", "2", "2", "1", "0"],
};

const lineas = ESCENARIOS[ESCENARIO];
if (!lineas) {
  console.log("Escenario desconocido: " + ESCENARIO);
  process.exit(1);
}

const hijo = spawn("node", [path.resolve(__dirname, "dist", "index.js")], {
  stdio: ["pipe", "pipe", "pipe"],
});

let salida = "";
const MAXIMO = 20000;

hijo.stdout.on("data", (d) => {
  if (salida.length < MAXIMO) salida += d.toString();
});
hijo.stderr.on("data", (d) => {
  if (salida.length < MAXIMO) salida += "[stderr] " + d.toString();
});

hijo.stdin.write(lineas.join("\n") + "\n");
hijo.stdin.end();

const temporizador = setTimeout(() => {
  hijo.kill();
  console.log("TIMEOUT: la app no terminó");
}, 20000);

hijo.on("close", (codigo) => {
  clearTimeout(temporizador);

  const limpio = salida
    .replace(/\u001b\[[0-9;]*[A-Za-z]/g, "")
    .replace(/\r/g, "")
    .split("\n")
    .map((linea) => linea.trimEnd())
    .filter((linea) => linea.trim().length > 0);

  console.log(
    `=== ESCENARIO: ${ESCENARIO} | exit=${codigo} | bytes=${salida.length} ===`,
  );
  console.log(limpio.join("\n").slice(0, 3500));
});
