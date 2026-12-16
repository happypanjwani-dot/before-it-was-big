// Synthesises the background beat and the cut sound, so there is no copyrighted audio in the video.
import fs from 'node:fs';

export const SR = 44100;

export function wav(file, samples) {
  const peak = samples.reduce((m, x) => Math.max(m, Math.abs(x)), 0) || 1;
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + samples.length * 2, 4); buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((x, i) => buf.writeInt16LE(Math.round((x / peak) * 0.9 * 32767), 44 + i * 2));
  fs.writeFileSync(file, buf);
}

export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

export function makeMusic(dir) {
  const beat = 60 / 104, bars = 4;
  const out = new Float32Array(Math.round(SR * beat * 4 * bars));
  const add = (at, dur, fn) => {
    const s = Math.round(at * SR);
    for (let i = 0; i < dur * SR; i++) out[(s + i) % out.length] += fn(i / SR);
  };
  const roots = [45, 41, 48, 43]; // Am F C G
  const thirds = [3, 4, 4, 4];
  for (let b = 0; b < bars; b++) {
    const t0 = b * 4 * beat;
    for (const k of [0, 1.5, 2]) add(t0 + k * beat, 0.3, (t) => Math.sin(2 * Math.PI * (48 * t + 9 * (1 - Math.exp(-t * 30)) / 3)) * Math.exp(-t * 11) * 0.9);
    for (const k of [1, 3]) add(t0 + k * beat, 0.15, (t) => (Math.random() * 2 - 1) * Math.exp(-t * 32) * 0.35);
    for (let k = 0; k < 8; k++) add(t0 + (k * beat) / 2, 0.05, (t) => (Math.random() * 2 - 1) * Math.exp(-t * 110) * 0.16);
    for (const k of [0, 1.5, 2.5]) add(t0 + k * beat, 0.4, (t) => Math.sin(2 * Math.PI * hz(roots[b]) * t) * Math.exp(-t * 5) * 0.5);
    const chord = [12, 12 + thirds[b], 19, 24];
    [0, 1, 2, 3, 2, 1, 3, 2].forEach((c, k) => add(t0 + (k * beat) / 2, 0.45, (t) => {
      const f = hz(roots[b] + 12 + chord[c]);
      return (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t)) * Math.exp(-t * 8) * 0.22;
    }));
  }
  wav(`${dir}/music.wav`, out);

  const hit = new Float32Array(Math.round(SR * 0.22)).map((_, i) => {
    const t = i / SR;
    return Math.sin(2 * Math.PI * (70 * t + 6 * (1 - Math.exp(-t * 40)))) * Math.exp(-t * 20) + (Math.random() * 2 - 1) * Math.exp(-t * 60) * 0.3;
  });
  wav(`${dir}/hit.wav`, hit);
}
