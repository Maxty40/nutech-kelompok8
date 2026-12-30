const request = require('supertest');
const createApp = require('../../app/app');
const db = require('../../app/config/db');

describe('Products & Reviews API (integration)', () => {
  let app;
  let stdoutSpy;

  beforeEach(() => {
    stdoutSpy = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);
    db.resetMockData();
    app = createApp();
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  test('GET /api/products returns full catalog with embedded reviews', async () => {
    const res = await request(app).get('/api/products');

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(4);
    expect(Array.isArray(res.body.products)).toBe(true);
    expect(Array.isArray(res.body.products[0].reviews)).toBe(true);
  });

  test('GET /api/products?search= filters products by keyword', async () => {
    const res = await request(app).get('/api/products?search=Headset');

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.products[0].name).toBe('Noise-Canceling Headset');
  });

  test('GET /api/products?search= simulates SQLi tautology behavior (VULN-1)', async () => {
    const res = await request(app).get("/api/products?search=' OR '1'='1");

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(4);
  });

  test('GET /api/products/:id returns product details, 400 on invalid id, 404 when missing', async () => {
    const ok = await request(app).get('/api/products/1');
    expect(ok.status).toBe(200);
    expect(ok.body.product.id).toBe(1);

    const bad = await request(app).get('/api/products/abc');
    expect(bad.status).toBe(400);

    const missing = await request(app).get('/api/products/999');
    expect(missing.status).toBe(404);
  });

  test('POST /api/products/:id/reviews stores raw review text (VULN-4 Stored XSS)', async () => {
    const xssPayload = '<script>alert("xss")</script>';
    const res = await request(app)
      .post('/api/products/1/reviews')
      .send({
        author: 'attacker',
        rating: 5,
        comment: xssPayload
      });

    expect(res.status).toBe(201);
    expect(res.body.review.comment).toBe(xssPayload);
    expect(res.body.review.author).toBe('attacker');

    const productRes = await request(app).get('/api/products/1');
    expect(productRes.body.product.reviews.some((r) => r.comment === xssPayload)).toBe(true);
  });

  test('POST /api/products/:id/reviews validates product id, comment, and rating', async () => {
    const invalidId = await request(app)
      .post('/api/products/0/reviews')
      .send({ comment: 'Hello' });
    expect(invalidId.status).toBe(400);

    const notFound = await request(app)
      .post('/api/products/999/reviews')
      .send({ comment: 'Hello' });
    expect(notFound.status).toBe(404);

    const missingComment = await request(app)
      .post('/api/products/1/reviews')
      .send({ author: 'alice', rating: 4 });
    expect(missingComment.status).toBe(400);

    const badRating = await request(app)
      .post('/api/products/1/reviews')
      .send({ comment: 'Nice', rating: 10 });
    expect(badRating.status).toBe(400);
  });
});
