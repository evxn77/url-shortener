/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        display: ["'Sora'", "sans-serif"],
        body: ["'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        ink: {
          950: "#050810",
          900: "#090d1a",
          800: "#0f1628",
          700: "#162038",
          600: "#1e2d4d",
        },
        neon: {
          DEFAULT: "#00e5ff",
          dim: "#00b8cc",
          glow: "rgba(0,229,255,0.15)",
        },
        jade: {
          DEFAULT: "#00ffa3",
          dim: "#00cc82",
        },
        coral: {
          DEFAULT: "#ff6b6b",
          dim: "#cc5555",
        },
        amber: {
          glow: "#ffb347",
        },
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease forwards",
        "slide-up": "slideUp 0.4s ease forwards",
        "pulse-neon": "pulseNeon 2s ease-in-out infinite",
        shimmer: "shimmer 1.5s infinite",
        float: "float 3s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: "translateY(20px)" }, to: { opacity: 1, transform: "translateY(0)" } },
        pulseNeon: {
          "0%, 100%": { boxShadow: "0 0 8px rgba(0,229,255,0.4)" },
          "50%": { boxShadow: "0 0 24px rgba(0,229,255,0.8)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      backgroundImage: {
        "grid-pattern": "linear-gradient(rgba(0,229,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,229,255,0.03) 1px, transparent 1px)",
        "neon-glow": "radial-gradient(ellipse at center, rgba(0,229,255,0.15) 0%, transparent 70%)",
      },
      backgroundSize: {
        grid: "40px 40px",
      },
    },
  },
  plugins: [],
};
