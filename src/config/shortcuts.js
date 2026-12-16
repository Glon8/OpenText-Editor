// Documentation of the key bindings that are actually wired up. Sources:
//  General: App.jsx (global keydown), Dropdown.jsx, ApplicationToolbar.jsx, Overlay.jsx
//  Text / Markdown: markdownCommands.js (MD_KEYS), SplitDivider.jsx, CodeMirror minimalSetup + lang-markdown keymap
//  Coding: CodeMirror basicSetup keymaps (default, history, search) + indentWithTab
// 'Mod' is Ctrl (Windows/Linux) or Cmd (macOS). `mac` overrides keys where CodeMirror binds differently.
const sc = (action, keys, desc, mac) => ({ action, keys, desc, mac });

export const SHORTCUT_GROUPS = [
  { id: 'general', title: 'General', rows: [
    sc('New File', ['Mod', 'Alt', 'N'], 'Create a blank document.'),
    sc('Load File', ['Mod', 'O'], 'Open a file from disk.'),
    sc('Save File', ['Mod', 'S'], 'Save the document (editable file types only).'),
    sc('Save As', ['Mod', 'Shift', 'S'], 'Save under a new name or location.'),
    sc('Close', ['Esc'], 'Close the open menu or overlay.'),
    sc('Navigate menu', ['↑ / ↓'], 'Move between items in an open dropdown.'),
    sc('Move floating toolbar', ['Arrow keys'], 'Nudge the toolbar while its move handle is focused.'),
  ] },
  { id: 'text', title: 'Text / Markdown', rows: [
    sc('Bold', ['Mod', 'B'], 'Wrap the selection in **bold** markers.'),
    sc('Italic', ['Mod', 'I'], 'Wrap the selection in *italic* markers.'),
    sc('Hyperlink', ['Mod', 'K'], 'Insert a Markdown link (not on text that is already a link).'),
    sc('Undo', ['Mod', 'Z'], 'Undo the last change.'),
    sc('Redo', ['Mod', 'Y'], 'Redo the last undone change.', ['Cmd', 'Shift', 'Z']),
    sc('Continue list', ['Enter'], 'In a Markdown list or quote, start the next item.'),
    sc('Resize split view', ['← / →'], 'Move the split divider while it is focused.'),
  ] },
  { id: 'code', title: 'Coding', rows: [
    sc('Undo', ['Mod', 'Z'], 'Undo the last change.'),
    sc('Redo', ['Mod', 'Y'], 'Redo the last undone change.', ['Cmd', 'Shift', 'Z']),
    sc('Find', ['Mod', 'F'], 'Open the search panel.'),
    sc('Toggle line comment', ['Mod', '/'], 'Comment or uncomment lines (languages with line comments).'),
    sc('Toggle block comment', ['Alt', 'A'], 'Wrap or unwrap the selection in a block comment (languages that support it).', ['Ctrl', 'A']),
    sc('Indent / outdent', ['Tab', 'Shift+Tab'], 'Indent or outdent the selected lines.'),
    sc('Indent line', ['Mod', ']'], 'Indent the current line (Mod+[ outdents).'),
    sc('Move line', ['Alt', '↑ / ↓'], 'Move the current line up or down.'),
    sc('Copy line', ['Shift', 'Alt', '↑ / ↓'], 'Duplicate the current line up or down.'),
    sc('Delete line', ['Shift', 'Mod', 'K'], 'Delete the current line.'),
  ] },
  { id: 'preview', title: 'Document Preview', rows: [],
    empty: 'The viewers define no custom shortcuts. Use the viewer controls in the header bar; scrolling areas can be focused and scrolled with the keyboard as usual in your browser.' },
];

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
export function formatKeys(row) {
  const mac = isMac();
  return (mac && row.mac ? row.mac : row.keys).map((k) => (k === 'Mod' ? (mac ? 'Cmd' : 'Ctrl') : mac && k === 'Alt' ? 'Option' : k));
}
