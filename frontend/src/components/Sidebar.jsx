
import { NavLink, Link, useNavigate } from 'react-router-dom';
import Logo from './Logo.jsx';
import Icon from './Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: 'dashboard' },
  { to: '/message-analyzer', label: 'Message Analyzer', icon: 'message' },
  { to: '/url-checker', label: 'URL Security Checker', icon: 'link' },
  { to: '/qr-shield', label: 'QR Shield', icon: 'qr' },
  { to: '/scan-history', label: 'Scan History', icon: 'history' },
  { to: '/my-reports', label: 'My Reports', icon: 'file-text' },
  { to: '/threat-intelligence', label: 'Threat Intelligence', icon: 'shield-check' },
  { to: '/admin/reports', label: 'Admin Reports', icon: 'shield' },
  { to: '/about', label: 'About / How It Works', icon: 'info' },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const visibleNavItems = NAV_ITEMS.filter(
  (item) => item.to !== '/admin/reports' || user?.role === 'admin'
);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    onClose();
    navigate('/login', { replace: true });
  }

  return (
    <>
      <div
        className={`sidebar-backdrop ${open ? 'show' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`sidebar ${open ? 'open' : ''}`}
        aria-label="Primary"
      >
        <Link to="/" className="sidebar-brand" onClick={onClose}>
          <Logo />
        </Link>

        <nav className="sidebar-nav">
          <span className="sidebar-label">Navigation</span>

          {visibleNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              onClick={onClose}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-foot">
          <Icon name="lock" size={16} />
          <p>Links are never opened. Your scan history is private to your account.</p>
        </div>

        <div className="sidebar-account">
          <div className="sidebar-user">
            <strong>{user?.username || 'User'}</strong>
            <span>{user?.role || 'user'}</span>
          </div>

          <button
            type="button"
            className="btn btn-quiet sidebar-logout"
            onClick={handleLogout}
          >
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
