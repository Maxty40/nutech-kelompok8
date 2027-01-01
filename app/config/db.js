const { Pool } = require('pg');
const { hashPassword } = require('../utils/crypto');
const logger = require('./logger');

function createInitialMockData() {
  return {
    users: [
      {
        id: 1,
        username: 'admin',
        email: 'admin@shopsec.local',
        // TODO: VULN-3 - SAST/Weak Cryptography: Seed password hashed with MD5.
        password_hash: hashPassword('admin123'),
        role: 'admin',
        created_at: '2026-01-10T08:00:00.000Z'
      },
      {
        id: 2,
        username: 'alice',
        email: 'alice@shopsec.local',
        // TODO: VULN-3 - SAST/Weak Cryptography: Seed password hashed with MD5.
        password_hash: hashPassword('alice123'),
        role: 'customer',
        created_at: '2026-01-12T09:30:00.000Z'
      },
      {
        id: 3,
        username: 'bob',
        email: 'bob@shopsec.local',
        // TODO: VULN-3 - SAST/Weak Cryptography: Seed password hashed with MD5.
        password_hash: hashPassword('bob123'),
        role: 'customer',
        created_at: '2026-01-15T14:15:00.000Z'
      }
    ],
    products: [
      {
        id: 1,
        name: 'Mechanical Keyboard Pro',
        description: 'Tactile hot-swappable keyboard with RGB backlight for developers.',
        price: 1250000,
        stock: 18,
        category: 'Electronics'
      },
      {
        id: 2,
        name: 'Noise-Canceling Headset',
        description: 'Wireless over-ear headset with crystal-clear microphone.',
        price: 1890000,
        stock: 12,
        category: 'Audio'
      },
      {
        id: 3,
        name: 'Ergonomic Wireless Mouse',
        description: 'Vertical mouse designed to reduce wrist strain during long coding sessions.',
        price: 480000,
        stock: 30,
        category: 'Accessories'
      },
      {
        id: 4,
        name: 'USB-C Docking Station',
        description: '10-in-1 hub with dual 4K HDMI, Gigabit Ethernet, and 100W PD.',
        price: 875000,
        stock: 22,
        category: 'Accessories'
      }
    ],
    reviews: [
      {
        id: 1,
        product_id: 1,
        author: 'alice',
        rating: 5,
        comment: 'Typing feel is awesome and build quality feels solid.',
        created_at: '2026-02-01T10:00:00.000Z'
      },
      {
        id: 2,
        product_id: 2,
        author: 'bob',
        rating: 4,
        comment: 'Great noise cancellation for daily standups and deep work.',
        created_at: '2026-02-05T15:20:00.000Z'
      }
    ]
  };
}

let mockData = createInitialMockData();
let pool = null;
let usePostgres = false;

function resetMockData() {
  mockData = createInitialMockData();
}

function getDatabaseStatus() {
  return usePostgres ? 'postgresql' : 'in-memory-mock';
}

function getMockData() {
  return mockData;
}

async function initDatabase(options = {}) {
  const host = options.host || process.env.DB_HOST;
  const database = options.database || process.env.DB_NAME;
  const user = options.user || process.env.DB_USER;
  const password = options.password || process.env.DB_PASSWORD;
  const port = Number(options.port || process.env.DB_PORT || 5432);

  if (!host || !database || !user) {
    usePostgres = false;
    logger.warn('PostgreSQL environment not configured, using in-memory mock data', {
      databaseMode: 'in-memory-mock'
    });
    return { connected: false, mode: 'in-memory-mock' };
  }

  try {
    pool = new Pool({
      host,
      port,
      database,
      user,
      password,
      connectionTimeoutMillis: 2000
    });
    await pool.query('SELECT 1');
    usePostgres = true;
    logger.info('Connected to PostgreSQL database', {
      databaseMode: 'postgresql',
      host,
      database
    });
    return { connected: true, mode: 'postgresql' };
  } catch (err) {
    usePostgres = false;
    if (pool) {
      await pool.end().catch(() => {});
      pool = null;
    }
    logger.warn('PostgreSQL unavailable, falling back to in-memory mock data', {
      databaseMode: 'in-memory-mock',
      error: err.message
    });
    return { connected: false, mode: 'in-memory-mock' };
  }
}

async function closeDatabase() {
  if (pool) {
    await pool.end().catch(() => {});
    pool = null;
  }
  usePostgres = false;
}

async function findUserByUsername(username) {
  if (usePostgres && pool) {
    const result = await pool.query(
      'SELECT id, username, email, password_hash, role, created_at FROM users WHERE username = $1',
      [username]
    );
    return result.rows[0] || null;
  }
  return mockData.users.find((u) => u.username === username) || null;
}

async function listUsers() {
  if (usePostgres && pool) {
    const result = await pool.query(
      'SELECT id, username, email, role, created_at FROM users ORDER BY id ASC'
    );
    return result.rows;
  }
  return mockData.users.map(({ password_hash, ...safeUser }) => safeUser);
}

async function searchProductsRawQuery(rawSql, searchTerm) {
  if (usePostgres && pool) {
    // TODO: VULN-1 - SAST/SQL Injection: Executes concatenated raw SQL string directly.
    const result = await pool.query(rawSql);
    return result.rows;
  }

  if (!searchTerm) {
    return mockData.products.map((p) => ({
      ...p,
      reviews: mockData.reviews.filter((r) => r.product_id === p.id)
    }));
  }

  // Simulate tautology SQL injection pattern in mock mode for DAST/demo parity.
  const tautologyPattern = /'\s*or\s+['"]?\d+['"]?\s*=\s*['"]?\d+/i;
  const term = tautologyPattern.test(searchTerm) ? '' : searchTerm.toLowerCase();

  return mockData.products
    .filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term)
    )
    .map((p) => ({
      ...p,
      reviews: mockData.reviews.filter((r) => r.product_id === p.id)
    }));
}

async function getProductById(productId) {
  if (usePostgres && pool) {
    const prodResult = await pool.query(
      'SELECT id, name, description, price, stock, category FROM products WHERE id = $1',
      [productId]
    );
    if (!prodResult.rows[0]) {
      return null;
    }
    const reviewsResult = await pool.query(
      'SELECT id, product_id, author, rating, comment, created_at FROM reviews WHERE product_id = $1 ORDER BY id DESC',
      [productId]
    );
    return {
      ...prodResult.rows[0],
      reviews: reviewsResult.rows
    };
  }

  const product = mockData.products.find((p) => p.id === productId);
  if (!product) {
    return null;
  }
  const reviews = mockData.reviews.filter((r) => r.product_id === productId);
  return { ...product, reviews };
}

async function listReviewsByProductIds(productIds) {
  if (usePostgres && pool) {
    if (!productIds.length) return [];
    const result = await pool.query(
      'SELECT id, product_id, author, rating, comment, created_at FROM reviews WHERE product_id = ANY($1::int[]) ORDER BY id DESC',
      [productIds]
    );
    return result.rows;
  }
  return mockData.reviews.filter((r) => productIds.includes(r.product_id));
}

async function addReview({ productId, author, rating, comment }) {
  if (usePostgres && pool) {
    const result = await pool.query(
      'INSERT INTO reviews (product_id, author, rating, comment) VALUES ($1, $2, $3, $4) RETURNING id, product_id, author, rating, comment, created_at',
      [productId, author, rating, comment]
    );
    return result.rows[0];
  }

  const newReview = {
    id: mockData.reviews.length + 1,
    product_id: productId,
    author,
    rating,
    comment,
    created_at: new Date().toISOString()
  };
  mockData.reviews.push(newReview);
  return newReview;
}

module.exports = {
  initDatabase,
  closeDatabase,
  resetMockData,
  getDatabaseStatus,
  getMockData,
  findUserByUsername,
  listUsers,
  searchProductsRawQuery,
  getProductById,
  listReviewsByProductIds,
  addReview
};
