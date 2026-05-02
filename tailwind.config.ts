import type { Config } from 'tailwindcss';

// Note: This project uses Tailwind v4 which is primarily configured via CSS (@theme in globals.css).
// This file exists for tooling compatibility and documents the brand colour tokens.
// The actual colour tokens are defined in src/app/globals.css under @theme inline.
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        eco: {
          DEFAULT: '#2E7D32',
          light: '#4CAF50',
          muted: '#E8F5E9',
        },
      },
    },
  },
  plugins: [],
};

export default config;
