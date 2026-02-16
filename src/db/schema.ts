export const DATABASE_NAME = 'fitness.db';

export const SCHEMA_VERSION = 1;

export const createTablesSql = [
  `CREATE TABLE IF NOT EXISTS workouts (
    id TEXT PRIMARY KEY NOT NULL,
    created_at TEXT NOT NULL,
    finished_at TEXT
  );`,
  `CREATE TABLE IF NOT EXISTS exercises (
    id TEXT PRIMARY KEY NOT NULL,
    workout_id TEXT NOT NULL,
    name TEXT NOT NULL,
    position INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (workout_id) REFERENCES workouts (id) ON DELETE CASCADE
  );`,
  `CREATE TABLE IF NOT EXISTS exercise_sets (
    id TEXT PRIMARY KEY NOT NULL,
    exercise_id TEXT NOT NULL,
    reps INTEGER,
    weight REAL,
    one_rm REAL,
    position INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (exercise_id) REFERENCES exercises (id) ON DELETE CASCADE
  );`,
  'CREATE INDEX IF NOT EXISTS idx_exercises_workout_id ON exercises (workout_id);',
  'CREATE INDEX IF NOT EXISTS idx_sets_exercise_id ON exercise_sets (exercise_id);',
];
