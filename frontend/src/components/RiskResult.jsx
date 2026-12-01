// Shared result card: gauge, level badge, indicators, recommendations and optional extra content.
export default function RiskResult({ result, children }) {
  const { score, level, indicators, recommendations } = result;
  const C = 2 * Math.PI * 52;
  return (
    <div className="result card">
      <div className="disclaimer-banner">ℹ This score reflects suspicious indicators found, not a guarantee that content is safe or malicious.</div>

      <div className="result-top">
        <div className={`gauge risk-${level.toLowerCase()}`}>
          <svg viewBox="0 0 120 120">
            <circle className="gauge-bg" cx="60" cy="60" r="52" />
            <circle className="gauge-fg" cx="60" cy="60" r="52"
              strokeDasharray={`${(score / 100) * C} ${C}`} transform="rotate(-90 60 60)" />
          </svg>
          <div className="gauge-text"><strong>{score}</strong><span>/ 100</span></div>
        </div>
        <div>
          <span className={`badge risk-${level.toLowerCase()}`}>{level} Risk</span>
          <p className="muted">
            {level === 'High' && 'Several strong scam indicators were found. Treat this content as dangerous.'}
            {level === 'Medium' && 'Some warning signs were found. Proceed with caution.'}
            {level === 'Low' && 'Few or no warning signs were found. Stay alert anyway.'}
          </p>
        </div>
      </div>

      {children}

      <div className="result-section">
        <h3>Detected Indicators</h3>
        <ul className="indicator-list">
          {indicators.map((i) => <li key={i}>{i}</li>)}
        </ul>
      </div>

      <div className="result-section">
        <h3>Safety Recommendations</h3>
        <ul className="reco-list">
          {recommendations.map((r) => <li key={r}>{r}</li>)}
        </ul>
      </div>
    </div>
  );
}
