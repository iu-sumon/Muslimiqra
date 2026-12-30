import type { ComponentType, ReactNode } from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';

import type { LucideIcon } from '@/components/common/icons';

const SIZE = 36;
const SOFT = 0.28;

interface Ink {
  ink: string;
}
export type MenuIcon = ComponentType<Ink>;

function Drawing({ ink, children }: Ink & { children: ReactNode }) {
  return (
    <Svg width={SIZE} height={SIZE} viewBox="0 0 48 48">
      <G fill="none" stroke={ink} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </G>
    </Svg>
  );
}

/** One of the app's line icons, in the colour of the drawings below. */
export const lineIcon = (Icon: LucideIcon) =>
  function InkIcon({ ink }: Ink) {
    return <Icon size={28} color={ink} strokeWidth={1.8} />;
  };

/** An open book on its stand. */
export const QuranIcon = ({ ink }: Ink) => (
  <Drawing ink={ink}>
    <Path d="M24 13 C19.5 9 12.5 8 5.5 9.5 V27.5 C12.5 26 19.5 27 24 31 C28.5 27 35.5 26 42.5 27.5 V9.5 C35.5 8 28.5 9 24 13 Z" fill={ink} fillOpacity={SOFT} />
    <Path d="M24 13 V31 M11 15.5 C14 15.3 16.6 16 18.8 17.2 M11 21 C14 20.8 16.6 21.5 18.8 22.7 M37 15.5 C34 15.3 31.4 16 29.2 17.2 M37 21 C34 20.8 31.4 21.5 29.2 22.7 M11 32.5 L31 42 M37 32.5 L17 42" />
  </Drawing>
);

/** A calendar page with a clock. */
export const PrayerIcon = ({ ink }: Ink) => (
  <Drawing ink={ink}>
    <Path d="M24.5 39 H11 A4 4 0 0 1 7 35 V13 A4 4 0 0 1 11 9 H33 A4 4 0 0 1 37 13 V22" />
    <Path d="M7 18 V13 A4 4 0 0 1 11 9 H33 A4 4 0 0 1 37 13 V18 Z" fill={ink} fillOpacity={SOFT} />
    <Path d="M15 5.5 V12 M29 5.5 V12 M14 25 H18 M14 31.5 H18" />
    <Circle cx={33.5} cy={34} r={8.8} fill={ink} fillOpacity={SOFT} />
    <Path d="M33.5 29.3 V34.2 L36.8 36.4" />
  </Drawing>
);

/** A compass that points to the Kaaba. */
export const QiblaIcon = ({ ink }: Ink) => (
  <Drawing ink={ink}>
    <Circle cx={24} cy={26} r={17.5} />
    <Path d="M24 1.8 L28.6 10 H19.4 Z" fill={ink} />
    <Path d="M24 16.5 L32 20 V31.5 L24 35.5 L16 31.5 V20 Z" fill={ink} fillOpacity={SOFT} strokeWidth={2} />
    <Path d="M16 20 L24 23.8 L32 20 M24 23.8 V35.5" strokeWidth={2} />
    <Path d="M10.5 26 H11.5 M36.5 26 H37.5 M24 39.4 V39.5" />
  </Drawing>
);

/** A ring of beads, open where the tassel hangs. */
const BEADS = Array.from({ length: 13 }, (_, i) => {
  const angle = ((i * 360) / 13 + 118) * (Math.PI / 180);
  return { x: 27.5 + 14.5 * Math.cos(angle), y: 18 + 13 * Math.sin(angle) };
});

/** A string of beads with its tassel. */
export const TasbihIcon = ({ ink }: Ink) => (
  <Drawing ink={ink}>
    <G fill={ink} stroke="none">
      {BEADS.map((b) => (
        <Circle key={b.x} cx={b.x} cy={b.y} r={2.75} />
      ))}
      <Circle cx={16.4} cy={33.4} r={2.2} />
    </G>
    <Path d="M20 30.5 L13.6 35.4 M13.8 35.2 C10.6 37 7.6 39.6 5 43.6 M13.8 35.2 C12.4 38.2 11.4 41 11 44.6 M13.8 35.2 C14.8 38.4 15.8 40.6 17.2 43.6" strokeWidth={2.2} />
  </Drawing>
);

/** Two open hands, raised. */
export const DuaIcon = ({ ink }: Ink) => (
  <Drawing ink={ink}>
    {[1, -1].map((side) => (
      <G key={side} transform={side === 1 ? undefined : 'translate(48 0) scale(-1 1)'}>
        <Path
          d="M22 41.5 V25 C22 22.4 21.4 20.4 20.6 18 L17.4 8.6 C16.6 6.4 13.6 7.2 14.2 9.6 L16.4 18.6 L11.8 9.8 C10.6 7.6 7.8 9 8.8 11.4 L13 21.4 L7.8 15.2 C6.2 13.4 3.8 15.4 5.2 17.4 L11.4 27 C12.6 29 12.8 30.4 12.8 32.6 V41.5"
          fill={ink}
          fillOpacity={SOFT}
        />
        <Path d="M12.8 41.5 H22" />
      </G>
    ))}
  </Drawing>
);

/** The name of Allah, traced letter by letter from the app's Quran font, so it looks the same on every device. */
const ALLAH =
  'M18.5 35.6Q19.1 35.6 19.4 36.8Q19.7 38.1 19.4 39.3Q19.1 40.6 18.5 40.6Q14.4 41.0 13.4 36.1Q13.4 35.9 13.4 35.8Q11.8 38.1 11.0 38.3Q6.7 39.0 4.5 37.5Q3.7 36.9 4.1 35.7Q5.0 32.9 7.4 31.0Q9.9 28.9 12.6 28.3L12.5 26.0Q12.5 25.6 13.3 23.9Q13.7 23.0 13.9 22.5Q14.2 22.0 14.2 21.9Q14.8 21.1 14.9 22.6Q14.9 22.8 14.9 23.7Q14.9 24.6 15.0 26.1Q15.0 27.6 15.1 28.9Q15.1 30.3 15.3 31.6Q15.6 34.3 16.8 35.1Q17.4 35.6 18.5 35.6ZM12.6 30.6Q12.2 30.7 11.5 31.0Q10.8 31.3 10.0 31.7Q8.2 32.5 7.8 33.5Q8.5 34.0 11.1 33.9Q12.4 33.8 12.9 33.3Q12.9 33.0 12.8 32.4Q12.7 31.7 12.6 30.6ZM29.7 35.1Q30.6 35.3 30.9 36.6Q31.2 38.0 30.9 39.3Q30.6 40.6 30.2 40.6Q28.2 40.7 26.8 39.4Q25.5 38.3 24.1 35.7Q23.4 37.4 22.8 38.4Q22.2 39.5 21.6 39.8Q20.3 40.5 18.6 40.6Q17.4 40.7 16.9 39.3Q16.3 38.0 16.6 36.8Q17.0 35.6 18.5 35.6Q22.0 35.6 23.0 33.2Q23.0 33.2 22.9 32.6Q22.9 32.1 22.7 31.1L21.6 25.6Q21.3 24.0 21.1 22.8Q20.9 21.7 20.8 21.1Q20.7 19.8 21.0 19.3L22.4 17.1Q22.9 16.5 23.2 17.7Q23.3 18.0 23.4 18.9Q23.5 19.8 23.7 21.2Q25.3 31.0 26.4 32.9Q27.6 34.9 29.7 35.1ZM30.5 17.8L32.9 29.0Q33.1 30.3 33.3 31.2Q33.5 32.0 33.5 32.5Q33.6 33.0 33.6 33.6Q33.6 34.2 33.5 34.9Q32.9 40.6 30.1 40.6Q28.6 40.6 27.7 38.6Q26.8 36.6 27.5 35.7Q28.3 34.8 29.4 35.1Q30.6 35.4 31.4 35.0Q31.3 34.4 31.0 32.9Q30.7 31.3 30.1 28.9Q29.0 24.1 28.4 20.7Q28.2 19.4 29.7 17.3Q30.2 16.5 30.5 17.8ZM40.8 8.5Q41.8 6.1 42.1 8.4L43.2 20.2Q45.0 36.1 42.8 40.3Q42.4 40.9 42.2 40.6Q42.0 40.4 42.0 39.8Q42.1 35.8 41.5 30.7Q41.5 30.5 40.4 21.6L39.4 12.9Q39.3 11.9 39.6 11.3Z';
export const NamesIcon = ({ ink }: Ink) => (
  <Drawing ink={ink}>
    <Path d={ALLAH} fill={ink} stroke="none" />
  </Drawing>
);

/** Five columns under one roof. */
export const PillarsIcon = ({ ink }: Ink) => (
  <Drawing ink={ink}>
    <Path d="M24 5.5 L42 15 H6 Z" fill={ink} fillOpacity={SOFT} />
    <Path d="M9.5 20.5 V35.5 M16.7 20.5 V35.5 M24 20.5 V35.5 M31.3 20.5 V35.5 M38.5 20.5 V35.5" strokeWidth={3} />
    <Path d="M6 41 H42" strokeWidth={3} />
  </Drawing>
);

/** The Kaaba with the band of its cover. */
export const HajjIcon = ({ ink }: Ink) => (
  <Drawing ink={ink}>
    <Path d="M24 5.5 L40.5 13 V33.5 L24 42.5 L7.5 33.5 V13 Z" fill={ink} fillOpacity={SOFT} />
    <Path d="M7.5 13 L24 20.5 L40.5 13 M24 20.5 V42.5" />
    <Path d="M7.5 19.5 L24 27.2 L40.5 19.5" strokeWidth={3.4} />
    <Path d="M30.5 39 V32.6 L35.5 30 V36.2" />
  </Drawing>
);
