/** The bar's outline and how strongly it is tinted. Kept free of React so the readability test can use it. */
export const BAR_HEIGHT = 54;
/** How far the hump rises above the rest of the bar. */
export const RISE = 24;
const CORNER = 24;

/** The hump, measured as a circle: the native blur can only be cut into simple shapes. */
export const HUMP_RADIUS = 41;
export const BAR_CORNER = CORNER;

/** The top edge: rounded corners, and a hump that follows the circle. */
export function edgePath(w: number) {
  const c = w / 2;
  const y = RISE;
  return [
    `M0 ${y + CORNER} Q0 ${y} ${CORNER} ${y} H${c - 50}`,
    `C${c - 39} ${y} ${c - 36} ${y - 5} ${c - 28} ${y - 13} C${c - 20} ${y - 21} ${c - 10} 0 ${c} 0`,
    `C${c + 10} 0 ${c + 20} ${y - 21} ${c + 28} ${y - 13} C${c + 36} ${y - 5} ${c + 39} ${y} ${c + 50} ${y}`,
    `H${w - CORNER} Q${w} ${y} ${w} ${y + CORNER}`,
  ].join(' ');
}

export const barPath = (w: number, h: number) => `${edgePath(w)} V${h} H0 Z`;

/** How strongly the glass is tinted, top to bottom. It deepens towards the labels, which need it to stay readable. */
export const TINT = {
  /** Over a real blur. */
  blurred: [0.6, 0.88],
  /** Without a blur the page behind stays sharp, so less of it may show. */
  clear: [0.86, 0.96],
} as const;

/** The ink at this strength is used for the tabs that are not open. */
export const RESTING = 0.92;
