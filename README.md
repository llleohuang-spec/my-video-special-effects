<<<<<<< HEAD
# AI Motion Studio 个人动效库

本地路径：`D:\AI-Motion-Studio\motion-library`
远程仓库：<https://github.com/llleohuang-spec/my-video-special-effects>
当前版本：**0.3.0**（2026-11-29）

这是一个**自己的**动效资产库：只收录本项目原创、已在真实成片中渲染验证过的组件，或者许可证明确的资源。来源不明的视频、GIF、模板一律不入库。

服务对象：二维 MG 动画、三维动画、知识科普、机械原理、科学可视化、产品宣传、音乐卡点视频。

## 目录结构

```
motion-library/
├─ README.md              # 本文件：库说明与收录标准
├─ AGENTS.md              # 长期维护契约（AI 接手必读）
├─ SKILL.md               # 给 AI Agent 的检索/选型/验收技能
├─ CHANGELOG.md           # 版本变更记录
├─ registry.json          # 唯一索引：动效、规则、案例、组合、测试状态
├─ components/            # 可 import 的 Remotion 组件（19 个 .tsx）
├─ data/                  # 组件依赖的确定性数据（如天文参数）
├─ theme.ts               # 视觉系统单一来源
├─ effects/<分类>/*.md    # 每个动效的人类可读说明（19 份）
├─ previews/              # 组件预览图（真实渲染，不是参考视频截图）
├─ previews/usage/        # 组件在成片中的实际用法截图（git 忽略）
├─ combinations/          # 多组件组合方案（JSON）
├─ references/            # 来源、许可证、与工作台的集成说明
├─ rules/                 # 可执行的设计规范（10 份，73 条）
├─ cases/
│   ├─ good/              # 优秀案例
│   └─ bad/               # 错误案例
├─ feedback/              # 规则状态：已确认 / 待确认
└─ tests/
    ├─ preview/           # 独立 Remotion 预览工程，用于生成预览图
    └─ validate-library.mjs # 索引与交叉引用校验
```

## 收录标准

一个动效要进入 `registry.json`，必须同时满足：

1. **可运行**：在 `tests/preview` 中能通过 TypeScript 检查并真实渲染出图。
2. **确定性**：所有动画由帧驱动，不使用 `Date.now()`、随机数或网络请求。
3. **有用途**：写明适合什么知识表达、不适合什么场景，而不是只写"好看"。
4. **有来源**：注明原创 / 许可证 / 参考来源；参考视频不能直接当作组件。
5. **有节奏建议**：说明能否卡重拍，以及卡点方式。

## 当前规模

| 项目 | 数量 |
|---|---|
| 组件 | 19 |
| 动效说明文档 | 19 |
| 预览图 | 19 |
| 设计规范文件 | 10（73 条规则编号） |
| 优秀案例 | 3 |
| 错误案例 | 9 |
| 组合方案 | 2（待渲染验证） |
| 已确认规则记录 | 56（QC 以表格汇总） |
| 待确认规则提案 | 8 |

分类分布：文字与公式 2、标注与引导 3、变形与路径 2、转场 1、粒子 1、镜头 2、机械 1、科学示意 3、数据 3、工具 1。`lighting`、`maps`、`audio-reactive` 仍为空分类。

## 选型规则（给 AI 用）

- 先按**表达目的**筛选 3–5 个候选，再在其中挑选，禁止全库随机堆叠。
- 同一镜头内的高强度动效不超过 2 个；文字、标注类属于低强度，可以叠加。
- 机械/物理类运动必须保持连续，不允许为了卡点突变转速或方向。
- 科学示意类（公转、地轴、晨昏线）优先保证正确性，节奏服从知识。
- 转场只用于镜头衔接，不替代物体运动。
- 没有匹配的动效时，明确说"库里没有合适的"，不要硬套。

完整流程见 `SKILL.md`，判断依据见 `rules/effect-selection.md`。

## 设计规范

`rules/` 下 10 份文件，每条规则含编号、等级、适用范围、触发条件、处理方法、禁止事项、检查方法、相关案例：

| 文件 | 内容 | 编号 |
|---|---|---|
| `visual-communication.md` | 视觉知识表达 | VC-01~06 |
| `composition.md` | 画面构图 | CP-01~06 |
| `typography.md` | 文字与排版 | TY-01~07 |
| `motion.md` | 运动与动画 | MO-01~08 |
| `camera.md` | 镜头语言 | CM-01~05 |
| `color.md` | 色彩 | CL-01~05 |
| `transitions.md` | 转场 | TR-01~05 |
| `audio-sync.md` | 音乐与音效同步 | AS-01~05 |
| `effect-selection.md` | 智能动效选择 | ES-01~06 |
| `quality-check.md` | 质量检查与验收 | QC-01~20 |

## 案例库

`cases/good/` 收录 3 个优秀案例（齿轮传动比、公转与四季、图形匹配转场），`cases/bad/` 收录 9 个错误案例（信息过载、焦点竞争、文字密度、PPT 式动画、特效堆叠、运动不连续、机械原理错误、卡点破坏逻辑、风格不统一）。

当前全部为 `derived`（规范推演），真实成片案例待用户提供素材后按 `cases/_template.md` 补充。

## 规则升级

新的创作意见先进入 `feedback/pending-rules.json`，经用户确认后移入 `feedback/approved-rules.json` 并写入 `rules/` 正文。未经确认的条目不得作为强制规范执行。

## 预览图生成

```bat
cd D:\AI-Motion-Studio\motion-library\tests\preview
pnpm exec remotion still src/index.tsx Preview out/grid.png --frame=150
```

生成的是 19 个组件的总览网格，用于人工核对组件是否真的渲染正常。

## 校验

```bat
cd D:\AI-Motion-Studio\motion-library
node tests\validate-library.mjs
```

校验内容：JSON 可解析、id 唯一、组件/文档/预览文件存在、规则与案例交叉引用有效、计数一致。

## GitHub 同步

- 默认**只读**：可以查看远程状态，不自动推送。
- `push` 必须由用户在界面上明确确认，接口也要传 `confirm: true`。
- 推送前会先检查工作区是否有未提交修改；有则先本地提交。
- 远程已有内容不会被强制覆盖；拉取使用 `--ff-only`，冲突时停下来报告。

## 与工作台的兼容

`registry.json` 的 `schemaVersion` 仍为 `1`，`effects[]` 结构未变；0.3.0 仅新增可选顶层字段（`rules`、`cases`、`combinations`、`feedback`、`indices`），旧读取器忽略即可。详见 `references/integration-notes.md`。

## 许可

除非单个条目另有说明，库内组件均为本项目原创，采用 MIT 许可。天文参数为教学示意，不用于真实星历计算。
=======
# Focus · Kinetic Typography

Remotion 复刻项目：18 秒 kinetic typography（动态字体）动画，1920x1080 / 30fps / 540 帧。

## 技术栈

- Remotion 4.x + React 19 + TypeScript
- 纯代码合成，不依赖外部素材（图形全部由组件绘制）

## 安装

```bash
npm install
```

## 运行

```bash
npm run dev        # 直接预览渲染
npm run studio     # 打开 Remotion Studio 面板
```

## 渲染

```bash
npm run render     # 输出到 out/focus-kinetic.mp4
npm run still      # 输出单帧静帧
npm run typecheck  # TypeScript 类型检查
```

Windows 下若后台启动 Chrome 失败（路径含空格解析异常），可显式指定浏览器：

```bash
npx remotion render FocusKinetic out/focus-kinetic.mp4 --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"
```

## 结构

```
src/
  index.ts                 入口，注册 Root
  Root.tsx                 Composition 注册（1920x1080, 30fps, 540 帧）
  FocusKinetic.tsx         主时间轴，串联全部 scene
  theme.ts                 配色、字体、缓动常量
  scenes/index.tsx         各镜头实现（开场 / 环形字 / 关键词 / 结尾）
  components/
    SceneShell.tsx         镜头容器与安全边距
    SplitText.tsx          逐字入场动画
    icons.tsx              矢量图标（文件夹、圆盘等）
remotion.config.ts         渲染配置
```

## 说明

- 输出目录 `out/`、依赖目录 `node_modules/` 已被 `.gitignore` 忽略。
- 无任何私有凭证或签名链接写入仓库。
>>>>>>> origin/main

> 远程仓库原有内容（Focus kinetic typography 复刻工程）保留在本目录根下，说明见 [README.remote.md](README.remote.md)。

