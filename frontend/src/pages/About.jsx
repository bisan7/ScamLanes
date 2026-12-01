import PageHeader from '../components/PageHeader.jsx';

export default function About() {
  return (
    <>
      <PageHeader icon="🛡" title="About ScamLens" subtitle="A university graduation project focused on online safety." />
      <div className="container section about">
        <div className="card">
          <h3>Our Goal</h3>
          <p>Online scams are becoming harder to recognise. ScamLens helps everyday users understand the risks of suspicious messages, URLs and QR codes before interacting with them.</p>
        </div>
        <div className="card">
          <h3>Current Status</h3>
          <p>Messages, URLs and QR codes are analyzed by a Python (FastAPI) backend using transparent, rule-based detection. Results show suspicious indicators only; they are not a guarantee of safety.</p>
        </div>
        <div className="card">
          <h3>Technology</h3>
          <p>Built with React, JavaScript, HTML, CSS and Vite.</p>
        </div>
        <div className="card">
          <h3>Disclaimer</h3>
          <p>ScamLens is an educational tool and cannot guarantee that content is safe or malicious. Always verify through official channels.</p>
        </div>
      </div>
    </>
  );
}
