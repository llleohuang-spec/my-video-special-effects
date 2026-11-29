#!/usr/bin/env node
/**
 * 动效库校验脚本
 * 用法：node tests/validate-library.mjs
 * 退出码：0 = 全部通过；1 = 存在失败项。
 *
 * 只做静态校验（文件存在、JSON 可解析、id 唯一、交叉引用有效、计数一致）。
 * 不渲染、不联网、不改文件。
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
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

// ---------- registry ----------
const reg = readJson("registry.json");
if (!reg) {
  console.error(errors.join("\n"));
  process.exit(1);
}

ok(reg.schemaVersion === 1, `schemaVersion 应为 1，实际 ${reg.schemaVersion}`);
ok(typeof reg.version === "string" && /^\d+\.\d+\.\d+$/.test(reg.version), `version 格式应为 x.y.z，实际 ${reg.version}`);
ok(Array.isArray(reg.effects), "registry.effects 必须是数组");

// ---------- effects ----------
const ids = new Set();
const effectIds = new Set();
for (const [i, e] of (reg.effects ?? []).entries()) {
  const at = `effects[${i}](${e.id ?? "?"})`;
  ok(!!e.id, `${at} 缺少 id`);
  ok(!ids.has(e.id), `${at} id 重复：${e.id}`);
  ids.add(e.id);
  effectIds.add(e.id);
  ok(!!e.name, `${at} 缺少 name`);
  ok(!!reg.categories?.[e.category], `${at} category 未在 categories 中定义：${e.category}`);
  ok(typeof e.component === "string" && existsSync(join(ROOT, e.component)), `${at} 组件文件不存在：${e.component}`);
  ok(typeof e.exportName === "string" && e.exportName.length > 0, `${at} 缺少 exportName`);
  ok(Array.isArray(e.purpose) && e.purpose.length > 0, `${at} purpose 不能为空`);
  ok(Array.isArray(e.notFor) && e.notFor.length > 0, `${at} notFor 不能为空`);
  ok(["low", "medium", "high", "none"].includes(e.intensity), `${at} intensity 非法：${e.intensity}`);
  ok(Array.isArray(e.duration) && e.duration.length === 2 && e.duration[0] <= e.duration[1], `${at} duration 应为 [min,max]`);
  ok(!!e.license, `${at} 缺少 license`);
  ok(!!e.source, `${at} 缺少 source`);
  ok(typeof e.tested === "object" && e.tested !== null, `${at} 缺少 tested 状态`);
  if (e.tested) {
    ok(typeof e.tested.tsc === "boolean", `${at} tested.tsc 必须是布尔值`);
    ok(typeof e.tested.render === "boolean", `${at} tested.render 必须是布尔值`);
    if (e.tested.render === true) {
      ok(!!e.tested.note, `${at} 标记 render=true 但缺少 note（无法追溯验证方式）`);
    }
  }
  const doc = `effects/${e.category}/${e.id}.md`;
  ok(existsSync(join(ROOT, doc)), `${at} 说明文档不存在：${doc}`);
  if (e.preview) ok(existsSync(join(ROOT, e.preview)), `${at} 预览图不存在：${e.preview}`);
  for (const k of ["solves", "knowledge", "stage", "paramRanges", "renderCost"]) {
    ok(e[k] !== undefined && e[k] !== null && e[k] !== "", `${at} 缺少检索字段 ${k}`);
  }
  ok(Array.isArray(e.combos), `${at} combos 应为数组`);
  ok(Array.isArray(e.conflicts), `${at} conflicts 应为数组`);
  ok(["none", "low", "medium", "high"].includes(e.intensity), `${at} intensity 非法：${e.intensity}`);
}

// ---------- rules ----------
const ruleCodes = new Set();
let ruleCodeCount = 0;
for (const [i, r] of (reg.rules ?? []).entries()) {
  const at = `rules[${i}](${r.id ?? "?"})`;
  ok(!!r.id, `${at} 缺少 id`);
  ok(typeof r.file === "string" && existsSync(join(ROOT, r.file)), `${at} 规范文件不存在：${r.file}`);
  ok(["强制", "建议"].includes(r.level), `${at} level 应为 强制/建议`);
  ok(["active", "merged", "pending", "deprecated"].includes(r.status), `${at} status 非法（应为 active/merged/pending/deprecated）`);
  if (r.status === "merged") ok(!!r.mergedInto, `${at} merged 规则缺少 mergedInto`);
  ok(Array.isArray(r.codes) && r.codes.length > 0, `${at} codes 不能为空`);
  if (!Array.isArray(r.codes)) continue;
  ok(r.count === r.codes.length, `${at} count(${r.count}) 与 codes 数量(${r.codes.length}) 不一致`);
  const text = existsSync(join(ROOT, r.file)) ? readFileSync(join(ROOT, r.file), "utf8") : "";
  for (const code of r.codes) {
    ok(!ruleCodes.has(code), `${at} 规则编号重复：${code}`);
    ruleCodes.add(code);
    ruleCodeCount++;
    ok(text.includes(code), `${at} 编号 ${code} 未在 ${r.file} 正文中出现`);
  }
}

// ---------- cases ----------
for (const [i, c] of (reg.cases ?? []).entries()) {
  const at = `cases[${i}](${c.id ?? "?"})`;
  ok(!!c.id, `${at} 缺少 id`);
  ok(["good", "bad"].includes(c.type), `${at} type 应为 good/bad`);
  ok(["derived", "observed"].includes(c.sourceType), `${at} sourceType 应为 derived/observed`);
  ok(existsSync(join(ROOT, c.file)), `${at} 案例文件不存在：${c.file}`);
  for (const code of c.relatedRules ?? []) {
    ok(ruleCodes.has(code), `${at} 引用了不存在的规则编号：${code}`);
  }
  for (const cid of c.components ?? []) {
    ok(effectIds.has(cid), `${at} 引用了不存在的动效 id：${cid}`);
  }
}

// ---------- combinations ----------
for (const [i, cb] of (reg.combinations ?? []).entries()) {
  const at = `combinations[${i}](${cb.id ?? "?"})`;
  ok(existsSync(join(ROOT, cb.file)), `${at} 组合文件不存在：${cb.file}`);
  for (const cid of cb.components ?? []) ok(effectIds.has(cid), `${at} 引用了不存在的动效 id：${cid}`);
  const f = readJson(cb.file);
  if (f) {
    for (const layer of f.layers ?? []) {
      ok(effectIds.has(layer.effect), `${at} 层引用了不存在的动效 id：${layer.effect}`);
    }
    for (const code of f.rules ?? []) ok(ruleCodes.has(code), `${at} 引用了不存在的规则编号：${code}`);
    if (f.tested?.status === "pending") warnings.push(`${at} 组合状态为 pending（未渲染验证）`);
  }
}

// ---------- feedback ----------
const approved = readJson(reg.feedback?.approved ?? "feedback/approved-rules.json");
const pending = readJson(reg.feedback?.pending ?? "feedback/pending-rules.json");
if (approved) {
  for (const r of approved.rules ?? []) {
    ok(ruleCodes.has(r.code), `approved-rules 中的 ${r.code} 未在 rules/ 正文出现`);
    ok(["active", "merged"].includes(r.status), `approved-rules 中 ${r.code} 状态应为 active/merged`);
    ok(["user-brief", "user-confirmed", "ai-proposal", "video-specific"].includes(r.sourceType), `approved-rules 中 ${r.code} 的 sourceType 非法`);
    if (r.sourceType === "user-confirmed") ok(r.confirmedByUser === true, `${r.code} 标为 user-confirmed 但 confirmedByUser 不为 true`);
    if (r.status === "merged") ok(ruleCodes.has(r.mergedInto) && r.mergedInto !== r.code, `${r.code} 的 mergedInto 指向不存在的编号`);
  }
  warn((approved.rules ?? []).length === reg.feedback?.approvedCount, `approvedCount(${reg.feedback?.approvedCount}) 与实际(${(approved.rules ?? []).length}) 不一致`);
}
if (pending) {
  for (const r of pending.rules ?? []) {
    ok(r.status === "pending", `pending-rules 中 ${r.code} 状态应为 pending`);
    ok(!ruleCodes.has(r.code), `pending 规则 ${r.code} 不应出现在 rules/ 正文`);
    ok(!!r.reason && !!r.trigger && !!r.openQuestion, `pending 规则 ${r.code} 缺少 reason/trigger/openQuestion`);
  }
  warn((pending.rules ?? []).length === reg.feedback?.pendingCount, `pendingCount(${reg.feedback?.pendingCount}) 与实际(${(pending.rules ?? []).length}) 不一致`);
}

const realEffectsCount = (reg.effects ?? []).length;

// ---------- 组合分层（通用 / 专项） ----------
for (const [i, cb] of (reg.combinations ?? []).entries()) {
  ok(["general", "specific"].includes(cb.scope), `combinations[${i}](${cb.id}) scope 必须是 general|specific`);
}
if (reg.combinationScope) {
  const gc = (reg.combinations ?? []).filter((c) => c.scope === "general").length;
  const sc = (reg.combinations ?? []).filter((c) => c.scope === "specific").length;
  ok(reg.combinationScope.counts?.general === gc, `combinationScope.counts.general(${reg.combinationScope.counts?.general}) 与实际(${gc}) 不一致`);
  ok(reg.combinationScope.counts?.specific === sc, `combinationScope.counts.specific(${reg.combinationScope.counts?.specific}) 与实际(${sc}) 不一致`);
  for (const id of reg.combinationScope.general ?? []) ok((reg.combinations ?? []).some((c) => c.id === id && c.scope === "general"), `combinationScope.general 列出的 ${id} 不是 general`);
  for (const id of reg.combinationScope.specific ?? []) ok((reg.combinations ?? []).some((c) => c.id === id && c.scope === "specific"), `combinationScope.specific 列出的 ${id} 不是 specific`);
}

// ---------- audio / 交接文档 ----------
ok(!!reg.audio, "registry.json 缺少 audio 段（0.5.0 起）");
if (reg.audio) {
  const audioIndex = readJson(reg.audio.index ?? "audio/index.json");
  const audioLinks = readJson(reg.audio.links ?? "audio/links.json");
  const audioCombos = readJson(reg.audio.combinations ?? "audio/combinations.json");
  ok(existsSync(join(ROOT, reg.audio.schema ?? "audio/schema.json")), "缺少 audio/schema.json");
  ok(existsSync(join(ROOT, "audio/README.md")), "缺少 audio/README.md");
  if (audioIndex) {
    ok(audioIndex.schemaVersion === 1, "audio/index.json: schemaVersion 必须为 1");
    ok((audioIndex.categories ?? []).length === 9, `音频分类应为 9 个，实际 ${(audioIndex.categories ?? []).length}`);
    ok(reg.audio.count === (audioIndex.assets ?? []).length, `registry.audio.count(${reg.audio.count}) 与音频条数(${(audioIndex.assets ?? []).length}) 不一致`);
    ok((audioIndex.assets ?? []).length === 0 || audioIndex.status !== "empty", "音频库状态与条数矛盾");
    for (const a of audioIndex.assets ?? []) {
      ok((audioIndex.categories ?? []).some((c) => c.id === a.category), `音频 ${a.id} 分类非法`);
      ok(/^[a-f0-9]{64}$/.test(a.checksum?.value ?? ""), `音频 ${a.id} 缺少 sha256`);
    }
  }
  if (audioLinks) {
    ok((audioLinks.items ?? []).length === realEffectsCount, `links 应覆盖全部 ${realEffectsCount} 个动效，实际 ${(audioLinks.items ?? []).length}`);
    const linkEffectIds = new Set((audioLinks.items ?? []).map((i) => i.effectId));
    for (const e of reg.effects ?? []) ok(linkEffectIds.has(e.id), `动效 ${e.id} 缺少音频推荐结论`);
  }
  if (audioCombos) {
    ok((audioCombos.items ?? []).length === (reg.audio.combinationsCount ?? (audioCombos.items ?? []).length), "音画组合数量与 registry 不一致");
    for (const c of audioCombos.items ?? []) {
      for (const r of c.rules ?? []) ok(ruleCodes.has(r), `音画组合 ${c.id} 引用不存在的规则 ${r}`);
      for (const comp of c.components ?? []) ok((reg.effects ?? []).some((e) => e.id === comp), `音画组合 ${c.id} 引用不存在的组件 ${comp}`);
    }
  }
}
for (const f of ["HANDOVER.md", "PROGRESS.md"]) ok(existsSync(join(ROOT, f)), `缺少交接文档：${f}（跨 AI 迁移要求）`);

// ---------- 计数一致性 ----------
const realEffects = (reg.effects ?? []).length;
ok(realEffects > 0, "动效数量为 0");
warn((reg.tests?.previews ?? 0) === realEffects, `tests.previews(${reg.tests?.previews}) 与动效数(${realEffects}) 不一致`);
ok((reg.tests?.cases?.good ?? 0) === (reg.cases ?? []).filter((c) => c.type === "good").length, "tests.cases.good 与案例数不一致");
ok((reg.tests?.cases?.bad ?? 0) === (reg.cases ?? []).filter((c) => c.type === "bad").length, "tests.cases.bad 与案例数不一致");

// ---------- 报告（自动生成，供文档引用，避免写死检查数量） ----------
// 用户 2026-11-29：测试数量等易过期统计信息改为自动生成，文档不再写死数字。
try {
  mkdirSync(join(ROOT, "reports"), { recursive: true });
  writeFileSync(
    join(ROOT, "reports/library-latest.json"),
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        version: reg.version,
        schemaVersion: reg.schemaVersion,
        checks,
        errors: errors.length,
        warnings: warnings.length,
        ok: errors.length === 0,
        effects: (reg.effects ?? []).length,
        ruleFiles: (reg.rules ?? []).length,
        ruleCodes: ruleCodeCount,
        cases: (reg.cases ?? []).length,
        combinations: (reg.combinations ?? []).length,
        audioAssets: reg.audio?.count ?? 0,
      },
      null,
      2,
    ) + "\n",
    "utf8",
  );
} catch (e) {
  warnings.push(`报告写入失败：${e.message}`);
}

// ---------- 输出 ----------
console.log("=".repeat(60));
console.log(`动效库校验：${ROOT}`);
console.log(`动效 ${realEffects} · 规则 ${ruleCodeCount} 条（${(reg.rules ?? []).length} 文件）· 案例 ${(reg.cases ?? []).length} · 组合 ${(reg.combinations ?? []).length} · 音频 ${reg.audio?.count ?? 0} 条`);
console.log(`检查项 ${checks} 个，失败 ${errors.length}，警告 ${warnings.length}`);
console.log("=".repeat(60));
for (const w of warnings) console.log(`WARN  ${w}`);
for (const e of errors) console.log(`FAIL  ${e}`);
console.log("报告：reports/library-latest.json");
if (errors.length === 0) console.log("RESULT: PASS");
else console.log("RESULT: FAIL");
process.exit(errors.length === 0 ? 0 : 1);
