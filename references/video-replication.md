# 参考视频动效复刻规范

> 适用：用户上传参考视频 / 动效片段 / GitHub 动画源码，要求"把这个效果复刻入库"。
> 原则：**先分析、再检索、后实现**；能复用就不新写；分析不了就明说。

---

## 1. 输入与前置

| 输入 | 要求 | 缺失时 |
|---|---|---|
| 视频文件 | mp4 / mov / mkv / webm，≥ 720p | 要求用户提供；不要凭描述复刻 |
| 时间段 | 若整片较长，需要起止时间 | 先按镜头切分再问 |
| 用途 | 讲解 / 转场 / 强调 / 数据 | 按 `rules/` 推断并在文档标注 |

先跑一次探测，拿到真实参数（不要猜）：

```bash
ffprobe -v error -show_format -show_streams -print_format json input.mp4
```

必须记录：分辨率、帧率、时长、码率、色彩空间、是否有音轨。

---

## 2. 抽帧与镜头切分

```bash
# 场景切分（阈值 0.3 偏保守，快切可降到 0.2）
ffmpeg -i input.mp4 -vf "select='gt(scene,0.3)',showinfo" -vsync vfr frames/shot_%03d.png

# 均匀抽帧（每 0.2 秒一张，用于看运动轨迹）
ffmpeg -i input.mp4 -vf "fps=5" frames/f_%04d.png

# 只截取目标时间段
ffmpeg -ss 00:00:12.500 -to 00:00:18.000 -i input.mp4 -c copy clip.mp4
```

判据：

- **镜头切点**：直方图差异 > 0.3 或连续两帧 SSIM < 0.6
- **关键帧**：运动开始/结束、速度突变、形变完成、文字落定
- **运动帧**：关键帧之间的连续段，用于拟合缓动曲线

---

## 3. 分析维度（逐项记录，缺哪项写哪项）

| 维度 | 怎么看 | 落到什么参数 |
|---|---|---|
| 图形 | 几何原型、笔画粗细、圆角、是否描边 | `shape` / `strokeWidth` / `radius` |
| 配色 | 取主色/辅色/背景，记录 HEX 与占比 | 映射到 `theme.palette`，不硬编码 |
| 运动路径 | 起止位置、是否直线/贝塞尔/圆周 | `from`/`to`/`path` |
| 运动曲线 | 匀速/缓入缓出/回弹/过冲 | `interpolate` 的 easing 或 `spring` 参数 |
| 时长 | 帧数 ÷ 帧率 | `durationInFrames` |
| 镜头 | 推/拉/摇/移/缩放，幅度与速度 | `camera` 组件的 `scale`/`translate` |
| 材质光影 | 高光、投影、模糊、发光 | `light-sweep` / `boxShadow` / `filter` |
| 转场 | 擦拭/溶解/推入/形变，方向与时长 | `scene-cut` / `wipe` / `morph-shape` |
| 节奏 | 重拍位置、每 4 拍动作数 | 与音频 `analysis.beats` 对齐 |

**缓动拟合**：把位移随时间画成散点，若呈 `1-e^{-kt}` 用 spring，若是 `t²(3-2t)` 用 easeInOut，若有回弹用 `spring({damping})`。

---

## 4. 检索现有库（强制）

```bash
node -e "const r=require('./registry.json');console.log(r.effects.map(e=>e.id+' | '+e.name+' | '+e.category).join('\n'))"
```

按 `registry.effects[].solves` 与 `purpose` 匹配：

- 已有同效果 → **复用**，只调参数，不新写
- 部分重叠 → 组合现有组件（写进 `combinations/`）
- 确无 → 新写，并在 `effects/<id>.md` 的 `replaces` 里说明为什么不能复用

---

## 5. 实现约束

1. 动画只用 `useCurrentFrame()`；**禁止** `Date.now()`、`Math.random()`、网络请求、CSS 动画
2. 颜色/字号一律取 `theme.ts`；禁止硬编码 HEX
3. 所有可调量走 `props` 且有默认值 + 中文 `desc`
4. 组件要么返回 HTML，要么返回 SVG 片段——**SVG 片段必须自己包 `<svg viewBox>`**（见 `AGENTS.md` §16）
5. 横屏 `1920×1080` 与竖屏 `1080×1920` 都要能跑；安全区 6%
6. 依赖只用项目已有包；新增依赖需说明许可证

---

## 6. 预览与比对

```bash
# 静帧
node .\node_modules\@remotion\cli\remotion-cli.js still src/index.tsx Single out/x.png --frame=30 --bundle-cache=false
# 视频
node .\node_modules\@remotion\cli\remotion-cli.js render src/index.tsx Single out/x.mp4 --bundle-cache=false
```

比对方法（按可靠度排序）：

1. **逐帧 SSIM**：`ffmpeg -i a.mp4 -i b.mp4 -lavfi ssim -f null -`，记录平均值与最差帧
2. **帧差**：`ffmpeg -i a.mp4 -i b.mp4 -lavfi "blend=all_mode=difference" -f null -`
3. **人工并排**：左右拼接 `hstack`，肉眼确认节奏

**结论写法**：`平均 SSIM 0.87，最差帧 frame 42（文字入场提前 2 帧）`。没有比对就写 `pending`。

---

## 7. 产物清单（缺一不可）

```
components/<Name>.tsx            组件
effects/<id>.md                  效果文档（目的/适用/不适用/参数/依赖/组合）
previews/<Name>.png              静帧预览
previews/combinations/*.png      若进组合
registry.json                    effects[] / combinations[] / tests 计数
CHANGELOG.md                     版本记录
PROGRESS.md                      进度
```

---

## 8. 诚实边界

- 无法逐帧还原时，**写清差异**（提前/延后几帧、少了哪层光影），不要写"完全一致"
- 参考视频里的字体、图片、3D 模型通常无法复用，用近似替代并在文档注明
- 只看到静帧、没看到运动过程时，不得断言运动曲线
- 未实际渲染的，`tested.status` 只能是 `pending`
- 参考视频**不进入仓库**（版权与体积），只保留抽帧图与索引

---

## 9. 质检清单

- [ ] 同帧两次渲染 sha256 一致（确定性）
- [ ] 横屏/竖屏都能渲染，无溢出安全区
- [ ] 参数全部可调，改 `props` 不报错
- [ ] 与参考片的差异写在 `effects/<id>.md`
- [ ] `validate-library.mjs` 通过
- [ ] `tsc --noEmit` 通过
