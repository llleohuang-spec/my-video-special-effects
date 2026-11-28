#!/usr/bin/env node
/**
 * 音频库校验（静态）。用法：node tests/checks/validate-audio.mjs [--decode]
 * --decode：额外用 ffprobe 解码每个已登记文件（较慢）。
 * 退出码：0 = 通过；1 = 存在失败项。
 *
 * 只做结构与一致性校验；不解码听感、不判断"好不好听"。
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const DECODE = process.argv.includes("--decode");
const errors = [];
const warnings = [];
let checks = 0;

const ok = (cond, msg) => {
  checks++;
  if (!cond) errors.push(msg);
  return cond;
};
const warn = (cond, msg) => {
  if (!cond) warnings.push(msg);
};
const readJson = (rel) => {
  const p = join(ROOT, rel);
  if (!existsSync(p)) {
    errors.push(`缺少文件：${rel}`);
    return null;
  }
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch (e) {
    errors.push(`JSON 解析失败：${rel}（${e.message}）`);
    return null;
  }
};

const registry = readJson("registry.json");
const index = readJson("audio/index.json");
const links = readJson("audio/links.json");
const combos = readJson("audio/combinations.json");

const STATUS = ["pending", "decoded", "passed", "blocked"];

/* ---------- 1. 文件与分类 ---------- */
for (const f of ["audio/README.md", "audio/schema.json", "audio/_template.json", "audio/index.json", "audio/links.json", "audio/combinations.json"]) {
  ok(existsSync(join(ROOT, f)), `缺少文件：${f}`);
}

if (index) {
  ok(index.schemaVersion === 1, "audio/index.json: schemaVersion 必须为 1");
  ok(Array.isArray(index.categories), "audio/index.json: categories 必须是数组");
  const cats = index.categories || [];
  ok(cats.length === 9, `音频分类应为 9 个，实际 ${cats.length}`);
  ok(new Set(cats.map((c) => c.id)).size === cats.length, "音频分类 id 重复");
  for (const c of cats) {
    ok(typeof c.id === "string" && c.id.length > 0, "分类缺少 id");
    ok(typeof c.name === "string" && c.name.length > 0, `分类 ${c.id} 缺少 name`);
    ok(typeof c.defaultGainDb === "number", `分类 ${c.id} 缺少 defaultGainDb`);
  }
  ok(!!index.loudnessStandard, "audio/index.json 缺少 loudnessStandard（响度标准）");
  if (index.loudnessStandard) {
    for (const k of ["integratedLufs", "truePeakDbtp", "sfxPeakDbfs", "voiceLufs", "bgmUnderVoiceLufs"]) {
      ok(typeof index.loudnessStandard[k] === "number", `loudnessStandard 缺少 ${k}`);
    }
  }
  ok(index.loudnessStandard?.adjustable === true, "loudnessStandard.adjustable 应为 true（默认目标可调，非强制固定值）");
  ok(index.loudnessStandard?.voiceover?.status === "reserved", "loudnessStandard.voiceover.status 应为 reserved（人声配音暂不启用）");
  ok(Array.isArray(index.assets), "audio/index.json: assets 必须是数组");

  const assets = index.assets || [];
  const catIds = new Set(cats.map((c) => c.id));
  const ids = new Set();
  const sums = new Map();
  for (const a of assets) {
    const tag = `assets[${a.id || "?"}]`;
    ok(/^[a-z][a-z0-9-]{2,40}$/.test(a.id || ""), `${tag}: id 不合法（小写字母开头，a-z0-9-，3–41 位）`);
    ok(!ids.has(a.id), `${tag}: id 重复`);
    ids.add(a.id);
    ok(catIds.has(a.category), `${tag}: 未知分类 ${a.category}`);
    ok(typeof a.durationSec === "number" && a.durationSec > 0, `${tag}: durationSec 必须 > 0`);
    ok(typeof a.sampleRate === "number" && a.sampleRate >= 8000, `${tag}: sampleRate 不合理`);
    ok(typeof a.channels === "number" && a.channels >= 1, `${tag}: channels 不合理`);
    ok(!!a.license && typeof a.license.type === "string" && a.license.type.length > 0, `${tag}: 缺少 license.type`);
    ok(typeof a.license?.redistributable === "boolean", `${tag}: license.redistributable 必须是布尔值`);
    ok(STATUS.includes(a.tested?.status), `${tag}: tested.status 必须是 ${STATUS.join("|")}`);
    ok(/^[a-f0-9]{64}$/.test(a.checksum?.value || ""), `${tag}: checksum.value 必须是 64 位 sha256`);
    if (sums.has(a.checksum?.value)) errors.push(`${tag}: 与 ${sums.get(a.checksum?.value)} 文件哈希相同（重复入库）`);
    else sums.set(a.checksum?.value, a.id);

    if (a.path === null) {
      ok(a.license?.redistributable === false, `${tag}: path 为 null 但声明可再分发，矛盾`);
      warn(false, `${tag}: 仅存索引（受限资源），文件未入库`);
    } else {
      const p = join(ROOT, a.path);
      if (ok(existsSync(p), `${tag}: 文件不存在 ${a.path}`)) {
        const real = createHash("sha256").update(readFileSync(p)).digest("hex");
        ok(real === a.checksum.value, `${tag}: sha256 与索引不一致`);
        if (DECODE) {
          try {
            execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type", "-of", "csv=p=0", p], { stdio: "pipe" });
          } catch {
            errors.push(`${tag}: ffprobe 无法解码 ${a.path}`);
          }
        }
        ok(a.license?.redistributable === true, `${tag}: 文件已入库但未声明可再分发`);
      }
    }
    for (const t of a.sync?.targetComponents || []) {
      ok((registry?.effects || []).some((e) => e.id === t), `${tag}: sync.targetComponents 引用了不存在的动效 ${t}`);
    }
  }

  ok(index.counts?.total === assets.length, `counts.total(${index.counts?.total}) 与 assets 数量(${assets.length}) 不一致`);
  if (assets.length === 0) warn(false, "音频库为空（assets=[]）：尚未收到可入库音频，这是真实状态");
}

/* ---------- 2. 动效 ↔ 音频关联 ---------- */
if (links && registry) {
  ok(Array.isArray(links.items), "audio/links.json: items 必须是数组");
  const items = links.items || [];
  const effectIds = new Set((registry.effects || []).map((e) => e.id));
  const catIds = new Set((index?.categories || []).map((c) => c.id));
  const seen = new Set();
  for (const it of items) {
    ok(effectIds.has(it.effectId), `links: 未知动效 ${it.effectId}`);
    ok(!seen.has(it.effectId), `links: 动效重复 ${it.effectId}`);
    seen.add(it.effectId);
    ok(typeof it.silence === "boolean", `links[${it.effectId}]: silence 必须是布尔值`);
    ok(typeof it.why === "string" && it.why.length > 0, `links[${it.effectId}]: 缺少 why（为什么这样配声音）`);
    for (const r of it.recommend || []) {
      ok(catIds.has(r.category), `links[${it.effectId}]: 未知音频分类 ${r.category}`);
      ok(typeof r.offsetFrames === "number", `links[${it.effectId}]: offsetFrames 必须是数字`);
    }
    if (it.silence) ok((it.recommend || []).length === 0, `links[${it.effectId}]: silence=true 但给了推荐音频`);
  }
  for (const id of effectIds) ok(seen.has(id), `links: 动效 ${id} 缺少音频推荐结论（含"不加声音"也要写）`);
  ok(links.counts?.effects === items.length, "links.counts.effects 与 items 数量不一致");
  ok(links.counts?.withAudioRecommendation + links.counts?.silenceByDefault === items.length, "links 计数加总不等于总数");
}

/* ---------- 3. 音画组合 ---------- */
if (combos && registry) {
  const effectIds = new Set((registry.effects || []).map((e) => e.id));
  const ruleCodes = new Set(((registry.rules || []).flatMap((r) => r.codes || [])));
  const avIds = new Set();
  for (const c of combos.items || []) {
    const tag = `avc[${c.id || "?"}]`;
    ok(/^avc-[a-z0-9-]+$/.test(c.id || ""), `${tag}: 编号必须以 avc- 开头`);
    ok(!avIds.has(c.id), `${tag}: 编号重复`);
    avIds.add(c.id);
    ok(Array.isArray(c.components) && c.components.length > 0, `${tag}: 缺少 components`);
    for (const comp of c.components || []) ok(effectIds.has(comp), `${tag}: 未知组件 ${comp}`);
    for (const r of c.rules || []) ok(ruleCodes.has(r), `${tag}: 未知规则编号 ${r}`);
    ok(typeof c.mix?.gainDb === "number", `${tag}: 缺少 mix.gainDb`);
    ok(["spec", "verified"].includes(c.auditStatus), `${tag}: auditStatus 必须是 spec|verified`);
    ok(["general", "specific"].includes(c.scope), `${tag}: scope 必须是 general|specific`);
    if (c.audio?.audioId) {
      ok((index?.assets || []).some((a) => a.id === c.audio.audioId), `${tag}: audio.audioId 指向不存在的音频`);
    } else {
      warn(false, `${tag}: 尚无实测音频（auditStatus=${c.auditStatus}）`);
    }
  }
  ok(combos.counts?.total === (combos.items || []).length, "combinations.counts.total 不一致");
  ok((combos.counts?.general ?? 0) + (combos.counts?.specific ?? 0) === (combos.items || []).length, "音画组合 general/specific 计数加总不等于总数");
}

/* ---------- 4. 与 registry 的一致性 ---------- */
if (registry) {
  ok(!!registry.audio, "registry.json 缺少 audio 段");
  if (registry.audio) {
    ok(registry.audio.index === "audio/index.json", "registry.audio.index 路径不对");
    ok(registry.audio.links === "audio/links.json", "registry.audio.links 路径不对");
    ok(registry.audio.count === (index?.assets || []).length, `registry.audio.count(${registry.audio.count}) 与音频条数不一致`);
    ok((registry.audio.categories || []).length === 9, "registry.audio.categories 应为 9 个");
  }
}

/* ---------- 输出 ---------- */
console.log("=".repeat(60));
console.log(`音频库校验：${ROOT}`);
console.log(`音频 ${(index?.assets || []).length} 条 · 分类 ${(index?.categories || []).length} 个 · 动效关联 ${(links?.items || []).length} 个 · 音画组合 ${(combos?.items || []).length} 个`);
console.log(`检查项 ${checks} 个，失败 ${errors.length}，警告 ${warnings.length}`);
console.log("=".repeat(60));
for (const e of errors) console.log(`FAIL  ${e}`);
for (const w of warnings) console.log(`WARN  ${w}`);
console.log(errors.length === 0 ? "RESULT: PASS" : "RESULT: FAIL");
process.exit(errors.length === 0 ? 0 : 1);
