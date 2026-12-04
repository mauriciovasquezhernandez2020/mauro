// Genera public/noche-de-paz.wav: "Stille Nacht" (F. X. Gruber, 1818, dominio público)
// sintetizada con timbre de campana suave + acordes de fondo. 90 s, 44.1 kHz, estéreo.
import { writeFileSync, mkdirSync } from "node:fs";

const SR = 44100, DUR = 90, N = SR * DUR;
const L = new Float32Array(N), R = new Float32Array(N);
const f = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.26, F5: 698.46, G3: 196.0, F3: 174.61, C3: 130.81, E3: 164.81, B3: 246.94, D3: 146.83, A3: 220.0 };

// melodía en corcheas (6/8): [nota, duración]
const mel = [["G4",3],["A4",1],["G4",2],["E4",6],["G4",3],["A4",1],["G4",2],["E4",6],
  ["D5",4],["D5",2],["B4",6],["C5",4],["C5",2],["G4",6],
  ["A4",4],["A4",2],["C5",3],["B4",1],["A4",2],["G4",3],["A4",1],["G4",2],["E4",6],
  ["A4",4],["A4",2],["C5",3],["B4",1],["A4",2],["G4",3],["A4",1],["G4",2],["E4",6],
  ["D5",4],["D5",2],["F5",3],["D5",1],["B4",2],["C5",6],["E5",6],
  ["C5",3],["G4",1],["E4",2],["G4",3],["F4",1],["D4",2],["C4",12]];
const chords = ["C","C","G","C","F","C","F","C","G","C","CG","C"]; // uno por compás
const CH = { C: ["C3","E3","G3","C4"], G: ["G3","B3","D4","F4"], F: ["F3","A3","C4","F4"] };

const E8 = 0.3, START = 1.5, PASS = 144 * E8; // 43.2 s por vuelta

function bell(t0, freq, dur, amp, pan) {
  const len = Math.min(N, Math.floor((t0 + dur + 2.5) * SR));
  for (let i = Math.floor(t0 * SR); i < len; i++) {
    const t = i / SR - t0;
    const env = Math.min(1, t / 0.01) * Math.exp(-t * 1.6);
    const s = Math.sin(2 * Math.PI * freq * t) + 0.35 * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t * 3)
      + 0.12 * Math.sin(2 * Math.PI * freq * 3.01 * t) * Math.exp(-t * 5);
    L[i] += s * env * amp * (1 - pan); R[i] += s * env * amp * pan;
  }
}
function pad(t0, dur, notes, amp) {
  const a = Math.floor(t0 * SR), b = Math.min(N, Math.floor((t0 + dur) * SR));
  for (let i = a; i < b; i++) {
    const t = (i - a) / SR, rel = (b - i) / SR;
    const env = Math.min(1, t / 0.8) * Math.min(1, rel / 0.8);
    let s = 0;
    for (const n of notes) s += Math.sin(2 * Math.PI * f[n] * t) + 0.5 * Math.sin(2 * Math.PI * f[n] * 1.003 * t);
    L[i] += s * env * amp; R[i] += s * env * amp;
  }
}

for (let pass = 0; pass < 2; pass++) {
  let t = START + pass * (PASS + 1.0);
  for (const [n, d] of mel) { bell(t, f[n], d * E8, 0.22, 0.45 + 0.1 * Math.random()); t += d * E8; }
  const base = START + pass * (PASS + 1.0);
  chords.forEach((c, m) => {
    const t0 = base + m * 12 * E8;
    if (c.length === 1) pad(t0, 12 * E8, CH[c], 0.025);
    else { pad(t0, 6 * E8, CH[c[0]], 0.025); pad(t0 + 6 * E8, 6 * E8, CH[c[1]], 0.025); }
  });
}
// reverb simple (ecos) + fade final
const taps = [[0.13, 0.35], [0.29, 0.25], [0.47, 0.17], [0.71, 0.1]];
const outL = Float32Array.from(L), outR = Float32Array.from(R);
for (const [d, g] of taps) { const k = Math.floor(d * SR);
  for (let i = k; i < N; i++) { outL[i] += R[i - k] * g; outR[i] += L[i - k] * g; } }
let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(outL[i]), Math.abs(outR[i]));
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  const fade = Math.min(1, (N - i) / (SR * 3));
  buf.writeInt16LE(Math.round((outL[i] / peak) * 0.8 * fade * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round((outR[i] / peak) * 0.8 * fade * 32767), 46 + i * 4);
}
mkdirSync(new URL("../public/", import.meta.url), { recursive: true });
writeFileSync(new URL("../public/noche-de-paz.wav", import.meta.url), buf);
console.log("OK public/noche-de-paz.wav");
