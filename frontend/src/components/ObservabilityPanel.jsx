import { useState } from 'react';
import { fetchAdminUsers } from '../api.js';

export default function ObservabilityPanel() {
  const [output, setOutput] = useState(null);

  const handleCheckAdminUsers = async () => {
    try {
      const { data } = await fetchAdminUsers();
      setOutput(JSON.stringify(data, null, 2));
    } catch (err) {
      setOutput(`Error: ${err.message}`);
    }
  };

  return (
    <section className="panel">
      <h2>Observability &amp; Admin Check</h2>
      <div className="links">
        <a href="/health" target="_blank" rel="noopener noreferrer">
          GET /health
        </a>
        <a href="/metrics" target="_blank" rel="noopener noreferrer">
          GET /metrics
        </a>
        <button
          type="button"
          id="loadUsersBtn"
          className="btn-secondary"
          onClick={handleCheckAdminUsers}
        >
          Check /api/admin/users
        </button>
      </div>
      <div
        id="adminUsersOutput"
        className={`code-box${output === null ? ' hidden' : ''}`}
      >
        {output}
      </div>
    </section>
  );
}
