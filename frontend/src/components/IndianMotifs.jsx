import { useId } from 'react'

/**
 * 24-spoke architectural Chakra inspired by the Ashoka Pillar at Sarnath.
 * Designed with hairline stroke symmetry to harmonize with Liquid Glass & ClearPress.
 */
export function AshokaChakraMotif({ className = 'size-40', spin = true }) {
  const spokes = Array.from({ length: 24 }, (_, i) => i * 15)
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
      className={`${spin ? 'bm-chakra-spin' : ''} ${className}`}
    >
      <circle cx="100" cy="100" r="90" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
      <circle cx="100" cy="100" r="82" stroke="currentColor" strokeWidth="0.75" opacity="0.45" />
      <circle cx="100" cy="100" r="22" stroke="currentColor" strokeWidth="1.1" opacity="0.75" />
      <circle cx="100" cy="100" r="7" fill="currentColor" opacity="0.35" />
      {spokes.map((deg) => (
        <g key={deg} transform={`rotate(${deg} 100 100)`}>
          <line x1="100" y1="22" x2="100" y2="82" stroke="currentColor" strokeWidth="0.9" opacity="0.55" />
          <circle cx="100" cy="86" r="1.8" fill="currentColor" opacity="0.45" />
        </g>
      ))}
    </svg>
  )
}

/**
 * Modernist Sanchi-inspired symmetrical Lotus emblem.
 */
export function LotusMedallion({ className = 'size-4' }) {
  return (
    <svg viewBox="0 0 24 20" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
      <path d="M12 2.5C14.2 6.2 14.5 9.8 12 13.5C9.5 9.8 9.8 6.2 12 2.5Z" strokeLinejoin="round" />
      <path d="M12 13.5C15.8 12.2 18.2 9.4 19.2 6C15.8 6.4 13.5 8.8 12 13.5Z" strokeLinejoin="round" />
      <path d="M12 13.5C8.2 12.2 5.8 9.4 4.8 6C8.2 6.4 10.5 8.8 12 13.5Z" strokeLinejoin="round" />
      <path d="M4 14.5C7.2 16.5 16.8 16.5 20 14.5" strokeLinecap="round" />
      <line x1="6.5" y1="17.5" x2="17.5" y2="17.5" strokeLinecap="round" opacity="0.6" />
    </svg>
  )
}

/**
 * Subtle Mughal / Rajasthani Stepwell Jaali geometric octahedral lattice backdrop.
 * Masked cleanly so text foreground always maintains high contrast.
 */
export function JaaliLatticeLayer({ className = '' }) {
  const patId = useId().replace(/:/g, '')
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 size-full text-foreground ${className}`}
      style={{
        maskImage: 'radial-gradient(ellipse 88% 82% at 62% 38%, rgba(0,0,0,0.9) 0%, transparent 92%)',
        WebkitMaskImage: 'radial-gradient(ellipse 88% 82% at 62% 38%, rgba(0,0,0,0.9) 0%, transparent 92%)',
      }}
    >
      <defs>
        <pattern id={`jaali-${patId}`} width="48" height="48" patternUnits="userSpaceOnUse">
          <path
            d="M24 2L31 17L46 24L31 31L24 46L17 31L2 24L17 17Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.7"
          />
          <rect
            x="17"
            y="17"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.55"
            transform="rotate(45 24 24)"
          />
          <circle cx="24" cy="24" r="2.2" fill="none" stroke="currentColor" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#jaali-${patId})`} />
    </svg>
  )
}

/**
 * Refined Khadi tricolor silk hairline thread with saffron, ivory & India green tones.
 */
export function KhadiTricolorBar({ className = '' }) {
  return (
    <div className={`relative flex h-[2px] w-full overflow-hidden ${className}`} aria-hidden="true">
      <span className="h-full flex-1 bg-gradient-to-r from-transparent via-[#e06822]/70 to-[#e06822]/85" />
      <span className="h-full w-16 bg-foreground/20" />
      <span className="h-full flex-1 bg-gradient-to-r from-[#138808]/85 via-[#138808]/70 to-transparent" />
    </div>
  )
}

/**
 * Small tricolor pill dots used beside Indian masthead eyebrows.
 */
export function TricolorTriad({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 ${className}`} aria-hidden="true">
      <span className="size-1.5 rounded-full bg-[#e86f2c]" />
      <span className="size-1.5 rounded-full border border-foreground/45 bg-background" />
      <span className="size-1.5 rounded-full bg-[#138808]" />
    </span>
  )
}

/**
 * Architectural silhouette horizon across India: Himalayan ridges, Sanchi Stupa,
 * India Gate, Temple Gopuram, Taj Dome, Cable Sea-Link, and ISRO Launch Tower.
 */
export function IndiaArchitectureSkyline({ className = '' }) {
  return (
    <svg
      viewBox="0 0 1440 160"
      fill="none"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Delicate Himalayan & Deccan horizon ridge */}
      <path
        d="M0 142 L95 108 L175 126 L260 92 L345 128 L440 128 M960 130 L1080 105 L1190 124 L1310 96 L1440 132"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.55"
      />
      {/* Sanchi Stupa dome left-center */}
      <g stroke="currentColor" strokeWidth="1" opacity="0.75">
        <path d="M370 155 V132 C370 102 435 102 435 132 V155" />
        <rect x="394" y="96" width="17" height="7" />
        <line x1="402.5" y1="88" x2="402.5" y2="96" />
        <line x1="396" y1="90" x2="409" y2="90" />
      </g>
      {/* Temple Gopuram stepped silhouette */}
      <g stroke="currentColor" strokeWidth="1" opacity="0.75">
        <path d="M490 155 L505 88 H535 L550 155 M500 135 H540 M504 118 H536 M508 102 H532" />
        <circle cx="520" cy="83" r="2.5" />
      </g>
      {/* Taj Dome & Minarets */}
      <g stroke="currentColor" strokeWidth="1.05" opacity="0.85">
        <line x1="600" y1="155" x2="600" y2="82" />
        <line x1="628" y1="155" x2="628" y2="98" />
        <path d="M640 155 V116 H708 V155" />
        <path d="M652 116 C652 84 696 84 696 116" />
        <path d="M668 91 C670 81 678 81 680 91" />
        <line x1="674" y1="73" x2="674" y2="83" />
        <line x1="720" y1="155" x2="720" y2="98" />
        <line x1="748" y1="155" x2="748" y2="82" />
      </g>
      {/* India Gate central arch */}
      <g stroke="currentColor" strokeWidth="1.05" opacity="0.85">
        <rect x="802" y="88" width="56" height="67" />
        <path d="M815 155 V118 C815 104 845 104 845 118 V155" />
        <line x1="796" y1="88" x2="864" y2="88" />
        <line x1="802" y1="82" x2="858" y2="82" />
      </g>
      {/* Bandra-Worli Cable Sea Link */}
      <g stroke="currentColor" strokeWidth="1" opacity="0.75">
        <line x1="935" y1="155" x2="960" y2="74" />
        <line x1="985" y1="155" x2="960" y2="74" />
        <line x1="960" y1="74" x2="915" y2="148" />
        <line x1="960" y1="74" x2="932" y2="148" />
        <line x1="960" y1="74" x2="988" y2="148" />
        <line x1="960" y1="74" x2="1008" y2="148" />
      </g>
      {/* ISRO Sriharikota Launch Tower */}
      <g stroke="currentColor" strokeWidth="1.05" opacity="0.8">
        <rect x="1118" y="64" width="12" height="91" />
        <path d="M1118 82 L1130 96 M1130 82 L1118 96 M1118 112 L1130 126 M1130 112 L1118 126" />
        <path d="M1146 155 V95 L1153 76 L1160 95 V155" />
        <line x1="1130" y1="92" x2="1146" y2="92" />
      </g>
      <line x1="0" y1="155" x2="1440" y2="155" stroke="currentColor" strokeWidth="1" opacity="0.4" />
    </svg>
  )
}

/**
 * 12-petal Konark Sun Temple inspired radial mandala motif.
 * Designed for adaptive light/dark architectural card accents.
 */
export function KonarkMandalaMotif({ className = 'size-44', spin = true }) {
  const petals = Array.from({ length: 12 }, (_, i) => i * 30)
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
      className={`${spin ? 'bm-chakra-spin-reverse' : ''} ${className}`}
    >
      <circle cx="100" cy="100" r="94" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 5" opacity="0.55" />
      <circle cx="100" cy="100" r="76" stroke="currentColor" strokeWidth="1.1" opacity="0.5" />
      <circle cx="100" cy="100" r="34" stroke="currentColor" strokeWidth="1" opacity="0.65" />
      <circle cx="100" cy="100" r="12" fill="currentColor" opacity="0.2" />
      {petals.map((deg) => (
        <g key={deg} transform={`rotate(${deg} 100 100)`}>
          <path
            d="M100 24 Q108 48 100 66 Q92 48 100 24 Z"
            stroke="currentColor"
            strokeWidth="0.95"
            opacity="0.6"
          />
          <line x1="100" y1="6" x2="100" y2="20" stroke="currentColor" strokeWidth="0.85" opacity="0.4" />
        </g>
      ))}
    </svg>
  )
}

/**
 * Corner Rajasthani rangoli arc flourish for cards and spotlights.
 */
export function RangoliCornerFlourish({ className = '' }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={`pointer-events-none select-none ${className}`}>
      <path d="M120 0 A120 120 0 0 1 0 120" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 4" opacity="0.45" />
      <path d="M120 28 A92 92 0 0 1 28 120" stroke="currentColor" strokeWidth="1.1" opacity="0.55" />
      <path d="M120 56 A64 64 0 0 1 56 120" stroke="currentColor" strokeWidth="0.9" opacity="0.65" />
      <circle cx="72" cy="72" r="3" fill="currentColor" opacity="0.45" />
      <circle cx="94" cy="46" r="2" fill="currentColor" opacity="0.4" />
      <circle cx="46" cy="94" r="2" fill="currentColor" opacity="0.4" />
    </svg>
  )
}
