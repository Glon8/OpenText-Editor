// Opens a URL outside the app. Browser implementation; swap for the Tauri opener plugin later.
export function openExternal(url) {
  window.open(url, '_blank', 'noopener,noreferrer');
}
