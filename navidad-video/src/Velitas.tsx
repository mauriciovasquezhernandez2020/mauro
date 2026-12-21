import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Estrella, Persona, clamp } from "./Navidad";
import { CUERPO, Cita, CieloV, Escena, H, T, TITULO, W, resalte } from "./NavidadVertical";

/* Marca Teología Contextual */
const NAVY = "#1F2A44", ORO = "#B8892E", ORO_CLARO = "#E8C478", CREMA = "#EEE6D6";
export const SELLO = "Teología Contextual";
const LEMA = "La Biblia en su contexto, la fe para la vida";

/* ---------------------------------- elementos ---------------------------------- */

const Vela: React.FC<{ x: number; y: number; h?: number; w?: number; on?: number; seed?: number }> = ({ x, y, h = 70, w = 22, on = 1, seed = 0 }) => {
  const f = useCurrentFrame();
  const fl = 1 + 0.12 * Math.sin(f / 3 + seed * 7) + 0.06 * Math.sin(f / 1.7 + seed);
  const fh = w * 1.5 * fl * on, fw = w * 0.42 * on, top = y - h;
  return (
    <g>
      {on > 0 && <circle cx={x} cy={top - fh * 0.5} r={w * 3.2 * on} fill="url(#halo)" />}
      <rect x={x - w / 2} y={top} width={w} height={h} rx={w * 0.15} fill={CREMA} />
      <rect x={x - w / 2} y={top} width={w * 0.3} height={h} fill="#ffffff" opacity={0.35} />
      <line x1={x} y1={top} x2={x} y2={top - w * 0.25} stroke="#2a2016" strokeWidth={2} />
      {on > 0 && (
        <g transform={`translate(${x + Math.sin(f / 5 + seed) * 1.5} ${top - w * 0.15})`}>
          <path d={`M 0 ${-fh} C ${fw} ${-fh * 0.5} ${fw} 0 0 0 C ${-fw} 0 ${-fw} ${-fh * 0.5} 0 ${-fh} Z`} fill="#ffb547" />
          <path d={`M 0 ${-fh * 0.6} C ${fw * 0.5} ${-fh * 0.3} ${fw * 0.5} 0 0 0 C ${-fw * 0.5} 0 ${-fw * 0.5} ${-fh * 0.3} 0 ${-fh * 0.6} Z`} fill="#fff6d8" />
        </g>
      )}
    </g>
  );
};

const Defs = () => (
  <defs>
    <radialGradient id="halo">
      <stop offset="0%" stopColor="#ffd27a" stopOpacity={0.65} />
      <stop offset="100%" stopColor="#ffd27a" stopOpacity={0} />
    </radialGradient>
  </defs>
);

const FILA = (n: number, y0: number, x0 = 60, x1 = 1020) =>
  new Array(n).fill(0).map((_, i) => ({ x: x0 + ((x1 - x0) * i) / (n - 1), y: y0 + (random(`fy${i}`) - 0.5) * 10 }));

const Farol: React.FC<{ x: number; y: number; c: string; i: number }> = ({ x, y, c, i }) => {
  const f = useCurrentFrame();
  const sw = Math.sin(f / 25 + i) * 4;
  return (
    <g transform={`rotate(${sw} ${x} ${y - 40})`}>
      <line x1={x} y1={y - 40} x2={x} y2={y - 20} stroke="#111" strokeWidth={2} />
      <circle cx={x} cy={y + 15} r={60} fill={c} opacity={0.1} />
      <rect x={x - 22} y={y - 20} width={44} height={70} rx={20} fill={c} />
      {[0, 1, 2].map((k) => <line key={k} x1={x - 22} x2={x + 22} y1={y - 2 + k * 17} y2={y - 2 + k * 17} stroke="rgba(0,0,0,0.25)" strokeWidth={2} />)}
    </g>
  );
};

const Calle: React.FC<{ encendidoDesde?: number }> = ({ encendidoDesde = 0 }) => {
  const f = useCurrentFrame();
  const casas = [[0, 860, 230], [220, 900, 200], [410, 830, 250], [650, 890, 210], [850, 850, 240]];
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <Defs />
      {casas.map(([x, y, w], i) => (
        <g key={i}>
          <polygon points={`${x - 10},${y} ${x + w / 2},${y - 90} ${x + w + 10},${y}`} fill="#05070d" />
          <rect x={x} y={y} width={w} height={1240 - y} fill="#080b15" />
          <rect x={x + w * 0.2} y={y + 60} width={w * 0.22} height={70} fill="#ffcf73" opacity={0.85} />
          <rect x={x + w * 0.58} y={y + 60} width={w * 0.22} height={70} fill="#ffcf73" opacity={0.6 + 0.3 * Math.sin(f / 40 + i)} />
          <rect x={x + w * 0.38} y={y + 190} width={w * 0.24} height={1240 - y - 190} fill="#020306" />
        </g>
      ))}
      <path d="M 0 790 Q 270 830 540 795 Q 810 830 1080 790" stroke="#222" strokeWidth={2} fill="none" />
      {["#e94b3c", "#f4c430", "#2e9e5b", "#3a7bd5", "#e94b3c", "#f4c430", "#2e9e5b"].map((c, i) => (
        <Farol key={i} x={90 + i * 150} y={830 + Math.sin(i) * 12} c={c} i={i} />
      ))}
      <rect x={0} y={1240} width={W} height={200} fill="#151b2b" />
      {FILA(14, 1330).map((p, i) => (
        <Vela key={i} x={p.x} y={p.y} h={70} w={22} seed={i} on={interpolate(f, [encendidoDesde + i * 6, encendidoDesde + i * 6 + 8], [0, 1], clamp)} />
      ))}
    </svg>
  );
};

/* ----------------------------------- escenas ----------------------------------- */

const S0Gancho: React.FC<{ dur: number }> = ({ dur }) => (
  <Escena dur={dur}>
    <CieloV top="#070b18" bottom={NAVY} />
    <Calle encendidoDesde={10} />
    <T start={0} end={dur} top={150} size={92}>¿Por qué Colombia enciende velas</T>
    <T start={18} end={dur} top={380} size={92} color={ORO_CLARO}>el 7 de diciembre?</T>
  </Escena>
);

const S1Historia: React.FC<{ dur: number }> = ({ dur }) => (
  <Escena dur={dur}>
    <CieloV top="#070b18" bottom={NAVY} />
    <Calle />
    <T start={10} end={180} top={110} size={44} font="cuerpo" color={ORO_CLARO}>8 DE DICIEMBRE DE 1854</T>
    <T start={25} end={180} top={190} size={68}>El papa Pío IX proclama el dogma de la Inmaculada Concepción</T>
    <T start={60} end={180} top={480} size={40} italic color={CREMA}>Bula Ineffabilis Deus</T>
    <T start={185} end={345} top={130} size={66}>Según la tradición más difundida, los fieles celebraron la noticia</T>
    <T start={215} end={345} top={430} size={66} color={ORO_CLARO}>encendiendo velas y faroles.</T>
    <T start={350} end={dur} top={110} size={66}>Desde entonces, en la noche de velitas,</T>
    <T start={380} end={dur} top={290} size={66} color={ORO_CLARO}>Colombia ilumina ventanas, balcones y andenes.</T>
    <T start={410} end={dur} top={560} size={38} font="cuerpo" color={CREMA}>EN MEDELLÍN Y ANTIOQUIA: EL 7 Y EL 8 DE DICIEMBRE</T>
  </Escena>
);

const S2Significado: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const luz = interpolate(f, [0, 80], [0, 1], clamp);
  return (
    <Escena dur={dur}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 70%, #3b4a72 0%, ${NAVY} 50%, #0a0f1d 100%)` }} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Defs />
        <circle cx={540} cy={890} r={330 * luz} fill="url(#halo)" />
        {new Array(12).fill(0).map((_, i) => {
          const a = (i / 12) * Math.PI * 2 + f / 200;
          return <Estrella key={i} x={540 + Math.cos(a) * 120} y={760 + Math.sin(a) * 40} size={6 * luz} glow={0.4} />;
        })}
        <Persona x={540} y={1280} h={500} velo color="#0b1020" />
        <rect x={0} y={1270} width={W} height={170} fill="#0a0f1d" />
        {FILA(9, 1380, 120, 960).map((p, i) => <Vela key={i} x={p.x} y={p.y} h={60} w={20} seed={i} on={luz} />)}
      </svg>
      <T start={10} end={200} top={110} size={64}>María fue preservada de todo pecado desde su concepción,</T>
      <T start={45} end={200} top={410} size={50} italic color={ORO_CLARO}>en previsión de los méritos de Cristo.</T>
      <T start={70} end={200} top={540} size={30} font="cuerpo" color={CREMA}>CATECISMO DE LA IGLESIA CATÓLICA, 491-492</T>
      <T start={210} end={dur} top={120} size={80}>Ella no es la luz:</T>
      <T start={245} end={dur} top={240} size={80} color={ORO_CLARO}>es quien la lleva.</T>
      <T start={290} end={dur} top={400} size={54} italic>La Luz es Cristo. Por eso las velitas abren la Navidad.</T>
    </Escena>
  );
};

const S3Contexto: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Escena dur={dur}>
      <CieloV top="#05070f" bottom="#24304f" />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Defs />
        <path d="M0 900 L 160 740 L 300 860 L 480 680 L 640 840 L 820 700 L 1080 880 L 1080 1440 L 0 1440 Z" fill="#141c33" />
        <path d="M0 1040 L 220 900 L 420 1010 L 600 880 L 820 1000 L 1080 920 L 1080 1440 L 0 1440 Z" fill="#0e1427" />
        {/* lucecitas del pueblo que se encienden en las montañas */}
        {new Array(90).fill(0).map((_, i) => {
          const x = random(`px${i}`) * 1080, y = 900 + random(`py${i}`) * 280;
          const o = interpolate(f, [20 + random(`pt${i}`) * 260, 40 + random(`pt${i}`) * 260], [0, 1], clamp);
          return <circle key={i} cx={x} cy={y} r={2.5 + random(`pr${i}`) * 2.5} fill="#ffcf73" opacity={o * (0.6 + 0.4 * Math.sin(f / 9 + i))} />;
        })}
        <rect x={0} y={1250} width={W} height={190} fill="#090d1a" />
        {FILA(7, 1370, 160, 920).map((p, i) => <Vela key={i} x={p.x} y={p.y} h={110} w={30} seed={i + 3} />)}
      </svg>
      <T start={10} end={210} top={110} size={70}>En un país que ha conocido largas noches de violencia,</T>
      <T start={50} end={210} top={440} size={70} color={ORO_CLARO}>una vela encendida es memoria y esperanza.</T>
      <T start={215} end={410} top={120} size={64}>Cada llama puede nombrar a alguien:</T>
      <T start={245} end={410} top={320} size={52} italic color={CREMA}>un familiar ausente, una víctima, un sueño por cumplir.</T>
      <T start={415} end={dur} top={120} size={70}>Y es fe que sale a la calle:</T>
      <T start={445} end={dur} top={330} size={56} italic color={ORO_CLARO}>vecinos que se encuentran, se saludan y comparten.</T>
    </Escena>
  );
};

const S4Mensaje: React.FC<{ dur: number }> = ({ dur }) => (
  <Escena dur={dur}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 72%, #6b4a1c 0%, ${NAVY} 48%, #0a0f1d 100%)` }} />
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <Defs />
      <circle cx={540} cy={860} r={420} fill="url(#halo)" />
      <Vela x={540} y={1290} h={360} w={90} seed={1} />
      <rect x={0} y={1290} width={W} height={150} fill="#0a0f1d" />
    </svg>
    <Cita start={10} end={170} top={160} size={84} texto="Vosotros sois la luz del mundo" ref_="MATEO 5,14 · BIBLIA DE JERUSALÉN" />
    <T start={175} end={330} top={110} size={66}>Que tu vela no sea solo adorno:</T>
    <T start={205} end={330} top={330} size={54} italic color={ORO_CLARO}>reconcíliate y visita al que está solo.</T>
    <T start={335} end={490} top={110} size={70}>No des una limosna desde lejos:</T>
    <T start={365} end={490} top={330} size={80} color={ORO_CLARO}>invita a un pobre a tu mesa.</T>
    <Cita start={495} end={dur} top={130} size={64} texto="Cuando des un banquete, llama a los pobres, a los lisiados, a los cojos, a los ciegos" ref_="LUCAS 14,13 · BIBLIA DE JERUSALÉN" />
    <T start={300} end={dur} top={1310} size={36} font="cuerpo" color={CREMA}>Enciéndela con tus niños… y cuídalos del fuego.</T>
  </Escena>
);

const S5Cierre: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 150, fps, config: { damping: 200 }, durationInFrames: 35 });
  return (
    <Escena dur={dur} last>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NAVY} 0%, #121a2e 100%)` }} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Defs />
        {FILA(5, 1180, 340, 740).map((p, i) => <Vela key={i} x={p.x} y={p.y} h={90} w={26} seed={i} on={interpolate(f, [i * 8, i * 8 + 10], [0, 1], clamp)} />)}
      </svg>
      <T start={5} end={dur} top={190} size={86}>¿Por quién encenderás tu vela</T>
      <T start={30} end={dur} top={410} size={86} color={ORO_CLARO}>en esta noche de velitas?</T>
      <T start={70} end={dur} top={630} size={34} font="cuerpo" color={CREMA}>Escríbelo en los comentarios</T>
      <div style={{ position: "absolute", bottom: 70, width: "100%", textAlign: "center", opacity: s, transform: `translateY(${(1 - s) * 30}px)` }}>
        <div style={{ width: 360, height: 3, background: ORO, margin: "0 auto 26px" }} />
        <div style={{ fontFamily: TITULO, fontWeight: 900, fontSize: 76, color: ORO_CLARO, ...resalte("rgba(232,196,120,0.6)") }}>{SELLO}</div>
        <div style={{ fontFamily: CUERPO, fontWeight: 800, fontSize: 28, color: CREMA, marginTop: 14, letterSpacing: 1 }}>{LEMA}</div>
      </div>
    </Escena>
  );
};

const ESCENAS: [React.FC<{ dur: number }>, number][] = [
  [S0Gancho, 150], [S1Historia, 510], [S2Significado, 510], [S3Contexto, 540], [S4Mensaje, 630], [S5Cierre, 360],
];

export const Velitas: React.FC = () => {
  let t = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("velitas.wav")} volume={0.85} />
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

/* Portada 3:4 */
export const PortadaVelitas: React.FC = () => (
  <AbsoluteFill>
    <CieloV top="#070b18" bottom={NAVY} />
    <Calle encendidoDesde={-200} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 50%)" }} />
    <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center" }}>
      <div style={{ fontFamily: CUERPO, fontWeight: 800, fontSize: 36, color: CREMA, letterSpacing: 8, ...resalte() }}>7 Y 8 DE DICIEMBRE</div>
      <div style={{ fontFamily: TITULO, fontWeight: 900, fontSize: 132, color: ORO_CLARO, lineHeight: 1.02, marginTop: 20, ...resalte("rgba(232,196,120,0.75)") }}>
        Día de las<br />Velitas
      </div>
      <div style={{ fontFamily: TITULO, fontStyle: "italic", fontWeight: 700, fontSize: 52, color: "#fff", marginTop: 26, ...resalte() }}>
        historia, sentido y mensaje
      </div>
    </div>
    <div style={{ position: "absolute", bottom: 40, width: "100%", textAlign: "center", fontFamily: TITULO, fontWeight: 900, fontSize: 54, color: ORO_CLARO, ...resalte() }}>
      {SELLO}
    </div>
  </AbsoluteFill>
);
