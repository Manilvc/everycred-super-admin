module.exports = {
  prefix: '',
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      fontFamily: {
        base: '"Manrope", sans-serif'
      },
      boxShadow: {
        '2sm': '0px 3px 4px rgb(227 227 227 / 29%)'
      },
      colors: {
        primary: '#1e4383'
      }
    }
  },
  variants: {
    extend: {}
  },
  plugins: []
};
