import Overlay from './Overlay.jsx';
import { APP_NAME, APP_VERSION } from '../config/app.js';
import { entriesWhere } from '../extensions/registry.js';
import { SUPPORTED_LANGUAGES } from '../lib/languages.js';

const LANG_NAME = { javascript: 'JavaScript', jsx: 'JSX', typescript: 'TypeScript', tsx: 'TSX', json: 'JSON', html: 'HTML', css: 'CSS', python: 'Python', sql: 'SQL', rust: 'Rust' };
const VIEWER_NAME = { pdf: 'PDF', docx: 'Word', spreadsheet: 'Spreadsheet', csv: 'CSV', presentation: 'PowerPoint', rtf: 'Rich Text', odt: 'OpenDocument text', latex: 'LaTeX (math only)' };

// Everything below is derived from the extension registry and the CodeMirror language table, not hard-coded.
const group = (pairs, key) => { const m = new Map(); for (const [ext, c] of pairs) m.set(c[key], [...(m.get(c[key]) || []), `.${ext}`]); return [...m]; };

const Chips = ({ items }) => <>{items.map((t) => <code key={t} className="mr-1 inline-block rounded bg-chrome px-1.5 py-0.5 font-mono text-[11px]">{t}</code>)}</>;
const Section = ({ icon, title, children }) => (
  <section className="rounded-md border border-line p-3.5">
    <h3 className="mb-2 flex items-center gap-2 text-[13px] font-semibold"><i className={`pi ${icon} text-accent`} aria-hidden />{title}</h3>
    <ul className="list-disc space-y-1 pl-5 text-mute marker:text-line">{children}</ul>
  </section>
);

export default function AboutOverlay({ onClose }) {
  const textExts = entriesWhere((c) => c.viewModes).map(([e]) => `.${e}`);
  const langs = group(entriesWhere((c) => c.displayMode === 'code' && SUPPORTED_LANGUAGES.includes(c.syntax)), 'syntax');
  const viewers = group(entriesWhere((c) => c.displayMode === 'special'), 'viewer');
  return (
    <Overlay title="About" onClose={onClose}>
      <div className="mb-4">
        <p className="text-base font-semibold">{APP_NAME} <span className="ml-1 text-xs font-normal text-mute">v{APP_VERSION}</span></p>
        <p className="mt-1 text-mute">A desktop-style editor for Markdown, plain text and code, with a read-only viewer for common document formats.</p>
      </div>
      <div className="space-y-3">
        <Section icon="pi-pencil" title="Text / Markdown">
          <li>Plain Text mode edits raw text; the Markdown toolbar inserts syntax without switching modes.</li>
          <li>Markdown mode shows formatted text you can edit directly; the file stays plain Markdown.</li>
          <li>Split view puts the raw source beside a live preview, with a draggable divider.</li>
          <li>Toolbar: bold, italic, strikethrough, highlight, headings, lists, quote, code, link, image, rule.</li>
          <li>Files: <Chips items={textExts} /> switch freely between Markdown, Plain and Split.</li>
        </Section>
        <Section icon="pi-code" title="Coding">
          <li>Syntax highlighting, line numbers, bracket matching, folding and search.</li>
          <li>The language is detected from the file extension; there is no manual language picker.</li>
          <li>Toolbar: indent, outdent, line wrap, JSON formatting, plus bracket, quote and comment helpers offered only where the language supports them.</li>
          <li>Languages: {langs.map(([syn, exts]) => <span key={syn} className="mr-2 inline-block"><span className="text-ink">{LANG_NAME[syn] || syn}</span> <Chips items={exts} /></span>)}</li>
        </Section>
        <Section icon="pi-eye" title="Document Preview">
          <li>Read-only viewers, each loaded only when its file type is opened. Documents are never modified.</li>
          <li>Viewer controls appear in the header bar: page navigation and zoom (PDF), zoom (Word), sheet navigation (spreadsheets), slide navigation, list view and fullscreen (PowerPoint), and a rendered/source switch (LaTeX).</li>
          <li>Formats: {viewers.map(([v, exts]) => <span key={v} className="mr-2 inline-block"><span className="text-ink">{VIEWER_NAME[v] || v}</span> <Chips items={exts} /></span>)}</li>
        </Section>
      </div>
    </Overlay>
  );
}
