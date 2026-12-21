import React from "react";
import {
  AbsoluteFill, Audio, Easing, Sequence, interpolate, random, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SERIF = "Georgia, 'Bitstream Charter', Caladea, 'FreeSerif', serif";
const SANS = "Inter, 'Helvetica Neue', Arial, sans-serif";
export const GOLD = "#f6d58e";

/* ---------------------------------- utilidades ---------------------------------- */

const SceneWrap: React.FC<{ dur: number; last?: boolean; children: React.ReactNode }> = ({ dur, last, children }) => {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [0, 20, dur - (last ? 45 : 20), dur], [0, 1, 1, 0], clamp);
  const scale = interpolate(f, [0, dur], [1, 1.06]);
  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill style={{ transform: `scale(${scale})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const Texto: React.FC<{
  start: number; end: number; children: React.ReactNode; size?: number; top?: number;
  serif?: boolean; color?: string; italic?: boolean; weight?: number; maxWidth?: number;
}> = ({ start, end, children, size = 64, top = 120, serif = true, color = "#fff", italic, weight = 500, maxWidth = 1500 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - start, fps, config: { damping: 200 }, durationInFrames: 30 });
  const out = interpolate(f, [end - 20, end], [1, 0], clamp);
  if (f < start || f > end) return null;
  return (
    <div style={{
      position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center",
      opacity: s * out, transform: `translateY(${(1 - s) * 30}px)`, filter: `blur(${(1 - s) * 6}px)`,
    }}>
      <div style={{
        maxWidth, textAlign: "center", fontFamily: serif ? SERIF : SANS, fontSize: size, color,
        fontStyle: italic ? "italic" : "normal", fontWeight: weight, lineHeight: 1.3,
        textShadow: "0 4px 24px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.6)",
      }}>{children}</div>
    </div>
  );
};

const Cita: React.FC<{ start: number; end: number; texto: string; ref_: string; top?: number }> = ({ start, end, texto, ref_, top = 700 }) => (
  <>
    <Texto start={start} end={end} size={46} top={top} italic color="#fff6e0" maxWidth={1400}>«{texto}»</Texto>
    <Texto start={start + 25} end={end} size={32} top={top + (texto.length > 90 ? 190 : 130)} serif={false} color={GOLD} weight={600}>
      {ref_}
    </Texto>
  </>
);

export const Cielo: React.FC<{ top: string; bottom: string; estrellas?: number }> = ({ top, bottom, estrellas = 160 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)` }}>
      <svg width={1920} height={1080}>
        {new Array(estrellas).fill(0).map((_, i) => {
          const x = random(`x${i}`) * 1920, y = random(`y${i}`) * 760;
          const r = 0.6 + random(`r${i}`) * 1.8;
          const tw = 0.45 + 0.55 * Math.abs(Math.sin(f / (12 + random(`s${i}`) * 30) + random(`p${i}`) * 6));
          return <circle key={i} cx={x} cy={y} r={r} fill="#fffbe8" opacity={tw} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const Nieve: React.FC<{ n?: number; opacity?: number }> = ({ n = 90, opacity = 0.85 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1920} height={1080}>
        {new Array(n).fill(0).map((_, i) => {
          const sp = 0.8 + random(`v${i}`) * 1.8;
          const y = ((random(`ny${i}`) * 1180 + f * sp) % 1180) - 50;
          const x = random(`nx${i}`) * 1920 + Math.sin(f / 40 + i) * 25;
          const r = 1.5 + random(`nr${i}`) * 3.5;
          return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={opacity * (0.4 + r / 7)} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const Estrella: React.FC<{ x: number; y: number; size: number; glow?: number }> = ({ x, y, size, glow = 1 }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.06 * Math.sin(f / 10);
  const s = size * pulse;
  const p = (k: number) => `M ${x} ${y - s * k} L ${x + s * 0.13 * k} ${y - s * 0.13 * k} L ${x + s * k} ${y} L ${x + s * 0.13 * k} ${y + s * 0.13 * k} L ${x} ${y + s * 1.6 * k} L ${x - s * 0.13 * k} ${y + s * 0.13 * k} L ${x - s * k} ${y} L ${x - s * 0.13 * k} ${y - s * 0.13 * k} Z`;
  return (
    <g>
      <defs>
        <radialGradient id={`glow${x}${y}`}>
          <stop offset="0%" stopColor="#fff6cf" stopOpacity={0.9 * glow} />
          <stop offset="40%" stopColor="#ffd56b" stopOpacity={0.35 * glow} />
          <stop offset="100%" stopColor="#ffd56b" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={s * 4} fill={`url(#glow${x}${y})`} />
      <g transform={`rotate(${f * 0.3} ${x} ${y})`} opacity={0.35 * glow}>
        {new Array(12).fill(0).map((_, i) => (
          <line key={i} x1={x} y1={y} x2={x + Math.cos((i * Math.PI) / 6) * s * 5} y2={y + Math.sin((i * Math.PI) / 6) * s * 5}
            stroke="#ffe9a8" strokeWidth={2} strokeLinecap="round" />
        ))}
      </g>
      <path d={p(1)} fill="#fff8dc" />
      <path d={p(0.55)} fill="#ffffff" transform={`rotate(45 ${x} ${y})`} opacity={0.9} />
    </g>
  );
};

/** Silueta de persona. (x, y) = pies. */
export const Persona: React.FC<{ x: number; y: number; h: number; color?: string; velo?: boolean; baston?: boolean; flip?: boolean; inclina?: number }> = ({
  x, y, h, color = "#0b0a14", velo, baston, flip, inclina = 0,
}) => {
  const hr = h * 0.085, sy = y - h + hr * 2.3, w = h * 0.3;
  return (
    <g transform={`rotate(${inclina} ${x} ${y}) ${flip ? `translate(${2 * x} 0) scale(-1 1)` : ""}`}>
      <path d={`M ${x - w * 0.32} ${sy} Q ${x} ${sy - hr * 0.7} ${x + w * 0.32} ${sy} Q ${x + w * 0.45} ${y - h * 0.45} ${x + w * 0.58} ${y} L ${x - w * 0.58} ${y} Q ${x - w * 0.45} ${y - h * 0.45} ${x - w * 0.32} ${sy} Z`} fill={color} />
      <circle cx={x} cy={y - h + hr} r={hr} fill={color} />
      {velo && <path d={`M ${x - hr * 1.25} ${y - h + hr * 1.2} Q ${x} ${y - h - hr * 0.6} ${x + hr * 1.25} ${y - h + hr * 1.2} L ${x + w * 0.5} ${sy + h * 0.25} L ${x - w * 0.5} ${sy + h * 0.25} Z`} fill={color} />}
      {baston && <path d={`M ${x + w * 0.62} ${y} L ${x + w * 0.62} ${y - h * 1.05} q 0 -${h * 0.08} -${h * 0.06} -${h * 0.06}`} stroke={color} strokeWidth={h * 0.025} fill="none" strokeLinecap="round" />}
    </g>
  );
};

export const Oveja: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g fill="#0b0a14">
    <ellipse cx={x} cy={y - 22 * s} rx={34 * s} ry={20 * s} />
    <ellipse cx={x + 34 * s} cy={y - 30 * s} rx={11 * s} ry={8 * s} />
    {[-18, -6, 8, 20].map((d) => <rect key={d} x={x + d * s} y={y - 8 * s} width={4 * s} height={10 * s} />)}
  </g>
);

export const Luz: React.FC<{ x: number; y: number; r: number; color: string; o?: number }> = ({ x, y, r, color, o = 0.8 }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%",
    background: `radial-gradient(circle, ${color} 0%, transparent 70%)`, opacity: o }} />
);

/* ----------------------------------- escenas ----------------------------------- */

const E1Intro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [130, 190], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <SceneWrap dur={dur}>
      <Cielo top="#03030f" bottom="#1b1f4a" />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <path d="M0 900 Q 480 820 960 880 T 1920 860 L 1920 1080 L 0 1080 Z" fill="#090a1a" />
      </svg>
      <Nieve n={70} />
      <Texto start={10} end={130} size={58} top={380} italic>En una noche sencilla…</Texto>
      <Texto start={55} end={130} size={58} top={470} italic>…comenzó la historia más hermosa.</Texto>
      {f >= 130 && (
        <div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", opacity: t,
          transform: `scale(${0.9 + 0.1 * t})`, fontFamily: SERIF, fontSize: 210, color: GOLD, letterSpacing: 24,
          textShadow: "0 0 40px rgba(255,210,120,0.7), 0 0 90px rgba(255,190,90,0.45)" }}>
          NAVIDAD
          <div style={{ fontSize: 44, letterSpacing: 6, color: "#fff6e0", marginTop: 10, fontStyle: "italic" }}>
            el verdadero sentido
          </div>
        </div>
      )}
    </SceneWrap>
  );
};

const E2Anuncio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sy = interpolate(f, [0, 120], [620, 400], { ...clamp, easing: Easing.out(Easing.quad) });
  return (
    <SceneWrap dur={dur}>
      <Cielo top="#050522" bottom="#2b2a5c" />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <Estrella x={1560} y={sy} size={34} />
        <path d="M0 860 Q 300 760 700 820 Q 1100 880 1400 800 Q 1700 740 1920 790 L 1920 1080 L 0 1080 Z" fill="#0b0a14" />
        <Persona x={360} y={850} h={230} baston />
        <Persona x={500} y={838} h={210} flip />
        <Oveja x={640} y={850} s={1.1} /><Oveja x={760} y={862} s={0.9} /><Oveja x={250} y={870} s={0.95} />
      </svg>
      <Texto start={20} end={150} size={64} top={150}>Una estrella anunció la gran noticia</Texto>
      <Cita start={150} end={dur} top={140}
        texto="No temáis; porque he aquí os doy nuevas de gran gozo, que será para todo el pueblo: que os ha nacido hoy, en la ciudad de David, un Salvador, que es CRISTO el Señor."
        ref_="Lucas 2:10-11 (RVR1960)" />
    </SceneWrap>
  );
};

const E3Nacimiento: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const brillo = interpolate(f, [0, 90], [0, 1], clamp);
  return (
    <SceneWrap dur={dur}>
      <Cielo top="#04041a" bottom="#3a2a55" estrellas={120} />
      <Luz x={960} y={760} r={520 * brillo} color="rgba(255,205,120,0.55)" />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="haz" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff1c0" stopOpacity={0.45 * brillo} />
            <stop offset="100%" stopColor="#fff1c0" stopOpacity={0} />
          </linearGradient>
        </defs>
        <polygon points="960,250 880,800 1040,800" fill="url(#haz)" />
        <Estrella x={960} y={250} size={30} />
        {/* establo */}
        <path d="M 560 500 L 960 330 L 1360 500 L 1330 520 L 960 365 L 590 520 Z" fill="#0b0a14" />
        <rect x={610} y={505} width={26} height={380} fill="#0b0a14" />
        <rect x={1284} y={505} width={26} height={380} fill="#0b0a14" />
        <rect x={0} y={880} width={1920} height={200} fill="#0b0a14" />
        {/* pesebre y niño */}
        <circle cx={960} cy={790} r={90} fill="#ffe7a6" opacity={0.25 + 0.1 * Math.sin(f / 8)} />
        <ellipse cx={960} cy={792} rx={58} ry={20} fill="#fff4d0" />
        <circle cx={1008} cy={782} r={15} fill="#fff4d0" />
        <path d="M 870 800 L 1050 800 L 1025 860 L 895 860 Z" fill="#0b0a14" />
        <path d="M 880 860 L 860 885 M 1040 860 L 1060 885" stroke="#0b0a14" strokeWidth={10} />
        <Persona x={790} y={882} h={250} velo inclina={8} />
        <Persona x={1160} y={882} h={330} baston flip inclina={-4} />
        <Oveja x={1290} y={885} s={1} />
      </svg>
      <Texto start={20} end={240} size={60} top={40}>En Belén, en un humilde pesebre,</Texto>
      <Texto start={60} end={240} size={60} top={950}>nació Jesús.</Texto>
      <Cita start={250} end={dur} top={30} texto="Y aquel Verbo fue hecho carne, y habitó entre nosotros" ref_="Juan 1:14 (RVR1960)" />
      <Texto start={340} end={dur} size={50} top={950} italic color={GOLD}>Dios se hizo niño por amor a nosotros.</Texto>
    </SceneWrap>
  );
};

export const Arbol: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const f = useCurrentFrame();
  const cols = ["#ff5a5a", "#ffd34d", "#6fd3ff", "#9dff7a", "#ff9de2"];
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <polygon key={i} points={`${x},${y - 420 + i * 110} ${x - 110 - i * 45},${y - 230 + i * 110} ${x + 110 + i * 45},${y - 230 + i * 110}`} fill="#0f3b26" />
      ))}
      <rect x={x - 18} y={y - 10} width={36} height={40} fill="#3a2212" />
      {new Array(26).fill(0).map((_, i) => {
        const yy = y - 330 + random(`ay${i}`) * 300;
        const half = 40 + ((yy - (y - 380)) / 330) * 170;
        const xx = x + (random(`ax${i}`) - 0.5) * half * 1.6;
        const on = 0.4 + 0.6 * Math.abs(Math.sin(f / 9 + i));
        return <circle key={i} cx={xx} cy={yy} r={7} fill={cols[i % 5]} opacity={on} />;
      })}
      <polygon points={`${x},${y - 455} ${x + 12},${y - 425} ${x + 32},${y - 425} ${x + 16},${y - 407} ${x + 22},${y - 380} ${x},${y - 395} ${x - 22},${y - 380} ${x - 16},${y - 407} ${x - 32},${y - 425} ${x - 12},${y - 425}`} fill={GOLD} />
    </g>
  );
};

const E4Familia: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const fuego = 0.75 + 0.15 * Math.sin(f / 4) + 0.1 * Math.sin(f / 7);
  return (
    <SceneWrap dur={dur}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #2a140c 0%, #5c2c14 70%, #3a1a0c 100%)" }} />
      {/* ventana con nieve */}
      <div style={{ position: "absolute", left: 1270, top: 250, width: 420, height: 380, overflow: "hidden", border: "14px solid #2a140c", borderRadius: 8 }}>
        <div style={{ position: "absolute", left: -1270, top: -250 }}><Cielo top="#050522" bottom="#26305e" estrellas={140} /><Nieve n={160} /></div>
        <div style={{ position: "absolute", left: 196, top: 0, width: 14, height: "100%", background: "#2a140c" }} />
        <div style={{ position: "absolute", top: 176, left: 0, height: 14, width: "100%", background: "#2a140c" }} />
      </div>
      <Luz x={330} y={830} r={460} color="rgba(255,150,60,0.6)" o={fuego} />
      <Luz x={960} y={700} r={700} color="rgba(255,200,120,0.25)" />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <rect x={0} y={900} width={1920} height={180} fill="#1c0d06" />
        <Arbol x={360} y={900} />
        {/* familia tomada de la mano */}
        <path d="M 800 720 Q 860 770 905 760 M 990 730 Q 1040 760 1080 740 M 1150 710 Q 1210 770 1250 760" stroke="#0b0a14" strokeWidth={16} fill="none" strokeLinecap="round" />
        <Persona x={780} y={902} h={340} />
        <Persona x={940} y={902} h={210} />
        <Persona x={1110} y={902} h={320} velo />
        <Persona x={1260} y={902} h={170} />
        {/* corazón */}
        <g opacity={interpolate(f, [200, 240], [0, 1], clamp)} transform={`translate(1020 ${470 - 8 * Math.sin(f / 15)}) scale(1.6)`}>
          <path d="M 0 20 C -40 -10 -30 -40 0 -22 C 30 -40 40 -10 0 20 Z" fill="#ff6b6b" />
        </g>
      </svg>
      <Texto start={15} end={260} size={72} top={110}>La Navidad se vive en familia</Texto>
      <Texto start={70} end={260} size={44} top={215} italic color="#fff1d6">Compartir la mesa, abrazarnos, perdonarnos y estar presentes.</Texto>
      <Texto start={270} end={dur} size={62} top={110}>El mejor regalo no es lo que damos,</Texto>
      <Texto start={320} end={dur} size={62} top={200} color={GOLD}>sino el tiempo y el amor que compartimos.</Texto>
    </SceneWrap>
  );
};

const E5Ensenar: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const abre = interpolate(f, [20, 80], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <SceneWrap dur={dur}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 75%, #6b3a18 0%, #2a1409 55%, #120804 100%)" }} />
      <Luz x={960} y={700} r={380 * abre + 40} color="rgba(255,225,150,0.75)" />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* chispas que suben del libro */}
        {new Array(40).fill(0).map((_, i) => {
          const life = ((f * (0.6 + random(`cs${i}`)) + random(`co${i}`) * 300) % 300) / 300;
          const x = 960 + (random(`cx${i}`) - 0.5) * 200 + Math.sin(life * 8 + i) * 30;
          const y = 690 - life * 520;
          return <circle key={i} cx={x} cy={y} r={2 + random(`cr${i}`) * 3} fill="#ffe9a8" opacity={abre * (1 - life)} />;
        })}
        {/* libro abierto (Biblia) */}
        <g transform={`translate(960 720)`}>
          <path d={`M 0 0 L ${-150 * abre - 10} ${-20 * abre} L ${-150 * abre - 10} 40 L 0 60 Z`} fill="#fff4d6" />
          <path d={`M 0 0 L ${150 * abre + 10} ${-20 * abre} L ${150 * abre + 10} 40 L 0 60 Z`} fill="#fbe8bc" />
          <path d="M 0 0 L 0 60" stroke="#c9a96a" strokeWidth={3} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} opacity={abre * 0.5}>
              <line x1={-130 * abre} y1={0 + i * 10} x2={-20} y2={14 + i * 10} stroke="#a58a5a" strokeWidth={2} />
              <line x1={20} y1={14 + i * 10} x2={130 * abre} y2={0 + i * 10} stroke="#a58a5a" strokeWidth={2} />
            </g>
          ))}
        </g>
        <Estrella x={960} y={interpolate(f, [60, 200], [650, 470], clamp)} size={14 * abre} glow={abre} />
        {/* padre/madre e hijos alrededor del libro */}
        <rect x={0} y={900} width={1920} height={180} fill="#0b0604" />
        <Persona x={700} y={905} h={300} inclina={10} />
        <Persona x={1200} y={905} h={290} velo flip inclina={-10} />
        <Persona x={850} y={905} h={170} inclina={6} />
        <Persona x={1060} y={905} h={150} flip inclina={-6} />
      </svg>
      <Texto start={20} end={250} size={66} top={90}>Enseñemos a nuestros niños</Texto>
      <Texto start={60} end={250} size={66} top={180} color={GOLD}>el verdadero sentido de la Navidad</Texto>
      <Cita start={260} end={dur} top={90} texto="Instruye al niño en su camino, y aun cuando fuere viejo no se apartará de él." ref_="Proverbios 22:6 (RVR1960)" />
      <Texto start={350} end={dur} size={46} top={310} italic color="#fff1d6">Leer juntos la historia, orar en familia, dar a quien lo necesita.</Texto>
    </SceneWrap>
  );
};

const E6Cierre: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 150, fps, config: { damping: 14, mass: 0.8 } });
  return (
    <SceneWrap dur={dur} last>
      <Cielo top="#03031a" bottom="#2c2456" />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <Estrella x={960} y={200} size={44} />
        <path d="M0 900 Q 500 800 960 840 Q 1400 880 1920 820 L 1920 1080 L 0 1080 Z" fill="#0b0a14" />
        <Persona x={820} y={860} h={250} />
        <Persona x={900} y={858} h={150} />
        <Persona x={1000} y={856} h={235} velo />
        <Persona x={1080} y={858} h={125} />
      </svg>
      <Nieve n={60} opacity={0.6} />
      <Texto start={10} end={150} size={70} top={380}>Jesús es el centro</Texto>
      <Texto start={40} end={150} size={70} top={470} color={GOLD}>de la Navidad.</Texto>
      {f >= 150 && (
        <div style={{ position: "absolute", top: 340, width: "100%", textAlign: "center", fontFamily: SERIF, fontSize: 150,
          color: GOLD, transform: `scale(${s})`, textShadow: "0 0 40px rgba(255,210,120,0.75), 0 0 90px rgba(255,180,80,0.5)" }}>
          ¡Feliz Navidad!
        </div>
      )}
      <Texto start={195} end={dur} size={46} top={540} italic color="#fff6e0">Que el amor de Cristo llene tu hogar.</Texto>
    </SceneWrap>
  );
};

/* ------------------------------------ montaje ------------------------------------ */

const ESCENAS: [React.FC<{ dur: number }>, number][] = [
  [E1Intro, 270], [E2Anuncio, 450], [E3Nacimiento, 540], [E4Familia, 540], [E5Ensenar, 540], [E6Cierre, 360],
];

export const Navidad: React.FC = () => {
  let t = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("noche-de-paz.wav")} volume={0.9} />
      {ESCENAS.map(([C, d], i) => {
        const last = i === ESCENAS.length - 1;
        const dur = last ? d : d + 20; // 20 frames de fundido cruzado
        const el = (
          <Sequence key={i} from={t} durationInFrames={dur} name={C.name}>
            <C dur={dur} />
          </Sequence>
        );
        t += d;
        return el;
      })}
    </AbsoluteFill>
  );
};
