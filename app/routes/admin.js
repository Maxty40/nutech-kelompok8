const express = require('express');
const { listUsers } = require('../config/db');

const router = express.Router();

// TODO: VULN-5 - DAST/Broken Access Control: No authentication middleware or admin role validation protecting GET /api/admin/users.
router.get('/users', async (req, res, next) => {
  try {
    const users = await listUsers();
    return res.status(200).json({
      count: users.length,
      users
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
