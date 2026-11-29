# 变更记录

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循语义化版本。

> 说明：0.3.0 之前的版本没有单独的 CHANGELOG 文件。下面的 0.2.x 条目是 2026-11-29 依据 `registry.json` 的 `version`/`updatedAt` 与文件时间戳**追溯补记**的，只记录当时可核实的状态，不补写未记录的过程。


## [0.6.1] - 2026-11-29

工作台兼容层：JSON Schema + 自动兼容性检查落地，统计改为自动生成，并修正统计漂移。

### 新增

- `schemas/registry.schema.json`：JSON Schema 2020-12，描述工作台可消费的 registry 结构（文本字段三种形式、`params[].default` 只允许基本类型或 `null`、预览路径取值顺序、`tested` 两种形式、路径前缀、`schemaVersion: 1`）。
- `tests/checks/validate-compat.mjs`：CMP-00 ~ CMP-20 兼容性编码 + 完整 Schema 校验；缺 `ajv` 时以退出码 `2` 报红，不承认 `skipped`。
- `package.json`：`npm run check` 同时跑两条校验；devDependency `ajv`。
- `staging/`：工作台侧新动效的待入库区（CMP-20 校验隔离，见 `staging/README.md`）。

### 变更

- 统计改为自动生成：两个校验脚本分别写 `reports/library-latest.json`、`reports/compat-latest.json`（已 gitignore），文档不再写死检查数量。
- `registry.indices` 增加 `schemas`、`compatCheck`、`staging`。

### 修复

- 统计漂移：`registry.audio.status` empty → partial、`soundPolicy.withAudioRecommendation` 29 → 34、`feedback.rulesTotal` 81 → 89。
- Schema 首版漏 `null` 分支：`previewUsage: null`（34 个动效）会被判失败，已在 `text` / `previewPath` 补 `null`。

### 已知限制

- `categories.paper` 保持 `{name, desc}` 对象形式（用户 2026-11-29 决定：不做破坏性修改），后续新增分类统一用该格式。
- 上游 `popup-book-constraints` 无 LICENSE，三个 WAV 未入库；工程源码仅本地归档。

## [0.6.0] - 2026-11-29

纸艺与定格：复刻 nolangz/popup-book-constraints（立体书 / 纸张翻页 / 折叠 / 拉条 / 定格质感）。

### 新增

- **组件（5）**：`PopUpBook`（封面绕书脊立起 + 多层 standee 逐层升起）、`PageTurn`（抬升 → 翻转 → 落页回弹）、`FoldPop`（手风琴折线展开 / 绕底边立片）、`PullTab`（滑出 → 标签扬 → 勾选）、`StopMotion`（握持节奏 / 逐帧抖动 / 边缘沸腾 / 纸纹 / 曝光闪烁 / 暗角）
- **规则**：`rules/paper-craft.md`，PC-01 ~ PC-08（一镜一个纸张动作、先动作后镜头、纸层要有前后差、只有落点卡拍…），规则编号 81 → **89**（11 份文件）
- **案例**：G-04 立体书五层展开、G-05 翻页 + 拉条序列、B-10 纸层同时塔陷（12 → **15**）
- **组合**：`combo-popup-reveal`（通用）、`combo-paper-sequence`（通用）、`combo-constraint-pull`（专项），组合 4 → **7**（通用 4 + 专项 3），三个新组合均已实渲染 MP4（240 / 300 / 420 帧）
- **音频**：`audio/index.json` 收入 2 条受限索引（`sfx-paper-foley`、`bgm-music-box`，`path: null`、`redistributable: false`）；`audio/links.json` 补 5 条音画推荐（29 → **34**，全库无默认静音项）
- **归档**：`projects/popup-book-constraints/`（main @ `2663a5e`，27 个文件 / 2.3 MB，含 `ARCHIVE-NOTE.md`；因上游无 LICENSE，`assets/audio/` 未入库）
- **预览**：`previews/{popup-book,page-turn,fold-pop,pull-tab,stop-motion}.png` + `previews/combinations/*.png|.mp4`

### 测试

- `hyperframes check`（0.8.64）：exit 0，lint 0 / runtime 0 / layout 125 帧 0 issue
- `hyperframes render`：459 帧 / 12 fps / 1920×1080 / 38.25 s / H.264 + AAC
- `tsc --noEmit`：0 error；5 个组件静帧 + 3 个组组合镜头实渲染通过
- `node tests/validate-library.mjs`：PASS，1684 项检查 / 0 失败 / 0 警告

### 已知限制

- `stop-motion` 的 `boil > 0` / `grain > 0` 在 1080p 长片渲染时会使 Remotion 浏览器进程崩溃（静帧不受影响），组合镜头已置 0
- 上游**无许可证**（All rights reserved），任何对外使用前需向作者取得授权；字体未逐个下载授权文件核对

## [0.5.1] - 2026-11-29

口径修正：**默认全音效**（用户 2026-11-29 明确「制作的视频默认都是全音效」）。

### 变更

- `audio/links.json`：`safe-area`、`beam-inset` 由「默认静音」改为「默认全音效」并补推荐条目（`ui-prompt` 0 帧 / `tech` -2 帧）；删除 `silenceNote` / `allowOptional`；29 个动效全部有推荐声音，`counts.silenceByDefault` 由 2 改为 **0**
- `rules/audio-sync.md`：`AS-05` 由「静音段留白」改为「**全音效下的呼吸点**」——靠 -18 ~ -24 dB 电平分层制造呼吸，不靠关声音
- `rules/quality-check.md`、`feedback/approved-rules.json`：AS-05 标题同步
- `audio/README.md`、`README.md`、`HANDOVER.md`、`SKILL.md`、`AGENTS.md`、`PROGRESS.md`、`references/audio-library.md`、`references/workbench-integration.md`：所有「默认静音」结论改为「默认全音效」
- `registry.json` / `audio/index.json`：新增 `soundPolicy`（`default: full-sfx`、`silenceByDefault: 0`）；`feedback` 计数校正为 total 64 / active 60 / merged 4 / user-brief 42 / ai-proposal 22 / userConfirmed 0
- `CHANGELOG.md`：撤掉误标的「用户拍板」表述，改为「用户明确」；删除 0.4.0 段里重复插入的确认块
- 版本号 0.5.0 → **0.5.1**

### 测试

- `node tests/validate-library.mjs` → **1454 项检查 / 0 失败 / 0 警告 / RESULT: PASS**
- `node tests/checks/validate-audio.mjs` → **301 项检查 / 0 失败 / 5 警告 / RESULT: PASS**（5 条为真实状态：音频库为空 + 4 个音画组合无实测音频）
- `node tests/checks/run-checks.mjs` 正例 PASS
- `tsc --noEmit` → 0 error
- 全库检索「默认静音」「用户拍板」→ 仅剩否定表述（「无默认静音项」等），无残留结论

### 未完成

- 本版**未推送** GitHub（用户要求）；远程 `main` 仍为 `b6a8222`（v0.5.0）
- 音频库 `assets` 为空、参考视频复刻 0 个，等真实素材

## [0.5.0] - 2026-11-29

音频资源库、参考视频复刻规范、跨 AI 交接文档。

### 新增

- `audio/`：`index.json`（9 分类 + 响度标准 + 命名规则）、`schema.json`、`_template.json`、`README.md`
- `audio/links.json`：29 个动效逐个给出音频推荐（**全部有推荐，无默认静音项**）
- `audio/combinations.json`：4 个音画组合蓝图（切点 whoosh、齿轮运转、色块盖章、BGM 卡点），`auditStatus: spec`
- `tests/audio/analyze.mjs`：容器/时长/采样率/声道/比特率/峰值/RMS/LUFS/真峰值/BPM/拍点/静音段/能量段落
- `tests/audio/ingest.mjs`：dry-run 生成条目，`--write` 写索引（sha256 去重、编号冲突拦截、未知分类拒绝）
- `tests/audio/make-fixture.mjs`：生成 120 BPM 点击轨与 440 Hz 正弦，用于验证分析工具
- `tests/checks/validate-audio.mjs`：292 项静态校验
- `references/video-replication.md`：参考视频动效复刻规范（抽帧、切分、分析维度、实现约束、SSIM 比对、诚实边界）
- `references/audio-library.md`：音频库字段说明、分析算法与限制、响度标准、动效关联用法
- `HANDOVER.md`：跨 AI 交接说明（职责、必读顺序、环境、命令、入库流程、质量门、Git 规范、禁止事项、跨工具兼容）
- `PROGRESS.md`：版本、已完成、进行中、未完成、待测试、待确认、实测记录、下一步

### 变更

- `rules/audio-sync.md` 新增 **AS-06 ~ AS-10**：音频入库标准、响度与真峰值、循环与淡入淡出、许可证与可再分发、音画关联与偏移（规则编号 76 → **81**）
- `registry.json` 升至 0.5.0：新增 `audio` 段（索引路径、9 分类、工具链）、`tests.audio`、规则计数更新
- `tests/validate-library.mjs` 增加音频段、links 覆盖、音画组合引用、交接文档存在性校验
- `AGENTS.md` 新增 §17 音频资源维护、§18 视频动效复刻、§19 跨 AI 交接、§20 工具矩阵
- `SKILL.md` 新增「音频：什么时候加声音」「视频：复刻参考片段」「交接与进度」三节
- `references/workbench-integration.md` 增加音频接入与复刻接入说明
- `README.md` 同步 0.5.0 计数与音频/交接入口；修正组合 `tested.status` 描述（4 个均为 `passed`）

### 测试

- `node tests/validate-library.mjs` → 见提交说明（含音频段）
- `node tests/checks/validate-audio.mjs` → **301 项检查 / 0 失败 / 5 条真实警告 / RESULT: PASS**
- 音频分析工具用合成素材验证：120 BPM 点击轨 → BPM 119.2（误差 0.7%，±1 内）；440 Hz 正弦 → 判定「无节奏」（`rhythmProminence 0.001`）
- 已知限制：BPM 由 onset 自相关估计，自由速度/弱鼓点置信度低；LUFS 对 < 1 秒音效不稳定，以峰值为准

### 已确认口径（2026-11-29 用户明确）

- 音频 9 个分类保留，后续按素材在分类内扩展变体
- 响度 **-16 LUFS / ≤ -1 dBTP / 音效 -6 dBFS 为「默认目标、可调」**，不作强制固定值（`AS-07` 等级由「强制」改为「默认目标（可调）」）
- 旁白与「旁白下 BGM -26 LUFS」标为 `reserved`，当前不启用
- **默认全音效**（用户 2026-11-29 明确「制作的视频默认都是全音效」）：29 个动效全部配声音，`safe-area` / `beam-inset` 不再默认静音；`AS-05` 由「静音段留白」改为「全音效下的呼吸点」，靠电平分层而非静音制造节奏
- AS-06 ~ AS-10 保持 `ai-proposal` 状态（`feedback/approved-rules.json` 追加 5 条，`userConfirmed` 仍为 0）
- 组合分层：`combinations/*.json` 与 `audio/combinations.json` 增加 `scope: general|specific`（组合 2 通用 + 2 专项；音画 3 通用 + 1 专项），`registry.combinationScope` 记录分层
- 音频空库、复刻 0 个、视觉/人工审核 `pending` 如实保留，不生成虚假资源

### 未完成

- 音频库 `assets` 为空（无素材）、参考视频复刻 0 个（无素材）
- v0.5.0 已推送（`b6a8222`）；本轮「默认全音效」口径调整**未推送**

## [0.4.0] - 2026-11-29

### 新增

- **10 个动效组件**（29 个总数）：`SceneCut`、`SpringText`、`RingText`、`SplitEcho`、`BoxedKeyword`、`Spotlight`、`LightSweep`、`MapRoute`、`AudioBars`、`Linkage`。
  - 其中 6 个来自 FocusKinetic 工程的可复用语法（转场壳、逐字弹簧、环形文字、错位重影、色块关键词、聚光焦点），按知识库接口重写为独立可配置组件。
  - 4 个为新增能力：材质扫光（lighting）、地图路线（maps）、频谱柱（audio-reactive）、四杆机构（mechanical），补齐三个空分类。
- `effects/` 10 份说明，每份含：解决什么表达问题、适合的知识内容、视频阶段、不适用场景、参数与可调范围、节奏与卡点、可组合 / 易冲突、依赖与渲染成本。
- `tests/checks/`：分镜质量检查脚本 `run-checks.mjs`（CHK-A01~A13）+ `sample-storyboard.json` + `fixtures/bad-storyboard.json`（负例）。
- `rules/quality-check.md` 重写为三层（自动 / 视觉模型 / 人工），新增编号对照表。
- 新规则：`VC-07 文字不承担解说`、`VC-08 复杂结构必须拆解`、`TY-08 阈值可调，知识优先`。
- `registry.json` 每个动效补齐 `solves / knowledge / stage / combos / conflicts / paramRanges / renderCost`。

### 变更

- 4 条规则合并为别名：`CP-04 → VC-02`、`MO-07 → ES-03`、`TR-04 → TY-06`、`CM-05 → CP-03`（编号保留，判定以主规则为准）。
- `feedback/approved-rules.json` 增加 `sourceType` 分级：`user-brief` / `user-confirmed` / `ai-proposal` / `video-specific`。**当前 `user-confirmed` 为 0 条**——此前把任务书推演说成"已确认"的表述已更正。
- 远程仓库 FocusKinetic 工程归档到 `projects/focus-kinetic/`，保留原有 Git 历史。

### 修复

- `components/Gear.tsx`、`components/Particles.tsx` 默认颜色改取 `theme.palette.*`（K-01，输出一致）。
- `components/Formula.tsx` 显式 `trust: false`、`maxExpand: 1000`（K-02，不改变正常公式渲染）。

### 测试

- `tsc --noEmit`：29 个组件 + 预览工程，0 error。
- `remotion still`：29 格网格 frame=90/150 实渲染；10 个新组件单帧预览实渲染。
- `remotion render`：720 帧 / 1920×1080 / 30fps 成片实渲染，两次哈希一致（帧确定性）。
- `tests/validate-library.mjs`：1346 项检查，0 失败。
- `tests/checks/run-checks.mjs`：正例 0 FAIL；负例 20 项 FAIL 全部命中。

### 未完成

- 4 个组合方案的 `tested.status` 仍为 `pending`（未单独渲染验证）。
- 真实成片的 `observed` 案例：无素材，未建立。
- 远程未推送（等待确认）。

## [0.4.0] - 2026-11-29

### 新增

- **组件 19 → 29**：`SceneCut`（推入+失焦+退场转场壳）、`SpringText`（弹簧逐字）、`RingText`（环形文字+铭牌）、`SplitEcho`（错位重影）、`BoxedKeyword`（色块关键词）、`Spotlight`（聚光焦点）、`LightSweep`（材质扫光）、`MapRoute`（地图路线）、`AudioBars`（确定性频谱）、`Linkage`（四杆机构，两圆交点解析求解）。
- 10 个空分类补齐：`lighting`、`maps`、`audio-reactive` 不再为空，13 个分类全部非空。
- 10 份 `effects/<分类>/<id>.md`，每份含用途、不适用场景、参数表、参数可调范围、节奏与卡点、组合与冲突、依赖与渲染成本。
- `rules/` 新增 VC-07（文字不承担解说）、VC-08（复杂结构必须拆解）、TY-08（阈值可调，知识优先），编号 73 → 76。
- `tests/checks/`：`run-checks.mjs` 实现 CHK-A01~A13 自动检查，附 `sample-storyboard.json`（通过）与 `fixtures/bad-storyboard.json`（20 项命中）。
- `combinations/` 新增物流路线、四杆机构原理两个方案，4 个组合全部实渲染为 MP4。
- `previews/combinations/`：4 张组合镜头静帧。

### 变更

- `registry.json` 0.4.0：动效条目新增 `solves`/`knowledge`/`stage`/`combos`/`conflicts`/`paramRanges`/`renderCost`；新增 `tests.checks`/`tests.combinations`；`schemaVersion` 仍为 1。
- `feedback/approved-rules.json`：`approved` 语义收窄为「已写入规范库」，每条新增 `sourceType`/`confirmedByUser`/`confirmedAt`；`user-confirmed` 现为 0 条。
- 4 条重复规则标为别名：`CP-04 → VC-02`、`MO-07 → ES-03`、`TR-04 → TY-06`、`CM-05 → CP-03`。
- `rules/quality-check.md` 重写为三层（自动 / 视觉模型 / 人工），并保留 QC-10~QC-20 旧编号对照。
- `references/integration-notes.md` 新增 §7 工作台集成说明（11 小节）。
- `AGENTS.md` 新增 §16「组件是 SVG 片段还是 HTML」。

### 修复

- `components/Gear.tsx`：三处硬编码色值改为 `theme.palette.*`（`CL-01`）。
- `components/Particles.tsx`：默认色值改为 `theme.palette.ink`。
- `components/Formula.tsx`：显式写出 `trust: false`、`maxExpand: 1000`，KaTeX 输出未变。
- `theme.ts`：新增 `accentInk: "#A8481F"`（5.34:1）专用于浅底文字，`accent #C4552D`（4.11:1）保留给色块、描边与图形；`OrbitSystem` 季节标注文字改用 `accentInk`（22px，原 4.11:1 不达 4.5:1）。

### 仓库

- FocusKinetic 工程整体归档至 `projects/focus-kinetic/`（`git mv` 保留历史），根目录回归纯知识库结构。
- 整合分支 `integrate/v0.4.0`，**未推送远程**。

### 验证

- `tsc --noEmit` 退出码 0（29 组件 / Remotion 4.0.547 / React 19.3.1 / TypeScript 5.9.3）。
- `node tests/validate-library.mjs`：29 动效 / 76 规则 / 12 案例 / 4 组合 / 1362 检查 / 0 失败 / 0 警告。
- 4 个组合视频：1920×1080 / 30fps / 300·420·360·450 帧；同代码二次渲染 sha256 一致（`e5f16da7…`、`29f702ea…`）。
- `Preview` 720 帧成片：1920×1080 / 30fps / 24.0s。

### 已知限制

- 组合镜头只做了静帧目视 + 成片渲染，未逐帧审阅起止极值。
- 视觉模型层与人工审核层未执行，标 `pending`。
- `accent #C4552D` 作文字色为 4.11:1，已通过新增 `accentInk` 解决；`accent` 本身未改，画风不变。

## [0.3.0] - 2026-11-29

### 新增

- `AGENTS.md`：长期维护契约（角色、目录归属、输入归类、规则生命周期、质量门、Git 规则、兼容性、禁止事项）。
- `rules/`：10 份可执行设计规范，共 73 条规则编号（其中 `quality-check.md` 的 QC 项以表格组织，`feedback/approved-rules.json` 汇总为 56 条状态记录）。
  - `visual-communication.md`（VC-01~06）
  - `composition.md`（CP-01~06）
  - `typography.md`（TY-01~07）
  - `motion.md`（MO-01~08）
  - `camera.md`（CM-01~05）
  - `color.md`（CL-01~05）
  - `transitions.md`（TR-01~05）
  - `audio-sync.md`（AS-01~05）
  - `effect-selection.md`（ES-01~06）
  - `quality-check.md`（QC-01~20）
- `cases/`：案例库说明、案例模板、3 个优秀案例（G-01~03）、9 个错误案例（B-01~09）。
- `feedback/`：`approved-rules.json`（56 条已确认规则摘要）、`pending-rules.json`（8 条待确认提案）。
- `combinations/`：2 个组合方案（齿轮传动比、公转与四季），状态 `pending`。
- `references/`：`sources.md`（来源与许可证策略）、`integration-notes.md`（与工作台的索引契约与迁移说明）。
- `tests/validate-library.mjs`：索引与交叉引用校验脚本。

### 变更

- `registry.json` 升级到 `0.3.0`：新增可选顶层字段 `rules[]`、`cases[]`、`combinations[]`、`feedback`、`indices`；`tests` 增加 `rules` 与 `validate` 状态。`schemaVersion` 仍为 `1`，`effects[]` 结构与 19 个条目**未改动**。
- `SKILL.md` 重写为完整的检索—选型—应用—验收—规则升级流程。
- `README.md` 补充规范库、案例库、反馈库与维护流程说明。

### 兼容性

- 索引格式向后兼容（新增字段均为可选）。若工作台启用严格 schema 校验，需放开新增顶层字段，详见 `references/integration-notes.md`。
- 未修改任何组件源码，未改动 `theme.ts`。

### 未验证 / 待办

- `combinations/` 两个组合方案未单独渲染验证，`tested.status = pending`。
- `cases/` 目前全部为 `derived`（规范推演），真实成片案例待用户提供素材。
- `lighting`、`maps`、`audio-reactive` 三个分类仍为空。

## [0.2.1] - 2026-11-28

### 变更（追溯补记）

- `registry.json` 更新至 `0.2.1`（`updatedAt` 2026-11-28T15:12:35Z）：19 个组件全部标记 `tested.tsc=true`、`tested.render=true`，预览图 19 张。
- 组件与 effect 文档结构定稿：`components/` 19 个 `.tsx`、`effects/<分类>/*.md` 19 份、`previews/*.png` 19 张。

## [0.2.0] - 2026-11-27 至 2026-11-28

### 新增（追溯补记）

- `tests/preview` 独立 Remotion 预览工程（Remotion 4.0.547 / React 19.3.1 / TypeScript 5.9.3）。
- `theme.ts` 视觉系统单一来源（配色、字体、字号阶梯、安全区 6%）。
- 组件覆盖：文字、标注、变形、转场、粒子、镜头、机械、科学示意、数据、工具。

## [0.1.0] - 初始

### 新增（追溯补记）

- 仓库初始化：`README.md`、`SKILL.md`、`registry.json`（`schemaVersion: 1`）。
