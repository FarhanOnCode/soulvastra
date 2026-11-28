/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#050505',
        'background-secondary': '#0D0D0D',
        surface: '#141414',
        'surface-light': '#1E1E1E',
        'surface-elevated': '#242424',
        'border-custom': '#303030',
        'border-subtle': '#222222',
        'text-main': '#FFFFFF',
        'text-secondary': '#A0A0A0',
        'text-muted': '#6B6B6B',
        brand: {
          red: '#C4151C',
          'red-dark': '#8B0A0F',
          'red-bright': '#E52E2E',
          'red-glow': 'rgba(196, 21, 28, 0.4)',
        }
      },
      fontFamily: {
        editorial: ['Cinzel', 'Playfair Display', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['Space Mono', 'monospace'],
        japanese: ['Noto Serif JP', 'serif']
      },
      animation: {
        'fog-flow-1': 'fogMove1 35s ease-in-out infinite alternate',
        'fog-flow-2': 'fogMove2 45s ease-in-out infinite alternate',
        'fog-flow-3': 'fogMove3 28s ease-in-out infinite alternate',
        'marquee': 'marquee 25s linear infinite',
        'sway': 'sway 4s ease-in-out infinite alternate',
      },
      keyframes: {
        fogMove1: {
          '0%': { transform: 'translate(0%, 0%) scale(1)', opacity: '0.12' },
          '50%': { transform: 'translate(-5%, 8%) scale(1.15)', opacity: '0.22' },
          '100%': { transform: 'translate(8%, -6%) scale(1.05)', opacity: '0.14' }
        },
        fogMove2: {
          '0%': { transform: 'translate(0%, 0%) scale(1.1)', opacity: '0.15' },
          '50%': { transform: 'translate(10%, -8%) scale(0.95)', opacity: '0.25' },
          '100%': { transform: 'translate(-8%, 5%) scale(1.2)', opacity: '0.12' }
        },
        fogMove3: {
          '0%': { transform: 'translate(-5%, -5%) scale(1)', opacity: '0.1' },
          '50%': { transform: 'translate(6%, 6%) scale(1.1)', opacity: '0.2' },
          '100%': { transform: 'translate(-3%, 4%) scale(0.95)', opacity: '0.08' }
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' }
        },
        sway: {
          '0%': { transform: 'rotate(-1.2deg)' },
          '100%': { transform: 'rotate(1.2deg)' }
        }
      }
    },
  },
  plugins: [],
}
