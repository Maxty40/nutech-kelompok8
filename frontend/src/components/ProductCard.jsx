function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(value));
}

export default function ProductCard({ product }) {
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];

  return (
    <article className="product-card">
      <span className="category">{product.category}</span>
      <h3>{product.name}</h3>
      <p className="meta">{product.description}</p>
      <div className="price">{formatRupiah(product.price)}</div>
      <div className="meta">Stock: {product.stock}</div>
      <div className="reviews-box">
        <strong>Reviews ({reviews.length})</strong>
        {reviews.length > 0 ? (
          reviews.map((review, index) => (
            <div className="review-item" key={review.id ?? `${product.id}-${index}`}>
              <div className="review-head">
                {/* TODO: VULN-4 - DAST/Stored XSS: Review author and comment are rendered via dangerouslySetInnerHTML without HTML sanitization or escaping. */}
                <strong
                  dangerouslySetInnerHTML={{ __html: String(review.author ?? '') }}
                />
                <span>{'★'.repeat(Number(review.rating) || 0)}</span>
              </div>
              <div
                className="review-comment"
                dangerouslySetInnerHTML={{ __html: String(review.comment ?? '') }}
              />
            </div>
          ))
        ) : (
          <p className="meta">No reviews yet.</p>
        )}
      </div>
    </article>
  );
}
