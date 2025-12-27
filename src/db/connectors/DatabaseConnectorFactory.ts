import type { IDatabase } from '../types/db.js';
import { env } from '../../configs/env.js';
import { SqliteConnector } from './SqliteConnector.js';

export class DatabaseConnectorFactory {
  static getConnector(): IDatabase {
    const driver = env.get('DB_DRIVER');

    switch (driver) {
      case 'sqlite':
        return new SqliteConnector();
      default:
        throw new Error(`Unsupported database driver: ${driver}`);
    }
  }
}
