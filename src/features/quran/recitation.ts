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
  failed: boolean;
}

const LOAD_TIMEOUT_MS = 15_000;

let state: RecitationState | null = null;
let playlist: AudioPlaylist | null = null;
let firstAyah = 1;
let reciter = 0;
let loadTimer: ReturnType<typeof setTimeout> | undefined;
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
  const lastTrack = status.currentIndex >= status.trackCount - 1;
  if (status.didJustFinish && lastTrack && !state.repeat) {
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
  takeOver(stop);
  stop();
  reciter = reciterId;
  firstAyah = ayah;
  const count = getSurahMeta(surah).count;
  update({ surah, ayah, playing: true, loading: true, repeat, failed: false });
  void setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => undefined);
  const next = createAudioPlaylist({
    sources: Array.from({ length: count - ayah + 1 }, (_, i) => ({ uri: verseAudioUrl(reciterId, surah, ayah + i) })),
    loop: repeat ? 'single' : 'none',
    updateInterval: 400,
  });
  playlist = next;
  next.addListener('playlistStatusUpdate', (status) => onStatus(next, status));
  next.play();
}

export function togglePlay() {
  if (!state) return;
  if (!playlist) playFrom(state.surah, state.ayah, reciter, state.repeat);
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
  if (target < 1 || target > getSurahMeta(state.surah).count) return;
  if (!playlist || target < firstAyah) playFrom(state.surah, target, reciter, state.repeat);
  else playlist.skipTo(target - firstAyah);
}

export function toggleRepeat() {
  if (!state) return;
  const repeat = !state.repeat;
  if (playlist) playlist.loop = repeat ? 'single' : 'none';
  update({ ...state, repeat });
}

export function stop() {
  release();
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
