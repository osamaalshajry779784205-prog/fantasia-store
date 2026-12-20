/**
 * DEMO placeholder artwork. Generates lightweight inline SVG illustrations so the demo
 * has no third-party/stock images. Every image has fixed intrinsic dimensions (no CLS).
 */
const SHAPES = {
  bottle: (c, a) => `
    <rect x="262" y="120" width="76" height="60" rx="8" fill="${a}"/>
    <rect x="280" y="180" width="40" height="30" fill="${a}" opacity=".8"/>
    <rect x="170" y="210" width="260" height="290" rx="48" fill="${c}"/>
    <rect x="195" y="235" width="40" height="230" rx="20" fill="#fff" opacity=".18"/>
    <rect x="215" y="330" width="170" height="70" rx="6" fill="#fff" opacity=".85"/>`,
  jar: (c, a) => `
    <rect x="170" y="210" width="260" height="70" rx="14" fill="${a}"/>
    <rect x="160" y="275" width="280" height="200" rx="40" fill="${c}"/>
    <rect x="215" y="335" width="170" height="70" rx="6" fill="#fff" opacity=".85"/>`,
  tube: (c, a) => `
    <rect x="255" y="110" width="90" height="70" rx="10" fill="${a}"/>
    <path d="M230 180 h140 l30 330 h-200 z" fill="${c}"/>
    <rect x="240" y="320" width="120" height="70" rx="6" fill="#fff" opacity=".85"/>`,
  lipstick: (c, a) => `
    <path d="M265 150 l70 -30 v110 h-70 z" fill="${c}"/>
    <rect x="250" y="230" width="100" height="70" rx="6" fill="${a}"/>
    <rect x="235" y="300" width="130" height="200" rx="12" fill="#2b2230"/>`,
  compact: (c, a) => `
    <ellipse cx="300" cy="330" rx="180" ry="180" fill="${a}"/>
    <ellipse cx="300" cy="330" rx="145" ry="145" fill="${c}"/>
    <ellipse cx="250" cy="280" rx="40" ry="25" fill="#fff" opacity=".25"/>`,
  box: (c, a) => `
    <rect x="140" y="230" width="320" height="250" rx="10" fill="${c}"/>
    <rect x="125" y="190" width="350" height="60" rx="8" fill="${c}" opacity=".9"/>
    <rect x="280" y="190" width="40" height="290" fill="${a}"/>
    <path d="M300 190 c-60 -70 -110 -20 -60 0 z M300 190 c60 -70 110 -20 60 0 z" fill="${a}"/>`,
};

export function makeImage({ shape = 'bottle', color = '#c9a96e', accent = '#3d2b3d', bg = '#f6efe7' } = {}) {
  const draw = SHAPES[shape] ?? SHAPES.bottle;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="${bg}"/><circle cx="300" cy="320" r="230" fill="#fff" opacity=".45"/>${draw(color, accent)}<text x="300" y="570" font-family="sans-serif" font-size="22" text-anchor="middle" fill="#7a6a72" opacity=".8">DEMO IMAGE</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function makeBanner({ from = '#3d2b3d', to = '#8a5a6e', accent = '#c9a96e' } = {}) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="600" viewBox="0 0 1600 600"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="1600" height="600" fill="url(#g)"/><circle cx="1250" cy="300" r="220" fill="${accent}" opacity=".25"/><circle cx="1330" cy="220" r="120" fill="#fff" opacity=".12"/><circle cx="250" cy="520" r="160" fill="#fff" opacity=".06"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
