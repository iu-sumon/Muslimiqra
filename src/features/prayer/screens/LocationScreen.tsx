import { goBack, Screen } from '@/components/common';
import { useI18n } from '@/i18n';

import { CityPicker } from '../components/CityPicker';

export function LocationScreen() {
  const { t } = useI18n();
  return (
    <Screen scroll={false} title={t('location.title')}>
      <CityPicker onChosen={goBack} />
    </Screen>
  );
}
