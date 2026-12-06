// L'Esperit de Nadal: un petit esperit de neu amb una flama al cap.
// pct (0-100) controla quanta màgia li queda: color, flama, brillantor i cara.
export function spirit(pct = 0, cls = '') {
  const p = Math.max(0, Math.min(100, pct)) / 100;
  const gray = (1 - p).toFixed(2);
  const flame = (0.25 + p * 0.95).toFixed(2);
  const glow = (0.15 + p * 0.85).toFixed(2);
  const happy = p >= 0.55, sad = p < 0.25;
  const mouth = happy
    ? '<path d="M88 132 Q100 146 112 132" stroke="#3b2a4a" stroke-width="4" fill="none" stroke-linecap="round"/>'
    : sad
      ? '<path d="M90 140 Q100 132 110 140" stroke="#3b2a4a" stroke-width="4" fill="none" stroke-linecap="round"/>'
      : '<path d="M91 137 H109" stroke="#3b2a4a" stroke-width="4" stroke-linecap="round"/>';
  const eyes = happy
    ? '<path d="M74 114 q8 -10 16 0" stroke="#3b2a4a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M110 114 q8 -10 16 0" stroke="#3b2a4a" stroke-width="5" fill="none" stroke-linecap="round"/>'
    : `<ellipse cx="82" cy="114" rx="6" ry="${sad ? 5 : 7}" fill="#3b2a4a"/><ellipse cx="118" cy="114" rx="6" ry="${sad ? 5 : 7}" fill="#3b2a4a"/><circle cx="84" cy="111" r="2" fill="#fff"/><circle cx="120" cy="111" r="2" fill="#fff"/>`;
  const tear = sad ? '<path d="M126 124 q4 8 0 11 q-4 -3 0 -11z" fill="#9cc7ff"/>' : '';
  const sparks = [[30, 60], [170, 70], [20, 150], [182, 160], [50, 20], [150, 22]]
    .map(([x, y], i) => i / 6 < p ? `<path class="sp sp${i}" d="M${x} ${y - 7}l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#ffe08a"/>` : '').join('');
  return `<svg class="spirit ${cls}" viewBox="0 0 200 220" role="img" aria-label="L'Esperit de Nadal amb un ${Math.round(pct)}% de màgia" style="--g:${gray};--glow:${glow}">
  <defs>
    <radialGradient id="sg-halo" cx="50%" cy="55%" r="50%"><stop offset="0" stop-color="#ffd76a" stop-opacity=".9"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient>
    <radialGradient id="sg-body" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#e6efff"/><stop offset="1" stop-color="#b9c9ee"/></radialGradient>
    <linearGradient id="sg-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7a2e"/><stop offset=".55" stop-color="#ffc844"/><stop offset="1" stop-color="#fff6c2"/></linearGradient>
  </defs>
  <circle cx="100" cy="120" r="98" fill="url(#sg-halo)" opacity="var(--glow)" class="halo"/>
  <g class="body" style="filter:grayscale(var(--g))">
    <ellipse cx="100" cy="206" rx="46" ry="7" fill="#0003"/>
    <path d="M100 52 C150 52 166 100 162 140 C158 178 140 196 124 196 C118 196 114 188 108 188 C102 188 98 198 90 198 C82 198 80 188 72 188 C64 188 60 196 54 194 C40 188 36 160 38 136 C42 96 56 52 100 52Z" fill="url(#sg-body)"/>
    <path d="M60 160 q-18 -6 -24 -22" stroke="#cfdcf7" stroke-width="10" stroke-linecap="round" fill="none"/>
    <path d="M140 160 q18 -8 26 -26" stroke="#cfdcf7" stroke-width="10" stroke-linecap="round" fill="none"/>
    <path d="M58 148 C80 162 120 162 142 148 L146 160 C122 176 78 176 54 160Z" fill="#c8323a"/>
    <path d="M122 162 l10 30 l12 -4 l-8 -28z" fill="#a52630"/>
    <path d="M60 154 h80" stroke="#fff" stroke-width="3" stroke-dasharray="6 7" opacity=".7"/>
    ${eyes}
    <circle cx="70" cy="128" r="7" fill="#ff9aa8" opacity=".55"/><circle cx="130" cy="128" r="7" fill="#ff9aa8" opacity=".55"/>
    ${mouth}${tear}
    <g class="flame" style="transform-origin:100px 58px;--f:${flame};transform:scale(${flame})">
      <path d="M100 6 C112 24 122 34 118 48 C115 58 108 62 100 62 C92 62 85 58 82 48 C78 34 90 26 100 6Z" fill="url(#sg-flame)"/>
      <path d="M100 30 C106 40 110 46 107 52 C105 56 103 58 100 58 C97 58 95 56 93 52 C91 46 95 40 100 30Z" fill="#fff8d6"/>
    </g>
  </g>
  ${sparks}
</svg>`;
}
