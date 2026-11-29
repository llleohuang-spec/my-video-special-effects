#!/usr/bin/env node
// sound.mjs — deterministic foley + music-box score for the pop-up book, synthesised from the same
// constants the picture uses (src/timeline.js). Pure Node, no dependencies, seeded noise.
//
//   node scripts/sound.mjs            → assets/audio/{foley,musicbox,mix}.wav
//
// Foley: paper slides, folds, pops, pull-tab zips, the stamp, OMNI's cardboard ratchet, the flood.
// Music box: silent on the flat one-line route (B1); starts with the dialogue; gains a voice per
// constraint; winds down in the flood; resolves when the book stands up.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { T, DURATION } from "../src/timeline.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SR = 48000, N = Math.ceil(DURATION * SR), TAU = Math.PI * 2;

// ---------------------------------------------------------------- deterministic noise
let seed = 0x2f6b9d1;
const rand = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; };
const nz = () => rand() * 2 - 1;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, u) => a + (b - a) * u;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

class BQ {
  constructor(type = "bp", f = 1000, q = 1) { this.z1 = this.z2 = 0; this.set(type, f, q); }
  set(type, f, q) {
    f = clamp(f, 20, SR * 0.45); q = Math.max(0.1, q);
    const w = (TAU * f) / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q);
    let b0, b1, b2;
    if (type === "lp") { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
    else if (type === "hp") { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
    else { b0 = al; b1 = 0; b2 = -al; }
    const a0 = 1 + al;
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = (-2 * c) / a0; this.a2 = (1 - al) / a0;
    this.type = type;
  }
  p(x) { const y = this.b0 * x + this.z1; this.z1 = this.b1 * x - this.a1 * y + this.z2; this.z2 = this.b2 * x - this.a2 * y; return y; }
}

// ---------------------------------------------------------------- stems
const stem = () => ({ L: new Float32Array(N), R: new Float32Array(N) });
const foley = stem(), music = stem();
const panLR = (p) => { const a = ((clamp(p, -1, 1) + 1) * Math.PI) / 4; return [Math.cos(a), Math.sin(a)]; };
function place(st, t0, buf, pan = 0, gain = 1) {
  const [gl, gr] = panLR(pan), s0 = Math.round(t0 * SR);
  for (let i = 0; i < buf.length; i++) { const k = s0 + i; if (k < 0 || k >= N) continue; st.L[k] += buf[i] * gl * gain; st.R[k] += buf[i] * gr * gain; }
}

// ---------------------------------------------------------------- foley generators (mono buffers)
// band-passed noise with a log sweep, paper "grit" flutter, attack/decay envelope
function paper({ dur = 0.3, f0 = 1800, f1 = 3200, q = 1.2, attack = 0.02, decay = 0.6, grit = 0.5, amp = 0.5 }) {
  const n = Math.max(1, Math.floor(dur * SR)), out = new Float32Array(n), bq = new BQ("bp", f0, q);
  let g = 1;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    if ((i & 31) === 0) { bq.set("bp", f0 * Math.pow(f1 / f0, u), q); g = 1 - grit + grit * rand() * 1.6; }
    const env = Math.min(1, i / (attack * SR + 1)) * Math.pow(1 - u, decay * 3);
    out[i] = bq.p(nz()) * env * g * amp * 3.2;
  }
  return out;
}
function thump({ dur = 0.3, f0 = 110, f1 = 50, amp = 0.5, drive = 1.8, noise = 0.25 }) {
  const n = Math.floor(dur * SR), out = new Float32Array(n), lp = new BQ("lp", 900, 0.7);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    ph += (TAU * f0 * Math.pow(f1 / f0, Math.min(1, u * 2.5))) / SR;
    const body = Math.tanh(Math.sin(ph) * drive) * Math.exp(-u * 6) * (1 - Math.exp(-i / 50));
    out[i] = (body + lp.p(nz()) * noise * Math.exp(-i / (0.012 * SR))) * amp;
  }
  return out;
}
function knock({ f = 220, amp = 0.5, decay = 0.07 }) { // wood
  const n = Math.floor(0.25 * SR), out = new Float32Array(n);
  const modes = [[1, 1], [2.3, 0.5], [3.9, 0.25]];
  for (const [r, a] of modes) { let ph = rand() * TAU; const w = (TAU * f * r) / SR; for (let i = 0; i < n; i++) { ph += w; out[i] += Math.sin(ph) * a * Math.exp(-i / (decay * SR / r)); } }
  for (let i = 0; i < 200; i++) out[i] += nz() * 0.6 * Math.exp(-i / 40);
  for (let i = 0; i < n; i++) out[i] *= amp;
  return out;
}
function click({ f = 2600, amp = 0.3, decay = 0.012 }) {
  const n = Math.floor(0.06 * SR), out = new Float32Array(n), bq = new BQ("bp", f, 4);
  for (let i = 0; i < n; i++) out[i] = (bq.p(nz()) * 3 + Math.sin((TAU * f * 0.5 * i) / SR) * 0.3) * Math.exp(-i / (decay * SR)) * amp;
  return out;
}
function pop({ amp = 0.5, pitch = 1 }) { // pop-up piece springing up: rising "fwip" + soft tock
  const a = paper({ dur: 0.09, f0: 900 * pitch, f1: 4200 * pitch, q: 1.4, attack: 0.004, decay: 0.3, grit: 0.3, amp: amp * 0.8 });
  const b = knock({ f: 330 * pitch, amp: amp * 0.55, decay: 0.03 });
  const out = new Float32Array(Math.max(a.length, b.length + 2400));
  a.forEach((v, i) => (out[i] += v)); b.forEach((v, i) => (out[i + 2400] += v));
  return out;
}
function ratchet({ dur = 0.6, rate = 18, amp = 0.4, f = 1500 }) { // cardboard gears + crank
  const n = Math.floor(dur * SR), out = new Float32Array(n);
  const bq1 = new BQ("bp", f, 6), bq2 = new BQ("bp", f * 1.62, 7), hum = new BQ("lp", 180, 0.8);
  let next = 0, ph = 0;
  for (let i = 0; i < n; i++) {
    let x = 0;
    if (i >= next) { x = 1; next = i + Math.floor((SR / rate) * (0.85 + rand() * 0.3)); }
    const imp = x * (0.6 + rand() * 0.8);
    ph += (TAU * 58) / SR;
    const motor = hum.p(((ph / TAU) % 1) * 2 - 1) * 0.5;
    const env = Math.min(1, i / (0.03 * SR)) * Math.min(1, (n - i) / (0.06 * SR));
    out[i] = (bq1.p(imp + nz() * 0.02) * 2.2 + bq2.p(imp) * 1.6 + motor) * env * amp;
  }
  return out;
}
function crackle({ dur = 1, density = 30, amp = 0.2 }) { // vinyl / rustle specks
  const n = Math.floor(dur * SR), out = new Float32Array(n), hp = new BQ("hp", 1800, 0.7);
  for (let i = 0; i < n; i++) { const hit = rand() < density / SR ? (0.3 + rand()) : 0; out[i] = hp.p(hit * (rand() < 0.5 ? -1 : 1)) * amp; }
  return out;
}
function whistle({ amp = 0.12 }) { // tiny toy steam whistle
  const n = Math.floor(0.34 * SR), out = new Float32Array(n);
  let p1 = 0, p2 = 0;
  for (let i = 0; i < n; i++) { const u = i / n, v = 1 + 0.012 * Math.sin(TAU * 7 * (i / SR)); p1 += (TAU * 880 * v) / SR; p2 += (TAU * 1108 * v) / SR; out[i] = (Math.sin(p1) + Math.sin(p2) * 0.8 + nz() * 0.15) * Math.sin(Math.PI * u) * amp; }
  return out;
}
function beep({ f = 1046, dur = 0.09, amp = 0.1 }) {
  const n = Math.floor(dur * SR), out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const sq = Math.sign(Math.sin((TAU * f * i) / SR)); out[i] = sq * amp * Math.min(1, i / 60) * Math.min(1, (n - i) / 60); }
  return out;
}
function buzz({ dur = 0.36, amp = 0.1 }) { // toy drone rotors
  const n = Math.floor(dur * SR), out = new Float32Array(n), lp = new BQ("lp", 1400, 1);
  let ph = 0;
  for (let i = 0; i < n; i++) { const u = i / n; ph += (TAU * lerp(170, 210, u)) / SR; const saw = ((ph / TAU) % 1) * 2 - 1; out[i] = lp.p(saw) * (0.6 + 0.4 * Math.sin(TAU * 31 * (i / SR))) * Math.sin(Math.PI * u) * amp; }
  return out;
}
function riser({ dur = 0.9, amp = 0.3 }) {
  const n = Math.floor(dur * SR), out = new Float32Array(n), bq = new BQ("bp", 300, 1.2);
  for (let i = 0; i < n; i++) { const u = i / n; if ((i & 31) === 0) bq.set("bp", lerp(300, 3800, u * u), 1.3); out[i] = bq.p(nz()) * Math.pow(u, 1.7) * amp * 3; }
  return out;
}

// ---------------------------------------------------------------- music box
function tine(midi, { amp = 0.2, decay = 1.5, bright = 1, detune = 0 }) {
  const f = hz(midi) * Math.pow(2, detune / 1200), dur = Math.min(4.2, decay * 2.6), n = Math.floor(dur * SR), out = new Float32Array(n);
  const parts = [[1, 1, decay], [2.0, 0.22 * bright, decay * 0.45], [3.0, 0.06 * bright, decay * 0.28], [5.9, 0.08 * bright, decay * 0.1], [9.2, 0.03 * bright, decay * 0.05]];
  for (const [r, a, d] of parts) {
    const fr = f * r; if (fr > 16000) continue;
    const w = (TAU * fr) / SR; let ph = rand() * TAU;
    for (let i = 0; i < n; i++) { ph += w; out[i] += Math.sin(ph) * a * Math.exp(-i / (d * SR)); }
  }
  for (let i = 0; i < 90; i++) out[i] += nz() * 0.18 * Math.exp(-i / 16);
  for (let i = 0; i < n; i++) out[i] *= amp * Math.min(1, i / 40);
  return out;
}
const note = (t, midi, o = {}) => place(music, t, tine(midi, o), clamp((midi - 72) / 30, -0.5, 0.5), 1);

// ================================================================= the foley score
const F = (t, buf, pan = 0, gain = 1) => place(foley, t, buf, pan, gain);

// B1 · one line into OMNI → one grey page → ✗
F(T.sheetMove - 0.02, paper({ dur: 0.34, f0: 1400, f1: 2600, amp: 0.25, decay: 0.8 }), 0.35);
F(T.sheetOver, paper({ dur: 0.36, f0: 2200, f1: 1400, amp: 0.18, grit: 0.7 }), 0.1);
F(T.sheetAbove + 0.12, paper({ dur: 0.34, f0: 2600, f1: 900, q: 1.6, amp: 0.4, decay: 0.4 }), -0.1);
F(T.sheetIn - 0.02, click({ f: 1700, amp: 0.3 }), -0.1);
F(T.omniRumble[0], ratchet({ dur: T.omniRumble[1] - T.omniRumble[0], rate: 17, amp: 0.34 }), -0.15);
F(T.pageOut + 0.02, paper({ dur: 0.3, f0: 1200, f1: 2400, amp: 0.3, grit: 0.8 }), -0.1);
F(T.pageLand - 0.03, paper({ dur: 0.1, f0: 900, f1: 600, amp: 0.4, decay: 0.2 }), 0);
F(T.pageLand - 0.02, thump({ dur: 0.12, f0: 160, f1: 90, amp: 0.12 }), 0);
F(T.stampIn + 0.05, paper({ dur: 0.2, f0: 500, f1: 1500, q: 0.8, amp: 0.12 }), 0.1);
F(T.stampHit, knock({ f: 150, amp: 0.55, decay: 0.09 }), 0);
F(T.stampHit, thump({ dur: 0.28, f0: 95, f1: 48, amp: 0.55 }), 0);
F(T.stampOut + 0.02, click({ f: 900, amp: 0.2, decay: 0.02 }), 0);

// B2 · dialogue → a set of prompts
T.cardUp.forEach((t, k) => F(t + 0.1, pop({ amp: 0.3, pitch: 0.9 + k * 0.1 }), k ? 0.55 : -0.55));
T.bubble.forEach((t, k) => {
  F(t + 0.04, pop({ amp: 0.3, pitch: k % 2 ? 1.25 : 1.0 }), k % 2 ? 0.55 : -0.55);
  F(t + 0.12, paper({ dur: 0.1, f0: 3200, f1: 4200, q: 2.4, amp: 0.2, grit: 0.9 }), 0); // pencil tally stroke
});
for (let i = 0; i < 5; i++) {
  const fly = T.bubbleFly + i * T.flyStep, land = fly + T.flyDur + 0.14;
  F(fly, paper({ dur: 0.26, f0: 700, f1: 2400, q: 0.9, amp: 0.1 }), i % 2 ? 0.3 : -0.3);
  F(land - 0.02, paper({ dur: 0.08, f0: 1100, f1: 700, amp: 0.34, decay: 0.2 }), 0);
}
F(T.coverClose, paper({ dur: 0.36, f0: 400, f1: 1200, q: 0.7, amp: 0.3, grit: 0.2 }), 0);
F(T.coverClose + 0.36, thump({ dur: 0.36, f0: 120, f1: 45, amp: 0.6 }), 0);
F(T.coverClose + 0.36, paper({ dur: 0.12, f0: 800, f1: 500, amp: 0.3 }), 0);
F(T.coverClose + 0.52, knock({ f: 180, amp: 0.12 }), 0);
for (let i = 0; i < 5; i++) F(T.tabsOut + i * T.tabStep, paper({ dur: 0.2, f0: 1600, f1: 2800, q: 2, amp: 0.13, grit: 0.9 }), (i - 2) * 0.2);
F(T.cardsDown, paper({ dur: 0.14, f0: 1200, f1: 800, amp: 0.15 }), -0.5);
F(T.cardsDown + 0.03, paper({ dur: 0.14, f0: 1300, f1: 800, amp: 0.15 }), 0.5);

// B3 · the book opens; five tags from five angles
F(T.bookOpen, paper({ dur: 0.55, f0: 300, f1: 900, q: 0.8, amp: 0.3, grit: 0.4 }), 0);
F(T.bookOpen + 0.05, ratchet({ dur: 0.4, rate: 30, amp: 0.05, f: 700 }), 0);
F(T.bookOpen + 0.6, thump({ dur: 0.25, f0: 100, f1: 60, amp: 0.3 }), 0);
F(T.fan, paper({ dur: 0.36, f0: 1400, f1: 3600, q: 1.6, amp: 0.2, grit: 1 }), 0);
for (let i = 0; i < 5; i++) F(T.tagsUp + i * T.tagStep + 0.1, pop({ amp: 0.26, pitch: 0.9 + i * 0.09 }), (i - 2) * 0.28);

// B4–B8 · one pull-tab per constraint
T.pull.forEach((t, i) => {
  F(t, paper({ dur: 0.22, f0: 1500, f1: 2600, q: 2.2, amp: 0.34, grit: 1 }), (i - 2) * 0.28);
  F(t + 0.21, click({ f: 2200, amp: 0.22 }), (i - 2) * 0.28);
});
F(T.scroll[0], paper({ dur: T.scroll[1] - T.scroll[0], f0: 900, f1: 1600, q: 0.9, amp: 0.2, grit: 0.6, decay: 0.2 }), 0);
F(T.scroll[0], crackle({ dur: T.scroll[1] - T.scroll[0], density: 60, amp: 0.1 }), 0);
F(T.waves + 0.1, pop({ amp: 0.3, pitch: 0.8 }), -0.1);
F(T.dunes + 0.1, pop({ amp: 0.26, pitch: 0.9 }), 0.1);
F(T.girl + 0.1, pop({ amp: 0.3, pitch: 1.15 }), 0.1);
F(T.accRise + 0.08, pop({ amp: 0.3, pitch: 0.85 }), -0.4);
[0, 1, 2].forEach((k) => F(T.accOpen[0] + 0.1 + k * 0.25, paper({ dur: 0.12, f0: 1000 + k * 300, f1: 2000 + k * 400, q: 1.4, amp: 0.3, decay: 0.35 }), -0.3 + k * 0.3));
[0.33, 0.67, 1.0].forEach((u) => F(lerp(T.girlHop[0], T.girlHop[1], u), knock({ f: 520, amp: 0.1, decay: 0.02 }), 0.45));
for (let i = 0; i < 4; i++) {
  const t0 = T.eraIn + i * T.eraStep, pan = -0.45 + i * 0.3;
  F(t0, paper({ dur: 0.2, f0: 2400, f1: 1400, amp: 0.24 }), pan);
  F(t0 + 0.2, click({ f: 1500, amp: 0.16 }), pan);
  F(t0 + 0.2, pop({ amp: 0.28, pitch: 1 + i * 0.05 }), pan);
}
F(T.eraIn + 0.3, whistle({ amp: 0.09 }), -0.45);
F(T.eraIn + T.eraStep + 0.25, paper({ dur: 0.4, f0: 600, f1: 5200, q: 0.9, amp: 0.12 }), -0.15);
F(T.eraIn + 2 * T.eraStep + 0.3, beep({ f: 1046, amp: 0.06 }), 0.15);
F(T.eraIn + 2 * T.eraStep + 0.42, beep({ f: 1568, amp: 0.05 }), 0.15);
F(T.eraIn + 3 * T.eraStep + 0.28, buzz({ amp: 0.07 }), 0.45);
for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) F(T.slats + i * T.slatStep + k * T.slatLag + 0.1, click({ f: 2600 + k * 120, amp: 0.12, decay: 0.008 }), -0.45 + i * 0.3);
for (let i = 0; i < 4; i++) F(T.slats + i * T.slatStep + 0.36, pop({ amp: 0.16, pitch: 1.3 }), -0.45 + i * 0.3);
F(T.horn + 0.1, pop({ amp: 0.3, pitch: 0.75 }), -0.6);
F(T.horn + 0.15, crackle({ dur: 7.4, density: 9, amp: 0.05 }), -0.6);
F(T.wave + 0.1, pop({ amp: 0.2, pitch: 1.2 }), -0.55);
for (let i = 0; i < 5; i++) F(T.checks + i * T.checkStep, knock({ f: 700 + i * 90, amp: 0.1, decay: 0.02 }), (i - 2) * 0.28);

// edit-rhythm hits (two passes): a woodblock on every cut
const hitsFrom = (t0) => { const o = []; let t = t0; for (const d of T.dwell) { o.push(t); t += d; } return o; };
const HITS = [...hitsFrom(T.play), ...hitsFrom(T.play2)];
HITS.forEach((t, k) => F(t, knock({ f: 620 + (k % 4) * 40, amp: 0.22, decay: 0.035 }), -0.45 + (k % 4) * 0.3));

// B9 · the average vs the constrained
F(T.avgCard + 0.08, thump({ dur: 0.18, f0: 140, f1: 90, amp: 0.2, noise: 0.5 }), -0.5);
F(T.avgCard + 0.06, paper({ dur: 0.1, f0: 700, f1: 500, amp: 0.2 }), -0.5);
F(T.neq + 0.1, pop({ amp: 0.34, pitch: 1.1 }), -0.2);

// B10 · the flood of identical pages
F(T.labelsDown, paper({ dur: 0.14, f0: 1100, f1: 700, amp: 0.2 }), -0.4);
F(T.spit - 0.05, ratchet({ dur: T.spitCount * T.spitStep + 0.2, rate: 22, amp: 0.3 }), -0.5);
for (let i = 0; i < T.spitCount; i++) {
  const t0 = T.spit + i * T.spitStep, pan = clamp(-0.6 + (i % 7) * 0.2 - 0.1, -0.7, 0.7);
  F(t0 + 0.02, paper({ dur: 0.32, f0: 800 + (i % 5) * 300, f1: 2400, q: 0.9, amp: 0.09, grit: 0.8 }), pan);
  F(t0 + 0.44 + (i % 3) * 0.04, paper({ dur: 0.07, f0: 1200, f1: 800, amp: 0.2, decay: 0.2 }), pan * 0.6);
}
F(T.layersDown, paper({ dur: 0.3, f0: 2600, f1: 900, q: 1.2, amp: 0.18, grit: 0.9 }), 0.2);
F(T.tabsIn, paper({ dur: 0.26, f0: 2600, f1: 1500, q: 2, amp: 0.2, grit: 1 }), 0.2);
F(T.coverDown, paper({ dur: 0.3, f0: 400, f1: 1200, q: 0.7, amp: 0.26 }), 0.2);
F(T.coverDown + 0.3, thump({ dur: 0.34, f0: 115, f1: 45, amp: 0.55 }), 0.2);

// B11 · five tabs poke through; the pile trembles
for (let i = 0; i < 5; i++) {
  const t = T.poke + i * T.pokeStep, pan = (i - 2) * 0.28;
  F(t, paper({ dur: 0.24, f0: 1500, f1: 2800, q: 2.2, amp: 0.28, grit: 1 }), pan);
  F(t + 0.3, pop({ amp: 0.2, pitch: 1 + i * 0.08 }), pan);
}
F(T.tremble[0], crackle({ dur: T.tremble[1] - T.tremble[0] + 0.1, density: 160, amp: 0.14 }), 0);
F(T.tremble[0], paper({ dur: T.tremble[1] - T.tremble[0], f0: 600, f1: 2200, q: 0.8, amp: 0.16, grit: 1, attack: 0.6, decay: 0.05 }), 0);
F(T.tremble[1] - 0.86, riser({ dur: 0.9, amp: 0.2 }), 0);

// B12 · the book bursts open and stands up out of the flood
F(T.burst, thump({ dur: 0.5, f0: 85, f1: 40, amp: 0.6 }), 0);
F(T.burst, paper({ dur: 0.7, f0: 400, f1: 2400, q: 0.6, amp: 0.4, grit: 0.4, decay: 0.3 }), 0);
for (let i = 0; i < 14; i++) F(T.burst + 0.03 + i * 0.035, paper({ dur: 0.3, f0: 900 + (i % 4) * 400, f1: 2600, q: 0.9, amp: 0.1, grit: 0.9 }), ((i % 7) - 3) * 0.2);
[0.22, 0.26, 0.3, 0.4, 0.5, 0.56, 0.62, 0.68, 0.72].forEach((d, k) => F(T.burst + d + 0.08, pop({ amp: 0.22, pitch: 0.85 + k * 0.05 }), ((k % 5) - 2) * 0.25));

// ================================================================= the music-box score
// B2 · call and response (me low, Gemini high), then the five pages chime into a chord
const CALL = [69, 76, 72, 79, 77];
T.bubble.forEach((t, k) => note(t + 0.02, CALL[k], { amp: 0.16, decay: 1.4 }));
[65, 69, 72, 77, 81].forEach((m, i) => note(T.bubbleFly + i * T.flyStep + T.flyDur + 0.13, m, { amp: 0.12, decay: 1.1 }));
note(T.coverClose + 0.36, 41, { amp: 0.14, decay: 2.2, bright: 0.4 });
note(T.coverClose + 0.36, 53, { amp: 0.1, decay: 2.2, bright: 0.5 });
note(T.coverClose + 0.56, 72, { amp: 0.1, decay: 1.6 });
note(T.coverClose + 0.8, 77, { amp: 0.12, decay: 2.0 });
// B3 · the book opens (a run), five tags = the constraint motif
[65, 67, 69, 72, 74, 77].forEach((m, i) => note(T.bookOpen + 0.05 + i * 0.07, m, { amp: 0.07, decay: 0.9 }));
[65, 67, 69, 72, 74].forEach((m, i) => note(T.tagsUp + i * T.tagStep + 0.1, m, { amp: 0.14, decay: 1.5 }));

// B4–B9 · an ostinato that gains one voice per pulled constraint (world, time, era, style, rhythm/sound)
const STEP = 0.3, START = T.pull[0] + 0.05, STOP = 30.75;
const CHORDS = [ // from the style pull, the harmony starts to move
  { from: 0, arp: [65, 69, 72, 69], bass: 41, top: [77, 81] },
  { from: T.pull[3] + 0.05, arp: [65, 69, 72, 69], bass: 41, top: [77, 81] },
  { from: T.pull[3] + 2.45, arp: [62, 65, 69, 65], bass: 38, top: [74, 77] },
  { from: T.pull[3] + 4.85, arp: [58, 62, 65, 62], bass: 34, top: [74, 77] },
  { from: T.pull[3] + 7.25, arp: [60, 64, 67, 64], bass: 36, top: [72, 76] },
  { from: T.pull[3] + 9.65, arp: [65, 69, 72, 69], bass: 41, top: [77, 81] },
];
const chordAt = (t) => { let c = CHORDS[0]; for (const k of CHORDS) if (t >= k.from) c = k; return c; };
let windT = STOP, windStep = STEP, idx = 0;
for (let t = START; t < STOP + 1.2; idx++) {
  const c = chordAt(t);
  let amp = 0.085, det = 0;
  if (t >= STOP) { // B10 · the music box winds down under the flood
    const u = (t - STOP) / 1.2; amp *= 1 - u; det = -140 * u * u;
  }
  if (amp > 0.004) {
    note(t, c.arp[idx % 4], { amp, decay: 1.1, detune: det });
    if (t >= T.pull[1] && idx % 4 === 0) note(t, c.bass + (idx % 8 === 0 ? 12 : 0), { amp: amp * 1.1, decay: 1.8, bright: 0.4, detune: det });
    if (t >= T.pull[2] && idx % 2 === 1) note(t, c.top[(idx >> 1) % 2], { amp: amp * 0.55, decay: 0.9, detune: det });
  }
  t += t >= STOP ? (windStep *= 1.12) : STEP;
}
HITS.forEach((t, k) => note(t, [84, 81, 79, 77][k % 4], { amp: 0.07, decay: 0.8, bright: 1.4 }));
note(T.avgCard + 0.08, 52, { amp: 0.09, decay: 0.5, bright: 0.2, detune: -38 }); // a flat, dull note
[84, 88].forEach((m, i) => note(T.neq + 0.1 + i * 0.05, m, { amp: 0.06, decay: 0.9 }));
// B11 · five rising notes as the tabs poke through
[65, 69, 72, 76, 79].forEach((m, i) => note(T.poke + i * T.pokeStep + 0.3, m, { amp: 0.11 + i * 0.012, decay: 1.2 }));
// B12 · it stands out: a full chord, a sparkle run, a last phrase
[41, 53, 60, 65, 69, 72, 77].forEach((m, i) => note(T.burst + 0.02 + i * 0.022, m, { amp: m < 55 ? 0.14 : 0.12, decay: 2.8, bright: m < 55 ? 0.5 : 1 }));
[77, 79, 81, 84, 86, 89, 91, 93, 96].forEach((m, i) => note(T.burst + 0.12 + i * 0.05, m, { amp: 0.05, decay: 0.9, bright: 1.2 }));
note(36.95, 81, { amp: 0.11, decay: 1.4 });
note(37.25, 79, { amp: 0.1, decay: 1.4 });
note(37.55, 77, { amp: 0.12, decay: 2.6 });
note(37.55, 65, { amp: 0.08, decay: 2.6 });

// ================================================================= room + mastering
function reverb(st, { wet = 0.25, size = 1, damp = 0.35, fb = 0.83 }) {
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map((l) => Math.round(l * size));
  const aps = [556, 441, 341, 225].map((l) => Math.round(l * size));
  for (const [ch, off] of [["L", 0], ["R", 23]]) {
    const x = st[ch], y = new Float32Array(N);
    const cb = combs.map((l) => ({ b: new Float32Array(l + off), i: 0, f: 0 }));
    const ap = aps.map((l) => ({ b: new Float32Array(l + off), i: 0 }));
    for (let n = 0; n < N; n++) {
      let acc = 0;
      for (const c of cb) { const o = c.b[c.i]; c.f = o * (1 - damp) + c.f * damp; c.b[c.i] = x[n] * 0.015 + c.f * fb; c.i = (c.i + 1) % c.b.length; acc += o; }
      for (const a of ap) { const bo = a.b[a.i]; const o = -acc + bo; a.b[a.i] = acc + bo * 0.5; a.i = (a.i + 1) % a.b.length; acc = o; }
      y[n] = acc;
    }
    for (let n = 0; n < N; n++) x[n] += y[n] * wet * 8;
  }
}
reverb(music, { wet: 0.32, size: 1.15, damp: 0.3, fb: 0.84 });
reverb(foley, { wet: 0.08, size: 0.55, damp: 0.45, fb: 0.7 });

const peakOf = (st) => { let m = 0; for (let i = 0; i < N; i++) m = Math.max(m, Math.abs(st.L[i]), Math.abs(st.R[i])); return m; };
const rmsOf = (st) => { let s = 0; for (let i = 0; i < N; i++) s += st.L[i] * st.L[i] + st.R[i] * st.R[i]; return Math.sqrt(s / (2 * N)); };
const scale = (st, g) => { for (let i = 0; i < N; i++) { st.L[i] *= g; st.R[i] *= g; } };
const db = (d) => Math.pow(10, d / 20), todb = (v) => (20 * Math.log10(Math.max(1e-9, v))).toFixed(1);
scale(foley, db(-5.5) / peakOf(foley));    // foley peaks at −5.5 dBFS
scale(music, db(-33.5) / rmsOf(music));    // the bed sits well under a voice-over
// fade the last 0.6 s so the insert can butt against the source edit
for (const st of [foley, music]) for (let i = Math.round((DURATION - 0.6) * SR); i < N; i++) { const g = 0.5 + 0.5 * Math.cos((Math.PI * (i / SR - (DURATION - 0.6))) / 0.6); st.L[i] *= g; st.R[i] *= g; }
const mix = stem();
for (let i = 0; i < N; i++) { mix.L[i] = foley.L[i] + music.L[i]; mix.R[i] = foley.R[i] + music.R[i]; }
const mp = peakOf(mix);
if (mp > db(-1)) scale(mix, db(-1) / mp);

function writeWav(file, st) {
  const bytes = 44 + N * 4, b = Buffer.alloc(bytes);
  b.write("RIFF", 0); b.writeUInt32LE(bytes - 8, 4); b.write("WAVE", 8); b.write("fmt ", 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34);
  b.write("data", 36); b.writeUInt32LE(N * 4, 40);
  let o = 44;
  for (let i = 0; i < N; i++) {
    const d1 = (rand() - rand()) / 32768, d2 = (rand() - rand()) / 32768;
    b.writeInt16LE(Math.round(clamp(st.L[i] + d1, -1, 1) * 32767), o); b.writeInt16LE(Math.round(clamp(st.R[i] + d2, -1, 1) * 32767), o + 2); o += 4;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, b);
}
const out = path.join(ROOT, "assets", "audio");
writeWav(path.join(out, "foley.wav"), foley);
writeWav(path.join(out, "musicbox.wav"), music);
writeWav(path.join(out, "mix.wav"), mix);
console.log(`foley peak ${todb(peakOf(foley))} dBFS · music rms ${todb(rmsOf(music))} dBFS · mix peak ${todb(peakOf(mix))} dBFS`);
console.log(`wrote ${path.relative(ROOT, out)}/{foley,musicbox,mix}.wav  (${DURATION}s, ${SR} Hz)`);
