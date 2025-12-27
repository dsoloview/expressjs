import { SqliteConnector } from '../../../db/connectors/SqliteConnector.js';
import { jest } from '@jest/globals';

describe('SqliteConnector', () => {
  let connector: SqliteConnector;

  beforeEach(() => {
    connector = new SqliteConnector();
  });

  afterEach(async () => {
    await connector.disconnect();
  });

  it('should throw error if querying without connection', async () => {
    await expect(connector.query('SELECT 1')).rejects.toThrow('Database not connected');
  });

  it('should connect successfully', async () => {
    await expect(connector.connect()).resolves.not.toThrow();
  });

  it('should execute queries and return data', async () => {
    await connector.connect();

    await connector.run('CREATE TABLE IF NOT EXISTS test (id INTEGER PRIMARY KEY, name TEXT)');
    await connector.run('INSERT INTO test (name) VALUES (?)', ['Alice']);

    const results = await connector.query<{ name: string }>('SELECT name FROM test');

    expect(results).toHaveLength(1);
    expect(results[0]!.name).toBe('Alice');
  });

  it('should return undefined for getOne if no record found', async () => {
    await connector.connect();
    await connector.run('CREATE TABLE IF NOT EXISTS users (id INTEGER)');

    const user = await connector.getOne('SELECT * FROM users WHERE id = 1');
    expect(user).toBeUndefined();
  });

  it('should return lastID and changes after run', async () => {
    await connector.connect();
    await connector.run('CREATE TABLE IF NOT EXISTS items (id INTEGER PRIMARY KEY, val TEXT)');

    const result = await connector.run('INSERT INTO items (val) VALUES (?)', ['item1']);

    expect(result.lastID).toBe(1);
    expect(result.changes).toBe(1);
  });

  it('should not reconnect if already connected', async () => {
    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});

    await connector.connect();
    await connector.connect();

    expect(spy).toHaveBeenCalledTimes(1);

    spy.mockRestore();
  });
});
