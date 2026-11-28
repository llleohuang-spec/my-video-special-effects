# 确定性粒子

- **ID**：`particles`
- **分类**：粒子（`particles`）
- **组件**：`components/Particles.tsx` → `Particles`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1
- **许可证**：MIT · 本项目原创

## 用途

固定种子的粒子场，可表达物质、能量、聚合与扩散。

适合：
- 物质流动
- 能量传播
- 聚合/扩散

不适合：
- 纯装饰背景
- 与知识表达无关的氛围

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `count` | number | 60 |  |
| `seed` | number | 1 |  |
| `speed` | number | 1 |  |
| `direction` | string | — |  |

## 节奏

- 推荐时长：1–20 秒
- 运动强度：medium
- 运动曲线：deterministic
- 音乐卡点：粒子爆发可对齐重拍，但要避免全屏闪烁

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/particles.png`
