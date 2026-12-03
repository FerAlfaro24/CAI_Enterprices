import type { DatabaseSync } from 'node:sqlite'

/** Los álbumes pueden existir en Galería sin convertirse en una publicación del feed. */
export function migrateEditorialGallery(db:DatabaseSync){
 if(db.prepare('SELECT 1 FROM migrations WHERE version=26').get())return
 db.exec(`BEGIN IMMEDIATE;
  ALTER TABLE publications ADD COLUMN feed_visible INTEGER NOT NULL DEFAULT 1 CHECK(feed_visible IN(0,1) AND (feed_visible=1 OR (admin_author_id IS NOT NULL AND kind='album')));
  UPDATE publications SET show_in_gallery=1 WHERE admin_author_id IS NOT NULL AND kind IN('story','notice') AND EXISTS(SELECT 1 FROM publication_images x WHERE x.publication_id=publications.id);
  UPDATE publications SET show_in_gallery=0,revision=revision+1 WHERE admin_author_id IS NOT NULL AND kind='album' AND content_fingerprint='cai-community-example-2026-11-29-v1';
  INSERT INTO migrations VALUES(26,strftime('%Y-%m-%dT%H:%M:%fZ','now'));
  COMMIT;`)
}
