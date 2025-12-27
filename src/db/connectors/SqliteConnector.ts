import sqlite3 from 'sqlite3';
import { Database, open } from 'sqlite';
import type { IDatabase } from '../types/db.js';
import { env } from '../../configs/env.js';

export class SqliteConnector implements IDatabase {
  private db?: Database | undefined;

  async connect() {
    if (this.db) {
      return;
    }

    this.db = await open({
      filename: env.get('DB_PATH'),
      driver: sqlite3.Database,
    });

    console.log('SQLite connected');
  }

  async disconnect() {
    if (!this.db) {
      return;
    }

    await this.db.close();
    this.db = undefined;
  }

  async query<T>(sql: string, params?: any[]): Promise<T[]> {
    if (!this.db) {
      throw new Error('Database not connected');
    }

    return this.db.all(sql, params);
  }

  async getOne<T>(sql: string, params?: any[]): Promise<T | undefined> {
    if (!this.db) {
      throw new Error('Database not connected');
    }

    return this.db.get(sql, params);
  }

  async run(sql: string, params?: any[]): Promise<{ lastID?: number; changes?: number }> {
    if (!this.db) {
      throw new Error('Database not connected');
    }

    return this.db.run(sql, params);
  }

  async migrate() {
    if (!this.db) {
      throw new Error('Database not connected');
    }

    return this.db.migrate({
      migrationsPath: './migrations',
    });
  }
}
