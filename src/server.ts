import { env } from './configs/env.js';
import app from './app.js';
import { dbConnector, migrationRunner } from './di/container.js';

const PORT = env.getOptional('PORT', 3000);

const startServer = async () => {
  try {
    await dbConnector.connect();
    await migrationRunner.run();

    app.listen(PORT, () => {
      console.log(`✅ Server is running on http://localhost:${PORT}`);
      console.log(`🌍 Environment: ${env.get('NODE_ENV')}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
