import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, EmptyState, ListRow, MAX_WIDTH, PrimaryButton } from '@/components/common';
import { Check, Locate, Pin } from '@/components/common/icons';
import { SearchField } from '@/components/forms/SearchField';
import { cities, type City } from '@/content';
import { useI18n } from '@/i18n';
import { locateMe } from '@/services/location';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing, useTheme } from '@/theme';

import { chooseLocation } from '../chooseLocation';

type Row = { key: string; heading: string } | { key: string; city: City };

/** Search, GPS and the full city list. The country already chosen comes first. */
export function CityPicker({ onChosen }: { onChosen?: () => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const selected = useAppSelector((s) => s.prayer.location);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'idle' | 'finding' | 'denied' | 'failed'>('idle');

  const rows = useMemo<Row[]>(() => {
    const q = query.trim().toLowerCase();
    const matches = cities.filter((c) => !q || c.en.toLowerCase().includes(q) || c.bn.includes(q));
    const group = (heading: string, list: City[]): Row[] =>
      list.length ? [{ key: heading, heading }, ...list.map((city) => ({ key: city.id, city }))] : [];
    const bangladesh = group(t('location.bangladesh'), matches.filter((c) => c.cc === 'BD'));
    const world = group(t('location.world'), matches.filter((c) => c.cc !== 'BD').sort((a, b) => i18n.pick(a).localeCompare(i18n.pick(b), i18n.lang)));
    // While searching, the current place would only be noise.
    const current = q ? [] : group(t('location.selected'), [selected]).map((row) => ({ ...row, key: `now-${row.key}` }));
    return [...current, ...(selected.cc === 'BD' ? [...bangladesh, ...world] : [...world, ...bangladesh])];
  }, [query, t, i18n, selected]);

  const choose = (city: City) => {
    dispatch(chooseLocation(city));
    setQuery('');
    setStatus('idle');
    onChosen?.();
  };
  const locate = async () => {
    setStatus('finding');
    const result = await locateMe();
    if (result.ok) choose(result.city);
    else setStatus(result.reason);
  };

  return (
      <FlatList
        data={rows}
        keyExtractor={(r) => r.key}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
        ListHeaderComponent={
          <View style={styles.head}>
            <PrimaryButton kind="soft" icon={Locate} label={t(status === 'finding' ? 'location.finding' : 'location.useGps')} loading={status === 'finding'} onPress={() => void locate()} />
            <AppText variant="caption" color={status === 'denied' || status === 'failed' ? 'danger' : 'textSecondary'} accessibilityLiveRegion="polite">
              {t(status === 'denied' || status === 'failed' ? `location.${status}` : 'location.gpsBody')}
            </AppText>
            <SearchField value={query} onChangeText={setQuery} placeholder={t('location.searchPlaceholder')} />
          </View>
        }
        ListEmptyComponent={<EmptyState icon={Pin} body={t('location.empty')} />}
        renderItem={({ item }) =>
          'heading' in item ? (
            <AppText variant="label" color="textSecondary" accessibilityRole="header" style={styles.heading}>
              {item.heading}
            </AppText>
          ) : (
            <ListRow
              title={i18n.pick(item.city)}
              selected={item.city.id === selected.id}
              onPress={() => choose(item.city)}
              right={item.city.id === selected.id ? <Check size={20} color={colors.accentText} /> : <View />}
            />
          )
        }
      />
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  head: { gap: spacing.md, paddingBottom: spacing.sm },
  heading: { paddingTop: spacing.lg, paddingBottom: spacing.xs },
});
