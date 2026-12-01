import { useState, useRef, useEffect } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import RiskResult from '../components/RiskResult.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { analyzeQr } from '../utils/mockAnalysis.js';

export default function QRShield() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const inputRef = useRef();

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const selectFile = (f) => {
    if (!f) return;
    if (!['image/png', 'image/jpeg'].includes(f.type)) return setError('Please choose a PNG or JPG image.');
    if (f.size > 5 * 1024 * 1024) return setError('The image is too large (maximum 5 MB).');
    setError('');
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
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
    try {
      setResult(await analyzeQr(file));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader icon="▦" title="QR Shield" subtitle="Check where a QR code leads, without opening it." />
      <div className="container tool-layout">
        <div className="card">
          <div className={`dropzone ${dragging ? 'dragging' : ''}`}
            onClick={() => inputRef.current.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}>
            {preview ? (
              <img src={preview} alt="Selected QR code preview" className="qr-preview" />
            ) : (
              <>
                <span className="drop-icon">⬆</span>
                <p><strong>Drag & drop</strong> a QR code image here</p>
                <p className="muted">or click to browse (PNG or JPG, max 5 MB)</p>
              </>
            )}
            <input ref={inputRef} type="file" accept="image/png,image/jpeg" hidden onChange={(e) => selectFile(e.target.files[0])} />
          </div>
          {file && <p className="muted file-name">Selected: {file.name}</p>}
          <div className="actions">
            <button className="btn btn-primary" disabled={!file || loading} onClick={handleAnalyze}>
              {loading ? 'Analyzing...' : 'Analyze QR Code'}
            </button>
            {file && <button className="btn btn-ghost" onClick={() => { setFile(null); setPreview(''); setResult(null); setError(''); }}>Remove image</button>}
          </div>
          <div className="notice">🔒 QR destinations are never opened automatically. The image is analyzed on the server and is not stored.</div>
        </div>

        {loading && <Spinner text="Reading QR code..." />}

        <ErrorMessage message={error} />

        {result && (
          <RiskResult result={result}>
            <div className="result-section">
              <h3>Decoded Content</h3>
              <p className="highlight-box"><code>{result.decoded}</code></p>
            </div>
          </RiskResult>
        )}
      </div>
    </>
  );
}
