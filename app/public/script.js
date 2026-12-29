const state = {
  token: localStorage.getItem('shopsec_token') || null,
  user: JSON.parse(localStorage.getItem('shopsec_user') || 'null'),
  products: []
};

const elements = {
  authStatus: document.getElementById('authStatus'),
  searchForm: document.getElementById('searchForm'),
  searchInput: document.getElementById('searchInput'),
  resetSearchBtn: document.getElementById('resetSearchBtn'),
  productList: document.getElementById('productList'),
  productMessage: document.getElementById('productMessage'),
  loginForm: document.getElementById('loginForm'),
  usernameInput: document.getElementById('usernameInput'),
  passwordInput: document.getElementById('passwordInput'),
  logoutBtn: document.getElementById('logoutBtn'),
  loginMessage: document.getElementById('loginMessage'),
  reviewForm: document.getElementById('reviewForm'),
  reviewProductSelect: document.getElementById('reviewProductSelect'),
  reviewAuthor: document.getElementById('reviewAuthor'),
  reviewRating: document.getElementById('reviewRating'),
  reviewComment: document.getElementById('reviewComment'),
  reviewMessage: document.getElementById('reviewMessage'),
  loadUsersBtn: document.getElementById('loadUsersBtn'),
  adminUsersOutput: document.getElementById('adminUsersOutput')
};

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(value));
}

function setFeedback(element, message, type = '') {
  element.textContent = message;
  element.className = `feedback ${type}`.trim();
}

function updateAuthUI() {
  if (state.user && state.token) {
    elements.authStatus.textContent = `Logged in as ${state.user.username} (${state.user.role})`;
    elements.logoutBtn.classList.remove('hidden');
    if (!elements.reviewAuthor.value) {
      elements.reviewAuthor.value = state.user.username;
    }
  } else {
    elements.authStatus.textContent = 'Not logged in';
    elements.logoutBtn.classList.add('hidden');
  }
}

function populateProductSelect(products) {
  const current = elements.reviewProductSelect.value;
  elements.reviewProductSelect.innerHTML = '';
  products.forEach((product) => {
    const option = document.createElement('option');
    option.value = String(product.id);
    option.textContent = `${product.id} - ${product.name}`;
    elements.reviewProductSelect.appendChild(option);
  });
  if (current) {
    elements.reviewProductSelect.value = current;
  }
}

function renderProducts(products) {
  elements.productList.innerHTML = '';

  if (!products.length) {
    elements.productList.innerHTML = '<p class="meta">No products found.</p>';
    return;
  }

  products.forEach((product) => {
    const card = document.createElement('article');
    card.className = 'product-card';

    const reviews = Array.isArray(product.reviews) ? product.reviews : [];

    // TODO: VULN-4 - DAST/Stored XSS: Review author and comment are inserted directly via innerHTML without HTML sanitization or escaping.
    const reviewsHtml = reviews.length
      ? reviews
          .map(
            (review) => `
            <div class="review-item">
              <div class="review-head">
                <strong>${review.author}</strong>
                <span>${'★'.repeat(Number(review.rating) || 0)}</span>
              </div>
              <div class="review-comment">${review.comment}</div>
            </div>
          `
          )
          .join('')
      : '<p class="meta">No reviews yet.</p>';

    card.innerHTML = `
      <span class="category">${product.category}</span>
      <h3>${product.name}</h3>
      <p class="meta">${product.description}</p>
      <div class="price">${formatRupiah(product.price)}</div>
      <div class="meta">Stock: ${product.stock}</div>
      <div class="reviews-box">
        <strong>Reviews (${reviews.length})</strong>
        ${reviewsHtml}
      </div>
    `;

    elements.productList.appendChild(card);
  });
}

async function fetchProducts(search = '') {
  try {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const response = await fetch(`/api/products${query}`);
    const data = await response.json();

    if (!response.ok) {
      setFeedback(elements.productMessage, data.error || 'Failed to load products.', 'error');
      return;
    }

    state.products = data.products || [];
    renderProducts(state.products);
    if (!search) {
      populateProductSelect(state.products);
    }
    setFeedback(
      elements.productMessage,
      `Showing ${data.count} product(s)${search ? ` for "${search}"` : ''}.`,
      'success'
    );
  } catch (err) {
    setFeedback(elements.productMessage, `Error loading products: ${err.message}`, 'error');
  }
}

elements.searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  fetchProducts(elements.searchInput.value.trim());
});

elements.resetSearchBtn.addEventListener('click', () => {
  elements.searchInput.value = '';
  fetchProducts('');
});

elements.loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const username = elements.usernameInput.value.trim();
  const password = elements.passwordInput.value;

  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await response.json();

    if (!response.ok) {
      setFeedback(elements.loginMessage, data.error || 'Login failed.', 'error');
      return;
    }

    state.token = data.token;
    state.user = data.user;
    localStorage.setItem('shopsec_token', data.token);
    localStorage.setItem('shopsec_user', JSON.stringify(data.user));
    updateAuthUI();
    elements.passwordInput.value = '';
    setFeedback(elements.loginMessage, `Welcome back, ${data.user.username}!`, 'success');
  } catch (err) {
    setFeedback(elements.loginMessage, `Login error: ${err.message}`, 'error');
  }
});

elements.logoutBtn.addEventListener('click', () => {
  state.token = null;
  state.user = null;
  localStorage.removeItem('shopsec_token');
  localStorage.removeItem('shopsec_user');
  updateAuthUI();
  setFeedback(elements.loginMessage, 'Signed out.', 'success');
});

elements.reviewForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const productId = elements.reviewProductSelect.value;
  const author = elements.reviewAuthor.value.trim() || (state.user ? state.user.username : 'Anonymous');
  const rating = Number(elements.reviewRating.value);
  const comment = elements.reviewComment.value;

  try {
    const response = await fetch(`/api/products/${productId}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author, rating, comment })
    });
    const data = await response.json();

    if (!response.ok) {
      setFeedback(elements.reviewMessage, data.error || 'Failed to submit review.', 'error');
      return;
    }

    elements.reviewComment.value = '';
    setFeedback(elements.reviewMessage, 'Review submitted!', 'success');
    await fetchProducts(elements.searchInput.value.trim());
  } catch (err) {
    setFeedback(elements.reviewMessage, `Review error: ${err.message}`, 'error');
  }
});

elements.loadUsersBtn.addEventListener('click', async () => {
  try {
    const response = await fetch('/api/admin/users');
    const data = await response.json();
    elements.adminUsersOutput.classList.remove('hidden');
    elements.adminUsersOutput.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    elements.adminUsersOutput.classList.remove('hidden');
    elements.adminUsersOutput.textContent = `Error: ${err.message}`;
  }
});

updateAuthUI();
fetchProducts();
