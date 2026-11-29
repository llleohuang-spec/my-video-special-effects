# 工作台集成说明（v0.4.0 · 一页版）

> 给负责 AI Motion Studio 的开发 AI。读完这一页即可接入，不需要重读整个知识库。
> 详细版见 `references/integration-notes.md` §7。

## 0. 一分钟上手

```js
const KB = "D:/AI-Motion-Studio/motion-library";
const registry = JSON.parse(fs.readFileSync(`${KB}/registry.json`, "utf8")); // 45 KB，唯一入口
// 版本：registry.version === "0.4.0"，registry.schemaVersion === 1
```

三条硬规则：

1. 只读 `registry.json`，不要遍历 `components/`。
2. 每个镜头只允许 1 个主动效，`medium` 强度单镜头 ≤ 2 个。
3. 没有合适的动效时**不用**，静态构图也是合法选择（`ES-04`）。

## 1. v0.4.0 新增组件（10 个）

| id | 组件 | 分类 | 一句话 | 关键 props |
|---|---|---|---|---|
| `scene-cut` | `SceneCut` | transitions | 推入+失焦+退场，统一切点 | `durationInFrames` `blurAmount` `push` |
| `spring-text` | `SpringText` | typography | 逐字弹簧，带位移/缩放/模糊 | `text` `stagger` `fontSize` |
| `ring-text` | `RingText` | typography | 多层反向旋转+中心铭牌 | `rings[]` `plate` |
| `split-echo` | `SplitEcho` | morphing | 主字与重影反向分离 | `text` `offsetX` `offsetY` |
| `boxed-keyword` | `BoxedKeyword` | annotation | 色块装关键词 | `text` `from` `note` |
| `spotlight` | `Spotlight` | utility | 压暗四周、只留焦点 | `x` `y` `radius` `shadeColor` |
| `light-sweep` | `LightSweep` | lighting | 柔和高光掠过平面 | `x/y/width/height` `angle` `bandWidth` |
| `map-route` | `MapRoute` | maps | 归一化途经点绘制路径 | `points` `labels` `durationInFrames` |
| `audio-bars` | `AudioBars` | audio-reactive | 确定性频谱（固定种子） | `bars` `seed` `beatEvery` |
| `linkage` | `Linkage` | mechanical | 四杆机构解析运动学 | `crank` `coupler` `rocker` `ground` |

**SVG 片段坑（必读）**：`Gear`、`DrawPath`、`OrbitSystem`、`EarthGlobe`、`Callout`、`MetricBar`、`Leader`、`Arrow` 返回 `<g>`，必须包在
`<svg viewBox="0 0 1920 1080">` 里；直接放进 `<div>` 会退化成左上角裸文字。`MapRoute`、`Linkage`、`AudioBars` 自带 `<svg>`。

## 2. registry.json 的向后兼容性

- `schemaVersion` 仍为 **1**，`effects[]` 原有字段（`id`/`name`/`category`/`params`/`duration`/`intensity`/`deps`/`preview`…）未改动。
- 每条动效**新增**：`solves`（解决什么表达问题）、`knowledge[]`（适合的知识内容）、`stage`（视频阶段）、`combos[]`、`conflicts[]`、`paramRanges`、`renderCost`。
- 顶层**新增**：`indices`、`rules`、`cases`、`combinations`、`feedback`、`tests`。
- 只增不改：旧读取器忽略未知字段即可正常工作；若开了严格 schema 校验，需放开这些字段。

## 3. 76 条规则怎么加载

| 场景 | 加载 |
|---|---|
| 无条件全局 | `visual-communication.md`、`composition.md`、`color.md`、`motion.md` |
| 按题材 | 机械/科普 → `effect-selection.md`；音乐 → `audio-sync.md`；转场多 → `transitions.md` |
| 排版/文字 | `typography.md`（含 TY-08 阈值可调） |
| 验收 | `quality-check.md` |

- 按编号反查：`registry.rules[].codes` 给出文件，只读该文件（3–5 KB）。
- 4 条别名：`CP-04→VC-02`、`MO-07→ES-03`、`TR-04→TY-06`、`CM-05→CP-03`，以主规则为准。

## 4. 13 项自动检查的输入/输出

```bash
node tests/checks/run-checks.mjs <storyboard.json> [--json]
# 退出码 0=无 FAIL；1=有 FAIL；2=输入不合法
```

输出：`{storyboard, counts:{FAIL,WARN,PASS,PENDING}, results:[{id,rule,level,message,detail}]}`。

输入是**分镜 JSON**（`tests/checks/sample-storyboard.json` 为完整样例）：

```json
{ "id":"...", "fps":30, "durationInFrames":270,
  "canvas":{"width":1920,"height":1080}, "safeArea":0.06,
  "shots":[{ "id":"s1","from":0,"durationInFrames":90,
    "knowledgePoint":"一句话知识点","intensity":"medium",
    "texts":[{"id":"t1","text":"...","role":"title","fontSize":96,
              "rect":{"x":600,"y":380,"w":720,"h":180},"start":6,"duration":84,
              "color":"#23211E","background":"#F7F5F0"}],
    "subjects":[{"id":"gear1","rect":{...}}],
    "effects":[{"id":"gear","intensity":"medium"}],
    "audio":{"bpm":120,"events":[{"frame":30,"amplitude":0.5}]},
    "mechanical":[{"id":"g1","type":"gear","r1":1,"w1":2,"r2":2,"w2":1}],
    "transition":{"out":{"type":"scene-cut","durationInFrames":12}} }]}
```

检查的是**声明的分镜**，不是实际画面；通过 ≠ 成片合格。

## 5. 智能检索与组合

```js
const picked = registry.effects
  .filter(e => e.stage.includes(stage) && e.knowledge.some(k => topic.includes(k))
            && !e.notFor.some(n => context.includes(n)))
  .sort((a, b) => score(b) - score(a));   // 权重见 rules/effect-selection.md
```

- 组合要有主次（`ES-05`）：`primary` / `support` / `accent`。
- 4 个已验证组合：`combinations/*.json`，`tested.status` 均为 `passed`（1920×1080/30fps 实渲染）。
- 冲突以 `conflicts[]` 为准，例如 `spring-text` 与 `animated-text` 不同屏。

## 6. 文字密度与信息表达

- 每镜头一个 `knowledgePoint`，写不出就是该拆。
- ≤ 4 条文字 / 单行 ≤ 14（标题）20（说明）字 / ≤ 3 行。
- 停留 ≥ `字数÷5 + 0.8` 秒且 ≥ 1.2 秒。
- 阈值不够用写 `thresholdOverride: { reason, by }`（`TY-08`）。
- 文字只承担「是什么/意义/关系」，不写完整解说（`VC-07`）；复杂结构按「整体→逐个标注→放大→回到整体」（`VC-08`）。

## 7. 反馈与案例

- 用户说"以后都这样" → `feedback/approved-rules.json`，`sourceType: "user-confirmed"`。
- 一次性 → `video-specific`；AI 自己的建议 → `feedback/pending-rules.json`。
- 当前 `user-confirmed` = **0**，不得声称用户已确认。
- 案例 `cases/good|bad/` 现有 12 个全部 `derived`；真实素材到位后按 `cases/_template.md` 补 `observed`。

## 8. 记录与同步

成片元数据建议：

```json
{"libraryVersion":"0.4.0","effects":[{"id":"gear","version":"1.0.0"}],
 "rulesApplied":["VC-01","TY-02","ES-03"],
 "checks":{"auto":"passed","vision":"pending","human":"pending"}}
```

Git：0.4.0 已推送 `main`（`9edcc79`）；0.5.0 本地已提交、**未推送**，等用户确认。

## 9. Token 成本

| 做法 | 省在哪 |
|---|---|
| 只读 `registry.json` | 45 KB 代替 29 个组件源码 |
| `notFor` 先排除 | 少读 3–5 份文档 |
| 复用已测组件 | 不重写动画代码 |
| 允许不用动效 | 省整段实现与调试 |

## 10. 音频资源接入（0.5.0）

### 10.1 读什么

| 需求 | 文件 | 字段 |
|---|---|---|
| 这个动效该不该有声音 | `audio/links.json` | `items[].silence`、`items[].why` |
| 用哪类音频、提前几帧 | `audio/links.json` | `items[].recommend[].category`、`offsetFrames` |
| 已有哪些音频文件 | `audio/index.json` | `assets[]`（`path`、`durationSec`、`gain`、`loop`、`license`） |
| 音乐节拍与段落 | `audio/index.json` | `assets[].analysis.{bpm,beats,sections}` |
| 现成音画组合 | `audio/combinations.json` | `items[].{components,audio,mix,rules}` |

### 10.2 调用示例

```js
const links = require("./audio/links.json");
const index = require("./audio/index.json");

function pickAudio(effectId) {
  const rec = links.items.find((i) => i.effectId === effectId);
  if (!rec) return null;                                // 默认全音效，正常不会命中
  const cat = rec.recommend[0].category;
  const pool = index.assets.filter((a) => a.category === cat);
  if (!pool.length) return { pending: true, category: cat };  // 尚无素材，不得编造
  const a = pool[0];
  return { path: a.path, offsetFrames: rec.recommend[0].offsetFrames, gainDb: a.gain.recommendedDb };
}
```

### 10.3 混音口径

综合 -16 LUFS、真峰值 ≤ -1 dBTP、音效峰值 -6 dBFS、旁白下 BGM -26 LUFS（侧链 20 ms / 250 ms，规则 `AS-07`）。同一镜头只允许一个主动效发声。

### 10.4 状态语义

- `audio/index.json.status = "empty"` 且 `assets = []`：**真实状态**，表示还没有素材，不是错误。
- `audio/combinations.json.items[].auditStatus = "spec"`：只有设计规范，没有实测音频。
- 宁可返回 `{pending: true}`，不要用假文件路径或占位音频。

## 11. 参考视频复刻接入（0.5.0）

复刻流程与产物清单见 `references/video-replication.md`。接入方只需要知道：

- 每个复刻产物都是标准组件（`components/<Name>.tsx`）+ `effects/<id>.md` + `registry.json` 条目，调用方式与现有 29 个组件一致。
- 复刻结果带 `tested.status`：`pending`（未渲染）/ `passed`（渲染 + 比对通过）；**没有 `verified-visual` 这种自造状态**。
- 与参考片的差异写在 `effects/<id>.md` 的「已知差异」小节，不要假设逐帧一致。

## 12. 交接（0.5.0）

- `HANDOVER.md`：接手第一个读（职责、环境、命令、入库流程、质量门、Git 规范、禁止事项、跨工具兼容）。
- `PROGRESS.md`：当前版本、已完成、进行中、未完成、待测试、待确认、实测记录、下一步。
- 兼容 OpenCode / Codex / Claude Code / MiniMax Code：只依赖文件与 `node` / `git` / `ffmpeg` 标准命令，不绑定模型供应商。
- 交接文件里**不得**出现 API 密钥或认证信息。

## 13. 兼容层与自动检查（0.6.0）

### 13.1 三层分工

| 层 | 位置 | 职责 |
|---|---|---|
| 契约文档 | `D:\AI-Motion-Studio\docs\KNOWLEDGE-COMPAT.md` v1.0 | 人读的规则源（字段形式、接口保证、升级流程） |
| 结构定义 | `schemas/registry.schema.json` | JSON Schema 2020-12，描述工作台能消费的结构 |
| 自动检查 | `tests/checks/validate-compat.mjs` | 按契约逐项检查 + 统计漂移 + （可选）ajv 全量校验 |

知识库内部完整性仍由 `tests/validate-library.mjs` 负责，两者不重复：compat 管“工作台能否渲染”，library 管“库自身是否自洽”。

### 13.2 工作台实际读取的字段（源码依据 `server/src/motion.js`）

| 归一化函数 | 取值顺序 |
|---|---|
| `toText` | 字符串/数字/布尔 → 原值；数组 → 逐项后 `；` 连接；对象 → `name → title → label → text → desc → note → summary → file → value` |
| `normalizeParam` | `name / type（缺省 any）/ desc`；`default` 为对象或数组时丢弃 |
| `normalizePreview` | 字符串直接用；对象取 `file → path → src → name → preview` |
| `normalizeEffect` | `beatFit` 固定为 `{strong: boolean, note: string}` |
| `listEffects` | 依赖 `categoryName`、`purpose/notFor/deps` 数组 |
| `contextFor` | 规则/案例/组合必须有 `file` 且文件存在，否则被过滤 |
| `getEffect` | 拼 `effects/<category>/<id>.md` 与 `component` 源码 |
| `libraryInfo` | 暴露 `schema: { schemaVersion, compat: 1 }`、组件数、`previews/*.png` 数 |

### 13.3 检查项编码

| 编码 | 含义 |
|---|---|
| CMP-01 / 02 | `schemaVersion` 与版本号、日期格式 |
| CMP-03 / 03b | 分类字典形式（03b = 对象形式，WARN） |
| CMP-04 / 05 | 动效文本字段 / 列表字段形式 |
| CMP-06 | 参数默认值不能是对象或数组 |
| CMP-07 | 预览图路径可解析且文件存在 |
| CMP-08 / 09 / 10 | `tested` 形式 / `duration` 区间 / `intensity` 枚举 |
| CMP-11 / 12 / 13 / 14 | 规则、案例、组合、分层计数 |
| CMP-15 / 16 | 音频子库计数与统计漂移 |
| CMP-17 | 详情页文档路径约定 |
| CMP-18 | `PROGRESS.md` / `SKILL.md` 版本号漂移 |
| CMP-19 | JSON Schema 全量校验（需安装 ajv，未装则跳过） |

### 13.4 本次核查发现的问题（2026-11-29）

已修复（均属统计漂移，不改字段类型）：

1. `registry.audio.status` 为 `"empty"`，但 `audio/index.json` 已有 2 条受限资源 → 改为 `"partial"`。
2. `registry.audio.soundPolicy.withAudioRecommendation` 为 29，实际 `audio/links.json` 已覆盖 34 个动效 → 改为 34。
3. `registry.feedback.rulesTotal` 为 81，实际规则编号 89 条 → 改为 89。

待确认（未擅自修改）：

1. `categories.paper` 用对象形式，其它分类是字符串——建议下一轮与工作台同步改为字符串，或在 §2 明确“允许混合”并补一条 `desc` 字段规范。
2. 工作台 `POST /api/motion/sync` 会写 `registry.json`（`writeRegistry`），与 KNOWLEDGE-COMPAT §1.2「原始 registry.json 只读」矛盾；且生成的草稿会因 `intensity: "unknown"`、空 `purpose/notFor`、缺 `effects/<category>/<id>.md` 而无法通过 `validate-library.mjs`。
3. `registry.tests.validate` 里的历史数字（1429 项检查）已过期，现为 1684 项；建议改为“见 `tests.compat` 实测记录”，不写死数字。

### 13.5 待工作台配合（不阻断当前使用）

- 若后续把 `categories` 统一为字符串，需要 `normalizeCategories` 同步（当前已兼容两种形式，可直接切）。
- 若希望 `sync` 生成的草稿直接可用，建议工作台在写入时同时生成 `effects/<category>/<id>.md` 占位文件，或在 UI 上标注“草稿需补全”。
- 推荐在 `/api/motion/registry-check` 的返回里复用本库的 CMP 编码，便于两边对账。

## 13. 兼容层与自动检查（0.6.0）

### 13.1 三层分工

| 层 | 位置 | 职责 |
|---|---|---|
| 契约文档 | `D:\AI-Motion-Studio\docs\KNOWLEDGE-COMPAT.md` v1.0 | 人读的规则源（字段形式、接口保证、升级流程） |
| 结构定义 | `schemas/registry.schema.json` | JSON Schema 2020-12，描述工作台能消费的结构 |
| 自动检查 | `tests/checks/validate-compat.mjs` | 按契约逐项检查 + 统计漂移 + （可选）ajv 全量校验 |

知识库内部完整性仍由 `tests/validate-library.mjs` 负责，两者不重复：compat 管“工作台能否渲染”，library 管“库自身是否自洽”。

### 13.2 工作台实际读取的字段（源码依据 `server/src/motion.js`）

| 归一化函数 | 取值顺序 |
|---|---|
| `toText` | 字符串/数字/布尔 → 原值；数组 → 逐项后 `；` 连接；对象 → `name → title → label → text → desc → note → summary → file → value` |
| `normalizeParam` | `name / type（缺省 any）/ desc`；`default` 为对象或数组时丢弃 |
| `normalizePreview` | 字符串直接用；对象取 `file → path → src → name → preview` |
| `normalizeEffect` | `beatFit` 固定为 `{strong: boolean, note: string}` |
| `listEffects` | 依赖 `categoryName`、`purpose/notFor/deps` 数组 |
| `contextFor` | 规则/案例/组合必须有 `file` 且文件存在，否则被过滤 |
| `getEffect` | 拼 `effects/<category>/<id>.md` 与 `component` 源码 |
| `libraryInfo` | 暴露 `schema: { schemaVersion, compat: 1 }`、组件数、`previews/*.png` 数 |

### 13.3 检查项编码

| 编码 | 含义 |
|---|---|
| CMP-01 / 02 | `schemaVersion` 与版本号、日期格式 |
| CMP-03 / 03b | 分类字典形式（03b = 对象形式，WARN） |
| CMP-04 / 05 | 动效文本字段 / 列表字段形式 |
| CMP-06 | 参数默认值不能是对象或数组 |
| CMP-07 | 预览图路径可解析且文件存在 |
| CMP-08 / 09 / 10 | `tested` 形式 / `duration` 区间 / `intensity` 枚举 |
| CMP-11 / 12 / 13 / 14 | 规则、案例、组合、分层计数 |
| CMP-15 / 16 | 音频子库计数与统计漂移 |
| CMP-17 | 详情页文档路径约定 |
| CMP-18 | `PROGRESS.md` / `SKILL.md` 版本号漂移 |
| CMP-19 | JSON Schema 全量校验（需安装 ajv，未装则跳过） |

### 13.4 本次核查发现的问题（2026-11-29）

已修复（均属统计漂移，不改字段类型）：

1. `registry.audio.status` 为 `"empty"`，但 `audio/index.json` 已有 2 条受限资源 → 改为 `"partial"`。
2. `registry.audio.soundPolicy.withAudioRecommendation` 为 29，实际 `audio/links.json` 已覆盖 34 个动效 → 改为 34。
3. `registry.feedback.rulesTotal` 为 81，实际规则编号 89 条 → 改为 89。

待确认（未擅自修改）：

1. `categories.paper` 用对象形式，其它分类是字符串——建议下一轮与工作台同步改为字符串，或在 §2 明确“允许混合”并补一条 `desc` 字段规范。
2. 工作台 `POST /api/motion/sync` 会写 `registry.json`（`writeRegistry`），与 KNOWLEDGE-COMPAT §1.2「原始 registry.json 只读」矛盾；且生成的草稿会因 `intensity: "unknown"`、空 `purpose/notFor`、缺 `effects/<category>/<id>.md` 而无法通过 `validate-library.mjs`。
3. `registry.tests.validate` 里的历史数字（1429 项检查）已过期，现为 1684 项；建议改为“见 `tests.compat` 实测记录”，不写死数字。

### 13.5 待工作台配合（不阻断当前使用）

- 若后续把 `categories` 统一为字符串，需要 `normalizeCategories` 同步（当前已兼容两种形式，可直接切）。
- 若希望 `sync` 生成的草稿直接可用，建议工作台在写入时同时生成 `effects/<category>/<id>.md` 占位文件，或在 UI 上标注“草稿需补全”。
- 推荐在 `/api/motion/registry-check` 的返回里复用本库的 CMP 编码，便于两边对账。

## 13. 兼容层与自动检查（0.6.0）

### 13.1 三层分工

| 层 | 位置 | 职责 |
|---|---|---|
| 契约文档 | `D:\AI-Motion-Studio\docs\KNOWLEDGE-COMPAT.md` v1.0 | 人读的规则源（字段形式、接口保证、升级流程） |
| 结构定义 | `schemas/registry.schema.json` | JSON Schema 2020-12，描述工作台能消费的结构 |
| 自动检查 | `tests/checks/validate-compat.mjs` | 按契约逐项检查 + 统计漂移 + （可选）ajv 全量校验 |

知识库内部完整性仍由 `tests/validate-library.mjs` 负责，两者不重复：compat 管“工作台能否渲染”，library 管“库自身是否自洽”。

### 13.2 工作台实际读取的字段（源码依据 `server/src/motion.js`）

| 归一化函数 | 取值顺序 |
|---|---|
| `toText` | 字符串/数字/布尔 → 原值；数组 → 逐项后 `；` 连接；对象 → `name → title → label → text → desc → note → summary → file → value` |
| `normalizeParam` | `name / type（缺省 any）/ desc`；`default` 为对象或数组时丢弃 |
| `normalizePreview` | 字符串直接用；对象取 `file → path → src → name → preview` |
| `normalizeEffect` | `beatFit` 固定为 `{strong: boolean, note: string}` |
| `listEffects` | 依赖 `categoryName`、`purpose/notFor/deps` 数组 |
| `contextFor` | 规则/案例/组合必须有 `file` 且文件存在，否则被过滤 |
| `getEffect` | 拼 `effects/<category>/<id>.md` 与 `component` 源码 |
| `libraryInfo` | 暴露 `schema: { schemaVersion, compat: 1 }`、组件数、`previews/*.png` 数 |

### 13.3 检查项编码

| 编码 | 含义 |
|---|---|
| CMP-01 / 02 | `schemaVersion` 与版本号、日期格式 |
| CMP-03 / 03b | 分类字典形式（03b = 对象形式，WARN） |
| CMP-04 / 05 | 动效文本字段 / 列表字段形式 |
| CMP-06 | 参数默认值不能是对象或数组 |
| CMP-07 | 预览图路径可解析且文件存在 |
| CMP-08 / 09 / 10 | `tested` 形式 / `duration` 区间 / `intensity` 枚举 |
| CMP-11 / 12 / 13 / 14 | 规则、案例、组合、分层计数 |
| CMP-15 / 16 | 音频子库计数与统计漂移 |
| CMP-17 | 详情页文档路径约定 |
| CMP-18 | `PROGRESS.md` / `SKILL.md` 版本号漂移 |
| CMP-19 | JSON Schema 全量校验（需安装 ajv，未装则跳过） |

### 13.4 本次核查发现的问题（2026-11-29）

已修复（均属统计漂移，不改字段类型）：

1. `registry.audio.status` 为 `"empty"`，但 `audio/index.json` 已有 2 条受限资源 → 改为 `"partial"`。
2. `registry.audio.soundPolicy.withAudioRecommendation` 为 29，实际 `audio/links.json` 已覆盖 34 个动效 → 改为 34。
3. `registry.feedback.rulesTotal` 为 81，实际规则编号 89 条 → 改为 89。

待确认（未擅自修改）：

1. `categories.paper` 用对象形式，其它分类是字符串——建议下一轮与工作台同步改为字符串，或在 §2 明确“允许混合”并补一条 `desc` 字段规范。
2. 工作台 `POST /api/motion/sync` 会写 `registry.json`（`writeRegistry`），与 KNOWLEDGE-COMPAT §1.2「原始 registry.json 只读」矛盾；且生成的草稿会因 `intensity: "unknown"`、空 `purpose/notFor`、缺 `effects/<category>/<id>.md` 而无法通过 `validate-library.mjs`。
3. `registry.tests.validate` 里的历史数字（1429 项检查）已过期，现为 1684 项；建议改为“见 `tests.compat` 实测记录”，不写死数字。

### 13.5 待工作台配合（不阻断当前使用）

- 若后续把 `categories` 统一为字符串，需要 `normalizeCategories` 同步（当前已兼容两种形式，可直接切）。
- 若希望 `sync` 生成的草稿直接可用，建议工作台在写入时同时生成 `effects/<category>/<id>.md` 占位文件，或在 UI 上标注“草稿需补全”。
- 推荐在 `/api/motion/registry-check` 的返回里复用本库的 CMP 编码，便于两边对账。


### 13.6 分工与门禁（0.6.1）

- 正式库写权在知识库维护 AI；工作台只读，工作台新动效进 `staging/`（CMP-20 保证不混入正式条目）。
- 发布门禁：`npm run check` 双 PASS，且必须实际跑完整 JSON Schema 校验——缺 `ajv` 时脚本以退出码 `2` 报告失败，不再出现 `skipped`。
- 统计数字自动生成到 `reports/library-latest.json` / `reports/compat-latest.json`。
- 分类：现有字符串保持；**新分类统一 `{ name, desc }`**；`schemaVersion` 保持 `1`。
