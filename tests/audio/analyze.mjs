#!/usr/bin/env node
/**
 * 音频分析：格式、响度、峰值、BPM、拍点、静音段、能量段落。
 *
 * 用法：
 *   node tests/audio/analyze.mjs <file> [--json] [--max-beats 32] [--window 4]
 * 退出码：0 = 分析完成；2 = 参数/文件错误；3 = ffmpeg 不可用。
 *
 * 只用 ffprobe / ffmpeg，不联网、不写库。BPM 用 onset 包络自相关估计，
 * 对稳定的节拍型音乐可靠，对自由速度/无鼓点素材会给出低置信度——低置信度要如实保留。
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";

const SR = 22050;        // 分析采样率
const FRAME = 1024;      // 分析窗
const HOP = 512;         // 帧移

const argv = process.argv.slice(2);
const file = argv.find((a) => !a.startsWith("--"));
const asJson = argv.includes("--json");
const argVal = (name, dflt) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] ? Number(argv[i + 1]) : dflt;
};
const maxBeats = argVal("--max-beats", 32);
const sectionWindow = argVal("--window", 4);

const die = (msg, code = 2) => {
  console.error(msg);
  process.exit(code);
};

if (!file) die("用法：node tests/audio/analyze.mjs <file> [--json]", 2);
if (!existsSync(file)) die(`文件不存在：${file}`, 2);

const run = (cmd, args) => {
  try {
    return execFileSync(cmd, args, { maxBuffer: 512 * 1024 * 1024 });
  } catch (e) {
    if (e.code === "ENOENT") die(`${cmd} 不可用，请先安装 ffmpeg`, 3);
    throw e;
  }
};

/* ---------- 1. 容器与流信息 ---------- */
const probeRaw = run("ffprobe", [
  "-v", "error", "-show_format", "-show_streams", "-print_format", "json", file,
]).toString("utf8");
const probe = JSON.parse(probeRaw);
const audio = (probe.streams || []).find((s) => s.codec_type === "audio");
if (!audio) die("该文件没有音频流", 2);

const fmt = probe.format || {};
const container = (fmt.format_name || "").split(",")[0];
const codec = audio.codec_name;
const durationSec = Number(fmt.duration || audio.duration || 0);
const sampleRate = Number(audio.sample_rate || 0);
const channels = Number(audio.channels || 0);
const bitrateKbps = Math.round(Number(fmt.bit_rate || audio.bit_rate || 0) / 1000);

/* ---------- 2. 响度（EBU R128） ---------- */
const loudRes = spawnSync(
  "ffmpeg",
  ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"],
  { maxBuffer: 64 * 1024 * 1024, encoding: "utf8" },
);
if (loudRes.error && loudRes.error.code === "ENOENT") die("ffmpeg 不可用，请先安装 ffmpeg", 3);
const loudText = `${loudRes.stderr || ""}${loudRes.stdout || ""}`;
// ebur128 每秒钟打印一行瞬时值，末尾才是 Summary；取最后一次匹配。
const allI = [...loudText.matchAll(/I:\s*(-?\d+(?:\.\d+)?)\s*LUFS/g)];
const allPeak = [...loudText.matchAll(/Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS/g)];
const lufsIntegrated = allI.length ? Number(allI[allI.length - 1][1]) : null;
const truePeakDbtp = allPeak.length ? Number(allPeak[allPeak.length - 1][1]) : null;

/* ---------- 3. 解码为单声道 f32 ---------- */
const pcmBuf = run("ffmpeg", [
  "-v", "error", "-i", file, "-f", "f32le", "-ac", "1", "-ar", String(SR), "-",
]);
const samples = new Float32Array(pcmBuf.buffer, pcmBuf.byteOffset, Math.floor(pcmBuf.length / 4));

/* ---------- 4. 峰值 / RMS ---------- */
let peak = 0;
let sumSq = 0;
for (let i = 0; i < samples.length; i++) {
  const v = samples[i];
  const a = v < 0 ? -v : v;
  if (a > peak) peak = a;
  sumSq += v * v;
}
const rms = Math.sqrt(sumSq / Math.max(1, samples.length));
const toDb = (x) => (x > 0 ? 20 * Math.log10(x) : -Infinity);
const peakDbfs = Number(toDb(peak).toFixed(2));
const rmsDbfs = Number(toDb(rms).toFixed(2));

/* ---------- 5. onset 包络（能量差分） ---------- */
const frameCount = Math.max(1, Math.floor((samples.length - FRAME) / HOP) + 1);
const energy = new Float64Array(frameCount);
for (let f = 0; f < frameCount; f++) {
  const off = f * HOP;
  let e = 0;
  for (let i = 0; i < FRAME; i++) {
    const v = samples[off + i];
    e += v * v;
  }
  energy[f] = Math.sqrt(e / FRAME);
}
const flux = new Float64Array(frameCount);
for (let f = 1; f < frameCount; f++) {
  const d = energy[f] - energy[f - 1];
  flux[f] = d > 0 ? d : 0;
}
// 去均值并归一化
let mean = 0;
for (let f = 0; f < frameCount; f++) mean += flux[f];
mean /= Math.max(1, frameCount);
let varSum = 0;
for (let f = 0; f < frameCount; f++) {
  flux[f] -= mean;
  varSum += flux[f] * flux[f];
}
const fluxStd = Math.sqrt(varSum / Math.max(1, frameCount)) || 1;
for (let f = 0; f < frameCount; f++) flux[f] /= fluxStd;

/* ---------- 6. BPM（自相关 60–200 + 速度先验 + 八度纠错） ---------- */
const fps = SR / HOP;
// 节奏存在性：能量包络的相对起伏。持续音/无鼓点素材起伏极低，必须返回 null 而不是编一个数。
let eMean = 0;
for (let f = 0; f < frameCount; f++) eMean += energy[f];
eMean /= Math.max(1, frameCount);
let eVar = 0;
for (let f = 0; f < frameCount; f++) eVar += (energy[f] - eMean) ** 2;
const eStd = Math.sqrt(eVar / Math.max(1, frameCount));
const rhythmProminence = eMean > 0 ? eStd / eMean : 0;

const minLag = Math.floor((60 / 200) * fps);
const maxLag = Math.ceil((60 / 60) * fps);
const acf = new Float64Array(maxLag + 2);
for (let lag = minLag; lag <= maxLag; lag++) {
  let s2 = 0;
  for (let f = 0; f + lag < frameCount; f++) s2 += flux[f] * flux[f + lag];
  acf[lag] = s2 / Math.max(1, frameCount - lag);
}

// 对数正态速度先验（中心 120 BPM），用于抑制半速/倍速八度错误
const tempoPrior = (b) => Math.exp(-0.5 * ((Math.log2(b / 120)) / 0.75) ** 2);

let bestLag = minLag;
let bestScore = -Infinity;
for (let lag = minLag; lag <= maxLag; lag++) {
  const b = (60 * fps) / lag;
  const score = acf[lag] * tempoPrior(b);
  if (score > bestScore) {
    bestScore = score;
    bestLag = lag;
  }
}
let lagF = bestLag;
if (bestLag > minLag && bestLag < maxLag) {
  const y0 = acf[bestLag - 1];
  const y1 = acf[bestLag];
  const y2 = acf[bestLag + 1];
  const denom = y0 - 2 * y1 + y2;
  if (Math.abs(denom) > 1e-12) lagF = bestLag + (0.5 * (y0 - y2)) / denom;
}
const hasRhythm = rhythmProminence >= 0.15 && Number.isFinite(bestScore) && bestScore > 0;
const bpm = hasRhythm ? Math.round(((60 * fps) / lagF) * 10) / 10 : null;

let acfMean = 0;
for (let lag = minLag; lag <= maxLag; lag++) acfMean += acf[lag];
acfMean /= maxLag - minLag + 1;
const bpmConfidence = hasRhythm
  ? Number(Math.max(0, Math.min(1, (acf[bestLag] - acfMean) / (Math.abs(acf[bestLag]) + 1e-9))).toFixed(3))
  : 0;

/* ---------- 7. 拍点（包络局部极大） ---------- */
const beats = [];
const threshold = 0.6;
for (let f = 1; hasRhythm && f < frameCount - 1 && beats.length < maxBeats; f++) {
  if (flux[f] > threshold && flux[f] >= flux[f - 1] && flux[f] > flux[f + 1]) {
    beats.push(Number(((f * HOP) / SR).toFixed(3)));
  }
}

/* ---------- 8. 静音段 ---------- */
const silRes = spawnSync(
  "ffmpeg",
  ["-hide_banner", "-nostats", "-i", file, "-af", "silencedetect=noise=-45dB:d=0.3", "-f", "null", "-"],
  { maxBuffer: 32 * 1024 * 1024, encoding: "utf8" },
);
const silText = `${silRes.stderr || ""}${silRes.stdout || ""}`;
const silences = [];
{
  const re = /silence_start:\s*(-?[\d.]+)[\s\S]*?silence_end:\s*([\d.]+)/g;
  let m;
  while ((m = re.exec(silText)) !== null) silences.push({ startSec: Number(m[1]), endSec: Number(m[2]) });
}

/* ---------- 9. 能量段落 ---------- */
const sections = [];
const winFrames = Math.max(1, Math.round(sectionWindow * fps));
for (let f = 0; f < frameCount; f += winFrames) {
  const end = Math.min(frameCount, f + winFrames);
  let e = 0;
  for (let i = f; i < end; i++) e += energy[i] * energy[i];
  const r = Math.sqrt(e / Math.max(1, end - f));
  sections.push({
    startSec: Number(((f * HOP) / SR).toFixed(2)),
    endSec: Number(((end * HOP) / SR).toFixed(2)),
    rmsDbfs: Number(toDb(r).toFixed(1)),
    label: "",
  });
}
const levels = sections.map((s) => s.rmsDbfs).sort((a, b) => a - b);
const t1 = levels[Math.floor(levels.length / 3)] ?? 0;
const t2 = levels[Math.floor((2 * levels.length) / 3)] ?? 0;
for (const s of sections) {
  s.label = s.rmsDbfs >= t2 ? "能量高" : s.rmsDbfs >= t1 ? "能量中" : "能量低";
}

const result = {
  file,
  sizeBytes: statSync(file).size,
  container,
  codec,
  durationSec: Number(durationSec.toFixed(3)),
  sampleRate,
  channels,
  bitrateKbps,
  peakDbfs,
  rmsDbfs,
  lufsIntegrated,
  truePeakDbtp: truePeakDbtp ?? peakDbfs,
  bpm,
  bpmConfidence,
  rhythmProminence: Number(rhythmProminence.toFixed(3)),
  beats,
  silences,
  sections,
  analyzedAt: new Date().toISOString(),
  tool: "tests/audio/analyze.mjs (ffmpeg 5.x, SR=22050, FRAME=1024, HOP=512)",
  limits: [
    "BPM 由 onset 自相关估计，自由速度或弱鼓点素材置信度低",
    "拍点为包络局部极大，密集鼓点可能合并",
    "LUFS 为 ebur128 综合值，超短音效应以 peakDbfs 为准",
  ],
};

if (asJson) {
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
} else {
  const L = [];
  L.push(`文件：${result.file}（${container}/${codec}，${result.sizeBytes} B）`);
  L.push(`时长 ${result.durationSec}s · ${sampleRate} Hz · ${channels} ch · ${bitrateKbps} kbps`);
  L.push(`峰值 ${peakDbfs} dBFS · RMS ${rmsDbfs} dBFS · 综合响度 ${lufsIntegrated ?? "n/a"} LUFS · 真峰值 ${result.truePeakDbtp} dBTP`);
  L.push(`BPM ${bpm ?? "无节奏"}（置信度 ${bpmConfidence}，起伏 ${result.rhythmProminence}）· 拍点 ${beats.length} 个${beats.length ? "：" + beats.slice(0, 8).join(", ") : ""}`);
  L.push(`静音段 ${silences.length} 段 · 能量段落 ${sections.length} 段（${sections.filter((s) => s.label === "能量高").length} 高）`);
  process.stdout.write(L.join("\n") + "\n");
}
