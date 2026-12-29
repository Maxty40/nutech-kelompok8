const express = require('express');
const {
  searchProductsRawQuery,
  getProductById,
  listReviewsByProductIds,
  addReview
} = require('../config/db');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const search = req.query.search ? String(req.query.search) : '';

    // TODO: VULN-1 - SAST/SQL Injection: Direct string concatenation of user input into SQL query without parameterization.
    const sqlQuery =
      "SELECT id, name, description, price, stock, category FROM products WHERE name ILIKE '%" +
      search +
      "%' OR description ILIKE '%" +
      search +
      "%' ORDER BY id ASC";

    const products = await searchProductsRawQuery(sqlQuery, search);
    const missingReviews = products.some((p) => !Array.isArray(p.reviews));

    let enrichedProducts = products;
    if (missingReviews) {
      const reviews = await listReviewsByProductIds(products.map((p) => p.id));
      enrichedProducts = products.map((p) => ({
        ...p,
        reviews: reviews.filter((r) => r.product_id === p.id)
      }));
    }

    return res.status(200).json({
      count: enrichedProducts.length,
      products: enrichedProducts
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'Invalid product ID.' });
    }

    const product = await getProductById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    return res.status(200).json({ product });
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/reviews', async (req, res, next) => {
  try {
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'Invalid product ID.' });
    }

    const product = await getProductById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const { author, rating, comment } = req.body || {};
    if (!comment || typeof comment !== 'string' || !comment.trim()) {
      return res.status(400).json({ error: 'Review comment is required.' });
    }

    const parsedRating = Number(rating || 5);
    if (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    }

    // TODO: VULN-4 - DAST/Stored XSS: Storing raw user-supplied author and comment without HTML escaping or sanitization.
    const review = await addReview({
      productId,
      author: author ? String(author) : 'Anonymous',
      rating: Math.round(parsedRating),
      comment
    });

    return res.status(201).json({
      message: 'Review submitted successfully',
      review
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
