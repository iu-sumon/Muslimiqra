import { useState } from 'react';

import { AppText, PrimaryButton } from '@/components/common';
import { Play } from '@/components/common/icons';
import { CountRow } from '@/components/forms/CountRow';
import { TextField } from '@/components/forms/TextField';
import { getSurahMeta } from '@/content';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

import { repeatRange } from '../recitation';
import { NOTE_LIMIT, setNote } from '../slice';

interface VerseToolProps {
  surah: number;
  ayah: number;
  onDone: () => void;
}

export function VerseNote({ surah, ayah, onDone }: VerseToolProps) {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const saved = useAppSelector((s) => s.quran.notes[`${surah}:${ayah}`] ?? '');
  const [text, setText] = useState(saved);
  return (
    <>
      <TextField label={t('track.noteLabel')} placeholder={t('track.noteHint')} value={text} onChangeText={setText} maxLength={NOTE_LIMIT} multiline style={{ minHeight: 130, paddingVertical: 12, textAlignVertical: 'top' }} />
      <AppText variant="caption" color="textSecondary">
        {t('track.noteBody')}
      </AppText>
      <PrimaryButton
        label={t('common.save')}
        disabled={text.trim() === saved}
        onPress={() => {
          dispatch(setNote({ surah, ayah, at: Date.now(), note: text }));
          onDone();
        }}
      />
    </>
  );
}

const FIRST_LENGTH = 3;

export function VerseRange({ surah, ayah, onDone }: VerseToolProps) {
  const { t } = useI18n();
  const reciterId = useAppSelector((s) => s.quran.prefs.reciterId);
  const { count } = getSurahMeta(surah);
  const [from, setFrom] = useState(ayah);
  const [to, setTo] = useState(Math.min(count, ayah + FIRST_LENGTH - 1));
  return (
    <>
      <CountRow
        label={t('track.rangeFrom')}
        value={from}
        min={1}
        max={count}
        onChange={(n) => {
          setFrom(n);
          if (n > to) setTo(n);
        }}
      />
      <CountRow label={t('track.rangeTo')} value={to} min={from} max={count} onChange={setTo} />
      <PrimaryButton
        icon={Play}
        label={t('track.rangePlay')}
        onPress={() => {
          repeatRange(surah, from, to, reciterId);
          onDone();
        }}
      />
    </>
  );
}
