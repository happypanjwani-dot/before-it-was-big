import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, HEAVY, MONO, Icon, Tag } from './theme.jsx';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const usePop = (delay = 0, damping = 13) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness: 190, mass: 0.7 } });
};
const Stage = ({ children, bg = C.yellow }) => (
  <AbsoluteFill style={{ background: bg }}>
    <div style={{ position: 'absolute', top: 250, left: 60, right: 60, height: 1060, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
  </AbsoluteFill>
);

const Slam = ({ word, delay, size, color }) => {
  const p = usePop(delay, 15);
  return <span style={{ display: 'inline-block', marginRight: size * 0.22, fontSize: size, color, transform: `scale(${interpolate(p, [0, 1], [1.7, 1])})`, opacity: Math.min(1, p * 3) }}>{word}</span>;
};
const Headline = ({ text, color = C.ink, accent = C.red, size: max = 150, gap = 4 }) => {
  const words = text.split(' ');
  const size = Math.min(max, 940 / (Math.max(...words.map((w) => w.length)) * 0.83)); // longest word always fits
  return (
    <div style={{ fontFamily: HEAVY, lineHeight: 0.98, textTransform: 'uppercase', textAlign: 'center' }}>
      {words.map((w, i) => <Slam key={i} word={w} delay={i * gap} size={size} color={i === words.length - 1 ? accent : color} />)}
    </div>
  );
};

const Hook = ({ scene }) => {
  const frame = useCurrentFrame();
  const p = usePop(0);
  return (
    <Stage>
      <div style={{ transform: `scale(${0.75 + p * 0.25 + frame * 0.0012}) rotate(${Math.sin(frame / 7) * 4}deg)`, marginBottom: 40 }}>
        <Icon name={scene.icon} size={520} />
      </div>
      <Headline text={scene.text} size={132} gap={3} />
    </Stage>
  );
};

const MenuItem = ({ item, delay, size, icon, struck, strikeAt }) => {
  const frame = useCurrentFrame();
  // Unrevealed items wait as faint outlines with a blank tag, so the screen is never empty.
  const p = usePop(delay);
  const enter = usePop(0);
  const shown = frame >= delay;
  const x = interpolate(frame, [strikeAt, strikeAt + 8], [0, 100], clamp);
  return (
    <div style={{ width: 310, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${(1 - enter) * 260}px) scale(${shown ? 0.8 + p * 0.2 : 0.8})`, opacity: shown ? 1 : 0.28 }}>
      <div style={{ position: 'relative' }}>
        <Icon name={icon} size={size} />
        {struck && x > 0 && (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <path d="M5 8L95 92 M95 8L5 92" stroke={C.ink} strokeWidth="9" strokeDasharray="130" strokeDashoffset={130 - x * 1.3} />
          </svg>
        )}
      </div>
      <div style={{ fontFamily: MONO, fontSize: 48, marginTop: 24, color: C.ink }}>{item.label}</div>
      <Tag width={300} height={120} fill={struck && x > 0 ? C.red : C.ink} style={{ marginTop: 14, transform: 'rotate(-3deg)' }}>
        <span style={{ fontFamily: MONO, fontSize: 64, color: C.paper }}>{shown ? item.price : '₹?'}</span>
      </Tag>
    </div>
  );
};
const Menu = ({ scene }) => {
  const n = scene.items.length;
  // Items land on the word that names them; otherwise they are evenly staggered.
  const hits = scene.items.map((it) => scene.words.find((w) => norm(w.t) === norm(it.label))?.s);
  const synced = hits.every((h) => h !== undefined) && scene.strike === undefined;
  return (
    <Stage>
      <div style={{ fontFamily: MONO, fontSize: 52, color: C.ink, width: 900, textAlign: 'center', borderTop: `8px dashed ${C.ink}`, borderBottom: `8px dashed ${C.ink}`, padding: '16px 0', marginBottom: 70 }}>{(scene.title || 'The menu').toUpperCase()} <span style={{ fontSize: 34 }}>{scene.note || '(example prices)'}</span></div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 14 }}>
        {scene.items.map((it, i) => (
          <MenuItem key={i} item={it} icon={scene.icon} delay={synced ? hits[i] - 2 : i * 7} size={n === 1 || scene.same ? 400 : 270 + (i * 190) / (n - 1)} struck={scene.strike === i} strikeAt={scene.frames * 0.68} />
        ))}
      </div>
    </Stage>
  );
};

const Compare = ({ scene }) => {
  const frame = useCurrentFrame();
  const at = Math.round(scene.frames * 0.5);
  const a = usePop(0), b = usePop(9), big = usePop(at, 9);
  const row = { fontFamily: MONO, fontSize: 68, background: C.paper, color: C.ink, width: 820, padding: '36px 44px', textAlign: 'center' };
  return (
    <Stage>
      <div style={{ ...row, transform: `translateX(${(a - 1) * 1000}px) rotate(-2deg)` }}>{scene.from}</div>
      <div style={{ ...row, marginTop: 28, background: C.ink, color: C.paper, transform: `translateX(${(1 - b) * 1000}px) rotate(1.5deg)` }}>{scene.to}</div>
      {frame < at && <div style={{ fontFamily: HEAVY, fontSize: 300, lineHeight: 1, marginTop: 80, color: C.ink, transform: `scale(${b}) rotate(${Math.sin(frame / 4) * 7}deg)` }}>?</div>}
      <div style={{ display: frame < at ? 'none' : 'block', fontFamily: HEAVY, fontSize: scene.big.length > 5 ? 190 : 300, lineHeight: 1, color: C.red, marginTop: 80, transform: `scale(${interpolate(big, [0, 1], [2.2, 1]) + Math.sin(frame / 5) * 0.012})` }}>{scene.big.split(/(₹)/).map((t, i) => t === '₹' ? <span key={i} style={{ fontFamily: MONO, WebkitTextStroke: `10px ${C.red}` }}>₹</span> : t)}</div>
    </Stage>
  );
};

const Punch = ({ scene }) => {
  const frame = useCurrentFrame();
  const shake = frame < 14 ? Math.sin(frame * 2.6) * (14 - frame) : 0;
  return (
    <Stage bg={C.red}>
      <div style={{ transform: `translateX(${shake}px) rotate(-4deg) scale(${1 + frame * 0.0009})` }}>
        <Headline text={scene.text} color={C.paper} accent={C.yellow} size={190} gap={5} />
      </div>
    </Stage>
  );
};

const Cta = ({ scene }) => {
  const frame = useCurrentFrame();
  const p = usePop(0);
  return (
    <Stage>
      <Tag width={900} height={420} style={{ transform: `rotate(${-6 + Math.sin(frame / 9) * 2.5}deg) scale(${p})` }}>
        <div style={{ fontFamily: HEAVY, color: C.yellow, fontSize: 90, whiteSpace: 'nowrap', lineHeight: 0.98 }}>BEFORE IT<br /><span style={{ color: C.paper }}>WAS BIG</span></div>
      </Tag>
      <div style={{ marginTop: 80 }}><Headline text={scene.text} size={92} gap={4} /></div>
    </Stage>
  );
};

const SCENES = { hook: Hook, menu: Menu, compare: Compare, punch: Punch, cta: Cta };

const Captions = ({ words }) => {
  const frame = useCurrentFrame();
  const chunks = [];
  for (const w of words) {
    const last = chunks[chunks.length - 1];
    const len = last ? last.reduce((n, x) => n + x.t.length + 1, 0) : 0;
    if (!last || last.length >= 3 || len + w.t.length > 17 || last[last.length - 1].stop) chunks.push([w]);
    else last.push(w);
  }
  const cur = [...chunks].reverse().find((c) => c[0].s <= frame + 2);
  if (!cur) return null;
  return (
    <div style={{ position: 'absolute', top: 1360, left: 50, right: 50, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.ink, padding: '20px 34px 24px', display: 'flex', gap: 24, fontFamily: HEAVY, fontSize: 82, lineHeight: 1.05, whiteSpace: 'nowrap' }}>
        {cur.map((w, i) => <span key={i} style={{ color: frame >= w.s - 1 && (i === cur.length - 1 || frame < cur[i + 1].s - 1) ? C.yellow : C.paper }}>{w.t}</span>)}
      </div>
    </div>
  );
};

// Barcode that fills as the video plays.
const Progress = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const bars = Array.from({ length: 48 }, (_, i) => 5 + ((i * 7) % 4) * 4);
  return (
    <div style={{ position: 'absolute', top: 120, left: 60, right: 60, display: 'flex', justifyContent: 'space-between', height: 64 }}>
      {bars.map((w, i) => <div key={i} style={{ width: w, background: C.ink, opacity: i / bars.length <= frame / durationInFrames ? 1 : 0.18 }} />)}
    </div>
  );
};

export const Video = ({ scenes, music }) => (
  <AbsoluteFill style={{ background: C.yellow }}>
    {scenes.map((scene, i) => {
      const S = SCENES[scene.type];
      return (
        <Sequence key={i} from={scene.start} durationInFrames={scene.frames}>
          <S scene={scene} />
          <Captions words={scene.words} />
          <Audio src={staticFile(scene.audio)} />
          {i > 0 && <Audio src={staticFile('audio/hit.wav')} volume={0.35} />}
        </Sequence>
      );
    })}
    <Progress />
    {music && <Audio src={staticFile(music)} volume={0.16} loop />}
  </AbsoluteFill>
);
