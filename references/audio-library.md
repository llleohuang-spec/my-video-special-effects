# 音频资源库技术说明

> 面向接入方（工作台 / 其他 AI）。字段定义以 `audio/schema.json` 为准，本文解释**为什么**这么设计、**怎么用**。

---

## 1. 目录与文件职责

| 文件 | 职责 | 谁读 |
|---|---|---|
| `audio/index.json` | 分类、响度标准、命名规则、`assets[]` 全量索引 | 检索方、校验脚本 |
| `audio/schema.json` | 单条资产的 JSON Schema | 校验、代码生成 |
| `audio/_template.json` | 入库模板（复制起手） | 维护者 |
| `audio/links.json` | 动效 ↔ 音频推荐关系（29 个动效全覆盖） | 选型方 |
| `audio/combinations.json` | 音画组合蓝图（组件 + 音频 + 偏移 + 混音） | 合成方 |
| `audio/sfx/<category>/` | 音效文件（按 9 分类） | 播放方 |
| `audio/music/` | 背景音乐 | 播放方 |

---

## 2. 字段说明（为什么需要这些）

| 字段 | 类型 | 为什么需要 |
|---|---|---|
| `id` | string | 稳定引用；改名不改 id |
| `category` | enum(9) | 决定默认增益与适用场景 |
| `path` | string \| null | `null` = 受限资源，只存索引 |
| `durationSec` / `sampleRate` / `channels` / `bitrateKbps` | number | 判断能否直接上时间轴 |
| `tags.mood` / `tags.character` | string[] | 按情绪检索（紧张、轻快、机械、空间） |
| `useFor` / `notFor` | string[] | 防止用错场景（这才是索引的价值） |
| `sync.targetComponents` | string[] | 指向 `registry.effects[].id` |
| `sync.offsetMs` | number | 声音相对画面的偏移（负 = 提前） |
| `sync.peakTimes` | number[] | 峰值时刻，用于对齐关键帧 |
| `gain.recommendedDb` | number | 分类默认增益 |
| `gain.peakDbfs` / `gain.lufsIntegrated` | number | 实测值，混音时据此算衰减 |
| `loop` | object | 循环点、淡入淡出，避免爆音 |
| `analysis` | object \| null | 音乐的 BPM/拍点/段落，音效为 `null` |
| `license` | object | 能否再分发；受限资源只留元数据 |
| `checksum` | `{sha256}` | 去重与完整性 |
| `tested` | enum | `pending` / `decoded` / `passed` / `blocked` |

---

## 3. 分析工具

### 3.1 `tests/audio/analyze.mjs`

```bash
node tests/audio/analyze.mjs <file> [--json] [--max-beats 32] [--window 4]
```

输出（`--json` 时）：

```json
{
  "container": "wav", "codec": "pcm_s16le", "durationSec": 8,
  "sampleRate": 22050, "channels": 1, "bitrateKbps": 353,
  "peakDbfs": -1.17, "rmsDbfs": -22.96, "lufsIntegrated": -22, "truePeakDbtp": -1,
  "bpm": 119.2, "bpmConfidence": 0.973, "rhythmProminence": 2.671,
  "beats": [0.464, 0.975, "..."], "silences": [{"startSec": 0.5, "endSec": 0.96}],
  "sections": [{"startSec": 0, "endSec": 4, "rmsDbfs": -21.4, "label": "能量高"}]
}
```

算法：

1. `ffprobe` 取容器/流参数
2. `ffmpeg -af ebur128=peak=true` 取综合响度与真峰值（取末尾 Summary，**不是**每秒瞬时值）
3. 解码为 22050 Hz 单声道 f32
4. 帧能量（1024 窗 / 512 跳）→ onset 包络（正向差分 + 标准化）
5. 自相关 60–200 BPM，乘对数正态速度先验（中心 120）抑制八度错误，抛物线插值细化
6. 包络局部极大（阈值 0.6σ）取拍点
7. `silencedetect=-45dB:d=0.3` 取静音段
8. 4 秒窗 RMS 分三档标能量段落

**限制**（必须原样保留在报告里）：

- 自由速度、弱鼓点、纯持续音 → 返回 `bpm: null`（`rhythmProminence < 0.15`），不编数字
- 密集鼓点可能把两个拍合成一个
- LUFS 对 < 1 秒的音效不稳定，以 `peakDbfs` 为准
- 120 BPM 点击轨实测 119.2（误差 0.7%），不要断言"精确"

### 3.2 `tests/audio/ingest.mjs`

```bash
node tests/audio/ingest.mjs <file> --category transition --license CC0 [--write]
```

- 默认 **dry-run**，只打印条目并提示空字段
- `--write` 才复制文件到 `audio/sfx/<category>/` 并写 `audio/index.json`
- 拒绝：未知分类、不支持的格式、编号冲突、sha256 重复

### 3.3 `tests/checks/validate-audio.mjs`

```bash
node tests/checks/validate-audio.mjs [--decode]
```

校验 292 项：分类 9 个、字段类型、编号格式、哈希唯一、文件存在且哈希一致、`path: null` 与 `redistributable` 不矛盾、links 覆盖全部动效、音画组合引用合法、registry 计数一致。

---

## 4. 响度标准

| 用途 | 目标 | 说明 |
|---|---|---|
| 综合响度 | -16 LUFS | EBU R128 口径 |
| 真峰值 | ≤ -1 dBTP | 防削波 |
| 音效峰值 | -6 dBFS | 短音效以峰值控制 |
| 旁白 | -16 LUFS | 与综合响度一致 |
| 旁白下 BGM | -26 LUFS | 侧链 20 ms / 250 ms |

---

## 5. 与动效的关联怎么用

```js
const links = require("./audio/links.json");
const rec = links.items.find((i) => i.effectId === "scene-cut");
// rec.silence === false
// rec.recommend[0] = { category: "transition", offsetFrames: -6, ... }
const audio = require("./audio/index.json").assets
  .filter((a) => a.category === rec.recommend[0].category)
  .sort((a, b) => a.durationSec - b.durationSec)[0];
// 合成时：audioStart = 画面关键帧 + rec.recommend[0].offsetFrames
```

- **默认全音效**：29 个动效全部有推荐声音，`silence` 均为 `false`（用户 2026-11-29 明确「制作的视频默认都是全音效」）；未来确需留白才标 `true` 并写明理由
- 同一镜头只允许一个主动效发声，第二个起压到 -6 dB 以下，靠电平分层而不是靠静音
- 组合方案见 `audio/combinations.json`，`auditStatus: spec` 表示只有规范、没有实测音频

---

## 6. 许可证与仓库体积

- 只提交原创或明确允许再分发的音频；CC-BY 必须写 `license.author` 与 `license.source`
- 受限资源：`path: null` + `redistributable: false`，文件留在本地 `D:\AI-Motion-Studio\_kb_handoff\`
- 单文件 ≤ 10 MB；大文件放本地，仓库只留索引与分析 JSON
- 混合音轨（人声+音乐+音效）**不得**拆成独立音效登记

---

## 7. 当前状态

`assets` 为空——**尚未收到任何可入库音频**。索引、Schema、分析/入库/校验工具链已就绪并用合成素材验证过。第一份真实音频到位后按 §3.2 入库即可。
