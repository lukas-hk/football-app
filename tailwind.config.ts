import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#0a7a42',
        header: '#075c31',
        live: '#e60023',
        gold: '#c98a00',
        page: '#f2f5f2',
        ink: '#17211a',
        muted: '#68766c',
        divider: '#e2eae3',
      },
      fontFamily: {
        sans: ["'PingFang HK'", "'PingFang TC'", "'Microsoft JhengHei'", "'Noto Sans TC'", 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
