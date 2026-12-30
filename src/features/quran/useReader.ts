import { useCallback, useEffect, useRef, useState } from 'react';
import type { FlashListRef } from '@shopify/flash-list';

import { getSurahText } from '@/content';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

import { useGetTranslationQuery } from './api';
import { TRANSLATIONS } from './constants';
import { recordReading } from './slice';

const SAVE_DELAY = 700;
/** Shows the list anyway if it never reports that it has loaded. */
const SETTLE_LIMIT = 1500;

export function useTranslation(surah: number, show: boolean) {
  const { lang } = useI18n();
  const translationId = useAppSelector((s) => s.quran.prefs.translationId);
  // A translation chosen in the other language does not apply here.
  const online = show && TRANSLATIONS.some((x) => x.id === translationId && x.lang === lang);
  const { currentData, isFetching, isError } = useGetTranslationQuery({ translationId: Number(translationId), surah }, { skip: !online });
  if (!show) return { lines: null, loading: false, failed: false };
  if (online && !isError) return { lines: currentData ?? null, loading: isFetching && !currentData, failed: false };
  return { lines: getSurahText(surah)[lang], loading: false, failed: online };
}

/** Saves the place once the reader has stayed on it for a moment. */
export function useReadingRecord(surah: number, ayah: number) {
  const dispatch = useAppDispatch();
  useEffect(() => {
    const timer = setTimeout(() => dispatch(recordReading({ surah, ayah, at: Date.now() })), SAVE_DELAY);
    return () => clearTimeout(timer);
  }, [dispatch, surah, ayah]);
}

/**
 * Opens a list at one row. FlashList 2.3 can land many verses off with initialScrollIndex, because rows
 * after the target keep outdated positions. Scrolling once it has loaded is exact, so the list stays
 * hidden (`settled` is false) until then.
 */
export function useStartAt(index: number) {
  const list = useRef<FlashListRef<number>>(null);
  const [settled, setSettled] = useState(index === 0);
  const settledRef = useRef(settled);
  const finishSettling = useCallback(() => {
    settledRef.current = true;
    setSettled(true);
  }, []);
  const onLoad = useCallback(() => {
    if (settledRef.current) return;
    if (!list.current) finishSettling();
    else list.current.scrollToIndex({ index, animated: false }).then(finishSettling, finishSettling);
  }, [index, finishSettling]);
  useEffect(() => {
    if (settledRef.current) return;
    const timer = setTimeout(finishSettling, SETTLE_LIMIT);
    return () => clearTimeout(timer);
  }, [finishSettling]);
  return { list, settled, settledRef, onLoad };
}
