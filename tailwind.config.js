/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        splitwise: {
          teal: '#1cc29f',
          'teal-dark': '#148c73',
          'teal-light': '#e8f9f5',
          orange: '#ff652f',
          'orange-light': '#fff1ed',
          mint: '#5bc5a7',
          'mint-light': '#ecfdf5',
          gray: '#f6f6f6',
          border: '#e2e8f0',
          text: '#333333',
          muted: '#6b7280',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
