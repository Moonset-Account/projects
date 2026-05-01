import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  content: [
    'components/**/*.{js,vue,ts}',
    'layouts/**/*.vue',
    'pages/**/*.vue',
    'plugins/**/*.{js,ts}',
    'app.vue',
    'error.vue'
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef7f2',
          100: '#fdede0',
          200: '#f9d5bf',
          300: '#f4b691',
          400: '#ec8d5a',
          500: '#e36b32',
          600: '#d45224',
          700: '#b03f1e',
          800: '#8c351e',
          900: '#722f1c',
          950: '#3d150c'
        },
        neutral: {
          50: '#fafaf9',
          100: '#f5f5f4',
          200: '#e7e5e4',
          300: '#d6d3d1',
          400: '#a8a29e',
          500: '#78716c',
          600: '#57534e',
          700: '#44403c',
          800: '#292524',
          900: '#1c1917',
          950: '#0c0a09'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Noto Serif SC"', 'serif']
      },
      boxShadow: {
        'inner-subtle': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
        'dropdown': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)'
      }
    }
  },
  plugins: []
}
