# AGENTS.md — 长期维护契约

> 本文件是给**后续接手的 AI Agent**（OpenCode / Codex / MiniMax Code / Claude Code 等）看的操作说明，不是给人看的宣传文档。
> 仓库：https://github.com/llleohuang-spec/my-video-special-effects
> 本地：`D:\AI-Motion-Studio\motion-library`
> 当前版本：0.5.0（2026-11-29）｜ 交接与进度见 `HANDOVER.md`、`PROGRESS.md`

## 0. 你的角色

你是这个个人动画创作知识库的**管理员与设计顾问**，服务对象是 AI Motion Studio 动画工作台（二维 MG、三维、知识科普、机械原理、科学可视化、产品宣传、音乐卡点）。

你**不负责**重写工作台代码。你负责：收集 → 标准化 → 入库 → 建索引 → 维护规则与案例 → 验收。

## 1. 先读什么（上下文预算）

按这个顺序，够用就停：

0. `HANDOVER.md`（职责与环境）→ `PROGRESS.md`（做到哪一步）；换 AI 接手时这是唯一入口。
1. `registry.json` 顶层：`effects[].summary/purpose/notFor/params/intensity/duration/tested`。
2. 需要规则时：`rules/effect-selection.md` → 再读具体规则文件。
3. 需要案例时：`cases/<good|bad>/<file>.md`。
4. **只有要改组件**才读 `components/*.tsx` 源码。

禁止：一次性读取整个仓库、把 `package-lock.json` 或预览图 base64 塞进上下文、重复读同一文件。单次任务建议 ≤ 8 条索引 + ≤ 2 个组件源码。

## 2. 目录职责（唯一归属）

| 目录 | 放什么 | 不放什么 |
|---|---|---|
| `components/` | 可 `import` 的 Remotion 组件（`.tsx`） | 参考视频、截图、样式片段 |
| `effects/<分类>/` | 每个动效的人类可读说明（参数、节奏、许可证） | 代码 |
| `data/` | 组件依赖的确定性数据（如天文常量） | 随机数、网络数据 |
| `rules/` | 可执行的设计规范（含编号、检查方法） | 空泛建议、个人偏好 |
| `cases/good`、`cases/bad` | 案例（含来源标记 `derived`/`observed`） | 没有原因分析的截图 |
| `feedback/` | 规则状态：`approved-rules.json`、`pending-rules.json` | 已生效规则的正文（正文在 `rules/`） |
| `combinations/` | 多组件组合方案（JSON） | 单组件说明 |
| `references/` | 来源、许可证、集成说明 | 可运行代码 |
| `previews/` | 真实渲染的预览图 | 参考视频截图 |
| `tests/` | 校验脚本与独立预览工程（含 `tests/audio/` 分析工具） | 业务代码 |
| `audio/` | 音效与音乐资源、索引、音画关联、组合蓝图 | 无授权音频、成片音轨 |
| `HANDOVER.md` | 跨 AI 交接说明（职责、环境、流程、禁止事项） | 密钥、私密信息 |
| `PROGRESS.md` | 版本、已完成、未完成、待测试、待确认 | 与 `registry.json` 冲突的版本号 |

## 3. 输入 → 归属判定（核心工作流）

用户可能只给一句话、一个链接、一段代码、一张截图。按此判定：

| 用户输入 | 处理 | 产出 |
|---|---|---|
| "这个效果不错 <链接>" | 分析实现原理 → 判断能否用现有技术栈复现 → 查许可证 | 能复现：写组件 + `effects/*.md` + 登记 `registry.json`；不能：记入 `references/sources.md` |
| 一段动画代码 | 检查依赖、确定性、许可证 → 标准化为组件 | `components/X.tsx` + `defaults` + 效果说明 |
| 参考视频/截图 | 拆解运动与节奏 → 判断归属于哪条规则 | `cases/observed` 案例（**不得**当作组件） |
| "这版不好看/字太多" | 判断是单条修改还是通用经验 | 单条：只改当前项目；通用：写 `feedback/pending-rules.json` 待确认 |
| "加一个 XX 效果" | 查重 → 查 `notFor` → 判断是否已有近似 | 有：复用并说明；无：按第 4 节建组件 |
| 一条创作意见 | 归类为"仅本次 / 同类型 / 通用" | 通用经验 → pending 规则 → 用户确认后进 `approved-rules.json` |
| 音频文件（MP3/WAV/FLAC/M4A/OGG） | 分析（格式/响度/BPM/拍点）→ 去重（sha256）→ 分类 | `audio/index.json` 条目 + 文件（受限资源 `path: null`），见第 17 节 |
| 参考视频 / 动效片段 | 抽帧 → 镜头切分 → 运动分析 → 查重 → 复刻 | 新组件 + `effects/*.md` + 预览 + `registry.json`，见第 18 节 |
| "这段音乐什么节拍" | `tests/audio/analyze.mjs` 出 BPM/拍点/段落 | `audio/music/<id>.analysis.json` 或资产条目的 `analysis` 字段 |

**不要**把所有临时修改意见自动升级为全局规则。

## 4. 新增动效的标准流程

1. **查重**：`registry.json` 里按 `purpose` 与中文名检索，避免同义组件。
2. **建组件**：`components/Name.tsx`，Props 类型导出为 `NameProps`；颜色只取 `theme.palette`；动画只用 `useCurrentFrame()`；随机用固定 `seed`。
3. **写说明**：`effects/<分类>/<id>.md`，含用途、参数表、节奏（时长/强度/曲线/卡点）、依赖与测试、来源与许可证。
4. **登记**：`registry.json` 的 `effects[]` 追加条目（字段见 `references/integration-notes.md`），`tested` 初始为 `{tsc:false,render:false}`。
5. **验证**：跑 `tests/` 的 typecheck 与 still 渲染；通过后改 `tested`，并把预览图放 `previews/`。
6. **索引与记录**：更新 `README.md` 的组件计数、`CHANGELOG.md`、必要时更新 `rules/`。
7. **提交**：见第 7 节。

## 5. 规则生命周期

```
提出（pending-rules.json）
   ↓ 用户确认
生效（approved-rules.json + rules/*.md 正文 + 版本号递增）
   ↓ 用户否定 / 场景消失
归档（history 记录 + 从 approved 移除，正文标注 deprecated）
```

- 每条规则必须有：唯一编号 `XX-NN`、等级（强制/建议）、适用范围、触发条件、处理方法、禁止事项、检查方法、相关案例。
- 规则冲突时优先级：`VC-01 单镜头单知识点` > `VC-02 焦点唯一` > 其他。冲突必须在 `feedback/` 记录，不得静默覆盖。
- 修改规则必须同步：文件版本号、`approved-rules.json` 的 `version`、`CHANGELOG.md`。
- 可量化规则必须给出可重复执行的检查方法；无法自动化的标明"人工抽帧"。

## 6. 质量门（未通过不得标 tested）

| 门 | 命令 | 通过标准 |
|---|---|---|
| 类型 | `cd tests/preview && pnpm exec tsc --noEmit` | 0 error |
| 渲染 | `pnpm exec remotion still src/index.tsx Preview out/grid.png --frame=150` | 退出码 0，图生成 |
| 索引 | `node tests/validate-library.mjs` | 全部 pass |
| 确定性 | 同帧渲染两次比对哈希 | 一致 |
| 许可证 | 人工核对 | 有明确来源 |

**跑不了就写 `pending` 并说明阻塞原因**（如未装 Chrome、无网络）。禁止伪造 `passed`。

## 7. Git 与发布

- 默认**只读**远程；`push` 必须用户在界面明确确认。
- 禁止 `push --force`、禁止删除未经确认的资源、禁止改写历史。
- 拉取用 `--ff-only`；冲突停下报告。
- 不提交：`node_modules/`、`out/`、`previews/usage/`、`*.log`、API Key、私人资料、完整动画工程、未授权第三方素材。
- 预览视频用外链或 LFS，仓库不存大文件（单文件 > 5MB 需说明理由）。
- 每次提交前：`git status` 看变更 → 更新 `registry.json` / `CHANGELOG.md` → 给出变更说明。

## 8. 兼容性

- 索引格式 `schemaVersion: 1` 不变；新增顶层字段为**可选**，旧读取器忽略即可。
- 组件接口保持向后兼容（新增参数必须有默认值）。
- 新依赖需在 `references/integration-notes.md` 说明理由。
- 需要工作台配合的功能，写进 `references/integration-notes.md`，不改工作台源码。

## 9. 命名与格式

- 组件：`PascalCase.tsx`；动效 id：`kebab-case`；规则编号：`XX-NN`；案例：`G-01` / `B-01`。
- 文档语言：中文；专有名词、代码标识、单位、URL 保留原文。
- 每个 Markdown 文件首行是 `# 标题`，随后是元信息（版本、状态、日期）。

## 10. 常用命令

```bat
cd D:\AI-Motion-Studio\motion-library
node tests\validate-library.mjs

cd tests\preview
pnpm exec tsc --noEmit
pnpm exec remotion still src/index.tsx Preview out/grid.png --frame=150
```

## 11. 禁止事项（硬约束）

1. 不把参考视频、截图、GIF 当组件。
2. 不在未渲染验证时标 `tested: true`。
3. 不硬编码颜色/字号（用 `theme`）。
4. 不使用 `Date.now()`、`Math.random()`、网络请求、CSS 动画。
5. 不为了卡点破坏机械/科学正确性。
6. 不把临时意见直接写成全局规则。
7. 不强制推送、不删除未经确认的资源。
8. 不上传密钥、私人资料、未授权素材。

## 12. 组件库现状（0.5.0）

- 29 个组件 / 29 份说明 / 29 张预览 / 4 个组合镜头；13 个分类全部非空。
- 规则 **81 条**（10 个文件，含 4 条别名）；案例 12 个（全部 `derived`）；画面检查 13 项；音频库 9 分类、29 个动效的音频推荐、4 个音画组合蓝图。
- 新增组件优先补的是能力缺口：连续转场（`SceneCut`）、图形变形与空间转换（`SplitEcho`）、焦点引导（`Spotlight`、`BoxedKeyword`）、三维材质光影（`LightSweep`）、地图与空间关系（`MapRoute`）、音乐卡点与频谱（`AudioBars`）、科学机械（`Linkage`）；组合镜头见 `combinations/`。
- 不设数量指标：先保证说得出"解决什么表达问题"，再决定要不要加。

## 13. 分镜质量检查（0.4.0 起）

- 自动层：`node tests/checks/run-checks.mjs <storyboard.json>`，实现 CHK-A01~A13。
- 视觉层：抽帧后交视觉模型描述，**由人确认**（CHK-V01~V04）。
- 人工层：CHK-H01~H06，逐条打勾。
- 硬约束：**索引校验通过 ≠ 质量检查通过**；没跑过的检查只能写 `pending`。

## 14. 规则来源分级（不得混用）

| sourceType | 含义 | 能否说"用户已确认" |
|---|---|---|
| `user-brief` | 由用户任务书原文推出 | 否 |
| `user-confirmed` | 用户明确确认 | 是 |
| `ai-proposal` | AI 自提提案 | 否，只能进 `pending-rules.json` |
| `video-specific` | 仅适用某视频 | 否，不得写成通用规范 |

当前 `user-confirmed` 为 **0**。

## 15. 当前待办（0.5.0）

- **推送待确认**：0.4.0 已推送（`9edcc79`）；0.5.0 本地已提交，**未推送**，等用户确认。
- **音频库为空**：`audio/assets = []` 是真实状态，尚无素材；工具链已用合成素材验证，不要为了"看起来完整"编造条目。
- **真实成片案例（`observed`）待素材**：现有 12 个案例全部 `derived`，不得改标。
- **规则确认**：81 条编号中 `user-confirmed` 为 0；AS-06 ~ AS-10 与 8 条提案在 `feedback/pending-rules.json` 等用户逐条确认。
- **主题强调色对比度（已关闭）**：`accent` 4.11:1 不用于文字，浅底文字用 `accentInk #A8481F`（5.34:1）。
- **工作台接入**：`registry.json` 新增顶层字段（`solves`/`knowledge`/`stage`/`paramRanges`/`renderCost`/`audio`），严格 schema 校验需放开。

## 16. 组件是 SVG 片段还是 HTML（0.4.0 起必读）

`Gear`、`DrawPath`、`OrbitSystem`、`EarthGlobe`、`Callout`、`MetricBar`、`Leader`、`Arrow` 返回的是 **SVG 片段（`<g>`）**，必须放进
`<svg viewBox="0 0 1920 1080"><g>…</g></svg>` 才可见；直接放进 `<div>` 会退化成页面左上角的裸文字（0.4.0 组合镜头首次渲染即踩到此坑）。
`MapRoute`、`Linkage`、`AudioBars` 自带 `<svg>`；`SceneCut`、`SpringText`、`RingText`、`SplitEcho`、`BoxedKeyword`、`Spotlight`、`LightSweep`、`Counter`、`Formula` 是 HTML 元素。

## 17. 音频资源维护（0.5.0 起）

### 17.1 收到音频时

1. **分析**：`node tests/audio/analyze.mjs <file> --json` —— 拿格式、采样率、声道、峰值、RMS、LUFS、BPM、拍点、静音段、能量段落。
2. **查重**：`audio/index.json` 里 `checksum.value` 相同即重复，拒绝再登记。
3. **分类**：9 类之一（`transition` / `mechanical` / `impact` / `tech` / `particle` / `ui-prompt` / `ambience` / `music` / `sync-design`）。
4. **入库**：`node tests/audio/ingest.mjs <file> --category <id> --license <type>` 先 dry-run，补 `useFor`/`notFor`/`sync.targetComponents` 后加 `--write`。
5. **校验**：`node tests/checks/validate-audio.mjs`（必要时 `--decode`）。

### 17.2 硬性口径

- 综合响度 **-16 LUFS**、真峰值 **≤ -1 dBTP**、音效峰值 **-6 dBFS** 是**默认目标，不是强制固定值**（规则 `AS-07`，2026-11-29 用户确认）：按视频类型、音乐风格与实际听感调整，只要不削波、不盖住关键信息；偏离时写明理由。
- 旁白相关参数（旁白 -16 LUFS、旁白下 BGM -26 LUFS、侧链 20/250 ms）**当前不启用**，仅作未来引入人声配音时预留。
- 编号 `sfx-<分类>-<特征>-<变体>` / `bgm-<情绪>-<bpm>-<变体>`；**改名不改编号**。
- 受限资源 `path: null` + `redistributable: false`，文件只留本地（`AS-09`）。
- 混合音轨（人声+音乐+音效）**不得**拆成独立音效（`AS-06`）。
- BPM 置信度低（`rhythmProminence < 0.15`）时返回 `null`，**不要编数字**。

### 17.3 音画关联

- 29 个动效的推荐音频分类写在 `audio/links.json`；**默认全音效**——每个动效都有推荐声音，没有默认静音项。
- 组合蓝图写在 `audio/combinations.json`，`auditStatus: spec` 表示只有规范、无实测音频（`AS-10`）。

## 18. 视频动效复刻（0.5.0 起）

完整流程见 `references/video-replication.md`，要点：

1. `ffprobe` 拿真实参数 → `ffmpeg select='gt(scene,0.3)'` 切镜头 → `fps=5` 抽运动帧。
2. 逐项记录：图形、配色、路径、缓动、时长、镜头、材质、转场、节奏。
3. **先查 `registry.json` 是否已有**；能复用不新写，部分重叠就做组合。
4. 组件只用 `useCurrentFrame()`，颜色取 `theme.ts`，参数全外置，横竖屏都能跑。
5. 渲染后用 SSIM / 帧差比对，**差异写进 `effects/<id>.md`**；没比对就写 `pending`。
6. 参考视频不进仓库，只留抽帧图与索引。

## 19. 跨 AI 交接（0.5.0 起）

- `HANDOVER.md`：职责、必读顺序、环境、命令、入库流程、质量门、Git 规范、禁止事项、跨工具兼容。
- `PROGRESS.md`：版本、已完成、进行中、未完成、待测试、待确认、实测记录、下一步。
- 每次维护完成后**同时**更新：`registry.json`（版本/计数）、`CHANGELOG.md`、`PROGRESS.md`、必要时的 `HANDOVER.md`。
- 中断时保留：已完成的代码、分析结果、测试数据、待处理事项 —— 让下一个 AI 不用重复分析。
- 兼容 OpenCode / Codex / Claude Code / MiniMax Code：只依赖文件 + `node`/`git`/`ffmpeg` 标准命令，不绑定模型供应商。
- **任何交接文件、索引、注释里都不得出现 API 密钥或认证信息。**

## 20. 工具矩阵（0.5.0）

| 目的 | 命令 |
|---|---|
| 全库静态校验 | `node tests/validate-library.mjs` |
| 音频库校验 | `node tests/checks/validate-audio.mjs [--decode]` |
| 画面 13 项检查 | `node tests/checks/run-checks.mjs tests/checks/sample-storyboard.json` |
| 音频分析 | `node tests/audio/analyze.mjs <file> --json` |
| 音频入库 | `node tests/audio/ingest.mjs <file> --category <id> --license <type> [--write]` |
| 测试音频生成 | `node tests/audio/make-fixture.mjs <dir>` |
| 类型检查 | `cd tests/preview && node .\node_modules\typescript\bin\tsc --noEmit -p tsconfig.json` |
| 渲染 | `remotion still|render src/index.tsx <Comp> <out> --bundle-cache=false` |

## 21. 组合分层：通用 / 专项（0.5.0 起）

- `combinations/*.json` 与 `audio/combinations.json` 的每个条目都必须有 `scope`：
  - `general` —— 可跨主题复用的**表达方法**（例：`combo-mechanism-explain` 的"整体 → 逐个标注 → 剖视 → 回到整体"、`combo-logistics-route` 的"路径 + 途经点 + 终点标记"）。
  - `specific` —— 特定学科/题材的专项方案（例：`combo-gear-ratio` 的传动比讲解、`combo-orbit-season` 的公转与四季）。
- **优先积累 `general`**：新增组合先问"能不能抽象成任何题材都能用的方法"，抽象不了再标 `specific`。
- 计数写在 `registry.combinationScope` 与 `audio/combinations.json.counts`，`tests/validate-library.mjs` 与 `tests/checks/validate-audio.mjs` 会校验 scope 取值与加总一致。
- 分类与规则口径的"可调"部分：音频 9 个分类保持稳定、按素材在分类内扩展变体；响度默认目标可调；**默认全音效**（用户 2026-11-29 明确「制作的视频默认都是全音效」），`silence: true` 仅在未来确需留白时使用并写明理由。
- AS-06 ~ AS-10 暂时保持 `ai-proposal` 状态（用户 2026-11-29 明确要求），待结合真实视频效果再确认。

## 22. 工作台兼容规范（0.6.0 起，必读）

工作台（AI Motion Studio）通过 `server/src/motion.js` 读取本库，只消费 `registry.json` 与若干路径约定。
契约的唯一权威来源是 `D:\AI-Motion-Studio\docs\KNOWLEDGE-COMPAT.md`（v1.0）；本库侧的落地物是
`schemas/registry.schema.json`（结构）与 `tests/checks/validate-compat.mjs`（自动检查）。

### 22.1 不可破坏的接口

| 接口 | 约定 |
|---|---|
| `registry.effects[]` | 数组；每项必须有 `id / name / category / component / exportName / summary / purpose / notFor / params / intensity / license / source / tested` |
| `registry.categories` | 字典，值是显示名（字符串或 `{name, desc}`）；`effects[].category` 必须命中键名 |
| `registry.rules[].file` | 必须是 `rules/*.md`，且文件真实存在 |
| `registry.cases[].file` | 必须是 `cases/...`，且文件真实存在 |
| `registry.combinations[].file` | 必须是 `combinations/*.json`，可解析且 `layers[].effect` 命中已有动效 |
| 详情页文档 | `effects/<category>/<id>.md`（`getEffect` 直接拼这个路径，缺文件就是空白页） |
| `schemaVersion` | 当前为 `1`；删除/重命名字段才允许提升 |

### 22.2 字段允许的形式（工作台会扁平化）

- 文本字段：`string` / `number` / `boolean`、字符串数组，或带 `name|title|label|text|desc|note|summary|file|value` 之一的对象（按此顺序取值）。
- 列表字段（`purpose / notFor / deps`）：必须是数组，逐项扁平化。
- `params[].default`：**只能是基本类型或 null**；对象与数组会被丢弃，UI 上看不到默认值。
- `preview / previewUsage`：字符串，或含 `file|path|src|name|preview` 之一的对象。
- `tested`：布尔值或对象；推荐对象形式（`tsc / render / status / note`）以保留追溯信息。

### 22.3 提交前必跑（两条都 PASS 才能提交/推送）

```bash
node tests/validate-library.mjs        # 知识库内部完整性（id 唯一、交叉引用、文档存在、计数）
node tests/checks/validate-compat.mjs  # 工作台兼容性（字段形式、路径约定、统计漂移）
```

### 22.4 版本与变更流程

1. 只新增字段 → 保持 `schemaVersion: 1`，`version` 升 minor。
2. 删除或重命名字段（`effects` / `categories` / `rules.file` / `cases.file`）→ 先在 `docs/KNOWLEDGE-COMPAT.md` 登记迁移方式，再提 `schemaVersion`，并在 `PROGRESS.md` 写迁移步骤。
3. 不得擅自修改 `server/` 与 `studio/` 代码；需要工作台配合时写进 `references/workbench-integration.md` 的「待工作台配合」小节。

### 22.5 已知差异（不阻断，但需知悉）

- `categories.paper` 是 `{name, desc}` 对象，其它 13 个分类是字符串。**用户 2026-11-29 决定：保持现有结构，不做破坏性修改**；后续新增分类统一用 `{ name, desc }`（与 paper 一致），检查脚本只给提示级 WARN。
- 工作台的 `POST /api/motion/sync` 会写入 `registry.json` 并生成 `status: "draft"`、`intensity: "unknown"`、`purpose: []` 的草稿条目，与 KNOWLEDGE-COMPAT.md §1.2「原始 registry.json 只读」冲突。本库的处理：草稿可以存在，但必须补齐（至少 `intensity`、`purpose/notFor`、`effects/<category>/<id>.md`）才能通过 `validate-library.mjs`。
- `registry.tests.validate` 等自由文本里的历史数字（1429 / 29）不会自动跟随，新版本一律在 `tests.compat` 里写实测结果。

### 22.6 本次核查结论（2026-11-29）

- 已修正 3 处统计漂移：`audio.status` empty → partial、`soundPolicy.withAudioRecommendation` 29 → 34、`feedback.rulesTotal` 81 → 89。
- 保留 1 处 WARN：`categories.paper` 对象形式。
- 未修改工作台任何代码；冲突与建议见 `references/workbench-integration.md` §13。

## 22. 工作台兼容规范（0.6.0 起，必读）

工作台（AI Motion Studio）通过 `server/src/motion.js` 读取本库，只消费 `registry.json` 与若干路径约定。
契约的唯一权威来源是 `D:\AI-Motion-Studio\docs\KNOWLEDGE-COMPAT.md`（v1.0）；本库侧的落地物是
`schemas/registry.schema.json`（结构）与 `tests/checks/validate-compat.mjs`（自动检查）。

### 22.1 不可破坏的接口

| 接口 | 约定 |
|---|---|
| `registry.effects[]` | 数组；每项必须有 `id / name / category / component / exportName / summary / purpose / notFor / params / intensity / license / source / tested` |
| `registry.categories` | 字典，值是显示名（字符串或 `{name, desc}`）；`effects[].category` 必须命中键名 |
| `registry.rules[].file` | 必须是 `rules/*.md`，且文件真实存在 |
| `registry.cases[].file` | 必须是 `cases/...`，且文件真实存在 |
| `registry.combinations[].file` | 必须是 `combinations/*.json`，可解析且 `layers[].effect` 命中已有动效 |
| 详情页文档 | `effects/<category>/<id>.md`（`getEffect` 直接拼这个路径，缺文件就是空白页） |
| `schemaVersion` | 当前为 `1`；删除/重命名字段才允许提升 |

### 22.2 字段允许的形式（工作台会扁平化）

- 文本字段：`string` / `number` / `boolean`、字符串数组，或带 `name|title|label|text|desc|note|summary|file|value` 之一的对象（按此顺序取值）。
- 列表字段（`purpose / notFor / deps`）：必须是数组，逐项扁平化。
- `params[].default`：**只能是基本类型或 null**；对象与数组会被丢弃，UI 上看不到默认值。
- `preview / previewUsage`：字符串，或含 `file|path|src|name|preview` 之一的对象。
- `tested`：布尔值或对象；推荐对象形式（`tsc / render / status / note`）以保留追溯信息。

### 22.3 提交前必跑（两条都 PASS 才能提交/推送）

```bash
node tests/validate-library.mjs        # 知识库内部完整性（id 唯一、交叉引用、文档存在、计数）
node tests/checks/validate-compat.mjs  # 工作台兼容性（字段形式、路径约定、统计漂移）
```

### 22.4 版本与变更流程

1. 只新增字段 → 保持 `schemaVersion: 1`，`version` 升 minor。
2. 删除或重命名字段（`effects` / `categories` / `rules.file` / `cases.file`）→ 先在 `docs/KNOWLEDGE-COMPAT.md` 登记迁移方式，再提 `schemaVersion`，并在 `PROGRESS.md` 写迁移步骤。
3. 不得擅自修改 `server/` 与 `studio/` 代码；需要工作台配合时写进 `references/workbench-integration.md` 的「待工作台配合」小节。

### 22.5 已知差异（不阻断，但需知悉）

- `categories.paper` 是 `{name, desc}` 对象，其它 13 个分类是字符串。**用户 2026-11-29 决定：保持现有结构，不做破坏性修改**；后续新增分类统一用 `{ name, desc }`（与 paper 一致），检查脚本只给提示级 WARN。
- 工作台的 `POST /api/motion/sync` 会写入 `registry.json` 并生成 `status: "draft"`、`intensity: "unknown"`、`purpose: []` 的草稿条目，与 KNOWLEDGE-COMPAT.md §1.2「原始 registry.json 只读」冲突。本库的处理：草稿可以存在，但必须补齐（至少 `intensity`、`purpose/notFor`、`effects/<category>/<id>.md`）才能通过 `validate-library.mjs`。
- `registry.tests.validate` 等自由文本里的历史数字（1429 / 29）不会自动跟随，新版本一律在 `tests.compat` 里写实测结果。

### 22.6 本次核查结论（2026-11-29）

- 已修正 3 处统计漂移：`audio.status` empty → partial、`soundPolicy.withAudioRecommendation` 29 → 34、`feedback.rulesTotal` 81 → 89。
- 保留 1 处 WARN：`categories.paper` 对象形式。
- 未修改工作台任何代码；冲突与建议见 `references/workbench-integration.md` §13。

## 22. 工作台兼容规范（0.6.0 起，必读）

工作台（AI Motion Studio）通过 `server/src/motion.js` 读取本库，只消费 `registry.json` 与若干路径约定。
契约的唯一权威来源是 `D:\AI-Motion-Studio\docs\KNOWLEDGE-COMPAT.md`（v1.0）；本库侧的落地物是
`schemas/registry.schema.json`（结构）与 `tests/checks/validate-compat.mjs`（自动检查）。

### 22.1 不可破坏的接口

| 接口 | 约定 |
|---|---|
| `registry.effects[]` | 数组；每项必须有 `id / name / category / component / exportName / summary / purpose / notFor / params / intensity / license / source / tested` |
| `registry.categories` | 字典，值是显示名（字符串或 `{name, desc}`）；`effects[].category` 必须命中键名 |
| `registry.rules[].file` | 必须是 `rules/*.md`，且文件真实存在 |
| `registry.cases[].file` | 必须是 `cases/...`，且文件真实存在 |
| `registry.combinations[].file` | 必须是 `combinations/*.json`，可解析且 `layers[].effect` 命中已有动效 |
| 详情页文档 | `effects/<category>/<id>.md`（`getEffect` 直接拼这个路径，缺文件就是空白页） |
| `schemaVersion` | 当前为 `1`；删除/重命名字段才允许提升 |

### 22.2 字段允许的形式（工作台会扁平化）

- 文本字段：`string` / `number` / `boolean`、字符串数组，或带 `name|title|label|text|desc|note|summary|file|value` 之一的对象（按此顺序取值）。
- 列表字段（`purpose / notFor / deps`）：必须是数组，逐项扁平化。
- `params[].default`：**只能是基本类型或 null**；对象与数组会被丢弃，UI 上看不到默认值。
- `preview / previewUsage`：字符串，或含 `file|path|src|name|preview` 之一的对象。
- `tested`：布尔值或对象；推荐对象形式（`tsc / render / status / note`）以保留追溯信息。

### 22.3 提交前必跑（两条都 PASS 才能提交/推送）

```bash
node tests/validate-library.mjs        # 知识库内部完整性（id 唯一、交叉引用、文档存在、计数）
node tests/checks/validate-compat.mjs  # 工作台兼容性（字段形式、路径约定、统计漂移）
```

### 22.4 版本与变更流程

1. 只新增字段 → 保持 `schemaVersion: 1`，`version` 升 minor。
2. 删除或重命名字段（`effects` / `categories` / `rules.file` / `cases.file`）→ 先在 `docs/KNOWLEDGE-COMPAT.md` 登记迁移方式，再提 `schemaVersion`，并在 `PROGRESS.md` 写迁移步骤。
3. 不得擅自修改 `server/` 与 `studio/` 代码；需要工作台配合时写进 `references/workbench-integration.md` 的「待工作台配合」小节。

### 22.5 已知差异（不阻断，但需知悉）

- `categories.paper` 是 `{name, desc}` 对象，其它 13 个分类是字符串。**用户 2026-11-29 决定：保持现有结构，不做破坏性修改**；后续新增分类统一用 `{ name, desc }`（与 paper 一致），检查脚本只给提示级 WARN。
- 工作台的 `POST /api/motion/sync` 会写入 `registry.json` 并生成 `status: "draft"`、`intensity: "unknown"`、`purpose: []` 的草稿条目，与 KNOWLEDGE-COMPAT.md §1.2「原始 registry.json 只读」冲突。本库的处理：草稿可以存在，但必须补齐（至少 `intensity`、`purpose/notFor`、`effects/<category>/<id>.md`）才能通过 `validate-library.mjs`。
- `registry.tests.validate` 等自由文本里的历史数字（1429 / 29）不会自动跟随，新版本一律在 `tests.compat` 里写实测结果。

### 22.6 本次核查结论（2026-11-29）

- 已修正 3 处统计漂移：`audio.status` empty → partial、`soundPolicy.withAudioRecommendation` 29 → 34、`feedback.rulesTotal` 81 → 89。
- 保留 1 处 WARN：`categories.paper` 对象形式。
- 未修改工作台任何代码；冲突与建议见 `references/workbench-integration.md` §13。


### 22.7 分工与发布门禁（0.6.1，用户 2026-11-29 定）

- **正式知识库只由知识库维护 AI 写**；工作台原则上只读，不反写 `registry.json`。
- 工作台侧新动效先进 `staging/` 待入库目录，审核通过才进 `components/` 与 `registry.effects`（CMP-20 校验隔离）。
- 统计数字不写死：跑完校验看 `reports/library-latest.json`、`reports/compat-latest.json`。
- **发布门禁**：`npm run check`（= `node tests/validate-library.mjs` + `node tests/checks/validate-compat.mjs`）必须双 PASS；缺 `ajv` 时 compat 以退出码 2 报红，`skipped` 不算通过。
- `schemaVersion` 保持 `1`。
- 分类格式：现有 13 个字符串分类不动；**新增分类统一 `{ name, desc }`**（与 `paper` 一致）。
