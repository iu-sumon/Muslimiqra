import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, BottomSheet, Card, Checkbox, IconButton, ListRow, PrimaryButton, ProgressBar } from '@/components/common';
import { Calendar, Plus, Trash } from '@/components/common/icons';
import { DatePicker } from '@/components/forms/DatePicker';
import { TextField } from '@/components/forms/TextField';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';
import { addDays, toEpochDay } from '@/utils/date';

import { PACKING } from '../data/packing';
import { addPacking, removePacking, setTrip, togglePacking } from '../slice';

/** The person's own departure day and bag, beside the general checklist. */
export function Trip() {
  const i18n = useI18n();
  const { t } = i18n;
  const dispatch = useAppDispatch();
  const today = useToday();
  const { trip, packing } = useAppSelector((s) => s.learn);
  const [choosing, setChoosing] = useState(false);
  const [text, setText] = useState('');
  const left = trip ? toEpochDay(trip) - toEpochDay(today) : 0;
  const packed = packing.filter((x) => x.done).length;
  const add = () => {
    if (!text.trim()) return;
    dispatch(addPacking([{ id: Date.now().toString(36), text: text.trim() }]));
    setText('');
  };
  return (
    <>
      <Card style={styles.list}>
        <ListRow
          icon={Calendar}
          title={!trip ? t('track.trip') : left > 0 ? t('track.tripLeft', { n: left }) : t(left === 0 ? 'track.tripToday' : 'track.tripPassed')}
          subtitle={trip ? i18n.date(trip) : t('track.tripBody')}
          onPress={() => setChoosing(true)}
          last
        />
      </Card>
      <Card style={styles.card}>
        <View>
          <AppText variant="h2" accessibilityRole="header">
            {t('track.packing')}
          </AppText>
          {packing.length ? (
            <AppText variant="caption" color="textSecondary">
              {t('track.packingCount', { done: packed, total: packing.length })}
            </AppText>
          ) : null}
        </View>
        {packing.length ? (
          <>
            <ProgressBar value={packed / packing.length} />
            <View>
              {packing.map((x, i) => (
                <ListRow
                  key={x.id}
                  title={x.text}
                  onPress={() => dispatch(togglePacking(x.id))}
                  right={
                    <View style={styles.right}>
                      <IconButton icon={Trash} size={40} label={t('track.removePayment', { name: x.text })} onPress={() => dispatch(removePacking(x.id))} />
                      <Checkbox checked={x.done} />
                    </View>
                  }
                  selected={x.done}
                  last={i === packing.length - 1}
                />
              ))}
            </View>
          </>
        ) : (
          <PrimaryButton kind="soft" label={t('track.packingStart')} onPress={() => dispatch(addPacking(PACKING.map((x, i) => ({ id: `start${i}`, text: i18n.pick(x) }))))} />
        )}
        <TextField label={t('track.packingAdd')} value={text} onChangeText={setText} maxLength={80} onSubmitEditing={add} />
        <PrimaryButton kind="soft" icon={Plus} label={t('track.packingAdd')} disabled={!text.trim()} onPress={add} />
        <AppText variant="caption" color="textSecondary">
          {t('track.packingNote')}
        </AppText>
      </Card>
      <BottomSheet visible={choosing} onClose={() => setChoosing(false)} title={t('track.trip')}>
        {choosing ? (
          <>
            <DatePicker
              value={trip ?? addDays(today, 30)}
              min={today}
              onChange={(day) => {
                dispatch(setTrip(day));
                setChoosing(false);
              }}
            />
            {trip ? (
              <PrimaryButton
                kind="soft"
                icon={Trash}
                label={t('track.clearDay')}
                onPress={() => {
                  dispatch(setTrip(null));
                  setChoosing(false);
                }}
              />
            ) : null}
          </>
        ) : null}
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: spacing.xs },
  card: { gap: spacing.md },
  right: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
