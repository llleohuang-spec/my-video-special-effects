# 擦拭转场

- **ID**：`wipe`
- **分类**：转场（`transitions`）
- **组件**：`components/Wipe.tsx` → `Wipe`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1
- **许可证**：MIT · 本项目原创

## 用途

方向性擦拭转场，作为镜头衔接的辅助，不替代运动。

适合：
- 镜头衔接
- 章节切换

不适合：
- 主要叙事手段
- 高频闪烁

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `startFrame` | number | — |  |
| `direction` | string | — |  |
| `color` | string | — |  |

## 节奏

- 推荐时长：0.3–1.2 秒
- 运动强度：medium
- 运动曲线：ease
- 音乐卡点：适合卡在段落重拍

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/wipe.png`
