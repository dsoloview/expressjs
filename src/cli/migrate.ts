#!/usr/bin/env ts-node
import { Command } from 'commander';
import { dbConnector, migrationRunner } from '../di/container.js';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const program = new Command();

program
  .name('my-db-cli')
  .description('CLI for migrations')
  .version('1.0.0');

program
  .command('migrate')
  .description('Apply all pending migrations')
  .action(async () => {
    try {
      await dbConnector.connect();
      await migrationRunner.run();
      console.log('✅ Migrations applied successfully.');
      process.exit(0);
    } catch (err) {
      console.error('❌ Error during the migration:', err);
      process.exit(1);
    }
  });

program
  .command('rollback')
  .description('Rollback latest migration(s)')
  .action(async () => {
    try {
      await dbConnector.connect();
      await migrationRunner.rollback();
      process.exit(0);
    } catch (err) {
      console.error('❌ Error during the rollback:', err);
      process.exit(1);
    }
  });

program
  .command('create <name>')
  .description('Create a new migration')
  .action((name) => {
    const timestamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
    const fileName = `${timestamp}_${name}.ts`;
    const filePath = path.join(__dirname, '..', 'db', 'migrations', fileName);

    const template = `import type {Migration} from "../types/db.js";

export const migration: Migration = {
  name: '${fileName.replace('.ts', '')}',
  up: async (db) => {
    // await db.run('...');
  },
  down: async (db) => {
    // await db.run('...');
  }
};
`;

    fs.writeFileSync(filePath, template);
    console.log(`📂 Migration created: ${fileName}`);
  });

program.parse(process.argv);
