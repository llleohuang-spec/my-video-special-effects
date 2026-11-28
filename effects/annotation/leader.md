# 跟随引线

- **ID**：`leader`
- **分类**：标注与引导（`annotation`）
- **组件**：`components/Leader.tsx` → `Leader`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1 · 四季项目
- **许可证**：MIT · 本项目原创

## 用途

不读取时钟的引线标注，适合在世界层跟随运动物体。

适合：
- 跟随运动物体
- 实时读数
- 空间关系说明

不适合：
- 静态页面
- 文字与对象距离过远

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `x/y` | number | — | 对象点 |
| `tx/ty` | number | — | 文字点 |
| `text` | string | — |  |
| `p` | number | — | 0–1 出现进度 |

## 节奏

- 推荐时长：0.6–20 秒
- 运动强度：low
- 运动曲线：draw + fade
- 音乐卡点：跟随物体，不跟随节拍

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/leader.png`
