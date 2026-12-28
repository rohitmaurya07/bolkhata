/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary: Warm Orange (#F26B38)
        primary: {
          50: '#FFF0E8',
          100: '#FFE0D0',
          200: '#FBD5C3',
          300: '#F8A987',
          400: '#F58559',
          500: '#F26B38',
          600: '#DE5624',
          700: '#C44314',
          800: '#9A3412',
          900: '#7C2D12',
        },
        brand: {
          50: '#FFF0E8',
          100: '#FFE0D0',
          200: '#FBD5C3',
          300: '#F8A987',
          400: '#F58559',
          500: '#F26B38',
          600: '#DE5624',
          700: '#C44314',
          800: '#9A3412',
          900: '#7C2D12',
        },
        // Secondary: Teal (#168C83)
        secondary: {
          50: '#E5F5F2',
          100: '#CBECE6',
          200: '#BBE5DD',
          500: '#168C83',
          600: '#127870',
          700: '#0F635D',
          800: '#0D4F4A',
        },
        // Accent: Golden Yellow (#F2C14E)
        accent: {
          50: '#FEF9E7',
          100: '#FCF0C8',
          200: '#F6DC92',
          400: '#F2C14E',
          600: '#D99524',
          800: '#85580E',
        },
        // Neutrals & Surfaces
        surface: {
          base: '#F8F7F3',
          card: '#FFFFFF',
          subtle: '#F1EFE9',
          border: '#E2DED7',
          strong: '#C9C3B8',
        },
        warm: {
          50: '#FDFCFA',
          100: '#F8F7F3',
          200: '#F1EFE9',
          300: '#E2DED7',
          400: '#C9C3B8',
        },
        // Text: Charcoal & Readable Secondary
        ink: {
          primary: '#252525',
          secondary: '#686868',
          muted: '#7A7670',
        },
        // Semantic Status Colors
        success: {
          50: '#EBF7F1',
          100: '#D5EFE2',
          200: '#B8DFCD',
          600: '#27845B',
          700: '#1F6D4B',
          800: '#18543A',
        },
        warning: {
          50: '#FEF6E6',
          100: '#FCEBC7',
          200: '#F4D799',
          600: '#D99524',
          700: '#B87A14',
          800: '#85580E',
        },
        danger: {
          50: '#FDF0F0',
          100: '#FAE0E0',
          200: '#F5C2C2',
          600: '#D94B4B',
          700: '#BA3636',
          800: '#912525',
        },
        // Aliases for expense / income
        expense: {
          50: '#FDF0F0',
          100: '#FAE0E0',
          200: '#F5C2C2',
          600: '#D94B4B',
          700: '#BA3636',
          800: '#912525',
        },
        income: {
          50: '#EBF7F1',
          100: '#D5EFE2',
          200: '#B8DFCD',
          600: '#27845B',
          700: '#1F6D4B',
          800: '#18543A',
        },
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Noto Sans Devanagari', 'Noto Sans Gurmukhi', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 2px 6px rgba(37, 37, 37, 0.05), 0 1px 2px rgba(37, 37, 37, 0.04)',
        'elevated': '0 12px 28px -6px rgba(37, 37, 37, 0.14), 0 4px 10px -2px rgba(37, 37, 37, 0.06)',
        'mic': '0 10px 24px -4px rgba(242, 107, 56, 0.38)',
        'mic-active': '0 10px 28px -4px rgba(217, 75, 75, 0.45)',
      },
      borderRadius: {
        'xl': '14px',
        '2xl': '18px',
        '3xl': '24px',
      },
    },
  },
  plugins: [],
}
