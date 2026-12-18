// Single source of truth for how each file extension is interpreted.
// To support a new extension: add one entry here (and, for special files, a viewer in SpecialFileViewer).
const base = { displayMode: 'plain', editable: true, canSave: true, canFormat: false, canPreview: false, syntax: null, viewer: null, viewModes: null, defaultMode: null, readAs: 'text' };
const entry = (o) => ({ ...base, ...o });
const ALL_MODES = ['markdown', 'plain', 'split']; // viewing modes shared by text and Markdown documents
const md = entry({ displayMode: 'markdown', canFormat: true, canPreview: true, viewModes: ALL_MODES, defaultMode: 'markdown' });
const code = (syntax) => entry({ displayMode: 'code', syntax });
// Special files are read-only viewers. readAs: 'binary' gives the viewer the raw bytes, 'text' the decoded text.
const special = (viewer, readAs = 'binary') => entry({ displayMode: 'special', editable: false, canSave: false, canFormat: false, canPreview: true, viewer, readAs });

export const EXTENSIONS = {
  txt: entry({ canFormat: true, canPreview: true, viewModes: ALL_MODES, defaultMode: 'plain' }), log: entry({}),
  md, markdown: md,
  rs: code('rust'), js: code('javascript'), mjs: code('javascript'), cjs: code('javascript'),
  jsx: code('jsx'), ts: code('typescript'), tsx: code('tsx'), json: code('json'),
  html: code('html'), htm: code('html'), css: code('css'), py: code('python'), sql: code('sql'),
  pdf: special('pdf'), docx: special('docx'), xls: special('spreadsheet'), xlsx: special('spreadsheet'), ods: special('spreadsheet'),
  csv: special('csv', 'text'), pptx: special('presentation'), rtf: special('rtf'), odt: special('odt'), tex: special('latex', 'text'),
};

/** [extension, config] pairs matching a predicate (used by the About overlay). */
export const entriesWhere = (fn) => Object.entries(EXTENSIONS).filter(([, c]) => fn(c));

export function extensionOf(filename = '') {
  const i = filename.lastIndexOf('.');
  return i > 0 || (i === 0 && filename.length > 1) ? filename.slice(i + 1).toLowerCase() : '';
}
/** Unregistered extensions fall back to the .txt entry: editable plain text with the Markdown tooling and view modes. */
export function getExtensionConfig(ext) {
  const key = (ext || '').replace(/^\./, '').toLowerCase();
  return { extension: key, ...(EXTENSIONS[key] || EXTENSIONS.txt) }; // unregistered extensions behave exactly like .txt
}

/** Which display component to use. Documents with `viewModes` pick between plain text and Markdown views. */
export function resolveDisplayMode(config, viewMode) {
  if (config.viewModes?.includes(viewMode)) return viewMode === 'plain' ? 'plain' : 'markdown';
  return config.displayMode;
}
