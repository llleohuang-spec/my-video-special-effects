/**
 * 视觉系统单一来源。AI 应根据 design.json 修改这里，组件不得硬编码颜色。
 */
export const theme = {
  palette: {
    background: "#F7F5F0",
    surface: "#FFFFFF",
    ink: "#23211E",
    muted: "#8C857B",
    line: "#D9D3C8",
    accent: "#C4552D",
    /** 浅底上的文字专用（5.34:1）；accent 只用于色块/描边/图形 */
    accentInk: "#A8481F",
    accentSoft: "#E8B39C",
    secondary: "#2F5D62",
    highlight: "#E9C46A",
    danger: "#B23A2E",
  },
  fonts: {
    sans: "'Inter', 'Noto Sans SC', 'Microsoft YaHei', 'Segoe UI', sans-serif",
    serif: "'Noto Serif SC', Georgia, serif",
    mono: "'JetBrains Mono', 'Consolas', monospace",
  },
  type: {
    hero: 96,
    title: 64,
    subtitle: 36,
    body: 28,
    label: 22,
    micro: 16,
  },
  grid: 8,
  radius: 4,
  safeArea: 0.06,
} as const;

export type Theme = typeof theme;
