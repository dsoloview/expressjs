import type { Migration } from '../types/db.js';

export const migration: Migration = {
  name: '20251226145329_link',
  up: async (db) => {
    await db.run(
      'CREATE TABLE IF NOT EXISTS links (id INTEGER PRIMARY KEY AUTOINCREMENT, url TEXT NOT NULL, slug TEXT NOT NULL UNIQUE, createdAt DATETIME DEFAULT CURRENT_TIMESTAMP, updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP, lastAccessed DATETIME DEFAULT CURRENT_TIMESTAMP)',
    );
  },
  down: async (db) => {
    await db.run('DROP TABLE IF EXISTS links');
  },
};
