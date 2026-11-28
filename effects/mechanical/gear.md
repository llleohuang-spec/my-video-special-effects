# 二维齿轮

- **ID**：`gear`
- **分类**：机械（`mechanical`）
- **组件**：`components/Gear.tsx` → `Gear`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1
- **许可证**：MIT · 本项目原创

## 用途

可指定齿数与旋转角的齿轮，传动比需由调用方按 r1ω1=r2ω2 计算。

适合：
- 机械传动
- 转速比
- 结构示意

不适合：
- 需要真实渐开线啮合的三维特写（用 GearWorld/Three.js）

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `cx/cy/radius` | number | — |  |
| `teeth` | number | 16 |  |
| `rotation` | number | — | 角度，由帧计算 |
| `toothDepth` | number | — |  |

## 节奏

- 推荐时长：1–30 秒
- 运动强度：medium
- 运动曲线：linear rotation
- 音乐卡点：机械运动必须保持物理连续，不能为卡点突变转速

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/gear.png`
