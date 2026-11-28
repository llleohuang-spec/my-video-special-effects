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
| K-02 | `components/Formula.tsx:38` | 使用 `dangerouslySetInnerHTML` 注入 KaTeX `renderToString` 结果 | 当前 `latex` 由开发者提供，风险低；若 `latex` 来自不可信输入，存在 XSS 面 | 保持现状，但在调用侧限制 `latex` 来源；或在 `trust:false` 下使用 KaTeX 默认转义 |

两项均为**只读检查发现**，本次未改动组件源码。需要修复时单独提一次变更（K-01 是零风险替换，K-02 需评估 KaTeX 输出）。
