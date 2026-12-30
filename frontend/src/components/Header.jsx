export default function Header({ user, token }) {
  const statusText =
    user && token
      ? `Logged in as ${user.username} (${user.role})`
      : 'Not logged in';

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div>
          <h1 className="brand">ShopSec</h1>
          <p className="subtitle">DevSecOps Capstone Target Web E-Commerce</p>
        </div>
        <div className="auth-status" id="authStatus">
          {statusText}
        </div>
      </div>
    </header>
  );
}
