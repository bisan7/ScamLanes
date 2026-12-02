// variant="qr" shows a scanning animation; default is a ring loader.
export default function Spinner({ text = 'Analyzing...', variant = 'ring' }) {
  return (
    <div className="loading card" role="status" aria-live="polite">
      {variant === 'qr' ? (
        <div className="scan-box" aria-hidden="true"><span className="scan-line" /></div>
      ) : (
        <div className="spinner" aria-hidden="true" />
      )}
      <p>{text}</p>
    </div>
  );
}
