# 频谱柱

- **ID**：`audio-bars`
- **分类**：音频响应（`audio-reactive`）
- **组件**：`components/AudioBars.tsx` → `AudioBars`
- **版本**：1.0.0
- **来源**：v0.4.0 新增
- **许可证**：MIT · 本项目原创

## 用途

用固定种子生成可复现的频谱形态，不依赖真实音频文件；同帧必然得到同一高度。

适合：
- 音乐段落
- 节奏可视化
- 封面图形

不适合：
- 讲解性内容（会抢注意力）
- 需要精确对应真实音轨的场景（需接入音频包络）

## 它解决什么表达问题

音乐段落缺少视觉响应，节奏看不见

- **适合的知识内容**：音频内容、节奏结构
- **适合的视频阶段**：音乐段落 / 转场

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `bars` | number | `48` | 柱数 |
| `seed` | number | `1` | 伪随机种子 |
| `speed` | number | `0.06` | 每帧相位推进 |
| `amplitude` | number | `0.55` | 最大振幅 |
| `beatEvery` | number | `15` | 节拍间隔（帧），0 关闭 |
| `mirror` | boolean | false | 是否上下镜像 |

参数可调范围：amplitude 0.2–0.6；bars 16–96；beatEvery 10–30

## 节奏

- 推荐时长：1–10 秒
- 运动强度：medium
- 运动曲线：正弦相位 + 节拍脉冲（确定性）
- 音乐卡点：用 beatEvery = 1800 ÷ BPM 对齐真实节拍（30fps）

## 组合

- 可与：ring-text、scene-cut
- 避免与：与需要阅读的文字同屏

## 依赖与测试

- 依赖：remotion、react
- 渲染成本：low-medium（柱数多时逐帧重算）
- 测试：tsc 通过；Preview 网格 frame=90 实渲染
- 预览：`previews/audio-bars.png`
