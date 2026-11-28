# 弹簧逐字

- **ID**：`spring-text`
- **分类**：文字与公式（`typography`）
- **组件**：`components/SpringText.tsx` → `SpringText`
- **版本**：1.0.0
- **来源**：FocusKinetic 复刻（llleohuang-spec/my-video-special-effects）
- **许可证**：MIT · 本项目原创

## 用途

每个字符独立做位移 + 缩放 + 失焦模糊，字符按帧依次入场，形成有重量的标题。

适合：
- 开场标题
- 关键词重击
- 结论句

不适合：
- 长句或整段正文
- 需要逐行阅读的说明

## 它解决什么表达问题

标题出现没有力度、缺少「砸下来」的重音

- **适合的知识内容**：短标题（≤14 字）、关键词、结论句
- **适合的视频阶段**：开场 / 强调

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `text` | string | — | 标题文字 |
| `startFrame` | number | `0` | 开始帧 |
| `stagger` | number | `1.4` | 字符间隔帧 |
| `fontSize` | number | `theme.type.title` | 字号 |
| `color` | string | `theme.palette.ink` | 颜色 |
| `italic` | boolean | false | 是否斜体 |
| `riseRatio` | number | `0.42` | 入场上移距离相对字号的比例 |
| `blur` | number | `10` | 入场模糊上限（px） |

参数可调范围：stagger 0.8–3；fontSize 48–200；blur 0–16px

## 节奏

- 推荐时长：0.8–4 秒
- 运动强度：medium
- 运动曲线：spring(damping 200, stiffness 260)
- 音乐卡点：最后一个字落在重拍上；不要整段跟拍抖动

## 组合

- 可与：boxed-keyword、split-echo
- 避免与：animated-text 同屏（两套逐字节奏会打架）

## 依赖与测试

- 依赖：remotion、react
- 渲染成本：low
- 测试：tsc 通过；Preview 网格 frame=90 实渲染
- 预览：`previews/spring-text.png`
