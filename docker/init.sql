-- PostgreSQL schema & seed data for ShopSec DevSecOps Capstone
-- TODO: VULN-3 - SAST/Weak Cryptography: Passwords seeded using unsalted MD5 hashes for remediation exercise.

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'customer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  price NUMERIC(12, 2) NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  category VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  author VARCHAR(100) NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed users (admin123, alice123, bob123 hashed with MD5)
INSERT INTO users (username, email, password_hash, role) VALUES
  ('admin', 'admin@shopsec.local', '0192023a7bbd73250516f069df18b500', 'admin'),
  ('alice', 'alice@shopsec.local', '7abdccbea8473767e91378e37850d296', 'customer'),
  ('bob', 'bob@shopsec.local', '2acba7f51acfd4fd5102ad090fc612ee', 'customer')
ON CONFLICT (username) DO NOTHING;

-- Seed products
INSERT INTO products (name, description, price, stock, category) VALUES
  ('Mechanical Keyboard Pro', 'Tactile hot-swappable keyboard with RGB backlight for developers.', 1250000, 18, 'Electronics'),
  ('Noise-Canceling Headset', 'Wireless over-ear headset with crystal-clear microphone.', 1890000, 12, 'Audio'),
  ('Ergonomic Wireless Mouse', 'Vertical mouse designed to reduce wrist strain during long coding sessions.', 480000, 30, 'Accessories'),
  ('USB-C Docking Station', '10-in-1 hub with dual 4K HDMI, Gigabit Ethernet, and 100W PD.', 875000, 22, 'Accessories');

-- Seed reviews
INSERT INTO reviews (product_id, author, rating, comment) VALUES
  (1, 'alice', 5, 'Typing feel is awesome and build quality feels solid.'),
  (2, 'bob', 4, 'Great noise cancellation for daily standups and deep work.');
