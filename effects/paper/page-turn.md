# 纸张翻页

- **ID**：`page-turn`
- **分类**：纸艺（`paper`）
- **组件**：`components/PageTurn.tsx` → `PageTurn`
- **版本**：1.0.0
- **来源**：复刻自 `nolangz/popup-book-constraints` @ `2663a5e` 的 `src/scene.js`（`TR.pagePos` / `TR.pageTilt`）
- **许可证**：上游未声明许可证（All rights reserved）；组件为本项目重写实现

## 用途

纸页绕书脊翻转 180°，带抬升、投影与落页回弹，用来做“翻篇”这个动作本身。

适合：
- 章节、阶段、版本的切换（一页一件事）
- “之前 / 之后”的对比（翻过去就是新状态）
- 逐条展开的清单（翻一页多一条）

不适合：
- 快速蒙太奇（3 帧内切完的镜头用 `wipe` / `scene-cut` 更快）
- 没有前后关系的两个静态画面（翻页会暗示因果）
- 竖屏且字号很小（翻页过程中文字不可读）

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `pages` | string[] | — | 页码标签，至少 2 页 |
| `startFrame` | number | 0 | 起始帧 |
| `framesPerPage` | number | 26 | 每翻一页帧数 |
| `direction` | `rtl` \| `ltr` | `rtl` | 翻页方向 |
| `lift` | number | 34 | 翻页时抬起高度（px） |
| `shadow` | number | 0.55 | 书脊阴影强度 0–1 |
| `landBounce` | number | 6 | 落页回弹幅度（px） |
| `perspective` | number | 1900 | 3D 透视距离 |
| `width` / `height` | number | 1180 / 740 | 书本尺寸 |
| `paperColor` / `inkColor` / `accentColor` | string | theme | 颜色取 theme |

## 节奏

- 推荐时长：0.7–1.2 秒/页（`framesPerPage` 21–36 @ 30fps）
- 运动强度：medium
- 运动曲线：`inOut(cubic)`；落地后 0.1 秒内小幅回弹
- 卡点：落页那一下是重拍；**只有落页卡拍**，翻起不卡
- 连续翻多页时，页间隔不能小于 12 帧，否则读不出页数

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在 `tests/preview` 实渲染静帧（frame=150 已落页）
- 预览：`previews/page-turn.png`
