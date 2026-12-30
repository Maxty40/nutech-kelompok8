import { useEffect, useState } from 'react';
import { submitProductReview } from '../api.js';

export default function ReviewForm({ products, user, onReviewSubmitted }) {
  const [productId, setProductId] = useState('');
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const [feedback, setFeedback] = useState({ message: '', type: '' });

  useEffect(() => {
    if (!productId && products.length > 0) {
      setProductId(String(products[0].id));
    }
  }, [products, productId]);

  useEffect(() => {
    if (user && !author) {
      setAuthor(user.username);
    }
  }, [user, author]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const resolvedAuthor = author.trim() || (user ? user.username : 'Anonymous');

    try {
      const { ok, data } = await submitProductReview(productId, {
        author: resolvedAuthor,
        rating: Number(rating),
        comment
      });

      if (!ok) {
        setFeedback({
          message: data.error || 'Failed to submit review.',
          type: 'error'
        });
        return;
      }

      setComment('');
      setFeedback({ message: 'Review submitted!', type: 'success' });
      await onReviewSubmitted();
    } catch (err) {
      setFeedback({ message: `Review error: ${err.message}`, type: 'error' });
    }
  };

  return (
    <section className="panel">
      <h2>Add Product Review</h2>
      <form id="reviewForm" className="stack-form" onSubmit={handleSubmit}>
        <label>
          Product
          <select
            id="reviewProductSelect"
            required
            value={productId}
            onChange={(event) => setProductId(event.target.value)}
          >
            {products.map((product) => (
              <option key={product.id} value={String(product.id)}>
                {product.id} - {product.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Author
          <input
            type="text"
            id="reviewAuthor"
            placeholder="Your name"
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
          />
        </label>
        <label>
          Rating (1-5)
          <select
            id="reviewRating"
            value={rating}
            onChange={(event) => setRating(event.target.value)}
          >
            <option value="5">5 - Excellent</option>
            <option value="4">4 - Good</option>
            <option value="3">3 - Average</option>
            <option value="2">2 - Poor</option>
            <option value="1">1 - Bad</option>
          </select>
        </label>
        <label>
          Comment
          <textarea
            id="reviewComment"
            rows="3"
            required
            placeholder="Write your review..."
            value={comment}
            onChange={(event) => setComment(event.target.value)}
          />
        </label>
        <button type="submit">Submit Review</button>
      </form>
      <div id="reviewMessage" className={`feedback ${feedback.type}`.trim()}>
        {feedback.message}
      </div>
    </section>
  );
}
