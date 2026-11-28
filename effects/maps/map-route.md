# 地图路线

- **ID**：`map-route`
- **分类**：地图（`maps`）
- **组件**：`components/MapRoute.tsx` → `MapRoute`
- **版本**：1.0.0
- **来源**：v0.4.0 新增
- **许可证**：MIT · 本项目原创

## 用途

在网格底图上按顺序绘制路径，途经点逐个出现，末端带移动标记。

适合：
- 路径走向
- 空间关系
- 施工动线

不适合：
- 需要真实地理精度的场景（请自备底图）
- 纯抽象流程（用 draw-path）

## 它解决什么表达问题

空间关系、路径走向用文字讲不清

- **适合的知识内容**：物流路径、线路走向、地理关系、施工动线
- **适合的视频阶段**：讲解 / 过渡

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `points` | [number,number][] | — | 归一化途经点（0–1），至少 2 个 |
| `durationInFrames` | number | `45` | 绘制时长 |
| `labels` | string[] | — | 每个点的文字标签 |
| `routeColor` | string | `theme.palette.accent` | 路线颜色 |
| `showGrid` | boolean | true | 是否显示网格 |

参数可调范围：points 2–8 个；durationInFrames 30–300；strokeWidth 3–8

## 节奏

- 推荐时长：2–10 秒
- 运动强度：low
- 运动曲线：线性 dash 推进（模拟匀速行进）
- 音乐卡点：路线是连续信息流，不跟拍；可在到达节点时给一次脉冲

## 组合

- 可与：callout、counter
- 避免与：draw-path 同屏（两条路径会混）

## 依赖与测试

- 依赖：remotion、react
- 渲染成本：low（SVG path）
- 测试：tsc 通过；Preview 网格 frame=90 实渲染
- 预览：`previews/map-route.png`
