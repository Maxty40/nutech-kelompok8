import { useCallback, useEffect, useState } from 'react';
import { fetchProducts } from './api.js';
import Header from './components/Header.jsx';
import ProductCatalog from './components/ProductCatalog.jsx';
import LoginPanel from './components/LoginPanel.jsx';
import ReviewForm from './components/ReviewForm.jsx';
import ObservabilityPanel from './components/ObservabilityPanel.jsx';
import Footer from './components/Footer.jsx';

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('shopsec_user') || 'null');
  } catch {
    return null;
  }
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('shopsec_token') || null);
  const [user, setUser] = useState(readStoredUser);
  const [products, setProducts] = useState([]);
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [productFeedback, setProductFeedback] = useState({ message: '', type: '' });

  const loadProducts = useCallback(async (search = '') => {
    try {
      const { ok, data } = await fetchProducts(search);
      if (!ok) {
        setProductFeedback({
          message: data.error || 'Failed to load products.',
          type: 'error'
        });
        return;
      }

      const items = data.products || [];
      setProducts(items);
      if (!search) {
        setCatalogProducts(items);
      }
      const searchSuffix = search ? ` for "${search}"` : '';
      setProductFeedback({
        message: `Showing ${data.count} product(s)${searchSuffix}.`,
        type: 'success'
      });
    } catch (err) {
      setProductFeedback({
        message: `Error loading products: ${err.message}`,
        type: 'error'
      });
    }
  }, []);

  useEffect(() => {
    loadProducts('');
  }, [loadProducts]);

  const handleLoginSuccess = (nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem('shopsec_token', nextToken);
    localStorage.setItem('shopsec_user', JSON.stringify(nextUser));
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('shopsec_token');
    localStorage.removeItem('shopsec_user');
  };

  const handleSearchSubmit = () => {
    loadProducts(searchInput.trim());
  };

  const handleResetSearch = () => {
    setSearchInput('');
    loadProducts('');
  };

  const handleReviewSubmitted = async () => {
    await loadProducts(searchInput.trim());
  };

  return (
    <>
      <Header user={user} token={token} />
      <main className="container layout">
        <ProductCatalog
          products={products}
          searchInput={searchInput}
          onSearchInputChange={setSearchInput}
          onSearchSubmit={handleSearchSubmit}
          onResetSearch={handleResetSearch}
          feedback={productFeedback}
        />
        <aside className="sidebar">
          <LoginPanel
            isLoggedIn={Boolean(user && token)}
            onLoginSuccess={handleLoginSuccess}
            onLogout={handleLogout}
          />
          <ReviewForm
            products={catalogProducts}
            user={user}
            onReviewSubmitted={handleReviewSubmitted}
          />
          <ObservabilityPanel />
        </aside>
      </main>
      <Footer />
    </>
  );
}
