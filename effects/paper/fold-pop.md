# 折叠弹出

- **ID**：`fold-pop`
- **分类**：纸艺（`paper`）
- **组件**：`components/FoldPop.tsx` → `FoldPop`
- **版本**：1.0.0
- **来源**：复刻自 `nolangz/popup-book-constraints` @ `2663a5e` 的 `src/scene.js`（`chain(alpha)` 与 `rise()`）
- **许可证**：上游未声明许可证（All rights reserved）；组件为本项目重写实现

## 用途

手风琴沿折线展开，或纸片绕底边立起。把一个整体拆成“逐片出现”的结构。

适合：
- 时间轴、工序、步骤（一片一步）
- 多方案并列（手风琴张开后彼此可见）
- 需要“从折到展”的过程感（而不是简单的淡入）

不适合：
- 片数 > 8（展开后宽度不够，字会挤）
- 需要同时看图对比细节（展开后每片都窄）
- 竖屏（手风琴纵深方向展开更适合横屏）

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `panels` | {label,color?}[] | — | 每片的标签与强调色 |
| `mode` | `accordion` \| `standee` | `accordion` | 沿 Y 轴折线展开 / 绕 X 轴底边立起 |
| `foldAngle` | number | 52 | 折叠角度（度） |
| `startFrame` | number | 0 | 起始帧 |
| `stagger` | number | 8 | 相邻两片间隔帧 |
| `framesPerPanel` | number | 16 | 每片展开帧数 |
| `panelWidth` / `panelHeight` | number | 240 / 420 | 单片尺寸 |
| `perspective` | number | 1700 | 3D 透视距离 |
| `paperColor` / `inkColor` | string | theme | 颜色取 theme |

## 节奏

- 推荐时长：1–3 秒（`stagger` × 片数）
- 运动强度：medium
- 运动曲线：`out(back(1.35))`（折片落地有轻微过冲）
- 卡点：可每片卡一个拍点（4 片 = 4 拍）；**不要超过 6 片每拍一片**，否则变成闪屏
- 手风琴展开后每片宽度会缩短（`w·cos θ`），**文案要在设计时就按展开后宽度算**

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在 `tests/preview` 实渲染静帧
- 预览：`previews/fold-pop.png`
