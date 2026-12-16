import React from 'react';
import { registerRoot, Composition, Still } from 'remotion';
import { Video } from './Video.jsx';
import { Suspense } from './Suspense.jsx';
import { Documentary } from './Documentary.jsx';
import { Logo } from './Logo.jsx';

const Root = () => (
  <>
    <Composition
      id="Short" component={Video} width={1080} height={1920} fps={30} durationInFrames={300}
      defaultProps={{ scenes: [], total: 300, music: null }}
      calculateMetadata={({ props }) => ({ durationInFrames: props.total })}
    />
    <Composition
      id="Suspense" component={Suspense} width={1080} height={1920} fps={30} durationInFrames={300}
      defaultProps={{ scenes: [], total: 300 }}
      calculateMetadata={({ props }) => ({ durationInFrames: props.total })}
    />
    <Composition
      id="Documentary" component={Documentary} width={1080} height={1920} fps={30} durationInFrames={300}
      defaultProps={{ scenes: [], total: 300 }}
      calculateMetadata={({ props }) => ({ durationInFrames: props.total })}
    />
    <Still id="Logo" component={Logo} width={800} height={800} />
  </>
);
registerRoot(Root);
