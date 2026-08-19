/**
 * SVG symbolique pour le choix du rôle (équipe / connexion humaine).
 */
export function RoleIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 180"
      className={className}
      role="img"
      aria-label="Choix du rôle"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="roleBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="hsl(var(--primary) / 0.18)" />
          <stop offset="100%" stopColor="hsl(var(--primary) / 0.02)" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="320" height="180" rx="20" fill="url(#roleBg)" />
      {/* Client */}
      <g transform="translate(56,96)">
        <circle r="20" fill="hsl(var(--primary))" />
        <circle cx="0" cy="-8" r="7" fill="hsl(var(--card))" />
        <path d="M-10 6 Q0 -4 10 6" stroke="hsl(var(--card))" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <text x="0" y="42" textAnchor="middle" fontSize="11" fontWeight="600" fill="hsl(var(--foreground))">Client</text>
      </g>
      {/* Artisan (centre, plus grand) */}
      <g transform="translate(160,84)">
        <circle r="28" fill="hsl(var(--primary))" />
        <circle cx="0" cy="-10" r="9" fill="hsl(var(--card))" />
        <path d="M-13 8 Q0 -4 13 8" stroke="hsl(var(--card))" strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* clé à molette */}
        <g transform="translate(14,-18) rotate(35)">
          <rect x="-2" y="0" width="4" height="14" rx="1" fill="hsl(var(--card))" />
          <circle cx="0" cy="-2" r="4" fill="none" stroke="hsl(var(--card))" strokeWidth="2" />
        </g>
        <text x="0" y="52" textAnchor="middle" fontSize="12" fontWeight="700" fill="hsl(var(--foreground))">Artisan</text>
      </g>
      {/* Entreprise */}
      <g transform="translate(264,96)">
        <rect x="-22" y="-20" width="44" height="38" rx="4" fill="hsl(var(--primary))" />
        <rect x="-14" y="-12" width="6" height="6" fill="hsl(var(--card))" />
        <rect x="-3" y="-12" width="6" height="6" fill="hsl(var(--card))" />
        <rect x="8" y="-12" width="6" height="6" fill="hsl(var(--card))" />
        <rect x="-14" y="0" width="6" height="6" fill="hsl(var(--card))" />
        <rect x="-3" y="0" width="6" height="6" fill="hsl(var(--card))" />
        <rect x="8" y="0" width="6" height="6" fill="hsl(var(--card))" />
        <text x="0" y="42" textAnchor="middle" fontSize="11" fontWeight="600" fill="hsl(var(--foreground))">Entreprise</text>
      </g>
      {/* Liens */}
      <path d="M76 92 Q118 60 160 84" stroke="hsl(var(--primary))" strokeWidth="1.5" fill="none" strokeDasharray="3 4" opacity="0.5" />
      <path d="M188 84 Q222 60 244 92" stroke="hsl(var(--primary))" strokeWidth="1.5" fill="none" strokeDasharray="3 4" opacity="0.5" />
    </svg>
  );
}
