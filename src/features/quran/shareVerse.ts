import { getSurahMeta, getVerse } from '@/content';
import type { I18n } from '@/i18n';
import { shareText } from '@/services/share';

/** Shares the Arabic, the translation on screen (or the offline one) and the reference. */
export function shareVerse(i18n: I18n, surah: number, ayah: number, translation: string | null) {
  const verse = getVerse(surah, ayah);
  const reference = i18n.t('quran.ayahRef', { surah: i18n.pick(getSurahMeta(surah)), ayah: `${surah}:${ayah}` });
  shareText([verse.ar, translation ?? i18n.pick(verse), reference].join('\n\n'));
}
