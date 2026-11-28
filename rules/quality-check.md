# 质量检查与验收规范（quality-check）

> 版本 1.0.0 · 状态 approved · 2026-11-29
> 原则：**没有跑过的测试不能写"通过"**。无法在本机验证的，标 `pending` 并写清阻塞原因。

## 一、组件入库验收（QC-01 ~ QC-09）

| 编号 | 检查项 | 方法 | 通过标准 |
|---|---|---|---|
| QC-01 | 能否运行 | `cd tests/preview && pnpm exec tsc --noEmit` | 0 error |
| QC-02 | 能否预览/渲染 | `pnpm exec remotion still src/index.tsx Preview out/grid.png --frame=150` | 命令退出码 0，`out/grid.png` 生成 |
| QC-03 | 参数可改 | 修改 `defaults` 中至少 2 个参数后重新渲染 | 画面可见变化，无报错 |
| QC-04 | 运动连续 | 逐帧检查起止与极值 | 无跳帧、无方向突变、无闪烁 |
| QC-05 | 引擎兼容 | 依赖检查 | 仅依赖 remotion / react / d3-scale / d3-shape / katex |
| QC-06 | 无多余依赖 | 读 `package.json` 与 import | 无未使用的第三方包 |
| QC-07 | 可重复渲染 | 同帧渲染两次比对 | 两次输出哈希一致（帧确定性） |
| QC-08 | 安全 | 静态检查 | 无 `eval`、无网络请求、无 `dangerouslySetInnerHTML` 注入外部内容 |
| QC-09 | 来源与许可 | 读 `effect.json` | `source`、`license` 非空且可追溯 |

**状态取值**：`passed`（本机已跑）/ `pending`（未跑或有阻塞）/ `failed`（跑过但未通过）。禁止用 `true/false` 之外的模糊表述。

## 二、可量化规则检查（QC-10 ~ QC-16）

| 编号 | 检查项 | 计算方式 | 阈值 |
|---|---|---|---|
| QC-10 | 文字密度 | 单屏汉字数、行数 | ≤ 3 行，标题 ≤ 14 字/行，说明 ≤ 20 字/行 |
| QC-11 | 阅读时间 | `字数 ÷ 5 + 0.8s` | 实际停留 ≥ 计算值，且 ≥ 1.2s |
| QC-12 | 元素越界 | 元素包围盒 vs 画布 | 全部在画布内 |
| QC-13 | 安全区 | 包围盒 vs `safeArea=0.06` 内框 | 文字/标注不越线 |
| QC-14 | 时间轴 | 关键事件帧序列 | 单调、无重叠、无空帧 |
| QC-15 | 机械穿透 | 啮合件包围盒相交检查 | 相交区域 ≤ 齿高的 15% |
| QC-16 | 音画同步 | 视觉峰值帧 vs 音频起音帧 | 差值 ≤ 1 帧 |

执行方式：QC-10 ~ QC-14 可在 `tests/` 中用脚本逼近（读取分镜 JSON 计算），无法自动化的部分由人工抽帧完成，并在 `tested.note` 中写清"哪几项是人工核对"。

## 三、规范自身的一致性检查

- **QC-17 交叉引用**：`rules/*.md` 中引用的案例文件必须存在（`tests/validate-library.mjs` 校验）。
- **QC-18 编号唯一**：每个规则编号在库内唯一，格式 `XX-NN`。
- **QC-19 索引同步**：新增规则/案例必须同时出现在 `registry.json` 的 `rules` / `cases` 数组，否则校验失败。
- **QC-20 版本记录**：任何规则变更必须在 `CHANGELOG.md` 留痕，并在文件头的版本号递增。

## 四、成片验收清单（人工）

1. 关闭音频看一遍，信息是否完整？
2. 每个镜头能否用一句话说出结论？
3. 文字是否全部读完再切？
4. 机械/科学运动是否物理正确？
5. 是否出现整页平移、无意义闪烁、特效堆叠？
6. 安全区内是否干净？
7. 音乐是否服务内容而非相反？

任一项为否，回到对应 `rules/*.md` 条目修复，不进入发布。

## 五、运行命令

```bat
cd D:\AI-Motion-Studio\motion-library\tests\preview
pnpm exec tsc --noEmit
pnpm exec remotion still src/index.tsx Preview out/grid.png --frame=150
```

```bat
cd D:\AI-Motion-Studio\motion-library
node tests\validate-library.mjs
```
