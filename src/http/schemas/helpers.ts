import type { ZodObject } from 'zod';
import type { Request } from 'express';
import { z } from 'zod';

export interface Schema {
  querySchema?: ZodObject;
  bodySchema?: ZodObject;
  paramsSchema?: ZodObject;
  headerSchema?: ZodObject;
}

export type InferSchema<T extends Schema> = {
  query: T['querySchema'] extends ZodObject ? z.infer<T['querySchema']> : undefined;
  body: T['bodySchema'] extends ZodObject ? z.infer<T['bodySchema']> : undefined;
  params: T['paramsSchema'] extends ZodObject ? z.infer<T['paramsSchema']> : undefined;
  headers: T['headerSchema'] extends ZodObject ? z.infer<T['headerSchema']> : undefined;
};

export const validateRequest = <T extends Schema>(schema: T, req: Request): InferSchema<T> => {
  return {
    query: schema.querySchema?.parse(req.query),
    body: schema.bodySchema?.parse(req.body),
    params: schema.paramsSchema?.parse(req.params),
    headers: schema.headerSchema?.parse(req.headers),
  } as InferSchema<T>;
};
