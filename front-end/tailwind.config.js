/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#0b0f19", 
        foreground: "#f8fafc", 
        surface: "#111827",    
        primary: {
          DEFAULT: "#3b82f6",  
          foreground: "#ffffff",
        },
        muted: {
          DEFAULT: "#1f2937",
          foreground: "#9ca3af",
        },
        border: "#1f2937",
        ring: "#3b82f6",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}