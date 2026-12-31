import { useMemo, useState } from 'react';
import { FlatList, Linking, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Card, EmptyState, ErrorState, IconButton, ListRow, LoadingSkeleton, MAX_WIDTH, PrimaryButton, Screen, SegmentedControl } from '@/components/common';
import { ArrowUp, Hands, Heart, Locate, MapPinned, Pin, Reset, Shield } from '@/components/common/icons';
import { DuaSheet } from '@/features/learn/components/DuaSheet';
import { useI18n, type I18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius as corner, spacing, useTheme } from '@/theme';
import { dateKeyOf } from '@/utils/date';

import { directionOf, directionsUrl, mapSearchUrl, sortNearby, type NearbyMosque } from '../nearby';
import { SavedMosques } from '../components/SavedMosques';
import { mosqueName } from '../names';
import { toggleSaved } from '../slice';
import { RADII, useMosques, type Radius } from '../useMosques';

const open = (url: string) => void Linking.openURL(url).catch(() => undefined);

export function MosquesScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const home = useAppSelector((s) => s.prayer.location);
  const { status, result, failed, denied, search, searchNearMe } = useMosques();
  const [picked, setPicked] = useState<Radius | null>(null);
  const [dua, setDua] = useState<string | null>(null);
  const radius = picked ?? result?.radius ?? 3000;
  const busy = status === 'locating' || status === 'searching';
  const list = useMemo(() => (result ? sortNearby(result.list, result.place, result.radius) : []), [result]);
  const homePlace = { lat: home.lat, lng: home.lng, bn: home.bn, en: home.en, exact: false };

  const changeRadius = (next: Radius) => {
    setPicked(next);
    const place = failed?.place ?? result?.place;
    if (place) void search(place, next);
  };

  const header = (
    <View style={styles.head}>
      {result ? (
        <Card style={styles.place}>
          <Pin size={22} color={colors.accentText} />
          <View style={styles.flex}>
            <AppText variant="title">{t(result.place.exact ? 'mosque.nearYou' : 'mosque.nearCity', { place: i18n.pick(result.place) })}</AppText>
            <AppText variant="caption" color="textSecondary">
              {t('mosque.found', { n: list.length })} · {t('mosque.savedOn', { date: i18n.date(dateKeyOf(new Date(result.at), home.tz)) })}
            </AppText>
          </View>
          <IconButton icon={Reset} label={t('mosque.refresh')} disabled={busy} onPress={() => void (result.place.exact ? searchNearMe(radius) : search(result.place, radius))} />
        </Card>
      ) : null}
      <SavedMosques onDirections={(m) => open(directionsUrl(m))} />
      <SegmentedControl label={t('mosque.radius')} options={RADII.map((r) => ({ value: r, label: t('mosque.km', { n: r / 1000 }) }))} value={radius} onChange={changeRadius} />
      <PrimaryButton icon={Locate} label={t(status === 'locating' ? 'location.finding' : 'mosque.useGps')} loading={status === 'locating'} disabled={busy} onPress={() => void searchNearMe(radius)} />
      {result && !result.place.exact && result.place.lat === home.lat && result.place.lng === home.lng ? null : (
        <PrimaryButton kind="soft" icon={Pin} label={t('mosque.useCity', { place: i18n.pick(home) })} disabled={busy} onPress={() => void search(homePlace, radius)} />
      )}
      {denied ? (
        <AppText color="danger" accessibilityLiveRegion="polite">
          {t(denied === 'denied' ? 'mosque.denied' : 'mosque.locateFailed')}
        </AppText>
      ) : null}
      {status === 'searching' ? (
        <Card>
          <AppText color="textSecondary">{t('mosque.searching')}</AppText>
          <LoadingSkeleton />
        </Card>
      ) : null}
      {failed ? <ErrorState error={failed.error} onRetry={() => void search(failed.place, failed.radius)} /> : null}
      {result || status === 'loading' ? null : (
        <Card style={styles.list}>
          <ListRow icon={Shield} title={t('mosque.privacy')} subtitle={t('mosque.privacyBody')} last />
        </Card>
      )}
    </View>
  );

  return (
    <Screen scroll={false} title={t('mosque.title')} subtitle={t('mosque.short')}>
      <FlatList
        data={list}
        keyExtractor={(m) => m.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}
        ListHeaderComponent={header}
        renderItem={({ item }) => <MosqueRow mosque={item} i18n={i18n} />}
        ListEmptyComponent={result && !busy && !failed ? <EmptyState icon={MapPinned} body={t(result.radius === 10_000 ? 'mosque.noneFar' : 'mosque.none')} /> : undefined}
        ListFooterComponent={
          <View style={styles.head}>
            <PrimaryButton kind="soft" icon={MapPinned} label={t('mosque.openMap')} onPress={() => open(mapSearchUrl(result?.place ?? homePlace))} />
            <Card style={styles.list}>
              <ListRow icon={Hands} title={t('mosque.enterDua')} onPress={() => setDua('h:20')} />
              <ListRow icon={Hands} title={t('mosque.leaveDua')} onPress={() => setDua('h:21')} last />
            </Card>
            <AppText variant="caption" color="textSecondary">
              {t('mosque.note')}
            </AppText>
            <Pressable accessibilityRole="link" onPress={() => open('https://www.openstreetmap.org/copyright')} hitSlop={8}>
              <AppText variant="caption" color="accentText">
                {t('mosque.credit')}
              </AppText>
            </Pressable>
          </View>
        }
      />
      <DuaSheet duaKey={dua} title={t(dua === 'h:21' ? 'mosque.leaveDua' : 'mosque.enterDua')} onClose={() => setDua(null)} />
    </Screen>
  );
}

export function formatDistance({ t, num }: Pick<I18n, 't' | 'num'>, metres: number) {
  if (metres < 1000) return t('mosque.metres', { n: num(Math.max(10, Math.round(metres / 10) * 10)) });
  return t('mosque.km', { n: num((metres / 1000).toFixed(1)) });
}

function MosqueRow({ mosque, i18n }: { mosque: NearbyMosque; i18n: I18n }) {
  const { t } = i18n;
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const saved = useAppSelector((s) => s.mosque.saved.some((m) => m.id === mosque.id));
  const name = mosqueName(mosque, i18n);
  const where = `${formatDistance(i18n, mosque.distance)} · ${t(`mosque.${directionOf(mosque.bearing)}`)}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${where}`}
      accessibilityHint={t('mosque.directions')}
      onPress={() => open(directionsUrl(mosque))}
      style={({ pressed }) => [styles.row, { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={[styles.arrow, { backgroundColor: colors.accentSoft }]}>
        <View style={{ transform: [{ rotate: `${Math.round(mosque.bearing)}deg` }] }}>
          <ArrowUp size={22} color={colors.accentText} strokeWidth={2.4} />
        </View>
      </View>
      <View style={styles.flex}>
        <AppText variant="label">{name}</AppText>
        <AppText variant="caption" color="accentText">
          {where}
        </AppText>
        {mosque.address || mosque.wheelchair ? (
          <AppText variant="caption" color="textSecondary">
            {[mosque.address, mosque.wheelchair ? t('mosque.wheelchair') : null].filter(Boolean).join(' · ')}
          </AppText>
        ) : null}
      </View>
      <IconButton
        icon={Heart}
        active={saved}
        label={t(saved ? 'track.unsave' : 'track.save', { name })}
        onPress={() => {
          const { id, lat, lng, nameBn, nameEn, address, wheelchair } = mosque;
          dispatch(toggleSaved({ id, lat, lng, name: mosque.name, nameBn, nameEn, address, wheelchair }));
        }}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: spacing.lg, gap: spacing.md, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  head: { gap: spacing.lg },
  place: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  list: { paddingVertical: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderRadius: corner.lg, padding: spacing.lg },
  arrow: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
