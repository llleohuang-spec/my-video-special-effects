# 折线图

- **ID**：`line-chart`
- **分类**：数据（`data`）
- **组件**：`components/LineChart.tsx` → `LineChart`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1
- **许可证**：MIT · 本项目原创

## 用途

逐段绘制的折线图，带坐标与数据点。

适合：
- 趋势
- 对比
- 实验数据

不适合：
- 少于 3 个点的数据
- 没有坐标含义的曲线

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `data` | array | — |  |
| `x/y/width/height` | number | — |  |
| `startFrame` | number | — |  |

## 节奏

- 推荐时长：1–10 秒
- 运动强度：medium
- 运动曲线：linear draw
- 音乐卡点：数据阅读优先，不强行卡点

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/line-chart.png`
