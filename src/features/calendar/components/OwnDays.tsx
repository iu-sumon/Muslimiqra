import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AppText, BottomSheet, Card, IconButton, ListRow, PrimaryButton, SectionHeader, SegmentedControl } from '@/components/common';
import { Plus, Trash } from '@/components/common/icons';
import { DatePicker } from '@/components/forms/DatePicker';
import { TextField } from '@/components/forms/TextField';
import { ReminderSwitch } from '@/features/notifications/components/ReminderSwitch';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';
import type { DateKey } from '@/utils/date';
import { HIJRI_FIRST, HIJRI_LAST, toHijri } from '@/utils/hijri';

import { addDay, MAX_DAYS, removeDay, type Repeat } from '../slice';
import { upcomingOwnDays } from '../utils/ownDays';

const LABELS = { hijri: 'track.repeatHijri', gregorian: 'track.repeatGregorian', once: 'track.repeatOnce' } as const;

/** Days the person wants to be reminded of, by either calendar. `day` is the one chosen in the calendar above. */
export function OwnDays({ day, onShow }: { day: DateKey; onShow: (day: DateKey) => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  const dispatch = useAppDispatch();
  const today = useToday();
  const offset = useAppSelector((s) => s.settings.hijriOffset);
  const days = useAppSelector((s) => s.calendar.days);
  const [adding, setAdding] = useState(false);
  const when = (left: number | null) => (left === null ? t('track.dayPassed') : left === 0 ? t('common.today') : left === 1 ? t('common.tomorrow') : t('common.inDays', { n: left }));
  return (
    <>
      <SectionHeader title={t('track.ownDays')} />
      <Card style={styles.card}>
        <AppText variant="caption" color="textSecondary">
          {t('track.ownDaysBody')}
        </AppText>
        {days.length ? (
          <Card style={styles.inner}>
            {upcomingOwnDays(days, today, offset).map(({ day: own, next, left }) => (
              <ListRow
                key={own.id}
                title={own.title}
                subtitle={`${i18n.date(next ?? own.date)}, ${when(left)}`}
                onPress={() => onShow(next ?? own.date)}
                right={<IconButton icon={Trash} label={t('track.removePayment', { name: own.title })} onPress={() => dispatch(removeDay(own.id))} />}
              />
            ))}
            <ReminderSwitch id="days" title={t('track.habitReminder')} last />
          </Card>
        ) : null}
        <PrimaryButton kind="soft" icon={Plus} label={t('track.addDay')} disabled={days.length >= MAX_DAYS} onPress={() => setAdding(true)} />
      </Card>
      <BottomSheet visible={adding} onClose={() => setAdding(false)} title={t('track.addDay')}>
        {adding ? <AddDay start={day} offset={offset} onDone={() => setAdding(false)} /> : null}
      </BottomSheet>
    </>
  );
}

function AddDay({ start, offset, onDone }: { start: DateKey; offset: number; onDone: () => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  const dispatch = useAppDispatch();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(start);
  const [repeat, setRepeat] = useState<Repeat>('gregorian');
  const name = title.trim();
  return (
    <>
      <TextField label={t('track.dayName')} value={title} onChangeText={setTitle} maxLength={60} />
      <DatePicker value={date} min={HIJRI_FIRST} max={HIJRI_LAST} onChange={setDate} />
      <AppText variant="caption" color="textSecondary" align="center">
        {i18n.date(date)}, {i18n.hijri(toHijri(date, offset))}
      </AppText>
      <AppText variant="label">{t('track.repeat')}</AppText>
      <SegmentedControl
        label={t('track.repeat')}
        options={(['gregorian', 'hijri', 'once'] as const).map((value) => ({ value, label: t(value === 'gregorian' ? 'track.repeatShortGregorian' : value === 'hijri' ? 'track.repeatShortHijri' : LABELS.once) }))}
        value={repeat}
        onChange={setRepeat}
      />
      <AppText variant="caption" color="textSecondary">
        {t(LABELS[repeat])}
      </AppText>
      <PrimaryButton
        label={t('common.save')}
        disabled={!name}
        onPress={() => {
          dispatch(addDay({ id: Date.now().toString(36), title: name, date, repeat }));
          onDone();
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md }, inner: { padding: 0 } });
