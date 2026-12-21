// Música original contemplativa (composición propia, sin derechos de terceros): arpegios de campana
// sobre I–vi–IV–V en Re mayor, 90 s. Salida: public/velitas.wav
import { writeFileSync } from "node:fs";
const SR = 44100, DUR = 90, N = SR * DUR, L = new Float32Array(N), R = new Float32Array(N);
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const chords = [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]]; // D, Bm, G, A
function bell(t0, f, amp, pan, dec = 1.3) {
  const a = Math.floor(t0 * SR), b = Math.min(N, a + SR * 4);
  for (let i = a; i < b; i++) { const t = (i - a) / SR, e = Math.min(1, t / 0.01) * Math.exp(-t * dec);
    const s = Math.sin(6.2832 * f * t) + 0.3 * Math.sin(6.2832 * f * 2 * t) * Math.exp(-t * 3);
    L[i] += s * e * amp * (1 - pan); R[i] += s * e * amp * pan; }
}
function pad(t0, d, notes, amp) {
  const a = Math.floor(t0 * SR), b = Math.min(N, Math.floor((t0 + d) * SR));
  for (let i = a; i < b; i++) { const t = (i - a) / SR, e = Math.min(1, t / 1.2) * Math.min(1, (b - i) / SR / 1.2);
    let s = 0; for (const n of notes) s += Math.sin(6.2832 * hz(n - 12) * t) + 0.4 * Math.sin(6.2832 * hz(n - 12) * 1.004 * t);
    L[i] += s * e * amp; R[i] += s * e * amp; }
}
const BAR = 4.0; // segundos por acorde
for (let k = 0, t = 0.5; t < DUR - 3; k++, t += BAR) {
  const c = chords[k % 4]; pad(t, BAR + 0.4, c, 0.03);
  const arp = [c[0], c[1], c[2], c[0] + 12, c[2], c[1], c[0] + 12, c[1] + 12];
  arp.forEach((n, j) => bell(t + j * (BAR / 8), hz(n + 12), 0.1 + (j === 0 ? 0.05 : 0), 0.3 + 0.4 * ((j % 2))));
  if (k >= 4 && k % 2 === 0) bell(t + BAR * 0.5, hz(c[2] + 24), 0.06, 0.5, 0.8); // destello agudo
}
const oL = Float32Array.from(L), oR = Float32Array.from(R);
for (const [d, g] of [[0.17, 0.35], [0.37, 0.25], [0.61, 0.15], [0.9, 0.08]]) { const k = Math.floor(d * SR);
  for (let i = k; i < N; i++) { oL[i] += R[i - k] * g; oR[i] += L[i - k] * g; } }
let p = 0; for (let i = 0; i < N; i++) p = Math.max(p, Math.abs(oL[i]), Math.abs(oR[i]));
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { const fd = Math.min(1, (N - i) / (SR * 3), i / (SR * 0.5));
  buf.writeInt16LE(Math.round(oL[i] / p * 0.8 * fd * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(oR[i] / p * 0.8 * fd * 32767), 46 + i * 4); }
writeFileSync(new URL("../public/velitas.wav", import.meta.url), buf); console.log("OK public/velitas.wav");
