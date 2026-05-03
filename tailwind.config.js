import daisyui from 'daisyui';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{html,js,svelte,ts}'],
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        camping: {
          primary: '#4ade80',
          secondary: '#2dd4bf',
          accent: '#f97316',
          neutral: '#1f2937',
          'base-100': '#f9fafb',
          info: '#3b82f6',
          success: '#10b981',
          warning: '#f59e0b',
          error: '#ef4444'
        }
      }
    ]
  }
};
