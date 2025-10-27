/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#0B3C8D',
        accent: '#00D8B4',
        copper: '#B87333',
        slate: '#0F172A',
        sky: '#F4FBFF',
      },
      fontFamily: {
        sans: ['"Poppins"', '"Inter"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 20px 40px rgba(11,60,141,0.1)',
      },
      backgroundImage: {
        'hero-gradient':
          'radial-gradient(circle at 20% 20%, rgba(0,216,180,0.25), transparent 55%), radial-gradient(circle at 80% 30%, rgba(184,115,51,0.18), transparent 60%), radial-gradient(circle at 50% 80%, rgba(11,60,141,0.2), transparent 70%)',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}

