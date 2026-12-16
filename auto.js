// node auto.js "your idea"  ->  script, video, YouTube post and GitHub push, with no questions asked.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

process.chdir(path.dirname(fileURLToPath(import.meta.url)));
if (process.platform === 'win32') process.env.PATH = `${process.env.APPDATA}\\npm;${process.env.PATH}`;
const { connect, isConnected, upload } = await import('./lib/youtube.js');

const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const idea = args.filter((a) => !a.startsWith('--')).join(' ').trim();
const stop = (m) => { console.error(m); process.exit(1); };
const run = (cmd, list) => { const r = spawnSync(cmd, list, { stdio: 'inherit' }); if (r.status !== 0) stop(`Stopped: ${cmd} ${list[0]} failed.`); };

if (args.includes('--connect')) { await connect().catch((e) => stop(e.message)); process.exit(0); }
if (!idea) stop('Usage: node auto.js "your idea"');

// Must match slugify() in make.js.
const slug = idea.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const video = `output/${slug}.mp4`;
const posted = fs.existsSync('posted.json') ? JSON.parse(fs.readFileSync('posted.json', 'utf8')) : {};
if (posted[slug]) stop(`Already posted: ${posted[slug].url}`);

if (!fs.existsSync(video)) run(process.execPath, ['make.js', idea]);
const { title, description, synthetic } = JSON.parse(fs.readFileSync(`scripts/${slug}.json`, 'utf8'));

if (dry) {
  console.log(`Dry run. Would post ${video}\nTitle: ${title}\nYouTube connected: ${isConnected()}`);
  process.exit(0);
}

let failed = '';
if (isConnected()) {
  try {
    posted[slug] = { ...(await upload({ file: video, title, description, synthetic })), at: new Date().toISOString() };
    fs.writeFileSync('posted.json', JSON.stringify(posted, null, 2) + '\n');
    console.log(`YouTube: ${posted[slug].url} (${posted[slug].privacy})`);
    if (posted[slug].privacy !== 'public') console.log('YouTube did not make it public. See "Connect YouTube" in README.md.');
  } catch (e) { failed = e.message; }
} else failed = 'YouTube is not connected, so the video was not posted. See "Connect YouTube" in README.md.';

// Saves only this video's files, so other work in the folder is never swept in.
const files = [`scripts/${slug}.json`, video, `output/${slug}.txt`, 'posted.json'].filter((f) => fs.existsSync(f));
run('git', ['add', '--', ...files]);
if (spawnSync('git', ['diff', '--cached', '--quiet', '--', ...files]).status !== 0) run('git', ['commit', '-q', '-m', `Add video: ${idea}`, '--', ...files]);
run('git', ['push', '-q']);
console.log('GitHub: pushed');
if (failed) stop(failed);
