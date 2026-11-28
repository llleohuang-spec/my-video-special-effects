# 安全区

- **ID**：`safe-area`
- **分类**：工具（`utility`）
- **组件**：`components/SafeArea.tsx` → `SafeArea`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1
- **许可证**：MIT · 本项目原创

## 用途

开发期安全区参考线，交付前关闭。

适合：
- 排版检查
- 开发辅助

不适合：
- 正式成片

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `show` | boolean | — |  |
| `margin` | number | 96 |  |

## 节奏

- 推荐时长：0–1 秒
- 运动强度：none
- 运动曲线：none
- 音乐卡点：非视觉动效

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/safe-area.png`
