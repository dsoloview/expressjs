import { SqliteConnector } from '../../../db/connectors/SqliteConnector.js';
import { DatabaseConnectorFactory } from '../../../db/connectors/DatabaseConnectorFactory.js';
import { jest } from '@jest/globals';
import { env } from '../../../configs/env.js';

describe('DatabaseConnectorFactory', () => {
  it('should return SqliteConnector instance when driver is sqlite', () => {
    const conn = DatabaseConnectorFactory.getConnector();

    expect(conn).toBeInstanceOf(SqliteConnector);
  });

  it('should return instance of connector based on DB_DRIVER env variable', () => {
    const originalGet = env.get;

    jest.spyOn(env, 'get').mockImplementation((key: any) => {
      if (key === 'DB_DRIVER') return 'mysql';

      return originalGet.call(env, key);
    });

    expect(() => DatabaseConnectorFactory.getConnector()).toThrow(
      'Unsupported database driver: mysql',
    );

    jest.restoreAllMocks();
  });
});
