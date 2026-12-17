
import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';

import Sidebar, { NAV_ITEMS } from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

import Home from './pages/Home.jsx';
import MessageAnalyzer from './pages/MessageAnalyzer.jsx';
import QRShield from './pages/QRShield.jsx';
import UrlChecker from './pages/UrlChecker.jsx';
import About from './pages/About.jsx';
import ScanHistory from './pages/ScanHistory.jsx';
import MyReports from './pages/MyReports.jsx';
import AdminReports from './pages/AdminReports.jsx';
import ThreatIntelligence from './pages/ThreatIntelligence.jsx';

export default function App() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (pathname === '/login' || pathname === '/register') {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    );
  }

  const current =
    NAV_ITEMS.find((item) => item.to === pathname) || NAV_ITEMS[0];

  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <Sidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />

      <div className="app-main">
        <Topbar
          title={current.label}
          open={menuOpen}
          onToggle={() => setMenuOpen((open) => !open)}
        />

        <main id="main" className="page" key={pathname}>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Home />} />
              <Route path="/message-analyzer" element={<MessageAnalyzer />} />
              <Route path="/qr-shield" element={<QRShield />} />
              <Route path="/url-checker" element={<UrlChecker />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<Home />} />
              <Route path="/scan-history" element={<ScanHistory />} />
              <Route path="/my-reports" element={<MyReports />} />
              <Route
  path="/threat-intelligence"
  element={<ThreatIntelligence />}
/>
            </Route>
            <Route element={<ProtectedRoute adminOnly />}>
  <Route path="/admin/reports" element={<AdminReports />} />
</Route>
          </Routes>
        </main>

        <footer className="app-footer">
          © {new Date().getFullYear()} ScamLens · Explainable, rule-based detection · For educational purposes only.
        </footer>
      </div>
    </div>
  );
}
