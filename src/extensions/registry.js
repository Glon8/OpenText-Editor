// Single source of truth for how each file extension is interpreted.
// To support a new extension: add one entry here (and, for special files, a viewer in SpecialFileViewer).
const base = { displayMode: 'plain', editable: true, canSave: true, canFormat: false, canPreview: false, syntax: null, viewer: null };
const entry = (o) => ({ ...base, ...o });
const md = entry({ displayMode: 'markdown', canFormat: true, canPreview: true });
const code = (syntax) => entry({ displayMode: 'code', syntax });
const special = (viewer) => entry({ displayMode: 'special', editable: false, canSave: false, viewer });

export const EXTENSIONS = {
  txt: entry({}), log: entry({}),
  md, markdown: md,
  rs: code('rust'), js: code('javascript'), mjs: code('javascript'), cjs: code('javascript'),
  jsx: code('jsx'), ts: code('typescript'), tsx: code('tsx'), json: code('json'),
  html: code('html'), htm: code('html'), css: code('css'), py: code('python'), sql: code('sql'),
  pdf: special('pdf'), docx: special('word'),
};

export function extensionOf(filename = '') {
  const i = filename.lastIndexOf('.');
  return i > 0 || (i === 0 && filename.length > 1) ? filename.slice(i + 1).toLowerCase() : '';
}
/** Unknown extensions fall back to plain, editable, savable text. */
export function getExtensionConfig(ext) {
  const key = (ext || '').replace(/^\./, '').toLowerCase();
  return { extension: key, ...(EXTENSIONS[key] || base) };
}
