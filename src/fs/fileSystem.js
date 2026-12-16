// Browser implementation of the filesystem layer. Replace the bodies with Tauri
// (@tauri-apps/plugin-dialog / plugin-fs) calls later; keep the signatures.
const cancelled = (e) => e && e.name === 'AbortError';
const hasPicker = typeof window !== 'undefined' && 'showOpenFilePicker' in window;

async function readFile(file, isText) {
  const text = isText(file.name);
  return { name: file.name, content: text ? await file.text() : '', bytes: text ? null : await file.arrayBuffer() };
}

/** Resolves {name, content, handle} or null when the user cancels. */
export async function openFile({ isText = () => true } = {}) {
  if (hasPicker) {
    try {
      const [handle] = await window.showOpenFilePicker({ multiple: false });
      return { ...(await readFile(await handle.getFile(), isText)), handle };
    } catch (e) { if (cancelled(e)) return null; throw e; }
  }
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = async () => {
      const f = input.files?.[0];
      if (!f) return resolve(null);
      try { resolve({ ...(await readFile(f, isText)), handle: null }); } catch (e) { reject(e); }
    };
    input.oncancel = () => resolve(null);
    input.click();
  });
}

export async function reopen(handle, isText = () => true) {
  const file = await handle.getFile();
  return { ...(await readFile(file, isText)), handle };
}

async function write(handle, content) {
  const w = await handle.createWritable();
  await w.write(content);
  await w.close();
}

/** Resolves {name, handle, downloaded?} or null on cancel. Throws if writing fails. */
export async function saveFileAs(suggestedName, content) {
  if (window.showSaveFilePicker) {
    try {
      const handle = await window.showSaveFilePicker({ suggestedName });
      await write(handle, content);
      return { name: handle.name, handle };
    } catch (e) { if (cancelled(e)) return null; throw e; }
  }
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: suggestedName });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { name: suggestedName, handle: null, downloaded: true };
}

export async function saveFile(handle, name, content) {
  if (!handle) return saveFileAs(name, content);
  await write(handle, content);
  return { name: handle.name || name, handle };
}
