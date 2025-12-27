import { dbConnector, migrationRunner } from '../di/container.js';

beforeAll(async () => {
  await dbConnector.connect();
  await migrationRunner.run();
});

beforeEach(async () => {
  await dbConnector.run('PRAGMA foreign_keys = OFF');

  const tables = await dbConnector.query<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'",
  );

  for (const table of tables) {
    if (table.name !== '_migrations') {
      await dbConnector.run(`DELETE FROM ${table.name}`);
    }
  }

  await dbConnector.run('PRAGMA foreign_keys = ON');
});

afterAll(async () => {
  try {
    await dbConnector.disconnect();
    console.log('Global Teardown: DB disconnected');
  } catch (e) {
    console.error('Error during global teardown:', e);
  }
});
