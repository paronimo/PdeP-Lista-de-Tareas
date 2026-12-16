// Diagnóstico mínimo: ¿la app sale limpia con "0"? ¿y con una fecha inválida
// seguida de una válida (el bug de Fase 0)?
const { spawnSync } = require("child_process");
const path = require("path");

const correr = (nombre, lineas, timeout) => {
  const r = spawnSync("node", [path.resolve(__dirname, "dist", "index.js")], {
    input: lineas.join("\n") + "\n",
    encoding: "utf-8",
    timeout,
  });
  const limpio = (r.stdout || "").replace(/\u001b\[[0-9;]*[A-Za-z]/g, "");
  const ultimas = limpio.trim().split("\n").slice(-6).join(" | ");
  console.log(
    `[${nombre}] status=${r.status} signal=${r.signal} bytes=${limpio.length}`,
  );
  console.log(`   ...final: ${ultimas}`);
  if (r.stderr && r.stderr.trim())
    console.log(`   stderr: ${r.stderr.trim().slice(0, 300)}`);
};

correr("solo salir", ["0"], 8000);

correr(
  "fecha invalida 31/02 y luego valida",
  [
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
  15000,
);

correr("estadisticas", ["6", "0"], 8000);
correr("ordenar por vencimiento desc", ["8", "2", "2", "", "0", "0"], 12000);
