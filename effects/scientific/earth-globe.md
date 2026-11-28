# 倾斜地球

- **ID**：`earth-globe`
- **分类**：科学示意（`scientific`）
- **组件**：`components/EarthGlobe.tsx` → `EarthGlobe`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1 · 四季项目
- **许可证**：MIT · 本项目原创

## 用途

带 23.5° 地轴、赤道、回归线、晨昏线与直射点的地球球体。

适合：
- 地轴倾角
- 直射点
- 昼夜与季节

不适合：
- 需要真实地形纹理
- 非天文主题

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `earth` | EarthState | — | 来自 earthAt(frame) |
| `r` | number | — |  |
| `showAxis/showLatitudes/showSubsolar` | boolean | — |  |

## 节奏

- 推荐时长：2–40 秒
- 运动强度：low
- 运动曲线：frame-driven
- 音乐卡点：科学示意优先

## 依赖与测试

- 依赖：remotion、react、data/astronomy.ts
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/earth-globe.png`
