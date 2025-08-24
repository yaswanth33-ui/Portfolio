/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './content/**/*.{md,mdx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      colors: {
        neon: {
          pink: '#ff008c',
          cyan: '#00f5ff',
          purple: '#7a5cff'
        }
      },
      backgroundImage: {
        'grid-radial': 'radial-gradient(circle at center, rgba(255,255,255,0.1) 0, transparent 60%)'
      }
    }
  },
  plugins: []
};
