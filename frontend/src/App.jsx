import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Sidebar, { NAV_ITEMS } from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import Home from './pages/Home.jsx';
import MessageAnalyzer from './pages/MessageAnalyzer.jsx';
import QRShield from './pages/QRShield.jsx';
import UrlChecker from './pages/UrlChecker.jsx';
import About from './pages/About.jsx';

export default function App() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const current = NAV_ITEMS.find((i) => i.to === pathname) || NAV_ITEMS[0];

  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">Skip to content</a>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="app-main">
        <Topbar title={current.label} open={menuOpen} onToggle={() => setMenuOpen((o) => !o)} />
        <main id="main" className="page" key={pathname}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/message-analyzer" element={<MessageAnalyzer />} />
            <Route path="/qr-shield" element={<QRShield />} />
            <Route path="/url-checker" element={<UrlChecker />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <footer className="app-footer">
          © {new Date().getFullYear()} ScamLens · Explainable, rule-based detection · For educational purposes only.
        </footer>
      </div>
    </div>
  );
}
