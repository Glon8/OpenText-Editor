import Overlay from './Overlay.jsx';
import { APP_NAME, APP_VERSION } from '../config/app.js';
import { entriesWhere } from '../extensions/registry.js';
import { SUPPORTED_LANGUAGES } from '../lib/languages.js';
import { useT } from '../lib/settings.jsx';

// Language names, viewer names and extensions are proper names / technical terms and are not translated.
const LANG_NAME = { javascript: 'JavaScript', jsx: 'JSX', typescript: 'TypeScript', tsx: 'TSX', json: 'JSON', html: 'HTML', css: 'CSS', python: 'Python', sql: 'SQL', rust: 'Rust' };
const VIEWER_NAME = { pdf: 'PDF', docx: 'Word', spreadsheet: 'Spreadsheet', csv: 'CSV', presentation: 'PowerPoint', rtf: 'RTF', odt: 'ODT', latex: 'LaTeX' };
// Everything below is derived from the extension registry and the CodeMirror language table, not hard-coded.
const group = (pairs, key) => { const m = new Map(); for (const [ext, c] of pairs) m.set(c[key], [...(m.get(c[key]) || []), `.${ext}`]); return [...m]; };

const Chips = ({ items }) => <>{items.map((x) => <code key={x} className="mr-1 inline-block rounded bg-chrome px-1.5 py-0.5 font-mono text-[11px]">{x}</code>)}</>;
const Section = ({ icon, title, children }) => (
  <section className="rounded-md border border-line p-3.5">
    <h3 className="mb-2 flex items-center gap-2 text-[13px] font-semibold"><i className={`pi ${icon} text-accent`} aria-hidden />{title}</h3>
    <ul className="list-disc space-y-1 pl-5 text-mute marker:text-line">{children}</ul>
  </section>
);

export default function AboutOverlay({ onClose }) {
  const t = useT();
  const textExts = entriesWhere((c) => c.viewModes).map(([e]) => `.${e}`);
  const langs = group(entriesWhere((c) => c.displayMode === 'code' && SUPPORTED_LANGUAGES.includes(c.syntax)), 'syntax');
  const viewers = group(entriesWhere((c) => c.displayMode === 'special'), 'viewer');
  return (
    <Overlay title={t('about.title')} onClose={onClose}>
      <div className="mb-4">
        <p className="text-base font-semibold">{APP_NAME} <span className="ml-1 text-xs font-normal text-mute">v{APP_VERSION}</span></p>
        <p className="mt-1 text-mute">{t('about.summary')}</p>
        <p className="mt-1 text-mute">{t('about.options')}</p>
      </div>
      <div className="space-y-3">
        <Section icon="pi-pencil" title={t('about.sec.text')}>
          <li>{t('about.text.plain')}</li><li>{t('about.text.markdown')}</li><li>{t('about.text.split')}</li>
          <li>{t('about.text.toolbar')}</li><li>{t('about.text.tools')}</li>
          <li>{t('about.text.files')} <Chips items={textExts} /> {t('about.text.files2')}</li>
        </Section>
        <Section icon="pi-code" title={t('about.sec.code')}>
          <li>{t('about.code.features')}</li><li>{t('about.code.detect')}</li><li>{t('about.code.toolbar')}</li>
          <li>{t('about.code.languages')} {langs.map(([syn, exts]) => <span key={syn} className="mr-2 inline-block"><span className="text-ink">{LANG_NAME[syn] || syn}</span> <Chips items={exts} /></span>)}</li>
        </Section>
        <Section icon="pi-eye" title={t('about.sec.preview')}>
          <li>{t('about.preview.readonly')}</li><li>{t('about.preview.controls')}</li>
          <li>{t('about.preview.formats')} {viewers.map(([v, exts]) => <span key={v} className="mr-2 inline-block"><span className="text-ink">{VIEWER_NAME[v] || v}</span> <Chips items={exts} /></span>)}</li>
        </Section>
      </div>
    </Overlay>
  );
}
