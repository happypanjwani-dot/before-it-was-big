// Score for suspense films: a ticking build, near-silence before the reveal, then a warm release.
import { SR, hz, wav } from './music.js';

export function makeSuspenseAudio(dir, { total, dark, reveal, warm }) {
  const out = new Float32Array(Math.ceil(total * SR));
  const add = (at, dur, fn) => {
    const s = Math.round(at * SR);
    for (let i = 0; i < dur * SR && s + i < out.length; i++) if (s + i >= 0) out[s + i] += fn(i / SR);
  };
  const pluck = (at, midi, gain, decay = 6) => add(at, 1.1, (t) => {
    const f = hz(midi);
    return (Math.sin(2 * Math.PI * f * t) + 0.45 * Math.sin(4 * Math.PI * f * t) + 0.2 * Math.sin(6 * Math.PI * f * t)) * Math.exp(-t * decay) * Math.min(1, t * 400) * gain;
  });
  const pad = (at, dur, notes, gain) => notes.forEach((n, k) => add(at, dur, (t) => {
    const f = hz(n) * (1 + 0.002 * Math.sin(2 * Math.PI * 4.5 * t + k));
    const env = Math.min(1, t / 0.6) * Math.min(1, (dur - t) / 0.5);
    return (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t)) * env * gain;
  }));
  const heart = (at, gain) => [0, 0.2].forEach((o, k) => add(at + o, 0.2, (t) => (Math.sin(2 * Math.PI * (95 * t + 3 * (1 - Math.exp(-t * 40)))) + 0.4 * Math.sin(2 * Math.PI * 190 * t)) * Math.exp(-t * 20) * gain * (k ? 0.7 : 1)));

  // 1. Build: the clock ticks and the figure gets louder until everything stops.
  const beat = 60 / 96;
  const figure = [57, 60, 64, 63, 57, 60, 65, 64];
  for (let i = 0; i * beat * 0.5 < dark; i++) {
    const at = i * beat * 0.5, grow = 0.45 + 0.55 * (at / dark);
    add(at, 0.03, (t) => Math.sin(2 * Math.PI * (i % 2 ? 2100 : 2700) * t) * Math.exp(-t * 190) * 0.16 * grow);
    pluck(at, figure[i % 8], 0.2 * grow, 7);
    if (i % 4 === 0) heart(at, 0.5 * grow);
  }
  const bar = beat * 4, chords = [[57, 60, 64], [53, 57, 60], [50, 57, 62], [52, 56, 59]];
  for (let b = 0; b * bar < dark; b++) pad(b * bar, Math.min(bar + 0.3, dark - b * bar), chords[b % 4], 0.05 + 0.05 * ((b * bar) / dark));

  // 2. Hold: only a heartbeat, then a riser into the reveal.
  for (let t = dark + 0.15; t < reveal - 0.3; t += 0.72) heart(t, 0.75);
  let low = 0;
  const rise = Math.min(1.3, reveal - dark);
  add(reveal - rise, rise, (t) => { const p = t / rise; low += (Math.random() * 2 - 1 - low) * (0.05 + 0.5 * p); return low * p * p * 0.6; });

  // 3. Reveal: one impact and a held minor chord.
  add(reveal, 1.6, (t) => (Math.sin(2 * Math.PI * (62 * t + 9 * (1 - Math.exp(-t * 18)))) * 1.3 + Math.sin(2 * Math.PI * 124 * t) * 0.5) * Math.exp(-t * 3.2) + (Math.random() * 2 - 1) * Math.exp(-t * 26) * 0.5);
  pad(reveal, warm - reveal + 0.3, [45, 57, 60, 64, 69], 0.08);

  // 4. Release: warm major arpeggio for the father and the ending.
  const soft = [[53, 60, 65, 69, 72], [48, 60, 64, 67, 72], [55, 59, 62, 67, 71], [57, 60, 64, 69, 72]];
  const slow = 60 / 84;
  for (let b = 0; warm + b * slow * 4 < total; b++) {
    const t0 = warm + b * slow * 4, c = soft[b % 4];
    pad(t0, Math.min(slow * 4 + 0.4, total - t0), c.slice(0, 4), 0.06);
    [0, 2, 3, 4, 3, 2, 4, 3].forEach((n, k) => pluck(t0 + (k * slow) / 2, c[n] + 12, 0.17, 3.5));
  }
  const fade = SR * 1.1;
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
  wav(`${dir}/score.wav`, out);

  let lp = 0, prev = 0;
  wav(`${dir}/whoosh.wav`, new Float32Array(Math.round(SR * 0.42)).map((_, i, a) => {
    const p = i / a.length, env = Math.sin(Math.PI * p) ** 2;
    lp += (Math.random() * 2 - 1 - lp) * (0.08 + 0.35 * env);
    const hp = lp - prev * 0.6; prev = lp;
    return hp * env;
  }));
  wav(`${dir}/pop.wav`, new Float32Array(Math.round(SR * 0.12)).map((_, i) => { const t = i / SR; return Math.sin(2 * Math.PI * (260 * t + 5 * (1 - Math.exp(-t * 60)))) * Math.exp(-t * 38); }));
  wav(`${dir}/rustle.wav`, new Float32Array(Math.round(SR * 2.4)).map((_, i, a) => {
    const t = i / SR, crackle = Math.random() < 0.004 + 0.01 * (i / a.length) ? 1 : 0;
    lp = lp * 0.93 + crackle * (Math.random() * 2 - 1);
    return (lp + (Math.random() * 2 - 1) * 0.04) * Math.min(1, t * 3) * Math.min(1, (a.length - i) / (SR * 0.5));
  }));
}
