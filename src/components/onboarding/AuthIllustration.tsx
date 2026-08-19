/**
 * SVG symbolique pour l'étape de connexion (clé + bouclier = accès sécurisé).
 */
export function AuthIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 180"
      className={className}
      role="img"
      aria-label="Connexion sécurisée"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="authBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="hsl(var(--primary) / 0.18)" />
          <stop offset="100%" stopColor="hsl(var(--primary) / 0.02)" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="320" height="180" rx="20" fill="url(#authBg)" />
      {/* Bouclier */}
      <g transform="translate(160,90)">
        <path
          d="M0 -52 L42 -36 L42 0 Q42 38 0 56 Q-42 38 -42 0 L-42 -36 Z"
          fill="hsl(var(--primary))"
        />
        <path
          d="M0 -42 L34 -28 L34 -2 Q34 30 0 46 Q-34 30 -34 -2 L-34 -28 Z"
          fill="hsl(var(--card))"
        />
        {/* Cadenas */}
        <g transform="translate(0,4)">
          <path
            d="M-10 -8 Q-10 -20 0 -20 Q10 -20 10 -8"
            stroke="hsl(var(--primary))"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          <rect x="-13" y="-8" width="26" height="20" rx="3" fill="hsl(var(--primary))" />
          <circle cx="0" cy="0" r="2.5" fill="hsl(var(--card))" />
          <rect x="-1" y="0" width="2" height="6" fill="hsl(var(--card))" />
        </g>
      </g>
      {/* Étincelles */}
      <circle cx="56" cy="42" r="3" fill="hsl(var(--primary))" opacity="0.6" />
      <circle cx="270" cy="56" r="2.5" fill="hsl(var(--primary))" opacity="0.5" />
      <circle cx="44" cy="140" r="2" fill="hsl(var(--primary))" opacity="0.5" />
      <circle cx="280" cy="138" r="3" fill="hsl(var(--primary))" opacity="0.6" />
    </svg>
  );
}
