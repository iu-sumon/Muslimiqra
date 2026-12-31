import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { AppText, ArabicText, Card, EmptyState, ListRow, PrimaryButton, ProgressBar, Screen, SegmentedControl } from '@/components/common';
import { Book, Check, ChevronRight, Hands, Search } from '@/components/common/icons';
import { getSurahText } from '@/content';
import { DuaSheet } from '@/features/learn/components/DuaSheet';
import { toggleTopic } from '@/features/learning/slice';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';

import { PostureFigure } from '../components/PostureFigure';
import { ADHAN, PHRASES, type Phrase, type PhraseId } from '../data/phrases';
import { getTopic, RAKATS, type Notes, type Step, type Text, type Topic } from '../data/topics';

type OpenDua = { key: string; title: Text };

export function TopicScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const topic = getTopic(id);
  if (topic) return <TopicView key={topic.id} topic={topic} />;
  return (
    <Screen title={t('guide.title')}>
      <EmptyState icon={Search} body={t('guide.missing')} action={t('guide.title')} onAction={() => router.replace('/prayer-guide')} />
    </Screen>
  );
}

function TopicView({ topic }: { topic: Topic }) {
  const i18n = useI18n();
  const { t } = i18n;
  const [mode, setMode] = useState<'all' | 'one'>('all');
  const [index, setIndex] = useState(0);
  const [dua, setDua] = useState<OpenDua | null>(null);
  const dispatch = useAppDispatch();
  const learnt = useAppSelector((s) => s.learning.topics.includes(topic.id));
  const step = topic.steps[index];
  const last = index === topic.steps.length - 1;

  return (
    <Screen title={i18n.pick(topic.title)} subtitle={i18n.pick(topic.short)}>
      {topic.steps.length > 2 ? (
        <SegmentedControl
          label={t('guide.view')}
          options={[
            { value: 'all', label: t('guide.all') },
            { value: 'one', label: t('guide.one') },
          ]}
          value={mode}
          onChange={setMode}
        />
      ) : null}

      {mode === 'one' && step ? (
        <>
          <ProgressBar value={(index + 1) / topic.steps.length} />
          <StepCard step={step} number={index + 1} total={topic.steps.length} large onDua={setDua} />
          <View style={styles.actions}>
            <PrimaryButton kind="soft" label={t('guide.back')} disabled={index === 0} onPress={() => setIndex(index - 1)} style={styles.flex} />
            <PrimaryButton
              label={t(last ? 'guide.again' : 'guide.next')}
              onPress={() => setIndex(last ? 0 : index + 1)}
              style={styles.flex}
            />
          </View>
        </>
      ) : (
        <>
          {topic.id === 'adhan' ? <AdhanCard /> : null}
          {topic.id === 'rakats' ? <RakatTable /> : null}
          {topic.steps.map((s, i) => (
            <StepCard key={s.title.en} step={s} number={i + 1} onDua={setDua} />
          ))}
          {topic.notes.map((n) => (
            <NotesCard key={n.title.en} notes={n} />
          ))}
          {topic.verses || topic.links || topic.id === 'adhan' ? (
            <Card style={styles.list}>
              {topic.id === 'adhan' ? (
                <>
                  <ListRow icon={Hands} title={t('guide.reply')} onPress={() => setDua({ key: 'h:22', title: { bn: 'আযানের জবাব', en: 'Replying to the adhan' } })} />
                  <ListRow icon={Hands} title={t('guide.afterAdhan')} onPress={() => setDua({ key: 'h:25', title: { bn: 'আযানের পরের দোয়া', en: 'Dua after the adhan' } })} last />
                </>
              ) : null}
              {topic.links?.map((l, i) => <ListRow key={l.title.en} icon={ChevronRight} title={i18n.pick(l.title)} onPress={() => router.push(l.href)} last={!topic.verses && i === (topic.links?.length ?? 0) - 1} />)}
              {topic.verses?.map((v, i) => (
                <ListRow key={v.join()} icon={Book} title={t('hajj.openVerse', { ref: v.join(':') })} onPress={() => router.push(`/quran/${v[0]}?ayah=${v[1]}`)} last={i === (topic.verses?.length ?? 0) - 1} />
              ))}
            </Card>
          ) : null}
          <AppText variant="caption" color="textSecondary">
            {t('guide.note')}
          </AppText>
        </>
      )}
      <PrimaryButton
        kind={learnt ? 'soft' : 'filled'}
        icon={Check}
        label={t(learnt ? 'track.topicLearnt' : 'track.topicMark')}
        onPress={() => dispatch(toggleTopic(topic.id))}
      />
      <DuaSheet duaKey={dua?.key ?? null} title={dua ? i18n.pick(dua.title) : undefined} onClose={() => setDua(null)} />
    </Screen>
  );
}

interface StepCardProps {
  step: Step;
  number: number;
  total?: number;
  large?: boolean;
  onDua: (dua: OpenDua) => void;
}

function StepCard({ step, number, total, large, onDua }: StepCardProps) {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <View style={[styles.number, { backgroundColor: colors.accent }]}>
          <AppText variant="label" style={{ color: colors.onAccent }} maxFontSizeMultiplier={1.2}>
            {num(number)}
          </AppText>
        </View>
        <View style={styles.flex}>
          {total ? (
            <AppText variant="caption" color="textSecondary">
              {t('guide.step', { n: number, total })}
            </AppText>
          ) : null}
          <AppText variant={large ? 'h1' : 'h2'} accessibilityRole="header">
            {i18n.pick(step.title)}
          </AppText>
        </View>
      </View>
      {step.posture ? (
        <View style={[styles.figure, { backgroundColor: colors.accentSoft }]}>
          <PostureFigure posture={step.posture} size={large ? 150 : 104} />
        </View>
      ) : null}
      <AppText>{i18n.pick(step.body)}</AppText>
      {step.phrases?.map((id) => (
        <PhraseBlock key={id} id={id} />
      ))}
      {step.fatihah ? <Fatihah /> : null}
      {step.duas ? (
        <View>
          {step.duas.map((d, i) => (
            <ListRow key={d.key} icon={Hands} title={i18n.pick(d.title)} onPress={() => onDua(d)} last={i === (step.duas?.length ?? 0) - 1} />
          ))}
        </View>
      ) : null}
      {step.source ? <Source text={i18n.pick(step.source)} /> : null}
    </Card>
  );
}

function Source({ text }: { text: string }) {
  const { t } = useI18n();
  return (
    <AppText variant="caption" color="textSecondary">
      {t('common.source')}: {text}
    </AppText>
  );
}

function PhraseBlock({ id }: { id: PhraseId }) {
  const i18n = useI18n();
  const { colors } = useTheme();
  const phrase: Phrase = PHRASES[id];
  return (
    <View style={[styles.phrase, { backgroundColor: colors.elevated }]}>
      <ArabicText size={27}>{phrase.ar}</ArabicText>
      <AppText variant="label" color="accentText">
        {i18n.pick(phrase.say)}
      </AppText>
      <AppText color="textSecondary">{i18n.pick(phrase.meaning)}</AppText>
      {phrase.source ? <Source text={i18n.pick(phrase.source)} /> : null}
    </View>
  );
}

function Fatihah() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const text = getSurahText(1);
  return (
    <View style={[styles.phrase, { backgroundColor: colors.elevated }]}>
      {text.ar.map((ar, i) => (
        <View key={ar}>
          <ArabicText size={26}>{ar}</ArabicText>
          <AppText variant="caption" color="textSecondary">
            {text[lang][i]}
          </AppText>
        </View>
      ))}
      <ListRow icon={Book} title={t('guide.listenFatihah')} onPress={() => router.push('/quran/1')} last />
    </View>
  );
}

function NotesCard({ notes }: { notes: Notes }) {
  const i18n = useI18n();
  const { colors } = useTheme();
  return (
    <Card style={[styles.card, notes.differ && { borderLeftWidth: 3, borderLeftColor: colors.accent }]}>
      <AppText variant="title" accessibilityRole="header">
        {i18n.pick(notes.title)}
      </AppText>
      {notes.items.map((item) => (
        <View key={item.en} style={styles.item}>
          <View style={[styles.bullet, { backgroundColor: colors.accentText }]} />
          <AppText style={styles.flex}>{i18n.pick(item)}</AppText>
        </View>
      ))}
      {notes.source ? <Source text={i18n.pick(notes.source)} /> : null}
    </Card>
  );
}

function AdhanCard() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  return (
    <Card style={styles.card}>
      {ADHAN.map((line, i) => (
        <View key={i} style={[styles.adhan, { borderBottomColor: colors.border }]}>
          <View style={[styles.times, { backgroundColor: colors.accentSoft }]} accessible accessibilityLabel={t('guide.times', { n: line.times })}>
            <AppText variant="label" color="accentText" maxFontSizeMultiplier={1.2}>
              {num(line.times)}×
            </AppText>
          </View>
          <View style={styles.flex}>
            <ArabicText size={25}>{line.ar}</ArabicText>
            <AppText variant="label" color="accentText">
              {i18n.pick(line.say)}
            </AppText>
            <AppText variant="caption" color="textSecondary">
              {i18n.pick(line.meaning)}
            </AppText>
          </View>
        </View>
      ))}
      <Source text={i18n.pick({ bn: 'সুনান আবু দাউদ ৪৯৯', en: 'Sunan Abi Dawud 499' })} />
    </Card>
  );
}

function RakatTable() {
  const { t, num } = useI18n();
  const { colors } = useTheme();
  const cell = (n: number | undefined) => (n ? num(n) : '–');
  const nameOf = (p: (typeof RAKATS)[number]['prayer']) => (p === 'jumuah' ? t('guide.jumuah') : t(`prayer.${p}`));
  return (
    <Card>
      <View style={styles.tableRow} accessible>
        <AppText variant="caption" color="textSecondary" style={styles.nameCell} />
        {(['sunnahBefore', 'fard', 'sunnahAfter', 'witr'] as const).map((k) => (
          <AppText key={k} variant="caption" color="textSecondary" align="center" style={styles.cell}>
            {t(`guide.${k}`)}
          </AppText>
        ))}
      </View>
      {RAKATS.map((r) => (
        <View
          key={r.prayer}
          accessible
          accessibilityLabel={t('guide.rowLabel', { name: nameOf(r.prayer), before: r.before, fard: r.fard, after: r.after, witr: r.witr ?? 0 })}
          style={[styles.tableRow, { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}
        >
          <AppText variant="label" style={styles.nameCell}>
            {nameOf(r.prayer)}
          </AppText>
          <AppText align="center" color="textSecondary" style={styles.cell}>
            {cell(r.before)}
          </AppText>
          <View style={styles.cell}>
            <View style={[styles.fard, { backgroundColor: colors.accent }]}>
              <AppText variant="label" style={{ color: colors.onAccent }} maxFontSizeMultiplier={1.2}>
                {cell(r.fard)}
              </AppText>
            </View>
          </View>
          <AppText align="center" color="textSecondary" style={styles.cell}>
            {cell(r.after)}
          </AppText>
          <AppText align="center" color="textSecondary" style={styles.cell}>
            {cell(r.witr)}
          </AppText>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: spacing.md },
  list: { paddingVertical: spacing.xs },
  actions: { flexDirection: 'row', gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  number: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  figure: { borderRadius: radius.lg, alignItems: 'center', paddingVertical: spacing.lg },
  phrase: { borderRadius: radius.md, padding: spacing.lg, gap: spacing.sm },
  item: { flexDirection: 'row', gap: spacing.md },
  bullet: { width: 6, height: 6, borderRadius: 3, marginTop: 11 },
  adhan: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingBottom: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth },
  times: { minWidth: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  tableRow: { flexDirection: 'row', alignItems: 'center', minHeight: 52 },
  nameCell: { flex: 1.3 },
  cell: { flex: 1, alignItems: 'center' },
  fard: { minWidth: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
