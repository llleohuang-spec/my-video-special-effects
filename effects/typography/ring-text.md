# 环形文字

- **ID**：`ring-text`
- **分类**：文字与公式（`typography`）
- **组件**：`components/RingText.tsx` → `RingText`
- **版本**：1.0.0
- **来源**：FocusKinetic 复刻（llleohuang-spec/my-video-special-effects）
- **许可证**：MIT · 本项目原创

## 用途

多层同心环以不同速度反向旋转，中心可挂一枚铭牌，形成图形化的文字结构。

适合：
- 片头
- 章节封面
- 片尾

不适合：
- 需要阅读的正文
- 参数说明
- 多行文本

## 它解决什么表达问题

片头缺乏图形结构、文字太平

- **适合的知识内容**：品牌名、口号、主题词（短）
- **适合的视频阶段**：片头 / 章节封面 / 片尾

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `rings` | RingLayer[] | — | 每层：text/radius/fontSize/speed/color |
| `plate` | string | — | 中心铭牌文字 |
| `startFrame` | number | `0` | 开始帧 |
| `size` | number | `900` | 整体边长 |

参数可调范围：rings 1–3 层；speed 0.5–3 度/帧；size 600–1000

## 节奏

- 推荐时长：2–8 秒
- 运动强度：medium
- 运动曲线：spring(damping 200, mass 1.1, stiffness 90) + 匀速旋转
- 音乐卡点：旋转是持续运动，不跟拍；跟拍会显得廉价

## 组合

- 可与：scene-cut、light-sweep
- 避免与：spotlight 同时（焦点会被旋转带走）

## 依赖与测试

- 依赖：remotion、react
- 渲染成本：medium（每帧重排字符）
- 测试：tsc 通过；Preview 网格 frame=90 实渲染
- 预览：`previews/ring-text.png`
