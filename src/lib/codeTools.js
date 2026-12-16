// Registry for the code toolbar. Availability comes from the active language's own CodeMirror
// configuration (closeBrackets / commentTokens language data), never from custom parsing.
import { EditorSelection } from '@codemirror/state';
import { toggleComment, toggleBlockComment } from '@codemirror/commands';

const DEFAULT_BRACKETS = ['(', '[', '{', "'", '"'];
const head = (s) => s.selection.main.head;
const bracketsOf = (state) => {
  const list = state.languageDataAt('closeBrackets', head(state)).flatMap((d) => d.brackets || []);
  return list.length ? list : DEFAULT_BRACKETS;
};
const comments = (state) => state.languageDataAt('commentTokens', head(state));
const hasLine = (state) => comments(state).some((d) => d.line);
const hasBlock = (state) => comments(state).some((d) => d.block);

function insertPair(view, open, close) {
  view.dispatch(view.state.changeByRange((r) => ({
    changes: [{ from: r.from, insert: open }, { from: r.to, insert: close }],
    range: r.empty ? EditorSelection.cursor(r.from + open.length) : EditorSelection.range(r.from + open.length, r.to + open.length),
  })), { userEvent: 'input', scrollIntoView: true });
}
const pair = (id, open, close, title) => ({ id, label: open + close, title, supported: (s) => bracketsOf(s).includes(open), run: (v) => insertPair(v, open, close) });

export const CODE_TOOLS = [
  pair('parens', '(', ')', 'Insert parentheses'), pair('square', '[', ']', 'Insert square brackets'), pair('curly', '{', '}', 'Insert curly braces'),
  pair('dquote', '"', '"', 'Insert double quotes'), pair('squote', "'", "'", 'Insert single quotes'),
  { id: 'comment', icon: 'pi-comment', title: 'Toggle line comment', supported: hasLine, run: (v) => toggleComment(v) },
  { id: 'blockComment', icon: 'pi-comments', title: 'Toggle block comment', supported: hasBlock, run: (v) => toggleBlockComment(v) },
  // Planned, language-aware extras (hidden until their behavior is defined by language configuration):
  { id: 'backslash', planned: true }, { id: 'dash', planned: true },
];
export const availableTools = (state) => CODE_TOOLS.filter((t) => !t.planned && t.supported(state));
