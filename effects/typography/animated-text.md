# 逐字标题

- **ID**：`animated-text`
- **分类**：文字与公式（`typography`）
- **组件**：`components/AnimatedText.tsx` → `AnimatedText`
- **版本**：1.1.0
- **来源**：AI Motion Studio v0.1 · 四季项目修正版
- **许可证**：MIT · 本项目原创

## 用途

中文友好的逐字出现标题，可高亮关键词；每个字符由帧驱动。

适合：
- 开场标题
- 结论强调
- 画面内解释文字

不适合：
- 大段正文
- 需要逐行阅读的段落
- 底部字幕

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `text` | string | 标题 | 支持 \n 换行 |
| `startFrame` | number | 0 | 开始帧 |
| `stagger` | number | 2 | 字符间隔帧 |
| `highlight` | string | — | 需要高亮的连续词组 |
| `fontSize` | number | 64 |  |
| `fadeOnly` | boolean | false | 只淡入，不上移 |

## 节奏

- 推荐时长：1.2–8 秒
- 运动强度：low
- 运动曲线：spring(damping 200)
- 音乐卡点：适合在重拍处完成最后一个字，而不是整段跟着节拍抖动

## 依赖与测试

- 依赖：remotion、react
- 测试：TypeScript 通过；已在真实成片中渲染使用
- 预览：`previews/animated-text.png`
