// Browser implementation of the filesystem layer.
import { invoke, isTauri } from '@tauri-apps/api/core';
import { open, save } from '@tauri-apps/plugin-dialog';

const readFile = (path) => invoke('read', { pathRef: path });

export const reopen = async (handle, isText = () => true) => {
  /* may crush in browser, check for isTauri suggested.. 
    tho, if browser, wont be able to load files, 
    then it wont have recent files.. */
  if (!handle) { console.log('[FS: Reopen File] Quit'); return null; }
  const name = handle.split(/[\\/]/).pop();
  const bytes = new Uint8Array(await readFile(handle));
  const text = isText(name);
  return { name, content: (text ? new TextDecoder().decode(bytes) : ''), bytes: text ? null : bytes, handle }
}

/** Resolves {name, content, handle} or null when the user cancels. */
export const openFile = async ({ isText = () => true } = {}) => {
  if (!isTauri()) { console.info('[FS: Open File] Opened in browser'); return null; }
  const path = await open({ multiple: false, directory: false });
  return reopen(path, isText);
}

const write = (handle, content) => invoke('write_string', { pathRef: handle, text: content });

/** Resolves {name, handle, downloaded?} or null on cancel. Throws if writing fails. */
export const saveFileAs = async (suggestedName, content) => {
  if (!isTauri()) { console.info('[FS: Save File As] Opened in browser'); return null; } const path = await save({ defaultPath: suggestedName });
  if (!path) return null; return saveFile(path, suggestedName, content);
}

export const saveFile = async (handle, name, content) => {
  if (!isTauri()) { console.info('[FS: Save File] Opened in browser'); return null; } if (!handle) return saveFileAs(name, content);
  await write(handle, content); return { name: name || handle.split(/[\\/]/).pop(), handle };
}
