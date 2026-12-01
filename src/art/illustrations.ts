/**
 * Card-back illustrations. One small character per deck, all in one style:
 * chunky rounded shapes, a 6px cream outline, fills from a tiny palette
 * (cream, a shade and a tint of the deck's ink, one warm accent), a face with
 * dot eyes, a little smile and blush, and a few cream sparkles.
 *
 * Every function returns a complete <svg> string (viewBox 0 0 200 200,
 * transparent background) meant to sit centered on a card back filled with
 * the deck's ink. Hand-written, no filters, no gradients, no text.
 */

export type ArtId =
  | 'friends'
  | 'fun'
  | 'deep'
  | 'dating'
  | 'origins'
  | 'work'
  | 'beliefs'
  | 'stages'
  | 'house'
  | 'taste'
  | 'money'
  | 'futures'
  | 'trivia'
  | 'hotseat'
  | 'intro';

export interface ArtPalette {
  /** The card's deck color, which fills the back behind the art. */
  ink: string;
}

export const ART_IDS: ArtId[] = [
  'friends',
  'fun',
  'deep',
  'dating',
  'origins',
  'work',
  'beliefs',
  'stages',
  'house',
  'taste',
  'money',
  'futures',
  'trivia',
  'hotseat',
  'intro',
];

const CREAM = '#fff8ee';
const EYE = '#2a1d16';
const BLUSH = '#ff8f7a';
const ACCENT = '#ffb347';

/* ── Color ───────────────────────────────────────────────── */

function rgb(hex: string): [number, number, number] {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const v = parseInt(h.slice(0, 6), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

/** Mix `a` toward `b` by `t` (0 = a, 1 = b). */
export function mix(a: string, b: string, t: number): string {
  const A = rgb(a);
  const B = rgb(b);
  return `#${A.map((v, i) => Math.round(v + ((B[i] ?? v) - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

interface Ink {
  shade: string;
  tint: string;
}

/* ── Shared pieces ───────────────────────────────────────── */

const n = (v: number) => +v.toFixed(1);

/** The outline every main shape wears. */
const outline = (body: string) =>
  `<g stroke="${CREAM}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;

type Eyes = 'open' | 'happy' | 'sleep';

interface FaceOpts {
  s?: number;
  eyes?: Eyes;
  mouth?: boolean;
  /** Widen or narrow the eye spacing. */
  spread?: number;
}

/** Dot eyes (or closed arcs), a little smile, blush. */
function face(x: number, y: number, o: FaceOpts = {}): string {
  const s = o.s ?? 1;
  const d = 13 * s * (o.spread ?? 1);
  const bx = d + 8 * s;
  const by = y + 8 * s;
  const blush = `<g fill="${BLUSH}" opacity=".65"><ellipse cx="${n(x - bx)}" cy="${n(by)}" rx="${n(6 * s)}" ry="${n(3.6 * s)}"/><ellipse cx="${n(x + bx)}" cy="${n(by)}" rx="${n(6 * s)}" ry="${n(3.6 * s)}"/></g>`;
  const eyes = o.eyes ?? 'open';
  let lines = '';
  let dots = '';
  if (eyes === 'open') {
    const r = n(4.5 * s);
    dots = `<g fill="${EYE}"><circle cx="${n(x - d)}" cy="${n(y)}" r="${r}"/><circle cx="${n(x + d)}" cy="${n(y)}" r="${r}"/></g>`;
  } else {
    const y0 = eyes === 'happy' ? y + 2 * s : y - 2 * s;
    const c = eyes === 'happy' ? -12 * s : 12 * s;
    for (const ex of [x - d, x + d]) lines += `M${n(ex - 5 * s)} ${n(y0)}q${n(5 * s)} ${n(c)} ${n(10 * s)} 0`;
  }
  if (o.mouth !== false) lines += `M${n(x - 5 * s)} ${n(y + 8 * s)}q${n(5 * s)} ${n(10 * s)} ${n(10 * s)} 0`;
  const strokes = lines
    ? `<path d="${lines}" fill="none" stroke="${EYE}" stroke-width="${n(3.5 * s)}" stroke-linecap="round"/>`
    : '';
  return blush + dots + strokes;
}

/** Four-point sparkle. */
const spark = (x: number, y: number, r = 7) =>
  `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${CREAM}"/>`;

const dot = (x: number, y: number, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${CREAM}"/>`;

/** Soft ground shadow so every subject sits on the same implied floor. */
const ground = (c: Ink, rx: number, cy = 176) =>
  `<ellipse cx="100" cy="${cy}" rx="${rx}" ry="6" fill="${c.shade}"/>`;

/* ── The deck ────────────────────────────────────────────── */

const DRAW: Record<ArtId, (c: Ink) => string> = {
  /** Two mugs clinking, foam splashing. */
  friends: (c) => {
    const mug = (eyes: Eyes) =>
      outline(
        `<path d="M-27 -16C-48 -16 -48 18 -27 18" fill="none"/>` +
          `<rect x="-27" y="-34" width="54" height="70" rx="14" fill="${c.tint}"/>` +
          `<rect x="-24" y="18" width="48" height="8" fill="${c.shade}" stroke="none"/>` +
          `<path d="M-31 -30C-35 -46 -17 -50 -10 -42C-4 -55 14 -53 16 -42C26 -49 37 -39 31 -30Z" fill="${CREAM}"/>`,
      ) + face(0, -4, { s: 0.85, eyes });
    return (
      ground(c, 64) +
      `<g transform="translate(70 122) rotate(10)">${mug('happy')}</g>` +
      `<g transform="translate(130 122) scale(-1 1) rotate(10)">${mug('open')}</g>` +
      `<g fill="${CREAM}"><circle cx="91" cy="56" r="4"/><circle cx="101" cy="46" r="5"/><circle cx="111" cy="55" r="3.5"/></g>` +
      spark(36, 62, 8) +
      spark(166, 66, 6) +
      dot(152, 40)
    );
  },

  /** A die in a party hat, mid-bounce. */
  fun: (c) =>
    ground(c, 36, 180) +
    outline(
      `<path d="M38 148q-9 -12 0 -26M24 140q-6 -8 0 -17" fill="none"/>` +
        `<g transform="translate(104 116) rotate(-12)">` +
        `<rect x="-40" y="-40" width="80" height="80" rx="18" fill="${CREAM}"/>` +
        `<path d="M-22 -40L-6 -84L20 -40Z" fill="${c.tint}"/>` +
        `<circle cx="-6" cy="-86" r="8" fill="${ACCENT}"/>` +
        `<g fill="${c.shade}" stroke="none"><circle cx="-22" cy="23" r="6"/><circle cx="22" cy="23" r="6"/><circle cx="-6" cy="-60" r="3.5"/><circle cx="4" cy="-48" r="3.5"/></g>` +
        `</g>`,
    ) +
    `<g transform="translate(104 116) rotate(-12)">${face(0, -6, { s: 0.95 })}</g>` +
    spark(160, 52, 8) +
    spark(170, 96, 5) +
    dot(46, 66),

  /** A sleepy crescent moon over a little wave. */
  deep: (c) =>
    outline(
      `<path d="M22 172q19 -16 38 0t38 0t38 0t38 0v10q0 8 -8 8h-136q-8 0 -8 -8Z" fill="${c.tint}"/>` +
        `<path d="M128 47.5A56 56 0 1 0 128 144.5A56 56 0 0 1 128 47.5Z" fill="${CREAM}"/>` +
        `<path d="M146 50h10l-10 11h10M160 30h7l-7 8h7" fill="none" stroke-width="4"/>`,
    ) +
    face(70, 96, { s: 0.85, eyes: 'sleep' }) +
    spark(40, 44, 8) +
    spark(172, 110, 6) +
    dot(150, 128),

  /** Two cherries on one stem. */
  dating: (c) =>
    ground(c, 66) +
    outline(
      `<path d="M72 104Q78 66 106 44M130 110Q122 72 106 44" fill="none"/>` +
        `<path d="M106 44Q128 20 152 34Q128 52 106 44Z" fill="${c.shade}"/>` +
        `<circle cx="70" cy="132" r="34" fill="${c.tint}"/>` +
        `<circle cx="132" cy="138" r="32" fill="${c.tint}"/>`,
    ) +
    `<g fill="${CREAM}"><ellipse cx="52" cy="114" rx="6" ry="3.5" transform="rotate(-35 52 114)"/><ellipse cx="116" cy="121" rx="5.5" ry="3.2" transform="rotate(-35 116 121)"/></g>` +
    face(72, 134, { s: 0.8, eyes: 'happy' }) +
    face(132, 140, { s: 0.8 }) +
    `<path d="M58 78C44 68 44 56 52 54C56 53 58 56 58 58C58 56 60 53 64 54C72 56 72 68 58 78Z" fill="${ACCENT}"/>` +
    spark(166, 80, 7) +
    dot(34, 92),

  /** A suitcase covered in travel stickers. */
  origins: (c) =>
    ground(c, 66, 178) +
    outline(
      `<circle cx="64" cy="166" r="7" fill="${c.shade}"/><circle cx="136" cy="166" r="7" fill="${c.shade}"/>` +
        `<path d="M80 80V66Q80 58 88 58H112Q120 58 120 66V80" fill="none"/>` +
        `<rect x="38" y="78" width="124" height="84" rx="18" fill="${c.tint}"/>` +
        `<g stroke-width="4"><circle cx="63" cy="100" r="11" fill="${ACCENT}"/>` +
        `<path d="M128 90L152 97L130 108Z" fill="${c.shade}"/>` +
        `<rect x="128" y="134" width="24" height="16" rx="3" fill="${CREAM}" transform="rotate(-12 140 142)"/></g>`,
    ) +
    face(100, 120) +
    spark(30, 58, 8) +
    spark(172, 60, 6) +
    dot(160, 36),

  /** A pencil, still drawing. */
  work: (c) =>
    outline(
      `<path d="M66 160C56 172 42 176 38 166C34 156 50 154 48 168C46 180 30 180 22 172" fill="none"/>` +
        `<g transform="translate(104 96) rotate(32)">` +
        `<path d="M-22 34L0 72L22 34Z" fill="${CREAM}"/>` +
        `<path d="M-7 60L0 72L7 60Z" fill="${c.shade}" stroke="none"/>` +
        `<path d="M-22 -56V-66Q-22 -78 -10 -78H10Q22 -78 22 -66V-56Z" fill="${CREAM}"/>` +
        `<rect x="-22" y="-44" width="44" height="80" rx="4" fill="${c.tint}"/>` +
        `<rect x="-24" y="-58" width="48" height="16" rx="4" fill="${c.shade}"/>` +
        `</g>`,
    ) +
    `<g transform="translate(104 96) rotate(32)">${face(0, -6, { s: 0.8, eyes: 'happy' })}</g>` +
    spark(42, 52, 8) +
    spark(166, 128, 6) +
    dot(170, 88),

  /** A wise little owl. */
  beliefs: (c) =>
    ground(c, 56, 178) +
    outline(
      `<path d="M54 96Q54 60 70 50L76 64Q100 56 124 64L130 50Q146 60 146 96V126Q146 164 100 164Q54 164 54 126Z" fill="${c.tint}"/>` +
        `<path d="M56 110Q72 118 70 148M144 110Q128 118 130 148" fill="none"/>` +
        `<ellipse cx="100" cy="136" rx="24" ry="19" fill="${CREAM}"/>` +
        `<path d="M100 84C92 70 62 70 62 94C62 112 86 116 100 106C114 116 138 112 138 94C138 70 108 70 100 84Z" fill="${CREAM}"/>` +
        `<path d="M92 100H108L100 113Z" fill="${ACCENT}" stroke-width="3"/>` +
        `<path d="M86 166l4 6l4 -6M106 166l4 6l4 -6" fill="none" stroke-width="4"/>`,
    ) +
    `<path d="M84 132q4 5 8 0q4 5 8 0q4 5 8 0q4 5 8 0M88 142q4 5 8 0q4 5 8 0q4 5 8 0" fill="none" stroke="${c.shade}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>` +
    face(100, 92, { s: 1.05, mouth: false, spread: 1.15 }) +
    spark(34, 62, 8) +
    spark(168, 74, 6) +
    dot(164, 40),

  /** A sprout in a pot. */
  stages: (c) =>
    ground(c, 50, 178) +
    outline(
      `<path d="M100 108V70" fill="none"/>` +
        `<path d="M100 84C92 62 66 56 56 64C64 82 84 90 100 84Z" fill="${c.tint}"/>` +
        `<path d="M100 74C108 48 138 42 150 52C142 72 118 80 100 74Z" fill="${c.tint}"/>` +
        `<path d="M64 120L72 164Q73 170 80 170H120Q127 170 128 164L136 120Z" fill="${CREAM}"/>` +
        `<rect x="56" y="104" width="88" height="20" rx="8" fill="${c.shade}"/>`,
    ) +
    `<path d="M96 81Q80 74 66 66M104 72Q122 62 140 56" fill="none" stroke="${c.shade}" stroke-width="3" stroke-linecap="round"/>` +
    face(100, 144, { s: 0.95, eyes: 'happy' }) +
    spark(40, 42, 8) +
    spark(164, 96, 6) +
    dot(42, 100),

  /** A little house with lit windows and a puff from the chimney. */
  house: (c) =>
    ground(c, 64) +
    `<g fill="${CREAM}"><circle cx="136" cy="38" r="9"/><circle cx="150" cy="26" r="6.5"/><circle cx="161" cy="17" r="4"/></g>` +
    outline(
      `<rect x="122" y="50" width="20" height="40" rx="3" fill="${c.tint}"/>` +
        `<rect x="52" y="96" width="96" height="70" rx="10" fill="${c.tint}"/>` +
        `<path d="M40 104L100 50L160 104Z" fill="${c.shade}"/>` +
        `<g stroke-width="4"><rect x="64" y="112" width="26" height="24" rx="5" fill="${ACCENT}"/><rect x="110" y="112" width="26" height="24" rx="5" fill="${ACCENT}"/></g>`,
    ) +
    `<g fill="${BLUSH}" opacity=".65"><ellipse cx="70" cy="149" rx="6" ry="3.6"/><ellipse cx="130" cy="149" rx="6" ry="3.6"/></g>` +
    `<g fill="${EYE}"><circle cx="77" cy="127" r="4.5"/><circle cx="123" cy="127" r="4.5"/></g>` +
    `<path d="M95 145q5 10 10 0" fill="none" stroke="${EYE}" stroke-width="3.5" stroke-linecap="round"/>` +
    spark(34, 60, 8) +
    dot(60, 34) +
    spark(176, 70, 5),

  /** A record that loves its own songs. */
  taste: (c) =>
    ground(c, 56, 180) +
    outline(`<circle cx="94" cy="116" r="56" fill="${c.shade}"/>`) +
    `<g fill="none" stroke="${CREAM}" stroke-width="2.5" opacity=".35"><circle cx="94" cy="116" r="46"/><circle cx="94" cy="116" r="38"/></g>` +
    `<path d="M56 96A42 42 0 0 1 74 79" fill="none" stroke="${CREAM}" stroke-width="4" stroke-linecap="round" opacity=".7"/>` +
    outline(`<circle cx="94" cy="116" r="28" fill="${CREAM}"/>`) +
    face(94, 113, { s: 0.72, eyes: 'happy' }) +
    `<g fill="${CREAM}"><ellipse cx="146" cy="70" rx="9" ry="7" transform="rotate(-20 146 70)"/><rect x="150" y="34" width="5" height="36" rx="2.5"/><path d="M150 34q16 3 17 19q-6 -9 -17 -8Z"/></g>` +
    `<g fill="${ACCENT}"><ellipse cx="168" cy="114" rx="7" ry="5.5" transform="rotate(-20 168 114)"/><rect x="171" y="86" width="4" height="28" rx="2"/></g>` +
    spark(40, 52, 8) +
    dot(32, 150),

  /** A piggy bank catching a coin. */
  money: (c) =>
    ground(c, 62, 178) +
    outline(
      `<path d="M156 112q13 -2 11 -13q-2 -8 -9 -4" fill="none"/>` +
        `<rect x="68" y="144" width="20" height="28" rx="8" fill="${c.tint}"/><rect x="112" y="144" width="20" height="28" rx="8" fill="${c.tint}"/>` +
        `<path d="M64 92C50 80 50 62 58 58C66 55 80 64 88 78Z" fill="${c.shade}"/><path d="M136 92C150 80 150 62 142 58C134 55 120 64 112 78Z" fill="${c.shade}"/>` +
        `<ellipse cx="100" cy="118" rx="58" ry="44" fill="${c.tint}"/>` +
        `<rect x="88" y="78" width="24" height="6" rx="3" fill="${c.shade}" stroke="none"/>` +
        `<ellipse cx="100" cy="128" rx="17" ry="12" fill="${CREAM}"/>` +
        `<circle cx="100" cy="42" r="15" fill="${ACCENT}"/>`,
    ) +
    `<circle cx="100" cy="42" r="7" fill="none" stroke="${mix(ACCENT, '#000000', 0.25)}" stroke-width="3"/>` +
    `<g fill="${c.shade}"><ellipse cx="94" cy="128" rx="3" ry="4.5"/><ellipse cx="106" cy="128" rx="3" ry="4.5"/></g>` +
    face(100, 108, { s: 1, mouth: false, spread: 1.2 }) +
    `<path d="M95 145q5 9 10 0" fill="none" stroke="${EYE}" stroke-width="3.5" stroke-linecap="round"/>` +
    spark(66, 34, 7) +
    dot(136, 30),

  /** A small rocket on its way somewhere. */
  futures: (c) =>
    `<g fill="${CREAM}"><circle cx="60" cy="162" r="6"/><circle cx="47" cy="174" r="4.5"/><circle cx="37" cy="184" r="3"/></g>` +
    outline(
      `<g transform="translate(108 96) rotate(35)">` +
        `<path d="M-15 26Q-12 48 0 62Q12 48 15 26Z" fill="${ACCENT}"/>` +
        `<path d="M-26 -2Q-48 8 -46 34L-24 22Z" fill="${c.tint}"/><path d="M26 -2Q48 8 46 34L24 22Z" fill="${c.tint}"/>` +
        `<path d="M0 -72C28 -52 32 -18 28 26H-28C-32 -18 -28 -52 0 -72Z" fill="${CREAM}"/>` +
        `<path d="M0 -72C10 -65 17 -57 21 -47H-21C-17 -57 -10 -65 0 -72Z" fill="${c.shade}"/>` +
        `<rect x="-26" y="6" width="52" height="10" fill="${c.shade}" stroke="none"/>` +
        `</g>`,
    ) +
    `<g transform="translate(108 96) rotate(35)">${face(0, -22, { s: 0.85 })}</g>` +
    spark(42, 50, 8) +
    spark(166, 140, 6) +
    dot(170, 40),

  /** A light bulb with a bright idea. */
  trivia: (c) =>
    ground(c, 40, 178) +
    outline(
      `<path d="M100 30V20M60.4 46.4L53.3 39.3M139.6 46.4L146.7 39.3M44 86H34M156 86H166" fill="none"/>` +
        `<path d="M90 154H110Q108 166 100 166Q92 166 90 154Z" fill="${c.shade}"/>` +
        `<rect x="82" y="140" width="36" height="14" rx="5" fill="${c.shade}"/>` +
        `<rect x="80" y="128" width="40" height="14" rx="5" fill="${c.tint}"/>` +
        `<path d="M80 130C80 118 56 110 56 86A44 44 0 1 1 144 86C144 110 120 118 120 130Z" fill="${ACCENT}"/>`,
    ) +
    `<path d="M74 70A30 30 0 0 1 92 56" fill="none" stroke="${CREAM}" stroke-width="5" stroke-linecap="round" opacity=".8"/>` +
    face(100, 90) +
    spark(38, 130, 7) +
    dot(164, 132),

  /** A slightly nervous armchair under a spotlight. Hot Seat. */
  hotseat: (c) =>
    `<path d="M82 6H118L176 180H24Z" fill="${CREAM}" opacity=".1"/>` +
    ground(c, 70, 178) +
    outline(
      `<rect x="54" y="150" width="14" height="24" rx="5" fill="${c.shade}"/><rect x="132" y="150" width="14" height="24" rx="5" fill="${c.shade}"/>` +
        `<rect x="58" y="56" width="84" height="84" rx="26" fill="${c.tint}"/>` +
        `<rect x="48" y="124" width="104" height="32" rx="12" fill="${c.shade}"/>` +
        `<rect x="34" y="98" width="30" height="60" rx="15" fill="${c.tint}"/>` +
        `<rect x="136" y="98" width="30" height="60" rx="15" fill="${c.tint}"/>` +
        `<path d="M158 50C165 60 168 65 168 70A8 8 0 0 1 152 70C152 65 154 60 158 50Z" fill="${CREAM}" stroke-width="4"/>`,
    ) +
    `<path d="M80 74h10M110 74h10" fill="none" stroke="${c.shade}" stroke-width="3.5" stroke-linecap="round"/>` +
    face(100, 94, { s: 0.95 }) +
    outline(
      `<g stroke-width="4"><path d="M18 138C25 148 28 154 28 160A10 10 0 0 1 8 160C8 154 11 148 18 138Z" fill="${ACCENT}"/>` +
        `<path d="M182 138C189 148 192 154 192 160A10 10 0 0 1 172 160C172 154 175 148 182 138Z" fill="${ACCENT}"/></g>`,
    ) +
    spark(30, 50, 8) +
    dot(40, 92) +
    spark(184, 108, 5),

  /** A candle burning late. The rules card. */
  intro: (c) =>
    `<circle cx="100" cy="64" r="34" fill="${ACCENT}" opacity=".2"/>` +
    outline(
      `<ellipse cx="100" cy="164" rx="50" ry="11" fill="${c.shade}"/>` +
        `<rect x="72" y="88" width="56" height="78" rx="10" fill="${c.tint}"/>` +
        `<path d="M72 98Q72 88 82 88H118Q128 88 128 98V108Q128 114 122 114Q116 114 116 108V102H96V114Q96 120 90 120Q84 120 84 114V102H72Z" fill="${CREAM}"/>` +
        `<path d="M100 88V78" fill="none" stroke="${c.shade}" stroke-width="4"/>` +
        `<path d="M100 34C112 50 117 60 117 68A17 17 0 0 1 83 68C83 60 88 50 100 34Z" fill="${ACCENT}"/>`,
    ) +
    `<path d="M100 54C106 62 108 66 108 70A8 8 0 0 1 92 70C92 66 94 62 100 54Z" fill="${CREAM}"/>` +
    face(100, 140, { s: 0.85, eyes: 'happy' }) +
    spark(44, 52, 7) +
    spark(158, 40, 6) +
    dot(160, 94),
};

/** Complete SVG markup for a card back's illustration. */
export function art(id: ArtId, palette: ArtPalette): string {
  const ink: Ink = {
    shade: mix(palette.ink, '#000000', 0.35),
    tint: mix(palette.ink, CREAM, 0.3),
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${DRAW[id](ink)}</svg>`;
}

/** The same illustration as a data URL, for <img> or a texture loader. */
export function artDataUrl(id: ArtId, palette: ArtPalette): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(art(id, palette))}`;
}
