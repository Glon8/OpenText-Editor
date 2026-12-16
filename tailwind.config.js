export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { chrome: '#eceff4', line: '#d3d9e3', ink: '#1b2230', mute: '#667086', accent: '#0f766e' },
    fontFamily: { ui: ['"Segoe UI Variable"', '"Segoe UI"', 'system-ui', '-apple-system', 'sans-serif'],
                  mono: ['"Cascadia Code"', '"JetBrains Mono"', 'Consolas', 'ui-monospace', 'monospace'] },
  } },
};
