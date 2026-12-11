/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#0b0f19", // DashDarkX main bg
        foreground: "#f8fafc", // Defines text-foreground
        surface: "#111827",    // Sidebar/Card bg
        primary: {
          DEFAULT: "#3b82f6",  // DashDarkX blue accent
          foreground: "#ffffff",
        },
        muted: {
          DEFAULT: "#1f2937",
          foreground: "#9ca3af",
        },
        border: "#1f2937",
        ring: "#3b82f6",       // Defines outline-ring
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}