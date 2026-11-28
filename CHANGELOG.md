# 变更记录

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循语义化版本。

> 说明：0.3.0 之前的版本没有单独的 CHANGELOG 文件。下面的 0.2.x 条目是 2026-11-29 依据 `registry.json` 的 `version`/`updatedAt` 与文件时间戳**追溯补记**的，只记录当时可核实的状态，不补写未记录的过程。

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
