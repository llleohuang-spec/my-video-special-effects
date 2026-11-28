# 资源来源与收录记录

## 收录原则

1. **原创优先**：本项目自研组件（`components/` 下 19 个）为第一优先级。
2. **许可证明确**：外部代码必须能追溯到具体许可证（MIT / Apache-2.0 / CC-BY 等），并保留 LICENSE 原文。
3. **参考不等于可用**：只有视频、GIF、截图而没有可运行代码的，登记为 `reference`，不得放入 `components/`，也不得在 `registry.json` 中标 `tested`。
4. **来源不明一律不入库**：包括无法确认作者的 CodePen 片段、搬运的 Lottie 文件。

## 研究来源清单

以下站点用于**学习与选型参考**，不是自动授权来源。任何代码进入本库前都要单独核实许可证。

| 站点 | 用途 | 授权注意 |
|---|---|---|
| https://github.com/vibe-motion | Remotion 动效与 skills 组织 | 逐个仓库看 LICENSE |
| https://github.com/vibe-motion/skills | 动效技能集合 | 同上 |
| https://github.com/vibe-motion/remotion-code-motion-explainer | 代码化动效讲解范式 | 同上 |
| https://github.com/remotion-dev/skills | Remotion 官方技能 | MIT（以仓库为准） |
| https://codepen.io/ | 交互动效片段 | 默认无授权，仅可"看思路重写" |
| https://www.shadertoy.com/ | 着色器效果 | 多为 CC BY-NC-SA，商用需确认 |
| https://threejs.org/examples/ | Three.js 示例 | MIT |
| https://lottiefiles.com/ | Lottie 动画 | 分免费/付费授权，需逐个确认 |
| https://www.behance.net/ | 视觉参考 | 仅参考，不可下载素材 |

## 收录记录

| 日期 | 资源 | 类型 | 处理 | 备注 |
|---|---|---|---|---|
| 2026-11-28 | 本项目 19 个自研组件 | component | 已入库 | 见 `registry.json` |
| — | 外部资源 | — | 暂无 | 待用户提供具体链接后按 `AGENTS.md` 流程入库 |

## 待补

- 外部资源的许可证原文归档目录（建议 `references/licenses/<id>.txt`），当前为空。
- 参考视频/截图的时间码与出处记录（`cases/` 中 `observed` 案例使用）。
