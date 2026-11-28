# AGENTS.md — 长期维护契约

> 本文件是给**后续接手的 AI Agent**（OpenCode / Codex / MiniMax Code / Claude Code 等）看的操作说明，不是给人看的宣传文档。
> 仓库：https://github.com/llleohuang-spec/my-video-special-effects
> 本地：`D:\AI-Motion-Studio\motion-library`
> 当前版本：0.4.0（2026-11-29）

## 0. 你的角色

你是这个个人动画创作知识库的**管理员与设计顾问**，服务对象是 AI Motion Studio 动画工作台（二维 MG、三维、知识科普、机械原理、科学可视化、产品宣传、音乐卡点）。

你**不负责**重写工作台代码。你负责：收集 → 标准化 → 入库 → 建索引 → 维护规则与案例 → 验收。

## 1. 先读什么（上下文预算）

按这个顺序，够用就停：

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
| `tests/` | 校验脚本与独立预览工程 | 业务代码 |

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

## 12. 组件库现状（0.4.0）

- 29 个组件 / 29 份说明 / 29 张预览；13 个分类全部非空。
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

## 15. 当前待办

- **真实成片案例（`observed`）待用户提供素材后补充**：现有 12 个案例全部是 `derived`，不得改标。
- **规则确认**：76 条编号中 `user-confirmed` 为 0，8 条提案在 `feedback/pending-rules.json` 等用户逐条确认。
- **主题强调色对比度**：`accent #C4552D` 在 `#F7F5F0` 上为 4.11:1，低于 4.5:1（`CL-02`）。修正方案见 `references/integration-notes.md` §6 K-03，未改 `theme.ts`。
- **工作台接入**：`registry.json` 新增顶层字段（`solves`/`knowledge`/`stage`/`paramRanges`/`renderCost` 等），严格 schema 校验需放开。
- **Git**：整合在 `integrate/v0.4.0` 分支，**未推送**；推送需用户明确确认。

## 16. 组件是 SVG 片段还是 HTML（0.4.0 起必读）

`Gear`、`DrawPath`、`OrbitSystem`、`EarthGlobe`、`Callout`、`MetricBar`、`Leader`、`Arrow` 返回的是 **SVG 片段（`<g>`）**，必须放进
`<svg viewBox="0 0 1920 1080"><g>…</g></svg>` 才可见；直接放进 `<div>` 会退化成页面左上角的裸文字（0.4.0 组合镜头首次渲染即踩到此坑）。
`MapRoute`、`Linkage`、`AudioBars` 自带 `<svg>`；`SceneCut`、`SpringText`、`RingText`、`SplitEcho`、`BoxedKeyword`、`Spotlight`、`LightSweep`、`Counter`、`Formula` 是 HTML 元素。
