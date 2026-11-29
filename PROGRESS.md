# 进度（PROGRESS）

> 任何 AI 接手前先读这一页。**版本号以本文件与 `registry.json` 的 `version` 为准**，两者必须一致。
> 最后更新：2026-11-29 ｜ 当前版本：**0.6.1**

---

## 1. 当前版本

| 项 | 值 |
|---|---|
| 版本 | 0.6.1（工作台兼容层：JSON Schema + 自动检查；承 0.6.0 纸艺与定格） |
| 上一版本 | 0.6.0（已推送 GitHub，提交 `c23569e`，标签 `v0.6.0`） |
| 目标 | 纸艺/定格动效 + 上游工程归档与授权核查 |
| 状态 | 0.6.1 待提交；0.6.0 已推送 `main` + 标签 `v0.6.0` |

---

## 2. 已完成

### 2.1 知识库主体（0.1.0 – 0.4.0）

- [x] `components/` 34 个 Remotion 组件，14 个分类全部非空
- [x] `effects/` 34 份效果文档（目的、适用/不适用、参数、依赖、组合）
- [x] `rules/` 11 个文件、**89 条编号**（含 4 条别名）
- [x] `cases/` 12 个（好 3 / 坏 9，全部 `derived`）
- [x] `combinations/` 7 个组合镜头，全部实渲染 MP4 且 `tested.status: passed`
- [x] `tests/checks/run-checks.mjs` 13 项画面检查 + 正反例 fixture
- [x] `registry.json` 机器可读索引（0.4.0 起含 combinations / tests）
- [x] K-01/K-02/K-03 三个已知缺陷：2 个已修，1 个已通过 `accentInk` 解决

### 2.2 本次 0.5.0

- [x] `audio/` 目录：`index.json`（9 分类 + 响度标准 + 命名规则）、`schema.json`、`_template.json`、`README.md`
- [x] `audio/links.json`：34 个动效逐个给出音频推荐（**默认全音效，全部有推荐，无默认静音项**）
- [x] `audio/combinations.json`：4 个音画组合蓝图（切点 whoosh、齿轮运转、色块盖章、BGM 卡点），`auditStatus: spec`
- [x] `tests/audio/analyze.mjs`：容器/时长/采样率/声道/比特率/峰值/RMS/LUFS/真峰值/BPM/拍点/静音段/能量段落
- [x] `tests/audio/ingest.mjs`：dry-run 生成条目 + `--write` 写索引（sha256 去重、编号冲突拦截）
- [x] `tests/audio/make-fixture.mjs`：生成 120 BPM 点击轨与 440 Hz 正弦，用于验证分析工具
- [x] `tests/checks/validate-audio.mjs`：292 项检查，0 失败
- [x] 规则 AS-06 ~ AS-10（入库标准、响度与真峰值、循环与淡入淡出、许可证与可再分发、音画关联与偏移）
- [x] `references/video-replication.md`（视频动效复刻规范）
- [x] `references/audio-library.md`（音频库技术说明与调用方式）
- [x] `HANDOVER.md`（跨 AI 交接）＋ 本文件
- [x] `registry.json` 0.6.0：新增 `paper` 分类、5 个动效、`paper-craft.md`、规则计数 81 → 89、组合 4 → 7、音频 assets 2 条受限索引

---

## 3. 正在处理

- 无进行中的资源。音频库 `assets` 为空，等待用户提供第一份音频素材。

---

## 4. 未完成 / 待办

| # | 事项 | 阻塞原因 | 需要谁 |
|---|---|---|---|
| 1 | 推送 0.5.0 到 GitHub `main` + 标签 | 用户已授权（2026-11-29） | 本次执行 |
| 2 | 音频库首条素材入库 | 尚无音频文件 | 用户提供 |
| 3 | 参考视频复刻首个案例 | 尚无参考视频 | 用户提供 |
| 4 | `accentInk` 之外的 K-03 遗留（`muted` 3.35:1 仅限大字号） | 已按规则约束，无需改码 | — |

---

## 5. 待测试

| 层 | 项目 | 状态 |
|---|---|---|
| 程序 | `tests/validate-library.mjs` | 见 §7 实测记录 |
| 程序 | `tests/checks/validate-audio.mjs` | 292 项 / 0 失败 / 5 条真实警告 |
| 程序 | `tests/checks/run-checks.mjs`（13 项） | 正例 PASS、反例 1 退出码 |
| 程序 | `tsc --noEmit` | 0 error |
| 程序 | 音频分析工具 | 120 BPM 点击轨 BPM 119.2（±1）、440 Hz 正弦判定"无节奏" |
| 视觉 | 组合镜头与参考片比对 | `pending`：无参考片 |
| 人工 | 音画组合听感 | `pending`：无音频 |

---

## 6. 用户确认结论（2026-11-29）

| # | 事项 | 结论 |
|---|---|---|
| 1 | 发布 0.5.0 | 已确认，授权推送 `main` 与标签 `v0.5.0`（快进，无 force） |
| 2 | 音频分类 | 保留 9 个，后续按素材灵活扩展变体 |
| 3 | 响度 | -16 LUFS / ≤ -1 dBTP 为默认成片目标，音效 -6 dBFS 为参考峰值，**可调**，不作强制固定值 |
| 4 | 旁白 | 当前不需要人声配音，旁白下 BGM -26 LUFS 仅作未来预留 |
| 5 | 默认全音效 | 制作的视频默认都是全音效：`safe-area` / `beam-inset` 不再默认静音，29 个动效全部配声音；`AS-05` 改为「全音效下的呼吸点」 |
| 6 | AS-06~AS-10 | 暂时保留 `ai-proposal` 状态，结合真实视频效果再确认 |
| 7 | 空资源 | 音频空库、复刻 0、视觉/人工 `pending` 如实保留，不造资源 |
| 8 | 组合分层 | 区分 `general`（通用、优先积累）/ `specific`（专项） |
| 9 | 交接文档 | AGENTS / SKILL / HANDOVER / PROGRESS 四份齐备，换 AI 可直读 |

仍待素材：真实音频、参考视频、视觉层与人工层审核。

## 7. 实测记录

### 0.5.0（2026-11-29，设备 d_KNZc5xWSoc8c + 沙箱）

```
node tests/validate-library.mjs          → 1454 项检查 / 0 失败 / 0 警告 / RESULT: PASS
node tests/checks/validate-audio.mjs     → 301 项检查 / 0 失败 / 5 警告 / RESULT: PASS
node tests/checks/run-checks.mjs sample  → RESULT: PASS（退出码 0，CHK-A12 为 pending）
node tests/checks/run-checks.mjs bad     → RESULT: FAIL（反例 20 项全命中，退出码 1）
cd tests/preview && tsc --noEmit -p tsconfig.json → 0 error
node tests/audio/analyze.mjs click-120bpm.wav
  → 8s / 22050 Hz / 1ch / 峰值 -1.17 dBFS / 综合响度 -22.0 LUFS / BPM 119.2 / 拍点 15 个
node tests/audio/analyze.mjs tone-440.wav
  → BPM 无节奏（rhythmProminence 0.001）/ 峰值 -18.06 dBFS
```

已知限制：BPM 由 onset 自相关估计，自由速度与弱鼓点素材置信度低；LUFS 取 ebur128 综合值，超短音效以峰值为准。

---

## 8. 下一步（按顺序）

1. 用户确认 → `git push origin main` 并打 `v0.5.0` 标签
2. 收到音频素材 → `ingest.mjs --write` → `validate-audio.mjs` → 更新 `audio/index.json` 计数
3. 收到参考视频 → 按 `references/video-replication.md` 复刻 → 新组件进 `components/` + `effects/` + `registry.json`
4. 每条规则经用户确认后把 `feedback/approved-rules.json` 的 `sourceType` 从 `ai-proposal` 改为 `user-confirmed`
