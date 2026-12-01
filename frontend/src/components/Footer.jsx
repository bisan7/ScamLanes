import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo light />
          <p>A university graduation project that helps people recognise online scam risks before they interact with suspicious content.</p>
        </div>
        <div>
          <h4>Tools</h4>
          <Link to="/message-analyzer">Message Analyzer</Link>
          <Link to="/qr-shield">QR Shield</Link>
          <Link to="/url-checker">URL Checker</Link>
        </div>
        <div>
          <h4>Project</h4>
          <Link to="/about">About</Link>
          <span>Graduation Project {new Date().getFullYear()}</span>
          <span>Explainable, rule-based detection</span>
        </div>
      </div>
      <div className="container footer-bottom">© {new Date().getFullYear()} ScamLens. For educational purposes only.</div>
    </footer>
  );
}
