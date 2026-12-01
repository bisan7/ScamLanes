import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import MessageAnalyzer from './pages/MessageAnalyzer.jsx';
import QRShield from './pages/QRShield.jsx';
import UrlChecker from './pages/UrlChecker.jsx';
import About from './pages/About.jsx';

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/message-analyzer" element={<MessageAnalyzer />} />
          <Route path="/qr-shield" element={<QRShield />} />
          <Route path="/url-checker" element={<UrlChecker />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
