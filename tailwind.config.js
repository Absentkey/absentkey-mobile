module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./lib/**/*.{js,jsx,ts,tsx}",
    "./hooks/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#3B5BB8",
        background: "#F7F9FC",
        surface: "#FFFFFF",
        "surface-light": "#F9FAFB",
        border: "rgba(15,23,42,0.08)",
        text: "#0F172A",
        "text-secondary": "#64748B",
        "text-muted": "#94A3B8",
        success: "#059669",
        warning: "#C68B27",
        destructive: "#C23B3B",
        accent: "#3B5BB8",
        gold: "#C9A962",
      },
      fontFamily: {
        sans: ["Outfit_400Regular"],
        "sans-medium": ["Outfit_600SemiBold"],
        "sans-bold": ["Outfit_700Bold"],
        mono: ["JetBrainsMono_400Regular"],
      },
    },
  },
  plugins: [],
};
