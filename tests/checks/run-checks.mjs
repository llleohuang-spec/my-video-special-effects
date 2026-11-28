#!/usr/bin/env node
/**
 * 分镜质量检查（自动层 CHK-A01 ~ CHK-A13）
 *
 * 用法：node tests/checks/run-checks.mjs <storyboard.json> [--json]
 * 退出码：0 = 全部通过（允许 WARN/PENDING）；1 = 存在 FAIL；2 = 输入不合法
 *
 * 只检查「声明的分镜」，不检查实际画面。通过 ≠ 成片合格，见 rules/quality-check.md。
 */
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const LIB = resolve(HERE, "../..");

const TYPE_LADDER = [96, 64, 36, 28, 22, 16];
const ROLES = { title: 14, subtitle: 14, body: 20, caption: 20, label: 14 };

const chars = (s) => [...String(s ?? "").replace(/\s/g, "")].length;

const hex = (c) => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(c ?? "").trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = [...h].map((x) => x + x).join("");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};

const lum = ([r, g, b]) => {
  const f = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

const contrast = (a, b) => {
  const la = lum(hex(a) ?? [0, 0, 0]);
  const lb = lum(hex(b) ?? [255, 255, 255]);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
};

const overlapArea = (r1, r2) => {
  const x = Math.max(0, Math.min(r1.x + r1.w, r2.x + r2.w) - Math.max(r1.x, r2.x));
  const y = Math.max(0, Math.min(r1.y + r1.h, r2.y + r2.h) - Math.max(r1.y, r2.y));
  return x * y;
};

function loadPalette() {
  const src = readFileSync(resolve(LIB, "theme.ts"), "utf8");
  const found = src.match(/#[0-9A-Fa-f]{3,6}/g) ?? [];
  return new Set(found.map((h) => h.toUpperCase()));
}

const results = [];
const add = (id, rule, level, message, detail) =>
  results.push({ id, rule, level, message, ...(detail ? { detail } : {}) });

function check(sb) {
  const { fps = 30, canvas = {}, safeArea = 0.06, shots = [] } = sb;
  const W = canvas.width ?? 1920;
  const H = canvas.height ?? 1080;
  const palette = loadPalette();

  if (!Array.isArray(shots) || shots.length === 0) {
    add("CHK-A00", "-", "FAIL", "分镜为空或缺少 shots 数组");
    return;
  }

  // A01 文字密度
  for (const s of shots) {
    const texts = s.texts ?? [];
    if (texts.length > 4) add("CHK-A01", "TY-01", "FAIL", `镜头 ${s.id} 文字条数 ${texts.length} > 4`, { shot: s.id });
    for (const t of texts) {
      const limit = ROLES[t.role] ?? 20;
      const n = chars(t.text);
      const lines = t.lines ?? String(t.text ?? "").split("\n").length;
      if (n > limit) add("CHK-A01", "TY-01", "FAIL", `文字 ${s.id}/${t.id} 单行 ${n} 字 > ${limit}（role=${t.role ?? "body"}）`, { shot: s.id, text: t.id, chars: n, limit });
      if (lines > 3) add("CHK-A01", "TY-01", "FAIL", `文字 ${s.id}/${t.id} ${lines} 行 > 3 行`, { shot: s.id, text: t.id, lines });
    }
  }

  // A02 阅读时间
  for (const s of shots) {
    for (const t of s.texts ?? []) {
      const n = chars(t.text);
      const need = Math.max(1.2, n / 5 + 0.8);
      const sec = (t.duration ?? s.durationInFrames ?? 0) / fps;
      if (sec + 1e-9 < need) add("CHK-A02", "TY-02", "FAIL", `文字 ${s.id}/${t.id} 停留 ${sec.toFixed(2)}s < 需要 ${need.toFixed(2)}s（${n} 字）`, { shot: s.id, text: t.id, seconds: sec, required: need });
    }
  }

  // A03 安全区
  const sx = W * safeArea;
  const sy = H * safeArea;
  for (const s of shots) {
    for (const t of s.texts ?? []) {
      const r = t.rect;
      if (!r) { add("CHK-A03", "CP-03", "WARN", `文字 ${s.id}/${t.id} 缺少 rect，无法判定安全区`, { shot: s.id, text: t.id }); continue; }
      const bad = [];
      if (r.x < sx) bad.push(`left ${r.x} < ${sx}`);
      if (r.y < sy) bad.push(`top ${r.y} < ${sy}`);
      if (r.x + r.w > W - sx) bad.push(`right ${r.x + r.w} > ${W - sx}`);
      if (r.y + r.h > H - sy) bad.push(`bottom ${r.y + r.h} > ${H - sy}`);
      if (bad.length) add("CHK-A03", "CP-03", "FAIL", `文字 ${s.id}/${t.id} 越出安全区：${bad.join("；")}`, { shot: s.id, text: t.id, violations: bad });
    }
  }

  // A04 画布越界
  for (const s of shots) {
    const all = [...(s.texts ?? []), ...(s.subjects ?? [])];
    for (const el of all) {
      const r = el.rect;
      if (!r) continue;
      if (r.x < 0 || r.y < 0 || r.x + r.w > W || r.y + r.h > H) {
        add("CHK-A04", "CP-05", "FAIL", `元素 ${s.id}/${el.id} 越出画布`, { shot: s.id, element: el.id });
      }
    }
  }

  // A05 文字遮挡主体
  for (const s of shots) {
    for (const t of s.texts ?? []) {
      if (!t.rect) continue;
      for (const sub of s.subjects ?? []) {
        if (!sub.rect || sub.allowOverlap) continue;
        const a = overlapArea(t.rect, sub.rect);
        if (a > 0) add("CHK-A05", "TY-06", "FAIL", `文字 ${s.id}/${t.id} 遮挡主体 ${sub.id}（重叠 ${Math.round(a)} px²）`, { shot: s.id, text: t.id, subject: sub.id, area: a });
      }
    }
  }

  // A06 时间轴
  const sorted = [...shots].sort((a, b) => (a.from ?? 0) - (b.from ?? 0));
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const cur = sorted[i];
    const prevEnd = (prev.from ?? 0) + (prev.durationInFrames ?? 0);
    if (cur.from > prevEnd) add("CHK-A06", "MO-03", "FAIL", `镜头 ${prev.id} → ${cur.id} 之间出现 ${cur.from - prevEnd} 帧空档`, { from: prev.id, to: cur.id, gap: cur.from - prevEnd });
    if (cur.from < prevEnd) add("CHK-A06", "MO-03", "FAIL", `镜头 ${prev.id} 与 ${cur.id} 重叠 ${prevEnd - cur.from} 帧`, { from: prev.id, to: cur.id, overlap: prevEnd - cur.from });
  }
  for (const s of shots) {
    const tr = s.transition?.out;
    if (tr && tr.type && tr.type !== "cut") {
      const d = tr.durationInFrames ?? 0;
      if (d < 8 || d > 30) add("CHK-A06", "TR-02", "FAIL", `镜头 ${s.id} 转场 ${tr.type} 时长 ${d} 帧，应在 8–30`, { shot: s.id, duration: d });
    }
    for (const t of s.texts ?? []) {
      const end = (t.start ?? 0) + (t.duration ?? 0);
      if (end > (s.durationInFrames ?? Infinity)) add("CHK-A06", "TY-04", "FAIL", `文字 ${s.id}/${t.id} 结束帧 ${end} 超出镜头时长 ${s.durationInFrames}`, { shot: s.id, text: t.id });
    }
  }

  // A07 强度预算
  let prevMedium = false;
  for (const s of sorted) {
    const eff = s.effects ?? [];
    const medium = eff.filter((e) => (e.intensity ?? s.intensity) === "medium").length;
    const high = eff.some((e) => (e.intensity ?? s.intensity) === "high");
    if (medium > 2) add("CHK-A07", "ES-03", "FAIL", `镜头 ${s.id} medium 动效 ${medium} 个 > 2`, { shot: s.id, medium });
    if (high && prevMedium) add("CHK-A07", "MO-07", "WARN", `镜头 ${s.id} 与上一镜头连续高/中强度`, { shot: s.id });
    prevMedium = medium > 0 || high;
  }

  // A08 音画同步
  for (const s of shots) {
    const audio = s.audio;
    if (!audio) continue;
    const bpm = audio.bpm ?? 120;
    const beat = 1800 / bpm;
    for (const ev of audio.events ?? []) {
      const off = Math.min(ev.frame % beat, beat - (ev.frame % beat));
      if (off > 1) add("CHK-A08", "AS-01", "FAIL", `镜头 ${s.id} 事件 frame=${ev.frame} 偏离拍点 ${off.toFixed(1)} 帧 > 1`, { shot: s.id, frame: ev.frame, offset: off });
      if ((ev.amplitude ?? 0) > 0.6) add("CHK-A08", "AS-04", "FAIL", `镜头 ${s.id} 振幅 ${ev.amplitude} > 0.6`, { shot: s.id, amplitude: ev.amplitude });
    }
  }

  // A09 机械自洽 + 字号阶梯
  for (const s of shots) {
    for (const m of s.mechanical ?? []) {
      if (m.type === "gear") {
        const l = m.r1 * m.w1;
        const r = m.r2 * m.w2;
        if (Math.abs(l - r) > 1e-6) add("CHK-A09", "MO-05", "FAIL", `机构 ${s.id}/${m.id} 传动比不自洽：r₁ω₁=${l} ≠ r₂ω₂=${r}`, { shot: s.id, mech: m.id });
      }
    }
    for (const t of s.texts ?? []) {
      if (typeof t.fontSize === "number" && !TYPE_LADDER.includes(t.fontSize)) {
        add("CHK-A09", "TY-03", "WARN", `文字 ${s.id}/${t.id} 字号 ${t.fontSize} 不在阶梯 ${TYPE_LADDER.join("/")} 上`, { shot: s.id, text: t.id, fontSize: t.fontSize });
      }
    }
  }

  // A10 知识点唯一 + 动效数
  const seen = new Map();
  for (const s of shots) {
    const kp = (s.knowledgePoint ?? "").trim();
    if (!kp) add("CHK-A10", "VC-01", "FAIL", `镜头 ${s.id} 未声明 knowledgePoint`, { shot: s.id });
    else if (seen.has(kp)) add("CHK-A10", "VC-01", "FAIL", `镜头 ${s.id} 与 ${seen.get(kp)} 讲同一知识点「${kp}」`, { shot: s.id, duplicateOf: seen.get(kp) });
    else seen.set(kp, s.id);
    if ((s.effects ?? []).length > 3) add("CHK-A10", "ES-05", "FAIL", `镜头 ${s.id} 动效 ${s.effects.length} 个 > 3`, { shot: s.id });
  }

  // A11 阈值覆盖
  const walk = (obj, path) => {
    if (!obj || typeof obj !== "object") return;
    for (const [k, v] of Object.entries(obj)) {
      const p = `${path}.${k}`;
      if (k === "thresholdOverride" && v && typeof v === "object" && !v.reason) {
        add("CHK-A11", "TY-08", "FAIL", `${p} 缺少 reason`, { path: p });
      }
      walk(v, p);
    }
  };
  walk(sb, "$");

  // A12 帧确定性（需要渲染记录）
  if (sb.render?.hashes?.length >= 2) {
    const [a, b] = sb.render.hashes;
    if (a !== b) add("CHK-A12", "MO-08", "FAIL", "同帧两次渲染哈希不一致", { a, b });
    else add("CHK-A12", "MO-08", "PASS", "同帧两次渲染哈希一致");
  } else {
    add("CHK-A12", "MO-08", "PENDING", "未提供 render.hashes，帧确定性未验证");
  }

  // A13 颜色来源与对比度
  for (const s of shots) {
    for (const t of s.texts ?? []) {
      for (const key of ["color", "background"]) {
        const v = t[key];
        if (typeof v === "string" && v.startsWith("#") && !palette.has(v.toUpperCase())) {
          add("CHK-A13", "CL-01", "FAIL", `文字 ${s.id}/${t.id} 的 ${key}=${v} 不在 theme.palette 中`, { shot: s.id, text: t.id, value: v });
        }
      }
      if (t.color && t.background) {
        const c = contrast(t.color, t.background);
        if (c < 4.5) add("CHK-A13", "CL-02", "FAIL", `文字 ${s.id}/${t.id} 对比度 ${c.toFixed(2)}:1 < 4.5:1`, { shot: s.id, text: t.id, contrast: c });
      }
    }
  }
}

// ---- main ----
const file = process.argv[2];
const asJson = process.argv.includes("--json");
if (!file) {
  console.error("用法: node tests/checks/run-checks.mjs <storyboard.json> [--json]");
  process.exit(2);
}

let sb;
try {
  sb = JSON.parse(readFileSync(resolve(file), "utf8"));
} catch (e) {
  console.error(`无法读取或解析 ${file}: ${e.message}`);
  process.exit(2);
}

check(sb);

const order = { FAIL: 0, WARN: 1, PASS: 2, PENDING: 3 };
results.sort((a, b) => order[a.level] - order[b.level] || a.id.localeCompare(b.id));

const counts = results.reduce((acc, r) => ((acc[r.level] = (acc[r.level] ?? 0) + 1), acc), {});

if (asJson) {
  console.log(JSON.stringify({ storyboard: sb.id ?? file, counts, results }, null, 2));
} else {
  console.log("=".repeat(64));
  console.log(`分镜质量检查：${sb.id ?? file}（${sb.shots?.length ?? 0} 个镜头，${sb.durationInFrames ?? "?"} 帧）`);
  console.log(`FAIL ${counts.FAIL ?? 0} · WARN ${counts.WARN ?? 0} · PASS ${counts.PASS ?? 0} · PENDING ${counts.PENDING ?? 0}`);
  console.log("=".repeat(64));
  for (const r of results) {
    console.log(`${r.level.padEnd(7)} ${r.id} [${r.rule}] ${r.message}`);
  }
  console.log("=".repeat(64));
  console.log(`RESULT: ${(counts.FAIL ?? 0) > 0 ? "FAIL" : "PASS"}`);
}

process.exit((counts.FAIL ?? 0) > 0 ? 1 : 0);
