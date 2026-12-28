/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        sanctuary: {
          primary: "#735C00",
          "primary-hover": "#5E4B00",
          gold: "#D4AF37",
          "gold-soft": "#F7E1A6",
          "gold-ink": "#3C2F05",
          secondary: "#6D5D2F",
          surface: "#FAF6EE",
          "surface-low": "#F6F0E4",
          "surface-mid": "#EFE7D8",
          "surface-high": "#E7DEC9",
          "surface-highest": "#DFD4BC",
          ink: "#231A0E",
          "ink-muted": "#5A4E3B",
          outline: "#7F7663",
          "outline-variant": "#D6C9AE",
          success: "#2E6B47",
          "success-bg": "#E2EFE6",
          "success-ink": "#174329",
          warning: "#9A5B13",
          "warning-bg": "#FBEAD2",
          "warning-ink": "#4A2802"
        }
      },
      fontFamily: {
        "sanctuary-display": ['"Playfair Display"', '"Cinzel"', '"Noto Serif Kannada"', "Georgia", "serif"],
        "sanctuary-body": ['"Poppins"', '"Noto Sans Kannada"', '"Noto Sans Devanagari"', '"Noto Sans Telugu"', '"Noto Sans Tamil"', '"Noto Sans Malayalam"', "system-ui", "sans-serif"],
        "sanctuary-mono": ['"Red Hat Mono"', "ui-monospace", "SFMono-Regular", "Menlo", "monospace"]
      },
      boxShadow: {
        "sanctuary-sm": "0 2px 8px -2px rgba(35, 26, 14, 0.06)",
        "sanctuary-card": "0 6px 20px -6px rgba(35, 26, 14, 0.08), 0 1px 2px rgba(35, 26, 14, 0.03)"
      }
    }
  },
  plugins: []
};
