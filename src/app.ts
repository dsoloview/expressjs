import express, { type Application } from 'express';
import morgan from 'morgan';
import helmet from 'helmet';
import router from './routes/api.js';
import { validationErrorHandler } from './http/middlewares/validationErrorHandler.js';
import { globalErrorHandler } from './http/middlewares/errorHandler.js';

const app: Application = express();

app.use(helmet());
app.use(express.json());

if (process.env['NODE_ENV'] === 'production') {
  app.use(morgan('combined'));
} else if (process.env['NODE_ENV'] !== 'test') {
  app.use(morgan('dev'));
}

app.use(router);

app.use(validationErrorHandler);
app.use(globalErrorHandler);

export default app;
