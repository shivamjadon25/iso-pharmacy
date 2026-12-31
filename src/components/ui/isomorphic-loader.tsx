"use client";

/**
 * Animated Isomorphic / IsoPharmacy "omo" eyes loading indicator.
 * Features smoothly looking pupils, gentle blink, and the signature red medical + badge.
 */
export function IsomorphicEyesLoader({
  label = "Loading...",
  size = "md",
  className = "",
}: {
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const scale = size === "sm" ? 0.55 : size === "lg" ? 1.15 : 0.85;

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${className}`}
      role="status"
      aria-live="polite"
    >
      <div style={{ transform: `scale(${scale})`, transformOrigin: "center" }}>
        <svg
          width="148"
          height="92"
          viewBox="0 0 148 92"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible"
        >
          <defs>
            <linearGradient id="isoYellow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffd84d" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <filter id="softShadow" x="-10%" y="-10%" width="120%" height="130%">
              <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#073431" floodOpacity="0.12" />
            </filter>
          </defs>

          <g filter="url(#softShadow)">
            {/* Center rounded yellow "m" bridge */}
            <path
              d="M42 54 C42 30, 74 26, 74 44 C74 26, 106 30, 106 54"
              stroke="url(#isoYellow)"
              strokeWidth="12"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M74 37 L74 52"
              stroke="url(#isoYellow)"
              strokeWidth="11"
              strokeLinecap="round"
            />

            {/* Tiny red medical + badge perched on top */}
            <g>
              <circle cx="74" cy="18" r="12" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
              <rect x="71.5" y="12" width="5" height="12" rx="1.5" fill="#ef4444" />
              <rect x="68" y="15.5" width="12" height="5" rx="1.5" fill="#ef4444" />
            </g>

            {/* Left eye ring */}
            <circle cx="32" cy="54" r="22" fill="url(#isoYellow)" />
            <circle cx="32" cy="54" r="15.5" fill="#ffffff" />

            {/* Right eye ring */}
            <circle cx="116" cy="54" r="22" fill="url(#isoYellow)" />
            <circle cx="116" cy="54" r="15.5" fill="#ffffff" />

            {/* Animated pupils */}
            <g className="iso-eyes-look">
              <circle cx="32" cy="54" r="8.2" fill="#0f172a" />
              <circle cx="35" cy="50.8" r="2.6" fill="#ffffff" />
              <circle cx="116" cy="54" r="8.2" fill="#0f172a" />
              <circle cx="119" cy="50.8" r="2.6" fill="#ffffff" />
            </g>

            {/* Happy yellow smile curve */}
            <path
              d="M55 71 Q74 87 93 71"
              stroke="url(#isoYellow)"
              strokeWidth="9.5"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </svg>
      </div>
      {label && (
        <span className="text-xs font-medium tracking-wide text-[#073431]/70">
          {label}
        </span>
      )}
    </div>
  );
}

/**
 * Full-screen subtle blurred backdrop with animated Isomorphic eyes loader
 * for any async operation taking time.
 */
export function IsomorphicEyesOverlay({
  open,
  label = "Working on it...",
}: {
  open: boolean;
  label?: string;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#f4fbf9]/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      <div className="rounded-3xl border border-emerald-950/5 bg-white/90 px-8 py-6 shadow-xl">
        <IsomorphicEyesLoader label={label} size="md" />
      </div>
    </div>
  );
}
