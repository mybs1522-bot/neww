/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './*.{ts,tsx}', './pages/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}', './services/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Roboto Condensed"', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
        heading: ['"Roboto Condensed"', 'sans-serif'],
        display: ['"Roboto Condensed"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        hand: ['"Caveat"', 'cursive'],
      },
      colors: {
        grid: '#e4e4e7',
        border: '#e4e4e7',
      },
      boxShadow: {
        premium: '0 20px 40px -15px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.2)',
        card: '0 1px 3px rgba(0,0,0,0.05)',
      },
    },
  },
  plugins: [],
};
