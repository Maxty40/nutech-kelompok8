import { useState } from 'react';
import { loginUser } from '../api.js';

export default function LoginPanel({ isLoggedIn, onLoginSuccess, onLogout }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState({ message: '', type: '' });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedUsername = username.trim();

    try {
      const { ok, data } = await loginUser(trimmedUsername, password);
      if (!ok) {
        setFeedback({ message: data.error || 'Login failed.', type: 'error' });
        return;
      }

      onLoginSuccess(data.token, data.user);
      setPassword('');
      setFeedback({
        message: `Welcome back, ${data.user.username}!`,
        type: 'success',
      });
    } catch (err) {
      setFeedback({ message: `Login error: ${err.message}`, type: 'error' });
    }
  };

  const handleLogoutClick = () => {
    onLogout();
    setFeedback({ message: 'Signed out.', type: 'success' });
  };

  const feedbackClassName = feedback.type ? `feedback ${feedback.type}` : 'feedback';

  return (
    <section className="panel">
      <h2>Login</h2>
      <p className="hint">
        Demo accounts: <code>alice / alice123</code>, <code>bob / bob123</code>,{' '}
        <code>admin / admin123</code>
      </p>
      <form id="loginForm" className="stack-form" onSubmit={handleSubmit}>
        <label>
          Username
          <input
            type="text"
            id="usernameInput"
            required
            placeholder="alice"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            id="passwordInput"
            required
            placeholder="••••••••"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <button type="submit">Sign In</button>
        {isLoggedIn && (
          <button
            type="button"
            id="logoutBtn"
            className="btn-secondary"
            onClick={handleLogoutClick}
          >
            Sign Out
          </button>
        )}
      </form>
      <div id="loginMessage" className={feedbackClassName}>
        {feedback.message}
      </div>
    </section>
  );
}
