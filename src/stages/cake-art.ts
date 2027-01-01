/** Crisp vector geometry for the cake, its candles and decorations. */

export const FILLINGS = [
  { id: 'strawberry', label: 'Клубника', cream: '#ff9fb8', drip: '#e23b66' },
  { id: 'chocolate', label: 'Шоколад', cream: '#8d5a41', drip: '#4b2517' },
  { id: 'mango', label: 'Манго', cream: '#ffd262', drip: '#f4940f' },
] as const;

export type Filling = (typeof FILLINGS)[number];

/** A tier's frosting: the top ellipse edge with drops of uneven length hanging from it. */
function drips(cx: number, cy: number, rx: number, ry: number): string {
  const lengths = [14, 26, 10, 32, 17, 8, 24, 12, 29];
  const step = (rx * 2) / lengths.length;
  const edge = (x: number) => cy + ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
  let path = `M${cx - rx} ${cy}`;
  lengths.forEach((length, index) => {
    const start = cx - rx + step * index;
    const end = start + step;
    const low = edge(start + step / 2) + length;
    path +=
      ` L${start + step * 0.22} ${edge(start + step * 0.22) + 5}` +
      ` L${start + step * 0.22} ${low - 7}` +
      ` C${start + step * 0.22} ${low + 3} ${start + step * 0.78} ${low + 3} ${start + step * 0.78} ${low - 7}` +
      ` L${start + step * 0.78} ${edge(start + step * 0.78) + 5}` +
      ` L${end} ${edge(end) + 4}`;
  });
  return `${path} L${cx + rx} ${cy} A${rx} ${ry} 0 0 0 ${cx - rx} ${cy}Z`;
}

/** Side, frosting, then light laid over both so any filling colour keeps its volume. */
function tier(cx: number, top: number, bottom: number, rx: number, ry: number): string {
  const side = `M${cx - rx} ${top}V${bottom}A${rx} ${ry} 0 0 0 ${cx + rx} ${bottom}V${top}Z`;
  const drip = drips(cx, top, rx, ry);
  return `
    <path d="${side}" fill="url(#sponge)"/>
    <path class="cake__drip" d="${drip}"/>
    <path d="${side}" fill="url(#turn)"/>
    <path d="${side}" fill="url(#fall)"/>
    <ellipse class="cake__cream" cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}"/>
    <ellipse cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}" fill="url(#gloss)"/>
    <path d="M${cx - rx} ${top}A${rx} ${ry} 0 0 0 ${cx + rx} ${top}" fill="none" stroke="#fff" stroke-opacity="0.45" stroke-width="1.5"/>
  `;
}

/** A soft shadow where one surface rests on another. */
const shadow = (cx: number, cy: number, rx: number, ry: number) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#contact)"/>`;

export const CAKE_SVG = `
  <svg class="cake__art" viewBox="0 0 300 240" aria-hidden="true">
    <defs>
      <linearGradient id="sponge" x1="0" x2="1">
        <stop offset="0" stop-color="#b9c6e4"/>
        <stop offset="0.35" stop-color="#f3f6ff"/>
        <stop offset="1" stop-color="#8e9cc6"/>
      </linearGradient>
      <linearGradient id="turn" x1="0" x2="1">
        <stop offset="0" stop-color="#09142a" stop-opacity="0.42"/>
        <stop offset="0.3" stop-color="#09142a" stop-opacity="0"/>
        <stop offset="0.34" stop-color="#fff" stop-opacity="0.22"/>
        <stop offset="0.5" stop-color="#09142a" stop-opacity="0"/>
        <stop offset="1" stop-color="#09142a" stop-opacity="0.55"/>
      </linearGradient>
      <linearGradient id="fall" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0.55" stop-color="#09142a" stop-opacity="0"/>
        <stop offset="1" stop-color="#09142a" stop-opacity="0.34"/>
      </linearGradient>
      <radialGradient id="gloss" cx="0.36" cy="0.4" r="0.72">
        <stop offset="0" stop-color="#fff" stop-opacity="0.5"/>
        <stop offset="0.5" stop-color="#fff" stop-opacity="0"/>
        <stop offset="1" stop-color="#09142a" stop-opacity="0.22"/>
      </radialGradient>
      <radialGradient id="contact">
        <stop offset="0.55" stop-color="#030816" stop-opacity="0.6"/>
        <stop offset="1" stop-color="#030816" stop-opacity="0"/>
      </radialGradient>
      <!-- Uneven bands break the reflection up, as scratched ice would. -->
      <linearGradient id="ice" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="232" y2="304">
        <stop offset="0" stop-color="#fff" stop-opacity="1"/>
        <stop offset="0.16" stop-color="#fff" stop-opacity="0.4"/>
        <stop offset="0.26" stop-color="#fff" stop-opacity="0.75"/>
        <stop offset="0.44" stop-color="#fff" stop-opacity="0.2"/>
        <stop offset="0.56" stop-color="#fff" stop-opacity="0.45"/>
        <stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
      <mask id="on-ice" maskUnits="userSpaceOnUse" x="-20" y="232" width="340" height="80">
        <rect x="-20" y="232" width="340" height="80" fill="url(#ice)"/>
      </mask>
    </defs>
    <g mask="url(#on-ice)" opacity="0.34">
      <use href="#cake-solid" transform="translate(0 342) scale(1 -0.45)"/>
    </g>
    ${shadow(150, 226, 176, 28)}
    <g id="cake-solid">
      <ellipse cx="150" cy="212" rx="146" ry="24" fill="#2b4d7d"/>
      <ellipse cx="150" cy="207" rx="146" ry="23" fill="#8fb3d6"/>
      ${shadow(150, 201, 136, 27)}
      ${tier(150, 118, 196, 120, 24)}
      ${shadow(154, 118, 99, 21)}
      ${tier(150, 52, 114, 80, 17)}
    </g>
  </svg>
`;

const digit = (path: string) => `
  <path d="${path}" fill="none" stroke="#e8801a" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${path}" fill="none" stroke="#ffd27a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
`;

const flame = (x: number, y: number) => `
  <path d="M${x} ${y}v-8" stroke="#3a2a20" stroke-width="3" stroke-linecap="round"/>
  <g class="flame">
    <path d="M${x} ${y - 36}c10 12 11 17 11 20a11 11 0 0 1-22 0c0-3 1-8 11-20Z" fill="#ff9d2e"/>
    <path d="M${x} ${y - 24}c5 7 6 9 6 11a6 6 0 0 1-12 0c0-2 1-4 6-11Z" fill="#fff0ae"/>
  </g>
`;

/** Wick tips in the candles' own coordinates, used to place the smoke. */
export const WICKS = [
  { x: 35 / 130, y: 36 / 120 },
  { x: 95 / 130, y: 36 / 120 },
];

const candle = (path: string, x: number) => `<g class="candle">${digit(path)}${flame(x, 40)}</g>`;

export const CANDLES_SVG = `
  <svg viewBox="0 0 130 120" aria-hidden="true">
    ${candle('M20 59C20 39 52 39 52 58C52 74 31 87 19 108H53', 35)}
    ${candle('M110 62a16 17 0 1 1-32 0a16 17 0 1 1 32 0C110 86 102 102 86 109', 95)}
  </svg>
`;

/** A wooden match, held by the stick, with the same flame as the candles. */
export const MATCH_SVG = `
  <svg viewBox="0 0 60 120" aria-hidden="true">
    <path d="M25 49L48 114" fill="none" stroke="#c9822f" stroke-width="9" stroke-linecap="round"/>
    <path d="M25 49L48 114" fill="none" stroke="#ffd9a0" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="25" cy="49" rx="6" ry="8" transform="rotate(-19 25 49)" fill="#b8352c"/>
    ${flame(25, 46)}
  </svg>
`;

const icon = (body: string) => `<svg viewBox="0 0 40 40" aria-hidden="true">${body}</svg>`;

export const TREATS = [
  {
    label: 'Клубника',
    svg: icon(`
      <path d="M20 37C10 32 5 22 6 16c1-7 9-7 14-4 5-3 13-3 14 4 1 6-4 16-14 21Z" fill="#e8344e"/>
      <path d="M20 13l-9-7 7 1 2-5 2 5 7-1Z" fill="#46b36b"/>
      <path d="M13 19h.1M20 21h.1M27 19h.1M16 27h.1M24 27h.1M20 32h.1" stroke="#ffe6a0" stroke-width="2.4" stroke-linecap="round"/>
    `),
  },
  {
    label: 'Черника',
    svg: icon(`
      <circle cx="20" cy="21" r="15" fill="#3d4fa8"/>
      <circle cx="14" cy="15" r="5" fill="#8d9df0" opacity="0.7"/>
      <path d="M20 17l2 4 4 1-4 2-2 4-2-4-4-2 4-1Z" fill="#1a2157"/>
    `),
  },
  {
    label: 'Малина',
    svg: icon(`
      <g fill="#d92b6b" stroke="#8f1745" stroke-width="1">
        <circle cx="14" cy="15" r="6"/><circle cx="26" cy="15" r="6"/><circle cx="20" cy="19" r="6"/>
        <circle cx="10" cy="23" r="6"/><circle cx="30" cy="23" r="6"/><circle cx="16" cy="27" r="6"/>
        <circle cx="24" cy="27" r="6"/><circle cx="20" cy="32" r="5"/>
      </g>
      <path d="M20 10V4" stroke="#46b36b" stroke-width="3" stroke-linecap="round"/>
    `),
  },
  {
    label: 'Зефир',
    svg: icon(`
      <rect x="6" y="11" width="28" height="22" rx="9" fill="#ffd7e4"/>
      <ellipse cx="20" cy="15" rx="12" ry="5" fill="#fff4f8"/>
    `),
  },
  {
    label: 'Конфета',
    svg: icon(`
      <path d="M12 20L2 12v16ZM28 20l10-8v16Z" fill="#8a5cf0"/>
      <circle cx="20" cy="20" r="11" fill="#43d9a0"/>
      <path d="M14 14c8 2 10 8 9 16M20 9c6 3 10 8 10 13" fill="none" stroke="#e9fff6" stroke-width="3" stroke-linecap="round"/>
    `),
  },
] as const;
