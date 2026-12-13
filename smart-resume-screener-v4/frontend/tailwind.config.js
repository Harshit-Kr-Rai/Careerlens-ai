/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        play: ['"Play"', 'sans-serif']
      },
      colors: {
        obsidian: '#050505',
        carbon: '#0c0c0e',
        crimson: '#e11d48',
        ember: '#ff1f4b'
      }
    }
  },
  plugins: []
};
