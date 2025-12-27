import { LinkService } from '../../services/LinkService.js';
import { LinkRepository } from '../../repositories/LinkRepository.js';
import { env } from '../../configs/env.js';
import type { Link } from '../../models/models.js';
import { jest } from '@jest/globals';

describe('LinkService', () => {
  let linkService: LinkService;
  let mockRepository: jest.Mocked<LinkRepository>;

  beforeEach(() => {
    mockRepository = {
      getLinkByUrl: jest.fn(),
      getLinkBySlug: jest.fn(),
      createLink: jest.fn(),
      updateLastAccessed: jest.fn(),
    } as unknown as jest.Mocked<LinkRepository>;

    linkService = new LinkService(mockRepository);
  });

  describe('makeShortLink', () => {
    it('Must return existing link if URL already exists in database', async () => {
      const url = 'https://google.com';
      const slug = 'existed';

      mockRepository.getLinkByUrl.mockResolvedValue({ url, slug } as Link);

      const result = await linkService.makeShortLink(url);

      expect(result).toBe(`${env.get('APP_URL')}/${slug}`);
      expect(mockRepository.createLink).not.toHaveBeenCalled();
    });

    it('Must create new link if URL not found', async () => {
      const url = 'https://new-url.com';

      mockRepository.getLinkByUrl.mockResolvedValue(undefined);
      mockRepository.getLinkBySlug.mockResolvedValue(undefined);
      mockRepository.createLink.mockResolvedValue({});

      const result = await linkService.makeShortLink(url);

      expect(result).toContain(env.get('APP_URL'));
      expect(mockRepository.createLink).toHaveBeenCalledWith(
        expect.objectContaining({ url, slug: expect.any(String) }),
      );
    });

    it('Must recursively generate new slug if first one is taken', async () => {
      const url = 'https://collision.com';

      mockRepository.getLinkByUrl.mockResolvedValue(undefined);
      mockRepository.getLinkBySlug
        .mockResolvedValueOnce({ url: 'other', slug: 'taken' } as Link)
        .mockResolvedValueOnce(undefined);

      await linkService.makeShortLink(url);

      expect(mockRepository.getLinkBySlug).toHaveBeenCalledTimes(2);
      expect(mockRepository.createLink).toHaveBeenCalledTimes(1);
    });
  });

  describe('getUrlBySlug', () => {
    it('Must return URL and update last accessed date if link found', async () => {
      const slug = 'active';
      const url = 'https://active.com';
      mockRepository.getLinkBySlug.mockResolvedValue({ slug, url } as any);

      const result = await linkService.getUrlBySlug(slug);

      expect(result).toBe(url);
      expect(mockRepository.updateLastAccessed).toHaveBeenCalledWith(slug);
    });

    it('Must return undefined if link not found', async () => {
      mockRepository.getLinkBySlug.mockResolvedValue(undefined);

      const result = await linkService.getUrlBySlug('unknown');

      expect(result).toBeUndefined();
      expect(mockRepository.updateLastAccessed).not.toHaveBeenCalled();
    });
  });
});
