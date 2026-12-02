import Icon from './Icons.jsx';

export default function ErrorMessage({ message }) {
  if (!message) return null;
  return (
    <div className="error-box" role="alert">
      <Icon name="alert" size={18} />
      <span>{message}</span>
    </div>
  );
}
