# 错位重影

- **ID**：`split-echo`
- **分类**：变形与路径（`morphing`）
- **组件**：`components/SplitEcho.tsx` → `SplitEcho`
- **版本**：1.0.0
- **来源**：FocusKinetic 复刻（llleohuang-spec/my-video-special-effects）
- **许可证**：MIT · 本项目原创

## 用途

主字与一层浅色重影沿相反方向分离，制造撕裂/分层的空间纵深感。

适合：
- 强调词
- 章节标题
- 故障风格转场

不适合：
- 长句
- 需要精确阅读的术语

## 它解决什么表达问题

单一文字层级缺少纵深，强调词不够重

- **适合的知识内容**：单个强词、标题词
- **适合的视频阶段**：强调 / 章节标题

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `text` | string | — | 文字 |
| `startFrame` | number | `0` | 开始帧 |
| `stagger` | number | `2` | 字符间隔帧 |
| `offsetX` | number | `26` | 重影水平偏移 |
| `offsetY` | number | `14` | 重影垂直偏移 |
| `tilt` | number | `4` | 分离旋转角度 |
| `echoColor` | string | `theme.palette.line` | 重影颜色 |

参数可调范围：offsetX 10–50px；offsetY 6–30px；tilt 2–8 度

## 节奏

- 推荐时长：0.6–3 秒
- 运动强度：medium
- 运动曲线：spring(damping 200, mass 0.45, stiffness 240) 双向
- 音乐卡点：重影分离与主字同时完成，不要错拍

## 组合

- 可与：spring-text、scene-cut
- 避免与：ring-text 同屏（都是强图形文字）

## 依赖与测试

- 依赖：remotion、react
- 渲染成本：low
- 测试：tsc 通过；Preview 网格 frame=90 实渲染
- 预览：`previews/split-echo.png`
