import { StyleSheet } from 'react-native';

import { AppText, Card, IconButton, ListRow, Screen, Toggle } from '@/components/common';
import { ArrowUp } from '@/components/common/icons';
import { useI18n, type TranslationKey } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { moveHomeSectionUp, toggleHomeSection, type HomeSection } from '../slice';

const LABELS: Record<HomeSection, TranslationKey> = {
  forbidden: 'home.forbidden',
  amal: 'home.amal',
  habits: 'habits.home',
  shortcuts: 'home.shortcuts',
  continue: 'quran.continue',
  progress: 'insights.title',
  inspiration: 'home.inspiration',
  consistency: 'home.consistency',
  recent: 'home.recent',
  articles: 'home.articles',
};

export function CustomizeHomeScreen() {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const { homeOrder, homeHidden } = useAppSelector((s) => s.settings);
  return (
    <Screen title={t('home.customize')}>
      <AppText color="textSecondary">{t('home.customizeBody')}</AppText>
      <Card style={styles.list}>
        {homeOrder.map((id, i) => {
          const name = t(LABELS[id]);
          return (
            <ListRow
              key={id}
              title={name}
              last={i === homeOrder.length - 1}
              right={
                <>
                  <IconButton icon={ArrowUp} label={t('home.moveUp', { name })} disabled={i === 0} onPress={() => dispatch(moveHomeSectionUp(id))} />
                  <Toggle label={name} value={!homeHidden.includes(id)} onChange={() => dispatch(toggleHomeSection(id))} />
                </>
              }
            />
          );
        })}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { paddingVertical: spacing.xs } });
