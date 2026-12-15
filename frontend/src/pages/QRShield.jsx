
import { useState, useRef, useEffect } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import RiskResult from '../components/RiskResult.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Icon from '../components/Icons.jsx';
import { analyzeQr } from '../utils/mockAnalysis.js';
import { useAuth } from '../context/AuthContext.jsx';
import { authenticatedApi } from '../utils/authenticatedApi.js';

export default function QRShield() {
  const { token } = useAuth();

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [saveError, setSaveError] = useState('');
  const inputRef = useRef();

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const selectFile = (f) => {
    if (!f) return;

    if (!['image/png', 'image/jpeg'].includes(f.type)) {
      return setError('Please choose a PNG or JPG image.');
    }

    if (f.size > 5 * 1024 * 1024) {
      return setError('The image is too large (maximum 5 MB).');
    }

    setError('');
    setSaveError('');
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
  };

  const reset = () => {
    setFile(null);
    setPreview('');
    setResult(null);
    setError('');
    setSaveError('');

    if (inputRef.current) inputRef.current.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    selectFile(e.dataTransfer.files[0]);
  };

  const handleAnalyze = async () => {
    setLoading(true);
    setResult(null);
    setError('');
    setSaveError('');

    try {
      const res = await analyzeQr(file);
      setResult(res);

      try {
        await authenticatedApi('/api/scans/', token, {
          method: 'POST',
          body: JSON.stringify({
            scan_type: 'qr',
            input_data: res.decoded,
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

  const openPicker = () => inputRef.current.click();

  return (
    <>
      <PageHeader
        icon="qr"
        title="QR Shield"
        subtitle="Check where a QR code leads, without opening it."
      />

      <div className="card">
        <div
          className={`dropzone ${dragging ? 'dragging' : ''} ${preview ? 'has-image' : ''}`}
          role="button"
          tabIndex={0}
          aria-label="Upload a QR code image"
          onClick={openPicker}
          onKeyDown={(e) =>
            (e.key === 'Enter' || e.key === ' ') &&
            (e.preventDefault(), openPicker())
          }
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          {preview ? (
            <div className={`qr-frame ${loading ? 'scanning' : ''}`}>
              <img
                src={preview}
                alt="Selected QR code preview"
                className="qr-preview"
              />
              {loading && <span className="scan-line" aria-hidden="true" />}
            </div>
          ) : (
            <>
              <span className="drop-icon">
                <Icon name="upload" size={24} />
              </span>
              <p><strong>Drag and drop</strong> a QR code image here</p>
              <p className="muted">or click to browse. PNG or JPG, up to 5 MB.</p>
            </>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg"
            hidden
            onChange={(e) => selectFile(e.target.files[0])}
          />
        </div>

        {file && <p className="muted file-name">Selected: {file.name}</p>}

        <div className="actions">
          <button
            className="btn btn-ghost"
            onClick={openPicker}
            disabled={loading}
          >
            <Icon name="upload" size={16} /> Upload image
          </button>

          <button
            className="btn btn-primary"
            disabled={!file || loading}
            onClick={handleAnalyze}
          >
            {loading ? 'Scanning...' : 'Scan QR Code'}
          </button>

          {file && (
            <button
              className="btn btn-quiet"
              onClick={reset}
              disabled={loading}
            >
              <Icon name="x" size={16} /> Reset
            </button>
          )}
        </div>

        <div className="notice warn">
          <Icon name="alert" size={16} />
          <p>QR codes can hide malicious destinations. Always verify decoded links before opening them.</p>
        </div>
      </div>

      {loading && <Spinner variant="qr" text="Reading QR code..." />}

      <ErrorMessage message={error} />
      <ErrorMessage
        message={saveError ? `Analysis completed, but saving failed: ${saveError}` : ''}
      />

      {result && (
        <RiskResult result={result}>
          <div className="card result-section">
            <h3>
              <Icon name="qr" size={18} /> Decoded Content
              <span className="chip">
                {result.type === 'url' ? 'URL' : 'Plain text'}
              </span>
            </h3>

            <p className="highlight-box">
              <code>{result.decoded}</code>
            </p>

            <p className="muted small">
              The decoded content is shown as text only and has not been opened.
            </p>

            {result.details && result.details.length > 0 && (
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
            )}
          </div>
        </RiskResult>
      )}
    </>
  );
}
