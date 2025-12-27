import { LinkService } from '../services/LinkService.js';
import { LinkRepository } from '../repositories/LinkRepository.js';
import { MigrationRunner } from '../db/MigrationRunner.js';
import { LinkController } from '../http/controllers/LinkController.js';
import { DatabaseConnectorFactory } from '../db/connectors/DatabaseConnectorFactory.js';

export const dbConnector = DatabaseConnectorFactory.getConnector();
export const migrationRunner = new MigrationRunner(dbConnector);

const linkRepository = new LinkRepository(dbConnector);
const linkService = new LinkService(linkRepository);
export const linkController = new LinkController(linkService);
