export default function QuboLogo({
  size = 36,
  textColor = "#f8fafc",
  showText = true,
}: {
  size?: number;
  textColor?: string;
  showText?: boolean;
}) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <defs>
          <linearGradient
            id="quboLogoGrad"
            x1="6"
            y1="6"
            x2="58"
            y2="58"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#quboLogoGrad)" />
        <rect
          x="16"
          y="16"
          width="13"
          height="13"
          rx="3.5"
          stroke="#FFFFFF"
          strokeWidth="3.2"
        />
        <rect
          x="35"
          y="16"
          width="13"
          height="13"
          rx="3.5"
          stroke="#FFFFFF"
          strokeWidth="3.2"
        />
        <rect
          x="16"
          y="35"
          width="13"
          height="13"
          rx="3.5"
          stroke="#FFFFFF"
          strokeWidth="3.2"
        />
        <path
          d="M35 35H48V48H35V35Z"
          fill="#FFFFFF"
          fillOpacity="0.22"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M43 43L51 51"
          stroke="#FFFFFF"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
      </svg>
      {showText && (
        <span
          style={{
            fontSize: Math.max(17, Math.round(size * 0.52)),
            fontWeight: 700,
            letterSpacing: "-0.025em",
            color: textColor,
          }}
        >
          Qubo Labs
        </span>
      )}
    </span>
  );
}
