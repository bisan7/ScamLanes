import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import Logo from './Logo.jsx';

const LINKS = [
  { to: '/', label: 'Dashboard', icon: '▦', end: true },
  { to: '/message-analyzer', label: 'Message Analyzer', icon: '✉' },
  { to: '/url-checker', label: 'URL Security Checker', icon: '↗' },
  { to: '/qr-shield', label: 'QR Shield', icon: '⌗' },
  { to: '/about', label: 'About / How It Works', icon: 'ⓘ' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="mobile-topbar">
        <Link to="/" onClick={() => setOpen(false)}><Logo light /></Link>
        <button className="nav-toggle" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? '×' : '☰'}
        </button>
      </header>
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <Link to="/" className="sidebar-brand" onClick={() => setOpen(false)}><Logo light /></Link>
        <div className="sidebar-caption">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {LINKS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setOpen(false)} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
              <span className="sidebar-icon" aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-status"><span className="status-dot" /> Rule-based protection<br /><small>Transparent security checks</small></div>
          <span className="sidebar-version">SCAMLENS · SECURITY TOOLKIT</span>
        </div>
      </aside>
      {open && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    </>
  );
}
