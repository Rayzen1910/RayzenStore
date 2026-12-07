function svgDataUri(svg) {
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg.trim());
}

export const DEFAULT_ICON = svgDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0A315B"/>
        <stop offset="100%" stop-color="#131314"/>
      </linearGradient>
      <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#A8C7FA"/>
        <stop offset="100%" stop-color="#81C995"/>
      </linearGradient>
    </defs>
    <rect width="256" height="256" rx="48" fill="url(#bg)"/>
    <circle cx="128" cy="128" r="76" fill="none" stroke="#2E3035" stroke-width="10"/>
    <circle cx="128" cy="128" r="76" fill="none" stroke="url(#ring)" stroke-width="10" stroke-dasharray="310 170" stroke-linecap="round"/>
    <circle cx="128" cy="128" r="42" fill="none" stroke="#A8C7FA" stroke-opacity="0.35" stroke-width="4" stroke-dasharray="10 10"/>
    <circle cx="128" cy="128" r="22" fill="#A8C7FA"/>
    <circle cx="182" cy="74" r="14" fill="#81C995"/>
    <circle cx="74" cy="182" r="10" fill="#FFB4AB"/>
  </svg>
`);

export const DEFAULT_BANNER = svgDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
    <defs>
      <radialGradient id="glow" cx="65%" cy="40%" r="60%">
        <stop offset="0%" stop-color="#0A315B" stop-opacity="0.95"/>
        <stop offset="55%" stop-color="#1E1F22" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="#131314"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#glow)"/>
    <g opacity="0.22" stroke="#A8C7FA" stroke-width="1.5" fill="none">
      <circle cx="860" cy="320" r="120"/>
      <circle cx="860" cy="320" r="210"/>
      <circle cx="860" cy="320" r="300"/>
      <circle cx="860" cy="320" r="390"/>
    </g>
    <circle cx="860" cy="320" r="210" fill="none" stroke="#A8C7FA" stroke-width="6" stroke-dasharray="420 280" stroke-linecap="round"/>
    <circle cx="860" cy="320" r="48" fill="#A8C7FA" opacity="0.9"/>
    <circle cx="1010" cy="172" r="18" fill="#81C995"/>
    <circle cx="675" cy="420" r="15" fill="#FFB4AB"/>
  </svg>
`);

const SCREENSHOT_PORTRAIT_1 = svgDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 640">
    <rect width="360" height="640" fill="#131314"/>
    <rect x="20" y="24" width="320" height="44" rx="22" fill="#1E1F22" stroke="#2E3035"/>
    <text x="40" y="51" fill="#A8C7FA" font-family="sans-serif" font-size="14" font-weight="700">SCORE 1,420</text>
    <text x="255" y="51" fill="#81C995" font-family="sans-serif" font-size="14" font-weight="700">x3 COMBO</text>
    <circle cx="180" cy="330" r="125" fill="none" stroke="#2E3035" stroke-width="14"/>
    <circle cx="180" cy="330" r="76" fill="none" stroke="#263142" stroke-width="10"/>
    <circle cx="180" cy="330" r="28" fill="#0A315B" stroke="#A8C7FA" stroke-width="3"/>
    <circle cx="180" cy="205" r="14" fill="#A8C7FA"/>
    <circle cx="288" cy="390" r="12" fill="#81C995"/>
    <circle cx="72" cy="270" r="12" fill="#FFB4AB"/>
    <rect x="70" y="546" width="220" height="48" rx="24" fill="#A8C7FA"/>
    <text x="180" y="576" text-anchor="middle" fill="#041E49" font-family="sans-serif" font-size="15" font-weight="700">TAP TO FLIP LANE</text>
  </svg>
`);

const SCREENSHOT_LANDSCAPE = svgDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
    <rect width="640" height="360" fill="#131314"/>
    <rect x="20" y="20" width="600" height="320" rx="20" fill="#1E1F22" stroke="#2E3035"/>
    <circle cx="320" cy="180" r="110" fill="none" stroke="#2E3035" stroke-width="12"/>
    <circle cx="320" cy="180" r="68" fill="none" stroke="#0A315B" stroke-width="10"/>
    <circle cx="320" cy="180" r="24" fill="#A8C7FA"/>
    <circle cx="430" cy="180" r="13" fill="#A8C7FA"/>
    <circle cx="242" cy="102" r="11" fill="#81C995"/>
    <circle cx="395" cy="255" r="12" fill="#FFB4AB"/>
    <text x="44" y="58" fill="#E5E2E3" font-family="sans-serif" font-size="16" font-weight="700">ORBIT DASH • WIDESCREEN ARENA</text>
    <text x="44" y="80" fill="#A8ABB4" font-family="sans-serif" font-size="12">Wave 07 • 60 FPS Native Canvas</text>
  </svg>
`);

const SCREENSHOT_PORTRAIT_2 = svgDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 640">
    <rect width="360" height="640" fill="#131314"/>
    <text x="28" y="56" fill="#E5E2E3" font-family="sans-serif" font-size="20" font-weight="700">Orbital Hangar</text>
    <text x="28" y="80" fill="#A8ABB4" font-family="sans-serif" font-size="13">Select your core trail</text>
    <rect x="28" y="108" width="304" height="110" rx="18" fill="#1E1F22" stroke="#A8C7FA" stroke-width="2"/>
    <circle cx="80" cy="163" r="24" fill="#A8C7FA"/>
    <text x="122" y="156" fill="#E5E2E3" font-family="sans-serif" font-size="16" font-weight="700">Pastel Pulse</text>
    <text x="122" y="180" fill="#81C995" font-family="sans-serif" font-size="13">Equipped</text>
    <rect x="28" y="236" width="304" height="110" rx="18" fill="#1E1F22" stroke="#2E3035"/>
    <circle cx="80" cy="291" r="24" fill="#81C995"/>
    <text x="122" y="284" fill="#E5E2E3" font-family="sans-serif" font-size="16" font-weight="700">Emerald Ion</text>
    <text x="122" y="308" fill="#A8ABB4" font-family="sans-serif" font-size="13">Unlocked at 500 pts</text>
  </svg>
`);

export const DEFAULT_APPS = [
  {
    id: 'orbit-dash',
    name: 'Orbit Dash',
    developer: 'Rayzen Studio',
    category: 'Games',
    media: ['web', 'apk'],
    vercelUrl: 'https://orbit-dash.vercel.app',
    githubUrl: 'https://github.com/Rayzen1910/RayzenStore',
    apkUrl: '',
    apkSize: '11.8 MB',
    version: '1.4.0',
    iconUrl: DEFAULT_ICON,
    bannerUrl: DEFAULT_BANNER,
    screenshots: [
      { url: SCREENSHOT_PORTRAIT_1, ratio: '9:16', name: 'portrait_gameplay.svg' },
      { url: SCREENSHOT_LANDSCAPE, ratio: '16:9', name: 'widescreen_arena.svg' },
      { url: SCREENSHOT_PORTRAIT_2, ratio: '9:16', name: 'orbital_hangar.svg' },
    ],
    isFeatured: true,
    description:
      'Orbit Dash is a fast-paced one-tap arcade runner built by Rayzen Studio. Switch between inner and outer orbital rings in real time, collect cyan energy cores, and survive escalating speed waves at 60 FPS.',
    createdAt: 1733550000000,
    isBuiltInDemo: true,
  },
];
