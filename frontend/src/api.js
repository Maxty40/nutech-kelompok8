export async function fetchProducts(search = '') {
  const query = search ? `?search=${encodeURIComponent(search)}` : '';
  const response = await fetch(`/api/products${query}`);
  const data = await response.json();
  return { ok: response.ok, data };
}

export async function loginUser(username, password) {
  const response = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await response.json();
  return { ok: response.ok, data };
}

export async function submitProductReview(productId, payload) {
  const response = await fetch(`/api/products/${productId}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  return { ok: response.ok, data };
}

export async function fetchAdminUsers() {
  // TODO: VULN-5 - DAST/Broken Access Control: Authorization header intentionally omitted until remediation PR.
  const response = await fetch('/api/admin/users');
  const data = await response.json();
  return { ok: response.ok, data };
}
