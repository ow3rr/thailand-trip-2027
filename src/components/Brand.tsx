export function Brand() {
  return <a href="#top" className="brand" aria-label="Island Trip — на главную">
    <svg width="48" height="44" viewBox="0 0 52 46" fill="none" aria-hidden="true">
      <circle cx="37" cy="18.2" r="7.5" fill="var(--sun)"/>
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path strokeWidth="2.8" d="M30 33C30 26 26 18 18 13"/>
        <g fill="currentColor" strokeWidth="1">
          <path d="M19 13C10 10 5 15 3 23C8 18 13 16 19 13Z"/>
          <path d="M19 13C15 6 6 6 1.5 12C9 10 12 13 19 13Z"/>
          <path d="M19 14C20 7 15 2 10 1.6C14 5 14 10 19 14Z"/>
          <path d="M18 13C19 4 25 3 31 5C25 6 24 11 18 13Z"/>
          <path d="M18 13C24 10 31 14 31 21C27 16 23 16 18 13Z"/>
          <path d="M18 14C12 15 10 20 12 26C14 20 16 19 18 14Z"/>
        </g>
        <path strokeWidth="2.7" d="M4 33Q14 27 25 32T48 32M8 40Q15 36 25 40T44 39"/>
      </g>
    </svg>
    <span lang="en">Island Trip</span>
  </a>
}

// Цифры написаны векторными штрихами, чтобы подпись оставалась чёткой при любом масштабе.
export function Year() {
  return <svg className="year" aria-hidden="true" viewBox="0 0 264 130" fill="currentColor">
    <g transform="translate(9 5) rotate(-6 122 59) skewX(-9)">
      <path d="M9 33C7 17 42-1 60 8C79 18 56 41 43 53L20 74C35 70 52 68 64 72Q69 74 66 81C44 81 25 87 11 90C6 92-1 85 1 80C3 74 30 55 42 41C51 32 61 19 55 17C48 13 21 25 17 37Q12 40 9 33Z"/>
      <path fillRule="evenodd" d="M111 8C124 8 130 23 126 41C122 62 105 93 86 91C69 90 64 71 69 54C73 37 86 15 98 9Q104 5 111 8ZM110 18C99 19 86 45 82 59C79 70 79 82 87 80C101 78 115 45 116 29C116 21 114 17 110 18Z"/>
      <path d="M130 32C131 18 165-2 182 9C202 25 160 60 143 75C162 70 180 69 187 74Q193 77 190 82C175 81 150 87 135 90C129 91 121 84 125 78C128 72 176 33 175 21C174 11 146 25 139 35Q134 41 130 32Z"/>
      <path d="M192 17C205 11 238 8 247 11C254 13 257 19 253 24C236 46 220 65 212 88C210 94 197 92 199 84C204 65 223 40 236 23C219 23 207 27 198 27C193 26 190 21 192 17Z"/>
      <path d="M5 111C39 100 149 93 208 101C224 103 236 106 233 108C201 104 119 105 69 111L17 117C12 118 3 114 5 111Z"/>
      <path d="M73 119Q129 109 186 112Q134 113 85 121Z"/>
    </g>
  </svg>
}

export function FlightDoodle() {
  return <svg className="flight-doodle" viewBox="0 0 143 46" fill="none" aria-hidden="true">
    <path d="M2 32C23 47 64 40 70 19C76 -4 39 5 55 24C68 40 103 29 116 15"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="4.3 5.1"/>
    <path fill="currentColor" d="M137 2Q142 0 140 5L132 13L135 29L131 31L125 18L118 23L117 29L115 30L113 24L107 21L109 19L115 20L121 13L108 7L111 5L127 9Z" />
  </svg>
}
