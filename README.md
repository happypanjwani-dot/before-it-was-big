# Before It Was Big

**How big businesses really began: one founder, one struggle, 35 seconds.** A faceless page for young Indians who want to build something.

Topic in, finished 1080x1920 video out:

```
node make.js "he beat a giant with garbage"
```

The result lands in `output/he-beat-a-giant-with-garbage.mp4`, with the title and description beside it in a `.txt` file.

## Set up

1. Install [Node.js](https://nodejs.org) 22 or newer.
2. Run `npm install`.
3. Run the command above.

That example needs **no API key and no login**, because its script is already saved in `scripts/`. FFmpeg and the browser used for rendering come with Remotion, so the first run downloads them.

For a **new topic**, install [Claude Code](https://claude.com/claude-code) and log in. The pipeline calls `claude -p` to write the script. You can also write `scripts/<topic-slug>.json` yourself.

## How it works

| Step | What happens | File |
|---|---|---|
| Script | `claude -p` writes 6 to 8 scenes as JSON, which are checked and saved | `make.js` |
| Voice | A free Edge neural voice reads each scene and returns word timings | `lib/voice.js` |
| Visuals | Remotion animates five reusable scene types: hook, menu, compare, punch, cta | `src/Video.jsx` |
| Captions | Word timings drive the captions, with the spoken word highlighted | `src/Video.jsx` |
| Music | The beat and cut sounds are synthesised in code, so nothing is copyrighted | `lib/music.js` |

## Two kinds of video

- **Short:** any new topic. Claude writes the script and the five reusable scene types draw it.
- **Suspense film:** a script with `"film": "suspense"` uses the illustrated acts in `src/Suspense.jsx`. The score in `lib/suspense.js` builds, drops to a heartbeat, then releases on the reveal. These acts are drawn for one story, so they are not generated for new topics.

## Options

| Command | Does |
|---|---|
| `node make.js --next` | Makes the next topic in `topics.txt` that has no video yet |
| `node make.js --next --saved` | The same, but only topics with a saved script, so no login is needed. The daily GitHub Action in `.github/workflows/` runs this |
| `node make.js "topic" --script-only` | Writes the script and stops, so you can review it |
| `node make.js "topic" --stills` | Renders one preview frame per scene |
| `npm run logo` | Renders the page logo |

Set the `VOICE` environment variable to use another Edge voice, such as `en-IN-NeerjaNeural`.

New scripts should be fact-checked before posting: use `--script-only` first. Posting to the page is done by hand.
