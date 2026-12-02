import { NavLink, Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import Icon from './Icons.jsx';

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: 'dashboard' },
  { to: '/message-analyzer', label: 'Message Analyzer', icon: 'message' },
  { to: '/url-checker', label: 'URL Security Checker', icon: 'link' },
  { to: '/qr-shield', label: 'QR Shield', icon: 'qr' },
  { to: '/about', label: 'About / How It Works', icon: 'info' },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      <div className={`sidebar-backdrop ${open ? 'show' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Primary">
        <Link to="/" className="sidebar-brand" onClick={onClose}><Logo /></Link>
        <nav className="sidebar-nav">
          <span className="sidebar-label">Navigation</span>
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end onClick={onClose}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <Icon name="lock" size={16} />
          <p>Links are never opened. Submitted content is not stored.</p>
        </div>
      </aside>
    </>
  );
}
