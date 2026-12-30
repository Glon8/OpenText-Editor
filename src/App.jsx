import { useCallback, useEffect, useRef, useState } from 'react';
import ApplicationToolbar from './components/ApplicationToolbar.jsx';
import DocumentDisplay from './components/DocumentDisplay.jsx';
import StatusBar from './components/StatusBar.jsx';
import AboutOverlay from './components/AboutOverlay.jsx';
import ShortcutsOverlay from './components/ShortcutsOverlay.jsx';
import usePersistentState from './lib/usePersistentState.js';
import { extensionOf, getExtensionConfig } from './extensions/registry.js';
import { SettingsProvider, useSettings, useT } from './lib/settings.jsx';
import { matchGlobal } from './config/shortcuts.js';
import { exitApp } from './fs/app.js';
import * as fsLayer from './fs/fileSystem.js';
import { invoke, isTauri } from '@tauri-apps/api/core';

const WELCOME = `# WELCOME! A little more freedom. A little less noise.

>  **Note**: To skip the credits, you can delete the content or press Ctrl+Alt+N 

Notepad was always supposed to be ==simple==: open a file, write something, get things done.
I liked that idea. I just thought it deserved a little more room to grow.
This editor brings together **plain text**, *Markdown*, and **code editing** in one small desktop workspace. 

## Everything in its place

- **Text & Markdown** — Write freely, preview beautifully, or work in Split mode.
- **Code editing** — Syntax highlighting for 9+ programming languages, without turning your editor into an entire development environment.
- **Document reading** — Open PDFs, Word documents, spreadsheets, presentations, and more.
- **A familiar toolbar** — Formatting tools for writing, Markdown, and code, right where you need them.

## Your files. Your device. Your rules.

1. ~~No cloud dependency.~~
2. ~~No mandatory subscriptions.~~
3. ~~No internet required.~~
4. ~~No AI interruptions.~~
5. ~~No syncing your notes to someone else's server.~~

> A tool should serve its user, not the other way around.

---

## Behind the scenes ✨

A little vision, a lot of tinkering, and probably too much tea.

- **Demon_Ruz / Glon8** — The creator, developer, and mind behind the project.
- **Claude** — The AI tinkerer, helping with code, problem-solving, and the occasional rabbit hole.

Built with curiosity, shaped by persistence, and polished one little detail at a time.

**Thanks for giving this little editor a try.** ♥
`;
let counter = 0;
const makeDoc = (name, content, handle = null, bytes = null) => ({ id: ++counter, name, content, saved: content, handle, bytes });
const isText = (name) => getExtensionConfig(extensionOf(name)).readAs === 'text';

export default function App() {
  return <SettingsProvider><AppShell /></SettingsProvider>;
}

function AppShell() {
  const t = useT();
  const { showStatus, fontScale, toggleTheme, stepFont, resetFont } = useSettings();
  const [doc, setDoc] = useState(() => makeDoc('Untitled.md', ''));
  const [viewMode, setViewMode] = useState('markdown');
  const [cursor, setCursor] = useState({ line: 1, col: 1, linked: false, empty: true });
  const [position, setPosition] = usePersistentState('toolbar.position', 'top');
  const [floatPos, setFloatPos] = usePersistentState('toolbar.float', { x: 96, y: 96 });
  const [recent, setRecent] = useState([]);
  const [wrap, setWrap] = useState(false);
  const [status, setStatus] = useState(null);
  const [view, setView] = useState(null);
  const [dialog, setDialog] = useState(null); // 'about' | 'shortcuts' | null: overlays never touch the document
  const [slot, setSlot] = useState(null); // toolbar slot where special viewers render their controls

  const config = getExtensionConfig(extensionOf(doc.name));
  const mode = config.viewModes?.includes(viewMode) ? viewMode : config.defaultMode; // effective viewing mode
  const onSelection = useCallback((c) => setCursor((p) => (p.line === c.line && p.col === c.col && p.linked === c.linked && p.empty === c.empty ? p : c)), []);
  const dirty = doc.content !== doc.saved;
  const timer = useRef(null);
  const flash = useCallback((kind, text) => { setStatus({ kind, text }); clearTimeout(timer.current); timer.current = setTimeout(() => setStatus(null), 5000); }, []);

  const confirmDiscard = () => !dirty || window.confirm(t('app.discard'));
  const replaceDoc = (d) => { setDoc(d); setViewMode(getExtensionConfig(extensionOf(d.name)).defaultMode); setView(null); setCursor({ line: 1, col: 1, linked: false, empty: true }); };
  const remember = (name, handle, content, bytes = null) => setRecent((r) => [{ name, handle, content, bytes: handle ? null : bytes }, ...r.filter((x) => x.name !== name)].slice(0, 8));

  const actions = {
    newFile() { if (confirmDiscard()) replaceDoc(makeDoc('Untitled.md', '')); },
    async loadFile() {
      if (!confirmDiscard()) return;
      try {
        const f = await fsLayer.openFile({ isText });
        if (!f) return;
        replaceDoc(makeDoc(f.name, f.content, f.handle, f.bytes)); remember(f.name, f.handle, f.content, f.bytes); flash('info', t('app.opened', { name: f.name }));
      } catch (e) { flash('error', t('app.openFail', { msg: e.message })); }
    },
    async saveFile() {
      if (!config.canSave) return;
      const written = doc.content;
      try {
        const r = await fsLayer.saveFile(doc.handle, doc.name, written);
        if (r) afterSave(r, written);
      } catch (e) { flash('error', t('app.saveFail', { msg: e.message })); }
    },
    async exit() { // only works inside the Tauri desktop shell; see fs/app.js
      if (!confirmDiscard()) return;
      try { if ((await exitApp()) === 'unsupported') flash('info', t('app.exitUnsupported')); }
      catch (e) { flash('error', t('app.exitFail', { msg: e.message })); }
    },
    async saveAs() {
      if (!config.canSave) return;
      const written = doc.content;
      try {
        const r = await fsLayer.saveFileAs(doc.name, written);
        if (r) afterSave(r, written);
      } catch (e) { flash('error', t('app.saveFail', { msg: e.message })); }
    },
  };

  function afterSave(r, written) {
    if (r.downloaded) return flash('info', t('app.downloaded', { name: r.name }));
    setDoc((d) => ({ ...d, name: r.name, handle: r.handle, saved: written })); remember(r.name, r.handle, written);
    flash('ok', t('app.saved', { name: r.name }));
  }

  async function openRecent(r) {
    if (!confirmDiscard()) return;
    try {
      const f = r.handle ? await fsLayer.reopen(r.handle, isText) : { name: r.name, content: r.content, handle: null, bytes: r.bytes };
      replaceDoc(makeDoc(f.name, f.content, f.handle, f.bytes)); remember(f.name, f.handle, f.content, f.bytes); flash('info', t('app.opened', { name: f.name }));
    } catch (e) { flash('error', t('app.reopenFail', { name: r.name, msg: e.message })); }
  }

  function formatJson() {
    if (!view) return;
    try {
      const text = JSON.stringify(JSON.parse(view.state.doc.toString()), null, 2);
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } });
    } catch (e) { flash('error', t('app.jsonInvalid', { msg: e.message })); }
  }

  const latest = useRef({});

  latest.current = {
    new: actions.newFile, load: actions.loadFile, save: actions.saveFile, saveAs: actions.saveAs,
    theme: toggleTheme, fontUp: () => stepFont(1), fontDown: () => stepFont(-1), fontReset: resetFont,
    special: config.displayMode === 'special',
  };

  useEffect(() => {
    const onload = async () => {
      if (isTauri()) {
        const args = await invoke('on_open');
        let f = makeDoc('Untitled.md', WELCOME);
        try {
          if (args) { f = await fsLayer.reopen(args, isText); remember(f.name, f.handle, f.content, f.bytes); }
          replaceDoc(makeDoc(f.name, f.content, f.handle, f.bytes));
          flash('info', t('app.opened', { name: f.name }));
        } catch (e) { flash('error', t('app.reopenFail', { name: f.name, msg: e.message })); }
      }
    }
    onload();
    const onKey = (e) => {
      const id = matchGlobal(e);
      if (!id) return;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '');
      if ((id === 'theme' || id.startsWith('font')) && typing) return; // leave page-number boxes etc. alone
      if (id.startsWith('font') && latest.current.special) return; // viewers have their own zoom
      e.preventDefault(); latest.current[id]();
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const warn = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn); return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const LAYOUT = { top: 'flex-col', bottom: 'flex-col-reverse', left: 'flex-row', right: 'flex-row-reverse', floating: 'flex-col' };

  return (
    <div className={`relative flex h-full w-full ${LAYOUT[position]}`}>
      <ApplicationToolbar
        position={position} onPosition={setPosition} floatPos={floatPos} onFloatMove={setFloatPos}
        config={config} viewMode={mode} onViewMode={setViewMode} view={view} linked={cursor.linked} hasSelection={!cursor.empty} onNotify={(m) => flash('error', m)} onSlot={setSlot}
        help={{ onAbout: () => setDialog('about'), onShortcuts: () => setDialog('shortcuts') }}
        file={{ recent, onOpenRecent: openRecent, actions, canSave: config.canSave }}
        code={{ wrap, onWrap: () => setWrap((w) => !w), onFormatJson: formatJson }}
      />
      <main className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="min-h-0 flex-1" style={{ '--doc-scale': fontScale / 100 }}>
          <DocumentDisplay doc={doc} config={config} viewMode={mode} onViewMode={setViewMode} wrap={wrap} onViewReady={setView} onSelection={onSelection} toolbarSlot={slot}
            onChange={(content) => setDoc((d) => ({ ...d, content }))} />
        </div>
        {showStatus && <StatusBar doc={doc} dirty={dirty} config={config} viewMode={mode} status={status} cursor={cursor} />}
        {/* With the status bar hidden, messages (e.g. save errors) still need somewhere to appear. */}
        {!showStatus && status && <div role="status" className={`fixed bottom-3 right-3 z-50 max-w-sm rounded-md border border-line bg-paper px-3 py-2 text-xs shadow-lg ${status.kind === 'error' ? 'text-red-700 dark:text-red-400' : 'text-ink'}`}>{status.text}</div>}
      </main>
      {dialog === 'about' && <AboutOverlay onClose={() => setDialog(null)} />}
      {dialog === 'shortcuts' && <ShortcutsOverlay onClose={() => setDialog(null)} />}
    </div>
  );
}
