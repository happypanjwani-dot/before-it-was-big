import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, HEAVY, MONO, Tag } from './theme.jsx';

// An illustrated night world, lit by the page's yellow. Text stays inside the Shorts/Reels safe area.
const N = { night: '#17142A', deep: '#0D0B1A', wall: '#251F40', line: '#3A3160', skin: '#8F5E3E', trouser: '#4A4170' };
const FPS = 30;
const PRE = 6; // frames each act overlaps its neighbours, so moves carry across the cut
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const ease = (f, a, b, from = 0, to = 1, easing = Easing.bezier(0.16, 1, 0.3, 1)) => interpolate(f, [a, b], [from, to], { ...clamp, easing });
const pop = (f, at, damping = 14) => spring({ frame: f - at, fps: FPS, config: { damping, stiffness: 180, mass: 0.7 } });
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const hit = (scene, word, fallback = 0.5) => scene.words.find((w) => norm(w.t) === word)?.s ?? Math.round(scene.frames * fallback);

/* ---------- drawing kit ---------- */
const Svg = ({ children, style }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0, ...style }}>{children}</svg>;

const Man = ({ x, y, s = 1, shirt = C.paper, flip = false, stride = 0, bag = false, small = false, lit = true }) => {
  const dim = lit ? 1 : 0.28;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} strokeLinecap="round" strokeLinejoin="round" opacity={dim}>
      <path d={`M-12 -122 L${-12 - stride} -62 L${-14 - stride * 1.5} -8`} stroke={N.trouser} strokeWidth="27" fill="none" />
      <path d={`M12 -122 L${12 + stride * 1.1} -64 L${14 + stride * 1.4} -8`} stroke={N.trouser} strokeWidth="27" fill="none" />
      <path d={`M${-26 - stride * 1.5} -3h30 M${2 + stride * 1.4} -3h32`} stroke={C.ink} strokeWidth="14" />
      <path d={`M-38 -214 L${-52 + stride * 0.5} -168 L${-46 + stride * 0.9} -124`} stroke={N.skin} strokeWidth="17" fill="none" />
      <path d={`M38 -214 L${54 - stride * 0.3} -168 L${50 - stride * 0.5} -122`} stroke={N.skin} strokeWidth="17" fill="none" />
      {bag && <g transform={`translate(${52 - stride * 0.5} -116)`}><path d="M-14 4q14 -22 28 0" stroke={C.ink} strokeWidth="7" fill="none" /><rect x="-32" y="4" width="66" height="46" rx="7" fill={C.red} stroke={C.ink} strokeWidth="5" /></g>}
      <path d="M-10 -250h20v24h-20z" fill={N.skin} />
      <path d="M-46 -222Q0 -246 46 -222L60 -178L38 -170L38 -112H-38L-38 -170L-60 -178Z" fill={shirt} stroke={C.ink} strokeWidth="5" />
      <path d="M0 -232V-114" stroke={C.ink} strokeWidth="3" opacity="0.35" />
      <ellipse cx="0" cy={small ? -272 : -274} rx={small ? 31 : 27} ry={small ? 33 : 31} fill={N.skin} />
      <path d="M-30 -272Q-32 -312 2 -312Q34 -310 30 -270Q22 -290 4 -290Q-18 -290 -30 -272Z" fill={C.ink} />
    </g>
  );
};

const Packet = ({ x, y, s = 1, r = 0, color = C.red, empty = false, mark }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke={C.ink} strokeWidth="5" strokeLinejoin="round">
    {empty
      ? <path d="M-40 -46L-24 -54L-10 -44L6 -56L22 -45L40 -52L36 0L42 56H-40L-35 4Z" fill={color} />
      : <path d="M-42 -60H42V60H-42Z" fill={color} />}
    {!empty && <path d="M-42 -60H42V-44H-42Z M-42 44H42V60H-42Z" fill={C.paper} />}
    {empty ? <path d="M-22 -18L14 6M-16 30L20 14" strokeWidth="4" opacity="0.5" fill="none" /> : mark
      ? <text x="0" y="15" textAnchor="middle" fontFamily={HEAVY} fontSize="34" fill={C.ink} stroke="none">{mark}</text>
      : <path d="M0 -28C14 -8 20 0 20 12a20 20 0 0 1-40 0C-20 0 -14 -8 0 -28Z" fill={C.paper} />}
  </g>
);

const Bottle = ({ x, y, s = 1, r = 0, label = '?', crack = 0, glow = 1, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} strokeLinejoin="round">
    <path d="M-52 -640H52V-560H-52Z" fill={N.deep} stroke={C.yellow} strokeOpacity={glow} strokeWidth="6" />
    <path d="M-34 -560H34V-512H-34Z" fill={N.wall} stroke={C.yellow} strokeOpacity={glow} strokeWidth="6" />
    <path d="M-34 -512C-130 -490 -160 -440 -160 -370V-30Q-160 0 -130 0H130Q160 0 160 -30V-370C160 -440 130 -490 34 -512Z" fill={N.wall} stroke={C.yellow} strokeOpacity={glow} strokeWidth="7" />
    <path d="M-128 -370V-60" stroke={C.yellow} strokeWidth="9" strokeLinecap="round" opacity={0.25 * glow} />
    <rect x="-112" y="-350" width="224" height="230" rx="10" fill={C.paper} opacity={0.18 + 0.82 * glow} />
    {children || <text x="0" y="-162" textAnchor="middle" fontFamily={HEAVY} fontSize="210" fill={C.red}>{label}</text>}
    <path d="M-150 -300L-70 -260L-96 -190L10 -150L-20 -60L60 0" fill="none" stroke={C.ink} strokeWidth="14" strokeDasharray="620" strokeDashoffset={620 * (1 - crack)} />
    <path d="M150 -420L80 -350L110 -280L40 -230" fill="none" stroke={C.ink} strokeWidth="11" strokeDasharray="330" strokeDashoffset={330 * (1 - crack)} />
  </g>
);

const Bird = ({ x, y, s, f, seed }) => {
  const w = Math.sin(f * 0.85 + seed * 9) * 26;
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill={C.paper} stroke={C.ink} strokeWidth="3" strokeLinejoin="round"><path d={`M-8 0Q-24 ${-30 - w} -52 ${-22 - w}Q-34 ${-6 - w * 0.4} -4 10Z`} /><ellipse cx="4" cy="4" rx="25" ry="11" /><path d={`M6 0Q16 ${-34 - w} 46 ${-26 - w}Q34 ${-6 - w * 0.3} 12 8Z`} /><circle cx="29" cy="-2" r="8" /></g>;
};

const Palm = ({ x, y, h, f, k = 0 }) => {
  const sway = Math.sin(f / 22 + k) * 8;
  return (
    <g stroke={N.deep} fill="none" strokeLinecap="round">
      <path d={`M${x} ${y}Q${x + 22} ${y - h / 2} ${x + sway} ${y - h}`} strokeWidth="26" />
      {[-150, -95, -40, 40, 95, 150].map((dx, i) => <path key={i} d={`M${x + sway} ${y - h}Q${x + dx * 0.6 + sway} ${y - h - 90 + Math.abs(dx) * 0.25} ${x + dx + sway * 1.6} ${y - h + Math.abs(dx) * 0.55 - 20}`} strokeWidth="20" />)}
    </g>
  );
};

const Cone = ({ x, top = 0, floor, half, o = 1 }) => (
  <g opacity={o}>
    <path d={`M${x - 26} ${top}H${x + 26}L${x + half} ${floor}H${x - half}Z`} fill={C.yellow} opacity="0.2" />
    <ellipse cx={x} cy={floor} rx={half} ry={half * 0.15} fill={C.yellow} opacity="0.75" />
  </g>
);
const Ground = ({ y = 1130, fill = N.deep }) => <rect x="-200" y={y} width="1480" height={1920} fill={fill} />;
const Stars = ({ f, n = 40 }) => Array.from({ length: n }, (_, i) => <circle key={i} cx={random(`sx${i}`) * 1080} cy={random(`sy${i}`) * 900} r={2 + random(`sr${i}`) * 3} fill={C.paper} opacity={0.25 + 0.35 * Math.abs(Math.sin(f / 24 + i))} />);

// Headline words that land and then hold dead still.
const Title = ({ f, lines, top = 290, size = 118, at = 0, gap = 3, instant = false }) => {
  let n = 0;
  return (
    <div style={{ position: 'absolute', top, left: 70, right: 70, textAlign: 'center', fontFamily: HEAVY, textTransform: 'uppercase', lineHeight: 1 }}>
      {lines.map((line, i) => (
        <div key={i}>
          {line.t.split(' ').map((w) => {
            const d = at + gap * n++;
            const p = instant ? 1 : ease(f, d, d + 6);
            return <span key={w + d} style={{ display: 'inline-block', margin: '0 0.11em', fontSize: line.size || size, color: line.c || C.paper, opacity: p, filter: p < 1 ? `blur(${(1 - p) * 14}px)` : 'none', scale: String(1 + (1 - p) * 0.35) }}>{w}</span>;
          })}
        </div>
      ))}
    </div>
  );
};

/* ---------- acts ---------- */
const Giant = ({ f, scene }) => {
  const push = ease(f, 0, scene.frames, 1, 1.12, Easing.inOut(Easing.quad));
  const turn = hit(scene, 'who', 0.6);
  const loom = ease(f, turn, turn + 24);
  return (
    <AbsoluteFill style={{ background: N.night }}>
      <Svg style={{ transformOrigin: '540px 1000px', scale: String(push) }}>
        <Stars f={f} />
        <Cone x={540} top={-80} floor={1150} half={460} />
        <Bottle x={690} y={1150} s={0.8 + loom * 0.06} r={0} glow={0.75 + 0.25 * loom} />
        <Ground y={1150} /><ellipse cx="540" cy="1150" rx="460" ry="62" fill={C.yellow} opacity="0.85" />
        {Array.from({ length: 26 }, (_, i) => <Packet key={i} empty x={150 + random(`gx${i}`) * 330} y={1168 - random(`gy${i}`) * 80 * (1 - Math.abs(random(`gx${i}`) - 0.5) * 1.6)} r={random(`gr${i}`) * 360} s={0.5 + random(`gs${i}`) * 0.25} color={[C.red, C.paper, '#E88B2E', '#7C6BC4'][i % 4]} />)}
        <Man x={315} y={1096} s={1.05} />
        {Array.from({ length: 9 }, (_, i) => { const t = ((f + i * 13 + 60) % 90) / 90; return <Packet key={i} empty x={120 + random(`fx${i}`) * 420 + Math.sin(t * 6 + i) * 40} y={1100 - t * 560} r={t * 300 + i * 50} s={0.42} color={[C.red, C.paper, '#E88B2E'][i % 3]} />; })}
      </Svg>
      <Title f={f} instant top={270} lines={[{ t: 'He beat a giant', size: 96 }, { t: 'with garbage', size: 106, c: C.yellow }]} />
    </AbsoluteFill>
  );
};

const Pigeons = ({ f, scene }) => {
  const stamp = hit(scene, 'good', 0.8);
  const p = ease(f, stamp, stamp + 7, 0, 1, Easing.in(Easing.cubic));
  const shake = f > stamp + 7 && f < stamp + 17 ? Math.sin(f * 2.7) * (stamp + 17 - f) : 0;
  return (
    <AbsoluteFill style={{ background: '#3B2552', translate: `${shake}px 0` }}>
      <Svg>
        <circle cx="720" cy="760" r="230" fill={C.yellow} /><rect x="-100" y="900" width="1300" height="300" fill="#2B1D45" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${430 + i * 60} ${935 + i * 42}h${560 - i * 90}`} stroke={C.yellow} strokeWidth="10" strokeLinecap="round" opacity={0.6 - i * 0.12} strokeDasharray={`${150 - i * 20} 40`} strokeDashoffset={f * 0.8} />)}
        <Palm x={120} y={1180} h={620} f={f} /><Palm x={980} y={1200} h={480} f={f} k={2} />
        {Array.from({ length: 22 }, (_, i) => { const sp = 5 + random(`bs${i}`) * 5; const x = ((random(`bx${i}`) * 1500 + f * sp) % 1500) - 200; return <Bird key={i} seed={i} f={f} x={x} y={560 + random(`by${i}`) * 370 + Math.sin(f / 14 + i) * 18} s={0.5 + random(`bz${i}`) * 0.65} />; })}
        <Ground y={1140} />
        <path d="M60 1140V1010H300V1140 M60 1010L180 940L300 1010 M120 1140V1060h50v80 M200 1140V1060h50v80" fill={N.wall} stroke={C.yellow} strokeWidth="7" strokeLinejoin="round" />
        <Man x={430} y={1146} s={0.72} small shirt={C.red} />
      </Svg>
      <Title f={f} at={2} lines={[{ t: 'Cuddalore', size: 84, c: C.yellow }]} top={300} />
      {f >= stamp && <div style={{ position: 'absolute', top: 640, left: 90, right: 90, display: 'flex', justifyContent: 'center', scale: String(2.3 - 1.3 * p), opacity: Math.min(1, p * 2), rotate: '-7deg' }}>
        <div style={{ border: `14px solid ${C.red}`, background: C.paper, color: C.red, fontFamily: HEAVY, fontSize: 104, lineHeight: 0.98, padding: '26px 40px', textAlign: 'center' }}>GOOD FOR<br />NOTHING</div>
      </div>}
    </AbsoluteFill>
  );
};

const Leave = ({ f, scene }) => {
  const walk = ease(f, -PRE, scene.frames + PRE, 0, 1, Easing.linear);
  const money = hit(scene, 'fifteen', 0.6);
  const p = pop(f, money);
  const count = Math.round(ease(f, money, money + 18) * 15000).toLocaleString('en-IN');
  return (
    <AbsoluteFill style={{ background: N.night }}>
      <Svg style={{ translate: `${-walk * 60}px 0` }}>
        <Stars f={f} n={30} />
        <path d="M560 1140V640L800 470L1180 640V1140Z" fill={N.wall} stroke={N.line} strokeWidth="8" />
        <path d="M520 660L800 450L1200 650" fill="none" stroke={N.line} strokeWidth="30" strokeLinejoin="round" />
        <rect x="910" y="730" width="120" height="120" fill={C.yellow} opacity="0.85" /><path d="M970 730v120M910 790h120" stroke={N.wall} strokeWidth="9" />
        <Ground y={1140} />
        <path d="M670 1140H800L560 1330H140Z" fill={C.yellow} opacity="0.4" /><rect x="670" y="850" width="130" height="290" fill={C.yellow} />
      </Svg>
      <Svg><Man x={640 - walk * 330} y={1215} s={1.25 + walk * 0.18} flip stride={Math.sin(f / 3.4) * 24} bag /></Svg>
      <div style={{ position: 'absolute', top: 300, left: 110, fontFamily: MONO, fontSize: 66, color: C.paper, opacity: ease(f, 0, 8) }}>1983. <span style={{ color: C.yellow }}>Age 22.</span></div>
      {f >= money && <Tag width={560} height={190} fill={C.red} style={{ position: 'absolute', top: 420, left: 100, scale: String(p), rotate: '-4deg', transformOrigin: '10% 50%' }}><span style={{ fontFamily: MONO, fontSize: 96, color: C.paper }}>₹{count}</span></Tag>}
    </AbsoluteFill>
  );
};

const Room = ({ f, scene }) => {
  const a = hit(scene, 'stove', 0.35), b = hit(scene, 'cot', 0.6), c = hit(scene, 'bicycle', 0.8);
  const swing = Math.sin(f / 15) * 5;
  const drop = (at) => ({ translate: `0 ${(1 - pop(f, at, 12)) * -420}px`, opacity: f >= at ? 1 : 0 });
  const label = (at, x, y, t) => <text x={x} y={y} textAnchor="middle" fontFamily={MONO} fontSize="46" fill={C.yellow} opacity={ease(f, at + 5, at + 10)}>{t}</text>;
  return (
    <AbsoluteFill style={{ background: N.deep }}>
      <Svg>
        <path d="M110 420H970V1140H110Z" fill={N.wall} stroke={N.line} strokeWidth="10" /><path d="M110 1140H970L1080 1330H0Z" fill="#32294F" />
        <g transform={`rotate(${swing} 540 420)`}><path d="M540 420V560" stroke={C.ink} strokeWidth="8" /><circle cx="540" cy="590" r="34" fill={C.yellow} /><path d="M510 620L230 1140H850L570 620Z" fill={C.yellow} opacity="0.17" /></g>
        <g style={drop(a)} stroke={C.ink} strokeWidth="6" strokeLinejoin="round"><path d="M190 1120L205 1040H325L340 1120Z" fill={C.red} /><rect x="215" y="985" width="100" height="55" fill={C.paper} /><path d="M195 985H335" strokeWidth="13" /><path d={`M240 975q10 -${34 + Math.sin(f) * 8} 25 -42q18 20 25 42Z`} fill={C.yellow} /></g>
        <g style={drop(b)} stroke={C.ink} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round"><path d="M400 1040L460 1120M460 1040L400 1120M610 1040L670 1120M670 1040L610 1120" stroke={C.paper} /><path d="M380 1012H690V1040H380Z" fill={C.paper} /><rect x="386" y="984" width="76" height="28" rx="10" fill={C.red} /></g>
        <g style={drop(c)} fill="none" stroke={C.paper} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">{[765, 905].map((x) => <g key={x}><circle cx={x} cy="1070" r="50" /><path d={`M${x - 35} 1035L${x + 35} 1105M${x + 35} 1035L${x - 35} 1105`} strokeWidth="3" /></g>)}<path d="M765 1070L812 985H880L905 1070M812 985L838 1070L880 985M765 1070H838M880 985L872 952H898M800 966H826M812 985L812 966" stroke={C.red} /></g>
        {label(a, 265, 925, 'stove')}{label(b, 535, 925, 'cot')}{label(c, 835, 925, 'bicycle')}
      </Svg>
      <Title f={f} at={1} top={285} lines={[{ t: 'One rented room', size: 78 }]} />
    </AbsoluteFill>
  );
};

const Rival = ({ f, scene }) => {
  const at = hit(scene, 'one', 0.5);
  const rise = ease(f, at, at + 20);
  const shade = ease(f, at + 4, at + 22);
  return (
    <AbsoluteFill style={{ background: N.night }}>
      <Svg>
        <Stars f={f} />
        <Cone x={300} top={300} floor={1150} half={240} o={1 - shade * 0.45} />
        <g style={{ translate: `0 ${(1 - rise) * 900}px` }}><Bottle x={720} y={1160} s={0.98} /></g>
        <Ground y={1150} />
        <path d={`M${720 - 200 * shade} 1150L${560 - 460 * shade} 1330H${760}L900 1150Z`} fill={C.ink} opacity={0.75 * shade} />
        <Man x={290} y={1176} s={0.8} />
        <Packet x={372} y={1018} s={0.62} r={8} mark="" />
      </Svg>
      <Title f={f} at={1} top={290} lines={[{ t: 'One man.', size: 84 }]} />
      <Title f={f} at={at} top={385} lines={[{ t: 'One giant.', size: 104, c: C.yellow }]} />
    </AbsoluteFill>
  );
};

const Offer = ({ f, scene }) => {
  const five = hit(scene, 'five', 0.4), take = hit(scene, 'get', 0.75), free = hit(scene, 'free', 0.9);
  const board = ease(f, 0, 14);
  return (
    <AbsoluteFill style={{ background: N.night }}>
      <Svg>
        <Ground y={1180} />
        <path d="M230 1080V1260M850 1080V1260" stroke={N.line} strokeWidth="30" />
        <g style={{ transformOrigin: '540px 1200px', scale: `1 ${board}` }}>
          <rect x="110" y="300" width="860" height="800" fill={C.paper} stroke={C.ink} strokeWidth="12" /><rect x="110" y="300" width="860" height="150" fill={C.red} stroke={C.ink} strokeWidth="12" />
          <text x="540" y="405" textAnchor="middle" fontFamily={HEAVY} fontSize="82" fill={C.paper}>STRANGE OFFER</text>
        </g>
        {f < five && <text x="540" y="900" textAnchor="middle" fontFamily={HEAVY} fontSize="420" fill={C.ink} opacity={ease(f, 8, 14)}>?</text>}
        {Array.from({ length: 5 }, (_, i) => { const p = pop(f, five + i * 4, 12); return f >= five + i * 4 && <Packet key={i} empty x={220 + i * 160} y={590 - (1 - p) * 300} s={1.05 * p} r={(i % 2 ? 8 : -9) + (1 - p) * 120} color={['#E88B2E', '#7C6BC4', '#3FA58A', '#C9C2B0', '#D9618A'][i]} />; })}
        <text x="540" y="735" textAnchor="middle" fontFamily={MONO} fontSize="54" fill={C.ink} opacity={ease(f, five + 14, five + 20)}>5 empty, any brand</text>
        <path d="M540 770V840M505 808L540 848L575 808" fill="none" stroke={C.red} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, take - 4, take)} />
        {f >= take && <Packet x={430} y={965} s={1.45 * pop(f, take, 11)} r={-6} color={C.yellow} />}
        {f >= free && <g transform={`translate(675 970) rotate(-8) scale(${interpolate(pop(f, free, 10), [0, 1], [2, 1])})`}><rect x="-150" y="-62" width="300" height="124" fill={C.red} stroke={C.ink} strokeWidth="9" /><text y="32" textAnchor="middle" fontFamily={HEAVY} fontSize="92" fill={C.paper}>FREE</text></g>}
      </Svg>
    </AbsoluteFill>
  );
};

const Rain = ({ f, scene }) => {
  const fall = hit(scene, 'giant', 0.6);
  const tilt = ease(f, fall, scene.frames + PRE, 0, 24, Easing.in(Easing.cubic));
  const crack = ease(f, fall - 12, fall + 16);
  const shake = Math.sin(f * 2.1) * interpolate(f, [fall, scene.frames], [2, 13], clamp);
  return (
    <AbsoluteFill style={{ background: N.night, translate: `${f > fall ? shake : 0}px 0` }}>
      <Svg>
        <Cone x={540} top={-60} floor={1160} half={440} />
        <g transform={`rotate(${tilt} 720 1160)`}><Bottle x={600} y={1160} s={1.02} crack={crack} /></g>
        <Ground y={1160} />
        {Array.from({ length: 110 }, (_, i) => {
          const start = random(`rs${i}`) * scene.frames * 0.75 - 20;
          const t = (f - start) / 26;
          if (t < 0) return null;
          const x = 40 + random(`rx${i}`) * 1000;
          const rest = 1290 - (i / 110) * 270 * (1 - Math.abs(x - 540) / 900);
          const y = Math.min(rest, -100 + t * t * 1400);
          return <Packet key={i} empty x={x} y={y} r={random(`rr${i}`) * 360 + (y < rest ? f * 9 : 0)} s={0.62 + random(`rz${i}`) * 0.4} color={['#E88B2E', '#7C6BC4', '#3FA58A', '#C9C2B0', '#D9618A', C.red][i % 6]} />;
        })}
      </Svg>
      <Title f={f} at={fall} top={290} lines={[{ t: 'The giant falls', size: 92, c: C.yellow }]} />
    </AbsoluteFill>
  );
};

const Dark = ({ f, scene }) => {
  const beat = (f % 22) / 22;
  const pulse = Math.exp(-beat * 5);
  return (
    <AbsoluteFill style={{ background: '#07060E' }}>
      <Svg>
        <circle cx="540" cy="820" r={300 + pulse * 26} fill={C.yellow} opacity={0.07 + pulse * 0.07} />
        <g transform={`translate(0 130) rotate(${-84 + ease(f, 0, 10, 10, 0)} 540 960)`}><Bottle x={540} y={1200} s={0.75} crack={1} glow={0.35 + pulse * 0.3} label=" " /></g>
      </Svg>
      <div style={{ position: 'absolute', top: 470, left: 0, right: 0, textAlign: 'center', fontFamily: HEAVY, fontSize: 380, lineHeight: 1, color: C.red, scale: String(1 + pulse * 0.05) }}>?</div>
      <Title f={f} at={hit(scene, 'who', 0.3)} top={310} lines={[{ t: 'Who was it?', size: 100 }]} />
    </AbsoluteFill>
  );
};

const Brothers = ({ f, scene }) => {
  const flash = interpolate(f, [0, 5], [1, 0], clamp);
  const fam = hit(scene, 'family', 0.55);
  const pull = ease(f, 0, 26, 1.28, 1);
  const light = ease(f, fam - 4, fam + 10);
  return (
    <AbsoluteFill style={{ background: C.yellow }}>
      <Svg style={{ transformOrigin: '540px 900px', scale: String(pull) }}>
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M540 900L${540 + Math.cos((i / 16) * 6.283) * 1700} ${900 + Math.sin((i / 16) * 6.283) * 1700}L${540 + Math.cos(((i + 0.5) / 16) * 6.283) * 1700} ${900 + Math.sin(((i + 0.5) / 16) * 6.283) * 1700}Z`} fill="#F5BE00" />)}
        <Ground y={1140} fill="#C99A00" />
        <Bottle x={480} y={1150} s={0.86} crack={1} />
        <Man x={330} y={1170} s={1.3} shirt={C.red} /><Man x={625} y={1170} s={1.36} shirt={C.red} />
        <g opacity={light}><Man x={885} y={1200} s={1.1} stride={14} bag /><path d="M760 720V1180" stroke={C.ink} strokeWidth="12" strokeDasharray="30 24" /></g>
      </Svg>
      <Title f={f} at={1} gap={5} top={290} lines={[{ t: 'His own', size: 100, c: C.ink }, { t: 'brothers', size: 150, c: C.red }]} />
      <AbsoluteFill style={{ background: C.paper, opacity: flash }} />
    </AbsoluteFill>
  );
};

const Father = ({ f, scene }) => {
  // CHI-nni K-rishnan: the spare letters fall away and the rest close up into the brand.
  const chik = hit(scene, 'chik', 0.45), name = hit(scene, 'chinni', 0.6), dad = hit(scene, 'father', 0.9);
  const join = ease(f, dad - 12, dad + 8, 0, 1, Easing.inOut(Easing.cubic));
  const shown = f >= name - 2;
  const size = 148, cw = size * 0.6, x1 = 540 - cw * 3, x2 = 540 - cw * 4, y1 = 560, y2 = 730;
  const joinX = 540 - cw * 2 * 1.35;
  const letter = (ch, i, row, keep) => {
    const x0 = (row ? x2 : x1) + i * cw, y0 = row ? y2 : y1;
    const k = row ? 3 : i, d = name - 2 + (row ? 8 : 0) + i;
    const x = keep ? x0 + (joinX + k * cw * 1.35 - x0) * join : x0;
    const y = keep ? y0 + (640 - y0) * join : y0 + join * 260;
    return <span key={`${row}${i}`} style={{ position: 'absolute', left: x, top: y, fontFamily: MONO, fontSize: size, lineHeight: 1, color: keep ? C.red : C.ink, opacity: ease(f, d, d + 5) * (keep ? 1 : 1 - join), scale: String(keep ? 1 + join * 0.45 : 1), transformOrigin: '0 50%' }}>{ch}</span>;
  };
  return (
    <AbsoluteFill style={{ background: C.yellow }}>
      <Svg>
        <circle cx="540" cy="720" r="430" fill="#FFE35C" /><Ground y={1150} fill="#E3B400" />
        <g style={{ translate: `0 ${(1 - ease(f, 0, 16)) * 60}px`, opacity: 1 }}><Man x={540} y={1164} s={0.92} shirt={C.paper} />{[-170, 170].map((x, i) => <g key={x} style={{ opacity: ease(f, dad, dad + 10), translate: `${(1 - ease(f, dad, dad + 16)) * (i ? 90 : -90)}px 0` }}><Man x={540 + x} y={1168} s={0.78} small shirt={i ? C.red : N.trouser} /></g>)}</g>
      </Svg>
      {!shown && <Title f={f} at={1} top={330} lines={[{ t: 'The name on', size: 88, c: C.ink }, { t: 'his shampoo', size: 88, c: C.ink }]} />}
      {!shown && f >= chik && <div style={{ position: 'absolute', top: 560, left: 0, right: 0, textAlign: 'center', fontFamily: MONO, fontSize: 215, lineHeight: 1, color: C.red, scale: String(interpolate(pop(f, chik, 12), [0, 1], [1.5, 1])) }}>CHIK</div>}
      {shown && [...'CHINNI'].map((c, i) => letter(c, i, 0, i < 3))}
      {shown && [...'KRISHNAN'].map((c, i) => letter(c, i, 1, i === 0))}
      {shown && <Title f={f} at={dad} top={340} lines={[{ t: 'Their father', size: 100, c: C.ink }]} />}
    </AbsoluteFill>
  );
};

const End = ({ f, scene }) => {
  const follow = hit(scene, 'follow', 0.6);
  const p = pop(f, follow, 15);
  return (
    <AbsoluteFill style={{ background: N.night }}>
      <Svg><Stars f={f} /><Cone x={540} top={-60} floor={1150} half={430} /><Ground y={1150} /><ellipse cx="540" cy="1150" rx="430" ry="60" fill={C.yellow} /><Man x={540} y={1160} s={1.1} />{[0, 1, 2, 3, 4].map((i) => <Bird key={i} seed={i} f={f} x={((f * (6 + i) + i * 260) % 1400) - 150} y={760 + i * 46} s={0.6} />)}</Svg>
      {f < follow && <Title f={f} at={2} top={330} lines={[{ t: 'C.K. Ranganathan', size: 80, c: C.yellow }, { t: 'founder, CavinKare', size: 62 }]} />}
      {f >= follow && <Tag width={800} height={340} fill={C.yellow} style={{ position: 'absolute', top: 330, left: 120, rotate: '-5deg', scale: String(p) }}><div style={{ fontFamily: HEAVY, fontSize: 80, lineHeight: 1, color: C.ink, whiteSpace: 'nowrap' }}>BEFORE IT<br /><span style={{ color: C.red }}>WAS BIG</span></div></Tag>}
    </AbsoluteFill>
  );
};

const ART = { giant: Giant, pigeons: Pigeons, leave: Leave, room: Room, rival: Rival, offer: Offer, rain: Rain, dark: Dark, brothers: Brothers, father: Father, end: End };
// How each act arrives. Every move is picked up by the act that is leaving.
const MOVE = { pigeons: 'left', leave: 'left', room: 'zoom', rival: 'left', offer: 'up', rain: 'up', dark: 'cut', brothers: 'cut', father: 'left', end: 'up' };

const Act = ({ scene, next }) => {
  const f = useCurrentFrame() - (scene.start === 0 ? 0 : PRE);
  const Art = ART[scene.art];
  const inP = scene.start === 0 ? 1 : ease(f, -PRE, PRE, 0, 1, Easing.inOut(Easing.cubic));
  const outP = next ? ease(f, scene.frames - PRE, scene.frames + PRE, 0, 1, Easing.inOut(Easing.cubic)) : 0;
  const a = MOVE[scene.art], b = next && MOVE[next.art];
  let x = 0, y = 0, s = 1, o = 1;
  if (a === 'left') x += (1 - inP) * 1080;
  if (a === 'up') y += (1 - inP) * 1920;
  if (a === 'zoom') { s *= 0.6 + 0.4 * inP; o = ease(f, -PRE, 0); }
  if (b === 'left') x -= outP * 1080;
  if (b === 'up') y -= outP * 1920;
  if (b === 'zoom') s *= 1 + outP * 1.6;
  if (a === 'cut' && f < 0) return null;
  if (b === 'cut' && f >= scene.frames) return null;
  const speed = Math.max(a !== 'cut' && inP < 1 ? Math.sin(Math.PI * inP) : 0, b && b !== 'cut' && outP > 0 ? Math.sin(Math.PI * outP) : 0);
  return <AbsoluteFill style={{ translate: `${x}px ${y}px`, scale: String(s), opacity: o, filter: speed > 0.05 ? `blur(${speed * 9}px)` : 'none' }}><Art f={f} scene={scene} /></AbsoluteFill>;
};

const Captions = ({ words }) => {
  const frame = useCurrentFrame();
  const chunks = [];
  for (const w of words) {
    const last = chunks.at(-1);
    const len = last ? last.reduce((n, v) => n + v.t.length + 1, 0) : 0;
    if (!last || last.length >= 3 || len + w.t.length > 15 || last.at(-1).stop) chunks.push([w]); else last.push(w);
  }
  const cur = [...chunks].reverse().find((c) => c[0].s <= frame + 1);
  if (!cur) return null;
  return (
    <div style={{ position: 'absolute', top: 1245, left: 60, right: 60, textAlign: 'center', fontFamily: HEAVY, fontSize: 80, lineHeight: 1.1, whiteSpace: 'nowrap' }}>
      {cur.map((w, i) => { const on = frame >= w.s - 1 && (i === cur.length - 1 || frame < cur[i + 1].s - 1); return <span key={i} style={{ margin: '0 0.12em', color: on ? C.yellow : C.paper, WebkitTextStroke: `20px ${C.ink}`, paintOrder: 'stroke fill' }}>{w.t}</span>; })}
    </div>
  );
};

const CUES = [['pigeons', 'good', 'hit', 7], ['leave', 'fifteen', 'pop', 0], ['room', 'stove', 'hit', 4], ['room', 'cot', 'hit', 4], ['room', 'bicycle', 'hit', 4], ['offer', 'five', 'pop', 0], ['offer', 'get', 'pop', 0], ['offer', 'free', 'hit', 2], ['father', 'chik', 'pop', 0]];

export const Suspense = ({ scenes }) => {
  useVideoConfig();
  return (
    <AbsoluteFill style={{ background: N.deep }}>
      {scenes.map((s, i) => {
        const from = Math.max(0, s.start - PRE);
        return <Sequence key={`a${i}`} name={s.art} from={from} durationInFrames={s.start - from + s.frames + PRE}><Act scene={s} next={scenes[i + 1]} /></Sequence>;
      })}
      {scenes.filter((s) => !['brothers', 'father'].includes(s.art)).map((s, i) => <Sequence key={`g${i}`} from={s.start} durationInFrames={s.frames}><AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(7,6,14,0.55) 100%)' }} /></Sequence>)}
      {scenes.map((s, i) => (
        <Sequence key={`v${i}`} name={`voice ${s.art}`} from={s.start} durationInFrames={s.frames}>
          <Captions words={s.words} /><Audio src={staticFile(s.audio)} volume={1.3} />
        </Sequence>
      ))}
      {scenes.map((s, i) => i > 0 && MOVE[s.art] !== 'cut' && <Sequence key={`w${i}`} from={s.start - PRE} durationInFrames={14}><Audio src={staticFile('audio/whoosh.wav')} volume={0.2} playbackRate={0.9 + (i % 3) * 0.15} /></Sequence>)}
      {CUES.map(([art, word, file, off], i) => { const s = scenes.find((v) => v.art === art); return s && <Sequence key={`c${i}`} from={s.start + hit(s, word) + off} durationInFrames={10}><Audio src={staticFile(`audio/${file}.wav`)} volume={0.4} /></Sequence>; })}
      {scenes.filter((s) => s.art === 'rain').map((s) => <Sequence key="r" from={s.start} durationInFrames={s.frames}><Audio src={staticFile('audio/rustle.wav')} volume={0.3} /></Sequence>)}
      <Audio src={staticFile('audio/score.wav')} volume={0.26} />
    </AbsoluteFill>
  );
};
