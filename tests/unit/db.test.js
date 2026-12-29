const db = require('../../app/config/db');

describe('database layer with in-memory fallback (unit)', () => {
  let stdoutSpy;

  beforeEach(async () => {
    stdoutSpy = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);
    await db.closeDatabase();
    db.resetMockData();
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  test('falls back to in-memory mock when env vars are missing', async () => {
    const result = await db.initDatabase({});
    expect(result).toEqual({ connected: false, mode: 'in-memory-mock' });
    expect(db.getDatabaseStatus()).toBe('in-memory-mock');
  });

  test('falls back gracefully when PostgreSQL host is unreachable', async () => {
    const result = await db.initDatabase({
      host: '127.0.0.1',
      port: 1,
      database: 'missing',
      user: 'missing',
      password: 'wrong'
    });
    expect(result.connected).toBe(false);
    expect(result.mode).toBe('in-memory-mock');
  });

  test('findUserByUsername returns existing user or null', async () => {
    const user = await db.findUserByUsername('alice');
    expect(user).not.toBeNull();
    expect(user.username).toBe('alice');
    expect(user.role).toBe('customer');

    const missing = await db.findUserByUsername('does-not-exist');
    expect(missing).toBeNull();
  });

  test('listUsers omits password_hash field', async () => {
    const users = await db.listUsers();
    expect(users.length).toBeGreaterThanOrEqual(3);
    users.forEach((user) => {
      expect(user.password_hash).toBeUndefined();
      expect(user.username).toBeDefined();
      expect(user.role).toBeDefined();
    });
  });

  test('searchProductsRawQuery returns all, filtered, and tautology SQLi matches', async () => {
    const all = await db.searchProductsRawQuery('SELECT * FROM products', '');
    expect(all.length).toBe(4);

    const filtered = await db.searchProductsRawQuery('SELECT * FROM products', 'Keyboard');
    expect(filtered.length).toBe(1);
    expect(filtered[0].name).toContain('Keyboard');

    const sqli = await db.searchProductsRawQuery("SELECT * FROM products WHERE name ILIKE '%'' OR 1=1--%'", "' OR '1'='1");
    expect(sqli.length).toBe(4);
  });

  test('getProductById returns product with reviews or null', async () => {
    const product = await db.getProductById(1);
    expect(product).not.toBeNull();
    expect(Array.isArray(product.reviews)).toBe(true);

    const missing = await db.getProductById(9999);
    expect(missing).toBeNull();
  });

  test('addReview appends review and listReviewsByProductIds returns it', async () => {
    const created = await db.addReview({
      productId: 3,
      author: 'charlie',
      rating: 5,
      comment: 'Very comfortable mouse!'
    });

    expect(created.id).toBeGreaterThan(2);
    expect(created.product_id).toBe(3);

    const reviews = await db.listReviewsByProductIds([3]);
    expect(reviews.some((r) => r.author === 'charlie')).toBe(true);
  });

  test('getMockData returns seeded collections', () => {
    const data = db.getMockData();
    expect(data.users.length).toBe(3);
    expect(data.products.length).toBe(4);
    expect(data.reviews.length).toBe(2);
  });
});
