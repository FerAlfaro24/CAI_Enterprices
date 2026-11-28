import type { DatabaseSync } from 'node:sqlite'

/** No prepara envíos para solicitudes históricas. */
export function migrateRequestReceipts(db: DatabaseSync) {
  if (db.prepare('SELECT version FROM migrations WHERE version=24').get()) return
  db.exec(`BEGIN IMMEDIATE;
    CREATE TABLE request_receipts (
      request_id INTEGER PRIMARY KEY REFERENCES requests(id),
      email_version TEXT NOT NULL,
      state TEXT NOT NULL CHECK(state IN ('pending','sending','accepted','failed','cancelled')),
      created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, accepted_at INTEGER,
      error_code TEXT
    );
    INSERT INTO migrations VALUES (24,strftime('%Y-%m-%dT%H:%M:%fZ','now'));
    COMMIT;`)
}
