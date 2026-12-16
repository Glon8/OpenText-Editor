export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: {
      ...Object.fromEntries(['chrome', 'line', 'ink', 'mute', 'accent', 'paper', 'soft', 'well'].map((n) => [n, `rgb(var(--${n}) / <alpha-value>)`])),
      viewer: 'rgb(var(--viewer-bg) / <alpha-value>)',
    },
    fontFamily: { ui: ['"Segoe UI Variable"', '"Segoe UI"', 'system-ui', '-apple-system', 'sans-serif'],
                  mono: ['"Cascadia Code"', '"JetBrains Mono"', 'Consolas', 'ui-monospace', 'monospace'] },
  } },
};
