# 与 AI Motion Studio 工作台的集成说明

> 本文档供工作台开发方（AI 或人）参考。**知识库不修改工作台核心代码**，只描述双方需要遵守的契约。

## 1. 索引契约（registry.json v1）

工作台通过 HTTP 读取动效库时，使用以下字段（均为 v1 已存在字段，本次未改动语义）：

| 字段 | 类型 | 用途 |
|---|---|---|
| `effects[].id` | string | 唯一标识，勿改 |
| `effects[].purpose` / `notFor` | string[] | 检索与排除 |
| `effects[].params` | `{name,type,default,desc}[]` | 生成参数表单 |
| `effects[].intensity` | `low\|medium\|high\|none` | 强度预算 |
| `effects[].duration` | `[min,max]` 秒 | 时长校验 |
| `effects[].tested` | `{tsc,render,frame,note,source}` | 验收状态 |
| `effects[].component` / `exportName` | string | 复制组件路径 |

## 2. 本次新增的可选字段（向后兼容）

v0.3.0 在顶层新增：

- `rules[]`：规则索引（`code`、`title`、`file`、`level`、`status`）。
- `cases[]`：案例索引（`id`、`type`、`title`、`file`、`rules[]`）。
- `combinations[]`：组合方案（`id`、`name`、`file`、`components[]`）。
- `feedback`：`{approved, pending, policy}` 指向规则状态文件。
- `indices`：目录映射。
- `tests.rules` / `tests.validate`：规范与校验脚本状态。

**兼容性**：旧读取器会忽略未知顶层字段，无需改动即可继续工作。若工作台做了严格的 schema 校验（`additionalProperties: false`），需要放开这三个字段——这是唯一需要工作台配合的点。

## 3. 建议的接口（工作台实现）

```
GET  /api/motion/recommend?text=<表达目的>&limit=5   # 已有
GET  /api/motion/rules?scope=<scope>                 # 新增：返回 rules[] 摘要
GET  /api/motion/cases?rule=TY-01                    # 新增：按规则查案例
POST /api/motion/feedback                            # 新增：提交 pending 规则
```

`recommend` 的检索逻辑应遵循 `rules/effect-selection.md` 的 5 步流程；`feedback` 只写 `feedback/pending-rules.json`，不得直接改 `rules/*.md`。

## 4. 版本与迁移

- 索引格式版本：`schemaVersion: 1`（不变）。
- 知识库版本：`0.3.0`。
- 迁移：无需数据迁移；仅在 schema 校验处放开新增字段。

## 5. 不做的事

- 不修改工作台源码、不引入新的运行时依赖。
- 不把预览图 base64 内联进索引（体积）。
- 不在索引里写绝对路径（统一用仓库相对路径）。

## 6. 已知问题（2026-11-29 静态检查，未修改代码）

| 编号 | 位置 | 问题 | 影响 | 建议 |
|---|---|---|---|---|
| K-01 | `components/Gear.tsx:40,41,51`、`components/Particles.tsx:38` | 默认参数里硬编码了 `#D9D3C8`、`#23211E`、`#FFFFFF`，与 `theme.palette.line/ink/surface` 取值相同 | 违反 `CL-01`；若将来改主题色，这几处不会跟随 | 改为 `theme.palette.*` 引用（视觉输出完全一致，属安全改动） |
| K-03 | `theme.ts` `accent: #C4552D` | 强调色在浅底 `#F7F5F0` 上对比度 **4.11:1**，低于 WCAG AA 的 4.5:1 | 用 accent 做正文色时不合格（做色块底、描边、图形不受影响） | 正文用 `ink`，accent 只做图形与色块；需要橙色文字时改用更深一档 |
| K-03 | `theme.ts` palette | accent 作文字色 4.11:1 低于 4.5:1 | **已修复（0.4.0）**：新增 `accentInk #A8481F`（5.34:1）专用于浅底文字，`accent` 仅用于色块/描边/图形动效，画风未变；`muted #8C857B` 3.35:1 仅限 ≥24px | 已回归：tsc 0 error、1362 项校验 0 失败、网格与组合镜头复渲正常 |
| K-02 | `components/Formula.tsx:38` | 使用 `dangerouslySetInnerHTML` 注入 KaTeX `renderToString` 结果 | 当前 `latex` 由开发者提供，风险低；若 `latex` 来自不可信输入，存在 XSS 面 | 保持现状，但在调用侧限制 `latex` 来源；或在 `trust:false` 下使用 KaTeX 默认转义 |

两项均为**只读检查发现**，本次未改动组件源码。需要修复时单独提一次变更（K-01 是零风险替换，K-02 需评估 KaTeX 输出）。

## 7. 工作台集成说明（给负责 AI Motion Studio 的开发 AI）

**边界**：本库只提供资产、规范与检查；不修改工作台核心代码。

### 7.1 读取知识库与版本

```js
const registry = JSON.parse(fs.readFileSync("D:/AI-Motion-Studio/motion-library/registry.json", "utf8"));
if (registry.schemaVersion !== 1) throw new Error("不支持的索引版本");
const version = registry.version; // 记录到成片元数据里
```

启动时只读 `registry.json`（约 45 KB），**不要**遍历 `components/` 或读全部 `effects/*.md`。

### 7.2 加载全局制作规范

- 全局无条件生效：`rules/visual-communication.md`、`composition.md`、`color.md`、`motion.md`。
- 按题材加载：科普/机械 → `mechanical.md` 相关动效 + `rules/effect-selection.md`；音乐 → `audio-sync.md`。
- 规范正文合计约 30 KB，建议按需读取而非全量注入。

### 7.3 按主题检索规则

1. 从 `registry.cases[]` 找同题材案例（`relatedRules` 给出相关规则编号）。
2. 用 `registry.rules[].codes` 反查所属文件，只读该文件。
3. 规则编号是稳定主键，`mergedInto` 指向的别名以主规则为准。

### 7.4 检索与调用动效

```js
const candidates = registry.effects.filter(e =>
  e.stage.includes(stage) &&                 // 阶段匹配
  e.knowledge.some(k => topic.includes(k)) && // 知识内容匹配
  !e.notFor.some(n => context.includes(n))    // 排除不适用
);
```

排序用 `rules/effect-selection.md` 的九项权重（表达贴合度 > 信息量 > 强度 > 时长 > 组合成本 > …）。
**一次只选一个主动效**；`medium` 强度单镜头 ≤ 2 个。

### 7.5 分镜阶段控制信息密度

- 每个镜头写 `knowledgePoint`（唯一），写不出就是镜头该拆。
- 文字条数 ≤ 4、单行 ≤ 14（标题）/ 20（说明）字、≤ 3 行。
- 停留时间 ≥ `字数 ÷ 5 + 0.8` 秒，且 ≥ 1.2 秒。
- 阈值不够用时写 `thresholdOverride: { reason, by }`（`TY-08`）。

### 7.6 执行质量检查

```bash
node tests/checks/run-checks.mjs <storyboard.json>   # 自动层，FAIL 阻断出片
node tests/validate-library.mjs                      # 索引层，只能证明文件完整
```

视觉层与人工层见 `rules/quality-check.md` 第五、六节，**不能由脚本代替**。

### 7.7 记录实际使用的规则与组件版本

成片元数据建议：

```json
{
  "libraryVersion": "0.4.0",
  "effects": [{"id": "gear", "version": "1.0.0"}],
  "rulesApplied": ["VC-01", "TY-02", "ES-03"],
  "checks": {"auto": "passed", "vision": "pending", "human": "pending"}
}
```

### 7.8 保存用户反馈与新经验

- 用户说"以后都这样" → 写 `feedback/approved-rules.json`，`sourceType: "user-confirmed"`。
- 一次性的 → `sourceType: "video-specific"`。
- AI 自己的建议 → `feedback/pending-rules.json`，**不得**直接进正式规范。

### 7.9 同步 GitHub

本地是工作副本；推送前先出变更清单并等确认。远程 `main` 保留 FocusKinetic 历史，库内容在 `integrate/v0.4.0` 分支。

### 7.10 控制 Token 成本

| 做法 | 省在哪 |
|---|---|
| 只读 `registry.json` | 45 KB 代替 29 个组件源码 |
| 用 `notFor` 先排除 | 少读 3–5 个候选的文档 |
| 复用已测组件 | 不重新写动画代码 |
| 允许"不用动效" | 省掉整段实现与调试 |
| 只读相关规范文件 | 30 KB → 单文件 3–5 KB |

### 7.11 已实现 / 待工作台接入

| 能力 | 状态 |
|---|---|
| 索引读取与版本校验 | 库内已提供数据，工作台需接入 |
| 动效检索与排序 | 规则已写死，需工作台实现 |
| 分镜密度检查 | 脚本已可运行（`tests/checks`） |
| 成片元数据记录 | 字段已定义，需工作台写入 |
| 视觉 / 人工验收 | 只能人工，工作台最多提供打勾界面 |
| 自动推送 GitHub | 未实现，且默认禁止 |
