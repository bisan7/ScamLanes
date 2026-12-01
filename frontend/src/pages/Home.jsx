import { Link } from 'react-router-dom';

const FEATURES = [
  { icon: '✉️', title: 'Message Analyzer', text: 'Paste a suspicious SMS, email or chat message and see highlighted warning signs and a risk score.', to: '/message-analyzer' },
  { icon: '▦', title: 'QR Shield', text: 'Upload a QR code image and review the risk of its destination without ever opening it.', to: '/qr-shield' },
  { icon: '🔗', title: 'URL Security Checker', text: 'Enter any link to check for common phishing patterns before you click.', to: '/url-checker' },
];
const STEPS = [
  { n: 1, title: 'Submit', text: 'Paste a message, enter a URL, or upload a QR code.' },
  { n: 2, title: 'Analyze', text: 'ScamLens looks for known scam patterns and risk signals.' },
  { n: 3, title: 'Stay Safe', text: 'Get a clear risk level and advice on what to do next.' },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <span className="pill">🛡 Online scam awareness tool</span>
          <h1>Stay Safe. Detect Scams Before They Detect You.</h1>
          <p>
            ScamLens helps you understand the risk of suspicious messages, links and QR codes
            before you interact with them, with clear explanations anyone can follow.
          </p>
          <div className="hero-actions">
            <Link to="/message-analyzer" className="btn btn-primary">Start Checking</Link>
            <Link to="/about" className="btn btn-outline">Learn More</Link>
          </div>
        </div>
      </section>

      <section className="section container">
        <h2 className="section-title">Three tools. One goal.</h2>
        <div className="grid-3">
          {FEATURES.map((f) => (
            <Link to={f.to} className="card feature-card" key={f.title}>
              <span className="feature-icon">{f.icon}</span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
              <span className="link-arrow">Open tool →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <div className="grid-3">
            {STEPS.map((s) => (
              <div className="step" key={s.n}>
                <span className="step-number">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
