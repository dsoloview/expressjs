import * as path from 'node:path';
import * as fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { IDatabase, Migration } from './types/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class MigrationRunner {
  constructor(private readonly db: IDatabase) {}

  async run() {
    const migrations = await this.loadMigrations();
    await this.createMigrationsTable();
    const executed = await this.db.query<{ name: string }>('SELECT name FROM _migrations');
    const lastVersion = await this.db.getOne<{ version: number }>(
      'SELECT MAX(version) AS version FROM _migrations',
    );
    const nextVersion = (lastVersion?.version || 0) + 1;
    const executedNames = new Set(executed.map((m) => m.name));

    for (const migration of migrations) {
      if (!executedNames.has(migration.name)) {
        console.log(`Running migration: ${migration.name}...`);
        await migration.up(this.db);
        await this.db.run('INSERT INTO _migrations (name, version) VALUES (?, ?)', [
          migration.name,
          nextVersion,
        ]);
      }
    }
    console.log('All migrations are up to date.');
  }

  async rollback() {
    const lastVersion = await this.db.getOne<{ version: number }>(
      'SELECT MAX(version) AS version FROM _migrations',
    );

    if (!lastVersion) {
      throw new Error('No migrations found');
    }

    const migrationNames = await this.db.query<{ name: string }>(
      'SELECT name FROM _migrations WHERE version = ?',
      [lastVersion.version],
    );
    if (!migrationNames) {
      throw new Error('No migrations found');
    }

    const migrationNamesSet = new Set(migrationNames.map((m) => m.name));
    const migrations = await this.loadMigrations();

    for (const migration of migrations.reverse()) {
      if (migrationNamesSet.has(migration.name)) {
        console.log(`Rolling back migration: ${migration.name}...`);
        await migration.down(this.db);
        await this.db.run('DELETE FROM _migrations WHERE name = ?', [migration.name]);
      }
    }
  }

  private async createMigrationsTable() {
    await this.db.run(`
          CREATE TABLE IF NOT EXISTS _migrations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE,
            executed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            version INTEGER 
          )
        `);
  }

  private async loadMigrations(): Promise<Migration[]> {
    const migrationsDir = path.join(__dirname, 'migrations');
    const files = fs
      .readdirSync(migrationsDir)
      .filter((file) => (file.endsWith('.ts') || file.endsWith('.js')) && !file.endsWith('.d.ts'))
      .sort();

    const loadedMigrations: Migration[] = [];

    for (const file of files) {
      const migrationModule = await import(path.join(migrationsDir, file));
      if (migrationModule.migration) {
        loadedMigrations.push(migrationModule.migration);
      }
    }

    return loadedMigrations;
  }
}
