
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { authenticatedApi } from '../utils/authenticatedApi.js';

function formatDate(value) {
  return new Date(value).toLocaleString();
}

export default function ScanHistory() {
  const { token } = useAuth();

  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadScans = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await authenticatedApi('/api/scans/', token);
      setScans(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadScans();
  }, [loadScans]);

  async function handleDelete(scanId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this scan?'
    );

    if (!confirmed) return;

    try {
      await authenticatedApi(`/api/scans/${scanId}`, token, {
        method: 'DELETE',
      });

      setScans((current) =>
        current.filter((scan) => scan.id !== scanId)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return <div className="card">Loading scan history...</div>;
  }

  return (
    <section>
      <div className="page-heading">
        <div>
          <span className="auth-eyebrow">PERSONAL SECURITY</span>
          <h1>Scan History</h1>
          <p>Review your previous security analysis results.</p>
        </div>

        <button className="btn btn-ghost" onClick={loadScans}>
          Refresh
        </button>
      </div>

      {error && (
        <div className="auth-error" role="alert">
          {error}
        </div>
      )}

      {scans.length === 0 ? (
        <div className="card">
          <h3>No scans found</h3>
          <p>Your previous scans will appear here.</p>
        </div>
      ) : (
        <div className="card">
          <div className="history-list">
            {scans.map((scan) => (
              <article className="history-item" key={scan.id}>
                <div>
                  <h3>
                    {scan.scan_type.toUpperCase()} Analysis
                  </h3>

                  <p>{scan.input_data}</p>

                  <span>
                    {formatDate(scan.created_at)}
                  </span>
                </div>

                <div className="history-result">
                  <strong>{scan.risk_score}/100</strong>
                  <span>{scan.risk_level}</span>

                  <button
                    className="btn btn-quiet"
                    onClick={() => handleDelete(scan.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
