import React from "react";
import { Composition } from "remotion";
import { Navidad } from "./Navidad";

export const RemotionRoot: React.FC = () => (
  <Composition id="Navidad" component={Navidad} durationInFrames={2700} fps={30} width={1920} height={1080} />
);
