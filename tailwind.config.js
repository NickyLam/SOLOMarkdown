/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#1e1e1e',
          surface: '#252526',
          border: '#3c3c3c',
          text: '#cccccc',
          muted: '#858585',
          accent: '#007acc',
        },
        light: {
          bg: '#ffffff',
          surface: '#f3f3f3',
          border: '#e1e1e1',
          text: '#333333',
          muted: '#666666',
          accent: '#007acc',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      fontSize: {
        'editor': '14px',
      },
    },
  },
  plugins: [],
}