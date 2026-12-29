import { isTauri } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
// Opens a URL outside the app.
export async function openExternal(url) {
  if (!isTauri()) { window.open(url, '_blank', 'noopener,noreferrer'); return; } // In browser
  await openUrl(url); // In Tauri
}
