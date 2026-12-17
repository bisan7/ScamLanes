
import { useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import RiskResult from '../components/RiskResult.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Icon from '../components/Icons.jsx';
import { analyzeMessage } from '../utils/mockAnalysis.js';
import { useAuth } from '../context/AuthContext.jsx';
import { authenticatedApi } from '../utils/authenticatedApi.js';

const MAX = 5000;
const PLACEHOLDER = 'Example: "URGENT: Your bank account is suspended. Verify your account within 24 hours at http://secure-bank-verify.xyz/login or you will lose access."';
const SAMPLE = 'URGENT: Your bank account is suspended. Verify your account within 24 hours at http://secure-bank-verify.xyz/login or you will lose access. Reply with your password and OTP.';

function Highlighted({ text, phrases }) {
  if (!phrases.length) return <>{text}</>;

  const escaped = phrases.map((p) =>
    p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  );

  const parts = text.split(
    new RegExp(`(${escaped.join('|')})`, 'gi')
  );

  return parts.map((part, i) =>
    phrases.some((p) => p.toLowerCase() === part.toLowerCase())
      ? <mark key={i}>{part}</mark>
      : <span key={i}>{part}</span>
  );
}

export default function MessageAnalyzer() {
  const { token } = useAuth();

  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [analyzedText, setAnalyzedText] = useState('');
  const [error, setError] = useState('');
  const [saveError, setSaveError] = useState('');

  const handleAnalyze = async () => {
    setLoading(true);
    setResult(null);
    setError('');
    setSaveError('');

    try {
      const res = await analyzeMessage(text);

      setAnalyzedText(text);
      setResult(res);

      try {
        await authenticatedApi('/api/scans/', token, {
          method: 'POST',
          body: JSON.stringify({
            scan_type: 'message',
            input_data: text,
            risk_score: res.score,
            risk_level: res.level,
            result_json: JSON.stringify(res),
          }),
        });
      } catch (saveErr) {
        setSaveError(
          `Analysis completed, but saving failed: ${saveErr.message}`
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setText('');
    setResult(null);
    setError('');
    setSaveError('');
  };

  return (
    <>
      <PageHeader
        icon="message"
        title="Message Analyzer"
        subtitle="Paste a suspicious message to see which parts look like a scam and why."
      />

      <div className="card">
        <label htmlFor="msg" className="label">
          Suspicious message
        </label>

        <textarea
          id="msg"
          rows="9"
          maxLength={MAX}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={PLACEHOLDER}
        />

        <div className="field-foot">
          <span className="muted">
            {text.length.toLocaleString()} / {MAX.toLocaleString()} characters
          </span>
        </div>

        <div className="actions">
          <button
            className="btn btn-primary"
            disabled={!text.trim() || loading}
            onClick={handleAnalyze}
          >
            {loading ? 'Analyzing...' : 'Analyze Message'}
          </button>

          <button
            className="btn btn-ghost"
            onClick={() => setText(SAMPLE)}
            disabled={loading}
          >
            Use sample message
          </button>

          <button
            className="btn btn-quiet"
            onClick={handleClear}
            disabled={loading || (!text && !result && !error)}
          >
            <Icon name="x" size={16} /> Clear
          </button>
        </div>
      </div>

      {loading && <Spinner text="Analyzing message..." />}

      <ErrorMessage message={error} />

      {saveError && (
        <ErrorMessage message={saveError} />
      )}

      {result && (
        <RiskResult result={result}>
          <div className="result-grid">
            <div className="card result-section">
              <h3>
                <Icon name="message" size={18} /> Message with Highlighted Phrases
              </h3>

              <p className="highlight-box">
                <Highlighted
                  text={analyzedText}
                  phrases={result.phrases}
                />
              </p>
            </div>

            <div className="card result-section">
              <h3>
                <Icon name="link" size={18} /> Extracted URLs
              </h3>

              {result.urls.length ? (
                <ul className="url-list">
                  {result.urls.map((url) => (
                    <li key={url}>
                      <code>{url}</code>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">
                  No URLs found in this message.
                </p>
              )}
            </div>
          </div>
        </RiskResult>
      )}
    </>
  );
}
