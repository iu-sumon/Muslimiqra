/**
 * Prepares the recordings of the 99 names: trims the silence, brings them to the same loudness, leaves a short
 * pause after each name, and measures the shape drawn in the player.
 *
 *   FFMPEG=/path/to/ffmpeg node scripts/build-names-audio.mjs <folder with the original recordings>
 *
 * The originals are in app/src/main/res/raw of github.com/MohammedAbidNafi/99-Names-of-Allah (MIT licence).
 */
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

/** File names of the originals, in the order of src/content/names.json. */
const FILES = `allah rahman rahim malik quddus salam mumin muhaimin aziz jabbar mutakabbir khaliq bari musawwir ghaffar
qahhar wahhab razzaq fattah alim qabid basit khafid rafi muizz mudhill sami basir hakam adl latif khabir halim azim ghafur
shakur ali kabir hafiz muqit hasib jalil karim raqib mujib wasi hakim wadud majeed baith shahid haqq wakil qawi matin waliy
hamid muhsi mubdi muid muhyi mumit hayy qayyum wajid majid wahid samad qadir muqtadir muqaddim muakhkhir awwal akhir zahir
batin wali muta_ali barr tawwab muntaqim afuw rauf malik_ul_mulk dhu_l_jalali_wal_ikram muqsit jami ghaniy mughni mani darr
nafi nur hadi badi baqi warith rashid sabur`.split(/\s+/);
const RATE = 22050;
const LEAD = 0.25;
const PAUSE = 0.85;
const PEAK = 0.8;
const BARS = 48;

const [source] = process.argv.slice(2);
const ffmpeg = process.env.FFMPEG ?? 'ffmpeg';
if (!source) throw new Error('Give the folder with the original recordings.');
if (new Set(FILES).size !== 99) throw new Error('There must be 99 different files.');
const root = path.join(import.meta.dirname, '..');
const audio = path.join(root, 'assets/audio/names');
fs.mkdirSync(audio, { recursive: true });

const decode = (file) => {
  const raw = execFileSync(ffmpeg, ['-v', 'error', '-i', file, '-ac', '1', '-ar', `${RATE}`, '-f', 'f32le', '-'], { maxBuffer: 1e8 });
  return new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
};

const shapes = FILES.map((name, i) => {
  const samples = decode(path.join(source, `${name}.${name === 'allah' ? 'ogg' : 'mp3'}`));
  const peak = samples.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
  const loud = (v) => Math.abs(v) > peak * 0.03;
  // A little is kept on both sides, so soft letters at the end are not cut.
  const from = Math.max(0, Math.round(samples.findIndex(loud) - 0.1 * RATE));
  const to = Math.min(samples.length, Math.round(samples.findLastIndex(loud) + 0.16 * RATE));
  const voice = samples.slice(from, to).map((v, k, all) => v * (PEAK / peak) * Math.min(1, k / (0.05 * RATE), (all.length - 1 - k) / (0.08 * RATE)));

  const out = new Float32Array(Math.round((LEAD + PAUSE) * RATE) + voice.length);
  out.set(voice, Math.round(LEAD * RATE));
  execFileSync(ffmpeg, ['-v', 'error', '-y', '-f', 'f32le', '-ar', `${RATE}`, '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '48k', path.join(audio, `${String(i + 1).padStart(3, '0')}.mp3`)], { input: Buffer.from(out.buffer) });

  const size = out.length / BARS;
  const levels = Array.from({ length: BARS }, (_, b) => {
    const part = out.subarray(Math.floor(b * size), Math.floor((b + 1) * size));
    return Math.sqrt(part.reduce((sum, v) => sum + v * v, 0) / part.length);
  });
  const smooth = levels.map((v, b) => ((levels[b - 1] ?? 0) + 2 * v + (levels[b + 1] ?? 0)) / 4);
  const top = Math.max(...smooth);
  return { seconds: Number((out.length / RATE).toFixed(2)), levels: smooth.map((v) => Math.round((v / top) * 100)) };
});

fs.writeFileSync(path.join(root, 'src/content/names-audio.json'), `[\n${shapes.map((s) => `  ${JSON.stringify(s)}`).join(',\n')}\n]\n`);
fs.writeFileSync(
  path.join(root, 'src/content/namesAudio.ts'),
  `// Written by scripts/build-names-audio.mjs. The bundler needs every file named one by one.
export const NAME_RECORDINGS: number[] = [
${FILES.map((_, i) => `  require('@assets/audio/names/${String(i + 1).padStart(3, '0')}.mp3'),`).join('\n')}
];
`,
);
console.log(`99 recordings, ${Math.round(shapes.reduce((n, s) => n + s.seconds, 0))} seconds`);
