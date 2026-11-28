# 引线标注

- **ID**：`callout`
- **分类**：标注与引导（`annotation`）
- **组件**：`components/Callout.tsx` → `Callout`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1
- **许可证**：MIT · 本项目原创

## 用途

折线引线 + 端点 + 纸底文字，把解释文字钉在对象上。

适合：
- 零件命名
- 结构说明
- 参数标注

不适合：
- 同时标注超过 5 个对象
- 文字与对象无固定关系时

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `x/y` | number | — | 指向对象的世界坐标 |
| `tx/ty` | number | — | 文字锚点 |
| `text` | string | — |  |
| `startFrame` | number | 0 |  |
| `elbow` | number | — | 折点偏移 |

## 节奏

- 推荐时长：0.6–12 秒
- 运动强度：low
- 运动曲线：draw + fade
- 音乐卡点：可在重拍时出现，但不要闪烁

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/callout.png`
