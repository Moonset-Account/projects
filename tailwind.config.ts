import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        luxury: {
          gold: '#D4AF37',
          dark: '#1A1A1A',
          light: '#F5F5F5',
          accent: '#8B4513',
        },
        status: {
          authentic: '#10B981',
          fake: '#EF4444',
          pending: '#F59E0B',
          revoked: '#6B7280',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },
      backgroundImage: {
        'watermark': "url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27100%27 height=%27100%27%3E%3Ctext x=%2750%27 y=%2750%27 font-size=%2712%27 fill=%27%2300000010%27 text-anchor=%27middle%27%3E鉴定证书%3C/text%3E%3C/svg%3E')",
      },
    },
  },
  plugins: [],
};

export default config;
