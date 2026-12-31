import { useSyncExternalStore } from 'react';
import { createAudioPlaylist, setAudioModeAsync, type AudioPlaylist, type AudioPlaylistStatus } from 'expo-audio';

import { getSurahMeta } from '@/content';
import { takeOver } from '@/services/nowPlaying';

import { verseAudioUrl } from './constants';

export interface RecitationState {
  surah: number;
  ayah: number;
  playing: boolean;
  loading: boolean;
  repeat: boolean;
  /** The verses being repeated together, or null. */
  range: { from: number; to: number } | null;
  /** When the sleep timer stops the recitation. */
  sleepAt: number | null;
  failed: boolean;
}

const LOAD_TIMEOUT_MS = 15_000;

let state: RecitationState | null = null;
let playlist: AudioPlaylist | null = null;
let firstAyah = 1;
let lastAyah = 1;
let reciter = 0;
let loadTimer: ReturnType<typeof setTimeout> | undefined;
let sleepTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function update(next: RecitationState | null) {
  const same = next && state && (Object.keys(next) as (keyof RecitationState)[]).every((k) => next[k] === state?.[k]);
  if (same) return;
  const wasLoading = state?.loading ?? false;
  state = next;
  if (!next?.loading) clearTimeout(loadTimer);
  else if (!wasLoading) loadTimer = setTimeout(giveUp, LOAD_TIMEOUT_MS);
  listeners.forEach((l) => l());
}

/** Any verse can stall, not just the first: the connection may drop halfway through a surah. */
function giveUp() {
  if (!state) return;
  release();
  update({ ...state, playing: false, loading: false, failed: true });
}

function release() {
  playlist?.pause();
  playlist?.release();
  playlist = null;
}

function onStatus(source: AudioPlaylist, status: AudioPlaylistStatus) {
  if (source !== playlist || !state) return;
  // Phones slow timers down while the screen is off, but the player keeps reporting.
  if (state.sleepAt && Date.now() >= state.sleepAt) {
    stop();
    return;
  }
  const lastTrack = status.currentIndex >= status.trackCount - 1;
  if (status.didJustFinish && lastTrack && !state.repeat && !state.range) {
    stop();
    return;
  }
  // The web player does not report a preloaded verse as loaded, so progress counts as proof too.
  const waiting = status.currentTime === 0 && (!status.isLoaded || status.isBuffering);
  update({
    ...state,
    ayah: firstAyah + status.currentIndex,
    playing: status.playing,
    loading: waiting && (status.playing || state.loading),
    failed: false,
  });
}

/** Plays from a verse to the end of its surah. The system moves between verses, so it works with the screen off. */
export function playFrom(surah: number, ayah: number, reciterId: number, repeat = false) {
  start(surah, ayah, reciterId, repeat, null);
}

/** Recites a few verses over and over, which helps with memorising. */
export function repeatRange(surah: number, from: number, to: number, reciterId: number) {
  start(surah, from, reciterId, false, { from, to });
}

function start(surah: number, ayah: number, reciterId: number, repeat: boolean, range: RecitationState['range']) {
  const sleepAt = state?.sleepAt ?? null;
  takeOver(stop);
  release();
  // Each start gets the full time to load.
  clearTimeout(loadTimer);
  state = null;
  reciter = reciterId;
  firstAyah = ayah;
  lastAyah = range?.to ?? getSurahMeta(surah).count;
  update({ surah, ayah, playing: true, loading: true, repeat, range, sleepAt, failed: false });
  void setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => undefined);
  const next = createAudioPlaylist({
    sources: Array.from({ length: lastAyah - ayah + 1 }, (_, i) => ({ uri: verseAudioUrl(reciterId, surah, ayah + i) })),
    loop: loopMode(repeat, range),
    updateInterval: 400,
  });
  playlist = next;
  next.addListener('playlistStatusUpdate', (status) => onStatus(next, status));
  next.play();
}

const loopMode = (repeat: boolean, range: RecitationState['range']) => (repeat ? 'single' : range ? 'all' : 'none');

/** Stops the recitation after some minutes. Null turns the timer off. */
export function sleepAfter(minutes: number | null) {
  if (!state) return;
  clearTimeout(sleepTimer);
  if (minutes !== null) sleepTimer = setTimeout(stop, minutes * 60_000);
  update({ ...state, sleepAt: minutes === null ? null : Date.now() + minutes * 60_000 });
}

export function togglePlay() {
  if (!state) return;
  if (!playlist) start(state.surah, state.range?.from ?? state.ayah, reciter, state.repeat, state.range);
  else if (state.playing) playlist.pause();
  else playlist.play();
}

/** Pauses or resumes when this is the verse being recited. Says whether it was. */
export function toggleIfReciting(surah: number, ayah: number) {
  if (state?.surah !== surah || state.ayah !== ayah) return false;
  togglePlay();
  return true;
}

export function skip(by: 1 | -1) {
  if (!state) return;
  const target = state.ayah + by;
  if (target < (state.range?.from ?? 1) || target > lastAyah) return;
  if (!playlist || target < firstAyah) start(state.surah, state.range?.from ?? target, reciter, state.repeat, state.range);
  else playlist.skipTo(target - firstAyah);
}

export function toggleRepeat() {
  if (!state) return;
  const repeat = !state.repeat;
  if (playlist) playlist.loop = loopMode(repeat, state.range);
  update({ ...state, repeat });
}

export function stop() {
  release();
  clearTimeout(sleepTimer);
  update(null);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useRecitation = () => useSyncExternalStore(subscribe, () => state, () => null);

export const useRecitationPlaying = () => useSyncExternalStore(subscribe, () => state?.playing ?? false, () => false);

/** Only re-renders the verse whose highlight changes. */
export const useIsReciting = (surah: number, ayah: number) =>
  useSyncExternalStore(subscribe, () => state?.surah === surah && state.ayah === ayah, () => false);
