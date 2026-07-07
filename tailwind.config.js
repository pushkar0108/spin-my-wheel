/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        surface: '#FFFFFF',
        'surface-secondary': '#FAFAFA',
        border: '#E9E7E4',
        'text-primary': '#111111',
        'text-secondary': '#6B7280',
        accent: {
          DEFAULT: '#F1334E',
          hover: '#D91F3C',
        },
        'accent-secondary': '#FF6A3D',
        pill: '#F4F4F5',
      },
      borderRadius: {
        card: '20px',
      },
    }
  },
  plugins: [],
}
