// MONE - Maskot (SVG). Mood: 0 senang ... 4 panik (naik sesuai level limit)

const MASCOT_MOUTHS = [
  "M42 69 Q50 78 58 69",
  "M43 72 L57 72",
  "M42 75 Q50 68 58 75",
  "M42 76 Q50 66 58 76",
  "M42 76 Q50 66 58 76",
];

function mascot(mood, cssClass = "mas", viewBox = "0 0 100 100") {
  const m = mood === true ? 4 : +mood || 0;
  const sweat = m >= 2 ? '<path d="M76 40q5 7 0 10q-5-3 0-10z" fill="#7CC4FF"/>' : "";
  return `<svg class="${cssClass}" viewBox="${viewBox}" aria-hidden="true">
    <circle cx="50" cy="58" r="34" fill="#fff" stroke="#2B2200" stroke-width="3"/>
    <path d="M50 25V13" fill="none" stroke="#2B2200" stroke-width="3" stroke-linecap="round"/>
    <path d="M50 15Q58 4 69 9Q63 21 50 15Z" fill="#5EEAA8" stroke="#2B2200" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M50 18Q42 9 33 13Q38 22 50 18Z" fill="#5EEAA8" stroke="#2B2200" stroke-width="2.6" stroke-linejoin="round"/>
    <ellipse class="eye" cx="40" cy="58" rx="4" ry="5.5" fill="#2B2200"/>
    <ellipse class="eye" cx="60" cy="58" rx="4" ry="5.5" fill="#2B2200"/>
    <circle cx="33" cy="68" r="4.5" fill="#FF9EB8" opacity=".85"/>
    <circle cx="67" cy="68" r="4.5" fill="#FF9EB8" opacity=".85"/>
    <path d="${MASCOT_MOUTHS[m]}" fill="none" stroke="#2B2200" stroke-width="3" stroke-linecap="round"/>
    ${sweat}
  </svg>`;
}
