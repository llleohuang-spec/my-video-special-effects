# 变更记录

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循语义化版本。

> 说明：0.3.0 之前的版本没有单独的 CHANGELOG 文件。下面的 0.2.x 条目是 2026-11-29 依据 `registry.json` 的 `version`/`updatedAt` 与文件时间戳**追溯补记**的，只记录当时可核实的状态，不补写未记录的过程。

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
