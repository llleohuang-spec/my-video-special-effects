# 聚光焦点

- **ID**：`spotlight`
- **分类**：工具（`utility`）
- **组件**：`components/Spotlight.tsx` → `Spotlight`
- **版本**：1.0.0
- **来源**：v0.4.0 新增
- **许可证**：MIT · 本项目原创

## 用途

压暗画面其余部分，只留一个圆形亮区，强制观众看向唯一主体。

适合：
- 引导焦点
- 局部强调
- 剖视讲解

不适合：
- 需要同时对比两个对象
- 整体构图展示

## 它解决什么表达问题

多元素同屏时观众不知道看哪里

- **适合的知识内容**：结构图中的单一部件、需要「只看这里」的局部
- **适合的视频阶段**：讲解 / 剖视

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `x` | number | — | 焦点圆心 X |
| `y` | number | — | 焦点圆心 Y |
| `radius` | number | `260` | 焦点半径 |
| `shadeColor` | string | `rgba(16,16,16,0.55)` | 遮罩颜色 |
| `feather` | number | `60` | 羽化宽度 |
| `ring` | boolean | true | 是否描边 |

参数可调范围：radius 120–400px；feather 30–120px；shadeColor 透明度 0.35–0.7

## 节奏

- 推荐时长：1–8 秒
- 运动强度：low
- 运动曲线：linear 半径扩张（enterFrames 内）
- 音乐卡点：扩张应在 0.3–0.5 秒内完成，不要跟拍闪

## 组合

- 可与：callout、lens-zoom
- 避免与：camera 推镜同时（两种引导方式）

## 依赖与测试

- 依赖：remotion、react
- 渲染成本：low（CSS 径向渐变）
- 测试：tsc 通过；Preview 网格 frame=90 实渲染
- 预览：`previews/spotlight.png`
