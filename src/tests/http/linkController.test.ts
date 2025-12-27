import request from 'supertest';
import app from '../../app.js';
import { dbConnector } from '../../di/container.js';
import type { Link } from '../../models/models.js';

describe('Link creation', () => {
  it('should create a link', async () => {
    const res = await request(app).post('/links').send({ url: 'https://google.com' });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('data.link');

    const link = res.body.data.link;
    const slug = link.split('/').pop();

    const row = await dbConnector.getOne<Link>('SELECT * FROM links WHERE slug = ?', [slug]);

    expect(row).toBeDefined();
    expect(row?.url).toBe('https://google.com');
  });

  it('should not create same link twice', async () => {
    const firstRes = await request(app).post('/links').send({ url: 'https://google.com' });

    expect(firstRes.status).toBe(201);

    const secondRes = await request(app).post('/links').send({ url: 'https://google.com' });

    expect(secondRes.status).toBe(201);
    expect(firstRes.body.data.link).toBe(secondRes.body.data.link);
  });

  it('should return 400 if URL is missing', async () => {
    const res = await request(app).post('/links').send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');

    expect(res.body.error.details).toBeDefined();
    expect(res.body.error.details.length).toBe(1);
    expect(res.body.error.details[0].field).toBe('url');
  });

  it('should return 400 if URL is invalid', async () => {
    const res = await request(app).post('/links').send({ url: 'not-a-valid-url' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('should not create a record in DB on validation failure', async () => {
    const countBefore = await dbConnector.getOne<{ count: number }>(
      'SELECT COUNT(*) as count FROM links',
    );

    await request(app).post('/links').send({ url: 'invalid' });

    const countAfter = await dbConnector.getOne<{ count: number }>(
      'SELECT COUNT(*) as count FROM links',
    );
    expect(countAfter?.count).toBe(countBefore?.count);
  });
});

describe('Get link by slug', () => {
  beforeEach(async () => {
    await dbConnector.run('INSERT INTO links (slug, url) VALUES (?, ?)', [
      'qwerty',
      'https://google.com',
    ]);
  });

  it('should return the original URL if slug exists', async () => {
    const res = await request(app).get('/qwerty');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.url).toBe('https://google.com');
  });

  it('should return 404 error if slug does not exist', async () => {
    const res = await request(app).get('/non-existent-slug');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
    expect(res.body.error.message).toBe('Link not found');
  });
});
