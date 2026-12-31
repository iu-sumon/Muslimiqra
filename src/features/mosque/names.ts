import type { I18n } from '@/i18n';

import type { Mosque } from './nearby';

export const mosqueName = (mosque: Pick<Mosque, 'name' | 'nameBn' | 'nameEn'>, { lang, t }: Pick<I18n, 'lang' | 't'>) =>
  (lang === 'bn' ? mosque.nameBn : mosque.nameEn) ?? mosque.name ?? t('mosque.unnamed');
