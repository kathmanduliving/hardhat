/**
 * Vector stand-in for product photography: a full-face shell tinted with the
 * product's colour. Used wherever a helmet has no `images` yet, and as the
 * homepage hero, where the shell re-tints as the visitor picks a colour.
 *
 * Drawn for a light page: a soft ground shadow instead of a glow, and a faint
 * graphite outline so white and silver shells still separate from the paper.
 */
const TINT = "stop-color 300ms ease";

export function HelmetArt({
  seed,
  hex,
  className,
  label = "Helmet illustration",
}: {
  /** Unique per instance — gradient ids must not collide in one document. */
  seed: string;
  hex: string;
  className?: string;
  label?: string;
}) {
  const shell = `shell-${seed}`;
  const visor = `visor-${seed}`;

  return (
    <svg
      viewBox="0 0 200 206"
      className={className}
      role="img"
      aria-label={label}
    >
      <defs>
        <radialGradient id={shell} cx="36%" cy="24%" r="80%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          {/* stop-color as a style, not an attribute, so the hero re-tint
              can transition — attribute changes never animate. */}
          <stop offset="40%" style={{ stopColor: hex, transition: TINT }} />
          <stop offset="78%" style={{ stopColor: hex, transition: TINT }} />
          <stop offset="100%" stopColor="#1a1a1c" stopOpacity="0.9" />
        </radialGradient>
        <linearGradient id={visor} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#23252b" />
          <stop offset="55%" stopColor="#16171b" />
          <stop offset="100%" stopColor="#0d0d10" />
        </linearGradient>
      </defs>

      {/* ground shadow */}
      <ellipse cx="100" cy="196" rx="64" ry="7" fill="#1a1a1c" opacity="0.14" />

      {/* shell */}
      <path
        d="M100 16c45 0 78 33 78 86 0 33-9 60-26 73-13 10-32 13-52 13s-39-3-52-13c-17-13-26-40-26-73 0-53 33-86 78-86Z"
        fill={`url(#${shell})`}
      />

      {/* visor opening */}
      <path
        d="M39 92c13-18 109-18 122 0 2 20-6 38-18 45H57c-12-7-20-25-18-45Z"
        fill={`url(#${visor})`}
      />
      <path
        d="M47 90c14-12 92-12 106 0 1 6-1 11-4 13-26-9-72-9-98 0-3-2-5-7-4-13Z"
        fill="#ffffff"
        opacity="0.18"
      />

      {/* chin vent */}
      <rect x="78" y="156" width="44" height="12" rx="6" fill="#1a1a1c" opacity="0.55" />
      <rect x="86" y="159" width="28" height="2" rx="1" fill="#ffffff" opacity="0.22" />

      {/* brow vents */}
      <rect x="66" y="56" width="26" height="7" rx="3.5" fill="#1a1a1c" opacity="0.42" />
      <rect x="108" y="56" width="26" height="7" rx="3.5" fill="#1a1a1c" opacity="0.42" />

      {/* outline, so pale shells hold their edge on the paper background */}
      <path
        d="M100 16c45 0 78 33 78 86 0 33-9 60-26 73-13 10-32 13-52 13s-39-3-52-13c-17-13-26-40-26-73 0-53 33-86 78-86Z"
        fill="none"
        stroke="#1a1a1c"
        strokeOpacity="0.14"
        strokeWidth="1.25"
      />
    </svg>
  );
}
