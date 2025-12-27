import type { Request, Response } from 'express';
import type { LinkService } from '../../services/LinkService.js';
import { validateRequest } from '../schemas/helpers.js';
import { createLinkSchema, getLinkSchema } from '../schemas/link.js';
import { sendError, sendSuccess } from '../utils/responseHandlers.js';
import { ERROR_CODES } from '../types/errorCodes.js';

export class LinkController {
  constructor(private readonly linkService: LinkService) {}

  create = async (req: Request, res: Response) => {
    const { body } = validateRequest(createLinkSchema, req);
    const link = await this.linkService.makeShortLink(body.url);
    return sendSuccess(res, { link }, 201);
  };

  redirect = async (req: Request, res: Response) => {
    const { params } = validateRequest(getLinkSchema, req);
    const url = await this.linkService.getUrlBySlug(params.slug);
    if (!url) {
      return sendError(res, 'Link not found', ERROR_CODES.NOT_FOUND, 404);
    }
    return sendSuccess(res, { url });
  };
}
