# 立体书展开

- **ID**：`popup-book`
- **分类**：纸艺（`paper`）
- **组件**：`components/PopUpBook.tsx` → `PopUpBook`
- **版本**：1.0.0
- **来源**：复刻自 `nolangz/popup-book-constraints` @ `2663a5e` 的 `src/scene.js`（cover / standee / rise）
- **许可证**：上游未声明许可证（All rights reserved）；组件为本项目重写实现，未复制上游代码

## 用途

封面绕书脊立起，多层纸 standee 依次从平躺立起，把“层层叠加的约束”做成可看见的物理动作。

适合：
- 多条件、多维度、多层次的递进关系（每拉一条，多一层）
- “从平面到立体”的概念转折
- 需要用一个动作概括全篇主题的开场或收尾

不适合：
- 单一概念的简单说明（一层就够，不必开书）
- 已经用了大幅镜头运动又叠开书（两个主运动打架）
- 竖屏且层数 > 5（底层会被字压住）

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `layers` | string[] | — | 每层标签，从下往上 |
| `open` | number | 自动 | 封面 0–1 进度；不传按帧自动播放 |
| `startFrame` | number | 0 | 起始帧 |
| `coverFrames` | number | 24 | 封面打开帧数 |
| `layerStagger` | number | 7 | 相邻两层立起的帧间隔 |
| `layerFrames` | number | 18 | 每层立起帧数 |
| `overshoot` | number | 1 | back 曲线过冲幅度 |
| `perspective` | number | 1600 | 3D 透视距离（px） |
| `width` / `height` | number | 1180 / 720 | 书本尺寸 |
| `paperColor` / `coverColor` / `accentColor` / `inkColor` | string | theme | 颜色只能取 theme |

## 节奏

- 推荐时长：1.5–4 秒（`layerStagger` × 层数 + `layerFrames`）
- 运动强度：medium
- 运动曲线：封面 `out(cubic)`，立层 `out(back(1.7))`
- 卡点：每层立起落点可卡一个拍点；**不要每层都卡**，按语义分 2–3 组
- 机位：开书期间镜头不动，立完再推（先动作，后镜头）

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在 `tests/preview` 实渲染静帧
- 预览：`previews/popup-book.png`
