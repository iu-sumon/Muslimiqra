import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppText, ArabicText, BottomSheet, Card, ListRow, PrimaryButton } from '@/components/common';
import { Book, Scroll } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { spacing } from '@/theme';

import { readRef, type Ref } from './refs';

const openRef = (ref: Ref) => router.push(typeof ref === 'number' ? `/hadith?id=${ref}` : `/quran/${ref[0]}?ayah=${ref[1]}`);

/** One reference in full. */
export function RefCard({ value }: { value: Ref }) {
  const i18n = useI18n();
  const { arabic, text, source } = readRef(value, i18n);
  return (
    <Card style={styles.card}>
      <ArabicText size={25}>{arabic}</ArabicText>
      <AppText selectable>{text}</AppText>
      <ListRow icon={typeof value === 'number' ? Scroll : Book} title={source} onPress={() => openRef(value)} last />
    </Card>
  );
}

/** The full text in a sheet. */
export function RefSheet({ value, onClose }: { value: Ref | null; onClose: () => void }) {
  const i18n = useI18n();
  // Keeps the text while the sheet slides away.
  const [shown, setShown] = useState(value);
  if (value !== null && value !== shown) setShown(value);
  const item = shown === null ? null : readRef(shown, i18n);
  return (
    <BottomSheet visible={value !== null} onClose={onClose} title={item?.title ?? ''}>
      {item && shown !== null ? (
        <>
          <ArabicText size={24}>{item.arabic}</ArabicText>
          <AppText selectable>{item.text}</AppText>
          <AppText variant="caption" color="textSecondary">
            {i18n.t('common.source')}: {item.source}
          </AppText>
          <PrimaryButton
            kind="soft"
            label={i18n.t(typeof shown === 'number' ? 'hadith.title' : 'lifestyle.openQuran')}
            onPress={() => {
              onClose();
              openRef(shown);
            }}
          />
        </>
      ) : null}
    </BottomSheet>
  );
}

/** References as rows that open in full. */
export function RefList({ refs }: { refs: Ref[] }) {
  const i18n = useI18n();
  const [open, setOpen] = useState<Ref | null>(null);
  return (
    <View>
      <Card style={styles.list}>
        {refs.map((ref, i) => (
          <ListRow key={String(ref)} icon={typeof ref === 'number' ? Scroll : Book} title={readRef(ref, i18n).title} onPress={() => setOpen(ref)} last={i === refs.length - 1} />
        ))}
      </Card>
      <RefSheet value={open} onClose={() => setOpen(null)} />
    </View>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md, paddingBottom: spacing.xs }, list: { paddingVertical: spacing.xs } });
