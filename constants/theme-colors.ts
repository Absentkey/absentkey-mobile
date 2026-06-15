const tailwindConfig = require("../tailwind.config.js");
const palette = tailwindConfig.theme.extend.colors as Record<string, string>;
export const COLORS = {
  primary: palette.primary,
  accent: palette.accent,
  gold: palette.gold,
  background: palette.background,
  surface: palette.surface,
  surfaceLight: palette["surface-light"],
  border: palette.border,
  text: palette.text,
  textSecondary: palette["text-secondary"],
  textMuted: palette["text-muted"],
  success: palette.success,
  warning: palette.warning,
  destructive: palette.destructive,
  onPrimary: "#FFFFFF",
  track: "#D1D5DB",
  illustration: {
    success: "#6BAB7A",
    warning: "#B3996B",
    destructive: "#AB6B6B",
    info: "#6B8FAB",
  },
  kind: {
    note: "#8B76C8",
    photo: "#4A9BB0",
    video: "#B87070",
    document: "#5A9A78",
  },
  avatar: [
    {
      bg: "#F4B8B8",
      color: "#5B2828",
    },
    {
      bg: "#F4C39A",
      color: "#5B341A",
    },
    {
      bg: "#E8CD7A",
      color: "#4A3A14",
    },
    {
      bg: "#BDD89A",
      color: "#2E441E",
    },
    {
      bg: "#9DD9B0",
      color: "#1E4232",
    },
    {
      bg: "#92D6CC",
      color: "#1E423E",
    },
    {
      bg: "#A2CFE6",
      color: "#1E3A52",
    },
    {
      bg: "#B0C2EC",
      color: "#1E2A52",
    },
    {
      bg: "#C5B6E8",
      color: "#2E1E52",
    },
    {
      bg: "#D8B0E0",
      color: "#3E1E48",
    },
    {
      bg: "#EAA8CE",
      color: "#481E36",
    },
    {
      bg: "#F0A9BC",
      color: "#4E1E2A",
    },
  ] as const,
} as const;
