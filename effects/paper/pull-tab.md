# 拉条机关

- **ID**：`pull-tab`
- **分类**：纸艺（`paper`）
- **组件**：`components/PullTab.tsx` → `PullTab`
- **版本**：1.0.0
- **来源**：复刻自 `nolangz/popup-book-constraints` @ `2663a5e` 的 `src/scene.js`（`TR.tabs`）
- **许可证**：上游未声明许可证（All rights reserved）；组件为本项目重写实现

## 用途

纸片从书里滑出 → 标签扬起 → 勾选落下。把“逐条触发”的动作变成可数的机关。

适合：
- 清单式递进（每拉一条，多一个条件）
- “拉一下才知道”的揭示（信息藏在标签后面）
- 需要物理感的交互暗示（拉、拨、抽）

不适合：
- 超过 5 条（扇形张开后两端会出画）
- 需要同时对比全部条目（标签扬起后彼此遮挡）
- 纯数据图表（用 `metric-bar` / `line-chart` 更直接）

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `tabs` | {label,pullAt?,checkAt?}[] | — | 每条标签与拉出/勾选帧 |
| `startFrame` | number | 0 | 第一条滑出的帧 |
| `tabStep` | number | 4 | 相邻两条间隔帧 |
| `pullDistance` | number | 46 | 拉出距离（px） |
| `tagTilt` | number | -26 | 标签最终仰角（度） |
| `fan` | number | 7 | 扇形张开角（度，中间为 0） |
| `tabLength` | number | 300 | 纸片长度（px） |
| `perspective` | number | 1500 | 3D 透视距离 |
| `paperColor` / `inkColor` / `accentColor` | string | theme | 颜色取 theme |

## 节奏

- 推荐时长：2–6 秒（5 条 × 0.5–1 秒）
- 运动强度：low–medium
- 运动曲线：滑出 `out(cubic)`，标签 `out(back(1.6))`，勾选 `out(back(2.2))`
- 卡点：每次“拉”可以卡一个拍点，但 **3 秒内不要超过 5 次**
- 声画：拉条滑出配 `ui-prompt` 或 `mechanical`，勾选配一声短 `impact`

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在 `tests/preview` 实渲染静帧
- 预览：`previews/pull-tab.png`
