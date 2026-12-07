import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '1.5rem',
      screens: {
        '2xl': '1320px',
      },
    },
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0F2544',
          50: '#EEF3F9',
          100: '#D4E0F0',
          200: '#A9C1E0',
          500: '#274C7E',
          700: '#16355E',
          800: '#0F2544',
          900: '#09172B',
        },
        terracotta: {
          DEFAULT: '#D96B27',
          50: '#FDF3EC',
          100: '#FAE0CF',
          500: '#D96B27',
          600: '#BE5719',
          700: '#9B4512',
        },
        cream: {
          DEFAULT: '#FAF8F5',
          100: '#F4F0EA',
          200: '#E8E2D8',
        },
        charcoal: {
          DEFAULT: '#1E242B',
          muted: '#5A6572',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 37, 68, 0.06), 0 4px 16px rgba(15, 37, 68, 0.04)',
        elevated: '0 8px 30px rgba(15, 37, 68, 0.09)',
      },
    },
  },
  plugins: [],
};

export default config;
