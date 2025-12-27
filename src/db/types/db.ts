export interface IDatabase {
  query<T>(sql: string, params?: any[]): Promise<T[]>;
  getOne<T>(sql: string, params?: any[]): Promise<T | undefined>;
  run(sql: string, params?: any[]): Promise<{ lastID?: number; changes?: number }>;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
}

export interface Migration {
  name: string;
  up: (db: IDatabase) => Promise<void>;
  down: (db: IDatabase) => Promise<void>;
}
