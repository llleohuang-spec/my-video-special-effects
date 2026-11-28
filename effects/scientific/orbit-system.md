# 公转系统

- **ID**：`orbit-system`
- **分类**：科学示意（`scientific`）
- **组件**：`components/OrbitSystem.tsx` → `OrbitSystem`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1 · 四季项目
- **许可证**：MIT · 本项目原创；天文参数为教学示意

## 用途

太阳、椭圆轨道、四季位置、平行光束与地球的连续公转世界层。

适合：
- 公转/轨道
- 季节成因
- 空间关系

不适合：
- 与天文无关的主题
- 需要真实星历精度的场景（这是示意模型）

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `frame` | number | — | 全局帧 |

## 节奏

- 推荐时长：4–60 秒
- 运动强度：medium
- 运动曲线：continuous orbit
- 音乐卡点：公转速度由知识节奏决定，不随音乐突变

## 依赖与测试

- 依赖：remotion、react、data/astronomy.ts
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/orbit-system.png`
