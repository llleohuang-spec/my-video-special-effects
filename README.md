# AI Motion Studio 个人动效库

本地路径：`D:\AI-Motion-Studio\motion-library`
远程仓库：<https://github.com/llleohuang-spec/my-video-special-effects>

这是本项目**自己的**动效资产库：只收录本项目原创、已在真实成片中渲染验证过的组件，或者许可证明确的资源。来源不明的视频、GIF、模板一律不入库。

## 目录结构

```
motion-library/
├─ registry.json          # 唯一索引：分类、用途、参数、节奏、许可证、测试状态
├─ components/            # 可直接 import 的 Remotion 组件（.tsx）
├─ data/                  # 组件依赖的确定性数据（如天文参数）
├─ theme.ts               # 视觉系统单一来源
├─ effects/<分类>/*.md    # 每个动效的人类可读说明
├─ previews/              # 组件预览图（真实渲染，不是参考视频截图）
├─ previews/usage/        # 组件在成片中的实际用法截图
├─ combinations/          # 已验证的组合方案（多组件 + 时序）
├─ references/            # 参考资料与来源记录（不参与渲染）
├─ rules/                 # 选型与禁用规则
└─ tests/preview/         # 独立的 Remotion 预览工程，用于生成预览图
```

## 收录标准

一个动效要进入 `registry.json`，必须同时满足：

1. **可运行**：在 `tests/preview` 中能通过 TypeScript 检查并真实渲染出图。
2. **确定性**：所有动画由帧驱动，不使用 `Date.now()`、随机数或网络请求。
3. **有用途**：写明适合什么知识表达、不适合什么场景，而不是只写"好看"。
4. **有来源**：注明原创 / 许可证 / 参考来源；参考视频不能直接当作组件。
5. **有节奏建议**：说明能否卡重拍，以及卡点方式。

## 选型规则（给 AI 用）

- 先按**表达目的**筛选 3–6 个候选，再在其中挑选，禁止全库随机堆叠。
- 同一镜头内的高强度动效不超过 2 个；文字、标注类属于低强度，可以叠加。
- 机械/物理类运动必须保持连续，不允许为了卡点突变转速或方向。
- 科学示意类（公转、地轴、晨昏线）优先保证正确性，节奏服从知识。
- 转场只用于镜头衔接，不替代物体运动。
- 没有匹配的动效时，明确说"库里没有合适的"，不要硬套。

## 预览图生成

```bat
cd D:\AI-Motion-Studio\motion-library\tests\preview
pnpm exec remotion still src/index.tsx Preview out/grid.png --frame=60
```

生成的是 19 个组件的总览网格，用于人工核对组件是否真的渲染正常。

## GitHub 同步

- 默认**只读**：可以查看远程状态，不自动推送。
- `push` 必须由用户在界面上明确确认，接口也要求 `confirm: true`。
- 推送前会先检查工作区是否有未提交修改；有则先本地提交。
- 远程已有内容不会被强制覆盖；拉取使用 `--ff-only`，冲突时停下来报告。

## 许可

除非单个条目另有说明，库内组件均为本项目原创，采用 MIT 许可。天文参数为教学示意，不用于真实星历计算。
