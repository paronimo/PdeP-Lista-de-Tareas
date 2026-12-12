const path = require("path");
const { DB_PATH, all, run, cerrarDB } = require("./dist/db/db");

(async () => {
  console.log("Ruta del archivo:", DB_PATH);
  const tablas = await all(
    "SELECT name, sql FROM sqlite_master WHERE type = 'table'",
  );
  console.log(tablas);
  console.log("filas:", await all("SELECT * FROM tareas"));
  await run("DELETE FROM tareas");
  console.log("filas tras limpiar:", await all("SELECT * FROM tareas"));
  await cerrarDB();
})();
