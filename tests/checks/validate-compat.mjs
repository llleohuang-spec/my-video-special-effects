#!/usr/bin/env node
/**
 * 工作台兼容性检查（对应 docs/KNOWLEDGE-COMPAT.md v1.0 与 schemas/registry.schema.json）
 *
 * 用法：
 *   node tests/checks/validate-compat.mjs           # 人类可读
 *   node tests/checks/validate-compat.mjs --json    # 机器可读
 * 退出码：0 = 无 error 且 Schema 全量校验通过；1 = 存在 error；2 = 缺少 ajv（无法完成全量校验）
 *
 * 硬要求（用户 2026-11-29）：正式入库 / 发布前必须实际跑完整 JSON Schema 校验，
 * 不允许把“skipped”当作通过。缺少 ajv 时本脚本直接以 2 退出，并写 RED。
 *
 * 产物：reports/compat-latest.json（自动生成，已 gitignore）——文档不再写死检查数量。
 *
 * 与 tests/validate-library.mjs 的分工：
 *   - validate-library：知识库内部完整性（id 唯一、交叉引用、计数、文档存在）
 *   - validate-compat ：工作台能消费到什么（字段形式、路径约定、Schema 全量校验）
 */
import { readFileSync, existsSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const JSON_OUT = process.argv.includes("--json");
const findings = [];
let checks = 0;

const add = (level, code, at, msg) => findings.push({ level, code, at, msg });
const err = (code, at, msg) => add("error", code, at, msg);
const warn = (code, at, msg) => add("warn", code, at, msg);
const ok = (cond, code, at, msg) => {
  checks++;
  if (!cond) err(code, at, msg);
  return cond;
};

const TEXT_KEYS = ["name", "title", "label", "text", "desc", "note", "summary", "file", "value"];
const PREVIEW_KEYS = ["file", "path", "src", "name", "preview"];

/** 工作台 t() 能吃下的形式：字符串/数字/布尔、字符串数组，或白名单键对象（递归）。 */
const isText = (v, depth = 0) => {
  if (depth > 4) return false;
  if (v == null) return true;
  const t = typeof v;
  if (t === "string" || t === "number" || t === "boolean") return true;
  if (Array.isArray(v)) return v.every((x) => isText(x, depth + 1));
  if (t === "object") {
    const keys = Object.keys(v);
    if (!keys.length) return false;
    return keys.some((k) => TEXT_KEYS.includes(k)) && keys.every((k) => TEXT_KEYS.includes(k) || typeof v[k] === "object");
  }
  return false;
};

const previewPath = (v) => {
  if (!v) return null;
  if (typeof v === "string") return v;
  for (const k of PREVIEW_KEYS) if (typeof v?.[k] === "string" && v[k]) return v[k];
  return null;
};

const readJson = (rel, at) => {
  const p = join(ROOT, rel);
  if (!existsSync(p)) {
    err("CMP-00", at, `缺少文件：${rel}`);
    return null;
  }
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch (e) {
    err("CMP-00", at, `JSON 解析失败：${rel}（${e.message}）`);
    return null;
  }
};

const reg = readJson("registry.json", "registry");
if (!reg) finish();

/* ---------------- CMP-01 / 02：版本层 ---------------- */
ok(reg.schemaVersion === 1, "CMP-01", "schemaVersion", `必须为 1（删除/重命名字段才允许提升），实际 ${JSON.stringify(reg.schemaVersion)}`);
ok(typeof reg.version === "string" && /^\d+\.\d+\.\d+$/.test(reg.version), "CMP-02", "version", `必须为 x.y.z，实际 ${reg.version}`);
ok(/^\d{4}-\d{2}-\d{2}$/.test(reg.updatedAt || ""), "CMP-02", "updatedAt", `必须为 YYYY-MM-DD，实际 ${reg.updatedAt}`);
for (const k of ["effects", "rules", "cases", "combinations"]) ok(Array.isArray(reg[k]), "CMP-02", k, `${k} 必须是数组`);

/* ---------------- CMP-03：分类字典 ---------------- */
const cats = Object.keys(reg.categories || {});
ok(cats.length > 0, "CMP-03", "categories", "分类字典不能为空");
for (const [k, v] of Object.entries(reg.categories || {})) {
  ok(isText(v), "CMP-03", `categories.${k}`, `值必须是字符串或 {name,desc}，实际 ${typeof v}`);
  if (typeof v === "object" && v !== null) {
    ok(typeof v.name === "string" && v.name.length > 0, "CMP-03b", `categories.${k}`, "对象形式必须含 name（工作台优先取 name 作显示名）");
    warn("CMP-03c", `categories.${k}`, "对象形式：策略允许（paper 起的推荐格式），但字典尚未同构；不要回退成其它结构");
  }
}

/* ---------------- CMP-04 ~ 10：effects ---------------- */
const effectIds = new Set();
const TEXT_FIELDS = ["id", "name", "category", "summary", "component", "exportName", "license", "source", "version"];
const LIST_FIELDS = ["purpose", "notFor", "deps"];
const RETRIEVAL_FIELDS = ["solves", "knowledge", "stage", "renderCost"];

for (const [i, e] of (reg.effects || []).entries()) {
  const at = `effects[${i}](${e?.id ?? "?"})`;
  ok(typeof e?.id === "string" && /^[a-z][a-z0-9-]+$/.test(e.id), "CMP-04", at, `id 必须为小写短横线格式，实际 ${e?.id}`);
  ok(!effectIds.has(e?.id), "CMP-04", at, `id 重复：${e?.id}`);
  effectIds.add(e?.id);

  for (const f of TEXT_FIELDS) ok(isText(e?.[f]), "CMP-04", `${at}.${f}`, `必须是工作台可扁平化的文本形式，实际 ${Array.isArray(e?.[f]) ? "array" : typeof e?.[f]}`);
  ok(cats.includes(e?.category), "CMP-04", at, `category 未在 categories 中定义（工作台会回退 utility，UI 分类名错位）：${e?.category}`);

  for (const f of LIST_FIELDS) {
    ok(Array.isArray(e?.[f]), "CMP-05", `${at}.${f}`, `${f} 必须是数组（工作台逐项扁平化）`);
    if (Array.isArray(e?.[f])) ok(e[f].every((x) => isText(x)), "CMP-05", `${at}.${f}`, `${f} 含有工作台无法渲染的项`);
  }

  for (const [j, p] of (e?.params || []).entries()) {
    const pat = `${at}.params[${j}]`;
    ok(typeof p?.name === "string" && p.name.length > 0, "CMP-06", pat, "参数缺少 name");
    const d = p?.default;
    ok(d == null || ["string", "number", "boolean"].includes(typeof d), "CMP-06", pat, `default 只能是基本类型或 null（工作台会丢弃 object/array），实际 ${Array.isArray(d) ? "array" : typeof d}`);
    if (p?.desc != null) ok(typeof p.desc === "string", "CMP-06", pat, "desc 必须是字符串");
  }

  for (const f of ["preview", "previewUsage"]) {
    if (e?.[f] == null) continue;
    const pv = previewPath(e[f]);
    ok(!!pv, "CMP-07", `${at}.${f}`, `无法从 ${JSON.stringify(e[f]).slice(0, 60)} 取出路径（需 file|path|src|name|preview 之一）`);
    if (pv) ok(existsSync(join(ROOT, pv)), "CMP-07", `${at}.${f}`, `预览文件不存在：${pv}`);
  }

  ok(typeof e?.tested === "boolean" || (e?.tested && typeof e.tested === "object"), "CMP-08", `${at}.tested`, "必须是布尔值或对象（推荐对象：tsc/render/note）");

  if (e?.duration != null) {
    ok(Array.isArray(e.duration) && e.duration.length === 2 && e.duration.every(Number.isFinite), "CMP-09", `${at}.duration`, "必须是 [min,max] 两个数字");
    if (Array.isArray(e.duration) && e.duration.length === 2) ok(e.duration[0] <= e.duration[1], "CMP-09", `${at}.duration`, `duration 区间倒置：${e.duration}`);
  }

  if (e?.intensity != null) ok(["none", "low", "medium", "high"].includes(e.intensity), "CMP-10", `${at}.intensity`, `非法强度：${e.intensity}（工作台直接展示该文本）`);
  for (const f of RETRIEVAL_FIELDS) if (e?.[f] == null) warn("CMP-10b", `${at}.${f}`, "检索字段缺失，工作台搜索/推荐会变弱");

  const doc = `effects/${e?.category}/${e?.id}.md`;
  ok(existsSync(join(ROOT, doc)), "CMP-17", at, `详情页文档路径不存在（工作台 getEffect 依赖 effects/<category>/<id>.md）：${doc}`);
}

/* ---------------- CMP-11：rules ---------------- */
for (const [i, r] of (reg.rules || []).entries()) {
  const at = `rules[${i}](${r?.id ?? "?"})`;
  ok(typeof r?.file === "string" && r.file.startsWith("rules/") && r.file.endsWith(".md"), "CMP-11", at, `file 必须是 rules/*.md，实际 ${r?.file}`);
  if (r?.file) ok(existsSync(join(ROOT, r.file)), "CMP-11", at, `规范文件不存在：${r.file}（contextFor 会直接过滤掉）`);
  ok(isText(r?.title), "CMP-11", `${at}.title`, "title 必须是文本形式");
  ok(["强制", "建议"].includes(r?.level), "CMP-11", `${at}.level`, `level 非法：${r?.level}`);
  ok(["active", "merged", "pending", "deprecated"].includes(r?.status), "CMP-11", `${at}.status`, `status 非法：${r?.status}`);
  ok(Array.isArray(r?.codes), "CMP-11", `${at}.codes`, "codes 必须是字符串数组");
}

/* ---------------- CMP-12：cases ---------------- */
for (const [i, c] of (reg.cases || []).entries()) {
  const at = `cases[${i}](${c?.id ?? "?"})`;
  ok(typeof c?.file === "string" && c.file.startsWith("cases/"), "CMP-12", at, `file 必须是 cases/ 下的路径，实际 ${c?.file}`);
  if (c?.file) ok(existsSync(join(ROOT, c.file)), "CMP-12", at, `案例文件不存在：${c.file}`);
  ok(isText(c?.title), "CMP-12", `${at}.title`, "title 必须是文本形式");
  ok(["good", "bad"].includes(c?.type), "CMP-12", `${at}.type`, `type 必须是 good|bad，实际 ${c?.type}`);
  for (const f of ["components", "relatedRules"]) {
    if (c?.[f] == null) continue;
    ok(Array.isArray(c[f]), "CMP-12", `${at}.${f}`, `${f} 必须是数组`);
  }
}

/* ---------------- CMP-13 / 14：combinations ---------------- */
for (const [i, cb] of (reg.combinations || []).entries()) {
  const at = `combinations[${i}](${cb?.id ?? "?"})`;
  ok(typeof cb?.id === "string" && /^combo-[a-z0-9-]+$/.test(cb.id), "CMP-13", at, `id 必须为 combo-<slug>，实际 ${cb?.id}`);
  ok(["general", "specific"].includes(cb?.scope), "CMP-13", at, `scope 必须是 general|specific，实际 ${cb?.scope}`);
  ok(typeof cb?.file === "string" && cb.file.startsWith("combinations/"), "CMP-13", at, `file 必须是 combinations/*.json，实际 ${cb?.file}`);
  if (typeof cb?.file === "string") {
    const body = readJson(cb.file, at);
    if (body) {
      for (const layer of body.layers || []) ok(effectIds.has(layer?.effect), "CMP-13", at, `层引用了不存在的动效：${layer?.effect}`);
      ok(["passed", "pending", "failed"].includes(body.tested?.status ?? "pending"), "CMP-13", at, `tested.status 非法：${body.tested?.status}`);
    }
  }
  for (const cid of cb?.components || []) ok(effectIds.has(cid), "CMP-13", at, `components 引用了不存在的动效：${cid}`);
}
if (reg.combinationScope) {
  const g = (reg.combinations || []).filter((c) => c.scope === "general").length;
  const s = (reg.combinations || []).filter((c) => c.scope === "specific").length;
  ok(reg.combinationScope.counts?.general === g, "CMP-14", "combinationScope", `counts.general(${reg.combinationScope.counts?.general}) 与实际(${g}) 不一致`);
  ok(reg.combinationScope.counts?.specific === s, "CMP-14", "combinationScope", `counts.specific(${reg.combinationScope.counts?.specific}) 与实际(${s}) 不一致`);
}

/* ---------------- CMP-15 / 16：音频子库与统计漂移 ---------------- */
const audioIndex = readJson(reg.audio?.index ?? "audio/index.json", "audio.index");
const audioLinks = readJson(reg.audio?.links ?? "audio/links.json", "audio.links");
if (audioIndex) {
  const assets = audioIndex.assets || [];
  ok(reg.audio?.count === assets.length, "CMP-15", "audio.count", `registry.audio.count(${reg.audio?.count}) 与 assets 条数(${assets.length}) 不一致`);
  ok(!(assets.length > 0 && reg.audio?.status === "empty"), "CMP-15", "audio.status", `有 ${assets.length} 条音频但 status 仍为 empty`);
  ok(["empty", "partial", "ready"].includes(reg.audio?.status), "CMP-15", "audio.status", `status 非法：${reg.audio?.status}`);
  for (const a of assets) ok(a.path === null || typeof a.path === "string", "CMP-15", `audio.${a.id}`, "path 必须是字符串或 null（受限资源用 null）");
}
if (audioLinks) {
  const items = audioLinks.items || [];
  ok(items.length === effectIds.size, "CMP-16", "audio.links", `links 应覆盖全部 ${effectIds.size} 个动效，实际 ${items.length}`);
  const covered = new Set(items.map((x) => x.effectId));
  for (const id of effectIds) ok(covered.has(id), "CMP-16", "audio.links", `动效 ${id} 缺少音频推荐`);
  const withRec = reg.audio?.soundPolicy?.withAudioRecommendation;
  if (typeof withRec === "number") ok(withRec === items.length, "CMP-16", "audio.soundPolicy", `withAudioRecommendation(${withRec}) 与 links 条数(${items.length}) 不一致`);
}
const previewDir = join(ROOT, "previews");
const previewCount = existsSync(previewDir) ? readdirSync(previewDir).filter((f) => f.endsWith(".png")).length : 0;
if (typeof reg.tests?.previews === "number") ok(reg.tests.previews === previewCount, "CMP-16", "tests.previews", `tests.previews(${reg.tests.previews}) 与 previews/*.png 实际(${previewCount}) 不一致`);
if (typeof reg.feedback?.rulesTotal === "number") {
  const codes = new Set((reg.rules || []).flatMap((r) => r.codes || []));
  ok(reg.feedback.rulesTotal === codes.size, "CMP-16", "feedback.rulesTotal", `rulesTotal(${reg.feedback.rulesTotal}) 与 rules 编号总数(${codes.size}) 不一致`);
}
if (typeof reg.audio?.linksCount === "number" && audioLinks) ok(reg.audio.linksCount === (audioLinks.items || []).length, "CMP-16", "audio.linksCount", `linksCount(${reg.audio.linksCount}) 与实际(${(audioLinks.items || []).length}) 不一致`);

/* ---------------- CMP-20：待入库隔离（工作台草稿不得混入正式条目） ---------------- */
const stagingDir = join(ROOT, "staging");
if (existsSync(stagingDir)) {
  const staged = readdirSync(stagingDir).filter((f) => f.endsWith(".json") || f.endsWith(".tsx"));
  for (const f of staged) {
    const hit = (reg.effects || []).find((e) => typeof e?.component === "string" && e.component.includes(`staging/${f}`));
    ok(!hit, "CMP-20", `staging/${f}`, `待入库文件不得出现在正式 registry（命中：${hit?.id}）`);
  }
}
for (const [i, e] of (reg.effects || []).entries()) {
  ok(!String(e?.component || "").startsWith("staging/"), "CMP-20", `effects[${i}](${e?.id})`, "component 不得指向 staging/（待入库目录）");
}

/* ---------------- CMP-18：文档版本漂移 ---------------- */
for (const f of ["PROGRESS.md", "SKILL.md"]) {
  const p = join(ROOT, f);
  if (!existsSync(p)) continue;
  ok(readFileSync(p, "utf8").includes(reg.version), "CMP-18", f, `未出现当前版本号 ${reg.version}（版本记录漂移）`);
}

/* ---------------- CMP-19：完整 JSON Schema 校验（硬门禁，不允许 skip） ---------------- */
let schemaState;
let Ajv2020;
try {
  ({ default: Ajv2020 } = await import("ajv/dist/2020.js"));
} catch {
  err("CMP-19", "schemas/registry.schema.json", "缺少 ajv 依赖，无法完成完整 JSON Schema 校验（请在 motion-library 下执行 npm install）。发布门禁不承认 skipped");
}
if (Ajv2020) {
  const schema = readJson("schemas/registry.schema.json", "schemas/registry.schema.json");
  if (schema) {
    const ajv = new Ajv2020({ allErrors: true, strict: false, allowUnionTypes: true });
    const validate = ajv.compile(schema);
    const valid = validate(reg);
    checks++;
    schemaState = valid ? "passed" : "failed";
    for (const e of (validate.errors || []).slice(0, 30)) err("CMP-19", e.instancePath || "/", `JSON Schema 不匹配：${e.message}`);
  }
}

finish();

function finish() {
  const errors = findings.filter((f) => f.level === "error");
  const warnings = findings.filter((f) => f.level === "warn");
  const report = {
    generatedAt: new Date().toISOString(),
    standard: "docs/KNOWLEDGE-COMPAT.md v1.0",
    libraryVersion: reg?.version ?? null,
    schemaVersion: reg?.schemaVersion ?? null,
    checks,
    errors: errors.length,
    warnings: warnings.length,
    schemaState: schemaState ?? "not-run",
    ok: errors.length === 0,
    effects: (reg?.effects || []).length,
    rules: (reg?.rules || []).length,
    ruleCodes: (reg?.rules || []).reduce((n, r) => n + (r.codes?.length || 0), 0),
    cases: (reg?.cases || []).length,
    combinations: (reg?.combinations || []).length,
    audioAssets: reg?.audio?.count ?? 0,
    findings,
  };
  try {
    mkdirSync(join(ROOT, "reports"), { recursive: true });
    writeFileSync(join(ROOT, "reports/compat-latest.json"), JSON.stringify(report, null, 2) + "\n", "utf8");
  } catch (e) {
    warn("CMP-99", "reports/compat-latest.json", `报告写入失败：${e.message}`);
  }

  if (JSON_OUT) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log("=".repeat(64));
    console.log(`工作台兼容性检查：${ROOT}`);
    console.log(`规范：${report.standard} · schemaVersion ${report.schemaVersion} · 库版本 ${report.libraryVersion}`);
    console.log(`检查项 ${checks} 个，error ${errors.length}，warn ${warnings.length} · JSON Schema 全量校验：${report.schemaState}`);
    console.log("=".repeat(64));
    for (const f of warnings) console.log(`WARN  [${f.code}] ${f.at} — ${f.msg}`);
    for (const f of errors) console.log(`FAIL  [${f.code}] ${f.at} — ${f.msg}`);
    console.log(errors.length === 0 ? "RESULT: PASS" : "RESULT: FAIL");
    console.log("报告：reports/compat-latest.json");
  }
  process.exit(errors.length === 0 ? 0 : 1);
}
