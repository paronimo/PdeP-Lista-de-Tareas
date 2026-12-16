-- Esquema de la base SQLite del gestor de tareas (src/db/tareas.db)
-- Se ejecuta automáticamente al iniciar la aplicación.

CREATE TABLE IF NOT EXISTS tareas (
  id          TEXT PRIMARY KEY,   -- UUID completo (v4)
  titulo      TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  dificultad  INTEGER NOT NULL,   -- 1 a 5
  estado      TEXT NOT NULL,      -- 'Pendiente' | 'En curso' | 'Terminada'
  created_at  TEXT NOT NULL,      -- fecha ISO (ej: 2024-05-01T10:00:00.000Z)
  due_date    TEXT NOT NULL DEFAULT '', -- fecha ISO; '' = sin vencimiento
  deleted_at  TEXT NOT NULL DEFAULT ''  -- fecha ISO; '' = activa (soft delete)
);
