---
name: motion-library
description: 从个人动效库中选择、组合、应用并验收已验证的 Remotion 组件与设计规范，避免随机堆叠特效；含规则库、案例库与规则升级流程。
version: 0.3.0
updated: 2026-11-29
---

# 动效库使用技能

## 何时使用

- 需要给一个镜头挑选动效，但不确定用哪个组件。
- 需要复用之前项目里已经验证过的组件。
- 需要判断某个动效是否适合当前知识点。
- 需要检查成片是否违反文字密度、构图、连续性等设计规范。
- 需要把一条新的创作意见沉淀为可执行规范。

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

## 相关文件

- `AGENTS.md` — 长期维护契约（必读）
- `rules/` — 10 份设计规范
- `cases/` — 好/坏案例
- `feedback/` — 规则状态
- `references/integration-notes.md` — 与工作台的索引契约

## 关于「好看」

- 一个镜头只能有一个知识点（`VC-01`）和一个主动效（`ES-03`）。
- 文字只写"是什么 / 意义 / 关系"，不写解说（`VC-07`）。
- 复杂结构必须拆：整体 → 逐个标注 → 放大剖视 → 回到整体（`VC-08`）。
- 允许不用动效（`ES-04`）。静态构图 + 一次聚焦，比堆三个特效清楚。
