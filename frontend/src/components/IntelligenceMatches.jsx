
import { useState } from 'react';
import { authenticatedApi } from '../utils/authenticatedApi.js';

export default function IntelligenceMatches({ report, token }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState(null);

  const findMatches = async () => {
    setOpen(true);
    setLoading(true);
    setError('');
    setAnalysis(null);

    try {
      const data = await authenticatedApi(
        `/api/intelligence/matches/${report.id}`,
        token
      );
      setAnalysis(data);
    } catch (err) {
      setError(err.message || 'Failed to analyze similar threats.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={findMatches}
        disabled={loading}
      >
        Find Similar Threats
      </button>

      {open && (
       <div
  className="modal-backdrop intelligence-matches-backdrop"
          onClick={() => setOpen(false)}
          role="presentation"
        >
          <section
            className="modal-card intelligence-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`matching-title-${report.id}`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="section-heading">
              <div>
                <span className="eyebrow">THREAT ANALYSIS</span>
                <h2 id={`matching-title-${report.id}`}>
                  Intelligence Matching
                </h2>
              </div>

              <button
                type="button"
                className="btn btn-quiet"
                onClick={() => setOpen(false)}
              >
                Close
              </button>
            </div>

            <p className="muted">
              Analysis for Report #{report.id}
            </p>

            {loading && (
              <div className="state-message">
                Comparing this report with existing reports...
              </div>
            )}

            {error && (
              <div className="state-message error-state">
                {error}
              </div>
            )}

            {analysis && (
              <>
                <div className="matching-summary">
                  <strong>{analysis.total_matches}</strong>
                  <span>
                    Similar reports found
                  </span>
                </div>

                {analysis.matches.length === 0 ? (
                  <div className="state-message">
                    <h3>No similar threats found</h3>
                    <p>
                      No matching reports were identified in the current database.
                    </p>
                  </div>
                ) : (
                  <div className="matching-list">
                    {analysis.matches.map((match) => (
                      <article
                        className="matching-card"
                        key={match.report_id}
                      >
                        <div className="matching-card-header">
                          <strong>
                            Report #{match.report_id}
                          </strong>
                          <span className="similarity-score">
                            {match.similarity_score}% Match
                          </span>
                        </div>

                        <div className="detail-row">
                          <span>Type</span>
                          <strong>{match.report_type}</strong>
                        </div>

                        <div className="detail-row">
                          <span>Status</span>
                          <strong>{match.status}</strong>
                        </div>

                        <p className="matching-content">
                          {match.content}
                        </p>

                        <div className="matching-reasons">
                          <strong>Match Reasons</strong>
                          <ul>
                            {match.similarity_reasons.map((reason) => (
                              <li key={reason}>{reason}</li>
                            ))}
                          </ul>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
