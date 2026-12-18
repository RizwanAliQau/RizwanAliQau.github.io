/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Source Serif 4 Variable"', 'Georgia', 'Cambria', 'serif'],
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
      },
      colors: {
        // Light theme text
        ink: {
          DEFAULT: '#0F1B2D',
          muted: '#475569',
          faint: '#64748B',
        },
        // Hairlines and surfaces
        line: {
          DEFAULT: '#E2E8F0',
          strong: '#CBD5E1',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          alt: '#F7F9FC',
        },
        // Brand blue, matched to the CV
        accent: {
          DEFAULT: '#1E4E8C',
          deep: '#163B6B',
          soft: '#EAF1FA',
          bright: '#8FB8EA',
        },
        // Dark theme surfaces
        night: {
          DEFAULT: '#0B1220',
          raised: '#111B2E',
          line: '#1F2A3F',
        },
      },
      maxWidth: {
        prose: '68ch',
        site: '72rem',
      },
    },
  },
  plugins: [],
};
