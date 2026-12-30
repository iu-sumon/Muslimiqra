/** Common short adhkar. The durood is entry 98 of Hisn al-Muslim. */
export const PRESETS = [
  { id: 'subhanallah', arabic: 'سُبْحَانَ اللَّهِ', target: 33 },
  { id: 'alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ', target: 33 },
  { id: 'allahuakbar', arabic: 'اللَّهُ أَكْبَرُ', target: 34 },
  { id: 'tahlil', arabic: 'لَا إِلَهَ إِلَّا اللَّهُ', target: 100 },
  { id: 'istighfar', arabic: 'أَسْتَغْفِرُ اللَّهَ', target: 100 },
  { id: 'tasbihHamd', arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', target: 100 },
  { id: 'hawqala', arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', target: 100 },
  { id: 'durood', arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', target: 10 },
] as const;

export type PresetId = (typeof PRESETS)[number]['id'];
export const TARGETS = [33, 34, 100, 1000, 0] as const;
