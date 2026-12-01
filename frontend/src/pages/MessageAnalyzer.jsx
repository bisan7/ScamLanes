import { useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import RiskResult from '../components/RiskResult.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { analyzeMessage } from '../utils/mockAnalysis.js';

const SAMPLE = 'URGENT: Your bank account is suspended. Verify your account within 24 hours at http://secure-bank-verify.xyz/login or you will lose access. Reply with your password and OTP.';

// Wraps suspicious phrases in <mark> tags
function Highlighted({ text, phrases }) {
  if (!phrases.length) return <>{text}</>;
  const escaped = phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const parts = text.split(new RegExp(`(${escaped.join('|')})`, 'gi'));
  return parts.map((part, i) =>
    phrases.some((p) => p.toLowerCase() === part.toLowerCase())
      ? <mark key={i}>{part}</mark>
      : <span key={i}>{part}</span>
  );
}

export default function MessageAnalyzer() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [analyzedText, setAnalyzedText] = useState('');
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    setLoading(true);
    setResult(null);
    setError('');
    try {
      const res = await analyzeMessage(text);
      setAnalyzedText(text);
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader icon="✉️" title="Message Analyzer" subtitle="Paste a suspicious message to see why it may be a scam." />
      <div className="container tool-layout">
        <div className="card">
          <label htmlFor="msg" className="label">Suspicious message</label>
          <textarea id="msg" rows="9" maxLength={5000} value={text} onChange={(e) => setText(e.target.value)}
            placeholder="Paste the SMS, email or chat message here..." />
          <div className="actions">
            <button className="btn btn-primary" disabled={!text.trim() || loading} onClick={handleAnalyze}>
              {loading ? 'Analyzing...' : 'Analyze Message'}
            </button>
            <button className="btn btn-ghost" onClick={() => setText(SAMPLE)}>Use sample message</button>
          </div>
        </div>

        {loading && <Spinner text="Analyzing message..." />}

        <ErrorMessage message={error} />

        {result && (
          <RiskResult result={result}>
            <div className="result-section">
              <h3>Message with Highlighted Phrases</h3>
              <p className="highlight-box"><Highlighted text={analyzedText} phrases={result.phrases} /></p>
            </div>
            <div className="result-section">
              <h3>Extracted URLs</h3>
              {result.urls.length ? (
                <ul className="url-list">{result.urls.map((u) => <li key={u}><code>{u}</code></li>)}</ul>
              ) : <p className="muted">No URLs found in this message.</p>}
            </div>
          </RiskResult>
        )}
      </div>
    </>
  );
}
