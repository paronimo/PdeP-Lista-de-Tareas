// Diagnóstico: ¿leerOpcion() recibe "0" o se lo come el eco de prompt-sync?
const path = require("path");
const Module = require("module");
const respuestas = process.argv.slice(2).length ? process.argv.slice(2) : ["0"];
let i = 0;
const stub = () => (texto) => {
  const v = respuestas[i] ?? "";
  i++;
  console.log(
    `[stub] pregunta=${JSON.stringify(texto)} -> ${JSON.stringify(v)}  (respuesta #${i})`,
  );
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

setTimeout(() => {
  console.log("--- llamando main de dist/index.js ---");
  require(path.resolve(__dirname, "dist", "index.js"));
  setTimeout(() => {
    console.log("--- fin (sigue vivo? ) ---");
    process.exit(0);
  }, 1500);
}, 50);
