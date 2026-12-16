// YouTube sign-in (once) and upload. Keys live in .env, which is never committed.
import fs from 'node:fs';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';

if (fs.existsSync('.env')) process.loadEnvFile('.env');
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

export const isConnected = () => ['YOUTUBE_CLIENT_ID', 'YOUTUBE_CLIENT_SECRET', 'YOUTUBE_REFRESH_TOKEN'].every((k) => process.env[k]);

async function token(params) {
  const r = await fetch(TOKEN_URL, {
    method: 'POST',
    body: new URLSearchParams({ client_id: process.env.YOUTUBE_CLIENT_ID, client_secret: process.env.YOUTUBE_CLIENT_SECRET, ...params }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`Google sign-in failed: ${j.error_description || j.error}. Run: npm run connect-youtube`);
  return j;
}

// Opens Google's own consent page and stores the resulting refresh token.
export async function connect() {
  if (!process.env.YOUTUBE_CLIENT_ID || !process.env.YOUTUBE_CLIENT_SECRET) throw new Error('Put YOUTUBE_CLIENT_ID and YOUTUBE_CLIENT_SECRET in .env first. See "Connect YouTube" in README.md.');
  const state = crypto.randomBytes(16).toString('hex');
  const verifier = crypto.randomBytes(32).toString('base64url');
  const server = http.createServer();
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const redirect = `http://127.0.0.1:${server.address().port}`;
  const url = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id: process.env.YOUTUBE_CLIENT_ID, redirect_uri: redirect, response_type: 'code', state,
    scope: 'https://www.googleapis.com/auth/youtube.upload', access_type: 'offline', prompt: 'consent',
    code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256',
  })}`;
  console.log(`Opening Google sign-in. If nothing opens, paste this into your browser:\n${url}`);
  if (process.platform === 'win32') spawn('rundll32', ['url.dll,FileProtocolHandler', url], { stdio: 'ignore' }).on('error', () => {});
  const code = await new Promise((ok, fail) => {
    server.on('request', (req, res) => {
      const q = new URL(req.url, redirect).searchParams;
      if (!q.has('code') && !q.has('error')) return res.writeHead(404).end();
      const good = q.get('state') === state && q.has('code');
      res.end(good ? 'YouTube is connected. You can close this tab.' : 'Sign-in failed. Return to the terminal.');
      good ? ok(q.get('code')) : fail(new Error(`Sign-in refused: ${q.get('error') || 'state mismatch'}`));
    });
  }).finally(() => server.close());
  const { refresh_token } = await token({ grant_type: 'authorization_code', code, redirect_uri: redirect, code_verifier: verifier });
  const rest = fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('YOUTUBE_REFRESH_TOKEN='));
  fs.writeFileSync('.env', [...rest, `YOUTUBE_REFRESH_TOKEN=${refresh_token}`, ''].join('\n'));
  console.log('YouTube is connected.');
}

export async function upload({ file, title, description, synthetic = false, privacy = 'public' }) {
  const { access_token } = await token({ grant_type: 'refresh_token', refresh_token: process.env.YOUTUBE_REFRESH_TOKEN });
  const auth = { Authorization: `Bearer ${access_token}` };
  const video = fs.readFileSync(file);
  const start = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': String(video.length) },
    body: JSON.stringify({
      snippet: { title: title.slice(0, 100), description, categoryId: '27' },
      status: { privacyStatus: privacy, selfDeclaredMadeForKids: false, containsSyntheticMedia: synthetic },
    }),
  });
  if (!start.ok) throw new Error(`YouTube refused the upload: ${await start.text()}`);
  const done = await fetch(start.headers.get('location'), { method: 'PUT', headers: { ...auth, 'Content-Type': 'video/mp4' }, body: video });
  const j = await done.json();
  if (!done.ok) throw new Error(`YouTube upload failed: ${JSON.stringify(j)}`);
  return { id: j.id, url: `https://www.youtube.com/shorts/${j.id}`, privacy: j.status.privacyStatus };
}
