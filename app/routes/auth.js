const express = require('express');
const jwt = require('jsonwebtoken');
const { findUserByUsername } = require('../config/db');
const { verifyPassword } = require('../utils/crypto');

const router = express.Router();

// TODO: VULN-2 - SAST/Hardcoded Secret: JWT signing secret is hardcoded directly in source code instead of loaded from process.env / Secrets Manager.
const JWT_SECRET = 'super-secret-capstone-jwt-key-2026-hardcoded';

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({
        error: 'Username and password are required.'
      });
    }

    const user = await findUserByUsername(username);
    if (!user) {
      return res.status(401).json({
        error: 'Invalid credentials.'
      });
    }

    // TODO: VULN-3 - SAST/Weak Cryptography: Password verified using unsalted MD5 hash.
    const isPasswordValid = verifyPassword(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        error: 'Invalid credentials.'
      });
    }

    // TODO: VULN-2 - SAST/Hardcoded Secret: Signing token with hardcoded JWT_SECRET.
    const token = jwt.sign(
      {
        sub: user.id,
        username: user.username,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
