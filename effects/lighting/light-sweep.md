# 材质扫光

- **ID**：`light-sweep`
- **分类**：光影（`lighting`）
- **组件**：`components/LightSweep.tsx` → `LightSweep`
- **版本**：1.0.0
- **来源**：v0.4.0 新增
- **许可证**：MIT · 本项目原创

## 用途

一条柔和高光带以固定角度掠过平面，模拟金属/玻璃/亚克力表面反光。

适合：
- 产品外观
- 材质说明
- 转场高光

不适合：
- 文字阅读区域
- 需要真实反射的环境

## 它解决什么表达问题

平面元素缺乏材质感，产品展示没有光泽层次

- **适合的知识内容**：产品/设备外观、材质说明
- **适合的视频阶段**：展示 / 特写

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `x/y/width/height` | number | — | 作用区域 |
| `durationInFrames` | number | `36` | 单次扫光时长 |
| `repeat` | number | `1` | 扫光次数 |
| `angle` | number | `18` | 光带角度 |
| `bandWidth` | number | `34` | 光带宽度（占容器百分比） |
| `color` | string | `rgba(255,255,255,0.85)` | 高光颜色 |
| `baseColor` | string | `theme.palette.line` | 底材颜色 |

参数可调范围：angle -30–30 度；bandWidth 10–60%；repeat 1–4

## 节奏

- 推荐时长：0.8–3 秒
- 运动强度：low
- 运动曲线：线性位移 + 两端淡出
- 音乐卡点：扫光起点可对齐重拍，但不要每拍都扫

## 组合

- 可与：camera、ring-text
- 避免与：TY-06 冲突：不得压住需要阅读的文字

## 依赖与测试

- 依赖：remotion、react
- 渲染成本：low（纯 CSS 渐变）
- 测试：tsc 通过；Preview 网格 frame=90 实渲染
- 预览：`previews/light-sweep.png`
