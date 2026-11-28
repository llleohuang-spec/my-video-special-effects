# 公式

- **ID**：`formula`
- **分类**：文字与公式（`typography`）
- **组件**：`components/Formula.tsx` → `Formula`
- **版本**：1.0.0
- **来源**：AI Motion Studio v0.1
- **许可证**：MIT · 本项目原创

## 用途

KaTeX 公式排版，可随帧显影；用于数学推导与技术参数。

适合：
- 数学公式
- 物理关系
- 工程参数

不适合：
- 装饰性符号
- 无依据的公式堆砌

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `latex` | string | — | KaTeX 表达式 |
| `fontSize` | number | 40 |  |
| `startFrame` | number | 0 |  |

## 节奏

- 推荐时长：1.5–10 秒
- 运动强度：low
- 运动曲线：opacity
- 音乐卡点：公式需要阅读时间，不跟随快节奏

## 依赖与测试

- 依赖：remotion、react、katex
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/formula.png`
