# 局部放大镜

- **ID**：`lens-zoom`
- **分类**：镜头（`camera`）
- **组件**：`components/LensZoom.tsx` → `LensZoom`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1
- **许可证**：MIT · 本项目原创

## 用途

圆形局部放大，保持上下文的同时看清细节。

适合：
- 小零件
- 文字细节
- 结构局部

不适合：
- 放大后仍然看不清的低分辨率素材

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `focus` | point | — |  |
| `center` | point | — |  |
| `radius` | number | — |  |
| `scale` | number | 2 |  |

## 节奏

- 推荐时长：0.8–8 秒
- 运动强度：medium
- 运动曲线：spring
- 音乐卡点：放大过程需要连续，不宜硬切

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/lens-zoom.png`
