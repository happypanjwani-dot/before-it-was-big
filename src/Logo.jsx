import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, HEAVY, Tag } from './theme.jsx';

export const Logo = () => (
  <AbsoluteFill style={{ background: C.yellow, alignItems: 'center', justifyContent: 'center' }}>
    <Tag width={660} height={320} fill={C.ink} style={{ transform: 'rotate(-10deg)' }}>
      <div style={{ fontFamily: HEAVY, color: C.yellow, fontSize: 67, whiteSpace: 'nowrap', lineHeight: 0.98 }}>BEFORE IT<br /><span style={{ color: C.paper }}>WAS BIG</span></div>
    </Tag>
  </AbsoluteFill>
);
