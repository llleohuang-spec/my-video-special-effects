# 镜头转场

- **ID**：`scene-cut`
- **分类**：转场（`transitions`）
- **组件**：`components/SceneCut.tsx` → `SceneCut`
- **版本**：1.0.0
- **来源**：FocusKinetic 复刻（llleohuang-spec/my-video-special-effects）
- **许可证**：MIT · 本项目原创

## 用途

镜头级转场壳：快速推入 + 焦点模糊 + 退场收缩，把每个切点统一成同一套节奏语法。

适合：
- 场景切换
- 章节过渡
- 强调切点

不适合：
- 需要在同一空间内保持连续的长镜头
- 同屏多主体对切（会互相干扰）

## 它解决什么表达问题

切点生硬、镜头之间缺少节奏；两个不相关知识点硬接

- **适合的知识内容**：章节切换、论点转换、时间/地点跳转
- **适合的视频阶段**：段落边界

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `durationInFrames` | number | — | 本镜头总时长，用于计算退场 |
| `blurAmount` | number | `12` | 入场/退场失焦模糊上限（px） |
| `push` | number | `0.035` | 入场推进的额外缩放 |
| `exitFrames` | number | `9` | 退场占用的帧数 |
| `background` | string | `theme.palette.background` | 底色 |

参数可调范围：blurAmount 4–20px；exitFrames 6–12；push 0.02–0.06

## 节奏

- 推荐时长：0.3–5 秒
- 运动强度：medium
- 运动曲线：spring(damping 200, stiffness 210) 入场 + linear 退场
- 音乐卡点：切点应落在重拍；退场不要跨拍

## 组合

- 可与：wipe、morph-shape
- 避免与：particles 同帧大面积运动

## 依赖与测试

- 依赖：remotion、react
- 渲染成本：low
- 测试：tsc 通过；Preview 网格 frame=90 实渲染；720 帧成片实渲染
- 预览：`previews/scene-cut.png`
