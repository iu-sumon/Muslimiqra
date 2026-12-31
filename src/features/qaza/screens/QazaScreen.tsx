import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { ProgressCard } from '@/components/cards/ProgressCard';
import { AppText, BottomSheet, Card, EmptyState, IconButton, ListRow, PrimaryButton, Screen, SectionHeader } from '@/components/common';
import { Check, Layers, Undo } from '@/components/common/icons';
import { TextField } from '@/components/forms/TextField';
import { useToday } from '@/features/prayer/hooks';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n, type I18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';
import { toLatinDigits } from '@/utils/number';

import { QazaPlan } from '../components/QazaPlan';
import { completeQaza, QAZA_IDS, setQaza, undoQaza, type QazaId } from '../slice';

const nameOf = (id: QazaId, { t }: I18n) => (id === 'witr' || id === 'fast' ? t(`qaza.${id}`) : t(`prayer.${id}`));
const sum = (counts: Record<QazaId, number>) => QAZA_IDS.reduce((total, id) => total + counts[id], 0);

export function QazaScreen() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const today = useToday();
  const { remaining, completed, history } = useAppSelector((s) => s.qaza);
  const [editing, setEditing] = useState<QazaId | null>(null);

  const left = sum(remaining);
  const done = sum(completed);
  const todays = history.filter((h) => h.date === today);
  const todayCount = todays.reduce((n, h) => n + h.count, 0);

  return (
    <Screen title={t('qaza.title')} subtitle={t('qaza.private')}>
      <ProgressCard
        title={`${t('qaza.remaining')}: ${num(left)}`}
        detail={left + done === 0 ? t('qaza.empty') : `${t('qaza.completed')}: ${num(done)}. ${t('qaza.todayDone', { n: todayCount })}`}
        value={left + done ? done / (left + done) : 0}
      />
      <Card style={styles.list}>
        {QAZA_IDS.map((id, i) => {
          const name = nameOf(id, i18n);
          const undoable = todays.some((h) => h.id === id);
          return (
            <View key={id} style={[styles.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}>
              <View style={styles.flex}>
                <AppText variant="title">{name}</AppText>
                <AppText variant="caption" color="textSecondary">
                  {t('qaza.completed')}: {num(completed[id])}
                </AppText>
              </View>
              {undoable ? <IconButton icon={Undo} label={t('qaza.undo', { name })} onPress={() => dispatch(undoQaza({ id, date: today }))} /> : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${t('qaza.edit', { name })}. ${num(remaining[id])}`}
                onPress={() => setEditing(id)}
                style={({ pressed }) => [styles.count, { backgroundColor: colors.elevated, opacity: pressed ? 0.7 : 1 }]}
              >
                <AppText variant="h2" align="center" maxFontSizeMultiplier={1.3}>
                  {num(remaining[id])}
                </AppText>
              </Pressable>
              <IconButton
                icon={Check}
                tone="accent"
                label={t('qaza.doneOne', { name })}
                disabled={remaining[id] === 0}
                onPress={() => {
                  haptics.success();
                  dispatch(completeQaza({ id, date: today }));
                }}
              />
            </View>
          );
        })}
      </Card>

      <QazaPlan />

      <SectionHeader title={t('qaza.history')} />
      {history.length ? (
        <Card style={styles.list}>
          {history.slice(0, 30).map((h, i, list) => (
            <ListRow key={`${h.id}${h.date}`} title={nameOf(h.id, i18n)} subtitle={i18n.date(h.date)} value={num(h.count)} last={i === list.length - 1} />
          ))}
        </Card>
      ) : (
        <EmptyState icon={Layers} body={t('qaza.historyEmpty')} />
      )}

      <BottomSheet visible={editing !== null} onClose={() => setEditing(null)} title={t('qaza.editTitle', { name: editing ? nameOf(editing, i18n) : '' })}>
        {editing ? <EditCount key={editing} id={editing} current={remaining[editing]} onDone={() => setEditing(null)} /> : null}
      </BottomSheet>
    </Screen>
  );
}

const schema = z.object({ count: z.string().refine((v) => /^\d{1,5}$/.test(toLatinDigits(v.trim()))) });

function EditCount({ id, current, onDone }: { id: QazaId; current: number; onDone: () => void }) {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const { control, handleSubmit, formState } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { count: String(current) } });
  const submit = handleSubmit(({ count }) => {
    dispatch(setQaza({ id, value: Number(toLatinDigits(count.trim())) }));
    onDone();
  });
  return (
    <>
      <AppText color="textSecondary">{t('qaza.editBody')}</AppText>
      <Controller
        control={control}
        name="count"
        render={({ field }) => (
          <TextField
            label={t('qaza.remaining')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            keyboardType="number-pad"
            maxLength={5}
            autoFocus
            selectTextOnFocus
            onSubmitEditing={() => void submit()}
            error={formState.errors.count && t('qaza.invalid')}
          />
        )}
      />
      <PrimaryButton label={t('common.save')} onPress={() => void submit()} />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { paddingVertical: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 72 },
  count: { minWidth: 68, minHeight: 48, borderRadius: radius.md, justifyContent: 'center', paddingHorizontal: spacing.sm },
});
