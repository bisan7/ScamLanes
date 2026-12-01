import { useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import RiskResult from '../components/RiskResult.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { analyzeUrl } from '../utils/mockAnalysis.js';

export default function UrlChecker() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleCheck = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setError('');
    try {
      setResult(await analyzeUrl(url));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader icon="🔗" title="URL Security Checker" subtitle="Check a link for common phishing patterns before you click." />
      <div className="container tool-layout">
        <form className="card" onSubmit={handleCheck}>
          <label htmlFor="url" className="label">Website address</label>
          <input id="url" type="text" value={url} onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/login" />
          <div className="actions">
            <button className="btn btn-primary" type="submit" disabled={!url.trim() || loading}>
              {loading ? 'Checking...' : 'Check URL'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setUrl('http://secure-login-verify-account.xyz/update')}>Use sample URL</button>
          </div>
          <div className="notice">🔒 The URL is never opened or visited by ScamLens. It is only inspected as text.</div>
        </form>

        {loading && <Spinner text="Checking URL..." />}

        <ErrorMessage message={error} />

        {result && (
          <RiskResult result={result}>
            <div className="result-section">
              <h3>URL Details</h3>
              <div className="details-grid">
                {result.details.map((d) => (
                  <div key={d.label}><span className="muted">{d.label}</span><strong>{d.value}</strong></div>
                ))}
              </div>
            </div>
          </RiskResult>
        )}
      </div>
    </>
  );
}
