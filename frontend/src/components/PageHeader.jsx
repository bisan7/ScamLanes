import Icon from './Icons.jsx';

export default function PageHeader({ icon, title, subtitle }) {
  return (
    <header className="page-header">
      {icon && <span className="page-header-icon"><Icon name={icon} size={22} /></span>}
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </header>
  );
}
