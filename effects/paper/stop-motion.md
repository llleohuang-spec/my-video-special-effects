# 定格质感

- **ID**：`stop-motion`
- **分类**：纸艺（`paper`）
- **组件**：`components/StopMotion.tsx` → `StopMotion`（附 `heldFrame()` 工具函数）
- **版本**：1.0.0
- **来源**：复刻自 `nolangz/popup-book-constraints` @ `2663a5e` 的 `src/handmade.js`（GLOBAL HANDMAKE 五维）
- **许可证**：上游未声明许可证（All rights reserved）；组件为本项目重写实现

## 用途

把任何 Remotion 内容包成“手工拍摄”的质感：不规则握持、逐帧手放抖动、边缘沸腾、纸纹颗粒、曝光闪烁。

适合：
- 定格动画 / 纸艺 / 手作风格
- 需要“不完美”质感的怀旧、绘本、手工科普
- 让静止画面也有呼吸（总比完全静止好）

不适合：
- 科技、数据、精密仪器（抖动会读成脏数据）
- 已经很快的剪辑（叠加抖动 = 眩晕）
- 需要像素级稳定的图表对比（请把 `jitter` 设为 0）

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `cadence` | 6 \| 8 \| 12 \| 24 | 12 | TIME：握持节奏（12 = 一拍二） |
| `jitter` | number | 1 | SPACE：逐帧手放位移（0–2） |
| `boil` | number | 1 | FORM：边缘沸腾（0–2，SVG 位移贴图） |
| `grain` | number | 1 | MATTER：纸纹颗粒（0–2） |
| `flicker` | number | 1 | LIGHT：曝光闪烁（0–2） |
| `vignette` | number | 0.5 | 暗角（0–1） |
| `seed` | number | 0 | 同页多层定格用不同种子 |

## 节奏

- 推荐时长：任意（包在镜头外层）
- 运动强度：low
- 运动曲线：无（抖动本身不是叙事运动）
- **渲染成本**：SVG 位移贴图 + 颗粒每帧重算，1080p 下约为普通镜头的 2–3 倍；长片建议只在关键镜头开
- 确定性：同一帧两次渲染完全一致（用帧号做种子，无 `Math.random`）
- **已知限制**：`boil > 0` 在 1080p 长片渲染时会使 Remotion 的浏览器进程崩溃（SVG 位移贴图每帧重算）；静帧不受影响。组合镜头请用 `boil={0}`，保留 `jitter` / `grain` / `flicker` 即可复原九成质感

## 依赖与测试

- 依赖：remotion、react（SVG filter 为浏览器原生）
- 测试：TypeScript 通过；已在 `tests/preview` 实渲染静帧
- 预览：`previews/stop-motion.png`

## 附：`heldFrame(t, cadence)`

把连续时间量化成“实际被拍摄的那一帧”，返回 `{ held, t }`。
组件内部用它做种子；自定义动画也可直接 import 这个函数，保证多处抖动同帧同步。
