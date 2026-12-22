import PageHeader from '../components/PageHeader.jsx';
import Icon from '../components/Icons.jsx';

const STEPS = [
  { n: 1, title: 'Submit', text: 'Paste a message, enter a URL, or upload a QR code image.' },
  { n: 2, title: 'Analyze', text: 'The backend applies transparent, rule-based checks. Links are never opened, and signed-in users\' results are saved to their private history.' },
  { n: 3, title: 'Review', text: 'Get a risk level, the indicators behind it, and clear next steps.' },
];

const INFO = [
  { title: 'Our Goal', text: 'Online scams are getting harder to recognise. ScamLens helps everyday users understand the risks of suspicious messages, URLs and QR codes before interacting with them.' },
  { title: 'Current Status', text: 'Messages, URLs and QR codes are analyzed by a Python (FastAPI) backend using transparent, rule-based detection. Results show suspicious indicators only.' },
  { title: 'Technology', text: 'Built with React, JavaScript, HTML, CSS and Vite on the front end, and FastAPI on the back end.' },
  { title: 'Limitations', text: 'Detection is rule-based, so it cannot catch every scam and can flag legitimate content. Domain age and blacklist checks are not performed.' },
];

export default function About() {
  return (
    <>
      <PageHeader icon="info" title="About / How It Works" subtitle="A university graduation project focused on online safety." />

      <section aria-labelledby="how-h">
        <h2 id="how-h" className="section-title">How It Works</h2>
        <div className="grid-3">
          {STEPS.map((s) => (
            <div className="card step" key={s.n}>
              <span className="step-number">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="block">
        <div className="grid-2">
          {INFO.map((i) => (
            <div className="card" key={i.title}>
              <h3 className="card-title">{i.title}</h3>
              <p className="muted">{i.text}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="disclaimer block">
        <Icon name="info" size={16} />
        <p>ScamLens is an educational tool and cannot guarantee that content is safe or malicious. Always verify through official channels.</p>
      </div>
    </>
  );
}
