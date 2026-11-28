#!/usr/bin/env node
/**
 * 生成测试用音频（不进入资源库，只用于验证分析工具）。
 * 用法：node tests/audio/make-fixture.mjs <outDir>
 * 产物：
 *   click-120bpm.wav  120 BPM 节拍点击（验证 BPM/拍点检测）
 *   tone-440.wav      1 秒 440 Hz 正弦（验证峰值/响度）
 */
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const outDir = process.argv[2] || ".";
mkdirSync(outDir, { recursive: true });

const click = join(outDir, "click-120bpm.wav");
const tone = join(outDir, "tone-440.wav");

// 120 BPM = 每 0.5 s 一次；用 40 ms 指数衰减脉冲
execFileSync("ffmpeg", [
  "-y", "-v", "error",
  "-f", "lavfi", "-i",
  "aevalsrc=if(lt(mod(t\\,0.5)\\,0.04)\\,0.9*exp(-mod(t\\,0.5)*80)*sin(2*PI*1000*t)\\,0):s=22050:d=8",
  "-ac", "1", "-ar", "22050", "-c:a", "pcm_s16le", click,
]);

execFileSync("ffmpeg", [
  "-y", "-v", "error",
  "-f", "lavfi", "-i", "sine=frequency=440:duration=1:sample_rate=48000",
  "-ac", "2", "-c:a", "pcm_s16le", tone,
]);

console.log(click);
console.log(tone);
