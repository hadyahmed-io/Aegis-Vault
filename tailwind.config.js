/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        aegis: {
          bg: '#060A15',
          sidebar: '#080D1C',
          card: '#11182C',
          secondary: '#151D34',
          elevated: '#192440',
          blue: '#1764F5',
          electric: '#258BFF',
          cyan: '#18D5EE',
          success: '#12D99B',
          warning: '#FFB52E',
          danger: '#F04472',
          purple: '#6335E9',
          violet: '#804DF8',
          text: '#F3F6FF',
          subtext: '#A5B1CE',
          muted: '#6E7FA3',
          border: '#1E2C4F',
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Cascadia Code', 'Fira Code', 'Consolas', 'monospace']
      },
      boxShadow: {
        'card': '0 10px 28px -6px rgba(0, 0, 0, 0.55), inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
        'elevated': '0 16px 38px -8px rgba(0, 0, 0, 0.7), inset 0 1px 0 0 rgba(255, 255, 255, 0.07)',
        'accent': '0 4px 18px -2px rgba(23, 100, 245, 0.45)',
        'blue-glow': '0 0 20px -2px rgba(37, 139, 255, 0.4)',
        'purple-glow': '0 0 20px -2px rgba(99, 53, 233, 0.45)',
        'green-glow': '0 0 18px -2px rgba(18, 217, 155, 0.35)',
        'modal': '0 28px 72px -12px rgba(0, 0, 0, 0.85), 0 0 0 1px #1E2C4F',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 160ms cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in': 'scaleIn 180ms cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-up': 'slideUp 200ms cubic-bezier(0.16, 1, 0.3, 1)',
        'shimmer': 'shimmer 2.4s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.97) translateY(4px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        }
      }
    },
  },
  plugins: [],
};
