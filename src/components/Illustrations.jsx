import React from 'react';

export function ReadingIllustration({ className = 'w-full h-auto' }) {
  return (
    <svg
      viewBox="0 0 420 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Warm sunlit arch */}
      <path
        d="M50 265C50 155 120 65 210 65C300 65 370 155 370 265H50Z"
        fill="#FFB000"
        fillOpacity="0.18"
      />
      <circle cx="322" cy="74" r="24" fill="#FFB000" />
      <circle cx="322" cy="74" r="34" stroke="#FFB000" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 6" />

      {/* Bookshelf base */}
      <rect x="44" y="256" width="332" height="14" rx="7" fill="#1F1A24" />
      <rect x="64" y="218" width="22" height="38" rx="3" fill="#C8102E" />
      <rect x="89" y="210" width="18" height="46" rx="3" fill="#0F7C8C" />
      <rect x="110" y="224" width="20" height="32" rx="3" fill="#FFB000" />

      {/* Child 1 (left, reading seated) */}
      <circle cx="176" cy="148" r="20" fill="#8F0A20" />
      <path d="M158 144C158 130 194 130 194 144" fill="#1F1A24" />
      <path
        d="M148 256C148 206 158 176 176 176C194 176 204 206 204 256H148Z"
        fill="#C8102E"
      />
      {/* Open book held by Child 1 */}
      <path d="M146 196L176 204L206 196V228L176 236L146 228V196Z" fill="#FFFBF5" stroke="#1F1A24" strokeWidth="2.5" />
      <line x1="176" y1="204" x2="176" y2="236" stroke="#1F1A24" strokeWidth="2" />

      {/* Child 2 (right, curious learner with glasses) */}
      <circle cx="256" cy="138" r="21" fill="#0F7C8C" />
      <path d="M236 135C236 118 276 118 276 135" fill="#1F1A24" />
      <circle cx="249" cy="140" r="5" stroke="#FFFBF5" strokeWidth="2" />
      <circle cx="263" cy="140" r="5" stroke="#FFFBF5" strokeWidth="2" />
      <path
        d="M226 256C226 198 238 168 256 168C274 168 286 198 286 256H226Z"
        fill="#0F7C8C"
      />
      <rect x="234" y="196" width="44" height="32" rx="4" fill="#FFB000" stroke="#1F1A24" strokeWidth="2.5" />
      <line x1="256" y1="196" x2="256" y2="228" stroke="#1F1A24" strokeWidth="2" />

      {/* Floating stars & knowledge sparks */}
      <path d="M210 96L214 106L224 110L214 114L210 124L206 114L196 110L206 106L210 96Z" fill="#C8102E" />
      <circle cx="118" cy="126" r="5" fill="#0F7C8C" />
      <circle cx="312" cy="164" r="6" fill="#C8102E" />
    </svg>
  );
}

export function ArtsIllustration({ className = 'w-full h-auto' }) {
  return (
    <svg
      viewBox="0 0 360 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="20" y="20" width="320" height="200" rx="24" fill="#FFFBF5" />
      <circle cx="282" cy="68" r="36" fill="#FFB000" fillOpacity="0.25" />

      {/* Easel */}
      <line x1="120" y1="62" x2="88" y2="206" stroke="#1F1A24" strokeWidth="5" strokeLinecap="round" />
      <line x1="120" y1="62" x2="152" y2="206" stroke="#1F1A24" strokeWidth="5" strokeLinecap="round" />
      <rect x="78" y="72" width="84" height="68" rx="6" fill="#FFFFFF" stroke="#1F1A24" strokeWidth="3" />
      {/* Painting inside easel */}
      <circle cx="106" cy="96" r="10" fill="#FFB000" />
      <path d="M84 132L108 106L128 124L142 110L156 132H84Z" fill="#0F7C8C" />

      {/* Child painting */}
      <circle cx="212" cy="98" r="18" fill="#8F0A20" />
      <path d="M188 206C188 156 196 124 212 124C228 124 236 156 236 206H188Z" fill="#C8102E" />
      {/* Brush */}
      <line x1="192" y1="146" x2="148" y2="112" stroke="#1F1A24" strokeWidth="4" strokeLinecap="round" />
      <circle cx="146" cy="110" r="5" fill="#FFB000" />

      {/* Music notes & palette */}
      <path d="M276 112V152" stroke="#0F7C8C" strokeWidth="4" strokeLinecap="round" />
      <circle cx="268" cy="154" r="8" fill="#0F7C8C" />
      <path d="M276 112L302 104V142" stroke="#0F7C8C" strokeWidth="4" strokeLinecap="round" />
      <circle cx="294" cy="144" r="8" fill="#C8102E" />
    </svg>
  );
}

export function SportsIllustration({ className = 'w-full h-auto' }) {
  return (
    <svg
      viewBox="0 0 360 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="20" y="20" width="320" height="200" rx="24" fill="#FFFBF5" />
      {/* Track curves */}
      <path d="M40 194C110 170 250 170 320 194" stroke="#0F7C8C" strokeWidth="6" strokeLinecap="round" />
      <path d="M55 208C120 188 240 188 305 208" stroke="#FFB000" strokeWidth="4" strokeLinecap="round" strokeDasharray="8 8" />

      {/* Runner child */}
      <circle cx="152" cy="84" r="17" fill="#1F1A24" />
      <path d="M138 110L166 116L154 156L128 148L138 110Z" fill="#0F7C8C" />
      <path d="M154 156L178 184" stroke="#1F1A24" strokeWidth="6" strokeLinecap="round" />
      <path d="M132 148L112 182" stroke="#1F1A24" strokeWidth="6" strokeLinecap="round" />

      {/* Football */}
      <circle cx="256" cy="154" r="22" fill="#FFFFFF" stroke="#1F1A24" strokeWidth="3" />
      <polygon points="256,142 266,150 262,162 250,162 246,150" fill="#C8102E" />

      {/* Badminton shuttle */}
      <path d="M266 64L286 84L276 92L260 72L266 64Z" fill="#FFB000" stroke="#1F1A24" strokeWidth="2" />
      <circle cx="262" cy="66" r="6" fill="#C8102E" />
    </svg>
  );
}

export function GamesIllustration({ className = 'w-full h-auto' }) {
  return (
    <svg
      viewBox="0 0 360 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Palm-leaf / Thirukkural scroll */}
      <rect x="44" y="44" width="170" height="124" rx="14" fill="#FFFBF5" stroke="#1F1A24" strokeWidth="3" />
      <line x1="68" y1="78" x2="188" y2="78" stroke="#C8102E" strokeWidth="5" strokeLinecap="round" />
      <line x1="68" y1="102" x2="170" y2="102" stroke="#1F1A24" strokeWidth="4" strokeLinecap="round" />
      <line x1="68" y1="126" x2="182" y2="126" stroke="#0F7C8C" strokeWidth="4" strokeLinecap="round" />
      <circle cx="68" cy="148" r="6" fill="#FFB000" />
      <circle cx="88" cy="148" r="6" fill="#C8102E" />
      <circle cx="108" cy="148" r="6" fill="#0F7C8C" />

      {/* Trophy */}
      <path d="M248 64H304V104C304 120 292 132 276 132C260 132 248 120 248 104V64Z" fill="#FFB000" stroke="#1F1A24" strokeWidth="3" />
      <rect x="270" y="132" width="12" height="24" fill="#1F1A24" />
      <rect x="254" y="156" width="44" height="12" rx="4" fill="#C8102E" />
      <path d="M276 80L280 90L290 92L282 99L284 109L276 104L268 109L270 99L262 92L272 90L276 80Z" fill="#FFFBF5" />
    </svg>
  );
}
