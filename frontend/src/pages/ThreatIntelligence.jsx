
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { authenticatedApi } from '../utils/authenticatedApi.js';

function formatDate(value) {
  if (!value) return 'Not available';

  return new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function ThreatIntelligence() {
  const { token } = useAuth();

  const [threats, setThreats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedThreat, setSelectedThreat] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadThreats() {
      setLoading(true);
      setError('');

      try {
        const data = await authenticatedApi('/api/threats/', token);

        if (active) {
          setThreats(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load threat intelligence.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    if (token) {
      loadThreats();
    }

    return () => {
      active = false;
    };
  }, [token]);

  const filteredThreats = useMemo(() => {
    const query = search.trim().toLowerCase();

    return threats.filter((threat) => {
      const matchesType =
        filter === 'all' || threat.report_type === filter;

      const matchesSearch =
        !query ||
        threat.content?.toLowerCase().includes(query) ||
        threat.description?.toLowerCase().includes(query);

      return matchesType && matchesSearch;
    });
  }, [threats, search, filter]);

  const messageCount = threats.filter(
    (threat) => threat.report_type === 'message'
  ).length;

  const urlCount = threats.filter(
    (threat) => threat.report_type === 'url'
  ).length;

  return (
    <section className="page-section threat-intelligence-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">SECURITY INTELLIGENCE</span>
          <h1>Threat Intelligence</h1>
          <p>
            Explore verified scam reports and learn about confirmed
            digital threats reported by the community.
          </p>
        </div>

        <div className="status-badge">
          <span className="status-dot" />
          Verified Reports
        </div>
      </div>

      <div className="stats-grid">
        <article className="stat-card">
          <span className="stat-label">Confirmed Threats</span>
          <strong className="stat-value">{threats.length}</strong>
          <span className="stat-caption">Verified reports</span>
        </article>

        <article className="stat-card">
          <span className="stat-label">Message Threats</span>
          <strong className="stat-value">{messageCount}</strong>
          <span className="stat-caption">Suspicious messages</span>
        </article>

        <article className="stat-card">
          <span className="stat-label">URL Threats</span>
          <strong className="stat-value">{urlCount}</strong>
          <span className="stat-caption">Reported suspicious links</span>
        </article>
      </div>

      <div className="content-card">
        <div className="section-heading">
          <div>
            <h2>Confirmed Reports</h2>
            <p>Reports reviewed and confirmed by ScamLens administrators.</p>
          </div>

          <span className="result-count">
            {filteredThreats.length} results
          </span>
        </div>

        <div className="filter-bar">
          <input
            type="search"
            className="form-input"
            placeholder="Search threats or descriptions..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search threats"
          />

          <select
            className="form-input filter-select"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter by threat type"
          >
            <option value="all">All Types</option>
            <option value="message">Messages</option>
            <option value="url">URLs</option>
          </select>
        </div>

        {loading && (
          <div className="state-message">
            Loading threat intelligence...
          </div>
        )}

        {!loading && error && (
          <div className="state-message error-state">
            <p>{error}</p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => window.location.reload()}
            >
              Reload Page
            </button>
          </div>
        )}

        {!loading && !error && filteredThreats.length === 0 && (
          <div className="state-message">
            <h3>No threats found</h3>
            <p>
              {threats.length === 0
                ? 'There are no confirmed threat reports yet.'
                : 'Try changing your search or filter.'}
            </p>
          </div>
        )}

        {!loading && !error && filteredThreats.length > 0 && (
          <div className="threat-list">
            {filteredThreats.map((threat) => (
              <article className="threat-card" key={threat.id}>
                <div className="threat-card-top">
                  <span className="threat-type">
                    {threat.report_type === 'url' ? 'URL Threat' : 'Message Threat'}
                  </span>

                  <span className="confirmed-label">
                    Confirmed
                  </span>
                </div>

                <p className="threat-content">
                  {threat.content}
                </p>

                {threat.description && (
                  <p className="threat-description">
                    {threat.description}
                  </p>
                )}

                <div className="threat-card-footer">
                  <span>
                    Reviewed: {formatDate(threat.reviewed_at)}
                  </span>

                  <button
                    type="button"
                    className="btn btn-quiet"
                    onClick={() => setSelectedThreat(threat)}
                  >
                    View Details
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {selectedThreat && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedThreat(null)}
          role="presentation"
        >
          <section
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="threat-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="section-heading">
              <h2 id="threat-modal-title">Threat Details</h2>

              <button
                type="button"
                className="btn btn-quiet"
                onClick={() => setSelectedThreat(null)}
                aria-label="Close details"
              >
                Close
              </button>
            </div>

            <div className="detail-row">
              <span>Report ID</span>
              <strong>#{selectedThreat.id}</strong>
            </div>

            <div className="detail-row">
              <span>Type</span>
              <strong>{selectedThreat.report_type}</strong>
            </div>

            <div className="detail-row">
              <span>Status</span>
              <strong>Confirmed</strong>
            </div>

            <div className="detail-row">
              <span>Reported</span>
              <strong>{formatDate(selectedThreat.created_at)}</strong>
            </div>

            <div className="detail-row">
              <span>Reviewed</span>
              <strong>{formatDate(selectedThreat.reviewed_at)}</strong>
            </div>

            <div className="detail-block">
              <span>Reported Content</span>
              <p>{selectedThreat.content}</p>
            </div>

            {selectedThreat.description && (
              <div className="detail-block">
                <span>Description</span>
                <p>{selectedThreat.description}</p>
              </div>
            )}

            {selectedThreat.admin_note && (
              <div className="detail-block">
                <span>Investigation Note</span>
                <p>{selectedThreat.admin_note}</p>
              </div>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
