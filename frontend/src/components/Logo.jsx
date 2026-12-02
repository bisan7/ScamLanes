export default function Logo() {
  return (
    <span className="logo">
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M16 2.5 4.5 7v8.5c0 7 4.8 11.7 11.5 13.5 6.7-1.8 11.5-6.5 11.5-13.5V7L16 2.5Z" fill="#3B1024" stroke="#852747" strokeWidth="1.2" />
        <circle cx="15" cy="14.5" r="4.6" stroke="#D6A0AE" strokeWidth="1.8" />
        <path d="m18.4 18 3.6 3.6" stroke="#D6A0AE" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span className="logo-text">Scam<strong>Lens</strong></span>
    </span>
  );
}
