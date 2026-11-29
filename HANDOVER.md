# 交接说明（HANDOVER）

> 给**下一个接手这个知识库的 AI**。读完这一份 + `PROGRESS.md` + `AGENTS.md`，你就能直接干活，不需要旧对话。
> 版本：0.6.1 ｜ 更新：2026-11-29 ｜ 语言：中文（代码标识、专有名词保留英文）

---

## 1. 这是什么

`motion-library` 是一个**给 AI 用的动画创作知识库**：它把"什么时候该用哪个动效、为什么这样动、哪里容易出错"写成可检索的结构化资源，同时提供**能直接跑的 Remotion 组件**和**自动校验脚本**。

- 仓库：https://github.com/llleohuang-spec/my-video-special-effects
- 本地：`D:\AI-Motion-Studio\motion-library`
- 当前规模：34 个动效组件 / 89 条设计规则 / 15 个案例 / 7 个组合镜头（4 通用 + 3 专项）/ 13 项画面检查 + 音频库工具链（9 分类、34 条动效音频推荐、默认全音效，`assets` 2 条受限索引）

**它不是**：工作台、时间轴编辑器、卡点系统、模型 API 服务。这些在别的仓库，不要在这里实现。

---

## 2. 你的职责边界

| 做 | 不做 |
|---|---|
| 维护 `rules/` `cases/` `components/` `audio/` `combinations/` `registry.json` | 改 AI Motion Studio 工作台代码 |
| 复刻参考视频里的动效并参数化 | 开发前后端、模型接口、时间轴、卡点功能 |
| 用 ffmpeg / Remotion 做分析、渲染、比对 | 把整段成片当组件播放 |
| 跑校验、更新索引、写文档、提本地提交 | 未经确认强推、删别人的东西、改全局画风 |

---

## 3. 必读顺序（不要跳）

1. `PROGRESS.md` —— 现在到哪一步、什么没做完
2. `AGENTS.md` —— 长期维护规范（12 节，含各类资源处理口径）
3. `SKILL.md` —— 如何被调用、什么场景选什么动效
4. `registry.json` —— 机器可读总索引（动效 / 规则 / 案例 / 组合 / 音频）
5. `references/workbench-integration.md` —— 别的系统怎么接入
6. `references/video-replication.md` —— 视频复刻流程
7. `references/audio-library.md` —— 音频库字段与分析工具
8. `rules/*.md` —— 需要具体判据时按 `registry.rules[].codes` 查

---

## 4. 技术环境

| 项 | 值 |
|---|---|
| Node | `C:\ziwei-tools\node\node.exe`（v26，**不在 PATH**，命令要全路径或前置 PATH） |
| Git | Git for Windows 2.56，凭据管理器 GCM 2.9.1 |
| ffmpeg / ffprobe | 5.x（分析、抽帧、响度、BPM） |
| Remotion | 4.0.x（`tests/preview/` 下独立工程） |
| TypeScript | 5.9.x |
| 平台 | Windows 11 |

沙箱（Linux）里也有 node + ffmpeg，可以在沙箱做分析与渲染，再同步回 `D:\`。

---

## 5. 常用命令

```powershell
# 全库静态校验（改完任何索引都要跑）
C:\ziwei-tools\node\node.exe tests\validate-library.mjs

# 画面检查（13 项）
C:\ziwei-tools\node\node.exe tests\checks\run-checks.mjs tests\checks\sample-storyboard.json

# 音频库校验
C:\ziwei-tools\node\node.exe tests\checks\validate-audio.mjs

# 类型检查
cd tests\preview
C:\ziwei-tools\node\node.exe .\node_modules\typescript\bin\tsc --noEmit -p tsconfig.json

# 渲染静帧 / 视频
cd tests\preview
C:\ziwei-tools\node\node.exe .\node_modules\@remotion\cli\remotion-cli.js still src/index.tsx Preview out\grid.png --frame=150 --bundle-cache=false
C:\ziwei-tools\node\node.exe .\node_modules\@remotion\cli\remotion-cli.js render src/index.tsx ComboGearRatio out\combo.mp4 --bundle-cache=false

# 音频分析 / 入库
C:\ziwei-tools\node\node.exe tests\audio\analyze.mjs <file> --json
C:\ziwei-tools\node\node.exe tests\audio\ingest.mjs <file> --category transition --license CC0
```

**注意**：设备侧单次工具调用约 29 秒上限，长渲染要拆成多次或后台启动再轮询。

---

## 5.1 已确认的口径（2026-11-29 用户确认，改前先看这里）

| 事项 | 结论 |
|---|---|
| 音频分类 | 保留 9 个，后续按素材在分类内扩展变体；新增分类需同步 `registry.audio.categories` 与校验脚本 |
| 响度 | **-16 LUFS / ≤ -1 dBTP / 音效 -6 dBFS 是默认目标，可调**；偏离写明理由 |
| 旁白 | 当前不做人声配音，旁白与旁白下 BGM(-26 LUFS) 仅预留 |
| 默认音效 | **默认全音效**：制作的视频默认都配声音，34 个动效全部有推荐，没有默认静音项；确需留白时写在条目里并说明理由 |
| AS-06~AS-10 | 暂时保持 `ai-proposal` 状态，等真实视频效果再确认 |
| 空资源 | 音频 `assets=[]`、复刻 0 个、视觉/人工审核 `pending` —— 如实保留，**不许造资源凑数** |
| 组合分层 | `scope: general`（跨主题可复用，优先积累）/ `specific`（学科专项） |

## 6. 资源入库流程

### 6.1 参考视频 → 动效组件

1. 抽帧与镜头切分（`ffmpeg -vf "select='gt(scene,0.3)'"` 或每 2 帧抽一张）
2. 标出**可复用的独立动效**及其时间段
3. 查 `registry.json` 是否已有相同/相似组件（**先复用，不重复开发**）
4. 用 Remotion / SVG / Canvas 复刻，参数全部外置
5. 横屏 1920×1080 与竖屏 1080×1920 都要能跑
6. 渲染预览 + 与参考做帧差/SSIM 比对，**差异要写在文档里**
7. 补 `effects/<id>.md`、`components/<Name>.tsx`、`registry.json`、预览图、`previews/`

### 6.2 音频 → 音频库

```bash
node tests/audio/analyze.mjs <file> --json        # 先看数值
node tests/audio/ingest.mjs <file> --category <id> --license <type>   # dry-run 看条目
node tests/audio/ingest.mjs <file> --category <id> --license <type> --write
node tests/checks/validate-audio.mjs
```

编号、响度、循环、许可证细则见 `rules/audio-sync.md` AS-06 ~ AS-10。

### 6.3 经验 → 规则

- 有长期价值 → 先写进 `feedback/pending-rules.json`（`status: "pending"`），**用户确认后**才进 `rules/` 正文
- `sourceType` 只能是 `user-brief` / `user-confirmed` / `ai-proposal` / `video-specific`
- 案例必须标 `observed`（真实看过）或 `derived`（规范推演），**不得把推演写成观察**

---

## 7. 质量门槛（不许含糊）

| 层 | 判据 | 谁能判 |
|---|---|---|
| 程序检查 | `validate-library.mjs` / `validate-audio.mjs` / `run-checks.mjs` / `tsc` 全绿 | 脚本 |
| 视觉检查 | 渲染静帧与原片对比、布局不溢出、对比度达标 | 视觉模型 |
| 人工审核 | 节奏、审美、信息密度 | 用户 |

**跑不了就写 `pending` + 阻塞原因**，不要写"通过"。区分「程序检查通过」「视觉质量通过」「人工审核通过」三种表述。

---

## 8. Git 规范

- 分支：`main` 为发布线，改动走 `feature/*` 或 `integrate/*`
- 合并用 merge，**保留双方历史**；禁止 `--force`、禁止 rebase 已推送的历史
- 推送前：`git fetch` 看远程是否有新提交；有冲突先报告，不要覆盖
- 大文件（>2 MB 视频/音频）不进仓库，放 `D:\AI-Motion-Studio\_kb_handoff\`
- **上传前扫一遍**：`.env`、token、密钥、`.pem`、私人路径、完整私人项目
- 提交信息：`type(scope): 中文说明`，type ∈ feat / fix / docs / test / refactor

---

## 9. 禁止事项

1. 不上传 API 密钥、私人资料、敏感配置
2. 不上传无权再分发的音乐/视频/图片
3. 不把参考视频当组件播放，不把整片封装成不可编辑资源
4. 不伪造测试结果、用户确认记录、观察结论
5. 不为目录完整而造空文件
6. 不擅自改全局主题色（`theme.ts` 的 `accent` 需用户批准）
7. 不重复开发已有组件
8. 不为"看起来完整"生成虚假音频条目、虚假复刻或虚假测试结果
8. 不在交接文件里写任何密钥或认证信息

---

## 10. 跨工具兼容

本知识库只依赖**文件 + 标准命令**，不绑定任何模型供应商或专有工具：

- 文本：UTF-8、Markdown、JSON
- 命令：`node`、`git`、`ffmpeg`、`ffprobe`（Windows PowerShell 与 bash 都能跑）
- 视觉分析：任何能读图的模型都可以；没有视觉能力时，退化为"渲染静帧 + 人工确认"，并在报告里标注

已按 OpenCode / Codex / Claude Code / MiniMax Code 的通用能力编写：读文件、跑命令、写文件、看图片。

---

## 11. 接手第一天先做什么

```powershell
cd D:\AI-Motion-Studio\motion-library
git status
git log --oneline -5
C:\ziwei-tools\node\node.exe tests\validate-library.mjs
C:\ziwei-tools\node\node.exe tests\checks\validate-audio.mjs
```

全部通过 → 打开 `PROGRESS.md` 的「下一步」，从第一条未完成项开始。
有失败 → 先修失败项，不要往上叠新功能。


## 工作台兼容与发布门禁（0.6.1）

- 契约文档：`D:\AI-Motion-Studio\docs\KNOWLEDGE-COMPAT.md` v1.1；本库实现：`schemas/registry.schema.json` + `tests/checks/validate-compat.mjs`。
- 发布前必跑 `npm run check`（`validate-library` + `validate-compat`），双 PASS 才能提交/推送；缺 `ajv` 时 compat 以退出码 `2` 报红（`skipped` 不算通过）。
- 统计数字自动生成：`reports/library-latest.json`、`reports/compat-latest.json`（gitignore）。
- 分工：正式库只由知识库维护 AI 写；工作台只读，新动效先进 `staging/`，审核后才入库。
- `schemaVersion` 保持 `1`；现有 13 个字符串分类不动，新增分类统一 `{ name, desc }`。
