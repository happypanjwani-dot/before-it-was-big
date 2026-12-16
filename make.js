// node make.js "the name hidden in a shampoo sachet"  ->  output/the-name-hidden-in-a-shampoo-sachet.mp4
// topic -> script (claude -p) -> voice + word timings (Edge TTS) -> visuals + captions (Remotion) -> MP4
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { speak } from './lib/voice.js';
import { makeMusic } from './lib/music.js';
import { makeSuspenseAudio } from './lib/suspense.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
process.chdir(ROOT);
const FPS = 30;
const VOICE = process.env.VOICE || 'en-IN-PrabhatNeural';
const ICONS = ['popcorn', 'cup', 'bag', 'phone', 'sachet'];
const TYPES = ['hook', 'menu', 'compare', 'punch', 'cta'];
const ARTS = ['giant', 'pigeons', 'leave', 'room', 'rival', 'offer', 'rain', 'dark', 'brothers', 'father', 'end']; // illustrated acts in src/Suspense.jsx

const args = process.argv.slice(2);
const scriptOnly = args.includes('--script-only');
let topic = args.filter((a) => !a.startsWith('--')).join(' ').trim();
if (args.includes('--next')) {
  // Scheduled runs: take the first topic that has no video yet.
  topic = fs.readFileSync('topics.txt', 'utf8').split(/\r?\n/).map((t) => t.trim()).find((t) => t && !fs.existsSync(`output/${slugify(t)}.mp4`) && (!args.includes('--saved') || fs.existsSync(`scripts/${slugify(t)}.json`)));
  if (!topic) { console.log('No topic left in topics.txt to make.'); process.exit(0); }
}
if (!topic) { console.error('Usage: node make.js "the name hidden in a shampoo sachet"'); process.exit(1); }

function slugify(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60); }

// The voice service drops punctuation. Put it back so captions break where sentences do.
function punctuate(say, words) {
  let at = 0;
  return words.map((w) => {
    const i = say.indexOf(w.t, at);
    if (i < 0) return { ...w, stop: false };
    at = i + w.t.length;
    const mark = say.slice(at).match(/^[.,!?:;]+/)?.[0] || '';
    return { ...w, t: w.t + mark.replace(/[.,:;]/g, ''), stop: mark !== '' };
  });
}

function validate(s) {
  const fail = (m) => { throw new Error(`Bad script: ${m}`); };
  if (!Array.isArray(s?.scenes) || s.scenes.length < 4) fail('needs at least 4 scenes');
  if (s.film === 'suspense') {
    s.scenes.forEach((x, i) => { if (!ARTS.includes(x.art) || !x.say?.trim()) fail(`act ${i} needs a known art and something to say`); });
    for (const a of ['dark', 'brothers', 'father']) if (!s.scenes.some((x) => x.art === a)) fail(`suspense film needs the ${a} act`);
    return s;
  }
  if (s.scenes[0].type !== 'hook') fail('first scene must be a hook');
  if (s.scenes.at(-1).type !== 'cta') fail('last scene must be a cta');
  s.scenes.forEach((x, i) => {
    if (!TYPES.includes(x.type)) fail(`scene ${i} has unknown type ${x.type}`);
    if (!x.say?.trim()) fail(`scene ${i} has nothing to say`);
    if (['hook', 'punch', 'cta'].includes(x.type) && !x.text) fail(`scene ${i} needs text`);
    if (x.type === 'menu' && !(x.items?.length >= 1 && x.items.length <= 3 && x.items.every((it) => it.label && it.price))) fail(`scene ${i} needs 1-3 items with label and price`);
    if (x.type === 'compare' && !(x.from && x.to && x.big)) fail(`scene ${i} needs from, to and big`);
  });
  return s;
}

function writeScript(topic) {
  const example = fs.readFileSync('scripts/the-name-hidden-in-a-shampoo-sachet.json', 'utf8');
  const prompt = `You write 35-second vertical videos for "Before It Was Big", a page for young Indians who want to build something. Each video tells the untold human story of how a big business began.

Topic: ${topic}

Rules:
- 6 to 8 scenes, 70 to 90 spoken words in total. One founder, one turning point.
- Scene 1 is a "hook" under 9 words that opens a mystery. Answer it only in the second-last scene. The last scene is a "cta" that says "Follow Before It Was Big, for the next founder's story."
- In between: who they were, what went wrong, the odd thing they did about it.
- Use only well-documented facts. Never invent numbers, quotes, dates or feelings. If unsure of a detail, leave it out.
- "say" is spoken: write numbers as words, plain short sentences. "text" is on screen: 2 to 5 short words, each word at most 9 letters.
- menu items: label is one word of at most 7 letters, price at most 5 characters such as ₹400. "strike" is an optional item index to cross out.
- menu title is 1 or 2 words, such as The menu or The shelf. Items are drawn small to large; add "same": true when they are the same size.
- menu note is "(example prices)" unless every price is a documented fact.
- compare: "from" and "to" at most 16 characters, "big" at most 5 characters.
- icon is one of: ${ICONS.join(', ')}.

Reply with JSON only, in exactly this shape:
${example}`;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const r = spawnSync('claude -p', { input: prompt, encoding: 'utf8', shell: true, timeout: 180000 });
    if (r.status !== 0) throw new Error(`"claude -p" failed. Install Claude Code and log in, or add scripts/${slugify(topic)}.json by hand.\n${r.stderr || r.stdout || r.error || ''}`);
    try {
      return validate(JSON.parse(r.stdout.slice(r.stdout.indexOf('{'), r.stdout.lastIndexOf('}') + 1)));
    } catch (e) {
      if (attempt === 2) throw e;
      console.log(`  retrying: ${e.message}`);
    }
  }
}

const slug = slugify(topic);
const scriptFile = `scripts/${slug}.json`;
console.log(`1/4 Script   ${topic}`);
let script;
if (fs.existsSync(scriptFile)) {
  script = validate(JSON.parse(fs.readFileSync(scriptFile, 'utf8')));
  console.log(`  using saved ${scriptFile}`);
} else {
  script = writeScript(topic);
  fs.writeFileSync(scriptFile, JSON.stringify(script, null, 2) + '\n');
}
if (scriptOnly) process.exit(0);

console.log(`2/4 Voice    ${VOICE}`);
fs.mkdirSync(`public/audio/${slug}`, { recursive: true });
fs.mkdirSync('output', { recursive: true });
makeMusic('public/audio');
let start = 0;
const scenes = [];
for (const [i, s] of script.scenes.entries()) {
  const audio = `audio/${slug}/${i}.mp3`;
  const { seconds, words } = await speak(s.say, `public/${audio}`, VOICE, script.film ? { rate: s.rate || '+20%', pitch: '-4Hz' } : undefined);
  const tail = s.pause ?? (i === script.scenes.length - 1 ? 22 : 0);
  const frames = Math.ceil((seconds - (script.film ? 0.14 : 0)) * FPS) + tail;
  scenes.push({ ...s, audio, start, frames, words: punctuate(s.say, words).map((w) => ({ ...w, s: Math.round(w.s * FPS), e: Math.round(w.e * FPS) })) });
  start += frames;
}
console.log(`  ${(start / FPS).toFixed(1)} seconds`);

if (script.film === 'suspense') {
  const at = (art) => scenes.find((s) => s.art === art).start / FPS;
  makeSuspenseAudio('public/audio', { total: start / FPS, dark: at('dark'), reveal: at('brothers'), warm: at('father') });
}
console.log('3/4 Visuals and captions');
const inputProps = { scenes, total: start, music: 'audio/music.wav' };
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.jsx'), publicDir: path.resolve('public') });
const composition = await selectComposition({ serveUrl, id: script.look === 'photo' ? 'Documentary' : script.film === 'suspense' ? 'Suspense' : 'Short', inputProps });
const outputLocation = `output/${slug}.mp4`;

if (args.includes('--stills')) {
  for (const [i, s] of scenes.entries()) await renderStill({ composition, serveUrl, inputProps, frame: s.start + Math.round(s.frames * 0.85), output: `.remotion/still-${i}.png`, scale: 0.4 });
  console.log('  stills in .remotion/');
  process.exit(0);
}

let shown = -1;
await renderMedia({
  composition, serveUrl, inputProps, codec: 'h264', outputLocation,
  onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p > shown) { shown = p; console.log(`  ${p * 10}%`); } },
});
fs.writeFileSync(`output/${slug}.txt`, `${script.title}\n\n${script.description}\n`);
console.log(`4/4 Done     ${outputLocation}`);
process.exit(0);
