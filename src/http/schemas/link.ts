import * as z from 'zod';
import type { Schema } from './helpers.js';

export const createLinkSchema = {
  bodySchema: z.object({
    url: z.url(),
  }),
} satisfies Schema;

export const getLinkSchema = {
  paramsSchema: z.object({
    slug: z.string(),
  }),
} satisfies Schema;
