import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.literal(['development', 'production', 'local', 'test']),
  APP_URL: z.url(),
  PORT: z.number().optional(),
  DB_DRIVER: z.literal(['sqlite', 'mysql']),
  DB_PATH: z
    .string()
    .optional()
    .transform((val) => {
      if (!val) return undefined;
      return path.isAbsolute(val) ? val : path.resolve(process.cwd(), val);
    }),
});

export type EnvConfig = z.infer<typeof envSchema>;

class EnvBootstrap {
  private readonly config: EnvConfig;

  constructor() {
    const result = envSchema.safeParse(process.env);

    if (!result.success) {
      console.error('Error parsing .env file:');
      console.error(z.formatError(result.error));
      process.exit(1);
    }

    this.config = result.data;
  }

  get<K extends keyof EnvConfig>(key: K): NonNullable<EnvConfig[K]> {
    const config = this.config[key];
    if (!config) {
      throw new Error(`Missing env variable: ${key}`);
    }
    return config;
  }

  getOptional<K extends keyof EnvConfig>(key: K, defaultValue: EnvConfig[K]): EnvConfig[K] {
    return this.config[key] ?? defaultValue;
  }

  get all() {
    return this.config;
  }
}

export const env = new EnvBootstrap();
