import { Link } from 'react-router-dom';
import Icon from '../components/Icons.jsx';

const TOOLS = [
  { icon: 'message', title: 'Message Analyzer', text: 'Paste a suspicious SMS, email or chat message. See the risky phrases highlighted and why they matter.', to: '/message-analyzer', action: 'Analyze a message' },
  { icon: 'link', title: 'URL Security Checker', text: 'Inspect a link for phishing patterns such as odd domains, missing HTTPS and sensitive keywords.', to: '/url-checker', action: 'Check a URL' },
  { icon: 'qr', title: 'QR Shield', text: 'Upload a QR code image and review where it leads before you ever open the destination.', to: '/qr-shield', action: 'Scan a QR code' },
];

const TOOLKIT = [
  { icon: 'eye', title: 'Transparent by design', text: 'Every result lists the exact indicators that were found, so you can see why content looks suspicious.' },
  { icon: 'lock', title: 'Nothing is opened', text: 'Links and QR destinations are inspected as text only. They are never visited or fetched.' },
  { icon: 'shieldCheck', title: 'Indicators, not verdicts', text: 'A score reflects warning signs found. It never guarantees that something is safe.' },
];

const TIPS = [
  { icon: 'clock', text: 'Urgency is a pressure tactic. Real organizations rarely demand action within hours.' },
  { icon: 'key', text: 'Never share passwords, OTP codes or card details through a message or link.' },
  { icon: 'link', text: 'Type official website addresses yourself instead of following links in messages.' },
  { icon: 'qr', text: 'Treat QR codes in public places with care. A sticker can cover the original code.' },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <span className="eyebrow">ScamLens Security Platform</span>
        <h1>Stay Ahead of Digital Threats.</h1>
        <p>Analyze suspicious messages, inspect URLs, and scan QR codes with transparent security checks.</p>
        <div className="hero-actions">
          <Link to="/message-analyzer" className="btn btn-primary">Start Checking <Icon name="arrow" size={16} /></Link>
          <Link to="/about" className="btn btn-ghost">How it works</Link>
        </div>
      </section>

      <section aria-labelledby="tools-h">
        <h2 id="tools-h" className="sr-only">Security tools</h2>
        <div className="grid-3">
          {TOOLS.map((t) => (
            <Link to={t.to} className="card feature-card" key={t.title}>
              <span className="feature-icon"><Icon name={t.icon} size={22} /></span>
              <h3>{t.title}</h3>
              <p>{t.text}</p>
              <span className="link-arrow">{t.action} <Icon name="arrow" size={16} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="block" aria-labelledby="kit-h">
        <h2 id="kit-h" className="section-title">Your Digital Safety Toolkit</h2>
        <p className="section-sub">Three tools that explain what they find and never pretend to know more than they do.</p>
        <div className="grid-3">
          {TOOLKIT.map((k) => (
            <div className="toolkit-item" key={k.title}>
              <Icon name={k.icon} size={20} />
              <h3>{k.title}</h3>
              <p>{k.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="block" aria-labelledby="tips-h">
        <h2 id="tips-h" className="section-title">Security Awareness</h2>
        <div className="card tips">
          {TIPS.map((t) => (
            <div className="tip" key={t.text}>
              <span className="tip-icon"><Icon name={t.icon} size={18} /></span>
              <p>{t.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
