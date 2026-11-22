import type { Config } from 'tailwindcss';

export default {
  content: ['./apps/**/*.{html,ts}', './libs/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        page: 'var(--color-bg-page)',
        surface: 'var(--color-surface)',
        ink: 'var(--color-ink)',
        muted: 'var(--color-muted)',
        border: 'var(--color-border)',
        card: 'var(--color-card)',
        foreground: 'var(--color-foreground)',
        brand: {
          primary: 'var(--color-brand-primary)',
          secondary: 'var(--color-brand-secondary)',
        },
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        container: 'var(--radius-container)',
        card: 'var(--radius-card)',
        booking: 'var(--radius-booking)',
        button: 'var(--radius-button)',
        input: 'var(--radius-input)',
      },
      boxShadow: {
        booking: 'var(--shadow-booking)',
        card: 'var(--shadow-card)',
        popover: 'var(--shadow-popover)',
      },
      maxWidth: {
        content: 'var(--max-width-content)',
      },
      backgroundImage: {
        'hero-scrim': 'var(--gradient-hero)',
        'card-scrim': 'var(--gradient-card-scrim)',
      },
    },
  },
} satisfies Config;
