# 方向箭头

- **ID**：`arrow`
- **分类**：标注与引导（`annotation`）
- **组件**：`components/Arrow.tsx` → `Arrow`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1
- **许可证**：MIT · 本项目原创

## 用途

可弯曲箭头，表达力、流向、因果关系。

适合：
- 运动方向
- 力与能量流向
- 因果指向

不适合：
- 替代真实运动
- 无明确方向的装饰

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `from/to` | point | — |  |
| `bend` | number | 0 |  |
| `label` | string | — |  |
| `startFrame` | number | 0 |  |

## 节奏

- 推荐时长：0.4–6 秒
- 运动强度：low
- 运动曲线：draw
- 音乐卡点：箭头端点可对齐重拍

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/arrow.png`
