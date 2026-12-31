import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';

const GOLD = 'linear-gradient(180deg,#fff0b0 0%,#e8c068 45%,#b07c22 100%)';
const FADE = 18;

type Escena = {img: string; dur: number; origen: string; texto: string; sub?: string; grande?: boolean; lugar?: string; inmediato?: boolean};

// Las fotos se muestran sin alterar colores: solo acercamiento lento.
const LUGAR = 'Capilla · Terminal de buses de Cali';
const ESCENAS: Escena[] = [
  // Portada: visible desde el primer fotograma (sirve de miniatura del Short)
  {img: 'custodia.jpg', dur: 75, origen: '52% 30%', texto: 'ADORA A JESÚS', sub: 'Él está realmente presente', lugar: LUGAR, grande: true, inmediato: true},
  {img: 'custodia.jpg', dur: 120, origen: '52% 30%', texto: '¿Vas de viaje?', sub: 'Él te espera aquí.'},
  {img: 'custodia.jpg', dur: 120, origen: '52% 34%', texto: 'No es un símbolo.'},
  {img: 'sagrario-cerca.jpg', dur: 120, origen: '50% 42%', texto: 'Es Jesús.', sub: 'Vivo. Presente.'},
  {img: 'sagrario.jpg', dur: 150, origen: '50% 48%', texto: '«Yo soy el pan vivo bajado del cielo»', sub: 'Jn 6,51'},
  {img: 'milagrosa-cerca.jpg', dur: 120, origen: '50% 30%', texto: 'María nos lleva a Jesús.'},
  {img: 'carmen.jpg', dur: 120, origen: '45% 35%', texto: 'Te espera en silencio,', sub: 'en cada sagrario.'},
  {img: 'eufrasia.jpg', dur: 150, origen: '45% 30%', texto: '«Un alma vale más que un mundo»', sub: 'Santa María Eufrasia Pelletier'},
  {img: 'sagrario-cerca.jpg', dur: 150, origen: '50% 45%', texto: 'No necesitas palabras perfectas.', sub: 'Solo ven… y quédate con Él.'},
  {img: 'custodia.jpg', dur: 180, origen: '52% 36%', texto: 'ADORA A JESÚS', sub: 'Ve a visitarlo hoy', lugar: LUGAR, grande: true},
];
export const TOTAL = ESCENAS.reduce((a, e) => a + e.dur, 0) - FADE * (ESCENAS.length - 1);

const TextoOro: React.FC<{children: React.ReactNode; size: number; italic?: boolean; weight?: number}> = ({children, size, italic, weight = 700}) => (
  <div style={{fontFamily: '"DejaVu Serif","Liberation Serif",serif', fontSize: size, fontWeight: weight, fontStyle: italic ? 'italic' : 'normal',
    textAlign: 'center', lineHeight: 1.15, background: GOLD, WebkitBackgroundClip: 'text', color: 'transparent',
    filter: 'drop-shadow(0 4px 10px rgba(0,0,0,.9)) drop-shadow(0 0 18px rgba(200,140,40,.35))', padding: '0 60px'}}>{children}</div>
);

const Ornamento: React.FC = () => (
  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, margin: '18px 0'}}>
    <div style={{width: 230, height: 3, background: '#d4a037'}} />
    <div style={{width: 20, height: 20, background: '#f0c86e', transform: 'rotate(45deg)'}} />
    <div style={{width: 230, height: 3, background: '#d4a037'}} />
  </div>
);

const EscenaView: React.FC<{e: Escena}> = ({e}) => {
  const f = useCurrentFrame();
  const opac = interpolate(f, [0, FADE, e.dur - FADE, e.dur], [e.inmediato ? 1 : 0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const zoom = interpolate(f, [0, e.dur], [1, 1.12]);
  const tIn = e.inmediato ? 1 : interpolate(f, [10, 35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const sIn = e.inmediato ? 1 : interpolate(f, [30, 55], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: opac}}>
      <div style={{position: 'absolute', left: 80, top: 250, width: 920, height: 1227, padding: 10,
        background: 'linear-gradient(135deg,#f3d28a,#a8741e 50%,#f3d28a)', boxShadow: '0 0 70px rgba(230,180,80,.45)'}}>
        <div style={{width: '100%', height: '100%', overflow: 'hidden', border: '3px solid #5a370a'}}>
          <Img src={staticFile(e.img)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`, transformOrigin: e.origen}} />
        </div>
      </div>
      <div style={{position: 'absolute', top: e.lugar ? 1505 : 1520, width: '100%', opacity: tIn, transform: `translateY(${(1 - tIn) * 30}px)`}}>
        <TextoOro size={e.grande ? 104 : 70}>{e.texto}</TextoOro>
        {e.sub && <div style={{opacity: sIn, marginTop: 18}}><TextoOro size={e.grande ? 64 : 54} italic weight={400}>{e.sub}</TextoOro></div>}
        {e.lugar && <div style={{opacity: sIn, marginTop: 26}}><TextoOro size={42} weight={700}>{e.lugar}</TextoOro></div>}
      </div>
    </AbsoluteFill>
  );
};

export const Adoracion: React.FC = () => {
  const f = useCurrentFrame();
  const fondo = interpolate(f % 240, [0, 120, 240], [0.18, 0.28, 0.18]);
  let inicio = 0;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, rgba(140,95,20,${fondo}) 0%, #000 70%)`}}>
      <div style={{position: 'absolute', top: 70, width: '100%'}}>
        <TextoOro size={50} weight={700}>ADORACIÓN EUCARÍSTICA</TextoOro>
        <Ornamento />
      </div>
      {ESCENAS.map((e, i) => {
        const from = inicio; inicio += e.dur - FADE;
        return <Sequence key={i} from={from} durationInFrames={e.dur}><EscenaView e={e} /></Sequence>;
      })}
    </AbsoluteFill>
  );
};
