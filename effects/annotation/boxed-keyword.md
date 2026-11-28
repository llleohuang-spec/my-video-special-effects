# 色块关键词

- **ID**：`boxed-keyword`
- **分类**：标注与引导（`annotation`）
- **组件**：`components/BoxedKeyword.tsx` → `BoxedKeyword`
- **版本**：1.0.0
- **来源**：FocusKinetic 复刻（llleohuang-spec/my-video-special-effects）
- **许可证**：MIT · 本项目原创

## 用途

把关键词装进圆角色块并按方向推入，替代整句加粗，让重点自己跳出来。

适合：
- 术语落地
- 结论强调
- 数值高亮

不适合：
- 整句染色
- 多行文字
- 需要同时看多处重点

## 它解决什么表达问题

关键词淹没在句子里，观众找不到重点

- **适合的知识内容**：术语、结论、关键数值
- **适合的视频阶段**：讲解中的强调

## 参数

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `text` | string | — | 关键词（建议 ≤8 字） |
| `fontSize` | number | `96` | 字号 |
| `boxColor` | string | `theme.palette.accentSoft` | 色块底色 |
| `from` | string | `left` | 入场方向 |
| `note` | string | — | 右下角短注记 |

参数可调范围：fontSize 48–140；paddingX 20–60px

## 节奏

- 推荐时长：1–6 秒
- 运动强度：low
- 运动曲线：spring(damping 200, mass 0.5, stiffness 210)
- 音乐卡点：适合落在重拍，但不要连续三个镜头都用

## 组合

- 可与：callout、leader
- 避免与：同屏两个以上色块（焦点竞争）

## 依赖与测试

- 依赖：remotion、react
- 渲染成本：low
- 测试：tsc 通过；Preview 网格 frame=90 实渲染
- 预览：`previews/boxed-keyword.png`
