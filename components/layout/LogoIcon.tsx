type LogoEmblemProps = {
  className?: string;
};

/** Emblème circulaire (soleil / savane) — couleurs fixes, lisible en thème clair et sombre. */
export function LogoEmblem({ className }: LogoEmblemProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <clipPath id="soleil-afrik-clip">
          <circle cx="50" cy="50" r="50" />
        </clipPath>
      </defs>
      <g clipPath="url(#soleil-afrik-clip)">
        <rect width="100" height="100" fill="#FF7A00" />
        <rect width="100" height="58" fill="#FF7A00" />
        <circle cx="50" cy="46" r="17" fill="#FFD54F" />
        <path
          d="M0 54 Q25 50 50 54 T100 54 L100 66 L0 66 Z"
          fill="#6B4423"
        />
        <path
          d="M0 64 Q30 60 50 64 T100 64 L100 78 L0 78 Z"
          fill="#C4A574"
        />
        <path
          d="M0 76 Q20 72 50 76 T100 76 L100 100 L0 100 Z"
          fill="#4A3728"
        />
      </g>
    </svg>
  );
}
