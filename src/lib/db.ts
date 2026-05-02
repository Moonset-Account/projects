import initSqlJs, { type Database as SqlJsDatabase } from 'sql.js';
import { dirname, join } from 'path';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';

const dataDir = join(process.cwd(), 'data');
const dbPath = join(dataDir, 'workout.db');

if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}

let db: SqlJsDatabase | null = null;
let SQL: Awaited<ReturnType<typeof initSqlJs>> | null = null;

export async function getDb(): Promise<SqlJsDatabase> {
  if (!SQL) {
    SQL = await initSqlJs();
  }
  
  if (!db) {
    if (existsSync(dbPath)) {
      const buffer = readFileSync(dbPath);
      db = new SQL.Database(buffer);
    } else {
      db = new SQL.Database();
    }
    initializeDatabase(db);
    saveDatabase(db);
  }
  
  return db;
}

export function saveDatabase(db: SqlJsDatabase): void {
  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    writeFileSync(dbPath, buffer);
  } catch (err) {
    console.warn('Failed to save database:', err);
  }
}

function initializeDatabase(db: SqlJsDatabase) {
  const tables = db.exec(`SELECT name FROM sqlite_master WHERE type='table'`);
  
  if (tables.length === 0 || tables[0].values.length === 0) {
    db.run(`
      CREATE TABLE IF NOT EXISTS exercises (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        muscle_group TEXT,
        equipment TEXT,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS plan_templates (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        cycle_weeks INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS training_days (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        template_id INTEGER,
        day_name TEXT NOT NULL,
        day_order INTEGER NOT NULL,
        FOREIGN KEY (template_id) REFERENCES plan_templates(id) ON DELETE CASCADE
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS day_exercises (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        training_day_id INTEGER,
        exercise_id INTEGER,
        sets INTEGER DEFAULT 3,
        reps TEXT DEFAULT '8-12',
        weight REAL,
        rest_seconds INTEGER DEFAULT 90,
        exercise_order INTEGER NOT NULL,
        notes TEXT,
        FOREIGN KEY (training_day_id) REFERENCES training_days(id) ON DELETE CASCADE,
        FOREIGN KEY (exercise_id) REFERENCES exercises(id)
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS workout_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        training_day_id INTEGER,
        workout_date DATE NOT NULL,
        notes TEXT,
        duration_minutes INTEGER,
        is_completed INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (training_day_id) REFERENCES training_days(id)
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS log_exercises (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        log_id INTEGER NOT NULL,
        exercise_id INTEGER,
        day_exercise_id INTEGER,
        exercise_order INTEGER NOT NULL,
        notes TEXT,
        FOREIGN KEY (log_id) REFERENCES workout_logs(id) ON DELETE CASCADE,
        FOREIGN KEY (exercise_id) REFERENCES exercises(id),
        FOREIGN KEY (day_exercise_id) REFERENCES day_exercises(id)
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS log_sets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        log_exercise_id INTEGER NOT NULL,
        set_number INTEGER NOT NULL,
        weight_actual REAL,
        reps_actual INTEGER,
        is_completed INTEGER DEFAULT 0,
        is_pr INTEGER DEFAULT 0,
        FOREIGN KEY (log_exercise_id) REFERENCES log_exercises(id) ON DELETE CASCADE
      )
    `);

    db.run(`CREATE INDEX IF NOT EXISTS idx_exercises_name ON exercises(name)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_workout_logs_date ON workout_logs(workout_date)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_log_exercises_log_id ON log_exercises(log_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_log_sets_log_exercise_id ON log_sets(log_exercise_id)`);
  }
}

export { type SqlJsDatabase as Database };
