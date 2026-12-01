export default function PageHeader({ icon, title, subtitle }) {
  return (
    <section className="page-header">
      <div className="container">
        <span className="page-header-icon">{icon}</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </section>
  );
}
