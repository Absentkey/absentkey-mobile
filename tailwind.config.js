/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
    presets: [require("nativewind/preset")],
    theme: {
        extend: {
            colors: {
                // Primary
                primary: "#1E3A5F",        // Vault Blue
                background: "#FFFFFF",     // Pure White
                surface: "#F4F5F7",        // Mist Gray
                border: "#E5E7EB",

                // Text
                text: "#0F1419",           // Carbon
                "text-secondary": "#5E6977",
                "text-muted": "#8B9AAD",

                // Semantic
                success: "#2D7D46",        // Secure Green
                warning: "#C68B27",        // Caution Amber
                destructive: "#C23B3B",    // Alert Red

                // Accents
                accent: "#4A6FA5",         // Steel Blue
                gold: "#C9A962",           // Brass Gold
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
