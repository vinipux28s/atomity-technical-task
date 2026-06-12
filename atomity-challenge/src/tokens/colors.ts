export const tokens = {
  colors: {
    bgPrimary: "var(--color-bg-primary)",
    bgSecondary: "var(--color-bg-secondary)",
    bgElevated: "var(--color-bg-elevated)",
    bgMuted: "var(--color-bg-muted)",
    textPrimary: "var(--color-text-primary)",
    textSecondary: "var(--color-text-secondary)",
    textInverse: "var(--color-text-inverse)",
    accentPrimary: "var(--color-accent-primary)",
    accentStrong: "var(--color-accent-strong)",
    accentSoft: "var(--color-accent-soft)",
    accentWarning: "var(--color-accent-warning)",
    accentError: "var(--color-accent-error)",
    borderMuted: "var(--color-border-muted)",
    borderStrong: "var(--color-border-strong)",
  },
  radius: {
    sm: "var(--radius-sm)",
    md: "var(--radius-md)",
    lg: "var(--radius-lg)",
    xl: "var(--radius-xl)",
  },
  shadows: {
    panel: "var(--shadow-panel)",
    control: "var(--shadow-control)",
  },
  space: {
    page: "var(--space-page)",
    maxContent: "var(--max-content)",
  },
  transitions: {
    springDefault: { type: "spring", stiffness: 300, damping: 30 },
    springSoft: { type: "spring", stiffness: 140, damping: 22 },
  },
} as const;
