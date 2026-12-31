/** Ready-made habits. Their names are in the `habit` texts. */
export const ICONS = ['star', 'book', 'hands', 'moon', 'sun', 'heart', 'coins', 'water', 'walk', 'food', 'users', 'bed'] as const;
export type HabitIcon = (typeof ICONS)[number];

export const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
const preset = (icon: HabitIcon, target = 1, days = EVERY_DAY) => ({ icon, target, days });

export const PRESETS = {
  quran: preset('book'),
  adhkar: preset('hands'),
  tahajjud: preset('moon'),
  duha: preset('sun'),
  // Monday and Thursday.
  fasting: preset('star', 1, [1, 4]),
  lesson: preset('book'),
  charity: preset('coins'),
  tongue: preset('heart'),
  parents: preset('users'),
  help: preset('hands'),
  water: preset('water', 8),
  walk: preset('walk'),
  sleep: preset('bed'),
  noWaste: preset('food'),
};
export type PresetId = keyof typeof PRESETS;
export const PRESET_IDS = Object.keys(PRESETS) as PresetId[];
export const PRESET_GROUPS = {
  worship: ['quran', 'adhkar', 'tahajjud', 'duha', 'fasting', 'lesson'],
  character: ['charity', 'tongue', 'parents', 'help'],
  health: ['water', 'walk', 'sleep', 'noWaste'],
} as const satisfies Record<string, readonly PresetId[]>;
