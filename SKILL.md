---
name: motion-library
description: 从个人动效库中选择、组合、应用并验收已验证的 Remotion 组件与设计规范，避免随机堆叠特效；含规则库、案例库、音效与背景音乐资源、参考视频复刻流程与规则升级流程。
version: 0.6.1
updated: 2026-11-29
---

# 动效库使用技能

## 何时使用

- 需要给一个镜头挑选动效，但不确定用哪个组件。
- 需要复用之前项目里已经验证过的组件。
- 需要判断某个动效是否适合当前知识点。
- 需要检查成片是否违反文字密度、构图、连续性等设计规范。
- 需要把一条新的创作意见沉淀为可执行规范。
- 需要给动效配音效、背景音乐，或查"这个动作该不该有声音"。
- 需要从参考视频里复刻一个动效入库。
- 换了一个 AI 接手，需要知道现在做到哪、下一步做什么。

## 步骤

### 1. 写清表达目的（一句话，动词开头）

例如"说明两级齿轮的转速比"、"解释四季为什么不是离太阳远近"。写不出来就说明这一镜还没想清楚，先别选组件。

### 2. 读索引，不读全库

`registry.json` 每个动效都带 `solves`（解决什么表达问题）、`knowledge`（适合什么知识）、`stage`（视频阶段）、`notFor`、`combos`、`conflicts`、`paramRanges`、`beatFit`、`renderCost`。先看这几个字段，**不要打开 .tsx 源码**。

读 `registry.json` 中与当前镜头相关的条目（`summary` / `purpose` / `notFor` / `params` / `intensity` / `duration` / `tested`）。
不要一次性把整个 registry 或所有组件源码发给模型。单次建议 ≤ 8 条索引、≤ 2 个组件源码。

### 3. 按用途筛选

先排除命中 `notFor` 的，再在剩下的里面按 `rules/effect-selection.md` 的权重比较：
内容适配 → 知识准确 → 风格一致 → 运动连续 → 节奏 → 音乐适配 → 技术兼容 → 复用成本 → 渲染性能。

### 4. 控制强度

- `low`：文字、标注、读数，可叠加（同屏文字类 ≤ 2 组）。
- `medium`：镜头、变形、粒子、转场，单镜头 ≤ 2 个。
- `high`：不要在一句话的时间里连续使用。
- 没有合适动效时，明确说"库里没有合适的"，不要硬套（`ES-04`）。

### 5. 应用

- 界面操作：动效库 → 选择条目 → 选择项目 → 复制组件。
- 接口：`POST /api/motion/apply { projectId, effectId }`。
- 复制后按 `params` 在镜头里填写参数；组件不会自动改分镜。
- 颜色/字号只能取 `theme.ts`，不硬编码。

### 6. 逐条对照规范

按镜头类型挑相关规则文件，至少检查：

| 关注点 | 规则文件 | 关键编号 |
|---|---|---|
| 信息是否过载 | `rules/visual-communication.md` | VC-01、VC-02 |
| 文字是否读得完 | `rules/typography.md` | TY-01、TY-02 |
| 构图是否失衡 | `rules/composition.md` | CP-02、CP-03 |
| 运动是否连续 | `rules/motion.md` | MO-03、MO-06 |
| 机械/科学是否正确 | `rules/motion.md` | MO-05 |
| 转场是否必要 | `rules/transitions.md` | TR-01 |
| 是否卡点过度 | `rules/audio-sync.md` | AS-03 |
| 配色是否统一 | `rules/color.md` | CL-01 |

### 7. 查案例

- 想确认"什么算好"：`cases/good/`（G-01 齿轮传动比、G-02 公转与四季、G-03 图形匹配转场）。
- 想避免"常见错误"：`cases/bad/`（B-01 信息过载 … B-09 风格不统一）。
- 案例中的参数是**示意值**，复用时按实际镜头重算。

### 8. 记录

使用后写入 `effect_usage`（界面自动记录）。新增或修改组件后运行 `POST /api/motion/sync` 把新组件登记为草稿，补充用途与参数后再标记为已验证。

### 9. 验收

1. 有分镜 JSON → 跑 `node tests/checks/run-checks.mjs <file>`，FAIL 必须修。
2. 没有分镜 → 至少跑 `node tests/validate-library.mjs`，并说明「只做了索引校验」。
3. 线上一律按 `rules/quality-check.md` 的三层清单打勾；没跑过的写 `pending`。

```bat
cd tests/preview
pnpm exec tsc --noEmit
pnpm exec remotion still src/index.tsx Preview out/grid.png --frame=150
```

```bat
cd ..
node tests\validate-library.mjs
```

未跑过的项目在 `tested` 里写 `pending` 并说明原因，**不得**写 `passed`。

## 音频：什么时候加声音

1. 先查 `audio/links.json` 里该动效的 `recommend`。**默认全音效**：34 个动效全部有推荐声音，`silence` 均为 `false`；只有未来确需留白才会标 `true` 并写明理由。
2. 有推荐时，`recommend[0].category` 给出音频分类，`offsetFrames` 是相对画面关键帧的偏移（负 = 提前）。
3. 从 `audio/index.json` 的 `assets` 里按分类取文件；**`assets` 为空表示还没有素材**，此时只能写"待补音频"，不能编造文件名。
4. 响度按 `AS-07`：**-16 LUFS / ≤ -1 dBTP / 音效 -6 dBFS 是默认目标，可调**（按视频类型与听感调整，不削波、不盖住关键信息）；旁白相关参数当前不启用。
5. 同一镜头只允许一个主动效发声；第二个起压到 -6 dB 以下，靠电平分层而不是靠静音。
6. 已登记的音频编号**不得复用**；新素材先 `node tests/audio/analyze.mjs <file> --json` 再入库。

组合方案（组件 + 音频 + 偏移 + 混音）见 `audio/combinations.json`；`auditStatus: spec` 表示只有规范、没有实测音频。

**组合分层**：每个组合带 `scope`。`general` 是可跨主题复用的表达方法，**优先用、优先积累**；`specific` 是特定学科专项。选型时先看有没有 `general` 能覆盖。

## 视频：复刻参考片段

1. `ffprobe` 拿真实参数，`ffmpeg select='gt(scene,0.3)'` 切镜头、`fps=5` 抽运动帧。
2. 先查 `registry.json` 有没有相同/相似组件——**能复用不新写**。
3. 逐项记录图形、配色、路径、缓动、时长、镜头、材质、转场、节奏，参数全部外置。
4. 组件只用 `useCurrentFrame()`，颜色取 `theme.ts`，横屏 1920×1080 与竖屏 1080×1920 都要能跑。
5. 渲染后用 SSIM / 帧差与原片比对，差异写进 `effects/<id>.md`；没比对写 `pending`。
6. 完整流程见 `references/video-replication.md`。

## 交接与进度

- 换 AI 接手：先读 `HANDOVER.md`（职责、环境、命令、禁止事项），再读 `PROGRESS.md`（版本、已完成、未完成、待测试、待确认）。
- 每次维护完成后**同时**更新 `registry.json`、`CHANGELOG.md`、`PROGRESS.md`。
- 中断时保留代码、分析结果、测试数据与待办，别让下一个 AI 重新分析。
- 兼容 OpenCode / Codex / Claude Code / MiniMax Code：只依赖文件与 `node`/`git`/`ffmpeg`，不绑定模型供应商。

## 规则升级（当用户提出修改意见时）

1. 判断属于：仅本次修改 / 同类型经验 / 通用规范。
2. 通用规范写入 `feedback/pending-rules.json`，附理由、触发场景、待确认问题。
3. 用户确认后：移入 `feedback/approved-rules.json`，在 `rules/*.md` 补正文，递增版本号，记 `CHANGELOG.md`。
4. 未确认的条目**不得**作为强制规范执行。

## 禁止

- 不要把参考视频、截图、GIF 直接当成组件使用。
- 不要在未渲染验证的情况下把条目标记为 `tested`。
- 不要为了"看起来热闹"同时开 3 个以上中高强度动效。
- 不要在没有许可证说明的情况下把外部素材加入 `components/`。
- 不要为了卡点让机械运动突变转速或反向。
- 不要硬编码颜色、字号、绝对路径。
- 不要在 `audio/assets` 为空时编造音频条目或文件名。
- 不要上传无权再分发的音乐、影视原声、平台音效。
- 不要在交接文件、索引、注释里写 API 密钥或认证信息。
- 不要把混合音轨（人声+音乐+音效）拆成"独立音效"登记。

## 相关文件

- `HANDOVER.md` — 跨 AI 交接说明（接手第一个读）
- `PROGRESS.md` — 版本、进度、待测试、待确认
- `AGENTS.md` — 长期维护契约（必读）
- `rules/` — 11 份设计规范、89 条编号（含 `audio-sync.md` AS-01 ~ AS-10）
- `cases/` — 好/坏案例（全部 `derived`）
- `audio/` — 音频索引、动效音频推荐、音画组合、分析与入库工具
- `feedback/` — 规则状态
- `references/integration-notes.md` — 与工作台的索引契约
- `references/workbench-integration.md` — 一页版接入说明
- `references/video-replication.md` — 参考视频复刻规范
- `references/audio-library.md` — 音频库字段与工具说明

## 关于「好看」

- 一个镜头只能有一个知识点（`VC-01`）和一个主动效（`ES-03`）。
- 文字只写"是什么 / 意义 / 关系"，不写解说（`VC-07`）。
- 复杂结构必须拆：整体 → 逐个标注 → 放大剖视 → 回到整体（`VC-08`）。
- 允许不用动效（`ES-04`）。静态构图 + 一次聚焦，比堆三个特效清楚。

## 工作台兼容（0.6.0 起）

- 契约：`docs/KNOWLEDGE-COMPAT.md` v1.0；本库实现：`schemas/registry.schema.json` + `tests/checks/validate-compat.mjs`。
- 新增动效 / 分类 / 组合 / 音频 / 规则时：只允许**新增**字段；文本字段可以是字符串、数字、布尔、字符串数组，或含 `name|title|label|text|desc|note|summary|file|value` 的对象。
- `params[].default` 只能是基本类型或 null（对象/数组会被工作台丢弃）。
- 详情页文档路径固定为 `effects/<category>/<id>.md`，缺文件工作台会渲染空白。
- 提交前两条命令都要 PASS：`node tests/validate-library.mjs`、`node tests/checks/validate-compat.mjs`。
- 删除或重命名字段前，先在 `docs/KNOWLEDGE-COMPAT.md` 登记并升 `schemaVersion`；不改工作台代码。

## 工作台兼容（0.6.0 起）

- 契约：`docs/KNOWLEDGE-COMPAT.md` v1.0；本库实现：`schemas/registry.schema.json` + `tests/checks/validate-compat.mjs`。
- 新增动效 / 分类 / 组合 / 音频 / 规则时：只允许**新增**字段；文本字段可以是字符串、数字、布尔、字符串数组，或含 `name|title|label|text|desc|note|summary|file|value` 的对象。
- `params[].default` 只能是基本类型或 null（对象/数组会被工作台丢弃）。
- 详情页文档路径固定为 `effects/<category>/<id>.md`，缺文件工作台会渲染空白。
- 提交前两条命令都要 PASS：`node tests/validate-library.mjs`、`node tests/checks/validate-compat.mjs`。
- 删除或重命名字段前，先在 `docs/KNOWLEDGE-COMPAT.md` 登记并升 `schemaVersion`；不改工作台代码。

## 工作台兼容（0.6.0 起）

- 契约：`docs/KNOWLEDGE-COMPAT.md` v1.0；本库实现：`schemas/registry.schema.json` + `tests/checks/validate-compat.mjs`。
- 新增动效 / 分类 / 组合 / 音频 / 规则时：只允许**新增**字段；文本字段可以是字符串、数字、布尔、字符串数组，或含 `name|title|label|text|desc|note|summary|file|value` 的对象。
- `params[].default` 只能是基本类型或 null（对象/数组会被工作台丢弃）。
- 详情页文档路径固定为 `effects/<category>/<id>.md`，缺文件工作台会渲染空白。
- 提交前两条命令都要 PASS：`node tests/validate-library.mjs`、`node tests/checks/validate-compat.mjs`。
- 删除或重命名字段前，先在 `docs/KNOWLEDGE-COMPAT.md` 登记并升 `schemaVersion`；不改工作台代码。


### 门禁与分工（0.6.1）

- 正式库只由知识库维护 AI 写；工作台只读，新动效先进 `staging/`，审核后才进 `components/` 与 `registry.effects`。
- 发布前跑 `npm run check`：`validate-library` + `validate-compat` 双 PASS；缺 `ajv` 时 compat 以退出码 2 报红，`skipped` 不算通过。
- 统计看 `reports/*.json`，文档不写死数字。
- 新增分类统一 `{ name, desc }`；`schemaVersion` 保持 `1`。
