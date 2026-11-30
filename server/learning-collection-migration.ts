import type { DatabaseSync } from 'node:sqlite'

/** Aditiva: el contenido histórico sigue en sus tablas originales. */
export function migrateLearningCollection(db: DatabaseSync) {
  if (db.prepare('SELECT version FROM migrations WHERE version=27').get()) return
  db.exec(`BEGIN IMMEDIATE;
    CREATE TABLE learning_details (
      achievement_id INTEGER PRIMARY KEY REFERENCES learning_achievements(id),
      details TEXT NOT NULL DEFAULT '{}', origin_publication_id INTEGER REFERENCES publications(id)
    );
    CREATE TABLE learning_saved (
      student_id INTEGER NOT NULL REFERENCES students(request_id),
      publication_id INTEGER NOT NULL REFERENCES publications(id), created_at TEXT NOT NULL,
      PRIMARY KEY(student_id,publication_id)
    );
    CREATE INDEX learning_saved_source ON learning_saved(publication_id);
    INSERT INTO migrations VALUES (27,strftime('%Y-%m-%dT%H:%M:%fZ','now'));
    COMMIT;`)
}
