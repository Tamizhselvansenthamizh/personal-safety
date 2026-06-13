export function MapMock({ progress = 0.65 }: { progress?: number }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-navy-900">
      {/* grid */}
      <svg className="absolute inset-0 h-full w-full opacity-40" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-white/10" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      {/* abstract streets */}
      <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full">
        <g stroke="currentColor" className="text-white/15" strokeWidth="14" fill="none" strokeLinecap="round">
          <path d="M -20 120 L 420 100" />
          <path d="M -20 280 L 420 320" />
          <path d="M 80 -20 L 100 520" />
          <path d="M 280 -20 L 260 520" />
        </g>
        {/* route */}
        <path
          d="M 60 460 L 100 420 L 100 320 L 260 300 L 260 120 L 340 100"
          stroke="oklch(0.78 0.16 75)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray="6 6"
        />
        <path
          d="M 60 460 L 100 420 L 100 320 L 260 300 L 260 120 L 340 100"
          pathLength="1"
          stroke="oklch(0.78 0.16 75)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray="1"
          strokeDashoffset={1 - progress}
          style={{ filter: "drop-shadow(0 0 8px oklch(0.78 0.16 75 / 0.6))" }}
        />
        {/* start */}
        <circle cx="60" cy="460" r="6" fill="oklch(0.72 0.17 160)" />
        {/* current pulse */}
        <circle cx="260" cy="200" r="14" fill="oklch(0.78 0.16 75 / 0.25)">
          <animate attributeName="r" values="10;22;10" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="260" cy="200" r="7" fill="oklch(0.78 0.16 75)" stroke="oklch(0.16 0.03 265)" strokeWidth="3" />
        {/* end */}
        <circle cx="340" cy="100" r="6" fill="white" />
      </svg>

      {/* glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_65%_40%,oklch(0.78_0.16_75/0.18),transparent_60%)]" />
    </div>
  );
}
