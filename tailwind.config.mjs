/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Source Serif 4 Variable"', 'Georgia', 'Cambria', 'serif'],
        display: ['"Source Serif Display"', '"Source Serif 4 Variable"', 'Georgia', 'serif'],
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
      },
      colors: {
        ink: {
          DEFAULT: '#14202B',
          muted: '#4E5C68',
          faint: '#6B7884',
        },
        line: {
          DEFAULT: '#DDD6C8',
          strong: '#C9C0B0',
        },
        surface: {
          DEFAULT: '#F6F3EC',
          alt: '#EFEBE2',
          card: '#FFFcf7',
        },
        accent: {
          DEFAULT: '#0F5F6B',
          deep: '#0B4852',
          soft: '#E4F1F2',
          bright: '#7EC8C4',
        },
        copper: {
          DEFAULT: '#A97845',
          soft: '#F3E6D4',
        },
        night: {
          DEFAULT: '#0B1218',
          raised: '#121B24',
          line: '#243140',
        },
      },
      maxWidth: {
        prose: '68ch',
        site: '74rem',
      },
      boxShadow: {
        card: '0 1px 1px rgba(20, 32, 43, 0.04), 0 18px 40px -24px rgba(20, 32, 43, 0.28)',
        lift: '0 10px 30px -18px rgba(15, 95, 107, 0.45)',
      },
    },
  },
  plugins: [],
};
