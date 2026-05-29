module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        vortex: {
          black: '#050609',
          surface: '#091017',
          accent: '#00f3ff',
          pulse: '#a55cff',
          electric: '#33b7ff'
        }
      },
      boxShadow: {
        glow: '0 0 30px rgba(0, 243, 255, 0.16)',
        purple: '0 0 32px rgba(165, 92, 255, 0.2)'
      }
    }
  },
  plugins: []
};
