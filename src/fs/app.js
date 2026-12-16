// Application exit through the frontend-visible Tauri API. Nothing is installed or assumed: if the Tauri
// global is not exposed (browser, or withGlobalTauri disabled) the caller gets 'unsupported'.
export async function exitApp() {
  const t = typeof window !== 'undefined' ? window.__TAURI__ : undefined;
  const win = t?.window?.getCurrentWindow?.() ?? t?.window?.appWindow; // Tauri v2 / v1 globals
  if (!win?.close) return 'unsupported';
  await win.close();
  return 'closed';
}
