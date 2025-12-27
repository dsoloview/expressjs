import type { IDatabase } from '../db/types/db.js';

export abstract class Repository<T> {
  protected abstract tableName: string;
  constructor(protected readonly db: IDatabase) {}

  protected async getById(id: string): Promise<T | undefined> {
    return this.db.getOne(`SELECT * FROM ${this.tableName} WHERE id = ?`, [id]);
  }

  protected async getAll(limit: number, offset: number): Promise<T[]> {
    return this.db.query(`SELECT * FROM ${this.tableName} LIMIT ${limit} OFFSET ${offset}`);
  }

  protected async count(): Promise<number> {
    const result = await this.db.getOne<{ count: number }>(
      `SELECT COUNT(*) AS count FROM ${this.tableName}`,
    );
    return result?.count ?? 0;
  }

  protected async deleteById(id: string) {
    return this.db.run(`DELETE FROM ${this.tableName} WHERE id = ?`, [id]);
  }
}
