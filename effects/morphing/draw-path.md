# 路径绘制

- **ID**：`draw-path`
- **分类**：变形与路径（`morphing`）
- **组件**：`components/DrawPath.tsx` → `DrawPath`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1
- **许可证**：MIT · 本项目原创

## 用途

SVG 路径按帧逐段绘制，用于轮廓、轨道、路线与辅助线。

适合：
- 轮廓生成
- 轨道/路线
- 公式辅助线

不适合：
- 需要填充渐变的复杂插画
- 静态边框

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `d` | string | — | SVG path |
| `startFrame` | number | 0 |  |
| `durationInFrames` | number | 30 |  |
| `stroke` | string | — |  |

## 节奏

- 推荐时长：0.5–4 秒
- 运动强度：medium
- 运动曲线：linear draw
- 音乐卡点：绘制完成点可对齐重拍

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/draw-path.png`
