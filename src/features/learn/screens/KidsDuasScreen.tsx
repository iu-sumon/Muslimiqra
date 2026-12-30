import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Card, ListRow, Screen } from '@/components/common';
import { Hands } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { spacing } from '@/theme';

import { DuaSheet } from '../components/DuaSheet';
import { KIDS_DUAS } from '../data/kids';

export function KidsDuasScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const [open, setOpen] = useState<(typeof KIDS_DUAS)[number] | null>(null);
  return (
    <Screen title={t('kids.duas')} subtitle={t('kids.duasBody')}>
      <Card style={styles.list}>
        {KIDS_DUAS.map((d, i) => (
          <ListRow key={d.key} icon={Hands} title={i18n.pick(d.when)} onPress={() => setOpen(d)} last={i === KIDS_DUAS.length - 1} />
        ))}
      </Card>
      <DuaSheet duaKey={open?.key ?? null} title={open ? i18n.pick(open.when) : undefined} onClose={() => setOpen(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { paddingVertical: spacing.xs } });
