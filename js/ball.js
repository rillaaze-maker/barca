// توپول — توپِ فوتبالِ دست‌کشیده، هم‌خانواده‌ی شعله‌ی فانوس:
// جوهرِ سیاه، هر خط دو بار کشیده می‌شود (یک بار کم‌رنگ و لرزان‌تر)، رنگ کمی جابه‌جا مثلِ چاپِ دستی.
// همه‌ی چهره‌ها کشیده می‌شوند و CSS یکی را نشان می‌دهد؛ واکنش‌ها فقط کلاس عوض می‌کنند.

function rng(seed) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296 - 0.5; };
}
const cache = new Map();
export function shaky(svg, amt, salt = '') {
  const key = amt + salt + svg;
  if (cache.has(key)) return cache.get(key);
  const r = rng(salt + svg);
  const out = svg.replace(/ d="([^"]+)"/g, (m, d) => ' d="' + d.replace(/-?\d*\.?\d+/g, (n) => {
    const v = Math.round((parseFloat(n) + r() * 2 * amt) * 100) / 100;
    return v < 0 ? String(v) : ' ' + v;
  }) + '"');
  cache.set(key, out);
  return out;
}
const jd = (d, amt, salt) => shaky(` d="${d}"`, amt, salt).slice(4, -1);

const CX = 40, CY = 46;
const BALL = 'M40.6 16.1c16.4.3 29.6 13.6 29.3 30.2-.3 16.5-13.7 29.6-30.1 29.4C23.4 75.5 10.1 62 10.3 45.6 10.5 29.2 24 15.8 40.6 16.1z';

// پنج وصله‌ی پنج‌ضلعی دورِ صورت، و درزهای بینشان
const rad = Math.PI / 180;
const pentPts = (a) => {
  const px = CX + 23.5 * Math.cos(a * rad), py = CY + 23.5 * Math.sin(a * rad);
  return [0, 1, 2, 3, 4].map((k) => [px + 7.4 * Math.cos((a + 72 * k) * rad), py + 7.4 * Math.sin((a + 72 * k) * rad)]);
};
const ANG = [-90, -18, 54, 126, 198];
const PENTS = ANG.map(pentPts);
const f = (n) => n.toFixed(1);
const PATCHES = PENTS.map((pts) => 'M' + pts.map((p) => f(p[0]) + ' ' + f(p[1])).join('L') + 'z').join('');
const SEAMS = PENTS.map((a, i) => {
  const b = PENTS[(i + 1) % 5];
  let best = null;
  for (const p of a) for (const q of b) {
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (!best || d < best.d) best = { p, q, d };
  }
  return `M${f(best.p[0])} ${f(best.p[1])}L${f(best.q[0])} ${f(best.q[1])}`;
}).join('');

const B_MAIN = jd(BALL, 0.3, 'main');
const B_GHOST = jd(BALL, 0.75, 'ghost');
const B_FILL = jd(BALL, 0.8, 'fill');
const P_FILL = jd(PATCHES, 0.25, 'pf');
const P_LINE = jd(PATCHES + SEAMS, 0.22, 'pl');
const P_GHOST = jd(PATCHES + SEAMS, 0.5, 'pg');

const EYES = '<g class="eyes"><circle cx="35" cy="46.6" r="1.8"/><circle cx="45" cy="46.6" r="1.8"/></g>';
const FACES = {
  calm: EYES + '<path fill="none" d="M37.6 52.2c1.6 1.2 3.3 1.2 4.9 0"/>',
  happy: '<path fill="none" d="M32.8 47.6c1.1-1.9 3.1-1.9 4.2 0M43 47.6c1.1-1.9 3.1-1.9 4.2 0M36.9 51.2c1.9 2.4 4.3 2.4 6.2 0"/>',
  wow: '<g class="eyes"><circle cx="35" cy="46.2" r="2.1"/><circle cx="45" cy="46.2" r="2.1"/></g><ellipse cx="40" cy="53" rx="1.7" ry="2.1"/>',
  tender: '<path fill="none" d="M33 46.4c1.3 1.1 2.8 1.1 4 0M43 46.4c1.3 1.1 2.8 1.1 4 0M38.2 51.6c1.2.8 2.4.8 3.6 0"/>',
  wink: '<circle cx="35" cy="46.6" r="1.8"/><path fill="none" d="M43 47c1.3-.9 2.7-.9 4 0M37 51.6c2 1.3 4.3 1.1 6-.8"/>',
  sleepy: '<path fill="none" d="M33 47c1.3.8 2.7.8 4 0M43 47c1.3.8 2.7.8 4 0M38.4 52.2h3.2"/><text class="zz" x="62" y="22">z</text><text class="zz z2" x="68" y="13">z</text>',
  // اخمِ بامزه: ابروهای کج، لبِ آویزون
  angry: '<path fill="none" d="M31.8 42.4l5.2 2.4M48.2 42.4L43 44.8M37.2 54c1.8-1.5 3.8-1.5 5.6 0"/><g class="eyes"><circle cx="35.4" cy="47.2" r="1.8"/><circle cx="44.6" cy="47.2" r="1.8"/></g>',
};
// شعله‌ی فانوس، که وقتِ «عصبانیت» روی سرِ توپول روشن می‌شه
const FLAME = 'M40.3 12.6c3.6 9.4 16.4 20.7 16.6 38.1.2 13.5-7.4 23.7-16.8 23.8-9.6.1-17.3-9.6-17.2-22.6.1-9.4 4.4-15.8 8.3-21.3.4 4.6 1.6 8.2 4 10.4-.9-10.6 2.2-19.8 5.1-28.4z';
const FIRE = `<g transform="translate(17.6 -23.4) scale(.56)"><g class="fire">
    <path fill="var(--flame)" stroke="none" d="${jd(FLAME, 0.9, 'fill')}" transform="translate(2.6 2)"/>
    <path fill="none" stroke="var(--ink)" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" d="${jd(FLAME, 0.3, 'main')}"/>
    <g class="ghost"><path fill="none" stroke="var(--ink)" stroke-width="2.2" d="${jd(FLAME, 0.8, 'ghost')}"/></g>
  </g></g>`;
// شالِ هوادار، برای کارتِ آخر (رنگ‌ها از --s1 و --s2)
const SCARF = jd('M13.8 58.6c8.4 4.9 17.4 7.2 26.4 7.1 9-.1 17.8-2.5 25.8-7.3l1.4 7.6c-8.3 5-17.4 7.6-27 7.7-9.6.1-18.8-2.4-27.6-7.5z', 0.2, 'scarf');
const TAIL = jd('M51.6 69.4l5-1 3.6 13.4-5.8 1.4z', 0.2, 'tail');

let uid = 0;
export function ball(mood = 'calm', cls = '', opts = {}) {
  const id = 'bc' + (++uid);
  const faces = Object.entries(FACES).map(([k, v]) => `<g class="face f-${k}">${v}</g>`).join('');
  const blink = (2 + Math.random() * 4).toFixed(2);
  const scarf = opts.scarf ? `<g class="scarf">
      <defs><pattern id="${id}s" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(12)"><rect width="3.5" height="7" fill="var(--s1)"/><rect x="3.5" width="3.5" height="7" fill="var(--s2)"/></pattern></defs>
      <path fill="url(#${id}s)" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round" d="${TAIL}"/>
      <path fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linecap="round" d="M55.4 83.2l.4 2.4M57.6 82.7l.5 2.4M59.7 82.2l.5 2.3"/>
      <path fill="url(#${id}s)" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round" d="${SCARF}"/>
    </g>` : '';
  return `<svg class="ball ${cls} m-${mood}" viewBox="0 0 80 90" aria-hidden="true" style="--blink-delay:${blink}s">
  <path class="shadow" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linecap="round" d="M27.4 81.6c4.6-.6 9.4-.4 13.9-.5 2.5-.1 4.8 0 7.2.4"/>
  <g class="bg"><g class="body">
    <defs><clipPath id="${id}"><path d="${BALL}"/></clipPath></defs>
    <path class="fill" fill="var(--ball)" d="${B_FILL}"/>
    <g clip-path="url(#${id})"><g class="pat">
      <path class="patch" fill="var(--patch)" d="${P_FILL}"/>
      <g fill="none" stroke="var(--ink)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${P_LINE}"/><g class="ghost"><path d="${P_GHOST}"/></g></g>
    </g></g>
    <g fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${B_MAIN}"/><g class="ghost"><path d="${B_GHOST}"/></g></g>
    <g class="facebox" fill="var(--ink)" stroke="var(--ink)" stroke-width="1.5" stroke-linecap="round">${faces}</g>
    ${FIRE}
    ${scarf}
  </g></g>
</svg>`;
}

// واکنش‌ها — کوتاه، با پیش‌بینی، کش و فشردگی، و نشستنِ آروم
const MOODS = Object.keys(FACES);
const DUR = { hop: 620, nod: 450, giggle: 650, tender: 1300, sleepy: 1800, roll: 700, spin: 900, fire: 1700 };
const FACE = { hop: 'happy', nod: 'happy', giggle: 'wink', tender: 'tender', sleepy: 'sleepy', roll: 'wow', spin: 'wow', fire: 'angry' };
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function react(svg, kind, hold = 1300) {
  if (!svg || !DUR[kind]) return;
  if (!svg._base) svg._base = MOODS.find((m) => svg.classList.contains('m-' + m)) || 'calm';
  MOODS.forEach((m) => svg.classList.remove('m-' + m));
  svg.classList.add('m-' + FACE[kind]);
  if (!reduced()) {
    Object.keys(DUR).forEach((k) => svg.classList.remove('r-' + k));
    void svg.getBoundingClientRect();
    svg.classList.add('r-' + kind);
    if (kind === 'hop' || kind === 'giggle') sparks(svg);
    if (kind === 'fire') { sparks(svg, 'ember', 200); setTimeout(() => sparks(svg, 'puff', 0), 1350); }
  }
  clearTimeout(svg._t);
  svg._t = setTimeout(() => {
    svg.classList.remove('r-' + kind, 'm-' + FACE[kind]);
    svg.classList.add('m-' + svg._base);
  }, Math.max(DUR[kind], hold));
}

export function sparks(svg, kind = 'dot', delay = 120) {
  const host = svg.parentElement;
  host.classList.add('spark-host');
  [-16, 0, 16].forEach((dx, i) => {
    const s = document.createElement('i');
    s.className = 'spark ' + kind;
    s.style.setProperty('--dx', dx + 'px');
    s.style.animationDelay = (delay + i * 60) + 'ms';
    host.appendChild(s);
    setTimeout(() => s.remove(), 1200);
  });
}
