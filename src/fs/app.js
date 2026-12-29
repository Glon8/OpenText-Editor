import { isTauri } from '@tauri-apps/api/core';
import { exit } from '@tauri-apps/plugin-process';
// checks through Tauri API, if not Tauri > inform, else > close and return closed
export async function exitApp() {
  if (!isTauri()) { console.info('[Exit] Running in browser'); return 'unsupported'; }
  exit(0); return 'closed';
}
