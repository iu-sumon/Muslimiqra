import { useSyncExternalStore } from 'react';
import { createAudioPlaylist, setAudioModeAsync, type AudioPlaylist, type AudioPlaylistStatus } from 'expo-audio';

import { NAME_RECORDINGS } from '@/content/namesAudio';
import { takeOver } from '@/services/nowPlaying';

export interface NamePlayerState {
  id: number;
  playing: boolean;
  repeat: boolean;
  failed: boolean;
  /** Seconds into the recording of this name. */
  time: number;
}

const LAST = NAME_RECORDINGS.length;
const START_TIMEOUT_MS = 10_000;

let state: NamePlayerState = { id: 1, playing: false, repeat: false, failed: false, time: 0 };
let playlist: AudioPlaylist | null = null;
let firstId = 1;
/** The last name was heard, so Play begins again from the first. */
let ended = false;
let startTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function update(change: Partial<NamePlayerState>) {
  const next = { ...state, ...change };
  if ((Object.keys(next) as (keyof NamePlayerState)[]).every((k) => next[k] === state[k])) return;
  state = next;
  listeners.forEach((l) => l());
}

function release() {
  clearTimeout(startTimer);
  playlist?.pause();
  playlist?.release();
  playlist = null;
}

function onStatus(source: AudioPlaylist, status: AudioPlaylistStatus) {
  if (source !== playlist) return;
  if (status.currentTime > 0) clearTimeout(startTimer);
  if (status.didJustFinish && status.currentIndex >= status.trackCount - 1 && !state.repeat) {
    release();
    ended = true;
    update({ playing: false, time: 0 });
    return;
  }
  update({ id: firstId + status.currentIndex, playing: status.playing, time: status.currentTime, failed: false });
}

/** Plays from a name to the last one. The system moves between them, so it goes on with the screen off. */
export function playNames(id: number) {
  takeOver(stopNames);
  release();
  ended = false;
  firstId = id;
  update({ id, playing: true, failed: false, time: 0 });
  void setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => undefined);
  const next = createAudioPlaylist({ sources: NAME_RECORDINGS.slice(id - 1), loop: state.repeat ? 'single' : 'none', updateInterval: 100 });
  playlist = next;
  next.addListener('playlistStatusUpdate', (status) => onStatus(next, status));
  startTimer = setTimeout(() => {
    release();
    update({ playing: false, failed: true });
  }, START_TIMEOUT_MS);
  next.play();
}

export function toggleNames() {
  if (!playlist) playNames(ended ? 1 : state.id);
  else if (state.playing) {
    clearTimeout(startTimer);
    playlist.pause();
  } else playlist.play();
}

/** Moves to another name. It is heard only if the player was already running. */
export function goToName(id: number) {
  if (id < 1 || id > LAST) return;
  if (state.playing) playNames(id);
  else showName(id);
}

/** Puts a name in the player without a sound. */
export function showName(id: number) {
  release();
  ended = false;
  update({ id, playing: false, failed: false, time: 0 });
}

/** For links to a name: leaves the player alone when that name is already on. */
export function showIfOther(id: number) {
  if (id !== state.id) showName(id);
}

export function toggleNameRepeat() {
  const repeat = !state.repeat;
  if (playlist) playlist.loop = repeat ? 'single' : 'none';
  update({ repeat });
}

export function stopNames() {
  release();
  update({ playing: false, time: 0 });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** One field of the player. The time changes ten times a second, so only what shows it should ask for it. */
export function useNamePlayer<K extends keyof NamePlayerState>(field: K): NamePlayerState[K] {
  const read = () => state[field];
  return useSyncExternalStore(subscribe, read, read);
}
