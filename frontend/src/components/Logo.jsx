export default function Logo({ light = false }) {
  return (
    <span className={`logo ${light ? 'logo-light' : ''}`}>
      <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M16 2 4 7v9c0 7.5 5 12.5 12 14 7-1.5 12-6.5 12-14V7L16 2Z" fill="url(#g)" />
        <circle cx="15" cy="15" r="5" stroke="#fff" strokeWidth="2" />
        <path d="m19 19 4 4" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        <defs>
          <linearGradient id="g" x1="4" y1="2" x2="28" y2="30">
            <stop stopColor="#3b82f6" /><stop offset="1" stopColor="#1d4ed8" />
          </linearGradient>
        </defs>
      </svg>
      <span>Scam<strong>Lens</strong></span>
    </span>
  );
}
