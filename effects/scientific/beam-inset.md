# 光束面板

- **ID**：`beam-inset`
- **分类**：科学示意（`scientific`）
- **组件**：`components/BeamInset.tsx` → `BeamInset`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1 · 四季项目
- **许可证**：MIT · 本项目原创

## 用途

独立实底信息面板，对比平行光宽度与相对能量。

适合：
- 光照强度对比
- 能量密度
- 参数面板

不适合：
- 没有对比基准的场景
- 叠在主体上造成遮挡

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `x/y` | number | — |  |
| `ratio` | number | — | 相对宽度，如 1.0 / 2.1 |
| `energyLabel` | string | — |  |

## 节奏

- 推荐时长：1–12 秒
- 运动强度：low
- 运动曲线：fade + width
- 音乐卡点：面板出现可卡重拍，数值变化保持连续

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/beam-inset.png`
