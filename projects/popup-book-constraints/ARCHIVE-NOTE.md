# 归档说明：popup-book-constraints

- **上游**：https://github.com/nolangz/popup-book-constraints
- **分支 / 提交**：main @ `2663a5e`（Initial commit，无 tag）
- **上游创建时间**：2026-09-23（meta.json）
- **归档时间**：2026-11-29
- **归档方式**：`git clone` 后按 KB 规则复制，排除 `.git/`、`node_modules/`、`renders/`
- **体积**：约 3.6 MB（源码 + 字体 + 内置 Three.js）

## 为何不含音频

`assets/audio/{foley,musicbox,mix}.wav` 共 3 × 7.3 MB，由 `scripts/sound.mjs` 确定性合成。
仓库**没有任何 LICENSE 文件**，也未在 README / package.json 声明授权，因此这三个 WAV 属于
「受限（All rights reserved）」：**不得入库、不得再分发**。

需要音频时在本地重新生成（输出与原文件 sha256 完全一致）：

```bash
node scripts/sound.mjs   # 输出 assets/audio/{foley,musicbox,mix}.wav，48 kHz / 立体声 / 38.2 s
```

索引与分析结论已录入 `audio/index.json`（`sfx-paper-foley`、`bgm-music-box`，`path: null`）。

## 字体

`assets/fonts/` 下四个 woff2 由 `scripts/fetch-fonts.mjs` 从 Google Fonts 拉取：
Long Cang（OFL）、Noto Serif SC（OFL）、Special Elite（Apache-2.0）。
字体本身遵循各自 OFL/Apache 授权，**可以随仓库分发**，但衍生作品需保留原授权声明。

## 内置第三方

`assets/vendor/three/` 为 Three.js r180 发行文件，MIT License（Copyright 2010-2025 Three.js Authors）。

## 复现渲染

```bash
npx --yes hyperframes@0.8.64 check     # lint / runtime / layout / 对比度
npx --yes hyperframes@0.8.64 render . -o renders/popup.mp4 -f 12
```

本次在设备上用 hyperframes 0.8.64 实跑：check 全部通过（layout 125 帧 0 issue），
render 输出 1920×1080 / 12 fps / 459 帧 / 38.25 s / H.264 + AAC。
