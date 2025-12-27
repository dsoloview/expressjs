import type { LinkRepository } from '../repositories/LinkRepository.js';
import { env } from '../configs/env.js';

export class LinkService {
  constructor(private readonly linkRepository: LinkRepository) {}

  makeShortLink = async (url: string): Promise<string> => {
    const existedLink = await this.linkRepository.getLinkByUrl(url);
    if (existedLink) {
      return this.makeUrl(existedLink.slug);
    }
    const slug = this.generateRandomSlug();
    const link = await this.linkRepository.getLinkBySlug(slug);

    if (link) {
      return this.makeShortLink(url);
    }

    await this.linkRepository.createLink({ url, slug });
    return this.makeUrl(slug);
  };

  private makeUrl(slug: string) {
    return `${env.get('APP_URL')}/${slug}`;
  }

  getUrlBySlug = async (slug: string): Promise<string | undefined> => {
    const link = await this.linkRepository.getLinkBySlug(slug);
    if (!link) {
      return undefined;
    }
    await this.linkRepository.updateLastAccessed(slug);
    return link.url;
  };

  private generateRandomSlug(length: number = 6) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  }
}
