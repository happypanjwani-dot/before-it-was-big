import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, random, staticFile, useCurrentFrame } from 'remotion';
import { C, HEAVY, MONO } from './theme.jsx';

// Photographic cut of the suspense film. Same script, voice and score as Suspense.jsx.
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const ease = (f, a, b, from = 0, to = 1, easing = Easing.bezier(0.16, 1, 0.3, 1)) => interpolate(f, [a, b], [from, to], { ...clamp, easing });
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const hit = (scene, word, fallback = 0.5) => scene.words.find((w) => norm(w.t) === word)?.s ?? Math.round(scene.frames * fallback);

// [word it cuts on, photo, centre x%, centre y%, zoom from, zoom to, real photo label]
const SHOTS = {
  giant: [[0, 'giant', 50, 62, 1.02, 1.1], ['garbage', 'giant', 38, 92, 2.1, 1.9], ['who', 'giant', 52, 30, 1.9, 1.65]],
  pigeons: [[0, 'cuddalore-morning', 50, 50, 1.05, 1.16, 'Cuddalore, his home town'], ['english', 'boy', 45, 70, 1.5, 1.6], ['mother', 'boy', 88, 45, 2.5, 2.7], ['good', 'boy', 45, 62, 1.02, 1.1]],
  leave: [[0, 'leave', 45, 60, 1.02, 1.12], ['home', 'leave', 88, 45, 1.9, 1.8], ['fifteen', 'leave', 42, 64, 2.3, 2.5]],
  room: [[0, 'room', 50, 50, 1.02, 1.1], ['stove', 'stove', 50, 55, 1.05, 1.15, 'A kerosene stove of the kind'], ['cot', 'room', 36, 60, 1.9, 2], ['bicycle', 'room', 88, 55, 2, 1.9]],
  rival: [[0, 'rival', 68, 66, 2.3, 2.5], ['one', 'rival', 50, 45, 1.25, 1.02]],
  offer: [[0, 'offer', 50, 60, 1.02, 1.1], ['five', 'offer', 55, 62, 1.75, 1.9], ['get', 'offer', 66, 26, 2.1, 1.95], ['free', 'offer', 55, 45, 1.2, 1.1]],
  rain: [[0, 'flood', 45, 60, 1.02, 1.12], ['poured', 'flood', 62, 35, 2, 1.8], ['giant', 'giant', 52, 40, 1.35, 1.5]],
  dark: [[0, 'silhouettes', 50, 40, 1.05, 1.22]],
  brothers: [[0, 'silhouettes', 50, 38, 2.2, 2.5], ['brothers', 'brothers', 28, 50, 1.75, 1.6], ['family', 'brothers', 50, 50, 1.02, 1.1], ['walked', 'brothers', 85, 52, 1.9, 2.05]],
  father: [[0, 'hands', 50, 60, 1.6, 1.75], ['chik', 'hands', 50, 88, 2, 1.9], ['chinni', 'hands', 50, 45, 1.02, 1.1]],
  end: [[0, 'rooftop', 45, 60, 1.02, 1.14]],
};
const shotsOf = (s) => SHOTS[s.art].map(([at, ...rest]) => [at === 0 ? 0 : hit(s, at), ...rest]);

const Photo = ({ shot, until, seed, dim = 1 }) => {
  const f = useCurrentFrame();
  const [, img, x, y, from, to, label] = shot;
  const z = interpolate(f, [0, until], [from, to], clamp);
  // A breath of handheld movement, so stills do not feel pinned.
  const hx = Math.sin(f / 23 + seed) * 5 + Math.sin(f / 9 + seed) * 1.5, hy = Math.cos(f / 27 + seed) * 5;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      <Img src={staticFile(`photos/${img}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover', transformOrigin: `${x}% ${y}%`, scale: String(z * 1.015), translate: `${hx}px ${hy}px`, filter: `contrast(1.07) saturate(0.88) sepia(0.1) brightness(${dim})` }} />
      {label && <div style={{ position: 'absolute', top: 1170, left: 0, right: 0, textAlign: 'center', fontFamily: MONO, fontSize: 34, color: C.paper, textShadow: '0 2px 12px #000, 0 0 4px #000' }}>{label}</div>}
    </AbsoluteFill>
  );
};

const NOISE = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="360" height="360" filter="url(#n)"/></svg>')}")`;
const Film = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, transparent 30%, transparent 52%, rgba(0,0,0,0.62) 74%, rgba(0,0,0,0.3) 100%)' }} />
      <AbsoluteFill style={{ backgroundImage: NOISE, backgroundPosition: `${random(`a${f >> 1}`) * 360}px ${random(`b${f >> 1}`) * 360}px`, opacity: 0.2, mixBlendMode: 'overlay' }} />
    </>
  );
};

const SHADOW = '0 4px 26px rgba(0,0,0,0.85), 0 0 6px rgba(0,0,0,0.6)';
const Line = ({ at = 0, until = Infinity, top = 300, size = 100, color = C.paper, font = HEAVY, children, instant }) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const p = instant ? 1 : ease(f, at, at + 7);
  return <div style={{ position: 'absolute', top, left: 70, right: 70, textAlign: 'center', fontFamily: font, fontSize: size, lineHeight: 1.04, color, textShadow: SHADOW, opacity: p, scale: String(1.08 - 0.08 * p), whiteSpace: 'nowrap' }}>{children}</div>;
};

const Words = ({ s }) => {
  const h = (w, fb) => hit(s, w, fb);
  switch (s.art) {
    case 'giant': return <><Line instant top={290} size={98}>He beat a giant</Line><Line instant top={396} size={112} color={C.yellow}>with garbage</Line></>;
    case 'pigeons': return <Line at={h('good')} top={330} size={118}>“Good for<br />nothing”</Line>;
    case 'leave': return <><Line until={h('fifteen')} top={310} size={92}>1983. Age 22.</Line><Line at={h('fifteen')} top={310} size={160} color={C.yellow}>₹15,000</Line></>;
    case 'rival': return <Line at={h('one')} top={310} size={120} color={C.yellow}>One giant.</Line>;
    case 'offer': return <><Line at={h('five')} until={h('get')} top={310} size={120}>5 empty</Line><Line at={h('get')} top={310} size={120} color={C.yellow}>1 free</Line></>;
    case 'dark': return <Line at={h('who')} top={1010} size={118}>Who was it?</Line>;
    case 'brothers': return <Line at={h('brothers')} until={h('family')} top={310} size={136} color={C.yellow}>His brothers.</Line>;
    case 'father': {
      const n = h('chinni'), k = <span style={{ color: C.yellow }}>K</span>;
      return <><Line at={h('chik')} until={n} top={320} size={210} color={C.yellow}>CHIK</Line><Line at={n} top={310} size={124}><span style={{ color: C.yellow }}>CHI</span>NNI<br />{k}RISHNAN</Line></>;
    }
    case 'end': return <><Line until={h('follow')} top={310} size={82}>C.K. Ranganathan<br /><span style={{ fontFamily: MONO, fontSize: 52, color: C.yellow }}>founder, CavinKare</span></Line><Line at={h('follow')} top={310} size={118}>Before It<br /><span style={{ color: C.yellow }}>Was Big</span></Line></>;
    default: return null;
  }
};

const Captions = ({ words }) => {
  const f = useCurrentFrame();
  const chunks = [];
  for (const w of words) {
    const last = chunks.at(-1);
    if (!last || last.length >= 4 || last.reduce((n, v) => n + v.t.length + 1, 0) + w.t.length > 19 || last.at(-1).stop) chunks.push([w]); else last.push(w);
  }
  const cur = [...chunks].reverse().find((c) => c[0].s <= f + 1);
  if (!cur) return null;
  return (
    <div style={{ position: 'absolute', top: 1235, left: 50, right: 50, textAlign: 'center', fontFamily: HEAVY, fontSize: 68, lineHeight: 1.1, whiteSpace: 'nowrap', textShadow: SHADOW }}>
      {cur.map((w, i) => <span key={i} style={{ margin: '0 0.12em', color: f >= w.s - 1 && (i === cur.length - 1 || f < cur[i + 1].s - 1) ? C.yellow : C.paper }}>{w.t}</span>)}
    </div>
  );
};

const Flash = () => <AbsoluteFill style={{ background: '#FFE9C0', opacity: interpolate(useCurrentFrame(), [0, 7], [0.95, 0], clamp) }} />;
const Sound = ({ at, file, volume = 0.3, len = 14 }) => <Sequence from={at} durationInFrames={len}><Audio src={staticFile(`audio/${file}.wav`)} volume={volume} /></Sequence>;

export const Documentary = ({ scenes }) => (
  <AbsoluteFill style={{ background: '#000' }}>
    {scenes.map((s, i) => {
      const shots = shotsOf(s);
      return (
        <Sequence key={i} name={s.art} from={s.start} durationInFrames={s.frames}>
          {shots.map((shot, j) => {
            const until = (shots[j + 1]?.[0] ?? s.frames) - shot[0];
            return until > 0 && <Sequence key={j} from={shot[0]} durationInFrames={until}><Photo shot={shot} until={until} seed={i * 7 + j} dim={s.art === 'dark' ? 0.8 : 1} /></Sequence>;
          })}
          <Film />
          <Words s={s} />
          <Captions words={s.words} />
          <Audio src={staticFile(s.audio)} volume={1.3} />
          {s.art === 'brothers' && <Sequence from={hit(s, 'brothers')} durationInFrames={8}><Flash /></Sequence>}
          {i > 0 && s.art !== 'dark' && <Sound at={0} file="whoosh" volume={0.14} />}
          {s.art === 'rain' && <Sound at={0} file="rustle" len={s.frames} />}
          {[['pigeons', 'good'], ['leave', 'fifteen'], ['offer', 'get'], ['father', 'chik']].map(([a, w]) => a === s.art && <Sound key={w} at={hit(s, w)} file="hit" />)}
        </Sequence>
      );
    })}
    <Audio src={staticFile('audio/score.wav')} volume={0.26} />
  </AbsoluteFill>
);
