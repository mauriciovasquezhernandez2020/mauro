import React from "react";
import { Composition, Still } from "remotion";
import { Navidad } from "./Navidad";
import { Velitas, PortadaVelitas } from "./Velitas";
import { NavidadVertical, Portada, W, H } from "./NavidadVertical";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Navidad" component={Navidad} durationInFrames={2700} fps={30} width={1920} height={1080} />
    <Composition id="NavidadVertical" component={NavidadVertical} durationInFrames={2700} fps={30} width={W} height={H} />
    <Still id="Portada" component={Portada} width={W} height={H} />
    <Composition id="Velitas" component={Velitas} durationInFrames={2700} fps={30} width={W} height={H} />
    <Still id="PortadaVelitas" component={PortadaVelitas} width={W} height={H} />
  </>
);
