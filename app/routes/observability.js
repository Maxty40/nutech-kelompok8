const express = require('express');
const { register } = require('../middleware/metrics');

const router = express.Router();

router.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy' });
});

router.get('/metrics', async (req, res, next) => {
  try {
    res.set('Content-Type', register.contentType);
    const metrics = await register.metrics();
    res.status(200).send(metrics);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
