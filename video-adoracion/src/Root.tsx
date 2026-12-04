import React from 'react';
import {Composition} from 'remotion';
import {Adoracion, TOTAL} from './Adoracion';
export const Root: React.FC = () => (
  <Composition id="Adoracion" component={Adoracion} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
);
