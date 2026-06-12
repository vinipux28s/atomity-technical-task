export const tokens = {
  colors: {
    bgPrimary: "var(--color-bg-primary)",
    bgSecondary: "var(--color-bg-secondary)",
    textPrimary: "var(--color-text-primary)",
    textSecondary: "var(--color-text-secondary)",
    accentPrimary: "var(--color-accent-primary)", // Atomity Green
    accentSuccess: "var(--color-accent-success)",
    borderMuted: "var(--color-border-muted)",
  },
  transitions: {
    springDefault: { type: "spring", stiffness: 300, damping: 30 },
  }
} as const;