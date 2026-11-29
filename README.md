# motion-library · 动画创作知识库

个人动画创作知识库：**动效组件 + 设计规范 + 正反案例 + 音频资源 + 规则账本 + 可执行检查**。
供 AI Motion Studio 在分镜与制作阶段检索调用，也可直接作为 Remotion 工程使用。

- 版本：**0.6.0**（2026-11-29）
- 组件：**34** 个 `.tsx` · 动效说明 **34** 份 · 预览图 **41** 张（34 组件 + 7 组合）
- 规则：**89** 条编号（11 份规范，其中 4 条已合并为别名）
- 案例：好 **3** · 坏 **9**（全部 `derived`，无编造的真实成片）
- 组合：**4** 个方案（全部实渲染 MP4，`tested.status: passed`）
- 音频：**9** 个分类 · 动效音频推荐 **29** 条 · 音画组合蓝图 **4** 个（`assets` 为空，尚无素材）
- 检查：画面 **13** 项（CHK-A01~A13）· 音频库 **301** 项静态校验 · 全库 **1454** 项

## 目录结构

```
motion-library/
├─ HANDOVER.md            跨 AI 交接说明（接手第一个读）
├─ PROGRESS.md            版本 / 进度 / 待测试 / 待确认
├─ AGENTS.md              长期维护契约（AI 读这份）
├─ SKILL.md               检索 / 选型 / 验收技能
├─ README.md              本文件
├─ CHANGELOG.md           版本记录
├─ registry.json          唯一索引（动效 / 规则 / 案例 / 组合 / 音频）
├─ theme.ts               视觉系统单一来源
├─ components/            34 个动效组件（.tsx）
├─ data/                  确定性数据（如天文位置）
├─ effects/<分类>/        34 份动效说明（用途 / 参数 / 节奏 / 组合）
├─ previews/              34 张真实渲染预览 + combinations/ + usage/
├─ rules/                 11 份设计规范 + 89 条编号
├─ cases/good|bad/        3 优秀 + 9 错误案例 + 模板
├─ feedback/              规则账本（来源分级）与待确认提案
├─ combinations/          4 个多组件组合方案
├─ audio/                 音频索引 / 动效音频推荐 / 音画组合 / 分析工具
├─ references/            来源登记、工作台集成说明、视频复刻规范、音频库说明
├─ tests/preview/         独立 Remotion 预览工程（网格 + 单组件）
├─ tests/checks/          分镜质量检查脚本（CHK-A01~A13）
└─ projects/focus-kinetic/ 原 GitHub 上的 FocusKinetic 工程（归档保留）
```

## 收录标准

一个动效只有同时满足下列条件才进库：

1. 说得出**它解决什么表达问题**（不是"好看"）；
2. 有明确的**不适用场景**（`notFor`）；
3. 参数可改，且默认值可用；
4. 本机 `tsc` 通过、`remotion still` 能出画面；
5. 有真实渲染的预览图；
6. 记录来源与许可。

## 选型规则（摘要）

1. 先写这句镜头要表达什么，再选组件（`ES-01`）。
2. 按 `registry.json` 检索，**不读整个组件库**（`ES-06`）。
3. 用 `notFor` 排除，再按 `ES-02` 九项权重排序。
4. 一次只用 1 个主动效；`medium` 强度单镜头 ≤ 2 个（`ES-03`）。
5. 没有合适的动效就**不用**，静态构图也是选项（`ES-04`）。

每个动效除名称与视觉特征外，还记录：`solves`（解决什么表达问题）、`knowledge`（适合什么知识内容）、`stage`（视频阶段）、`notFor`、`combos`（可组合）、`conflicts`（易冲突）、`duration`、`intensity`、`paramRanges`、`beatFit`、`deps`、`renderCost`。

## 规范（rules/）

| 文件 | 编号 | 内容 |
|---|---|---|
| `visual-communication.md` | VC-01~08 | 单知识点、焦点唯一、图文分工、分阶段、静音可读、简化不丢参数、文字不承担解说、复杂结构拆解 |
| `composition.md` | CP-01~06 | 三层结构、留白、安全区、焦点竞争（别名）、画幅、方向留白 |
| `typography.md` | TY-01~08 | 密度、阅读时间、字号阶梯、讲完即弱化、公式分段、不遮挡、中英混排、阈值可调 |
| `motion.md` | MO-01~08 | 缓动、预备跟随、连续性、次要动作、机械正确、禁 PPT 式、强度预算（别名）、帧确定性 |
| `camera.md` | CM-01~05 | 镜头为内容服务、运镜幅度、放大可追溯、切镜点、安全区（别名） |
| `color.md` | CL-01~05 | 单一来源、对比度、强调色占比、语义色、深底描边 |
| `transitions.md` | TR-01~05 | 转场只做衔接、时长、方向一致、不遮知识点（别名）、重转场门槛 |
| `audio-sync.md` | AS-01~10 | 事件对齐、重拍落点、不为卡点牺牲逻辑、幅度上限、全音效下的呼吸点、入库标准、响度与真峰值、循环与淡入淡出、许可证、音画偏移 |
| `effect-selection.md` | ES-01~06 | 表达目的优先、排序权重、强度预算、允许为空、组合主次、检索成本 |
| `quality-check.md` | QC-01~20 | 组件验收、自动检查、视觉模型、人工审核、编号对照 |

**4 条已合并为别名**：`CP-04 → VC-02`、`MO-07 → ES-03`、`TR-04 → TY-06`、`CM-05 → CP-03`。编号保留以兼容既有引用，判定以主规则为准。

## 音频资源（audio/）

**默认全音效**：制作的视频默认都配声音，34 个动效全部有推荐音频，没有默认静音项。

| 文件 | 作用 |
|---|---|
| `index.json` | 9 分类（转场/机械/碰撞/科技/粒子/提示/环境/音乐/音画组合）、响度标准、命名规则、`assets[]` |
| `links.json` | 34 个动效的推荐音频分类、偏移、条件与禁用场景 |
| `combinations.json` | 4 个音画组合蓝图（3 通用 + 1 专项），`auditStatus: spec` |
| `schema.json` / `_template.json` | 条目 Schema 与入库模板 |

```bash
node tests/audio/analyze.mjs <file> --json                              # 格式 / 响度 / BPM / 拍点
node tests/audio/ingest.mjs <file> --category transition --license CC0   # dry-run
node tests/checks/validate-audio.mjs                                    # 静态校验
```

响度口径：-16 LUFS / ≤ -1 dBTP / 音效峰值 -6 dBFS 为**默认目标，可调**（`AS-07`）；旁白参数当前预留不启用。
**`assets` 为空是真实状态**：尚未收到可入库音频，不编造条目。

## 案例库（cases/）

- 优秀：`gear-ratio-explainer`(G-01)、`orbit-season-explainer`(G-02)、`graphic-match-transition`(G-03)
- 错误：信息过载、焦点竞争、文字密度、PPT 式动画、特效堆叠、运动不连续、机械原理错误、卡点破坏逻辑、风格不统一

**全部标为 `derived`（由规范推演）**，不是真实成片的观察记录。真实案例需要素材到位后按 `cases/_template.md` 补 `observed`。

## 规则账本（feedback/）

`approved-rules.json` 里的 `approved` 只表示**已写入规范库**，**不等于用户逐条确认**。
每条带 `sourceType`：

| sourceType | 含义 | 当前条数 |
|---|---|---|
| `user-brief` | 由用户任务书原文推出 | 42 |
| `user-confirmed` | 用户明确确认 | **0** |
| `ai-proposal` | AI 自提提案 | 22（含 AS-05 ~ AS-10；另有 8 条在 `pending-rules.json`） |
| `video-specific` | 仅适用某视频 | 0 |

不得把 `user-brief` 说成"用户已确认"。

## 命令

```bash
# 索引与交叉引用（≠ 质量检查）
node tests/validate-library.mjs

# 分镜质量检查（自动层）
node tests/checks/run-checks.mjs tests/checks/sample-storyboard.json

# 类型检查 / 预览 / 成片
cd tests/preview
pnpm exec tsc --noEmit
pnpm exec remotion still src/index.tsx Preview out/grid.png --frame=150
pnpm exec remotion render src/index.tsx Preview out/preview.mp4
```

## GitHub 同步

- 远程 `main` 原有 FocusKinetic 工程，已归档到 `projects/focus-kinetic/`（保留历史）。
- 本地库内容作为一次正式变更提交在 `integrate/v0.4.0` 分支上。
- **未经确认不推送**；推送前先看 `CHANGELOG.md` 的变更清单。

## 兼容性

- `registry.json` 保持 `schemaVersion: 1`，`effects[]` 原有字段不变，新字段只增不改。
- 组件导出名与 props 未做破坏性修改。
- 工作台若启用严格 schema 校验，需放开新增顶层字段。

## 许可

知识与代码为本项目原创，MIT。第三方参考仅登记在 `references/sources.md`，不复制其资产。
