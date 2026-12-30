/** Moves the app's blue to another colour while keeping its lightness, so whatever was readable stays readable. Works in OKLCH. */
type Rgb = [number, number, number];

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

function toOklch([r, g, b]: Rgb) {
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.hypot(a, bb), h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 };
}

function toRgb(l: number, c: number, h: number): Rgb {
  const [a, b] = [c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)];
  const p = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const q = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const r = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    toGamma(4.0767416621 * p - 3.3077115913 * q + 0.2309699292 * r),
    toGamma(-1.2684380046 * p + 2.6097574011 * q - 0.3413193965 * r),
    toGamma(-0.0041960863 * p - 0.7034186147 * q + 1.707614701 * r),
  ];
}

const fits = (rgb: Rgb) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);

/** The colour itself, or the strongest one of the same lightness and hue that a screen can show. */
function clamped(l: number, c: number, h: number): Rgb {
  if (fits(toRgb(l, c, h))) return toRgb(l, c, h);
  let [low, high] = [0, c];
  for (let i = 0; i < 18; i++) {
    const middle = (low + high) / 2;
    if (fits(toRgb(l, middle, h))) low = middle;
    else high = middle;
  }
  return toRgb(l, low, h);
}

export interface Recipe {
  /** Degrees around the colour wheel, away from blue. */
  turn: number;
  /** Takes the colour out altogether. */
  grey?: boolean;
  /** Lightness kept by the strong, dark blues of panels and buttons. Below 1 they become deeper. */
  depth?: number;
  /** Lightness of the strong, light blues that mark what is selected on dark pages. */
  lift?: number;
}

/** Only blues change. Gold, red and the warm paper stay as they are. Takes `#RRGGBB` and `rgba(r,g,b,a)`. */
export function recolor(color: string, { turn, grey, depth = 1, lift }: Recipe): string {
  const channels = color.startsWith('#') ? [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)) : (color.match(/[\d.]+/g) ?? []).map(Number);
  const [r = 0, g = 0, b = 0, alpha] = channels;
  const { l, c, h } = toOklch([r / 255, g / 255, b / 255]);
  if (c < 0.002 || h < 230 || h > 295) return color;
  const lightness = c < 0.08 ? l : l < 0.7 ? l * depth : (lift ?? l);
  const next = clamped(lightness, grey ? 0 : c, h + turn).map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255));
  if (!color.startsWith('#')) return `rgba(${next.join(',')},${alpha ?? 1})`;
  return `#${next.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

/** A `#RRGGBB` colour, part see-through. */
export const fade = (hex: string, alpha: number) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',')},${alpha})`;
