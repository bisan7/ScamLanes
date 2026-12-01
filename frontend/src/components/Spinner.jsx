export default function Spinner({ text = 'Analyzing...' }) {
  return (
    <div className="loading" role="status">
      <div className="spinner" />
      <p>{text}</p>
    </div>
  );
}
