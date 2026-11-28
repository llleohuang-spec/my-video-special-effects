# 图形变形

- **ID**：`morph-shape`
- **分类**：变形与路径（`morphing`）
- **组件**：`components/MorphShape.tsx` → `MorphShape`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1
- **许可证**：MIT · 本项目原创

## 用途

顶点插值的连续变形，用于概念转换与状态变化。

适合：
- 状态变化
- 概念转换
- 图形对比

不适合：
- 拓扑差异过大的两个形状（会自交）

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `from/to` | points | — |  |
| `progress` | number | — | 0–1 |
| `fill/stroke` | string | — |  |

## 节奏

- 推荐时长：0.6–4 秒
- 运动强度：medium
- 运动曲线：spring / interpolate
- 音乐卡点：变形完成点适合卡重拍

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/morph-shape.png`
