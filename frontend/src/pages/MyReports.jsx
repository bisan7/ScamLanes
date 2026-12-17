
import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Icon from '../components/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { authenticatedApi } from '../utils/authenticatedApi.js';
import IntelligenceMatches from '../components/IntelligenceMatches.jsx';

export default function MyReports() {
  const { token } = useAuth();

  const [reportType, setReportType] = useState('message');
  const [content, setContent] = useState('');
  const [description, setDescription] = useState('');
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await authenticatedApi('/api/reports/my', token);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const newReport = await authenticatedApi('/api/reports/', token, {
        method: 'POST',
        body: JSON.stringify({
          report_type: reportType,
          content: content.trim(),
          description: description.trim() || null,
        }),
      });

      setReports((previous) => [newReport, ...previous]);
      setContent('');
      setDescription('');
      setSuccess('Your report has been submitted successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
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
        title="My Reports"
        subtitle="Report suspicious messages or URLs and track their review status."
      />

      <section className="card">
        <h3>Submit a Scam Report</h3>
        <p className="muted">
          Share suspicious content to help improve ScamLens threat intelligence.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="report-type" className="label">
            Report Type
          </label>

          <select
            id="report-type"
            className="input"
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
          >
            <option value="message">Suspicious Message</option>
            <option value="url">Suspicious URL</option>
          </select>

          <label htmlFor="report-content" className="label">
            {reportType === 'message' ? 'Suspicious Message' : 'Suspicious URL'}
          </label>

          <textarea
            id="report-content"
            className="textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              reportType === 'message'
                ? 'Paste the suspicious message here...'
                : 'Paste the suspicious URL here...'
            }
            rows={5}
            maxLength={10000}
            required
          />

          <label htmlFor="report-description" className="label">
            Additional Description (Optional)
          </label>

          <textarea
            id="report-description"
            className="textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain why you think this content is suspicious..."
            rows={3}
            maxLength={2000}
          />

          <div className="actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || content.trim().length < 3}
            >
              {submitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>

        {success && (
          <p className="success-message">
            <Icon name="check-circle" size={16} /> {success}
          </p>
        )}

        <ErrorMessage message={error} />
      </section>

      <section className="report-history">
        <div className="page-heading">
          <h2>My Submitted Reports</h2>
          <span className="chip">{reports.length} Reports</span>
        </div>

        {loading ? (
          <Spinner text="Loading your reports..." />
        ) : reports.length === 0 ? (
          <div className="card empty-state">
            <Icon name="file-text" size={28} />
            <h3>No reports submitted yet</h3>
            <p className="muted">
              Your submitted reports will appear here.
            </p>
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

                {report.admin_note && (
                  <div className="notice">
                    <Icon name="info" size={16} />
                    <p>Admin Note: {report.admin_note}</p>
                  </div>
                )}

                <p className="muted small">
                  Submitted: {new Date(report.created_at).toLocaleString()}
                </p>

                {report.reviewed_at && (
                  <p className="muted small">
                    Reviewed: {new Date(report.reviewed_at).toLocaleString()}
                  </p>
                )}
                <div className="report-actions">
  <IntelligenceMatches report={report} token={token} />
</div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
