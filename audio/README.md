# 音频资源库（v0.5.0）

与 `components/` 同级的独立资源库。**当前 `assets` 为空是真实状态**——尚未收到任何可入库音频，索引、Schema 与工具链已就绪。

## 目录

```
audio/
├─ README.md            # 本文件
├─ index.json           # 音频总索引（分类、响度标准、命名规则、assets[]）
├─ schema.json          # 单条资产的 JSON Schema（校验用）
├─ _template.json       # 入库模板
├─ links.json           # 动效 ↔ 音频推荐关系（29 个动效全覆盖）
├─ combinations.json    # 音画组合蓝图（组件 + 音频 + 偏移 + 混音）
├─ sfx/<category>/      # 音效按 9 个分类分子目录
└─ music/               # 背景音乐（伴生 <id>.analysis.json）
```

## 分类（9 类）

| id | 名称 | 典型时长 | 默认增益 |
|---|---|---|---|
| `transition` | 转场音效 | 150–900 ms | -6 dB |
| `mechanical` | 机械音效 | 200–3000 ms | -8 dB |
| `impact` | 碰撞与接触 | 60–600 ms | -5 dB |
| `tech` | 科技音效 | 100–1500 ms | -7 dB |
| `particle` | 粒子与空间 | 300–4000 ms | -9 dB |
| `ui-prompt` | 提示音 | 40–400 ms | -8 dB |
| `ambience` | 环境音 | 3–60 s | -18 dB |
| `music` | 背景音乐 | 15–300 s | -14 dB |
| `sync-design` | 音画组合 | — | 0 dB |

## 每条资产必须记录的字段

编号、名称、分类、路径、格式、时长、采样率、声道、比特率、情绪与听觉特征、适用/不适用场景、对应动效与偏移、峰值时刻、推荐增益、循环条件、来源与许可证、sha256、测试状态。

字段定义以 `schema.json` 为准，**不要**只写自然语言。复制 `_template.json` 起手。

## 命名

- 音效：`sfx-<category>-<character>-<variant>`，如 `sfx-transition-whoosh-01`
- 音乐：`bgm-<mood>-<bpm>-<variant>`，如 `bgm-tense-120-main`
- 同一素材不同长度用 `-short`/`-long`，不同调性用 `-dark`/`-bright`；**不复用旧编号**

## 响度标准

| 用途 | 目标 |
|---|---|
| 综合响度 | -16 LUFS |
| 真峰值 | ≤ -1 dBTP |
| 音效峰值 | -6 dBFS |
| 旁白 | -16 LUFS |
| 旁白下的 BGM | -26 LUFS（侧链 20 ms / 250 ms） |

短音效以峰值控制为准，音乐以整体 LUFS 为准。

## 入库流程

```bash
# 1. 分析（不写库，先看数值）
node tests/audio/analyze.mjs <file> --json

# 2. 生成条目草稿
node tests/audio/ingest.mjs <file> --category transition --license "CC0"

# 3. 校验索引
node tests/checks/validate-audio.mjs
```

`analyze.mjs` 输出：容器/编码、时长、采样率、声道、比特率、峰值 dBFS、RMS dBFS、综合响度 LUFS、真峰值、BPM 与置信度、前 32 个拍点、静音段、能量段落。

## 许可证

- `redistributable: true` 才允许提交音频文件本身。
- 受限音频：`path: null`，只保留索引、使用说明与分析结果，**文件不进仓库**。
- 无法干净分离的混合音轨（人声+音乐+音效）**不得**拆成独立音效登记，只能记录声音设计规律。

## 与动效的关联

`links.json` 给出 29 个动效的推荐音频分类、偏移与禁用场景。**默认全音效**：29 个动效全部有推荐声音，`silence` 均为 `false`；未来确需留白才标 `true` 并写明理由。

## 测试状态

- `pending`：已登记未解码
- `decoded`：ffmpeg 可解码，未做听感确认
- `passed`：解码 + 听感 + 音画对齐都通过
- `blocked`：格式或授权有问题

**不得**把 `pending` 写成 `passed`。
