import { useState } from 'react';
import { View } from 'react-native';

import { AppText, BottomSheet, Card, ChipRow, ListRow, SegmentedControl } from '@/components/common';
import { Convert } from '@/components/common/icons';
import { CountRow } from '@/components/forms/CountRow';
import { DatePicker } from '@/components/forms/DatePicker';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { fromHijri, HIJRI_FIRST, HIJRI_LAST, HIJRI_YEARS, hijriMonthLength, toHijri, type HijriDate } from '@/utils/hijri';

export function ConvertDate() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <Card style={{ paddingVertical: 4 }}>
      <ListRow icon={Convert} title={t('track.convert')} subtitle={t('track.convertBody')} onPress={() => setOpen(true)} last />
      <BottomSheet visible={open} onClose={() => setOpen(false)} title={t('track.convert')}>
        {open ? <Converter /> : null}
      </BottomSheet>
    </Card>
  );
}

function Converter() {
  const i18n = useI18n();
  const { t } = i18n;
  const today = useToday();
  const offset = useAppSelector((s) => s.settings.hijriOffset);
  const [to, setTo] = useState<'hijri' | 'gregorian'>('hijri');
  // Both directions show the same day, so switching never loses it.
  const [day, setDay] = useState(today);
  const hijri = toHijri(day, offset);
  const change = (part: Partial<HijriDate>) => {
    const next = { ...hijri, ...part };
    setDay(fromHijri({ ...next, day: Math.min(next.day, hijriMonthLength(next.year, next.month)) }, offset));
  };
  return (
    <>
      <SegmentedControl
        label={t('track.convert')}
        options={[
          { value: 'hijri', label: t('track.toHijri') },
          { value: 'gregorian', label: t('track.toGregorian') },
        ]}
        value={to}
        onChange={setTo}
      />
      <View accessibilityLiveRegion="polite">
        <AppText variant="h1" align="center">
          {to === 'hijri' ? i18n.hijri(hijri) : i18n.date(day)}
        </AppText>
        <AppText color="textSecondary" align="center">
          {i18n.weekday(day)}, {to === 'hijri' ? i18n.date(day) : i18n.hijri(hijri)}
        </AppText>
      </View>
      {to === 'hijri' ? (
        <DatePicker value={day} min={HIJRI_FIRST} max={HIJRI_LAST} onChange={setDay} />
      ) : (
        <>
          <CountRow label={t('track.day')} value={hijri.day} min={1} max={hijriMonthLength(hijri.year, hijri.month)} onChange={(n) => change({ day: n })} />
          <ChipRow label={t('track.months')} options={Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: i18n.hijriMonth(i + 1) }))} value={hijri.month} onChange={(month) => change({ month })} />
          <CountRow label={t('track.year')} value={hijri.year} min={HIJRI_YEARS.first + 1} max={HIJRI_YEARS.last - 1} onChange={(year) => change({ year })} />
        </>
      )}
      <AppText variant="caption" color="textSecondary">
        {t('track.convertNote', { from: i18n.date(HIJRI_FIRST), to: i18n.date(HIJRI_LAST) })}
      </AppText>
    </>
  );
}
