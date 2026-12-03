import type { DatabaseSync } from 'node:sqlite'

/** Adición vacía; no transforma expedientes, identidades ni imágenes anteriores. */
export function migrateProfileMedia(db: DatabaseSync) {
  if (db.prepare('SELECT version FROM migrations WHERE version=25').get()) return
  db.exec(`BEGIN IMMEDIATE;
    CREATE TABLE profile_images (
      id TEXT PRIMARY KEY, request_id INTEGER NOT NULL REFERENCES requests(id),
      kind TEXT NOT NULL CHECK(kind IN ('avatar','cover')), bytes BLOB NOT NULL,
      width INTEGER NOT NULL, height INTEGER NOT NULL, UNIQUE(request_id,kind)
    );
    INSERT INTO migrations VALUES (25,strftime('%Y-%m-%dT%H:%M:%fZ','now'));
    COMMIT;`)
}
