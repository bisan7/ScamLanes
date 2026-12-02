import Icon from './Icons.jsx';

const SUMMARY = {
  High: 'Several strong scam indicators were found. Treat this content as dangerous.',
  Medium: 'Some warning signs were found. Proceed with caution.',
  Low: 'Few or no warning signs were found. This does not mean it is safe, so stay alert.',
};

// Shared result view. Uses the score and level exactly as returned by the backend.
export default function RiskResult({ result, children }) {
  const { score, level, indicators, recommendations } = result;
  const tone = level.toLowerCase();
  const R = 52;
  const C = 2 * Math.PI * R;

  return (
    <section className="result" aria-label="Analysis result">
      <div className="card result-hero">
        <div className={`gauge risk-${tone}`} role="img" aria-label={`Risk score ${score} out of 100, ${level} risk`}>
          <svg viewBox="0 0 120 120">
            <circle className="gauge-bg" cx="60" cy="60" r={R} />
            <circle className="gauge-fg" cx="60" cy="60" r={R}
              strokeDasharray={`${(score / 100) * C} ${C}`} transform="rotate(-90 60 60)" />
          </svg>
          <div className="gauge-text"><strong>{score}</strong><span>/ 100</span></div>
        </div>
        <div className="result-summary">
          <span className={`badge risk-${tone}`}>{level} Risk</span>
          <p>{SUMMARY[level]}</p>
          <div className="bar" aria-hidden="true"><i className={`risk-${tone}`} style={{ width: `${Math.min(score, 100)}%` }} /></div>
        </div>
      </div>

      <div className="disclaimer">
        <Icon name="info" size={16} />
        <p>This score counts suspicious indicators. It is not a probability, and a low score never guarantees safety.</p>
      </div>

      {children}

      <div className="result-grid">
        <div className="card result-section">
          <h3><Icon name="alert" size={18} /> Detected Indicators</h3>
          <ul className="indicator-list">{indicators.map((i) => <li key={i}>{i}</li>)}</ul>
        </div>
        <div className="card result-section">
          <h3><Icon name="shieldCheck" size={18} /> Safety Recommendations</h3>
          <ul className="reco-list">{recommendations.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
