# 镜头运动

- **ID**：`camera`
- **分类**：镜头（`camera`）
- **组件**：`components/Camera.tsx` → `Camera`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1
- **许可证**：MIT · 本项目原创

## 用途

缩放、旋转、平移的确定性镜头包装器。

适合：
- 推近细节
- 拉远全局
- 空间转场

不适合：
- 每个镜头都推拉
- 无信息增量的运动

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `focus` | point | — | 镜头中心 |
| `zoom` | number | 1 |  |
| `rotate` | number | 0 |  |
| `offset` | point | — |  |

## 节奏

- 推荐时长：0.8–20 秒
- 运动强度：medium
- 运动曲线：interpolate + clamp
- 音乐卡点：镜头落位可卡重拍，避免每拍都切

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/camera.png`
