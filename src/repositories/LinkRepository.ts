import type { Link } from '../models/models.js';
import { Repository } from './Repository.js';

export class LinkRepository extends Repository<Link> {
  protected tableName = 'links';

  public getLinkBySlug(slug: string): Promise<Link | undefined> {
    return this.db.getOne('SELECT * FROM links WHERE slug = ?', [slug]);
  }

  public getLinkByUrl(url: string): Promise<Link | undefined> {
    return this.db.getOne('SELECT * FROM links WHERE url = ?', [url]);
  }

  public createLink(link: Omit<Link, 'id' | 'createdAt' | 'updatedAt'>) {
    return this.db.run('INSERT INTO links (url, slug) VALUES (?,?)', [link.url, link.slug]);
  }

  public updateLastAccessed(slug: string) {
    return this.db.run('UPDATE links SET lastAccessed = CURRENT_TIMESTAMP WHERE slug = ?', [slug]);
  }
}
