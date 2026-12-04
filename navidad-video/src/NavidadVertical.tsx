import React from "react";
import "@fontsource/playfair-display/900.css";
import "@fontsource/playfair-display/700-italic.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/great-vibes/400.css";
import {
  AbsoluteFill, Audio, Easing, Sequence, interpolate, random, spring, staticFile,
  useCurrentFrame, useVideoConfig,
  continueRender, delayRender,
} from "remotion";
import { Arbol, Cielo, Estrella, GOLD, Luz, Nieve, Oveja, Persona, clamp } from "./Navidad";

// Espera a que las fuentes estén cargadas antes de capturar cada fotograma
const hFuentes = delayRender("Cargando fuentes");
Promise.all([
  '900 40px "Playfair Display"', 'italic 700 40px "Playfair Display"', '800 40px Montserrat', '400 40px "Great Vibes"',
].map((f) => document.fonts.load(f, "ÁÉÍÓÚáéíóúñ¡«»…"))).then(() => continueRender(hFuentes));

/* Formato vertical 3:4 (1080 × 1440). Citas: Biblia de Jerusalén. */
export const W = 1080, H = 1440;
export const FIRMA = "Mauricio Vásquez";
export const TITULO = "'Playfair Display', Georgia, serif";
export const CUERPO = "Montserrat, Inter, Arial, sans-serif";
export const SCRIPT = "'Great Vibes', cursive";

/* Contorno + resplandor: la letra resalta sobre cualquier fondo */
export const resalte = (glow = "rgba(255,200,110,0.55)"): React.CSSProperties => ({
  WebkitTextStroke: "3px rgba(10,6,20,0.85)",
  paintOrder: "stroke fill",
  textShadow: `0 6px 18px rgba(0,0,0,0.9), 0 0 36px ${glow}`,
});

export const Escena: React.FC<{ dur: number; last?: boolean; children: React.ReactNode }> = ({ dur, last, children }) => {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [0, 20, dur - (last ? 45 : 20), dur], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, dur], [1, 1.05])})` }}>{children}</AbsoluteFill>
      {/* velo oscuro superior para legibilidad del texto */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.25) 38%, rgba(0,0,0,0) 55%)" }} />
    </AbsoluteFill>
  );
};

export const T: React.FC<{
  start: number; end: number; top: number; size?: number; color?: string; italic?: boolean;
  font?: "titulo" | "cuerpo" | "script"; children: React.ReactNode;
}> = ({ start, end, top, size = 78, color = "#fff", italic, font = "titulo", children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < start || f > end) return null;
  const s = spring({ frame: f - start, fps, config: { damping: 200 }, durationInFrames: 28 });
  const out = interpolate(f, [end - 18, end], [1, 0], clamp);
  const fam = font === "titulo" ? TITULO : font === "cuerpo" ? CUERPO : SCRIPT;
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", opacity: s * out,
      transform: `translateY(${(1 - s) * 40}px) scale(${0.96 + 0.04 * s})` }}>
      <span style={{ fontFamily: fam, fontSize: size, color, lineHeight: 1.18,
        fontWeight: font === "titulo" ? (italic ? 700 : 900) : font === "cuerpo" ? 800 : 400,
        fontStyle: italic ? "italic" : "normal", letterSpacing: font === "cuerpo" ? 2 : 0, ...resalte() }}>
        {children}
      </span>
    </div>
  );
};

export const Cita: React.FC<{ start: number; end: number; top: number; texto: string; ref_: string; size?: number }> = ({ start, end, top, texto, ref_, size = 56 }) => {
  const lineas = Math.ceil((texto.length * size * 0.5) / 900);
  return (
    <>
      <T start={start} end={end} top={top} size={size} italic color="#fff8e6">«{texto}»</T>
      <T start={start + 20} end={end} top={top + lineas * size * 1.18 + 28} size={30} font="cuerpo" color={GOLD}>{ref_}</T>
    </>
  );
};

/* Cielo y nieve originales son 1920×1080: se escalan para cubrir 1080×1440 */
export const CieloV: React.FC<{ top: string; bottom: string; estrellas?: number }> = (p) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${p.top} 0%, ${p.bottom} 100%)` }}>
    <div style={{ position: "absolute", left: -420, top: 0, width: 1920, height: 1080, transform: "scale(1.34)", transformOrigin: "50% 0" }}>
      <Cielo {...p} />
    </div>
  </AbsoluteFill>
);
export const NieveV: React.FC<{ n?: number; opacity?: number }> = (p) => (
  <div style={{ position: "absolute", left: -420, top: 0, width: 1920, height: 1080, transform: "scale(1.34)", transformOrigin: "50% 0" }}>
    <Nieve {...p} />
  </div>
);

/* --------------------------------- arte reutilizable -------------------------------- */

const ArteNacimiento: React.FC<{ brillo: number }> = ({ brillo }) => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="hazV" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff1c0" stopOpacity={0.5 * brillo} />
          <stop offset="100%" stopColor="#fff1c0" stopOpacity={0} />
        </linearGradient>
      </defs>
      <g transform="translate(-420 380)">
        <polygon points="960,250 880,800 1040,800" fill="url(#hazV)" />
        <Estrella x={960} y={250} size={32} />
        <path d="M 560 500 L 960 330 L 1360 500 L 1330 520 L 960 365 L 590 520 Z" fill="#0b0a14" />
        <rect x={610} y={505} width={26} height={380} fill="#0b0a14" />
        <rect x={1284} y={505} width={26} height={380} fill="#0b0a14" />
        <rect x={0} y={880} width={1920} height={400} fill="#0b0a14" />
        <circle cx={960} cy={790} r={90} fill="#ffe7a6" opacity={(0.25 + 0.1 * Math.sin(f / 8)) * brillo} />
        <ellipse cx={960} cy={792} rx={58} ry={20} fill="#fff4d0" />
        <circle cx={1008} cy={782} r={15} fill="#fff4d0" />
        <path d="M 870 800 L 1050 800 L 1025 860 L 895 860 Z" fill="#0b0a14" />
        <path d="M 880 860 L 860 885 M 1040 860 L 1060 885" stroke="#0b0a14" strokeWidth={10} />
        <Persona x={790} y={882} h={250} velo inclina={8} />
        <Persona x={1160} y={882} h={330} baston flip inclina={-4} />
        <Oveja x={1290} y={885} s={1} />
      </g>
    </svg>
  );
};

/* ------------------------------------- PORTADA ------------------------------------- */

export const Portada: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <CieloV top="#03031a" bottom="#3a2a55" />
    <Luz x={540} y={1150} r={520} color="rgba(255,205,120,0.5)" />
    <ArteNacimiento brillo={1} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 45%)" }} />
    <div style={{ position: "absolute", top: 110, width: "100%", textAlign: "center" }}>
      <div style={{ fontFamily: TITULO, fontWeight: 900, fontSize: 170, color: GOLD, letterSpacing: 10, lineHeight: 1,
        ...resalte("rgba(255,200,100,0.8)") }}>NAVIDAD</div>
      <div style={{ fontFamily: TITULO, fontStyle: "italic", fontWeight: 700, fontSize: 64, color: "#fff8e6", marginTop: 26, ...resalte() }}>
        el verdadero sentido
      </div>
      <div style={{ fontFamily: CUERPO, fontWeight: 800, fontSize: 30, color: "#fff", letterSpacing: 6, marginTop: 30, ...resalte() }}>
        JESÚS · FAMILIA · NUESTROS NIÑOS
      </div>
    </div>
    <div style={{ position: "absolute", bottom: 56, width: "100%", textAlign: "center", fontFamily: SCRIPT, fontSize: 84, color: GOLD,
      ...resalte("rgba(255,200,100,0.7)") }}>{FIRMA}</div>
  </AbsoluteFill>
);

/* ------------------------------------- ESCENAS ------------------------------------- */

const VPortada: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [dur - 20, dur], [1, 0], clamp) }}><Portada /></AbsoluteFill>;
};

const V1Intro: React.FC<{ dur: number }> = ({ dur }) => (
  <Escena dur={dur}>
    <CieloV top="#03030f" bottom="#1b1f4a" />
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <path d="M0 1230 Q 300 1150 560 1200 T 1080 1180 L 1080 1440 L 0 1440 Z" fill="#090a1a" />
    </svg>
    <NieveV n={70} />
    <T start={10} end={dur} top={430} size={80}>En una noche sencilla…</T>
    <T start={60} end={dur} top={640} size={70} italic color={GOLD}>…comenzó la historia más hermosa.</T>
  </Escena>
);

const V2Anuncio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sy = interpolate(f, [0, 120], [900, 640], { ...clamp, easing: Easing.out(Easing.quad) });
  return (
    <Escena dur={dur}>
      <CieloV top="#050522" bottom="#2b2a5c" />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Estrella x={800} y={sy} size={38} />
        <path d="M0 1180 Q 260 1090 560 1150 Q 820 1200 1080 1120 L 1080 1440 L 0 1440 Z" fill="#0b0a14" />
        <Persona x={170} y={1175} h={260} baston />
        <Persona x={330} y={1165} h={235} flip />
        <Oveja x={480} y={1180} s={1.2} /><Oveja x={620} y={1190} s={1} />
      </svg>
      <T start={15} end={160} top={150} size={84}>Una estrella anunció la gran noticia</T>
      <Cita start={165} end={dur} top={140} size={62}
        texto="…os ha nacido hoy, en la ciudad de David, un salvador, que es el Cristo Señor"
        ref_="LUCAS 2,11 · BIBLIA DE JERUSALÉN" />
    </Escena>
  );
};

const V3Nacimiento: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Escena dur={dur}>
      <CieloV top="#04041a" bottom="#3a2a55" estrellas={120} />
      <Luz x={540} y={1150} r={540 * interpolate(f, [0, 90], [0, 1], clamp)} color="rgba(255,205,120,0.55)" />
      <ArteNacimiento brillo={interpolate(f, [0, 90], [0, 1], clamp)} />
      <T start={15} end={250} top={130} size={84}>En Belén, en un humilde pesebre,</T>
      <T start={60} end={250} top={360} size={96} color={GOLD}>nació Jesús.</T>
      <Cita start={255} end={dur} top={110} size={62}
        texto="Y la Palabra se hizo carne, y puso su Morada entre nosotros"
        ref_="JUAN 1,14 · BIBLIA DE JERUSALÉN" />
      <T start={340} end={dur} top={1300} size={46} italic color="#fff8e6">Dios se hizo niño por amor a nosotros.</T>
    </Escena>
  );
};

const V4Familia: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Escena dur={dur}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #2a140c 0%, #5c2c14 70%, #3a1a0c 100%)" }} />
      <Luz x={200} y={1150} r={460} color="rgba(255,150,60,0.6)" o={0.75 + 0.15 * Math.sin(f / 4)} />
      <Luz x={600} y={1000} r={620} color="rgba(255,200,120,0.25)" />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <rect x={0} y={1250} width={W} height={190} fill="#1c0d06" />
        <g transform="translate(-170 350)"><Arbol x={360} y={900} /></g>
        <g transform="translate(-380 350)">
          <path d="M 800 720 Q 860 770 905 760 M 990 730 Q 1040 760 1080 740 M 1150 710 Q 1210 770 1250 760" stroke="#0b0a14" strokeWidth={16} fill="none" strokeLinecap="round" />
          <Persona x={780} y={902} h={340} />
          <Persona x={940} y={902} h={210} />
          <Persona x={1110} y={902} h={320} velo />
          <Persona x={1260} y={902} h={170} />
          <g opacity={interpolate(f, [200, 240], [0, 1], clamp)} transform={`translate(1020 ${470 - 8 * Math.sin(f / 15)}) scale(1.6)`}>
            <path d="M 0 20 C -40 -10 -30 -40 0 -22 C 30 -40 40 -10 0 20 Z" fill="#ff6b6b" />
          </g>
        </g>
      </svg>
      <T start={15} end={265} top={120} size={88}>La Navidad se vive en familia</T>
      <T start={70} end={265} top={380} size={48} font="cuerpo" color="#fff1d6">Compartir la mesa, abrazarnos, perdonarnos y estar presentes.</T>
      <T start={270} end={dur} top={120} size={78}>El mejor regalo no es lo que damos,</T>
      <T start={320} end={dur} top={330} size={78} color={GOLD}>sino el tiempo y el amor que compartimos.</T>
    </Escena>
  );
};

const V5Ensenar: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const abre = interpolate(f, [20, 80], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const cx = 540, by = 1080;
  return (
    <Escena dur={dur}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 78%, #6b3a18 0%, #2a1409 55%, #120804 100%)" }} />
      <Luz x={cx} y={by - 20} r={380 * abre + 40} color="rgba(255,225,150,0.75)" />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {new Array(40).fill(0).map((_, i) => {
          const life = ((f * (0.6 + random(`cs${i}`)) + random(`co${i}`) * 300) % 300) / 300;
          return <circle key={i} cx={cx + (random(`cx${i}`) - 0.5) * 200 + Math.sin(life * 8 + i) * 30} cy={by - 30 - life * 480}
            r={2 + random(`cr${i}`) * 3} fill="#ffe9a8" opacity={abre * (1 - life)} />;
        })}
        <g transform={`translate(${cx} ${by})`}>
          <path d={`M 0 0 L ${-150 * abre - 10} ${-20 * abre} L ${-150 * abre - 10} 40 L 0 60 Z`} fill="#fff4d6" />
          <path d={`M 0 0 L ${150 * abre + 10} ${-20 * abre} L ${150 * abre + 10} 40 L 0 60 Z`} fill="#fbe8bc" />
        </g>
        <Estrella x={cx} y={interpolate(f, [60, 200], [by - 70, by - 260], clamp)} size={14 * abre} glow={abre} />
        <rect x={0} y={1255} width={W} height={185} fill="#0b0604" />
        <g transform="translate(-420 350)">
          <Persona x={700} y={905} h={300} inclina={10} />
          <Persona x={1200} y={905} h={290} velo flip inclina={-10} />
          <Persona x={850} y={905} h={170} inclina={6} />
          <Persona x={1060} y={905} h={150} flip inclina={-6} />
        </g>
      </svg>
      <T start={15} end={255} top={110} size={84}>Enseñemos a nuestros niños</T>
      <T start={60} end={255} top={330} size={84} color={GOLD}>el verdadero sentido de la Navidad</T>
      <Cita start={260} end={dur} top={100} size={60}
        texto="Educa al muchacho al comienzo de su camino, que luego, de viejo, no se apartará de él."
        ref_="PROVERBIOS 22,6 · BIBLIA DE JERUSALÉN" />
      <T start={350} end={dur} top={1310} size={40} font="cuerpo" color="#fff1d6">Leer juntos la historia · orar en familia · compartir</T>
    </Escena>
  );
};

const V6Cierre: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 140, fps, config: { damping: 14, mass: 0.8 } });
  return (
    <Escena dur={dur} last>
      <CieloV top="#03031a" bottom="#2c2456" />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Estrella x={540} y={720} size={46} />
        <path d="M0 1240 Q 300 1150 560 1190 Q 820 1230 1080 1170 L 1080 1440 L 0 1440 Z" fill="#0b0a14" />
        <g transform="translate(-420 345)">
          <Persona x={820} y={860} h={250} /><Persona x={900} y={858} h={150} />
          <Persona x={1000} y={856} h={235} velo /><Persona x={1080} y={858} h={125} />
        </g>
      </svg>
      <NieveV n={60} opacity={0.6} />
      <T start={10} end={140} top={200} size={92}>Jesús es el centro</T>
      <T start={40} end={140} top={330} size={92} color={GOLD}>de la Navidad.</T>
      {f >= 140 && (
        <div style={{ position: "absolute", top: 170, width: "100%", textAlign: "center", fontFamily: TITULO, fontWeight: 900,
          fontSize: 136, lineHeight: 1.05, color: GOLD, transform: `scale(${s})`, ...resalte("rgba(255,200,100,0.85)") }}>
          ¡Feliz<br />Navidad!
        </div>
      )}
      <T start={185} end={dur} top={480} size={50} italic color="#fff8e6">Que el amor de Cristo llene tu hogar.</T>
      <T start={215} end={dur} top={1300} size={88} font="script" color={GOLD}>{FIRMA}</T>
    </Escena>
  );
};

const ESCENAS: [React.FC<{ dur: number }>, number][] = [
  [VPortada, 90], [V1Intro, 210], [V2Anuncio, 450], [V3Nacimiento, 540], [V4Familia, 540], [V5Ensenar, 540], [V6Cierre, 330],
];

export const NavidadVertical: React.FC = () => {
  let t = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("noche-de-paz.wav")} volume={0.9} />
      {ESCENAS.map(([C, d], i) => {
        const last = i === ESCENAS.length - 1;
        const dur = last ? d : d + 20;
        const el = <Sequence key={i} from={t} durationInFrames={dur} name={C.name}><C dur={dur} /></Sequence>;
        t += d;
        return el;
      })}
    </AbsoluteFill>
  );
};
