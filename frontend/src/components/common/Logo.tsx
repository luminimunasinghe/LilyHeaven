import { Link } from 'react-router-dom';

export function LilyMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="#CFE3B8" />
      <g fill="#F6EEE1">
        {[0, 72, 144, 216, 288].map((r) => (
          <ellipse key={r} cx="32" cy="20" rx="8" ry="14" transform={`rotate(${r} 32 32)`} />
        ))}
      </g>
      <circle cx="32" cy="32" r="5" fill="#3F6B63" />
    </svg>
  );
}

export default function Logo({ to = '/', subtitle }: { to?: string; subtitle?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2.5" aria-label="Lily Heaven home">
      <LilyMark />
      <span className="leading-tight">
        <span className="block font-display text-xl font-semibold text-ink">Lily Heaven</span>
        {subtitle && <span className="block text-xs text-ink-soft">{subtitle}</span>}
      </span>
    </Link>
  );
}
