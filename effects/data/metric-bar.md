# 读数条

- **ID**：`metric-bar`
- **分类**：数据（`data`）
- **组件**：`components/MetricBar.tsx` → `MetricBar`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1 · 蜂巢项目
- **许可证**：MIT · 本项目原创

## 用途

画面内横向读数条，随帧增长/收缩，用于面积、长度、效率对比。

适合：
- 比例对比
- 效率对比
- 实时读数

不适合：
- 超过 6 条同屏
- 没有统一基准的数值

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | string | — |  |
| `value/max` | number | — |  |
| `active` | boolean | — |  |
| `startFrame/durationInFrames` | number | — |  |

## 节奏

- 推荐时长：0.8–6 秒
- 运动强度：low
- 运动曲线：interpolate
- 音乐卡点：条形到达终值时可卡重拍

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/metric-bar.png`
