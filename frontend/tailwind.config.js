/** @type {import('tailwindcss').Config} */
const navy = {
  50: '#F0F3F6', 100: '#D9E1E9', 200: '#B3C3D3', 300: '#8DA5BD', 400: '#6787A7',
  500: '#416991', 600: '#345675', 700: '#28445F', 800: '#1B3A5C', 900: '#152E49', 950: '#0D1D2E'
}

const burgundy = {
  50: '#F7F0F1', 100: '#E9DADD', 200: '#D3B5BB', 300: '#BD9098', 400: '#A66A76',
  500: '#904F5D', 600: '#7F3B4A', 700: '#6B2737', 800: '#561F2C', 900: '#401821', 950: '#2A1016'
}

const neutral = {
  50: '#FBFAF7', 100: '#F5F1E8', 200: '#DCD5C7', 300: '#C9C1B4', 400: '#969184',
  500: '#6C7A89', 600: '#5B6876', 700: '#46515E', 800: '#35404D', 900: '#26313F', 950: '#171E27'
}

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      gridTemplateColumns:{
        'auto':'repeat(auto-fill, minmax(200px, 1fr))'
      },
      colors:{
        primary: '#14A9DF',
        accent: '#28328C',
        background: '#F5F7FA',
        surface: '#FFFFFF',
        textPrimary: '#26313F',
        textMuted: '#6C7A89',
        border: '#E1E7E9',
        gray: neutral,
        slate: neutral,
        zinc: neutral,
        stone: neutral,
        blue: navy,
        teal: navy,
        cyan: navy,
        sky: navy,
        indigo: navy,
        violet: navy,
        emerald: navy,
        green: navy,
        red: burgundy,
        rose: burgundy,
        amber: burgundy,
        orange: burgundy,
        yellow: burgundy,
        pink: burgundy,
        fuchsia: burgundy,
        purple: burgundy
      },
      borderRadius: {
        none: '0',
        sm: '0.375rem',
        DEFAULT: '0.5rem',
        md: '0.5rem',
        lg: '0.75rem',
        xl: '0.875rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
        full: '9999px'
      }
    },
  },
  plugins: [],
}