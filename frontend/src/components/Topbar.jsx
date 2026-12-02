import Icon from './Icons.jsx';

export default function Topbar({ title, open, onToggle }) {
  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onToggle} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
        <Icon name={open ? 'close' : 'menu'} />
      </button>
      <span className="topbar-title">{title}</span>
      <span className="topbar-status"><i aria-hidden="true" /> Rule-based analysis</span>
    </header>
  );
}
