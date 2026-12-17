
import { useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import RiskResult from '../components/RiskResult.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Icon from '../components/Icons.jsx';
import { analyzeUrl } from '../utils/mockAnalysis.js';
import { useAuth } from '../context/AuthContext.jsx';
import { authenticatedApi } from '../utils/authenticatedApi.js';

export default function UrlChecker() {
  const { token } = useAuth();

  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [saveError, setSaveError] = useState('');

  const handleCheck = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setError('');
    setSaveError('');

    try {
      const res = await analyzeUrl(url);
      setResult(res);

      try {
        await authenticatedApi('/api/scans/', token, {
          method: 'POST',
          body: JSON.stringify({
            scan_type: 'url',
            input_data: url,
            risk_score: res.score,
            risk_level: res.level,
            result_json: JSON.stringify(res),
          }),
        });
      } catch (err) {
        setSaveError(err.message);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setUrl('');
    setResult(null);
    setError('');
    setSaveError('');
  };

  return (
    <>
      <PageHeader
        icon="link"
        title="URL Security Checker"
        subtitle="Check a link for common phishing patterns before you click it."
      />

      <form className="card" onSubmit={handleCheck}>
        <label htmlFor="url" className="label">Website address</label>
        <input
          id="url"
          type="text"
          inputMode="url"
          autoComplete="off"
          spellCheck="false"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/login"
        />

        <div className="actions">
          <button className="btn btn-primary" type="submit" disabled={!url.trim() || loading}>
            {loading ? 'Analyzing...' : 'Analyze URL'}
          </button>

          <button
            type="button"
            className="btn btn-ghost"
            disabled={loading}
            onClick={() => setUrl('http://secure-login-verify-account.xyz/update')}
          >
            Use sample URL
          </button>

          <button
            type="button"
            className="btn btn-quiet"
            onClick={handleClear}
            disabled={loading || (!url && !result && !error && !saveError)}
          >
            <Icon name="x" size={16} /> Clear
          </button>
        </div>

        <div className="notice">
          <Icon name="lock" size={16} />
          <p>Submitted URLs are analyzed as text only. They are never opened or visited.</p>
        </div>
      </form>

      {loading && <Spinner text="Inspecting URL..." />}

      <ErrorMessage message={error} />
      <ErrorMessage
        message={saveError ? `Analysis completed, but saving failed: ${saveError}` : ''}
      />

      {result && (
        <RiskResult result={result}>
          <div className="card result-section">
            <h3><Icon name="info" size={18} /> URL Details</h3>

            <div className="details-grid">
              {result.details.map((d) => (
                <div className="detail" key={d.label}>
                  <span className="muted">{d.label}</span>
                  <strong className={d.value === 'Not checked' ? 'not-checked' : ''}>
                    {d.value}
                  </strong>
                </div>
              ))}
            </div>

            <p className="muted small">
              "Not checked" means this check is not performed, so it says nothing about the URL.
            </p>
          </div>
        </RiskResult>
      )}
    </>
  );
}
