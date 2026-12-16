// Free neural voice (no API key). Returns the length and the timing of every spoken word.
import fs from 'node:fs';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const BYTES_PER_SECOND = 96000 / 8; // constant-bitrate MP3 below
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function once(text, file, voice, prosody) {
  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, { wordBoundaryEnabled: true });
    const { audioStream, metadataStream } = tts.toStream(escape(text), prosody);
    const audio = [], words = [];
    metadataStream.on('data', (d) => {
      for (const m of JSON.parse(d.toString()).Metadata) {
        if (m.Type !== 'WordBoundary') continue;
        const s = m.Data.Offset / 1e7;
        words.push({ t: m.Data.text.Text, s, e: s + m.Data.Duration / 1e7 });
      }
    });
    await new Promise((ok, fail) => {
      audioStream.on('data', (d) => audio.push(d));
      audioStream.on('end', ok);
      audioStream.on('error', fail);
      metadataStream.on('error', fail);
    });
    const buf = Buffer.concat(audio);
    if (!buf.length || !words.length) throw new Error('voice service returned no audio or no word timings');
    fs.writeFileSync(file, buf);
    // The service pads the end with silence; keep a short breath instead.
    return { seconds: Math.min(buf.length / BYTES_PER_SECOND, words.at(-1).e + 0.28), words };
  } finally {
    tts.close();
  }
}

export async function speak(text, file, voice, prosody = { rate: '+14%' }) {
  for (let attempt = 1; ; attempt++) {
    try { return await once(text, file, voice, prosody); }
    catch (e) {
      if (attempt === 3) throw new Error(`Voice failed for "${text}": ${e.message}`);
      await new Promise((r) => setTimeout(r, attempt * 1500));
    }
  }
}
