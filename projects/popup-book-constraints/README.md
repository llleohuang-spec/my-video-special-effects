# 立体书 · Pop-up Book Constraints

A 38.2 s stop-motion style [HyperFrames](https://hyperframes.heygen.com) composition (1920×1080, zh-CN).

Talking with Gemini over several rounds, each round produces one page. The five pages are bound into a pop-up book with five pull-tabs: world & story, time span, era, visual style, rhythm & sound. Each constraint you pull raises another layer. At the end, among flat grey printouts, only this book stands up.

## Structure

- `index.html` — root composition: a single Three.js canvas, a caption track and two audio stems
- `compositions/captions.html` — burned-in paper-strip captions (SRT #64–#79)
- `src/` — the paper set (`scene.js`, `art.js`, `paper.js`), timing constants (`timeline.js`) and the handmade stop-motion layer (`handmade.js`)
- `scripts/sound.mjs` — deterministic paper foley + music-box score → `assets/audio/*.wav`
- `scripts/fetch-fonts.mjs` — fetches the subset web fonts in `assets/fonts/`
- `assets/vendor/three/` — vendored Three.js module

## Composition variables

| id | meaning | default |
| --- | --- | --- |
| `captions` | burn in captions | `true` |
| `fps` | TIME: stop-motion frame rate (8 / 12 / 24) | `12` |
| `jitter` | SPACE: hand-placed offset | `1` |
| `boil` | FORM: edge boil | `1` |
| `matter` | MATTER: paper grain | `1` |
| `flicker` | LIGHT: exposure flicker | `1` |

## Commands

```bash
npm run dev      # Studio preview
npm run check    # lint + runtime + layout + motion + contrast
npm run render   # render MP4 to renders/
npx hyperframes@0.8.64 render --variables '{"captions":false}'   # clean plate
node scripts/sound.mjs                                             # regenerate audio stems
```

Requires Node.js ≥ 22 and FFmpeg. The HyperFrames CLI is pinned to `0.8.64` via `npx`.
