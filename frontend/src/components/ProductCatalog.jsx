import ProductCard from './ProductCard.jsx';

export default function ProductCatalog({
  products,
  searchInput,
  onSearchInputChange,
  onSearchSubmit,
  onResetSearch,
  feedback
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onSearchSubmit();
  };

  return (
    <section className="panel">
      <h2>Product Catalog &amp; Search</h2>
      <form id="searchForm" className="search-bar" onSubmit={handleSubmit}>
        <input
          type="text"
          id="searchInput"
          placeholder="Search products (e.g. Keyboard, Headset)..."
          value={searchInput}
          onChange={(event) => onSearchInputChange(event.target.value)}
        />
        <button type="submit">Search</button>
        <button
          type="button"
          id="resetSearchBtn"
          className="btn-secondary"
          onClick={onResetSearch}
        >
          Reset
        </button>
      </form>
      <div
        id="productMessage"
        className={`feedback ${feedback.type}`.trim()}
      >
        {feedback.message}
      </div>
      <div id="productList" className="product-grid">
        {products.length > 0 ? (
          products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))
        ) : (
          <p className="meta">No products found.</p>
        )}
      </div>
    </section>
  );
}
