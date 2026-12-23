
import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import IntelligenceMatches from '../components/IntelligenceMatches.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Icon from '../components/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { authenticatedApi } from '../utils/authenticatedApi.js';

export default function AdminReports() {
  const { token } = useAuth();

  const [reports, setReports] = useState([]);
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await authenticatedApi('/api/reports/', token);
      setReports(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleReview = async (reportId, status) => {
    setReviewing(reportId);
    setError('');
    setSuccess('');

    try {
      const updatedReport = await authenticatedApi(
        `/api/reports/${reportId}/review`,
        token,
        {
          method: 'PATCH',
          body: JSON.stringify({
            status,
            admin_note: notes[reportId]?.trim() || null,
          }),
        }
      );

      setReports((previous) =>
        previous.map((report) =>
          report.id === reportId ? updatedReport : report
        )
      );

      setSuccess(`Report #${reportId} has been ${status.toLowerCase()}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setReviewing(null);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Confirmed':
        return 'status-confirmed';
      case 'Rejected':
        return 'status-rejected';
      default:
        return 'status-pending';
    }
  };

  return (
    <>
      <PageHeader
        icon="shield"
        title="Admin Reports"
        subtitle="Review submitted scam reports and manage their investigation status."
      />

      <div className="page-heading">
        <h2>Submitted Reports</h2>
        <span className="chip">{reports.length} Total Reports</span>
      </div>

      {success && (
        <p className="success-message">
          <Icon name="check-circle" size={16} /> {success}
        </p>
      )}

      <ErrorMessage message={error} />

      {loading ? (
        <Spinner text="Loading submitted reports..." />
      ) : reports.length === 0 ? (
        <div className="card empty-state">
          <Icon name="file-text" size={28} />
          <h3>No reports found</h3>
          <p className="muted">Submitted reports will appear here.</p>
        </div>
      ) : (
        <div className="history-list">
          {reports.map((report) => (
            <article className="card history-item" key={report.id}>
              <div className="history-result">
                <div>
                  <span className="muted small">
                    {report.report_type.toUpperCase()} REPORT
                  </span>
                  <h3>Report #{report.id}</h3>
                </div>

                <span className={`status-badge ${getStatusClass(report.status)}`}>
                  {report.status}
                </span>
              </div>

              <p className="report-content">{report.content}</p>

              {report.description && (
                <p className="muted">
                  Description: {report.description}
                </p>
              )}

              <div className="report-meta">
                <span className="muted small">
                  User ID: {report.user_id}
                </span>
                <span className="muted small">
                  Submitted: {new Date(report.created_at).toLocaleString()}
                </span>
              </div>

              {report.status === 'Pending' ? (
                <div className="report-review">
                  <label className="label" htmlFor={`note-${report.id}`}>
                    Admin Review Note
                  </label>

                  <textarea
                    id={`note-${report.id}`}
                    className="textarea"
                    rows={2}
                    maxLength={2000}
                    placeholder="Add an optional review note..."
                    value={notes[report.id] || ''}
                    onChange={(e) =>
                      setNotes((previous) => ({
                        ...previous,
                        [report.id]: e.target.value,
                      }))
                    }
                    disabled={reviewing === report.id}
                  />

                  <div className="actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={reviewing === report.id}
                      onClick={() => handleReview(report.id, 'Confirmed')}
                    >
                      <Icon name="check" size={16} />
                      {reviewing === report.id ? 'Updating...' : 'Confirm Report'}
                    </button>

                    <button
                      type="button"
                      className="btn btn-ghost"
                      disabled={reviewing === report.id}
                      onClick={() => handleReview(report.id, 'Rejected')}
                    >
                      <Icon name="x" size={16} />
                      Reject Report
                    </button>
                  </div>
                </div>
              ) : (
                <div className="notice">
                  <Icon name="info" size={16} />
                  <p>
                    Admin Note: {report.admin_note || 'No review note provided.'}
                  </p>
                </div>
              )}

              <div className="report-actions">
                <IntelligenceMatches report={report} token={token} />
              </div>

              {report.reviewed_at && (
                <p className="muted small">
                  Reviewed: {new Date(report.reviewed_at).toLocaleString()}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
